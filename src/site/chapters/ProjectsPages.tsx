import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { usePortfolioContent } from '@/context/PortfolioContentContext'
import type { PortfolioProject } from '@/types'
import { useBookContext } from '../book/BookContext'
import { ChapterHead } from '../book/ChapterHead'
import { ArrowLeft, ArrowRight } from '../book/icons'
import { ProjectPreviewModal } from '../parts/ProjectPreviewModal'
import { SiteCoverFrame } from '../parts/SiteCoverFrame'

/** Abertura do livro em que os projetos aparecem. */
const PROJECTS_SPREAD = 4
/** Quanto o dedo ou o mouse precisa arrastar para trocar de projeto, em px. */
const SWIPE = 40
/** Proporção da captura dentro da moldura (16:10). */
const SHOT_ASPECT = 10 / 16

interface ProjectPagesProps {
  /** Projeto em destaque no carrossel; os detalhes da página ao lado seguem este índice. */
  index: number
  onChange: (index: number) => void
}

function pad2(value: number) {
  return String(value).padStart(2, '0')
}

/** Domínio mostrado na barra da moldura, como numa janela de navegador. */
function hostOf(project: PortfolioProject) {
  const url = project.liveUrl || project.repositoryUrl
  if (!url) return project.name

  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    // URL malformada no cadastro: mostra o nome do projeto no lugar.
    return project.name
  }
}

/**
 * Página da esquerda de Projetos: carrossel 3D de molduras de navegador. A moldura ativa fica
 * de frente; as outras recuam e giram para os lados.
 */
export function ProjectCarousel({ index, onChange }: ProjectPagesProps) {
  const { t } = useLanguage()
  const { projects } = usePortfolioContent()
  const { chapters, page } = useBookContext()
  const dragStart = useRef<number | null>(null)
  // As prévias ao vivo são iframes de sites inteiros: só entram quando o leitor chega perto do
  // capítulo, para não carregar tudo junto com a capa.
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (page >= PROJECTS_SPREAD - 1) setNear(true)
  }, [page])

  const count = projects.length
  const current = projects[index]
  const go = (next: number) => onChange(Math.max(0, Math.min(count - 1, next)))

  const onPointerDown = (event: PointerEvent) => {
    dragStart.current = event.clientX
  }
  const onPointerUp = (event: PointerEvent) => {
    if (dragStart.current === null) return
    const delta = event.clientX - dragStart.current
    dragStart.current = null
    if (delta <= -SWIPE) go(index + 1)
    if (delta >= SWIPE) go(index - 1)
  }

  return (
    <>
      <ChapterHead number={4} kicker={t('O que construí', "What I've built")} title={chapters[4]} />

      {current ? (
        <>
          <div
            className="bk-carousel"
            role="group"
            aria-roledescription={t('carrossel', 'carousel')}
            aria-label={chapters[4]}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerLeave={() => {
              dragStart.current = null
            }}
          >
            {projects.map((project, i) => {
              const offset = i - index
              const distance = Math.abs(offset)

              return (
                <div
                  key={project.id}
                  className="bk-frame"
                  style={{
                    transform: `translate(-50%, -50%) perspective(1300px) translateX(${offset * 58}%) translateZ(${-distance * 260}px) rotateY(${-offset * 40}deg)`,
                    opacity: distance === 0 ? 1 : distance > 2 ? 0 : 0.8,
                    visibility: distance > 2 ? 'hidden' : 'visible',
                    zIndex: 5 - Math.min(distance, 4),
                  }}
                >
                  <div className="bk-frame-bar" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <span>{hostOf(project)}</span>
                  </div>
                  <div className="bk-frame-shot">
                    {project.coverImageUrl ? (
                      <img src={project.coverImageUrl} alt="" width={1280} height={800} draggable={false} />
                    ) : project.liveUrl && near ? (
                      <SiteCoverFrame url={project.liveUrl} name={project.name} aspect={SHOT_ASPECT} />
                    ) : (
                      <span className="bk-frame-empty">{project.name}</span>
                    )}
                  </div>
                  {offset !== 0 ? (
                    <button
                      type="button"
                      className="bk-frame-pick"
                      onClick={() => go(i)}
                      aria-label={`${t('Mostrar o projeto', 'Show the project')} ${project.name}`}
                    />
                  ) : null}
                </div>
              )
            })}
          </div>

          <div className="bk-carousel-controls">
            {count > 1 ? (
              <button
                type="button"
                className="bk-round"
                onClick={() => go(index - 1)}
                disabled={index === 0}
                aria-label={t('Projeto anterior', 'Previous project')}
              >
                <ArrowLeft />
              </button>
            ) : null}
            <span aria-live="polite">
              {pad2(index + 1)} / {pad2(count)} · {current.name}
            </span>
            {count > 1 ? (
              <button
                type="button"
                className="bk-round"
                onClick={() => go(index + 1)}
                disabled={index === count - 1}
                aria-label={t('Próximo projeto', 'Next project')}
              >
                <ArrowRight />
              </button>
            ) : null}
          </div>
        </>
      ) : (
        <p className="bk-lead">{t('Os projetos estão chegando em breve.', 'Projects are coming soon.')}</p>
      )}
    </>
  )
}

/** Página da direita de Projetos: nome, descrição, tecnologias e ações do projeto ativo. */
export function ProjectDetails({ index }: Pick<ProjectPagesProps, 'index'>) {
  const { lang, t } = useLanguage()
  const { projects } = usePortfolioContent()
  const [preview, setPreview] = useState<PortfolioProject | null>(null)
  const previewButton = useRef<HTMLButtonElement>(null)

  const project = projects[index]
  if (!project) return null

  const description = lang === 'pt' ? project.desc.pt : project.desc.en || project.desc.pt

  return (
    <>
      {/* A chave reinicia a rolagem e relê o conteúdo quando o projeto muda. */}
      <article key={project.id} className="bk-project" aria-live="polite">
        <p className="bk-ey">
          {t('Projeto', 'Project')} {pad2(index + 1)} {t('de', 'of')} {pad2(projects.length)}
        </p>
        <h3>{project.name}</h3>
        {description ? <p className="bk-project-text">{description}</p> : null}

        {project.tags.length ? (
          <div>
            <p className="bk-label">{t('Feito com', 'Built with')}</p>
            <ul className="bk-tags">
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="bk-actions">
          {project.liveUrl ? (
            <a className="bk-btn is-primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              {t('Ver online', 'Live site')} ↗
            </a>
          ) : null}
          {project.canPreview ? (
            <button ref={previewButton} type="button" className="bk-btn is-ghost" onClick={() => setPreview(project)}>
              {t('Abrir prévia', 'Open preview')}
            </button>
          ) : null}
          {project.repositoryUrl ? (
            <a className="bk-btn is-ghost" href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">
              {t('Repositório', 'Repository')} ↗
            </a>
          ) : null}
        </div>
      </article>

      {preview ? (
        <ProjectPreviewModal
          project={preview}
          onClose={() => {
            setPreview(null)
            // Devolve o foco a quem abriu o modal.
            previewButton.current?.focus()
          }}
        />
      ) : null}
    </>
  )
}
