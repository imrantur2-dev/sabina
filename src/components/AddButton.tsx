import { Minus, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCart } from '@/store/cart'

/** Кнопка раскрывается в счётчик на месте. Поведение по мотивам KokonutUI cart-button. */
export function AddButton({ id, option, label, large, soldOut }: { id: string; option: string; label: string; large?: boolean; soldOut?: boolean }) {
  const cart = useCart()
  const qty = cart.qty(id, option)
  const h = large ? 'h-[54px]' : 'h-11'
  const step = `flex ${large ? 'w-14' : 'w-11'} h-full items-center justify-center rounded-full`
  if (soldOut) return <p className={`flex ${h} w-full items-center justify-center rounded-full bg-card text-[14px] text-muted`}>Нет в наличии</p>
  return (
    <motion.div
      animate={{ backgroundColor: qty ? '#111111' : '#d4ff00', color: qty ? '#ffffff' : '#111111' }}
      className={`relative ${h} w-full overflow-hidden rounded-full`}
      initial={false}
      transition={{ duration: 0.25 }}
      whileTap={{ scale: 0.95 }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {qty === 0 ? (
          <motion.button
            animate={{ opacity: 1, y: 0 }}
            aria-label={`Добавить в корзину: ${label}`}
            className={`flex size-full items-center justify-center gap-1 whitespace-nowrap font-semibold ${large ? 'text-base' : 'text-[15px]'}`}
            exit={{ opacity: 0, y: -14 }}
            initial={{ opacity: 0, y: 14 }}
            key="add"
            onClick={() => cart.change(id, option, 1)}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            type="button"
          >
            <Plus className="size-4" strokeWidth={2.4} /> В корзину
          </motion.button>
        ) : (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="flex size-full items-center justify-between"
            exit={{ opacity: 0, y: 14 }}
            initial={{ opacity: 0, y: 14 }}
            key="step"
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          >
            <button aria-label={qty === 1 ? `Убрать: ${label}` : `Меньше: ${label}`} className={step} onClick={() => cart.change(id, option, -1)} type="button">
              {qty === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
            </button>
            <motion.span animate={{ scale: 1 }} aria-live="polite" className="num text-[16px] font-semibold" initial={{ scale: 1.35 }} key={qty}>
              {qty}
            </motion.span>
            <button aria-label={`Ещё: ${label}`} className={step} onClick={() => cart.change(id, option, 1)} type="button">
              <Plus className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
