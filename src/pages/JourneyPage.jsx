import React, { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { Icon, RoleGlyph } from '../components/Icons.jsx'

const NODES = {
  sensor: { x: 130, y: 195, role: 'pub', label: { zh: '温度传感器', en: 'Temperature sensor' }, sub: 'client: sensor-01' },
  broker: { x: 480, y: 195, role: 'broker', label: { zh: 'Broker', en: 'Broker' }, sub: 'port 8883 · TLS' },
  app: { x: 830, y: 100, role: 'sub', label: { zh: '手机 App', en: 'Phone app' }, sub: 'client: app-01' },
  dash: { x: 830, y: 290, role: 'sub', label: { zh: '看板服务', en: 'Dashboard service' }, sub: 'client: dash-01' },
}

const LINKS = {
  'sensor>broker': 'M176 178 Q305 92 424 178',
  'broker>sensor': 'M424 214 Q305 298 176 214',
  'app>broker': 'M786 118 Q640 60 536 156',
  'broker>app': 'M536 170 Q660 76 786 112',
  'dash>broker': 'M786 272 Q640 330 536 236',
  'broker>dash': 'M536 222 Q660 316 786 278',
}

const SCENES = [
  {
    id: 'connect',
    title: { zh: '设备上线，建立安全连接', en: 'Device comes online over TLS' },
    caption: { zh: '传感器通过 TCP + TLS 连接 Broker，CONNECT 携带 Client ID、Keepalive=30 与遗嘱主题。', en: 'The sensor connects over TCP + TLS. CONNECT carries Client ID, Keepalive=30 and a Will topic.' },
    insight: { zh: '连接阶段就把「异常掉线要发什么」登记好，后面断线才有人替它说话。', en: 'Registering the Will at CONNECT is what makes abnormal disconnects observable later.' },
    nodes: ['sensor', 'broker'],
    packets: [
      { link: 'sensor>broker', label: 'CONNECT', tone: 'blue', dur: 1.3 },
      { link: 'broker>sensor', label: 'CONNACK', tone: 'cyan', dur: 1.3, begin: 1.3 },
    ],
  },
  {
    id: 'subscribe',
    title: { zh: '两个订阅者声明兴趣', en: 'Two subscribers declare interest' },
    caption: { zh: '手机 App 订阅 home/+/temperature（单层通配符），看板服务订阅 home/#（多层通配符）。', en: 'The phone app subscribes to home/+/temperature (single-level), the dashboard to home/# (multi-level).' },
    insight: { zh: '订阅的是过滤器而不是具体主题，新增房间无需改动任何订阅。', en: 'Filters, not exact topics — adding a new room requires no subscription changes.' },
    nodes: ['app', 'dash', 'broker'],
    packets: [
      { link: 'app>broker', label: 'SUBSCRIBE home/+/temperature', tone: 'green', dur: 1.4 },
      { link: 'dash>broker', label: 'SUBSCRIBE home/#', tone: 'green', dur: 1.4, begin: 0.4 },
      { link: 'broker>app', label: 'SUBACK QoS 1', tone: 'purple', dur: 1.3, begin: 1.5 },
      { link: 'broker>dash', label: 'SUBACK QoS 1', tone: 'purple', dur: 1.3, begin: 1.9 },
    ],
  },
  {
    id: 'publish',
    title: { zh: '传感器发布 23.6°C', en: 'Sensor publishes 23.6°C' },
    caption: { zh: 'PUBLISH 到 home/living-room/temperature，QoS 1 且 RETAIN=1，载荷仅 13 字节。', en: 'PUBLISH to home/living-room/temperature with QoS 1 and RETAIN=1; the payload is only 13 bytes.' },
    insight: { zh: 'RETAIN=1 让 Broker 记住这条最新值，之后上线的人也能立刻看到。', en: 'RETAIN=1 makes the broker remember the latest value for future subscribers.' },
    nodes: ['sensor', 'broker'],
    packets: [{ link: 'sensor>broker', label: 'PUBLISH QoS1 RETAIN=1', tone: 'blue', dur: 1.5 }],
  },
  {
    id: 'route',
    title: { zh: 'Broker 匹配并扇出', en: 'Broker matches and fans out' },
    caption: { zh: '两个过滤器都命中，Broker 把消息各复制一份投递；转发给在线订阅者时 RETAIN 置 0。', en: 'Both filters match, so the broker forwards a copy to each; RETAIN is 0 for live subscribers.' },
    insight: { zh: '发布者完全不知道有几个接收者——新增订阅者不需要改设备固件。', en: 'The publisher never knows how many receivers exist; new subscribers need no firmware change.' },
    nodes: ['broker', 'app', 'dash'],
    packets: [
      { link: 'broker>app', label: 'PUBLISH 23.6°C', tone: 'purple', dur: 1.4 },
      { link: 'broker>dash', label: 'PUBLISH 23.6°C', tone: 'purple', dur: 1.4, begin: 0.3 },
    ],
  },
  {
    id: 'ack',
    title: { zh: 'QoS 1 双向确认', en: 'QoS 1 acknowledgements both ways' },
    caption: { zh: '两条链路的 PUBACK 独立进行：App/看板回 Broker，Broker 回传感器。', en: 'PUBACKs run independently per leg: app/dashboard to broker, and broker to sensor.' },
    insight: { zh: '确认是按链路而不是端到端的，所以 Broker 可以分别选择不同的 QoS。', en: 'Acks are per-leg, not end-to-end — which is why each leg can use a different QoS.' },
    nodes: ['sensor', 'broker', 'app', 'dash'],
    packets: [
      { link: 'app>broker', label: 'PUBACK', tone: 'cyan', dur: 1.2 },
      { link: 'dash>broker', label: 'PUBACK', tone: 'cyan', dur: 1.2, begin: 0.3 },
      { link: 'broker>sensor', label: 'PUBACK', tone: 'cyan', dur: 1.3, begin: 1.4 },
    ],
  },
  {
    id: 'retain',
    title: { zh: '新订阅者立刻收到保留值', en: 'A late joiner gets the retained value' },
    caption: { zh: '一台新看板订阅 home/#，SUBACK 之后 Broker 立即回放 RETAIN=1 的 23.6°C。', en: 'A new dashboard subscribes to home/#; right after SUBACK the broker replays 23.6°C with RETAIN=1.' },
    insight: { zh: '不用等下一次采样，状态类数据（在线状态、开关、最新读数）特别适合 Retain。', en: 'No need to wait for the next sample — Retain is perfect for state like presence, switches and latest readings.' },
    nodes: ['dash', 'broker'],
    packets: [
      { link: 'dash>broker', label: 'SUBSCRIBE home/#', tone: 'green', dur: 1.3 },
      { link: 'broker>dash', label: 'SUBACK', tone: 'purple', dur: 1.2, begin: 1.3 },
      { link: 'broker>dash', label: 'PUBLISH RETAIN=1', tone: 'amber', dur: 1.4, begin: 2.5 },
    ],
  },
]

export default function JourneyPage() {
  const { t, lang } = useApp()
  const [scene, setScene] = useState(0)
  const [playing, setPlaying] = useState(true)
  const current = SCENES[scene]

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setScene((s) => (s + 1) % SCENES.length), 4600)
    return () => clearTimeout(timer)
  }, [playing, scene])

  return (
    <section className="section journey-section">
      <div className="section-head">
        <div className="eyebrow">{t.journey.tag}</div>
        <h2>{t.journey.title}</h2>
        <p>{t.journey.subtitle}</p>
      </div>

      <div className="panel journey-stage">
        <div className="journey-toolbar">
          <span className={`status-chip ${playing ? 'status-running' : ''}`}>
            <i className="status-dot" />{playing ? t.journey.playing : t.journey.paused}
          </span>
          <span className="mono-dim">{t.journey.scene} {scene + 1} / {SCENES.length}</span>
          <div className="journey-controls">
            <button className="btn btn-primary btn-sm" onClick={() => setPlaying((p) => !p)}>
              <Icon name={playing ? 'pause' : 'play'} size={14} />{playing ? t.lab.pause : t.lab.play}
            </button>
            <button className="icon-btn" onClick={() => { setScene((s) => (s + 1) % SCENES.length) }} title={t.journey.nextScene} aria-label={t.journey.nextScene}>
              <Icon name="next" size={16} />
            </button>
            <button className="icon-btn" onClick={() => { setScene(0); setPlaying(true) }} title={t.journey.restart} aria-label={t.journey.restart}>
              <Icon name="reset" size={16} />
            </button>
          </div>
        </div>

        <svg viewBox="0 0 960 380" className="journey-svg" key={scene}>
          <defs>
            <filter id="jGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {Object.entries(LINKS).map(([key, d]) => {
            const active = current.packets.some((p) => p.link === key)
            return <path key={key} d={d} className={`journey-lane ${active ? 'is-active' : ''}`} />
          })}

          {Object.entries(NODES).map(([key, n]) => {
            const active = current.nodes.includes(key)
            return (
              <g key={key} className={`journey-node ${active ? 'is-active' : ''}`}>
                <circle cx={n.x} cy={n.y} r={key === 'broker' ? 66 : 56} className="journey-ring" />
                <circle cx={n.x} cy={n.y} r={key === 'broker' ? 46 : 38} className="journey-disc" />
                <foreignObject x={n.x - 20} y={n.y - 20} width="40" height="40">
                  <div className="journey-glyph"><RoleGlyph role={n.role} size={30} /></div>
                </foreignObject>
                <text x={n.x} y={n.y + (key === 'broker' ? 74 : 62)} textAnchor="middle" className="journey-name">{n.label[lang]}</text>
                <text x={n.x} y={n.y + (key === 'broker' ? 90 : 78)} textAnchor="middle" className="journey-sub mono">{n.sub}</text>
              </g>
            )
          })}

          {current.packets.map((p, i) => (
            <g key={i} className={`journey-packet tone-${p.tone}`} opacity={p.begin ? 0 : 1}>
              {p.begin ? <set attributeName="opacity" to="1" begin={`${p.begin}s`} fill="freeze" /> : null}
              <circle r="7" className={`journey-packet-core tone-${p.tone}`} filter="url(#jGlow)">
                <animateMotion dur={`${p.dur}s`} begin={`${p.begin || 0}s`} path={LINKS[p.link]} fill="freeze" />
              </circle>
              <circle r="14" className={`journey-packet-halo tone-${p.tone}`} opacity="0.16">
                <animateMotion dur={`${p.dur}s`} begin={`${p.begin || 0}s`} path={LINKS[p.link]} fill="freeze" />
              </circle>
              <text className={`journey-packet-label mono label-${p.tone}`} y="-20">
                {p.label}
                <animateMotion dur={`${p.dur}s`} begin={`${p.begin || 0}s`} path={LINKS[p.link]} fill="freeze" />
              </text>
            </g>
          ))}
        </svg>

        <div className="journey-caption">
          <div className="journey-caption-main">
            <h3>{current.title[lang]}</h3>
            <p>{current.caption[lang]}</p>
          </div>
          <div className="journey-insight">
            <strong>{t.journey.insight}</strong>
            <p>{current.insight[lang]}</p>
          </div>
        </div>

        <div className="journey-dots">
          {SCENES.map((s, i) => (
            <button
              key={s.id}
              className={`journey-dot ${i === scene ? 'is-current' : ''} ${i < scene ? 'is-past' : ''}`}
              onClick={() => { setScene(i); setPlaying(false) }}
              aria-label={s.title[lang]}
            >
              <span className="mono">{i + 1}</span>
              <em>{s.title[lang]}</em>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
