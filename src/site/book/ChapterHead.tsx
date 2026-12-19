import { useLanguage } from '@/context/LanguageContext'

interface ChapterHeadProps {
  /** Número do capítulo, de 1 a 5. */
  number: number
  /** Frase curta depois do número: "Quem sou", "Por onde passei". */
  kicker: string
  title: string
  /** Título maior, usado na abertura do contato. */
  big?: boolean
}

/** Abertura de capítulo: rótulo em caixa alta e o título, no alto da página da esquerda. */
export function ChapterHead({ number, kicker, title, big = false }: ChapterHeadProps) {
  const { t } = useLanguage()

  return (
    <header>
      <p className="bk-ey">
        {t('Capítulo', 'Chapter')} {String(number).padStart(2, '0')} · {kicker}
      </p>
      <h2 className={big ? 'bk-h2 is-big' : 'bk-h2'}>{title}</h2>
    </header>
  )
}
