import React from 'react'

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function Icon({ name, size = 18, className = '' }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', className: `icon ${className}`, ...base, 'aria-hidden': true }
  switch (name) {
    case 'play': return <svg {...common}><path d="M7 4.8v14.4l11-7.2z" fill="currentColor" stroke="none" /></svg>
    case 'pause': return <svg {...common}><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /></svg>
    case 'prev': return <svg {...common}><path d="M7 5v14" /><path d="M18 5l-9 7 9 7z" fill="currentColor" stroke="none" /></svg>
    case 'next': return <svg {...common}><path d="M17 5v14" /><path d="M6 5l9 7-9 7z" fill="currentColor" stroke="none" /></svg>
    case 'reset': return <svg {...common}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
    case 'sun': return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
    case 'moon': return <svg {...common}><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg>
    case 'system': return <svg {...common}><rect x="2.5" y="3.5" width="19" height="13" rx="2" /><path d="M8 20h8M12 16.5V20" /></svg>
    case 'globe': return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.4 3.8 5.4 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3z" /></svg>
    case 'sliders': return <svg {...common}><path d="M4 7h10M18 7h2M4 17h3M11 17h9" /><circle cx="16" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>
    case 'github': return <svg {...common}><path d="M9 19c-4.5 1.4-4.5-2.5-6.5-3M15 21v-3.5a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.4 4.4 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.4 0C6 1.5 4.9 1.8 4.9 1.8a4.4 4.4 0 0 0-.1 3.2A4.7 4.7 0 0 0 3.5 8.2c0 4.7 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V21" /></svg>
    case 'menu': return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
    case 'close': return <svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>
    case 'chevron': return <svg {...common}><path d="M6 9l6 6 6-6" /></svg>
    case 'arrow': return <svg {...common}><path d="M4 12h16M14 6l6 6-6 6" /></svg>
    case 'search': return <svg {...common}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
    case 'check': return <svg {...common}><path d="M4 12.5l5 5L20 6.5" /></svg>
    case 'cross': return <svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>
    case 'spark': return <svg {...common}><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" /><path d="M19 17l.7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7z" /></svg>
    case 'layers': return <svg {...common}><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 12l9 5 9-5" strokeOpacity=".6" /><path d="M3 16.5l9 5 9-5" strokeOpacity=".35" /></svg>
    case 'filter': return <svg {...common}><path d="M3 5h18l-7 8v6l-4 2v-8z" /></svg>
    case 'packet': return <svg {...common}><rect x="3" y="6" width="18" height="12" rx="3" /><path d="M3 10.5h18" /><path d="M8 15h6" strokeOpacity=".55" /></svg>
    case 'tree': return <svg {...common}><circle cx="12" cy="5" r="2.2" /><circle cx="5.5" cy="19" r="2.2" /><circle cx="18.5" cy="19" r="2.2" /><path d="M12 7.2V11M12 11H5.5v5.8M12 11h6.5v5.8" /></svg>
    case 'bolt': return <svg {...common}><path d="M13 2L4 14h6l-1 8 9-12h-6z" /></svg>
    case 'book': return <svg {...common}><path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z" /><path d="M20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z" strokeOpacity=".6" /></svg>
    default: return null
  }
}

export function BrandMark({ size = 34, animated = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={animated ? 'brand-mark' : ''} aria-hidden="true">
      <defs>
        <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill="url(#brandGrad)" />
      <circle cx="24" cy="24" r="4.5" fill="#fff" />
      <circle cx="24" cy="24" r="11" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.8" />
      <circle cx="24" cy="24" r="17.5" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.8" />
      <circle cx="24" cy="24" r="11" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 65" className="brand-orbit" />
    </svg>
  )
}

export function RoleGlyph({ role, size = 30 }) {
  if (role === 'pub') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="5" y="7" width="26" height="22" rx="5" />
        <path d="M18 23V13M13.5 17.5L18 13l4.5 4.5" />
        <path d="M11 25.5h14" strokeOpacity=".4" />
      </svg>
    )
  }
  if (role === 'sub') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 11l13 9 13-9" />
        <rect x="5" y="8" width="26" height="21" rx="4" />
        <path d="M12 24h12" strokeOpacity=".4" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="18" cy="18" r="4" />
      <circle cx="18" cy="18" r="10" strokeOpacity=".6" />
      <circle cx="18" cy="18" r="15" strokeOpacity=".3" />
      <circle cx="18" cy="18" r="10" strokeDasharray="3 60" className="brand-orbit" />
    </svg>
  )
}

export function TermGlyph({ type, size = 26 }) {
  const common = { width: size, height: size, viewBox: '0 0 28 28', ...base, strokeWidth: 1.7, 'aria-hidden': true }
  switch (type) {
    case 'broker': return <svg {...common}><circle cx="14" cy="14" r="3" /><circle cx="14" cy="14" r="8" strokeOpacity=".6" /><circle cx="14" cy="14" r="12" strokeOpacity=".3" /></svg>
    case 'client': return <svg {...common}><rect x="4" y="6" width="20" height="14" rx="3" /><path d="M10 23h8M14 20v3" /></svg>
    case 'topic': return <svg {...common}><path d="M4 8h9M15 8h9M4 14h5M11 14h13M4 20h12M18 20h6" /><circle cx="13" cy="8" r="1.5" fill="currentColor" stroke="none" /><circle cx="9.5" cy="14" r="1.5" fill="currentColor" stroke="none" /></svg>
    case 'filter': return <svg {...common}><path d="M3 6h22l-8 9v7l-6 3v-10z" /></svg>
    case 'wildcard': return <svg {...common}><path d="M5 9h5M5 15h5M5 21h5" /><path d="M15 9l8 12M23 9l-8 12" /><path d="M12 6v16" strokeOpacity=".35" /></svg>
    case 'qos': return <svg {...common}><path d="M4 20h5v-5h5v-5h5V5" /><path d="M19 5h5v5" /><circle cx="4" cy="20" r="1.5" fill="currentColor" stroke="none" /></svg>
    case 'packet': return <svg {...common}><rect x="3" y="7" width="22" height="14" rx="3" /><path d="M3 12h22M9 7v5" /><path d="M14 16h6" strokeOpacity=".6" /></svg>
    case 'retain': return <svg {...common}><path d="M6 4h16v20l-8-5-8 5z" /><path d="M10 10h8" strokeOpacity=".6" /></svg>
    case 'will': return <svg {...common}><path d="M14 3v8" /><path d="M9 11h10l-1 12H10z" /><path d="M12 15v4M16 15v4" strokeOpacity=".55" /></svg>
    case 'clock': return <svg {...common}><circle cx="14" cy="14" r="10" /><path d="M14 8v6l4 2" /></svg>
    case 'layers': return <svg {...common}><path d="M14 4l11 6-11 6-11-6z" /><path d="M3 14l11 6 11-6" strokeOpacity=".6" /><path d="M3 19l11 6 11-6" strokeOpacity=".35" /></svg>
    case 'shield': return <svg {...common}><path d="M14 3l9 4v7c0 5.5-3.8 9.2-9 11-5.2-1.8-9-5.5-9-11V7z" /><path d="M10 14l3 3 5-6" /></svg>
    default: return <svg {...common}><circle cx="14" cy="14" r="9" /></svg>
  }
}
