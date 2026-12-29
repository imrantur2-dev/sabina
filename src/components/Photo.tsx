import { useState } from 'react'
import { cn } from '@/lib/utils'

/** Пока фото грузится, на его месте мерцает заготовка. */
export function Photo({ src, alt = '', className, eager }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  const [state, setState] = useState<'wait' | 'ok' | 'fail'>('wait')
  return (
    <span className={cn('block aspect-square overflow-hidden bg-card', state === 'wait' && 'skeleton', className)}>
      {state === 'fail' || !src ? (
        <span className="flex size-full items-center justify-center p-3 text-center text-[13px] text-muted">Фото скоро добавим</span>
      ) : (
        <img
          alt={alt}
          className={cn('size-full object-cover transition-opacity duration-300', state === 'wait' && 'opacity-0')}
          decoding="async"
          draggable={false}
          height={640}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setState('fail')}
          onLoad={() => setState('ok')}
          ref={(el) => {
            if (el?.complete && el.naturalWidth && state === 'wait') setState('ok')
          }}
          src={src}
          width={640}
        />
      )}
    </span>
  )
}
