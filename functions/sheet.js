/**
 * Cloudflare Pages: отдаёт каталог из Google Таблицы через кэш.
 * Сколько бы людей ни зашло, к Google уходит не больше запроса в минуту с одного узла.
 * Если Google не отвечает, покупатели видят последнюю удачную копию.
 */
const SHEET = '1a0aHn-boo3cGRy-OeYng0n7hCy7-d6_SQ_SYlJkOPPA'
const LISTS = ['432124078', '777001']
const FRESH = 60_000

const csv = (body, at) =>
  new Response(body, { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'public, max-age=604800', 'x-saved-at': String(at) } })
const reply = (r) => {
  const out = new Response(r.body, r)
  out.headers.set('cache-control', 'no-store')
  return out
}

export async function onRequestGet({ request, waitUntil }) {
  const gid = new URL(request.url).searchParams.get('gid')
  if (!LISTS.includes(gid)) return new Response('Нет такого листа', { status: 404 })
  const key = new Request(new URL(`/sheet?gid=${gid}`, request.url))
  const copy = await caches.default.match(key)
  if (copy && Date.now() - Number(copy.headers.get('x-saved-at')) < FRESH) return reply(copy)
  try {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/export?format=csv&gid=${gid}`, { signal: AbortSignal.timeout(8000) })
    // закрытая таблица отвечает страницей входа, а не CSV
    if (!r.ok || !r.headers.get('content-type')?.includes('text/csv')) throw new Error(String(r.status))
    const body = await r.text()
    const at = Date.now()
    waitUntil(caches.default.put(key, csv(body, at)))
    return reply(csv(body, at))
  } catch {
    return copy ? reply(copy) : new Response('Таблица не ответила', { status: 502 })
  }
}
