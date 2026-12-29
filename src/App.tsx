import { SlidersHorizontal, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CartBar } from '@/components/CartBar'
import { CartSheet } from '@/components/CartSheet'
import { Chips } from '@/components/Chips'
import { FilterSheet } from '@/components/FilterSheet'
import { Header } from '@/components/Header'
import { ProductCard } from '@/components/ProductCard'
import { PromoWheel } from '@/components/PromoWheel'
import { QuickView } from '@/components/QuickView'
import { Gifts, Row } from '@/components/Shelves'
import { store } from '@/config/store'
import { categories, discount } from '@/data/catalog'
import { useProducts } from '@/data/sheet'
import { type Group, type Sort, useCatalog } from '@/hooks/useCatalog'
import { useRoute } from '@/hooks/useRoute'
import { money, plural } from '@/lib/order'
import { CartProvider } from '@/store/cart'

const PAGE = 24

function Shop() {
  const products = useProducts()
  const c = useCatalog()
  const route = useRoute()
  const [cart, setCart] = useState(false)
  const [filters, setFilters] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const list = c.list
  useEffect(() => setLimit(PAGE), [list])
  const top = useRef<HTMLDivElement>(null)

  /** Подборка начинается сразу под шапкой: товары видны без прокрутки. */
  const show = (part: Parameters<typeof c.show>[0]) => {
    c.show(part)
    requestAnimationFrame(() => {
      const y = (top.current?.getBoundingClientRect().top ?? 0) + scrollY - 60
      scrollTo({ top: y })
    })
  }
  const search = (query: string) => {
    c.show({ query })
    scrollTo({ top: 0, behavior: 'instant' })
  }
  const groups: Group[] = ['skin', 'purpose', 'brand']
  const tags = [
    ...groups.flatMap((g) => c[g].map((v) => ({ label: v, off: () => c.toggle(g, v) }))),
    ...(c.price ? [{ label: `${money(c.price[0])} – ${money(c.price[1])}`, off: () => c.set({ price: null }) }] : []),
  ]
  const title = c.query ? `«${c.query.trim()}»` : (c.promoInfo?.title ?? (c.sale ? 'Скидки и спецпредложения' : undefined) ?? categories.find((x) => x.id === c.category)?.label ?? 'Все товары')

  return (
    <>
      {store.demo && <p className="bg-ink px-4 py-1.5 text-center text-[12px] leading-snug text-white">Демо, не официальный сайт. Цены примерные.</p>}
      <Header onCart={() => setCart(true)} onHome={() => (c.reset(), scrollTo({ top: 0 }))} onQuery={search} query={c.query} />
      <main className="pb-16">
        <h1 className="sr-only">{store.name}: косметика и уход, {store.city}</h1>
        {!c.query && (
          <div className="pt-1 pb-1">
            <PromoWheel onPick={(promo) => show({ promo })} />
          </div>
        )}
        <div ref={top} />
        <Chips onChange={(category) => show({ category })} value={c.category} />

        {c.clean && (
          <div className="space-y-9 pt-3 pb-10 lg:space-y-14 lg:pt-6">
            <Row badge="ХИТ" eager list={products.filter((p) => p.trend)} onOpen={route.open} title="🔥 Сейчас в тренде" />
            <Gifts list={products.filter((p) => p.gift)} onOpen={route.open} />
            <Row list={products.filter((p) => discount(p) > 0 && !p.gift)} onAll={() => show({ sale: true })} onOpen={route.open} title="⚡ Скидки и спецпредложения" />
          </div>
        )}

        <section className="shell scroll-mt-32" id="catalog">
          <div className="flex items-end justify-between gap-3 pt-2 pb-3">
            <div>
              <h2 className="text-[23px] leading-tight font-extrabold text-balance lg:text-[34px]">{title}</h2>
              <p aria-live="polite" className="num text-[14px] text-muted">
                {c.list.length} {plural(c.list.length, 'товар', 'товара', 'товаров')}
              </p>
            </div>
          </div>
          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-4">
            <button className="pill gap-2" onClick={() => setFilters(true)} type="button">
              <SlidersHorizontal className="size-4" /> Фильтры
              {c.active > 0 && <span className="num flex size-5 items-center justify-center rounded-full bg-pink text-[12px] font-semibold">{c.active}</span>}
            </button>
            <select aria-label="Порядок" className="pill appearance-none" onChange={(e) => c.setSort(e.target.value as Sort)} value={c.sort}>
              <option value="featured">Сначала популярные</option>
              <option value="cheap">Сначала дешевле</option>
              <option value="dear">Сначала дороже</option>
              <option value="sale">Больше скидка</option>
            </select>
            {tags.map((t) => (
              <button aria-label={`Убрать фильтр: ${t.label}`} className="pill num gap-1.5 bg-ink text-white" key={t.label} onClick={t.off} type="button">
                {t.label} <X className="size-4" />
              </button>
            ))}
          </div>

          {list.length ? (
            <>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-10">
              <AnimatePresence mode="popLayout">
                {list.slice(0, limit).map((p) => (
                  <motion.li animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} initial={{ opacity: 0, scale: 0.96 }} key={p.id} layout="position" transition={{ duration: 0.22 }}>
                    <ProductCard onOpen={route.open} p={p} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {list.length > limit && (
              <button className="btn mx-auto mt-8 max-w-[360px]" onClick={() => setLimit(limit + PAGE)} type="button">
                Показать ещё {Math.min(PAGE, list.length - limit)}
              </button>
            )}
            </>
          ) : (
            <div className="rounded-[22px] bg-card px-5 py-10 text-center">
              <p className="font-display text-[20px] font-extrabold">Такого пока нет</p>
              <p className="mx-auto mt-1 max-w-sm text-[15px] text-muted">Попробуйте другое слово или снимите фильтры.</p>
              <button className="btn mx-auto mt-5 w-auto" onClick={c.reset} type="button">
                Показать все товары
              </button>
            </div>
          )}
        </section>
      </main>

      <section aria-labelledby="how" className="shell pb-14 lg:pb-20">
        <h2 className="mb-5 text-[23px] leading-tight font-extrabold lg:text-[34px]" id="how">Как заказать</h2>
        <ol className="grid gap-5 md:grid-cols-3 md:gap-8">
          {store.steps.map((s, i) => (
            <li className="flex gap-3.5" key={s.title}>
              <span aria-hidden className="num flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white">{i + 1}</span>
              <div>
                <h3 className="pt-1 text-[17px] leading-snug font-bold">{s.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer className="bg-card pt-10 pb-32">
        <div className="shell grid gap-8 text-[15px] leading-relaxed md:grid-cols-3">
          <div>
            <p className="font-display text-[20px] font-extrabold">{store.name}</p>
            <a className="num mt-2 inline-flex min-h-11 items-center text-[17px] font-semibold" href={`tel:${store.phone.replace(/[^+\d]/g, '')}`}>
              {store.phone}
            </a>
            <p className="text-muted">{store.hours}</p>
          </div>
          <div>
            <h3 className="mb-1 text-[16px] font-bold">Магазины в Актобе</h3>
            {store.shops.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>
          <div className="flex flex-col items-start">
            {store.links.map((l) => (
              <a className="inline-flex min-h-11 items-center underline decoration-ink/25 underline-offset-4" href={l.url} key={l.url} rel="noreferrer" target="_blank">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {!cart && <CartBar onOpen={() => setCart(true)} />}
      <FilterSheet c={c} onOpenChange={setFilters} open={filters} />
      <QuickView id={route.id} onClose={route.close} />
      <CartSheet onOpenChange={setCart} open={cart} />
    </>
  )
}

export default function App() {
  return (
    <CartProvider>
      <Shop />
    </CartProvider>
  )
}
