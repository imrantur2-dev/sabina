import { Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { discount, type Option, type Product, skins } from '@/data/catalog'
import { useProducts } from '@/data/sheet'
import { money, optionLabel } from '@/lib/order'
import { gallery } from '@/lib/photos'
import { cn } from '@/lib/utils'
import { AddButton } from './AddButton'
import { Photo } from './Photo'
import { Price } from './Price'
import { Badges } from './ProductCard'
import { Sheet } from './Sheet'

function Gallery({ p, option }: { p: Product; option: Option }) {
  const shots = gallery(p, option)
  const rail = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const to = (i: number) => rail.current?.scrollTo({ left: i * rail.current.clientWidth, behavior: 'smooth' })
  useEffect(() => {
    rail.current?.scrollTo({ left: 0 })
  }, [option])
  return (
    <div className="relative">
      <Badges p={p} />
      <div
        aria-label="Фото товара"
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        data-vaul-no-drag
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        ref={rail}
        role="group"
        tabIndex={0}
      >
        {shots.map((s, i) => (
          <Photo alt={i ? '' : `${p.brand} ${p.name}, ${optionLabel(p, option)}`} className="aspect-[1/0.85] w-full shrink-0 snap-center lg:aspect-square" eager={i < 2} key={s} src={s} />
        ))}
      </div>
      {shots.length > 1 && (
        <div className="flex gap-2 px-5 pt-3">
          {shots.map((s, i) => (
            <button aria-current={i === at} aria-label={`Фото ${i + 1}`} className={cn('size-14 overflow-hidden rounded-xl border-2 bg-white transition-colors', i === at ? 'border-ink' : 'border-card')} key={s} onClick={() => to(i)} type="button">
              <img alt="" className="size-full object-cover" height={56} src={s} width={56} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Options({ p, value, onChange }: { p: Product; value: Option; onChange: (o: Option) => void }) {
  if (p.options.length < 2) return null
  const colors = p.kind === 'Оттенок' && p.options.every((o) => o.color)
  return (
    <fieldset>
      <legend className="mb-2.5 text-[15px]">
        <span className="text-muted">{p.kind}: </span>
        <span className="font-semibold">{value.name}</span>
      </legend>
      <div className={cn('flex flex-wrap', colors ? '-m-1 gap-1' : 'gap-2')}>
        {p.options.map((o) =>
          colors ? (
            <button aria-label={o.name} aria-pressed={o === value} className="flex size-12 items-center justify-center rounded-full" key={o.name} onClick={() => onChange(o)} title={o.name} type="button">
              <span className={cn('flex size-10 items-center justify-center rounded-full outline-2 outline-offset-2 transition-[outline-color]', o === value ? 'outline-ink' : 'outline-transparent')} style={{ background: o.color }}>
                {o === value && <Check className="size-5 text-white" strokeWidth={3} />}
              </span>
            </button>
          ) : (
            <button aria-pressed={o === value} className="pill" key={o.name} onClick={() => onChange(o)} type="button">
              {o.color && <span className="mr-2 size-4 rounded-full" style={{ background: o.color }} />}
              {o.name}
            </button>
          ),
        )}
      </div>
    </fieldset>
  )
}

export function QuickView({ id, onClose }: { id: string | null; onClose: () => void }) {
  const catalog = useProducts()
  // данные остаются на месте, пока шторка уезжает
  const [p, setP] = useState<Product>(catalog[0])
  const [name, setName] = useState('')
  useEffect(() => {
    const next = catalog.find((x) => x.id === id)
    if (!next) return
    setP(next)
    setName('')
  }, [id, catalog])
  const option = p.options.find((o) => o.name === name) ?? p.options[0]
  return (
    <Sheet
      bare
      footer={
        <div className="flex items-center gap-4">
          <div className="min-w-[104px]">
            {discount(p, option) > 0 && <s className="num block text-[14px] leading-tight text-muted">{money(option.old!)}</s>}
            <Price className="font-display text-[22px] font-extrabold" value={option.price} />
          </div>
          <AddButton id={p.id} label={`${p.brand} ${p.name}, ${optionLabel(p, option)}`} large option={option.name} soldOut={p.soldOut} />
        </div>
      }
      onOpenChange={(o) => !o && onClose()}
      open={id !== null}
      title={`${p.brand} ${p.name}`}
    >
      <Gallery key={p.id} option={option} p={p} />
      <div className="space-y-6 px-5 pt-5 pb-8">
        <div>
          <h2 className="text-[24px] leading-tight font-extrabold">{p.brand}</h2>
          <p className="mt-0.5 text-[17px] leading-snug">{p.name}</p>
          <p className="mt-1 text-[14px] text-muted">{optionLabel(p, option)}</p>
        </div>
        <Options onChange={(o) => setName(o.name)} p={p} value={option} />
        {p.threeForTwo && <p className="rounded-2xl bg-blush px-4 py-3 text-[15px] font-medium">Положите в корзину три любые маски: одна будет в подарок.</p>}
        <section>
          <h3 className="text-[17px] font-bold">Что делает</h3>
          <p className="mt-1.5 text-[16px] leading-relaxed text-pretty">{p.about}</p>
        </section>
        {p.gift && (
          <section>
            <h3 className="text-[17px] font-bold">В наборе</h3>
            <ul className="mt-1.5 text-[16px] leading-relaxed">{p.gift.items.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        )}
        {p.skin.length > 0 && (
          <section>
            <h3 className="text-[17px] font-bold">Подходит для кожи</h3>
            <p className="mt-1.5 text-[16px] leading-relaxed">{p.skin.length === skins.length ? 'Любой тип, включая чувствительную' : p.skin.join(', ')}</p>
          </section>
        )}
        <section>
          <h3 className="text-[17px] font-bold">Как пользоваться</h3>
          <p className="mt-1.5 text-[16px] leading-relaxed text-pretty">{p.how}</p>
        </section>
      </div>
    </Sheet>
  )
}
