import { useId, useRef, useState, type FormEvent } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { usePortfolioContent } from '@/context/PortfolioContentContext'
import { sendPublicContactMessage } from '@/lib/portfolio-api'
import { useBookContext } from '../book/BookContext'
import { ChapterHead } from '../book/ChapterHead'
import { ArrowRight } from '../book/icons'

/** Tamanho mínimo da mensagem: menos que isso não diz do que se trata. */
const MESSAGE_MIN_LENGTH = 10
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/

interface ContactForm {
  name: string
  email: string
  message: string
}

type ContactField = keyof ContactForm
type ContactErrors = Record<ContactField, boolean>
type SendStatus = 'idle' | 'sending' | 'sent' | 'failed'

const EMPTY_FORM: ContactForm = { name: '', email: '', message: '' }
const NO_ERRORS: ContactErrors = { name: false, email: false, message: false }
const FIELD_ORDER: ContactField[] = ['name', 'email', 'message']

/** Endereço enxuto para mostrar ao lado do link: sem protocolo, sem www, sem barra final. */
function shortUrl(url: string) {
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'mailto:') return parsed.pathname
    return `${parsed.hostname.replace(/^www\./, '')}${parsed.pathname.replace(/\/+$/, '')}`
  } catch {
    // URL malformada no cadastro: mostra como veio.
    return url
  }
}

/** Iniciais para o selo da carta: primeira letra do primeiro e do último nome. */
function stampInitials(fullName: string) {
  const words = fullName.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return ''
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

/** Página da esquerda de Contato: o convite e os links sociais cadastrados no painel. */
export function ContactOpening() {
  const { t } = useLanguage()
  const { profile } = usePortfolioContent()
  const { chapters } = useBookContext()

  return (
    <>
      <ChapterHead number={5} kicker={chapters[5]} title={t('Vamos conversar?', "Let's talk?")} big />
      <p className="bk-contact-lead">
        {t(
          'Conte um pouco sobre a oportunidade ou o projeto. A página ao lado é sua.',
          'Tell me a bit about the opportunity or project. The facing page is yours.',
        )}
      </p>

      {profile.socialLinks.length ? (
        <ul className="bk-links">
          {profile.socialLinks.map((link) => (
            <li key={`${link.platform}-${link.url}`}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                <span className="bk-links-name">{link.label || link.platform}</span>
                <span className="bk-links-url">
                  <span>{shortUrl(link.url)}</span> ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  )
}

/**
 * Página da direita de Contato: o formulário como uma carta.
 *
 * Cada campo é validado antes de chamar a API e mostra o próprio erro. Os erros ficam
 * guardados como "tem erro" e não como texto, para a mensagem trocar junto com o idioma.
 */
export function ContactLetter() {
  const { t } = useLanguage()
  const { profile, portfolioUrl } = usePortfolioContent()
  const id = useId()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState(NO_ERRORS)
  const [status, setStatus] = useState<SendStatus>('idle')
  const fields = useRef<Partial<Record<ContactField, HTMLInputElement | HTMLTextAreaElement | null>>>({})

  const sending = status === 'sending'

  const errorText: Record<ContactField, string> = {
    name: t('Informe seu nome.', 'Please enter your name.'),
    email: t('Use um email válido.', 'Please use a valid email.'),
    message: t('Escreva pelo menos uma linha sobre o assunto.', 'Write at least a line about the subject.'),
  }

  function update(field: ContactField, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: false }))
    if (status === 'sent' || status === 'failed') setStatus('idle')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (sending) return

    const name = form.name.trim()
    const email = form.email.trim()
    const message = form.message.trim()

    const invalid: ContactErrors = {
      name: !name,
      email: !EMAIL_PATTERN.test(email),
      message: message.length < MESSAGE_MIN_LENGTH,
    }
    setErrors(invalid)

    const firstInvalid = FIELD_ORDER.find((field) => invalid[field])
    if (firstInvalid) {
      setStatus('idle')
      fields.current[firstInvalid]?.focus()
      return
    }

    try {
      setStatus('sending')
      await sendPublicContactMessage({ senderName: name, senderEmail: email, body: message }, portfolioUrl)
      setStatus('sent')
      setForm(EMPTY_FORM)
    } catch {
      // A mensagem que vem da API pode ser técnica; o visitante vê uma orientação simples.
      setStatus('failed')
    }
  }

  const describedBy = (field: ContactField) => (errors[field] ? `${id}-${field}-error` : undefined)
  const fieldError = (field: ContactField) =>
    errors[field] ? (
      <p id={`${id}-${field}-error`} className="bk-field-error" role="alert">
        {errorText[field]}
      </p>
    ) : null

  return (
    <>
      <div className="bk-letter-head">
        <div>
          <p className="bk-ey">{t('Escreva nesta página', 'Write on this page')}</p>
          <p className="bk-letter-note">{t('Respondo por e-mail.', 'I reply by email.')}</p>
        </div>
        <span className="bk-stamp" aria-hidden="true">
          <span>{stampInitials(profile.fullName)}</span>
        </span>
      </div>

      <form className="bk-letter" onSubmit={(event) => void submit(event)} noValidate>
        <div className="bk-letter-row">
          <div className="bk-field">
            <label htmlFor={`${id}-name`}>{t('Seu nome', 'Your name')}</label>
            <input
              ref={(el) => {
                fields.current.name = el
              }}
              id={`${id}-name`}
              name="name"
              type="text"
              autoComplete="name"
              required
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder={t('Maria Silva', 'Jane Doe')}
              aria-invalid={errors.name || undefined}
              aria-describedby={describedBy('name')}
            />
            {fieldError('name')}
          </div>

          <div className="bk-field">
            <label htmlFor={`${id}-email`}>Email</label>
            <input
              ref={(el) => {
                fields.current.email = el
              }}
              id={`${id}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              placeholder={t('maria@empresa.com', 'jane@company.com')}
              aria-invalid={errors.email || undefined}
              aria-describedby={describedBy('email')}
            />
            {fieldError('email')}
          </div>
        </div>

        <div className="bk-field">
          <label htmlFor={`${id}-message`}>{t('Mensagem', 'Message')}</label>
          <textarea
            ref={(el) => {
              fields.current.message = el
            }}
            id={`${id}-message`}
            name="message"
            rows={7}
            required
            value={form.message}
            onChange={(event) => update('message', event.target.value)}
            placeholder={t('Conte um pouco sobre a oportunidade ou o projeto.', 'Tell me a bit about the opportunity or project.')}
            aria-invalid={errors.message || undefined}
            aria-describedby={describedBy('message')}
          />
          {fieldError('message')}
        </div>

        <div className="bk-letter-send">
          <button type="submit" className="bk-btn is-primary" disabled={sending}>
            {sending ? t('Enviando…', 'Sending…') : t('Enviar mensagem', 'Send message')}
            {sending ? null : <ArrowRight />}
          </button>

          {status === 'sent' ? (
            <p className="bk-letter-status" role="status">
              {t('Mensagem enviada. Obrigado pelo contato!', 'Message sent. Thanks for reaching out!')}
            </p>
          ) : null}
          {status === 'failed' ? (
            <p className="bk-letter-status is-error" role="alert">
              {t('Não foi possível enviar agora. Tente de novo em instantes.', 'Could not send right now. Please try again shortly.')}
            </p>
          ) : null}
        </div>
      </form>
    </>
  )
}
