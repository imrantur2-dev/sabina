import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { discount, type Product } from '@/data/catalog'
import { cover } from '@/lib/photos'
import { AddButton } from './AddButton'
import { Photo } from './Photo'
import { PriceRow, ProductCard } from './ProductCard'

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.section className={className} initial={{ y: 28 }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} viewport={{ once: true, margin: '0px 0px -60px' }} whileInView={{ y: 0 }}>
      {children}
    </motion.section>
  )
}

function Head({ title, onAll }: { title: string; onAll?: () => void }) {
  return (
    <div className="shell mb-3 flex items-end justify-between gap-4 lg:mb-5">
      <h2 className="text-[23px] leading-tight font-extrabold text-balance lg:text-[34px]">{title}</h2>
      {onAll && (
        <button className="-my-3 shrink-0 py-3 text-[15px] font-medium underline decoration-ink/25 underline-offset-4" onClick={onAll} type="button">
          Все
        </button>
      )}
    </div>
  )
}

/** Больше на полку не ставим: остальное есть в каталоге. */
const SHELF = 12
const row = 'no-scrollbar flex snap-x scroll-pl-4 gap-3 overflow-x-auto px-4 lg:gap-5 lg:scroll-pl-8 lg:px-[max(32px,calc((100vw-1296px)/2))]'

export function Row({ title, list, badge, onOpen, onAll, eager }: { title: string; list: Product[]; badge?: 'ХИТ'; onOpen: (id: string) => void; onAll?: () => void; eager?: boolean }) {
  if (!list.length) return null
  return (
    <Reveal>
      <Head onAll={onAll} title={title} />
      <ul className={row}>
        {list.slice(0, SHELF).map((p, i) => (
          <li className="w-[164px] shrink-0 snap-start lg:w-[236px]" key={p.id}>
            <ProductCard badge={badge} eager={eager && i < 4} onOpen={onOpen} p={p} />
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

/** Бант из ленты: карточка подарка выглядит завязанной. */
const Bow = () => (
  <svg aria-hidden className="absolute -top-4 left-1/2 z-10 w-20 -translate-x-1/2" fill="none" viewBox="0 0 80 44">
    <path d="M36 20C26 2 8 0 5 8s8 18 31 16ZM44 20C54 2 72 0 75 8s-8 18-31 16Z" fill="#ff4d8d" />
    <path d="M37 24 24 42l10-3 5-14ZM43 24l13 18-10-3-5-14Z" fill="#e8397a" />
    <rect fill="#e8397a" height="13" rx="5" width="13" x="33.500" y="15" />
  </svg>
)

export function Gifts({ list, onOpen }: { list: Product[]; onOpen: (id: string) => void }) {
  if (!list.length) return null
  return (
    <Reveal className="bg-blush py-8 lg:py-12">
      <Head title="🎁 Подарочные наборы" />
      <ul className={`${row} pt-5`}>
        {list.slice(0, SHELF).map((p) => (
          <li className="relative flex w-[270px] shrink-0 snap-start flex-col rounded-[22px] bg-white p-3 lg:w-auto lg:min-w-[340px] lg:flex-1 lg:p-4" key={p.id}>
            <Bow />
            <span className="relative block">
              <Photo className="aspect-[5/4] rounded-[14px]" src={cover(p)} />
              <span className="num absolute top-2.5 left-2.5 rounded-full bg-pink px-3 py-1.5 font-display text-[14px] leading-none font-extrabold">Выгода {discount(p)}%</span>
            </span>
            <h3 className="mt-3 text-[18px] leading-tight font-extrabold">
              <button className="text-left after:absolute after:inset-x-0 after:top-0 after:h-[60%]" onClick={() => onOpen(p.id)} type="button">
                {p.gift!.who}: {p.brand}
              </button>
            </h3>
            <p className="mt-1 text-[14px] leading-snug">{p.name}</p>
            <p className="mt-1.5 mb-3 text-[13px] leading-snug text-muted">{p.gift!.items.join(', ')}</p>
            <div className="mt-auto space-y-3">
              <PriceRow className="text-[19px]" old={p.options[0].old} price={p.options[0].price} />
              <AddButton id={p.id} label={`${p.brand} ${p.name}`} option={p.options[0].name} soldOut={p.soldOut} />
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}
