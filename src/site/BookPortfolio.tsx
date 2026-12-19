import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { usePortfolioContent } from '@/context/PortfolioContentContext'
import { BookContext, type BookContextValue } from './book/BookContext'
import { ChapterNav } from './book/ChapterNav'
import { Leaf, Page } from './book/Leaf'
import { NightSky } from './book/NightSky'
import { useBook } from './book/useBook'
import { AboutBio, AboutOpening } from './chapters/AboutPages'
import { ContactLetter, ContactOpening } from './chapters/ContactPages'
import { CoverPage } from './chapters/CoverPage'
import { ExperienceContinued, ExperienceOpening } from './chapters/ExperiencePages'
import { ProjectCarousel, ProjectDetails } from './chapters/ProjectsPages'
import { SkillBinder, SkillShelves, useSkillShelves } from './chapters/SkillsPages'
import './book.css'

/** Inclinação fixa do livro sobre a mesa, em graus. */
const BASE_TILT = 7
/** A roda só vira página com um gesto decidido; abaixo disso é ruído de trackpad. */
const WHEEL_MIN_DELTA = 24
/** Intervalo entre duas viradas pela roda: a duração da animação, para não pular capítulos. */
const WHEEL_LOCK_MS = 1150
/** Depois de rolar o conteúdo de uma página, a roda espera isto antes de virar a folha. */
const WHEEL_AFTER_SCROLL_MS = 450

/** Diz se algum elemento entre o alvo e a raiz ainda tem conteúdo para rolar naquele sentido. */
function canScrollInside(target: EventTarget | null, deltaY: number, root: HTMLElement) {
  let el = target instanceof HTMLElement ? target : null

  while (el && el !== root) {
    if (el.scrollHeight - el.clientHeight > 1) {
      const overflow = window.getComputedStyle(el).overflowY
      if (overflow === 'auto' || overflow === 'scroll') {
        const room = deltaY > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0
        if (room) return true
      }
    }
    el = el.parentElement
  }

  return false
}

/**
 * O portfólio como um livro 3D.
 *
 * Seis folhas giram em torno da lombada; cada capítulo ocupa uma abertura (duas páginas). As
 * páginas são HTML de verdade, com texto, links e formulário: o 3D é só onde cada folha está.
 */
export function BookPortfolio() {
  const { lang, setLang, t } = useLanguage()
  const { profile, projects } = usePortfolioContent()
  const book = useBook()
  // Skills e projetos ocupam duas folhas cada: o estado de cada capítulo fica aqui em cima.
  const shelves = useSkillShelves()
  const [pickedProject, setPickedProject] = useState(0)
  const projectIndex = Math.max(0, Math.min(pickedProject, projects.length - 1))
  const { page, side, narrow, still, scale, pageWidth, pageHeight, go, next, prev } = book

  const rootRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  /** Verdadeiro quando a virada partiu de um controle dentro do livro, que vai ficar inerte. */
  const refocus = useRef(false)

  const chapters = useMemo(
    () => [
      t('Início', 'Home'),
      t('Sobre mim', 'About me'),
      'Skills',
      t('Experiência', 'Experience'),
      t('Projetos', 'Projects'),
      t('Contato', 'Contact'),
    ],
    [t],
  )

  // As variáveis de cor ficam no body para valerem também no modal de prévia, que é um portal.
  useLayoutEffect(() => {
    document.body.classList.add('book-mode')
    return () => document.body.classList.remove('book-mode')
  }, [])

  // O leitor de tela escolhe a pronúncia pelo idioma do documento.
  useEffect(() => {
    const root = document.documentElement
    const original = root.lang
    root.lang = lang === 'pt' ? 'pt-BR' : 'en'
    // O painel admin é só em português: ao sair da vitrine o documento volta ao que era.
    return () => {
      root.lang = original
    }
  }, [lang])

  // A inclinação é escrita direto no elemento: passar pelo estado do React re-renderizaria o
  // livro inteiro a cada movimento do mouse.
  const applyTilt = useCallback(() => {
    const tilt = tiltRef.current
    if (!tilt) return
    const flat = narrow || still
    const x = flat ? 0 : pointer.current.x
    const y = flat ? 0 : pointer.current.y
    tilt.style.transform = `scale(${scale.toFixed(4)}) rotateX(${(narrow ? 0 : BASE_TILT) + y}deg) rotateY(${x}deg)`
  }, [narrow, still, scale])

  useLayoutEffect(applyTilt, [applyTilt])

  useEffect(() => {
    const root = rootRef.current
    if (!root || narrow || still) return

    let frame = 0
    const onMove = (event: PointerEvent) => {
      // Só o mouse gera paralaxe; no toque o livro fica parado.
      if (event.pointerType !== 'mouse') return
      const rect = root.getBoundingClientRect()
      // Em passos de meio grau: movimentos mínimos do mouse não reescrevem o transform.
      const x = Math.round(((event.clientX - rect.left) / rect.width - 0.5) * 16) / 2
      const y = Math.round(((event.clientY - rect.top) / rect.height - 0.5) * -10) / 2
      if (x === pointer.current.x && y === pointer.current.y) return
      pointer.current = { x, y }
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(applyTilt)
    }

    root.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener('pointermove', onMove)
    }
  }, [narrow, still, applyTilt])

  /** Vira a página lembrando se o foco estava dentro do livro, para devolvê-lo à página nova. */
  const turn = useCallback((action: () => void) => {
    const active = document.activeElement
    refocus.current = active instanceof HTMLElement && Boolean(active.closest('.bk-face'))
    action()
  }, [])

  const context = useMemo<BookContextValue>(
    () => ({
      ...book,
      chapters,
      go: (target, targetSide) => turn(() => go(target, targetSide)),
      next: () => turn(next),
      prev: () => turn(prev),
    }),
    [book, chapters, turn, go, next, prev],
  )

  // Depois da virada, o botão que a disparou está numa face inerte e o foco cairia no body.
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    const face = page === 0 ? '0-R' : `${page}-${narrow ? side : 'L'}`
    rootRef.current?.querySelector<HTMLElement>(`[data-face="${face}"]`)?.focus({ preventScroll: true })
  }, [page, side, narrow])

  // Roda do mouse: uma página por gesto. Listener nativo porque os eventos do React
  // atravessam portais, e a roda dentro do modal de prévia viraria páginas por trás dele.
  useEffect(() => {
    const root = rootRef.current
    if (!root || narrow) return

    let lastTurn = 0
    let lastScroll = 0

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return
      const now = Date.now()
      // Página com conteúdo maior que ela: a roda primeiro rola o texto.
      if (canScrollInside(event.target, event.deltaY, root)) {
        lastScroll = now
        return
      }
      if (Math.abs(event.deltaY) < WHEEL_MIN_DELTA) return
      if (now - lastScroll < WHEEL_AFTER_SCROLL_MS || now - lastTurn < WHEEL_LOCK_MS) return
      lastTurn = now
      if (event.deltaY > 0) next()
      else prev()
    }

    root.addEventListener('wheel', onWheel, { passive: true })
    return () => root.removeEventListener('wheel', onWheel)
  }, [narrow, next, prev])

  // Setas e PageUp/PageDown folheiam, menos quando o foco está escrevendo num campo.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target instanceof HTMLElement ? event.target : null
      if (target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)) return
      // Com o modal de prévia aberto, as setas pertencem a ele.
      if (document.querySelector('[aria-modal="true"]')) return

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault()
        next()
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault()
        prev()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [next, prev])

  // Fechado, o livro desloca meia página para a capa ficar no centro. No celular ele desliza
  // meia página para um lado ou para o outro, mostrando uma página por vez.
  const shift = narrow ? (side === 'R' ? -pageWidth / 2 : pageWidth / 2) : page === 0 ? -pageWidth / 2 : 0
  const rootStyle = { '--pw': `${pageWidth}px`, '--ph': `${pageHeight}px` } as CSSProperties

  return (
    <BookContext.Provider value={context}>
      <div ref={rootRef} className={narrow ? 'bk is-narrow' : 'bk'} style={rootStyle}>
        <NightSky />

        <header className="bk-top">
          <button type="button" className="bk-brand" onClick={() => go(0)}>
            {profile.fullName}
          </button>

          <div className="bk-top-actions">
            {profile.resumeFileUrl ? (
              <a
                className="bk-resume"
                href={profile.resumeFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('Currículo (abre em nova aba)', 'Resume (opens in a new tab)')}
              >
                {narrow ? 'CV' : t('Currículo', 'Resume')} ↗
              </a>
            ) : null}

            <div className="bk-lang" role="group" aria-label={t('Idioma', 'Language')}>
              {(['pt', 'en'] as const).map((code) => (
                <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)}>
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="bk-anchor">
          <div ref={tiltRef} className="bk-tilt">
            <div className="bk-book" style={{ transform: `translateX(${shift}px)` }}>
              <div className="bk-shadow" style={{ left: page === 0 ? '52%' : '3%' }} aria-hidden="true" />
              <div className="bk-ribbon" aria-hidden="true" />

              <Leaf index={0}>
                <Page spread={0} side="R" variant="cover">
                  <CoverPage />
                </Page>
                <Page spread={1} side="L" variant="board" backLabel={t('Capa', 'Cover')}>
                  <AboutOpening />
                </Page>
              </Leaf>

              <Leaf index={1} inner>
                <Page spread={1} side="R">
                  <AboutBio />
                </Page>
                <Page spread={2} side="L">
                  <SkillShelves state={shelves} />
                </Page>
              </Leaf>

              <Leaf index={2} inner>
                <Page spread={2} side="R">
                  <SkillBinder state={shelves} />
                </Page>
                <Page spread={3} side="L">
                  <ExperienceOpening />
                </Page>
              </Leaf>

              <Leaf index={3} inner>
                <Page spread={3} side="R">
                  <ExperienceContinued />
                </Page>
                <Page spread={4} side="L">
                  <ProjectCarousel index={projectIndex} onChange={setPickedProject} />
                </Page>
              </Leaf>

              <Leaf index={4} inner>
                <Page spread={4} side="R">
                  <ProjectDetails index={projectIndex} />
                </Page>
                <Page spread={5} side="L">
                  <ContactOpening />
                </Page>
              </Leaf>

              <Leaf index={5}>
                <Page spread={5} side="R" variant="board">
                  <ContactLetter />
                </Page>
              </Leaf>
            </div>
          </div>
        </main>

        <ChapterNav />

        {/* Anuncia o capítulo ao leitor de tela quando a página vira por roda ou teclado. */}
        <p className="bk-sr" aria-live="polite">
          {chapters[page]}
        </p>
      </div>
    </BookContext.Provider>
  )
}
