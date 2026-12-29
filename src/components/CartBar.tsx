import { AnimatePresence, motion } from 'motion/react'
import { money, plural } from '@/lib/order'
import { useCart } from '@/store/cart'
import { Magnetic } from './Magnetic'
import { Price } from './Price'

export function CartBar({ onOpen }: { onOpen: () => void }) {
  const cart = useCart()
  return (
    <AnimatePresence>
      {cart.count > 0 && (
        <motion.div animate={{ y: 0 }} className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))]" exit={{ y: '120%' }} initial={{ y: '120%' }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
          <Magnetic className="pointer-events-auto mx-auto max-w-[480px]">
            <button className="flex w-full items-center justify-between gap-3 rounded-[24px] bg-ink py-2 pr-2 pl-5 text-left text-white shadow-[0_12px_32px_rgb(17_17_17/0.28)]" onClick={onOpen} type="button">
              <span className="num min-w-0">
                <span className="block text-[13px] leading-tight text-white/75">
                  {cart.count} {plural(cart.count, 'товар', 'товара', 'товаров')}
                  {cart.saved > 0 && <span className="text-[#ff8ab3]">, выгода {money(cart.saved)}</span>}
                </span>
                <Price className="font-display text-[20px] leading-tight font-extrabold" value={cart.total} />
              </span>
              <span className="shrink-0 rounded-[18px] bg-white px-5 py-3.5 text-[16px] leading-none font-semibold text-ink">Корзина</span>
            </button>
          </Magnetic>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
