import { useMemo, useState } from 'react'
import { categories, type CategoryId, discount, type Product, type Promo, showcases } from '@/data/catalog'
import { useProducts, usePromos } from '@/data/sheet'

export type Group = 'skin' | 'purpose' | 'brand'
export type Sort = 'featured' | 'cheap' | 'dear' | 'sale'
interface State { query: string; category: CategoryId | null; promo: string | null; sale: boolean; skin: string[]; purpose: string[]; brand: string[]; price: [number, number] | null }
const blank: State = { query: '', category: null, promo: null, sale: false, skin: [], purpose: [], brand: [], price: null }

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[’'`.\-+]/g, '')
/** «увлажнение» и «увлажняющий» должны находить одно и то же. */
const stem = (w: string) => (/[а-я]/.test(w) && w.length > 7 ? w.slice(0, 6) : /[а-я]/.test(w) && w.length > 5 ? w.slice(0, -1) : w)
const index = new WeakMap<Product, string>()
const text = (p: Product) => {
  if (!index.has(p)) index.set(p, norm([p.brand, p.name, p.alias, p.skin.join(' '), p.purpose.join(' '), p.options.map((o) => o.name).join(' '), categories.filter((c) => p.categories.includes(c.id)).map((c) => c.label).join(' ')].join(' ')))
  return index.get(p)!
}
const find = (p: Product, query: string) => norm(query).split(/\s+/).filter(Boolean).every((w) => text(p).includes(stem(w)))
const inPromo = (p: Product, promo: Promo) => {
  const category = categories.find((c) => norm(c.label) === norm(promo.show))
  return category ? p.categories.includes(category.id) : (showcases[promo.show]?.(p) ?? find(p, promo.show))
}
const fits = (p: Product, s: State, promo?: Promo) =>
  find(p, s.query) &&
  (!s.category || p.categories.includes(s.category)) &&
  (!s.sale || discount(p) > 0) &&
  (!promo || inPromo(p, promo)) &&
  (!s.skin.length || s.skin.some((x) => p.skin.includes(x))) &&
  (!s.purpose.length || s.purpose.some((x) => p.purpose.includes(x))) &&
  (!s.brand.length || s.brand.includes(p.brand)) &&
  (!s.price || p.options.some((o) => o.price >= s.price![0] && o.price <= s.price![1]))

export function useCatalog() {
  const catalog = useProducts()
  const promos = usePromos()
  const [state, setState] = useState(blank)
  const [sort, setSort] = useState<Sort>('featured')
  const set = (part: Partial<State>) => setState((s) => ({ ...s, ...part }))
  const promoInfo = promos.find((x) => x.id === state.promo)
  const list = useMemo(() => {
    const found = catalog.filter((p) => fits(p, state, promoInfo))
    const price = (p: Product) => p.options[0].price
    if (sort === 'cheap') found.sort((a, b) => price(a) - price(b))
    if (sort === 'dear') found.sort((a, b) => price(b) - price(a))
    if (sort === 'sale') found.sort((a, b) => discount(b) - discount(a))
    return found
  }, [catalog, state, sort, promoInfo])
  const max = Math.ceil(Math.max(...catalog.flatMap((p) => p.options.map((o) => o.price))) / 1000) * 1000
  return {
    ...state, list, sort, setSort, set, max,
    brands: [...new Set(catalog.map((p) => p.brand))].sort(),
    promoInfo,
    /** Сколько фильтров включено в шторке. */
    active: state.skin.length + state.purpose.length + state.brand.length + (state.price ? 1 : 0),
    clean: JSON.stringify(state) === JSON.stringify(blank),
    toggle: (g: Group, v: string) => setState((s) => ({ ...s, [g]: s[g].includes(v) ? s[g].filter((x) => x !== v) : [...s[g], v] })),
    /** Категория или акция: начинаем подборку заново. */
    show: (part: Partial<State>) => setState({ ...blank, ...part }),
    resetFilters: () => set({ skin: [], purpose: [], brand: [], price: null }),
    reset: () => {
      setState(blank)
      setSort('featured')
    },
  }
}
export type Catalog = ReturnType<typeof useCatalog>
