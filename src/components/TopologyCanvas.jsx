import React from 'react'
import { RoleGlyph } from './Icons.jsx'

const LANES = {
  'pub>broker': { p0: [186, 174], p1: [295, 76], p2: [404, 174], path: 'M186 174 Q295 76 404 174', tone: 'blue' },
  'broker>pub': { p0: [404, 218], p1: [295, 314], p2: [186, 218], path: 'M404 218 Q295 314 186 218', tone: 'cyan' },
  'broker>sub': { p0: [496, 174], p1: [605, 76], p2: [714, 174], path: 'M496 174 Q605 76 714 174', tone: 'purple' },
  'sub>broker': { p0: [714, 218], p1: [605, 314], p2: [496, 218], path: 'M714 218 Q605 314 496 218', tone: 'green' },
}

function bezier(lane, t) {
  const { p0, p1, p2 } = lane
  const u = 1 - t
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ]
}

function toneClass(packet) {
  if (packet === 'DROP') return 'tone-red'
  if (packet === 'PUBLISH') return 'tone-blue'
  if (packet === 'PUBACK' || packet === 'PUBREC' || packet === 'PUBREL' || packet === 'PUBCOMP') return 'tone-purple'
  if (packet === 'SUBSCRIBE') return 'tone-green'
  return 'tone-cyan'
}

export default function TopologyCanvas({ step, progress, cfg, t, status }) {
  const active = step ? LANES[`${step.from}>${step.to}`] : null
  const isDrop = step?.packet === 'DROP'
  const emitter = isDrop ? 'pub' : step?.from
  const receiver = isDrop ? 'broker' : step?.to
  const pos = active ? bezier(active, Math.min(1, Math.max(0, progress))) : null
  const trail = active
    ? [0.08, 0.16, 0.24].map((d) => bezier(active, Math.max(0, progress - d)))
    : []

  return (
    <div className="topology-wrap">
      <div className="topology-meta">
        <span className={`status-chip status-${status}`}>
          <i className="status-dot" />
          {status === 'running' ? t.lab.running : status === 'done' ? t.lab.done : t.lab.idle}
        </span>
        <span className="mono-dim">topic: {cfg.topic}</span>
        <span className="mono-dim">filter: {cfg.subFilter}</span>
      </div>

      <svg viewBox="0 0 900 380" className="topology-svg" role="img" aria-label="MQTT topology">
        <defs>
          <filter id="packetGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="laneBlue" x1="0" x2="1"><stop offset="0%" stopColor="#2563eb" /><stop offset="100%" stopColor="#06b6d4" /></linearGradient>
          <linearGradient id="laneCyan" x1="1" x2="0"><stop offset="0%" stopColor="#06b6d4" /><stop offset="100%" stopColor="#2563eb" /></linearGradient>
          <linearGradient id="lanePurple" x1="0" x2="1"><stop offset="0%" stopColor="#7c3aed" /><stop offset="100%" stopColor="#06b6d4" /></linearGradient>
          <linearGradient id="laneGreen" x1="1" x2="0"><stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#7c3aed" /></linearGradient>
        </defs>

        <text x="295" y="58" textAnchor="middle" className="lane-caption">PUBLISH LEG</text>
        <text x="605" y="58" textAnchor="middle" className="lane-caption">DELIVERY LEG</text>

        {Object.entries(LANES).map(([key, lane]) => {
          const isActive = step && `${step.from}>${step.to}` === key
          return (
            <path
              key={key}
              d={lane.path}
              className={`lane lane--${lane.tone} ${isActive ? 'is-active' : ''} ${isActive && isDrop ? 'is-broken' : ''}`}
              stroke={`url(#lane${lane.tone[0].toUpperCase()}${lane.tone.slice(1)})`}
            />
          )
        })}

        {/* Publisher node */}
        <g className={`topo-node ${emitter === 'pub' ? 'is-emitting' : ''} ${receiver === 'pub' ? 'is-receiving' : ''} ${isDrop ? 'is-dropped' : ''}`}>
          <circle cx="140" cy="195" r="66" className="node-ring" />
          <circle cx="140" cy="195" r="48" className="node-body" />
          <foreignObject x="114" y="169" width="52" height="52"><div className="topo-glyph"><RoleGlyph role="pub" size={34} /></div></foreignObject>
          <text x="140" y="272" textAnchor="middle" className="topo-name">{t.lab.producer}</text>
          <text x="140" y="292" textAnchor="middle" className="topo-sub mono">client: pub-01</text>
          {cfg.will && <g transform="translate(180, 150)"><rect width="58" height="19" rx="6" className="mini-badge mini-badge--amber" /><text x="29" y="13" textAnchor="middle" className="mini-badge-text">WILL</text></g>}
        </g>

        {/* Broker node */}
        <g className={`topo-node topo-node--broker ${emitter === 'broker' ? 'is-emitting' : ''} ${receiver === 'broker' ? 'is-receiving' : ''}`}>
          <circle cx="450" cy="195" r="76" className="node-ring node-ring--accent" />
          <circle cx="450" cy="195" r="56" className="node-body node-body--accent" />
          <foreignObject x="420" y="165" width="60" height="60"><div className="topo-glyph topo-glyph--accent"><RoleGlyph role="broker" size={40} /></div></foreignObject>
          <text x="450" y="282" textAnchor="middle" className="topo-name topo-name--strong">{t.lab.broker}</text>
          <text x="450" y="302" textAnchor="middle" className="topo-sub mono">port 1883 / 8883 (TLS)</text>
          {cfg.retain && <g transform="translate(494, 142)"><rect width="70" height="19" rx="6" className="mini-badge mini-badge--cyan" /><text x="35" y="13" textAnchor="middle" className="mini-badge-text">RETAIN</text></g>}
        </g>

        {/* Subscriber node */}
        <g className={`topo-node ${emitter === 'sub' ? 'is-emitting' : ''} ${receiver === 'sub' ? 'is-receiving' : ''}`}>
          <circle cx="760" cy="195" r="66" className="node-ring" />
          <circle cx="760" cy="195" r="48" className="node-body" />
          <foreignObject x="734" y="169" width="52" height="52"><div className="topo-glyph"><RoleGlyph role="sub" size={34} /></div></foreignObject>
          <text x="760" y="272" textAnchor="middle" className="topo-name">{t.lab.consumer}</text>
          <text x="760" y="292" textAnchor="middle" className="topo-sub mono">client: sub-01</text>
          <g transform="translate(710, 316)"><rect width="100" height="20" rx="6" className="mini-badge mini-badge--purple" /><text x="50" y="14" textAnchor="middle" className="mini-badge-text mono">{cfg.subFilter}</text></g>
        </g>

        {/* In-flight packet */}
        {step && active && !isDrop && pos && (
          <g className="packet-token">
            {trail.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={4 - i * 0.8} className={`packet-trail tone-${active.tone}`} opacity={0.45 - i * 0.12} />
            ))}
            <circle cx={pos[0]} cy={pos[1]} r="14" className={`packet-halo tone-${active.tone}`} />
            <circle cx={pos[0]} cy={pos[1]} r="7" className={`packet-core tone-${active.tone}`} filter="url(#packetGlow)" />
            <g transform={`translate(${pos[0] - 38}, ${pos[1] - 38})`}>
              <rect width="76" height="22" rx="7" className={`packet-label tone-${active.tone}`} />
              <text x="38" y="15" textAnchor="middle" className="packet-label-text mono">{step.packet}</text>
            </g>
          </g>
        )}

        {isDrop && (
          <g className="drop-indicator">
            <path d="M286 195l18 -12 -6 14 18 -12" className="drop-bolt" />
            <text x="295" y="248" textAnchor="middle" className="drop-text mono">CONNECTION LOST</text>
          </g>
        )}
      </svg>
      <p className="topology-footnote">{t.lab.tcpNote}</p>
    </div>
  )
}
