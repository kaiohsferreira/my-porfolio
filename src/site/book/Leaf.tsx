import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { useBookContext } from './BookContext'
import { LAST_PAGE, type PageSide } from './useBook'

/** Quantas folhas o livro tem; define a ordem de empilhamento no eixo Z. */
const LEAF_COUNT = 6

interface LeafProps {
  /** Posição da folha, da capa (0) à contracapa (5). */
  index: number
  /** Folha de miolo: é menor que a capa, que sobra 10px em volta do papel. */
  inner?: boolean
  children: ReactNode
}

/**
 * Uma folha do livro. Gira em torno da lombada quando a abertura passa por ela.
 *
 * O translateZ pequeno resolve o empilhamento: do lado direito a folha mais próxima da capa
 * fica por cima; depois de virada, é a mais recente que fica por cima.
 */
export function Leaf({ index, inner = false, children }: LeafProps) {
  const { page } = useBookContext()
  const flipped = index < page
  const depth = flipped ? index + 1 : LEAF_COUNT - index

  return (
    <div
      className={inner ? 'bk-leaf is-inner' : 'bk-leaf'}
      style={{ transform: `translateZ(${depth}px) rotateY(${flipped ? -180 : 0}deg)` }}
    >
      {children}
    </div>
  )
}

function pad2(value: number) {
  return String(value).padStart(2, '0')
}

interface PageProps {
  /** Abertura em que esta face aparece (0 = capa). */
  spread: number
  /** Lado da abertura: a frente de uma folha é sempre a direita, o verso é a esquerda. */
  side: PageSide
  /** `cover`: a capa. `board`: papel colado na capa dura (guarda e contracapa). */
  variant?: 'paper' | 'cover' | 'board'
  /** Texto do botão de voltar; por padrão "Voltar". */
  backLabel?: string
  children: ReactNode
}

/**
 * Uma face de folha: uma página do livro.
 *
 * Só a face que está de frente fica interativa. As outras recebem `inert`, que tira os
 * controles delas do clique, da ordem de tabulação e do leitor de tela de uma vez — sem isso
 * o Tab entraria em páginas que estão viradas para trás.
 */
export function Page({ spread, side, variant = 'paper', backLabel, children }: PageProps) {
  const { t } = useLanguage()
  const { chapters, faceState, next, prev } = useBookContext()
  const ref = useRef<HTMLElement>(null)
  const state = faceState(spread, side)
  const folio = pad2(spread * 2 + (side === 'R' ? 1 : 0))
  const chapter = chapters[spread]

  useLayoutEffect(() => {
    if (ref.current) ref.current.inert = state !== 'on'
  }, [state])

  let footer: ReactNode = null
  if (spread > 0) {
    if (side === 'L') {
      footer = (
        <>
          <button type="button" onClick={prev}>
            ← {backLabel ?? t('Voltar', 'Back')}
          </button>
          <span>{folio}</span>
        </>
      )
    } else if (spread < LAST_PAGE) {
      footer = (
        <>
          <span>
            {folio} · {chapter}
          </span>
          <button type="button" onClick={next}>
            {t('Virar página', 'Turn page')} →
          </button>
        </>
      )
    } else {
      footer = (
        <>
          <span>{chapter}</span>
          <span>{folio}</span>
        </>
      )
    }
  }

  const content = (
    <div className="bk-ct">
      <div className="bk-body">{children}</div>
      {footer ? <footer className="bk-fo">{footer}</footer> : null}
    </div>
  )

  const surface = variant === 'cover' ? 'bk-cover' : variant === 'board' ? 'bk-board' : `bk-paper is-${side}`

  return (
    <section
      ref={ref}
      // Recebe o foco por código depois da virada, para o Tab seguir de dentro da página nova.
      tabIndex={-1}
      className={['bk-face', side === 'L' ? 'is-back' : '', surface].filter(Boolean).join(' ')}
      data-face={`${spread}-${side}`}
      data-state={state}
      aria-label={spread === 0 ? t('Capa', 'Cover') : `${chapter}, ${t('página', 'page')} ${folio}`}
    >
      {variant === 'board' ? <div className={`bk-paper is-${side}`}>{content}</div> : content}
    </section>
  )
}
