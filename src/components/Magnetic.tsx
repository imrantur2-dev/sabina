import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import type { PointerEvent, ReactNode } from 'react'

const spring = { stiffness: 260, damping: 16, mass: 0.5 }

/** Кнопка слегка тянется за курсором и пружинит при нажатии. На телефоне остаётся только пружина. */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const still = useReducedMotion()
  const x = useSpring(useMotionValue(0), spring)
  const y = useSpring(useMotionValue(0), spring)
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.12)
    y.set((e.clientY - r.top - r.height / 2) * 0.25)
  }
  return (
    <motion.div className={className} onPointerLeave={() => (x.set(0), y.set(0))} onPointerMove={move} style={{ x, y }} whileTap={still ? undefined : { scale: 0.96 }}>
      {children}
    </motion.div>
  )
}
