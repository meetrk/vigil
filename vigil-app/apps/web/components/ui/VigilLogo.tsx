interface VigilLogoProps {
  size?: number
  color?: string
  className?: string
}

export function VigilLogo({ size = 38, color = '#9DC040', className }: VigilLogoProps) {
  // Aspect ratio is 50:44 (width:height)
  const h = size
  const w = Math.round(size * (50 / 44))
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 50 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Vigil logo"
    >
      <path d="M 22 0 A 22 22 0 0 0 22 44 Z" fill={color} />
      <path d="M 28 0 A 22 22 0 0 1 28 44 Z" fill={color} />
    </svg>
  )
}
