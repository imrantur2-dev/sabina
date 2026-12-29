import type { ReactNode } from 'react'
import { purposes, skins } from '@/data/catalog'
import type { Catalog, Group } from '@/hooks/useCatalog'
import { money, plural } from '@/lib/order'
import { Sheet } from './Sheet'

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <fieldset>
    <legend className="mb-3 font-display text-[17px] font-bold">{title}</legend>
    {children}
  </fieldset>
)

export function FilterSheet({ c, open, onOpenChange }: { c: Catalog; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [from, to] = c.price ?? [0, c.max]
  const setPrice = (a: number, b: number) => c.set({ price: a <= 0 && b >= c.max ? null : [a, b] })
  const pills = (g: Group, list: string[]) => (
    <div className="flex flex-wrap gap-2">
      {list.map((v) => (
        <button aria-pressed={c[g].includes(v)} className="pill" key={v} onClick={() => c.toggle(g, v)} type="button">
          {v}
        </button>
      ))}
    </div>
  )
  return (
    <Sheet
      footer={
        <div className="flex gap-2">
          {c.active > 0 && (
            <button className="btn w-auto shrink-0 bg-card text-ink" onClick={c.resetFilters} type="button">
              Сбросить
            </button>
          )}
          <button className="btn num" onClick={() => onOpenChange(false)} type="button">
            {c.list.length ? `Показать ${c.list.length} ${plural(c.list.length, 'товар', 'товара', 'товаров')}` : 'Ничего не найдено'}
          </button>
        </div>
      }
      onOpenChange={onOpenChange}
      open={open}
      title="Фильтры"
    >
      <div className="space-y-7 px-5 pt-1 pb-8">
        <Block title="Тип кожи">{pills('skin', skins)}</Block>
        <Block title="Назначение">{pills('purpose', purposes)}</Block>
        <Block title="Цена">
          <p className="num mb-1 text-[15px]">
            {money(from)} – {money(to)}
          </p>
          <div className="relative mx-0.5 h-11" data-vaul-no-drag>
            <span className="absolute inset-x-0 top-5 h-1 rounded-full bg-line" />
            <span className="absolute top-5 h-1 rounded-full bg-ink" style={{ left: `${(from / c.max) * 100}%`, right: `${100 - (to / c.max) * 100}%` }} />
            <input aria-label="Цена от" aria-valuetext={money(from)} className="range" max={c.max} min={0} onChange={(e) => setPrice(Math.min(+e.target.value, to - 1000), to)} step={1000} type="range" value={from} />
            <input aria-label="Цена до" aria-valuetext={money(to)} className="range" max={c.max} min={0} onChange={(e) => setPrice(from, Math.max(+e.target.value, from + 1000))} step={1000} type="range" value={to} />
          </div>
        </Block>
        <Block title="Бренд">{pills('brand', c.brands)}</Block>
      </div>
    </Sheet>
  )
}
