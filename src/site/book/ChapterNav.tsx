import { useLanguage } from '@/context/LanguageContext'
import { useBookContext } from './BookContext'
import { ArrowLeft, ArrowRight } from './icons'

/**
 * Barra inferior: página anterior, os capítulos e página seguinte.
 * No celular só o capítulo atual aparece entre as duas setas.
 */
export function ChapterNav() {
  const { t } = useLanguage()
  const { chapters, page, narrow, atStart, atEnd, go, next, prev } = useBookContext()

  return (
    <nav className="bk-nav" aria-label={t('Capítulos', 'Chapters')}>
      <button type="button" className="bk-round" onClick={prev} disabled={atStart} aria-label={t('Página anterior', 'Previous page')}>
        <ArrowLeft size={18} />
      </button>

      <ol className="bk-chapters">
        {chapters.map((label, index) => {
          const current = index === page
          if (narrow && !current) return null

          return (
            <li key={index}>
              <button type="button" aria-current={current ? 'page' : undefined} onClick={() => go(index)}>
                <span className="bk-chapters-num" aria-hidden="true">
                  {String(index).padStart(2, '0')}
                </span>
                <span>{label}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <button type="button" className="bk-round" onClick={next} disabled={atEnd} aria-label={t('Próxima página', 'Next page')}>
        <ArrowRight size={18} />
      </button>
    </nav>
  )
}
