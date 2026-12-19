interface IconProps {
  size?: number
}

function Stroke({ size = 16, d }: IconProps & { d: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

export function ArrowRight(props: IconProps) {
  return <Stroke {...props} d="M2 8h11M9 4l4 4-4 4" />
}

export function ArrowLeft(props: IconProps) {
  return <Stroke {...props} d="M14 8H3M7 4L3 8l4 4" />
}

export function ArrowUp(props: IconProps) {
  return <Stroke {...props} d="M8 13V3M4 7l4-4 4 4" />
}

export function ArrowDown(props: IconProps) {
  return <Stroke {...props} d="M8 3v10M4 9l4 4 4-4" />
}

export function Pin({ size = 16 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 14.5s4.5-4.2 4.5-8A4.5 4.5 0 0 0 3.5 6.5c0 3.8 4.5 8 4.5 8z" />
      <circle cx="8" cy="6.5" r="1.6" />
    </svg>
  )
}
