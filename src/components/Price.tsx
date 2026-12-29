import { AnimatePresence, motion } from 'motion/react'
import { money } from '@/lib/order'
import { cn } from '@/lib/utils'

/** Цена мягко сменяется при выборе другого объёма. */
export function Price({ value, className }: { value: number; className?: string }) {
  return (
    <span aria-live="polite" className={cn('num relative inline-flex overflow-hidden whitespace-nowrap', className)}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-70%', opacity: 0 }}
          initial={{ y: '70%', opacity: 0 }}
          key={value}
          transition={{ duration: 0.24, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {money(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
