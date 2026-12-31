function Icon({ children, size = 16, ...props }) {
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export function SearchIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.25 10.25 3 3" />
    </Icon>
  )
}

export function ChevronIcon(props) {
  return (
    <Icon {...props}>
      <path d="m4.5 6.25 3.5 3.5 3.5-3.5" />
    </Icon>
  )
}

export function CloseIcon(props) {
  return (
    <Icon {...props}>
      <path d="m4 4 8 8M12 4l-8 8" />
    </Icon>
  )
}

export function MenuIcon(props) {
  return (
    <Icon {...props}>
      <path d="M2.5 5.5h11M2.5 10.5h11" />
    </Icon>
  )
}

/** Marks a link that leaves the site. */
export function ExternalIcon(props) {
  return (
    <Icon {...props}>
      <path d="M5.25 4.25h6.5v6.5M11.5 4.5l-7 7" />
    </Icon>
  )
}

export function DownloadIcon(props) {
  return (
    <Icon {...props}>
      <path d="M8 2.75v7.5m0 0L4.9 7.2M8 10.25 11.1 7.2M3 13.25h10" />
    </Icon>
  )
}

export function CopyIcon(props) {
  return (
    <Icon {...props}>
      <rect x="5.75" y="5.75" width="7.5" height="7.5" rx="1.75" />
      <path d="M10.25 3.75a1 1 0 0 0-1-1h-5.5a1 1 0 0 0-1 1v5.5a1 1 0 0 0 1 1" />
    </Icon>
  )
}

export function CheckIcon(props) {
  return (
    <Icon {...props}>
      <path d="m3.25 8.5 3.1 3.1 6.4-7.2" />
    </Icon>
  )
}

export function SortIcon({ direction, ...props }) {
  return (
    <Icon {...props}>
      <path d="m5.25 6 2.75-2.75L10.75 6" opacity={direction === 'desc' ? 0.3 : 1} />
      <path d="m5.25 10 2.75 2.75L10.75 10" opacity={direction === 'asc' ? 0.3 : 1} />
    </Icon>
  )
}

export function ThemeIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="8" cy="8" r="5.25" />
      <path d="M8 2.75a5.25 5.25 0 0 1 0 10.5Z" fill="currentColor" />
    </Icon>
  )
}
