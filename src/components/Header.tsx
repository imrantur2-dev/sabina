import { Search, ShoppingBag, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { useCart } from '@/store/cart'

const hints = ['SPF', 'Увлажнение', 'Round Lab', 'Тинт', 'Маска', 'Подарок']

export function Header({ query, onQuery, onCart, onHome }: { query: string; onQuery: (q: string) => void; onCart: () => void; onHome: () => void }) {
  const { count } = useCart()
  const input = useRef<HTMLInputElement>(null)
  const [focus, setFocus] = useState(false)
  return (
    <header className="sticky top-0 z-40 bg-white">
      <div className="shell flex items-center gap-3 py-2 lg:gap-8">
        <button aria-label="Sabina Beauty Shop, на главную" className="shrink-0 text-left font-display leading-none font-extrabold" onClick={onHome} type="button">
          <span className="block text-[21px] tracking-[-0.05em] lg:text-[28px]">SABINA</span>
          <span className="block text-[9.5px] tracking-[0.01em] lg:text-[12.500px]">BEAUTY SHOP</span>
        </button>
        <form className="relative min-w-0 flex-1" onSubmit={(e) => (e.preventDefault(), input.current?.blur())} role="search">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2" />
          <input
            aria-label="Поиск по бренду, товару или задаче"
            className={`h-11 w-full rounded-full bg-card pl-10 ${query ? 'pr-11' : 'pr-3'} text-[16px] outline-none placeholder:text-ellipsis placeholder:text-muted focus:ring-2 focus:ring-ink`}
            enterKeyHint="search"
            onBlur={() => setFocus(false)}
            onChange={(e) => onQuery(e.target.value)}
            onFocus={() => setFocus(true)}
            placeholder="Бренд или средство"
            ref={input}
            type="search"
            value={query}
          />
          {query && (
            <button aria-label="Очистить поиск" className="absolute top-0 right-0 flex size-11 items-center justify-center" onClick={() => (onQuery(''), input.current?.focus())} type="button">
              <X className="size-4" />
            </button>
          )}
        </form>
        <button aria-label={`Корзина, товаров: ${count}`} className="relative -mr-1.5 flex size-11 shrink-0 items-center justify-center" onClick={onCart} type="button">
          <ShoppingBag className="size-6" strokeWidth={1.8} />
          {count > 0 && (
            <motion.span animate={{ scale: 1 }} className="num absolute top-0.5 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-pink px-1 text-[12px] font-semibold" initial={{ scale: 0.4 }} key={count} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
              {count}
            </motion.span>
          )}
        </button>
      </div>
      {focus && !query && (
        <div className="absolute inset-x-0 top-full bg-white pb-3 shadow-[0_16px_24px_-16px_rgb(17_17_17/0.25)]">
          <div className="shell no-scrollbar flex gap-2 overflow-x-auto pt-1">
            {hints.map((h) => (
              <button className="pill" key={h} onClick={() => onQuery(h)} onPointerDown={(e) => e.preventDefault()} type="button">
                {h}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
