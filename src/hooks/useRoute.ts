import { useEffect, useState } from 'react'
import { useProducts } from '@/data/sheet'

const read = () => window.location.hash.slice(1)

const replace = (name: string) => {
  try {
    history.replaceState(null, '', `#${name}`)
  } catch {
    window.location.hash = name
  }
}

/** Адрес аромата (#delina): ссылкой можно поделиться, кнопка «Назад» закрывает карточку. */
export function useRoute() {
  const catalog = useProducts()
  const [hash, setId] = useState<string | null>(read)
  const id = catalog.some((p) => p.id === hash) ? hash : null
  useEffect(() => {
    const on = () => setId(read())
    window.addEventListener('popstate', on)
    window.addEventListener('hashchange', on)
    return () => {
      window.removeEventListener('popstate', on)
      window.removeEventListener('hashchange', on)
    }
  }, [])
  return {
    id,
    open: (next: string) => {
      if (id) replace(next)
      else window.location.hash = next
      setId(next)
    },
    close: () => {
      if (id) replace('catalog')
      setId(null)
    },
  }
}
