import { useLanguage } from '@/context/LanguageContext'
import { usePortfolioContent } from '@/context/PortfolioContentContext'
import { useBookContext } from '../book/BookContext'
import { ChapterHead } from '../book/ChapterHead'

/** Iniciais do selo: primeira letra do primeiro e do último nome. */
function nameInitials(fullName: string) {
  const words = fullName.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return ''
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

/**
 * Página da esquerda do "Sobre mim": a foto do perfil (ou o selo Ex Libris, quando não há
 * foto) e os números cadastrados no painel.
 */
export function AboutOpening() {
  const { lang, t } = useLanguage()
  const { profile } = usePortfolioContent()
  const { chapters } = useBookContext()

  return (
    <>
      <ChapterHead number={1} kicker={t('Quem sou', 'Who I am')} title={chapters[1]} />

      <div className="bk-about-figure">
        {profile.profileImageUrl ? (
          <span className="bk-seal has-photo">
            <img src={profile.profileImageUrl} alt={profile.fullName} width={160} height={160} />
          </span>
        ) : (
          <span className="bk-seal" aria-hidden="true">
            <span className="bk-seal-ring">
              <span className="bk-seal-label">EX LIBRIS</span>
              <span className="bk-seal-initials">{nameInitials(profile.fullName)}</span>
              {profile.sinceYear ? (
                <span className="bk-seal-label is-tight">
                  {t('DESDE', 'SINCE')} {profile.sinceYear}
                </span>
              ) : null}
            </span>
          </span>
        )}
      </div>

      {profile.stats.length ? (
        <dl className="bk-facts">
          {profile.stats.map((stat) => (
            <div key={stat.id}>
              <dt>{lang === 'pt' ? stat.labelPt : stat.labelEn || stat.labelPt}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </>
  )
}

/** Página da direita do "Sobre mim": a biografia, com capitular, e os atalhos. */
export function AboutBio() {
  const { lang, t } = useLanguage()
  const { profile } = usePortfolioContent()
  const { go } = useBookContext()

  const biography = (lang === 'pt' ? profile.bioPt : profile.bioEn || profile.bioPt) ?? ''
  // O painel guarda a bio como texto corrido; cada quebra de linha vira um parágrafo.
  const paragraphs = biography
    .split(/\r?\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)

  return (
    <>
      <div className="bk-bio">
        {paragraphs.length ? (
          paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
        ) : (
          <p>{t('Minha biografia ainda está sendo escrita.', 'My bio is still being written.')}</p>
        )}
      </div>

      <div className="bk-actions">
        <button type="button" className="bk-btn is-primary" onClick={() => go(4)}>
          {t('Ver projetos', 'See projects')}
        </button>
        <button type="button" className="bk-btn is-ghost" onClick={() => go(5)}>
          {t('Falar comigo', 'Get in touch')}
        </button>
      </div>
    </>
  )
}
