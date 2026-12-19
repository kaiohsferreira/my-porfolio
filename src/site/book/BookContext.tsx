import { createContext, useContext } from 'react'
import type { BookApi } from './useBook'

export interface BookContextValue extends BookApi {
  /** Nome de cada capítulo no idioma atual, na ordem das aberturas (0 = capa). */
  chapters: string[]
}

export const BookContext = createContext<BookContextValue | null>(null)

export function useBookContext() {
  const ctx = useContext(BookContext)
  if (!ctx) throw new Error('useBookContext must be used inside BookPortfolio')
  return ctx
}
