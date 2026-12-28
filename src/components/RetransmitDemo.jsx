import React, { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { Icon } from './Icons.jsx'

const PATH_RIGHT = 'M196 150 Q440 62 684 150'
const PATH_LEFT = 'M684 172 Q440 258 196 172'

export default function RetransmitDemo() {
  const { t, lang } = useApp()
  const [loss, setLoss] = useState(true)
  const [seqIndex, setSeqIndex] = useState(-1)
  const sequence = loss ? [0, 1, 2, 3, 4] : [0, 1, 2, 4]
  const stage = seqIndex >= 0 ? sequence[seqIndex] : -1
  const playing = seqIndex >= 0 && seqIndex < sequence.length - 1

  useEffect(() => {
    if (seqIndex < 0) return
    if (seqIndex >= sequence.length - 1) return
    const timer = setTimeout(() => setSeqIndex((i) => i + 1), 1700)
    return () => clearTimeout(timer)
  }, [seqIndex, sequence.length])

  const play = () => setSeqIndex(0)
  const reset = () => setSeqIndex(-1)

  const stageText = {
    '-1': { zh: '点击「播放演示」观察 QoS 1 的完整重传过程。', en: 'Press Play to watch the full QoS 1 retransmission cycle.' },
    0: { zh: '发布者发送 PUBLISH（QoS 1，Packet ID=100），并启动重传计时器。', en: 'Publisher sends PUBLISH (QoS 1, Packet ID=100) and starts its retry timer.' },
    1: { zh: 'Broker 已收到并投递消息，发布者正在等待 PUBACK。', en: 'The broker has received and forwarded the message; the publisher waits for PUBACK.' },
    2: loss
      ? { zh: 'PUBACK 在回程中丢失！发布者对此毫不知情，计时器即将超时。', en: 'The PUBACK is lost on the way back! The publisher has no idea and its timer is about to expire.' }
      : { zh: 'PUBACK 正常到达，没有重传发生。', en: 'PUBACK arrives normally — no retransmission needed.' },
    3: { zh: '超时触发重传：同一 Packet ID=100，DUP 标志置 1。', en: 'Timeout triggers a retransmission: same Packet ID=100, DUP flag set to 1.' },
    4: { zh: '第二次 PUBACK 成功返回，发布者删除本地副本，流程结束。', en: 'The second PUBACK arrives; the publisher discards its copy and the exchange completes.' },
  }

  return (
    <section className="section">
      <div className="section-head">
        <div className="eyebrow">{t.retransmit.tag}</div>
        <h2>{t.retransmit.title}</h2>
        <p>{t.retransmit.subtitle}</p>
      </div>

      <div className="panel retransmit-panel">
        <div className="journey-toolbar">
          <div className="journey-controls">
            <button className="btn btn-primary btn-sm" onClick={play}>
              <Icon name="play" size={14} />{t.retransmit.play}
            </button>
            <button className="icon-btn" onClick={reset} title={t.retransmit.reset} aria-label={t.retransmit.reset}>
              <Icon name="reset" size={16} />
            </button>
          </div>
          <label className="mini-switch">
            <input type="checkbox" checked={loss} onChange={(e) => { setLoss(e.target.checked); setSeqIndex(-1) }} />
            <span className="switch-track"><span className="switch-thumb" /></span>
            <span>{t.retransmit.lossSwitch}</span>
          </label>
        </div>

        <svg viewBox="0 0 880 280" className="retransmit-svg" key={`${stage}-${loss}`}>
          <defs>
            <filter id="jGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <path d={PATH_RIGHT} className="journey-lane is-active" />
          <path d={PATH_LEFT} className="journey-lane is-active" />

          <g>
            <circle cx="140" cy="150" r="42" className="journey-disc" />
            <text x="140" y="146" textAnchor="middle" className="journey-name">Publisher</text>
            <text x="140" y="164" textAnchor="middle" className="journey-sub mono">QoS 1 · ID 100</text>
          </g>
          <g>
            <circle cx="740" cy="150" r="42" className="journey-disc journey-disc--broker" />
            <text x="740" y="146" textAnchor="middle" className="journey-name">Broker</text>
            <text x="740" y="164" textAnchor="middle" className="journey-sub mono">routes &amp; acks</text>
          </g>

          {(stage === 1 || stage === 2) && (
            <g className="retry-timer">
              <circle cx="140" cy="150" r="54" className="timer-track" />
              <circle cx="140" cy="150" r="54" className="timer-ring" />
              <text x="140" y="228" textAnchor="middle" className="journey-sub mono">retry timer…</text>
            </g>
          )}

          {stage === 0 && (
            <g>
              <circle r="8" className="tone-blue" filter="url(#jGlow)"><animateMotion dur="1.4s" path={PATH_RIGHT} fill="freeze" /></circle>
              <text className="journey-packet-label mono label-blue" y="-22">PUBLISH qos=1 id=100<animateMotion dur="1.4s" path={PATH_RIGHT} fill="freeze" /></text>
            </g>
          )}

          {stage === 2 && !loss && (
            <g>
              <circle r="8" className="tone-cyan" filter="url(#jGlow)"><animateMotion dur="1.4s" path={PATH_LEFT} fill="freeze" /></circle>
              <text className="journey-packet-label mono label-cyan" y="34">PUBACK id=100<animateMotion dur="1.4s" path={PATH_LEFT} fill="freeze" /></text>
            </g>
          )}

          {stage === 2 && loss && (
            <g className="lost-ack">
              <circle r="8" className="tone-red"><animateMotion dur="1.1s" path="M684 172 Q520 240 420 214" fill="freeze" /></circle>
              <text className="journey-packet-label mono label-red" y="34">PUBACK id=100<animateMotion dur="1.1s" path="M684 172 Q520 240 420 214" fill="freeze" /></text>
              <g className="lost-cross">
                <path d="M400 190l22 22M422 190l-22 22" />
                <text x="411" y="248" textAnchor="middle" className="mono">ACK LOST</text>
              </g>
            </g>
          )}

          {stage === 3 && (
            <g>
              <circle r="8" className="tone-blue" filter="url(#jGlow)"><animateMotion dur="1.4s" path={PATH_RIGHT} fill="freeze" /></circle>
              <text className="journey-packet-label mono label-blue" y="-22">PUBLISH qos=1 id=100 DUP=1<animateMotion dur="1.4s" path={PATH_RIGHT} fill="freeze" /></text>
            </g>
          )}

          {stage === 4 && (
            <g>
              <circle r="8" className="tone-green" filter="url(#jGlow)"><animateMotion dur="1.4s" path={PATH_LEFT} fill="freeze" /></circle>
              <text className="journey-packet-label mono label-green" y="34">PUBACK id=100 OK<animateMotion dur="1.4s" path={PATH_LEFT} fill="freeze" /></text>
            </g>
          )}
        </svg>

        <div className="stage-track">
          {sequence.map((s, i) => (
            <div key={s} className={`stage-chip ${i === seqIndex ? 'is-current' : ''} ${i < seqIndex ? 'is-past' : ''}`}>
              <span className="mono">{i + 1}</span>{t.retransmit.stages[s]}
            </div>
          ))}
        </div>

        <p className="retransmit-caption">{stageText[String(stage)][lang]}</p>

        <div className="retransmit-note">
          <strong>{t.retransmit.noteTitle}</strong>
          <p>{t.retransmit.note}</p>
        </div>
      </div>
    </section>
  )
}
