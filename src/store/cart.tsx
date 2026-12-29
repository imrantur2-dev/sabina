import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import { useProducts } from '@/data/sheet'
import { type Line, totals } from '@/lib/order'

const KEY = 'sabina-cart'
const key = (id: string, option: string) => `${id}@${option}`

function useCartState() {
  const catalog = useProducts()
  const [items, setItems] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '{}')
    } catch {
      return {}
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      /* приватный режим: корзина живёт до закрытия вкладки */
    }
  }, [items])

  return useMemo(() => {
    const lines: Line[] = Object.entries(items).flatMap(([k, qty]) => {
      const cut = k.indexOf('@')
      const product = catalog.find((p) => p.id === k.slice(0, cut))
      const option = product?.options.find((o) => o.name === k.slice(cut + 1))
      return product && option && !product.soldOut ? [{ product, option, qty }] : []
    })
    /** Лежало в корзине, но закончилось: в заказ не попадёт. */
    const gone = [...new Set(Object.keys(items).flatMap((k) => catalog.find((p) => p.id === k.slice(0, k.indexOf('@')) && p.soldOut)?.name ?? []))]
    return {
      lines,
      gone,
      clear: () => setItems({}),
      count: lines.reduce((s, l) => s + l.qty, 0),
      ...totals(lines),
      qty: (id: string, option: string) => items[key(id, option)] ?? 0,
      change: (id: string, option: string, by: number) =>
        setItems((all) => {
          const k = key(id, option)
          const next = Math.min(99, (all[k] ?? 0) + by)
          if (next > 0) return { ...all, [k]: next }
          const { [k]: _, ...rest } = all
          return rest
        }),
    }
  }, [items, catalog])
}

const Ctx = createContext<ReturnType<typeof useCartState> | null>(null)
export const CartProvider = ({ children }: { children: ReactNode }) => <Ctx value={useCartState()}>{children}</Ctx>
export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart вне CartProvider')
  return c
}
