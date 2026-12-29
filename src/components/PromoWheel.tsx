/**
 * Колесо акций: бесконечная лента с инерцией. Идея снапа и проекции скорости: KokonutUI carousel-cards (MIT).
 * Едет слева направо сама, останавливается под пальцем или курсором.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { animate, motion, type MotionValue, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react'
import { type PointerEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { type Promo, promoColors } from '@/data/catalog'
import { usePromos } from '@/data/sheet'
import { photo } from '@/lib/photos'
import { cn } from '@/lib/utils'

const GAP = 12
const mod = (n: number, m: number) => ((n % m) + m) % m

/** Готовые композиции: их имена пишутся в столбце «Фото» листа «Акции». */
const art: Record<string, ReactNode> = {
  'слайд-скидки': (
      <>
        <img alt="" className="absolute right-[27%] bottom-[-7%] h-[74%] -rotate-6" draggable={false} src={photo('promo/relief-cream')} />
        <img alt="" className="absolute right-[13%] bottom-[-10%] h-[96%]" draggable={false} src={photo('promo/effaclar-gel-400')} />
        <img alt="" className="absolute right-[-7%] bottom-[-5%] h-[70%]" draggable={false} src={photo('promo/pdrn-serum')} />
      </>
  ),
  'слайд-подарки': <img alt="" className="absolute top-1/2 right-[-6%] h-[125%] -translate-y-1/2 [mask-image:linear-gradient(90deg,transparent,#000_30%)]" draggable={false} src={photo('promo/bg-smore')} />,
  'слайд-маски': (
      <>
        <img alt="" className="absolute right-[31%] bottom-[-14%] h-[82%] -rotate-12" draggable={false} src={photo('promo/teatree-mask')} />
        <img alt="" className="absolute right-[15%] bottom-[-8%] h-[92%]" draggable={false} src={photo('promo/collagen-essential')} />
        <img alt="" className="absolute right-[-12%] bottom-[-16%] h-[82%] rotate-12" draggable={false} src={photo('promo/collagen-mask')} />
      </>
  ),
  'слайд-корея': <img alt="" className="absolute top-1/2 right-[-14%] h-[150%] -translate-y-1/2 [mask-image:linear-gradient(90deg,transparent,#000_35%)]" draggable={false} src={photo('promo/bg-water')} />,
}

function Art({ name }: { name: string }) {
  const src = photo(name)
  if (art[name] || !src) return art[name]
  return <img alt="" className="absolute inset-y-0 right-0 h-full w-[54%] object-cover [mask-image:linear-gradient(90deg,transparent,#000_30%)]" draggable={false} onError={(e) => (e.currentTarget.hidden = true)} src={src} />
}

function Slide({ promo, i, count, x, step, copy, onPick }: { promo: Promo; i: number; count: number; x: MotionValue<number>; step: number; copy: boolean; onPick: (id: string) => void }) {
  const total = count * step
  const pos = useTransform(x, (v) => mod(i * step + v + total / 2, total) - total / 2)
  const far = useTransform(pos, (v) => Math.min(1, Math.abs(v) / (step || 1)))
  const scale = useTransform(far, [0, 1], [1, 0.93])
  const rotateY = useTransform(pos, [-step || -1, 0, step || 1], [10, 0, -10])
  const look = promoColors[promo.color]
  return (
    <motion.div className="absolute inset-y-0 left-1/2 w-(--w)" style={{ x: pos, marginLeft: 'calc(var(--w) / -2)', scale, rotateY, transformPerspective: 1100 }}>
      <button
        aria-hidden={copy}
        className={cn('relative block size-full overflow-hidden rounded-[26px] text-left', look.dark && 'text-white')}
        draggable={false}
        onClick={() => onPick(promo.id)}
        style={{ background: look.bg }}
        tabIndex={copy ? -1 : 0}
        type="button"
      >
        <Art name={promo.photo} />
        <span className="absolute inset-y-0 left-0 flex w-[60%] flex-col items-start justify-between p-4 sm:w-[52%] sm:p-7">
          <span>
            <span className="block font-display text-[21px] leading-[1.08] font-extrabold text-balance sm:text-[30px]">{promo.title}</span>
            <span className="mt-3 hidden text-[16px] leading-snug sm:block">{promo.text}</span>
          </span>
          <span className={cn('rounded-full px-4 py-2.5 text-[14px] leading-none font-semibold whitespace-nowrap sm:px-5 sm:py-3.5 sm:text-[15px]', look.dark ? 'bg-white text-ink' : 'bg-ink text-white')}>{promo.cta}</span>
        </span>
      </button>
    </motion.div>
  )
}

export function PromoWheel({ onPick }: { onPick: (id: string) => void }) {
  const still = useReducedMotion()
  const promos = usePromos()
  // лента бесконечная, поэтому слайды повторяются, пока их не хватит на широкий экран
  const count = promos.length * Math.max(2, Math.ceil(8 / (promos.length || 1)))
  const box = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const [step, setStep] = useState(0)
  const [active, setActive] = useState(0)
  const [hold, setHold] = useState(false)
  const drag = useRef({ on: false, from: 0, start: 0, moved: false, samples: [] as { t: number; x: number }[] })
  const run = useRef<{ stop: () => void }>(undefined)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const w = parseFloat(getComputedStyle(el.firstElementChild!).width)
      setStep(w + GAP)
      run.current?.stop()
      x.jump(0)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [x, promos.length])

  useMotionValueEvent(x, 'change', (v) => step && setActive(mod(-Math.round(v / step), promos.length)))

  const go = useCallback(
    (index: number, velocity = 0) => {
      run.current?.stop()
      if (still) return x.jump(index * step)
      run.current = animate(x, index * step, { type: 'spring', stiffness: 90, damping: 19, mass: 0.9, velocity })
    },
    [still, step, x],
  )
  const move = useCallback((by: number) => go(Math.round(x.get() / step) + by), [go, step, x])

  useEffect(() => {
    if (hold || still || !step) return
    const t = setInterval(() => !document.hidden && move(1), 4200)
    return () => clearInterval(t)
  }, [hold, still, step, move])

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return
    run.current?.stop()
    drag.current = { on: true, from: e.clientX, start: x.get(), moved: false, samples: [{ t: e.timeStamp, x: e.clientX }] }
    setHold(true)
  }
  const drift = (e: PointerEvent) => {
    const d = drag.current
    if (!d.on) return
    const dx = e.clientX - d.from
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true
      box.current?.setPointerCapture(e.pointerId)
    }
    if (!d.moved) return
    x.set(d.start + dx)
    d.samples = [...d.samples.filter((s) => e.timeStamp - s.t < 100), { t: e.timeStamp, x: e.clientX }]
  }
  const up = (e: PointerEvent) => {
    const d = drag.current
    if (!d.on) return
    d.on = false
    if (e.pointerType !== 'mouse') setHold(false)
    const a = d.samples[0]
    const b = d.samples[d.samples.length - 1]
    const v = b.t > a.t && e.timeStamp - b.t < 60 ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0
    const from = Math.round(d.start / step)
    // инерция: чем резче бросок, тем дальше уедет лента, но не больше двух карточек
    const to = Math.max(from - 2, Math.min(from + 2, Math.round((x.get() + v * 0.28) / step)))
    go(to, v)
  }

  if (!promos.length) return null
  return (
    <section aria-label="Акции" aria-roledescription="карусель" className="group/wheel relative">
      <div
        className="relative h-[178px] cursor-grab touch-pan-y overflow-hidden select-none [--w:min(86vw,360px)] active:cursor-grabbing sm:h-[270px] sm:[--w:620px]"
        onBlur={() => setHold(false)}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
        onFocus={(e) => e.target.matches(':focus-visible') && setHold(true)}
        onPointerCancel={up}
        onPointerDown={down}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && !drag.current.on && setHold(false)}
        onPointerMove={drift}
        onPointerUp={up}
        ref={box}
      >
        <span aria-hidden className="invisible absolute w-(--w)" />
        {Array.from({ length: count }, (_, i) => (
          <Slide count={count} copy={i >= promos.length} i={i} key={i} onPick={onPick} promo={promos[i % promos.length]} step={step} x={x} />
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        <button aria-label="Предыдущая акция" className="hidden size-11 items-center justify-center rounded-full bg-card hover:bg-line lg:flex" onClick={() => move(1)} type="button">
          <ChevronLeft className="size-5" />
        </button>
        <span aria-hidden className="flex gap-1.5 px-2">
          {promos.map((p, i) => (
            <span className={cn('h-1.5 rounded-full transition-all duration-300', i === active ? 'w-6 bg-ink' : 'w-1.5 bg-ink/20')} key={p.id} />
          ))}
        </span>
        <button aria-label="Следующая акция" className="hidden size-11 items-center justify-center rounded-full bg-card hover:bg-line lg:flex" onClick={() => move(-1)} type="button">
          <ChevronRight className="size-5" />
        </button>
      </div>
    </section>
  )
}
