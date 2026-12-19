/** Contorno de uma asa aberta, com o ombro à esquerda. A outra asa é a mesma, espelhada. */
const WING = 'M0 28C12 20 24 6 38 6c20 0 44 4 62 18-12 2-20 10-22 22-8-6-16-6-22 8-8-8-16-8-24 6C24 50 12 48 0 54Z'
/** Ossos da asa, saindo do pulso. */
const WING_BONES = 'M38 6l40 40M38 6l18 48M38 6l-6 54'

function Wing({ side, bones = false }: { side: 'left' | 'right'; bones?: boolean }) {
  return (
    <div className={`bk-bat-wing is-${side}`}>
      <svg viewBox="0 0 100 64">
        <path d={WING} fill="currentColor" />
        {bones ? <path className="bk-bat-bones" d={WING_BONES} fill="none" strokeWidth="1.3" strokeLinecap="round" /> : null}
      </svg>
    </div>
  )
}

/**
 * O morcego da capa: um animal genérico, de corpo e duas asas separadas. Cada asa gira em
 * torno do ombro e o conjunto flutua. Decorativo, some para o leitor de tela.
 */
export function CoverBat() {
  return (
    <div className="bk-bat" aria-hidden="true">
      <Wing side="left" bones />
      <Wing side="right" bones />
      <svg className="bk-bat-body" viewBox="0 0 40 70">
        <path d="M11 19L7 1l11 12ZM29 19L33 1 22 13Z" fill="currentColor" />
        <circle cx="20" cy="22" r="10.5" fill="currentColor" />
        <ellipse cx="20" cy="43" rx="9.5" ry="19" fill="currentColor" />
        <path d="M15 60l-2 9M25 60l2 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle className="bk-bat-eye" cx="15.8" cy="21" r="1.9" />
        <circle className="bk-bat-eye" cx="24.2" cy="21" r="1.9" />
      </svg>
    </div>
  )
}

/** Morcego pequeno do fundo: só a silhueta, duas asas e o corpo. */
export function SkyBat() {
  return (
    <div className="bk-skybat">
      <Wing side="left" />
      <Wing side="right" />
      <span className="bk-skybat-body" />
    </div>
  )
}
