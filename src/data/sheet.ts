import { useSyncExternalStore } from 'react'
import { store } from '@/config/store'
import { type Badge, catalog as builtIn, categories, type Option, type Product, purposes, skins } from './catalog'

/**
 * Каталог из Google Таблицы: включается, когда в src/config/store.ts указан sheetId.
 * Одна строка таблицы — один товар. Столбцы ищутся по заголовкам, их можно переставлять.
 * У товара с несколькими вариантами значения пишутся через точку с запятой: «Ribbon; Toast; Espresso».
 * Не загрузилось: остаётся последняя удачная копия или встроенный каталог.
 */
export const columns = ['Код', 'Бренд', 'Название', 'Категория', 'Метка', 'В тренде', '3 по цене 2', 'Объём', 'Вид варианта', 'Варианты', 'Цена', 'Старая цена', 'Цвет', 'Фото варианта', 'Ещё фото', 'Тип кожи', 'Задача', 'Описание', 'Как пользоваться', 'Кому подарок', 'Состав набора', 'Слова для поиска', 'Статус'] as const
type Column = (typeof columns)[number]

const KEY = `sabina-catalog-${store.sheetId}`
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim()
const number = (s = '') => Number(s.replace(/[.,]00?(?=\D*$)/, '').replace(/\D/g, '')) || 0
const list = (s: string) => s.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean)
const cells = (s: string) => s.split(/[;\n]/).map((x) => x.trim())
const yes = (s: string) => ['да', 'true', '1', '+'].includes(norm(s))

const translit: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' }
const slug = (s: string) =>
  norm(s).replace(/[а-я]/g, (c) => translit[c] ?? '').normalize('NFD').replace(/[\u0300-\u036f’'`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function parseCsv(text: string) {
  const rows: string[][] = [['']]
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    const row = rows[rows.length - 1]
    if (quoted) {
      if (c !== '"') row[row.length - 1] += c
      else if (text[i + 1] === '"') row[row.length - 1] += text[++i]
      else quoted = false
    } else if (c === '"') quoted = true
    else if (c === ',') row.push('')
    else if (c === '\n') rows.push([''])
    else if (c !== '\r') row[row.length - 1] += c
  }
  return rows
}

export function toProducts(rows: string[][]): Product[] {
  const at = rows.findIndex((r) => r.some((c) => norm(c) === 'название'))
  if (at < 0) return []
  const head = rows[at].map(norm)
  const used = new Set<string>()
  return rows.slice(at + 1).flatMap((row): Product[] => {
    const get = (title: Column) => row[head.indexOf(norm(title))]?.trim() ?? ''
    const status = norm(get('Статус'))
    const name = get('Название')
    if (!name || status === 'скрыт') return []
    const pick = (from: string[], s: string) => list(s).flatMap((w) => from.filter((x) => norm(x) === norm(w)))
    const [prices, olds, colors, shots] = (['Цена', 'Старая цена', 'Цвет', 'Фото варианта'] as const).map((c) => cells(get(c)))
    const volume = get('Объём')
    const names = get('Варианты') ? cells(get('Варианты')).filter(Boolean) : [volume || 'Стандарт']
    // одна цена на все варианты: достаточно написать её один раз
    const at1 = (a: string[], i: number) => a[i] || (a.length === 1 ? a[0] : '')
    const options: Option[] = names.map((title, i) => ({
      name: title,
      price: number(at1(prices, i)),
      ...(number(at1(olds, i)) && { old: number(at1(olds, i)) }),
      ...(colors[i] && { color: colors[i] }),
      ...(shots[i] && { photo: shots[i] }),
    })).filter((o) => o.price)
    if (!options.length) return []
    let id = get('Код') || slug(`${get('Бренд')} ${name}`) || 'tovar'
    while (used.has(id)) id += '-2'
    used.add(id)
    const badge = get('Метка').toUpperCase()
    return [{
      id, name, options,
      brand: get('Бренд'),
      categories: categories.filter((c) => list(get('Категория')).some((w) => norm(w) === norm(c.label))).map((c) => c.id),
      ...(badge && { badge: badge as Badge }),
      ...(yes(get('В тренде')) && { trend: true }),
      ...(yes(get('3 по цене 2')) && { threeForTwo: true }),
      alias: get('Слова для поиска'),
      skin: pick(skins, get('Тип кожи')),
      purpose: pick(purposes, get('Задача')),
      ...(volume && { volume }),
      kind: (['Оттенок', 'Вид', 'Аромат'] as const).find((k) => norm(k) === norm(get('Вид варианта'))) ?? 'Объём',
      photos: cells(get('Ещё фото')).filter(Boolean),
      about: get('Описание'),
      how: get('Как пользоваться'),
      ...(get('Кому подарок') && { gift: { who: get('Кому подарок'), items: cells(get('Состав набора')).filter(Boolean) } }),
      ...(status === 'нет в наличии' && { soldOut: true }),
    }]
  })
}

/** Встроенный каталог в виде таблицы: готовый файл для импорта в Google Таблицы. */
export function toCsv(products: Product[]) {
  const quote = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
  const join = (o: Option[], f: (o: Option) => string | number | undefined) => (o.some(f) ? o.map((x) => f(x) ?? '').join('; ') : '')
  const row = (p: Product): Record<Column, string> => ({
    Код: p.id, Бренд: p.brand, Название: p.name,
    Категория: categories.filter((c) => p.categories.includes(c.id)).map((c) => c.label).join(', '),
    Метка: p.badge ?? '', 'В тренде': p.trend ? 'да' : '', '3 по цене 2': p.threeForTwo ? 'да' : '',
    Объём: p.volume ?? '', 'Вид варианта': p.kind, Варианты: join(p.options, (o) => o.name),
    Цена: join(p.options, (o) => o.price), 'Старая цена': join(p.options, (o) => o.old), Цвет: join(p.options, (o) => o.color),
    'Фото варианта': join(p.options, (o) => o.photo), 'Ещё фото': p.photos.join('; '),
    'Тип кожи': p.skin.join(', '), Задача: p.purpose.join(', '), Описание: p.about, 'Как пользоваться': p.how,
    'Кому подарок': p.gift?.who ?? '', 'Состав набора': p.gift?.items.join('; ') ?? '', 'Слова для поиска': p.alias, Статус: p.soldOut ? 'нет в наличии' : 'в наличии',
  })
  return [columns.join(','), ...products.map((p) => columns.map((c) => quote(row(p)[c])).join(','))].join('\n')
}

const saved = (): Product[] | null => {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return Array.isArray(p) && p.length ? p : null
  } catch {
    return null
  }
}

let products = (store.sheetId && saved()) || builtIn
let loadedAt = 0
const listeners = new Set<() => void>()

async function load() {
  if (!store.sheetId || Date.now() - loadedAt < 60_000) return
  loadedAt = Date.now()
  try {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${store.sheetId}/export?format=csv&t=${loadedAt}`)
    if (!r.ok) throw new Error(String(r.status))
    const next = toProducts(parseCsv(await r.text()))
    if (!next.length || JSON.stringify(next) === JSON.stringify(products)) return
    products = next
    listeners.forEach((f) => f())
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    loadedAt = 0 // попробуем снова, когда вкладку откроют
  }
}
if (typeof document !== 'undefined') {
  load()
  document.addEventListener('visibilitychange', () => !document.hidden && load())
}

const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => listeners.delete(f)
}
export const useProducts = () => useSyncExternalStore(subscribe, () => products)
