import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { SkillMonogram } from '@/components/ui/SkillMonogram'
import { useLanguage } from '@/context/LanguageContext'
import { usePortfolioContent } from '@/context/PortfolioContentContext'
import { getSkillIconUrls } from '@/lib/skill-icons'
import type { Skill } from '@/types'
import { useBookContext } from '../book/BookContext'
import { ChapterHead } from '../book/ChapterHead'
import { ArrowDown, ArrowUp } from '../book/icons'

/** Ângulo entre duas fichas vizinhas do fichário, em graus. */
const CARD_ANGLE = 27
/** Raio do fichário, em px. */
const WHEEL_RADIUS = 280
/** Categoria que o contexto atribui à skill cadastrada sem categoria. */
const NO_CATEGORY = 'Sem categoria'

interface SkillShelf {
  name: string
  skills: Skill[]
}

export interface SkillShelvesState {
  shelves: SkillShelf[]
  /** Total de skills, somando todas as estantes. */
  total: number
  shelfIndex: number
  cardIndex: number
  pickShelf: (index: number) => void
  pickCard: (index: number) => void
}

function pad2(value: number) {
  return String(value).padStart(2, '0')
}

/**
 * Agrupa as skills por categoria e guarda a estante e a ficha escolhidas.
 *
 * O estado fica fora das páginas porque as estantes e o fichário estão em folhas diferentes
 * do livro: quem escolhe a estante à esquerda muda o que aparece à direita.
 */
export function useSkillShelves(): SkillShelvesState {
  const { skills } = usePortfolioContent()
  const [selection, setSelection] = useState({ shelf: 0, card: 0 })

  // As estantes saem na ordem em que cada categoria aparece primeiro, e as skills já chegam
  // ordenadas pelo sortOrder do painel.
  const shelves = useMemo(() => {
    const byCategory = new Map<string, Skill[]>()
    for (const skill of skills) {
      const list = byCategory.get(skill.category)
      if (list) list.push(skill)
      else byCategory.set(skill.category, [skill])
    }
    return Array.from(byCategory, ([name, list]): SkillShelf => ({ name, skills: list }))
  }, [skills])

  // As skills chegam da API depois da primeira renderização; a seleção nunca pode apontar
  // para fora do que existe agora.
  const shelfIndex = Math.max(0, Math.min(selection.shelf, shelves.length - 1))
  const cardCount = shelves[shelfIndex]?.skills.length ?? 0
  const cardIndex = Math.max(0, Math.min(selection.card, cardCount - 1))

  return {
    shelves,
    total: skills.length,
    shelfIndex,
    cardIndex,
    pickShelf: (index) => setSelection({ shelf: index, card: 0 }),
    pickCard: (index) => setSelection({ shelf: shelfIndex, card: index }),
  }
}

function useShelfName() {
  const { t } = useLanguage()
  return (name: string) => (name === NO_CATEGORY ? t('Sem categoria', 'Uncategorized') : name)
}

/** Página da esquerda de Skills: as estantes, uma por categoria. */
export function SkillShelves({ state }: { state: SkillShelvesState }) {
  const { t } = useLanguage()
  const { chapters, narrow, showSide } = useBookContext()
  const shelfName = useShelfName()
  const { shelves, total, shelfIndex, pickShelf } = state

  const intro = [
    `${total} ${total === 1 ? t('tecnologia', 'technology') : t('tecnologias', 'technologies')}`,
    t('em', 'in'),
    `${shelves.length} ${shelves.length === 1 ? t('estante', 'shelf') : t('estantes', 'shelves')}.`,
    t('Escolha uma e folheie as fichas na página ao lado.', 'Pick one and flip through its cards on the facing page.'),
  ].join(' ')

  return (
    <>
      <ChapterHead number={2} kicker={t('Com o que trabalho', 'What I work with')} title={chapters[2]} />

      {shelves.length ? (
        <>
          <p className="bk-lead">{intro}</p>
          <div className="bk-shelves" role="group" aria-label={t('Estantes de skills', 'Skill shelves')}>
            {shelves.map((shelf, index) => (
              <button
                key={shelf.name}
                type="button"
                aria-pressed={index === shelfIndex}
                onClick={() => {
                  pickShelf(index)
                  // No celular o fichário está na outra página: escolher a estante leva até ele.
                  if (narrow) showSide('R')
                }}
              >
                <span className="bk-shelves-num" aria-hidden="true">
                  {pad2(index + 1)}
                </span>
                <span className="bk-shelves-name">{shelfName(shelf.name)}</span>
                <span className="bk-shelves-count">
                  {shelf.skills.length} {shelf.skills.length === 1 ? t('ficha', 'card') : t('fichas', 'cards')}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="bk-lead">{t('As skills estão chegando em breve.', 'Skills are coming soon.')}</p>
      )}
    </>
  )
}

/** Ícone da skill; sem ícone cadastrado, ou com todas as fontes recusadas, entra o monograma. */
function SkillIcon({ iconName, name }: { iconName: string; name: string }) {
  const urls = getSkillIconUrls(iconName, 48)
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setIndex(0)
    setFailed(false)
  }, [iconName])

  if (!urls.length || failed) {
    return (
      <span className="bk-card-icon">
        <SkillMonogram name={name} size={66} />
      </span>
    )
  }

  return (
    // Fundo claro: parte dos conjuntos de ícones é monocromática em preto e sumiria no cartão escuro.
    <span className="bk-card-icon has-image" aria-hidden="true">
      <img
        src={urls[index]}
        alt=""
        width={40}
        height={40}
        draggable={false}
        onError={() => {
          if (index < urls.length - 1) setIndex((current) => current + 1)
          else setFailed(true)
        }}
      />
    </span>
  )
}

/**
 * Página da direita de Skills: o fichário giratório da estante escolhida.
 *
 * As fichas ficam sobre um cilindro: a do meio de frente, as vizinhas inclinadas e
 * esmaecidas, e o fichário dá a volta (depois da última vem a primeira).
 */
export function SkillBinder({ state }: { state: SkillShelvesState }) {
  const { t } = useLanguage()
  const shelfName = useShelfName()
  const { shelves, shelfIndex, cardIndex, pickCard } = state
  const shelf = shelves[shelfIndex]
  const wheel = useRef<HTMLDivElement>(null)
  // Marca que a troca veio do teclado: o foco precisa seguir a ficha que chegou ao meio.
  const followFocus = useRef(false)

  useEffect(() => {
    if (!followFocus.current) return
    followFocus.current = false
    wheel.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus()
  }, [cardIndex])

  if (!shelf) return null

  const cards = shelf.skills
  const count = cards.length
  const half = Math.floor(count / 2)
  // Com poucas fichas, mostrar duas vizinhas de cada lado repetiria as mesmas em cima e embaixo.
  const reach = count < 7 ? 1 : 2
  const step = (delta: number) => pickCard((cardIndex + delta + count) % count)

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.target instanceof HTMLInputElement) return
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    // A ficha em foco vai sair do meio (e talvez de vista): o foco acompanha a nova ficha ativa.
    followFocus.current = count > 1
    step(event.key === 'ArrowDown' ? 1 : -1)
  }

  return (
    <>
      <div className="bk-binder-head">
        <h3>{shelfName(shelf.name)}</h3>
        <span aria-live="polite">
          {pad2(cardIndex + 1)} / {pad2(count)}
        </span>
      </div>

      <div
        ref={wheel}
        className="bk-binder"
        role="group"
        aria-roledescription={t('carrossel', 'carousel')}
        aria-label={t('Fichas de skills', 'Skill cards')}
        onKeyDown={onKeyDown}
      >
        {cards.map((skill, index) => {
          // Distância com sinal até a ficha do meio, pelo caminho mais curto na volta.
          const offset = ((index - cardIndex + count + half) % count) - half
          const distance = Math.abs(offset)
          const level = Math.max(0, Math.min(100, Math.round(skill.level ?? 0)))
          const angle = -Math.max(-3, Math.min(3, offset)) * CARD_ANGLE

          return (
            <button
              key={skill.id}
              type="button"
              className="bk-card"
              aria-current={offset === 0 ? 'true' : undefined}
              // Uma parada de Tab só: a ficha do meio. As vizinhas seguem clicáveis e as setas giram.
              tabIndex={offset === 0 ? 0 : -1}
              onClick={() => pickCard(index)}
              style={{
                transform: `perspective(1100px) translateZ(-${WHEEL_RADIUS}px) rotateX(${angle}deg) translateZ(${WHEEL_RADIUS}px)`,
                opacity: distance === 0 ? 1 : distance === 1 ? 0.62 : distance <= reach ? 0.22 : 0,
                visibility: distance > reach ? 'hidden' : 'visible',
                zIndex: 10 - Math.min(distance, 9),
              }}
            >
              {/* Só as fichas à vista (e a vizinha seguinte) buscam o ícone: uma estante cheia não
                  dispara dezenas de pedidos de imagem de uma vez. */}
              {distance <= reach + 1 ? (
                <SkillIcon iconName={skill.iconName} name={skill.name} />
              ) : (
                <span className="bk-card-icon" aria-hidden="true" />
              )}
              <span className="bk-card-text">
                <span className="bk-card-row">
                  <span className="bk-card-name">{skill.name}</span>
                  {level > 0 ? (
                    <span className="bk-card-level">
                      <span className="bk-sr">{t('Domínio:', 'Proficiency:')} </span>
                      {level}%
                    </span>
                  ) : null}
                </span>
                {level > 0 ? (
                  <span className="bk-card-bar" aria-hidden="true">
                    <span style={{ width: `${level}%` }} />
                  </span>
                ) : null}
              </span>
            </button>
          )
        })}
      </div>

      {count > 1 ? (
        <div className="bk-binder-controls">
          <button type="button" className="bk-round" onClick={() => step(-1)} aria-label={t('Skill anterior', 'Previous skill')}>
            <ArrowUp />
          </button>
          <input
            type="range"
            min={0}
            max={count - 1}
            step={1}
            value={cardIndex}
            onChange={(event) => pickCard(Number(event.target.value))}
            aria-label={t('Percorrer as fichas desta estante', 'Browse the cards on this shelf')}
            aria-valuetext={cards[cardIndex]?.name}
          />
          <button type="button" className="bk-round" onClick={() => step(1)} aria-label={t('Próxima skill', 'Next skill')}>
            <ArrowDown />
          </button>
        </div>
      ) : null}
    </>
  )
}
