export function CountryFlag({ code, size = 24 }) {
  const w = size
  const h = Math.round(size * 0.67)
  if (code === 'IND') {
    return (
      <svg className="flagSvg" width={w} height={h} viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="8" fill="#FF9933" />
        <rect y="8" width="36" height="8" fill="#FFFFFF" />
        <rect y="16" width="36" height="8" fill="#138808" />
        <circle cx="18" cy="12" r="2.8" fill="none" stroke="#000080" strokeWidth="0.9" />
        <circle cx="18" cy="12" r="0.6" fill="#000080" />
      </svg>
    )
  }
  if (code === 'AUS') {
    return (
      <svg className="flagSvg" width={w} height={h} viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#00247D" />
        <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.4" />
        <path d="M0 0L18 12M18 0L0 12" stroke="#CF142B" strokeWidth="1.2" />
        <path d="M9 0v12M0 6h18" stroke="#FFFFFF" strokeWidth="3.6" />
        <path d="M9 0v12M0 6h18" stroke="#CF142B" strokeWidth="2" />
        <circle cx="9" cy="18" r="2" fill="#FFFFFF" />
        <circle cx="27" cy="6" r="1.3" fill="#FFFFFF" />
        <circle cx="31" cy="11" r="1.2" fill="#FFFFFF" />
        <circle cx="26" cy="13" r="1.4" fill="#FFFFFF" />
        <circle cx="28" cy="18" r="1.6" fill="#FFFFFF" />
      </svg>
    )
  }
  if (code === 'ENG') {
    return (
      <svg className="flagSvg" width={w} height={h} viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#FFFFFF" />
        <rect x="15" width="6" height="24" fill="#CE1124" />
        <rect y="9" width="36" height="6" fill="#CE1124" />
      </svg>
    )
  }
  if (code === 'SA') {
    return (
      <svg className="flagSvg" width={w} height={h} viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="12" fill="#E03C31" />
        <rect y="12" width="36" height="12" fill="#001489" />
        <path d="M0 0l15 12L0 24" fill="#000000" />
        <path d="M0 0l15 12h21M0 24l15-12" fill="none" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0 0l15 12h21M0 24l15-12" fill="none" stroke="#007749" strokeWidth="4" />
        <path d="M0 3.5L10.5 12 0 20.5" fill="none" stroke="#FFB81C" strokeWidth="1.5" />
      </svg>
    )
  }
  if (code === 'PAK') {
    return (
      <svg className="flagSvg" width={w} height={h} viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#01411C" />
        <rect width="9" height="24" fill="#FFFFFF" />
        <circle cx="22.5" cy="12" r="5.5" fill="#FFFFFF" />
        <circle cx="24.2" cy="11.2" r="4.6" fill="#01411C" />
        <circle cx="25.5" cy="9.5" r="1.2" fill="#FFFFFF" />
      </svg>
    )
  }
  if (code === 'NZ') {
    return (
      <svg className="flagSvg" width={w} height={h} viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#00247D" />
        <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.4" />
        <path d="M0 0L18 12M18 0L0 12" stroke="#CF142B" strokeWidth="1.2" />
        <path d="M9 0v12M0 6h18" stroke="#FFFFFF" strokeWidth="3.6" />
        <path d="M9 0v12M0 6h18" stroke="#CF142B" strokeWidth="2" />
        <circle cx="27" cy="6" r="1.4" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.6" />
        <circle cx="31" cy="11" r="1.3" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.6" />
        <circle cx="26" cy="13" r="1.3" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.6" />
        <circle cx="28" cy="18" r="1.6" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.6" />
      </svg>
    )
  }
  return null
}
