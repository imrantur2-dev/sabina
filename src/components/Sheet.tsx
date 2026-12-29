/**
 * @author: @dorianbaffier
 * @description: Smooth Drawer
 * @license: MIT
 * @website: https://kokonutui.com
 *
 * Адаптировано: из шторки чекаута сделана универсальная шторка.
 * Телефон: выезжает снизу и закрывается свайпом. Десктоп: выезжает справа.
 */
import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Drawer } from 'vaul'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/utils'

export interface SmoothDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  /** Скрыть видимый заголовок (для скринридера он остаётся). */
  bare?: boolean
  footer?: ReactNode
  children: ReactNode
  className?: string
}

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  bare,
  footer,
  children,
  className,
}: SmoothDrawerProps) {
  const desktop = useMediaQuery('(min-width: 1024px)')
  return (
    <Drawer.Root
      direction={desktop ? 'right' : 'bottom'}
      onOpenChange={onOpenChange}
      open={open}
      repositionInputs={false}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <Drawer.Content
          className={cn(
            'fixed z-50 flex flex-col overflow-hidden bg-white text-ink outline-none',
            desktop
              ? 'inset-y-0 right-0 w-[480px]'
              : 'inset-x-0 bottom-0 mx-auto max-h-[92dvh] w-full max-w-[600px] rounded-t-sheet',
            className,
          )}
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          {!desktop && (
            <span
              aria-hidden
              className="absolute top-2 left-1/2 z-20 h-1 w-10 -translate-x-1/2 rounded-full bg-ink/25"
            />
          )}
          <div
            className={cn(
              'flex shrink-0 items-center justify-between gap-4 pt-6 pr-3 pb-3 pl-5',
              bare && 'pointer-events-none absolute inset-x-0 top-0 z-10 justify-end',
            )}
          >
            <div className={cn(bare && 'sr-only')}>
              <Drawer.Title className="font-display text-[24px] font-extrabold leading-tight">{title}</Drawer.Title>
              {description && (
                <Drawer.Description className="mt-1 text-sm text-muted">{description}</Drawer.Description>
              )}
            </div>
            <Drawer.Close
              aria-label="Закрыть"
              className="pointer-events-auto flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-ink active:bg-line"
            >
              <X className="size-5" />
            </Drawer.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
          {footer && (
            <div className="shrink-0 border-t border-line bg-white px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
