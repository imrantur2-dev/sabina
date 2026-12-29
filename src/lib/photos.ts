import type { Option, Product } from '@/data/catalog'

const files = import.meta.glob<string>('../assets/{products,promo}/*.webp', { eager: true, import: 'default' })
const byName = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.replace('../assets/products/', '').replace('../assets/', '').replace('.webp', ''), v]))

/** Имя файла с сайта, ссылка на картинку или ссылка на файл Google Диска. */
export function photo(name = ''): string {
  const drive = name.match(/drive\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/)
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w1000`
  return byName[name] ?? (/^https:\/\//.test(name) ? name : '')
}
export const cover = (p: Product, o: Option = p.options[0]) => photo(o.photo ?? p.photos[0] ?? p.options[0].photo)
/** Первым идёт фото выбранного варианта, затем остальные кадры товара. */
export const gallery = (p: Product, o: Option) => [...new Set([cover(p, o), ...p.photos.map(photo)])].filter(Boolean)
