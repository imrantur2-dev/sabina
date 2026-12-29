import { Check, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { store } from '@/config/store'
import { money, optionLabel, orderUrl, plural } from '@/lib/order'
import { cover } from '@/lib/photos'
import { useCart } from '@/store/cart'
import { Magnetic } from './Magnetic'
import { Photo } from './Photo'
import { PriceRow } from './ProductCard'
import { Sheet } from './Sheet'

const FORM = 'sabina-form'
const savedForm = () => {
  const blank = { name: '', delivery: store.delivery[0].id, address: '', shop: store.shops[0] }
  try {
    return { ...blank, ...JSON.parse(sessionStorage.getItem(FORM) ?? '{}') } as typeof blank
  } catch {
    return blank
  }
}

export function CartSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const cart = useCart()
  const [form, setForm] = useState(savedForm)
  const [error, setError] = useState(false)
  const linkRef = useRef<HTMLAnchorElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  /** Ссылка отправленного заказа, чтобы открыть WhatsApp ещё раз, если чат не открылся. */
  const [sent, setSent] = useState('')
  const empty = cart.lines.length === 0
  const url = orderUrl(cart.lines, form)
  const close = (o: boolean) => {
    onOpenChange(o)
    if (!o) setSent('')
  }
  const finish = () => {
    cart.clear()
    close(false)
  }

  useEffect(() => {
    try {
      sessionStorage.setItem(FORM, JSON.stringify(form))
    } catch {
      /* хранилище закрыто: форма живёт до обновления страницы */
    }
  }, [form])

  const check = (e: { preventDefault: () => void }) => {
    if (form.name.trim()) return setSent(url)
    e.preventDefault()
    setError(true)
    nameRef.current?.focus()
  }

  return (
    <Sheet
      footer={
        sent && !empty ? (
          <div className="space-y-2">
            <button className="btn" onClick={finish} type="button">
              Отправлено, очистить корзину
            </button>
            <button className="btn bg-card text-ink" onClick={() => setSent('')} type="button">
              Вернуться к корзине
            </button>
          </div>
        ) : empty ? (
          <button className="btn" onClick={() => close(false)} type="button">
            К товарам
          </button>
        ) : (
          <>
            <div className="num mb-3 space-y-1">
              {cart.saved > 0 && (
                <p className="flex justify-between text-[15px]">
                  <span>Ваша выгода</span>
                  <span className="rounded-full bg-pink px-2.5 font-semibold">−{money(cart.saved)}</span>
                </p>
              )}
              <p className="flex items-baseline justify-between">
                <span className="text-[16px]">Итого</span>
                <span className="font-display text-[26px] leading-tight font-extrabold">{money(cart.total)}</span>
              </p>
            </div>
            <Magnetic>
              <a className="btn" href={url} onClick={check} ref={linkRef} rel="noreferrer" target="_blank">
                Отправить заказ в WhatsApp
              </a>
            </Magnetic>
          </>
        )
      }
      onOpenChange={close}
      open={open}
      title={sent && !empty ? 'Проверьте WhatsApp' : 'Корзина'}
    >
      <div className="px-5 pb-6">
        {cart.gone.length > 0 && !sent && (
          <p className="mb-5 rounded-2xl bg-card px-4 py-3 text-[15px]">Закончилось и не войдёт в заказ: {cart.gone.join(', ')}.</p>
        )}
        {sent && !empty ? (
          <div className="py-4 text-[16px] leading-relaxed" role="status">
            <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-blush">
              <Check aria-hidden className="size-7" />
            </span>
            <p className="font-medium">Заказ уже написан в чате. Нажмите там «Отправить», и менеджер ответит вам.</p>
            <p className="mt-2 text-muted">
              Чат не открылся?{' '}
              <a className="inline-flex min-h-11 items-center text-ink underline underline-offset-4" href={sent} rel="noreferrer" target="_blank">
                Открыть WhatsApp ещё раз
              </a>
            </p>
          </div>
        ) : empty ? (
          <p className="py-6 text-[16px] text-muted">Пока пусто. Начните с хитов: их выбирают чаще всего.</p>
        ) : (
          <>
            <ul className="space-y-4">
              {cart.lines.map((l) => (
                <li className="flex gap-3" key={`${l.product.id}-${l.option.name}`}>
                  <Photo className="size-[92px] shrink-0 self-start rounded-2xl" eager src={cover(l.product, l.option)} />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[15px] leading-tight font-extrabold">{l.product.brand}</p>
                    <p className="text-[14px] leading-snug">{l.product.name}</p>
                    <p className="text-[13px] text-muted">{optionLabel(l.product, l.option)}</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full bg-card">
                        <button aria-label={`Меньше: ${l.product.name}`} className="flex size-11 items-center justify-center" onClick={() => cart.change(l.product.id, l.option.name, -1)} type="button">
                          <Minus className="size-4" />
                        </button>
                        <span className="num w-5 text-center font-semibold">{l.qty}</span>
                        <button aria-label={`Ещё: ${l.product.name}`} className="flex size-11 items-center justify-center" onClick={() => cart.change(l.product.id, l.option.name, 1)} type="button">
                          <Plus className="size-4" />
                        </button>
                      </div>
                      <PriceRow className="flex-col items-end text-[16px]" old={l.option.old && l.option.old * l.qty} price={l.option.price * l.qty} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {(cart.masks > 0 || cart.masksLeft > 0) && (
              <p className="num mt-5 rounded-2xl bg-blush px-4 py-3 text-[15px] font-medium">
                {cart.masks > 0 && `Акция «3 по цене 2»: −${money(cart.masks)}. `}
                {cart.masksLeft > 0 && `Добавьте ещё ${cart.masksLeft} ${plural(cart.masksLeft, 'маску', 'маски', 'масок')}, и одна будет в подарок.`}
              </p>
            )}
            <form
              className="mt-7 space-y-5"
              onSubmit={(e) => {
                e.preventDefault()
                linkRef.current?.click()
              }}
            >
              <label className="block">
                <span className="mb-2 block font-display text-[17px] font-bold">Ваше имя</span>
                <input
                  aria-describedby={error ? 'name-error' : undefined}
                  aria-invalid={error}
                  autoComplete="given-name"
                  className="field aria-invalid:ring-2 aria-invalid:ring-pink"
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value })
                    setError(false)
                  }}
                  ref={nameRef}
                  value={form.name}
                />
                {error && (
                  <span className="mt-1.5 block text-[14px] font-medium" id="name-error">
                    Напишите имя, чтобы мы знали, как к вам обращаться
                  </span>
                )}
              </label>
              <fieldset>
                <legend className="mb-2 font-display text-[17px] font-bold">Как получить</legend>
                <div className="space-y-2">
                  {store.delivery.map((d) => {
                    const on = form.delivery === d.id
                    return (
                      <div className={`rounded-2xl border-2 bg-card transition-colors ${on ? 'border-ink' : 'border-card'}`} key={d.id}>
                        <label className="flex min-h-14 items-center gap-3 px-3.5 py-2">
                          <input checked={on} className="size-5 shrink-0 accent-ink" name="delivery" onChange={() => setForm({ ...form, delivery: d.id })} type="radio" />
                          <span>
                            <span className="block text-[16px] leading-tight font-medium">{d.label}</span>
                            <span className="text-[13px] text-muted">{d.hint}</span>
                          </span>
                        </label>
                        {on && (
                          <div className="px-3 pb-3">
                            {d.ask ? (
                              <input aria-label={d.ask} className="field bg-white" onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder={`${d.ask} (можно позже)`} value={form.address} />
                            ) : (
                              <select aria-label="Магазин для самовывоза" className="field bg-white" onChange={(e) => setForm({ ...form, shop: e.target.value })} value={form.shop}>
                                {store.shops.map((s) => (
                                  <option key={s}>{s}</option>
                                ))}
                              </select>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </fieldset>
              <p className="text-[13px] leading-relaxed text-muted">{store.privacy}</p>
              <button className="sr-only" tabIndex={-1} type="submit">
                Отправить
              </button>
            </form>
          </>
        )}
      </div>
    </Sheet>
  )
}
