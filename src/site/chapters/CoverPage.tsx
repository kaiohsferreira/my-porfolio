import type { CSSProperties } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { usePortfolioContent } from '@/context/PortfolioContentContext'
import { CoverBat } from '../book/Bat'
import { useBookContext } from '../book/BookContext'
import { ArrowRight, Pin } from '../book/icons'

/** Tamanho do nome na capa, como fração da largura da página. */
const NAME_SIZE = 0.172
/** Abaixo disto o nome deixa de encolher e passa a quebrar linha. */
const NAME_SIZE_MIN = 0.075
/** Largura útil da capa dividida pela largura média de um caractere em Newsreader. */
const NAME_FIT = 1.5

/** A capa: é o hero do portfólio, com o livro ainda fechado. */
export function CoverPage() {
  const { lang, t } = useLanguage()
  const { profile } = usePortfolioContent()
  const { go, narrow } = useBookContext()

  const headline = lang === 'pt' ? profile.headline : profile.headlineEn || profile.headline
  const since = profile.sinceYear
    ? t(`construindo sistemas desde ${profile.sinceYear}`, `building systems since ${profile.sinceYear}`)
    : ''
  // O lugar vem do painel como texto livre; sem preposição para não errar "em/no/na".
  const where = [profile.location, since].filter(Boolean).join(' · ')

  // O nome quebra em duas linhas: primeiro nome em cima, o resto em itálico embaixo.
  const [firstName, ...others] = profile.fullName.trim().split(/\s+/)
  const restName = others.join(' ')
  // Nome mais comprido que o do desenho encolhe para caber na largura da capa.
  const longest = Math.max(firstName.length, restName.length, 1)
  const nameSize = Math.max(NAME_SIZE_MIN, Math.min(NAME_SIZE, NAME_FIT / longest))

  return (
    <>
      <div className="bk-cover-top">
        <span className="bk-cover-label">{t('Portfólio', 'Portfolio')}</span>
        <CoverBat />
      </div>

      <div className="bk-cover-main">
        {headline ? <p className="bk-cover-headline">{headline}</p> : null}
        <h1 className="bk-cover-name" style={{ '--name-size': nameSize } as CSSProperties}>
          {firstName}
          {restName ? (
            <>
              <br />
              <em>{restName}</em>
            </>
          ) : null}
        </h1>

        {where ? (
          <p className="bk-cover-where">
            <Pin />
            {where}
          </p>
        ) : null}

        <div className="bk-cover-actions">
          <button type="button" className="bk-btn is-primary" onClick={() => go(1)}>
            {t('Abrir o livro', 'Open the book')}
            <ArrowRight />
          </button>
          <button type="button" className="bk-btn is-on-cover" onClick={() => go(4)}>
            {t('Ver projetos', 'See projects')}
          </button>
          <button type="button" className="bk-btn is-on-cover" onClick={() => go(5)}>
            {t('Falar comigo', 'Get in touch')}
          </button>
        </div>

        <p className="bk-cover-hint">
          {narrow
            ? t('Use as setas para folhear', 'Use the arrows to browse')
            : t('Role ou use as setas para folhear', 'Scroll or use the arrow keys to browse')}
        </p>
      </div>
    </>
  )
}
