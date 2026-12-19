import { useLanguage } from '@/context/LanguageContext'
import { usePortfolioContent } from '@/context/PortfolioContentContext'
import type { AdminExperience } from '@/lib/portfolio-api'
import { useBookContext } from '../book/BookContext'
import { ChapterHead } from '../book/ChapterHead'

/**
 * O período chega como texto livre do painel ("2025 - Atual"), então a única forma de achar o
 * cargo em curso é procurar a palavra. Não achar só tira o destaque.
 */
const CURRENT_PERIOD = /\b(atual|atualmente|presente|present|current|hoje|now)\b/i

/**
 * A linha do tempo ocupa as duas páginas do capítulo. A da esquerda também leva o título,
 * então fica com a metade menor quando a quantidade é ímpar.
 */
function useTimelinePages() {
  const { experiences } = usePortfolioContent()
  const split = Math.floor(experiences.length / 2)
  return { left: experiences.slice(0, split), right: experiences.slice(split), empty: experiences.length === 0 }
}

function Timeline({ items }: { items: AdminExperience[] }) {
  const { t } = useLanguage()

  if (!items.length) return null

  return (
    <ol className="bk-timeline">
      {items.map((experience) => {
        const current = Boolean(experience.period && CURRENT_PERIOD.test(experience.period))

        return (
          <li key={experience.id} className={current ? 'is-current' : undefined}>
            <span className="bk-timeline-dot" aria-hidden="true" />
            <p className="bk-timeline-period">
              {experience.period || '—'}
              {current ? <span className="bk-timeline-badge">{t('atual', 'current')}</span> : null}
            </p>
            <h3>{experience.role}</h3>
            <p className="bk-timeline-company">{experience.company}</p>
            {experience.description ? <p className="bk-timeline-text">{experience.description}</p> : null}
          </li>
        )
      })}
    </ol>
  )
}

/** Página da esquerda de Experiência: o título e o começo da linha do tempo. */
export function ExperienceOpening() {
  const { t } = useLanguage()
  const { chapters } = useBookContext()
  const { left, empty } = useTimelinePages()

  return (
    <>
      <ChapterHead number={3} kicker={t('Por onde passei', "Where I've been")} title={chapters[3]} />
      {empty ? (
        <p className="bk-lead">{t('Minha trajetória ainda está sendo escrita por aqui.', 'My journey is still being written here.')}</p>
      ) : (
        <Timeline items={left} />
      )}
    </>
  )
}

/** Página da direita de Experiência: a continuação da linha do tempo. */
export function ExperienceContinued() {
  const { right } = useTimelinePages()
  return <Timeline items={right} />
}
