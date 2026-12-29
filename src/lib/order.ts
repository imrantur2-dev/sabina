import { store } from '@/config/store'
import type { Option, Product } from '@/data/catalog'

export interface Line { product: Product; option: Option; qty: number }
export const money = (n: number) => `${n.toLocaleString('ru-RU').replace(/\s/g, '\u00A0')}\u00A0₸`

export function plural(n: number, one: string, few: string, many: string) {
  const d = n % 10
  const h = n % 100
  if (d === 1 && h !== 11) return one
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many
}

/** «10 мл, оттенок Ribbon» или просто «200 мл». */
export const optionLabel = (p: Product, o: Option) =>
  [p.volume, o.name === p.volume ? '' : p.kind === 'Объём' || p.kind === 'Вид' ? o.name.toLowerCase() : `${p.kind.toLowerCase()} ${o.name}`].filter(Boolean).join(', ')

/** Сумма, выгода по старым ценам и каждая третья маска бесплатно (самая дешёвая из набора). */
export function totals(lines: Line[]) {
  const sum = (f: (l: Line) => number) => lines.reduce((s, l) => s + f(l) * l.qty, 0)
  const goods = sum((l) => l.option.price)
  const units = lines.filter((l) => l.product.threeForTwo).flatMap((l) => Array<number>(l.qty).fill(l.option.price)).sort((a, b) => a - b)
  const masks = units.slice(0, Math.floor(units.length / 3)).reduce((s, x) => s + x, 0)
  const full = sum((l) => Math.max(l.option.old ?? 0, l.option.price))
  return { goods, masks, total: goods - masks, saved: full - goods + masks, full, masksLeft: units.length ? (3 - (units.length % 3)) % 3 : 0 }
}

export function orderUrl(lines: Line[], form: { name: string; delivery: string; address: string; shop: string }) {
  const way = store.delivery.find((d) => d.id === form.delivery) ?? store.delivery[0]
  const t = totals(lines)
  const where = way.ask ? form.address.trim() : form.shop
  const text = [
    `Здравствуйте! Хочу оформить заказ в *${store.name}*`,
    '',
    ...lines.map((l, i) => `${i + 1}. *${l.product.brand}*, ${l.product.name}\n    ${optionLabel(l.product, l.option)}\n    ${l.qty} шт × ${money(l.option.price)} = ${money(l.option.price * l.qty)}`),
    '',
    ...(t.masks ? [`Акция «3 по цене 2»: −${money(t.masks)}`] : []),
    `*Итого: ${money(t.total)}*`,
    ...(t.saved ? [`Моя выгода: ${money(t.saved)}`] : []),
    '',
    `Имя: ${form.name.trim()}`,
    `Получение: ${way.label}${where ? `, ${where}` : ''}`,
  ].join('\n')
  return `https://wa.me/${store.orderWhatsapp}?text=${encodeURIComponent(text)}`
}
