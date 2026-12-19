import type { CSSProperties } from 'react'
import { SkyBat } from './Bat'

/** Silhueta dos prédios ao fundo, mais clara. */
const SKYLINE_BACK =
  'M0 240V165H14V151H50V165H64V170H76V158H130V170H142V166H163V152L170 122L177 152V166H199V162H269V98H285V84L292 54L299 84V98H316V90H374V96H454V99H500V101H519V87L526 57L533 87V101H553V111H565V99H604V111H616V89H649V75L656 45L663 75V89H696V100H746V144H829V130H922V146H936V132H975V146H989V160H1048V77H1113V165H1123V155H1151V165H1161V108H1214V73H1262V130H1358V104H1366V96H1425V104H1433V123H1446V110H1481V123H1494V240Z'
/** Silhueta dos prédios da frente, quase preta. */
const SKYLINE_FRONT =
  'M0 240V137H95V161H187V173H195V165H294V173H302V185H313V174H374V185H385V200H504V193H595V157H686V190H695V181H781V190H790V209H875V174H912V160L919 130L926 160V174H964V142H1073V145H1145V152H1207V160H1334V159H1385V145L1392 115L1399 145V159H1451V240Z'

/** Janelas acesas, em dois grupos que piscam em ritmos diferentes. Cada par é [x, y]. */
const WINDOWS_A: ReadonlyArray<readonly [number, number]> = [
  [155, 201], [322, 143], [1220, 108], [34, 177], [1119, 208], [1220, 99], [443, 158], [289, 151],
  [1234, 216], [212, 224], [1016, 195], [1009, 168], [275, 205], [650, 160], [13, 204], [303, 106],
  [1068, 103], [1068, 130], [709, 180], [1147, 208], [1289, 219], [401, 221], [773, 179], [1075, 184],
  [1079, 153], [1165, 223], [412, 226], [916, 209], [1186, 205], [517, 210], [122, 196], [343, 191],
  [755, 225], [1213, 195], [1410, 185], [1186, 169], [1234, 195], [1186, 187],
]
const WINDOWS_B: ReadonlyArray<readonly [number, number]> = [
  [1002, 195], [1303, 147], [801, 206], [183, 183], [329, 98], [303, 169], [1282, 219], [1241, 180],
  [303, 178], [275, 106], [1275, 210], [296, 223], [401, 104], [513, 145], [1061, 175], [534, 163],
  [275, 205], [723, 198], [1195, 170], [1061, 121], [1082, 85], [942, 221], [20, 163], [242, 209],
  [1086, 225], [41, 217], [852, 226], [1193, 169], [1396, 167], [329, 200], [13, 217], [748, 189],
  [1151, 223], [573, 210], [1107, 216], [817, 226], [1396, 176],
]

interface SkyBatFlight {
  /** Altura do voo, em % da tela. */
  top: string
  /** Largura do morcego. */
  width: string
  opacity: number
  /** Tempo para cruzar a tela. */
  duration: string
  /** Atraso negativo: o morcego já começa no meio do caminho. */
  delay: string
  /** Onde o morcego fica parado quando o visitante pede menos movimento. */
  rest: string
}

const FLIGHTS: SkyBatFlight[] = [
  { top: '36%', width: '46px', opacity: 0.5, duration: '34s', delay: '-6s', rest: '12vw' },
  { top: '11%', width: '30px', opacity: 0.34, duration: '47s', delay: '-30s', rest: '84vw' },
  { top: '52%', width: '58px', opacity: 0.6, duration: '27s', delay: '-17s', rest: '71vw' },
]

function Windows({ points, group }: { points: ReadonlyArray<readonly [number, number]>; group: 'a' | 'b' }) {
  return (
    <g className={`bk-sky-windows is-${group}`}>
      {points.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="3.5" height="5" />
      ))}
    </g>
  )
}

/**
 * O fundo da cena: céu noturno com estrelas que cintilam, lua, cidade em duas camadas com
 * janelas acesas, névoa que desliza e morcegos que cruzam a tela.
 *
 * É só cenário: fica atrás do livro, não recebe clique e some para o leitor de tela.
 */
export function NightSky() {
  return (
    <div className="bk-sky" aria-hidden="true">
      <div className="bk-sky-stars is-a" />
      <div className="bk-sky-stars is-b" />
      <div className="bk-sky-moon" />

      <div className="bk-sky-city">
        <svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice">
          <path d={SKYLINE_BACK} fill="#23262D" />
          <Windows points={WINDOWS_A} group="a" />
          <path d={SKYLINE_FRONT} fill="#09090B" />
          <Windows points={WINDOWS_B} group="b" />
        </svg>
      </div>

      <div className="bk-sky-fog is-a" />
      <div className="bk-sky-fog is-b" />

      {FLIGHTS.map((flight) => (
        <div
          key={flight.top}
          className="bk-sky-flight"
          style={
            {
              top: flight.top,
              width: flight.width,
              opacity: flight.opacity,
              animationDuration: flight.duration,
              animationDelay: flight.delay,
              '--rest': flight.rest,
            } as CSSProperties
          }
        >
          <SkyBat />
        </div>
      ))}

      <div className="bk-sky-ground" />
    </div>
  )
}
