import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { buildFlow } from '../data/packets.js'
import { Icon } from './Icons.jsx'
import TopologyCanvas from './TopologyCanvas.jsx'
import PacketInspector from './PacketInspector.jsx'

function Switch({ label, hint, checked, onChange }) {
  return (
    <label className="switch-row">
      <span className="switch-copy">
        <strong>{label}</strong>
        <small>{hint}</small>
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch-track"><span className="switch-thumb" /></span>
    </label>
  )
}

export default function FlowLab({ cfg, onCfgChange }) {
  const { t, lang } = useApp()
  const steps = useMemo(() => buildFlow(cfg), [cfg])
  const [index, setIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [mode, setMode] = useState('auto')
  const [speed, setSpeed] = useState(1)
  const indexRef = useRef(0)
  const progressRef = useRef(0)
  const lastRef = useRef(null)

  useEffect(() => {
    indexRef.current = 0
    progressRef.current = 0
    setIndex(0)
    setProgress(0)
    setPlaying(false)
  }, [cfg])

  useEffect(() => {
    if (!playing) return
    let raf
    const tick = (ts) => {
      if (lastRef.current == null) lastRef.current = ts
      const dt = Math.min(64, ts - lastRef.current)
      lastRef.current = ts
      const duration = 1350 / speed
      let p = progressRef.current + dt / duration
      if (p >= 1) {
        if (mode === 'single' || indexRef.current >= steps.length - 1) {
          progressRef.current = 1
          setProgress(1)
          setPlaying(false)
          return
        }
        indexRef.current += 1
        setIndex(indexRef.current)
        p = 0
      }
      progressRef.current = p
      setProgress(p)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      lastRef.current = null
    }
  }, [playing, mode, speed, steps.length])

  const update = (patch) => onCfgChange({ ...cfg, ...patch })

  const startAuto = () => {
    if (indexRef.current >= steps.length - 1 && progressRef.current >= 1) {
      indexRef.current = 0
      progressRef.current = 0
      setIndex(0)
      setProgress(0)
    }
    setMode('auto')
    setPlaying(true)
  }

  const stepTo = (i) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, i))
    indexRef.current = clamped
    progressRef.current = 0
    setIndex(clamped)
    setProgress(0)
    setMode('single')
    setPlaying(true)
  }

  const prev = () => {
    setPlaying(false)
    const i = Math.max(0, indexRef.current - 1)
    indexRef.current = i
    progressRef.current = 0.98
    setIndex(i)
    setProgress(0.98)
  }

  const reset = () => {
    setPlaying(false)
    indexRef.current = 0
    progressRef.current = 0
    setIndex(0)
    setProgress(0)
  }

  const status = playing ? 'running' : (index >= steps.length - 1 && progress >= 1 ? 'done' : 'idle')
  const step = steps[index]

  return (
    <section id="lab" className="section lab-section">
      <div className="section-head">
        <div className="eyebrow">{t.lab.tag}</div>
        <h2>{t.lab.title}</h2>
        <p>{t.lab.subtitle}</p>
      </div>

      <div className="lab-shell">
        <aside className="panel control-panel">
          <div className="panel-head"><span className="panel-title"><Icon name="sliders" size={16} /> {t.lab.controls}</span></div>

          <div className="control-block">
            <label className="control-label">{t.lab.qos}</label>
            <div className="qos-picker">
              {[0, 1, 2].map((q) => (
                <button key={q} className={`qos-btn ${cfg.qos === q ? 'is-active' : ''}`} onClick={() => update({ qos: q })}>
                  <strong>QoS {q}</strong>
                  <small>{q === 0 ? '≤1' : q === 1 ? '≥1' : '=1'}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="control-block">
            <label className="control-label" htmlFor="lab-topic">{t.lab.topic}</label>
            <input id="lab-topic" className="text-input mono" value={cfg.topic} onChange={(e) => update({ topic: e.target.value })} spellCheck="false" />
          </div>

          <div className="control-block">
            <label className="control-label" htmlFor="lab-filter">{t.lab.subscription}</label>
            <input id="lab-filter" className="text-input mono" value={cfg.subFilter} onChange={(e) => update({ subFilter: e.target.value })} spellCheck="false" />
          </div>

          <div className="control-block">
            <label className="control-label" htmlFor="lab-payload">{t.lab.payload}</label>
            <input id="lab-payload" className="text-input mono" value={cfg.payload} onChange={(e) => update({ payload: e.target.value })} spellCheck="false" />
          </div>

          <div className="switch-group">
            <Switch label={t.lab.retain} hint={t.lab.retainHint} checked={cfg.retain} onChange={(v) => update({ retain: v })} />
            <Switch label={t.lab.will} hint={t.lab.willHint} checked={cfg.will} onChange={(v) => update({ will: v })} />
            <Switch label={t.lab.keepalive} hint={t.lab.keepaliveHint} checked={cfg.keepalive} onChange={(v) => update({ keepalive: v })} />
            <Switch label={t.lab.drop} hint={t.lab.dropHint} checked={cfg.drop} onChange={(v) => update({ drop: v })} />
          </div>
        </aside>

        <div className="lab-main">
          <div className="panel canvas-panel">
            <TopologyCanvas step={step} progress={progress} cfg={cfg} t={t} status={status} />

            <div className="transport-bar">
              <div className="transport-buttons">
                <button className="btn btn-primary btn-sm" onClick={playing ? () => setPlaying(false) : startAuto}>
                  <Icon name={playing ? 'pause' : 'play'} size={15} />
                  {playing ? t.lab.pause : t.lab.play}
                </button>
                <button className="icon-btn" onClick={prev} title={t.lab.prev} aria-label={t.lab.prev}><Icon name="prev" size={17} /></button>
                <button className="icon-btn" onClick={() => stepTo(index + 1)} title={t.lab.next} aria-label={t.lab.next}><Icon name="next" size={17} /></button>
                <button className="icon-btn" onClick={reset} title={t.lab.reset} aria-label={t.lab.reset}><Icon name="reset" size={17} /></button>
                <span className="step-counter mono">{String(index + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>
              </div>
              <div className="speed-picker">
                <span>{t.lab.speed}</span>
                {[0.5, 1, 2].map((s) => (
                  <button key={s} className={speed === s ? 'is-active' : ''} onClick={() => setSpeed(s)}>{s}x</button>
                ))}
              </div>
            </div>

            <div className="timeline" aria-label={t.lab.timeline}>
              {steps.map((s, i) => (
                <button
                  key={s.id}
                  className={`timeline-step ${i === index ? 'is-current' : ''} ${i < index ? 'is-past' : ''}`}
                  onClick={() => stepTo(i)}
                >
                  <span className="tl-num mono">{i + 1}</span>
                  <span className="tl-packet mono">{s.packet}</span>
                </button>
              ))}
            </div>
          </div>

          <PacketInspector steps={steps} currentIndex={index} onSelect={stepTo} t={t} lang={lang} />
        </div>
      </div>
    </section>
  )
}
