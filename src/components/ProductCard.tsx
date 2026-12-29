import { type Badge, discount, type Product } from '@/data/catalog'
import { money, optionLabel, plural } from '@/lib/order'
import { cover } from '@/lib/photos'
import { cn } from '@/lib/utils'
import { AddButton } from './AddButton'
import { Photo } from './Photo'

export function Badges({ p, badge }: { p: Product; badge?: Badge }) {
  const off = discount(p)
  const label = badge ?? p.badge
  return (
    <span className="pointer-events-none absolute top-2 left-2 z-10 flex flex-col items-start gap-1 font-display text-[12px] font-extrabold">
      {off > 0 && <span className="num rounded-full bg-pink px-2.5 py-1 leading-none">-{off}%</span>}
      {label && <span className="rounded-full bg-ink px-2.5 py-1 leading-none text-white">{label}</span>}
      {p.threeForTwo && <span className="rounded-full bg-pink px-2.5 py-1 leading-none">3 = 2</span>}
    </span>
  )
}

export function PriceRow({ price, old, className }: { price: number; old?: number; className?: string }) {
  return (
    <p className={cn('num flex flex-wrap items-baseline gap-x-2 font-semibold', className)}>
      <span className="whitespace-nowrap">{money(price)}</span>
      {old && old > price && (
        <s className="text-[13px] font-normal whitespace-nowrap text-muted">
          <span className="sr-only">Старая цена </span>
          {money(old)}
        </s>
      )}
    </p>
  )
}

export function ProductCard({ p, onOpen, badge, eager }: { p: Product; onOpen: (id: string) => void; badge?: Badge; eager?: boolean }) {
  const first = p.options[0]
  const colors = p.options.filter((o) => o.color)
  const more = p.options.length - 1
  const words = p.kind === 'Оттенок' ? (['оттенок', 'оттенка', 'оттенков'] as const) : p.kind === 'Аромат' ? (['аромат', 'аромата', 'ароматов'] as const) : (['вариант', 'варианта', 'вариантов'] as const)
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative">
        <Badges badge={badge} p={p} />
        <Photo className="rounded-tile [&_img]:duration-500 lg:group-hover:[&_img]:scale-[1.04] [&_img]:transition-[opacity,transform]" eager={eager} src={cover(p)} />
        {colors.length > 1 && (
          <span aria-hidden className="absolute right-2.5 bottom-2.5 flex rounded-full bg-white p-1">
            {colors.slice(0, 4).map((o) => (
              <span className="-mr-1 size-3.5 rounded-full border-2 border-white last:mr-0" key={o.name} style={{ background: o.color }} />
            ))}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-2.5 pb-3">
        <h3 className="text-[15px] leading-tight">
          <button className="text-left after:absolute after:inset-x-0 after:top-0 after:aspect-square" onClick={() => onOpen(p.id)} type="button">
            <span className="block font-extrabold">{p.brand}</span>
            <span className="mt-0.5 line-clamp-2 font-sans text-[14px] leading-snug font-normal tracking-normal">{p.name}</span>
          </button>
        </h3>
        <p className="mt-1 text-[13px] leading-snug text-muted">
          {optionLabel(p, first)}
          {more > 0 && <span className="whitespace-nowrap">, ещё {more} {plural(more, words[0], words[1], words[2])}</span>}
        </p>
        <PriceRow className="mt-auto pt-2 text-[17px]" old={first.old} price={first.price} />
      </div>
      <AddButton id={p.id} label={`${p.brand} ${p.name}, ${optionLabel(p, first)}`} option={first.name} soldOut={p.soldOut} />
    </article>
  )
}
