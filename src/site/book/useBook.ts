import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'

/** Última abertura do livro: a contracapa, com o formulário de contato. */
export const LAST_PAGE = 5

/** Abaixo desta largura o livro mostra uma página por vez. */
const NARROW_BELOW = 860

/** Tempo da virada (1,1s no CSS) mais uma folga, até a face antiga poder sumir. */
const TURN_SETTLE_MS = 1300

export type PageSide = 'L' | 'R'

/**
 * `on`: a face está de frente e recebe clique e foco.
 * `pv`: aparece (durante a virada, ou é o outro lado da abertura no celular), mas não interage.
 * `off`: fora de vista; o conteúdo nem é desenhado.
 */
export type FaceState = 'on' | 'pv' | 'off'

interface BookState {
  /** 0 = capa fechada; n = as folhas 0..n-1 estão viradas. */
  page: number
  /** Qual página da abertura está em cena. Só muda o que se vê abaixo de 860px. */
  side: PageSide
  /** Abertura de onde se saiu, mantida visível enquanto a folha gira. */
  prev: number | null
}

type BookAction =
  | { type: 'go'; page: number; side: PageSide }
  | { type: 'next'; narrow: boolean }
  | { type: 'prev'; narrow: boolean }
  | { type: 'side'; side: PageSide }
  | { type: 'settle' }

export interface BookViewport {
  narrow: boolean
  /** Largura e altura de uma página, em px, antes da escala. */
  pageWidth: number
  pageHeight: number
  /** Fator que faz o livro caber na janela. */
  scale: number
}

export interface BookApi extends BookViewport {
  page: number
  side: PageSide
  /** Quem pediu menos movimento: sem transição, sem paralaxe. */
  still: boolean
  atStart: boolean
  atEnd: boolean
  go: (page: number, side?: PageSide) => void
  next: () => void
  prev: () => void
  showSide: (side: PageSide) => void
  faceState: (spread: number, side: PageSide) => FaceState
}

function clampPage(page: number) {
  return Math.max(0, Math.min(LAST_PAGE, Math.round(page)))
}

function turnTo(state: BookState, page: number, side: PageSide): BookState {
  // A capa é sempre a página da direita da abertura 0.
  const nextSide = page === 0 ? 'R' : side
  if (page === state.page) return state.side === nextSide ? state : { ...state, side: nextSide }
  return { page, side: nextSide, prev: state.page }
}

function reducer(state: BookState, action: BookAction): BookState {
  switch (action.type) {
    case 'go':
      return turnTo(state, clampPage(action.page), action.side)
    case 'next':
      // No celular, "seguinte" primeiro mostra a página da direita e só depois vira a folha.
      if (action.narrow && state.page > 0 && state.side === 'L') return { ...state, side: 'R' }
      if (state.page >= LAST_PAGE) return state
      return turnTo(state, state.page + 1, 'L')
    case 'prev':
      if (state.page === 0) return state
      if (action.narrow && state.side === 'R') return { ...state, side: 'L' }
      return turnTo(state, state.page - 1, 'R')
    case 'side':
      return state.page === 0 || state.side === action.side ? state : { ...state, side: action.side }
    case 'settle':
      return state.prev === null ? state : { ...state, prev: null }
  }
}

function measure(): BookViewport {
  const width = window.innerWidth
  const height = window.innerHeight
  const narrow = width < NARROW_BELOW
  const pageWidth = narrow ? 400 : 590
  const pageHeight = narrow ? 720 : 770
  const fitWidth = narrow ? (width - 20) / pageWidth : (width - 72) / (pageWidth * 2)
  const scale = Math.max(0.3, Math.min(1.25, fitWidth, (height - 170) / pageHeight))

  return { narrow, pageWidth, pageHeight, scale }
}

function useBookViewport(): BookViewport {
  const [viewport, setViewport] = useState(measure)

  useEffect(() => {
    const update = () =>
      setViewport((current) => {
        const next = measure()
        const same =
          current.narrow === next.narrow && Math.abs(current.scale - next.scale) < 0.0005
        return same ? current : next
      })

    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return viewport
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)

    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

/**
 * Estado do livro: em que abertura ele está, qual página aparece no celular e como caber na
 * janela. Toda forma de navegar (barra, rodapé, roda, teclado, capa) passa por `go`, `next` e
 * `prev`, então as regras de virada moram só aqui.
 */
export function useBook(): BookApi {
  const [state, dispatch] = useReducer(reducer, { page: 0, side: 'R', prev: null })
  const viewport = useBookViewport()
  const still = useReducedMotion()
  const { narrow } = viewport

  useEffect(() => {
    if (state.prev === null) return
    // Sem animação não há virada para esperar: a face antiga some na hora.
    if (still) {
      dispatch({ type: 'settle' })
      return
    }

    const timer = window.setTimeout(() => dispatch({ type: 'settle' }), TURN_SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [state.prev, state.page, still])

  const go = useCallback((page: number, side: PageSide = 'L') => dispatch({ type: 'go', page, side }), [])
  const next = useCallback(() => dispatch({ type: 'next', narrow }), [narrow])
  const prev = useCallback(() => dispatch({ type: 'prev', narrow }), [narrow])
  const showSide = useCallback((side: PageSide) => dispatch({ type: 'side', side }), [])

  const faceState = useCallback(
    (spread: number, side: PageSide): FaceState => {
      if (state.page === spread && (!narrow || state.side === side)) return 'on'
      if (state.page === spread || state.prev === spread) return 'pv'
      return 'off'
    },
    [state.page, state.side, state.prev, narrow],
  )

  return useMemo(
    () => ({
      ...viewport,
      page: state.page,
      side: state.side,
      still,
      atStart: state.page === 0,
      atEnd: state.page === LAST_PAGE && (!narrow || state.side === 'R'),
      go,
      next,
      prev,
      showSide,
      faceState,
    }),
    [viewport, state.page, state.side, still, narrow, go, next, prev, showSide, faceState],
  )
}
