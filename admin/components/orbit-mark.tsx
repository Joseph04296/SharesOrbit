interface OrbitMarkProps {
  size?: number
  className?: string
}

/** Compact orbit symbol for the broker console, drawn with SVG only. */
export function OrbitMark({ size = 24, className }: OrbitMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="16" cy="16" r="13.25" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" />
      <ellipse cx="16" cy="16" rx="12.5" ry="6.25" stroke="currentColor" strokeWidth="1.3" transform="rotate(-28 16 16)" />
      <circle cx="16" cy="16" r="5.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="16" cy="16" r="2.1" fill="currentColor" />
      <circle cx="26.4" cy="10.1" r="2.1" fill="currentColor" />
    </svg>
  )
}
