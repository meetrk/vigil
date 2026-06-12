import { useId } from 'react'

interface VigilLogoProps {
  size?: number
  color?: string
  className?: string
}

export function VigilLogo({ size = 38, color = '#9DC040', className }: VigilLogoProps) {
  const uid = useId()
  const lId = `${uid}-l`
  const rId = `${uid}-r`
  // Viewbox 160×100. Each shape is a full circle clipped 17px past center,
  // showing ~65% of the circle so the mark reads as a wide C/D pair.
  const h = size
  const w = Math.round(size * 1.6)
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 160 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Vigil logo"
    >
      <defs>
        <clipPath id={lId}>
          <rect x="0" y="0" width="67" height="100" />
        </clipPath>
        <clipPath id={rId}>
          <rect x="93" y="0" width="67" height="100" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill={color} clipPath={`url(#${lId})`} />
      <circle cx="110" cy="50" r="50" fill={color} clipPath={`url(#${rId})`} />
    </svg>
  )
}
