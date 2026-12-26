import React, { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { FIXED_HEADER_FLAGS, FLAG_BITS, PACKET_TYPES } from '../data/packets.js'

function encodeVarint(n) {
  let value = Math.max(0, Math.min(268435455, Math.floor(n)))
  const out = []
  do {
    let digit = value % 128
    value = Math.floor(value / 128)
    if (value > 0) digit |= 128
    out.push(digit)
  } while (value > 0)
  return out
}

export default function PacketAnatomy() {
  const { t, lang } = useApp()
  const [selectedCode, setSelectedCode] = useState(3) // PUBLISH
  const [selectedBit, setSelectedBit] = useState(7)
  const [dup, setDup] = useState(0)
  const [qos, setQos] = useState(1)
  const [retain, setRetain] = useState(0)
  const [length, setLength] = useState(128)

  const selected = PACKET_TYPES.find((p) => p.code === selectedCode)
  const typeBits = selectedCode.toString(2).padStart(4, '0').split('')
  const publish = selectedCode === 3
  const flags = publish
    ? `${dup}${qos.toString(2).padStart(2, '0')}${retain}`.split('')
    : FIXED_HEADER_FLAGS[selected.name].split('')
  const bits = [...typeBits, ...flags]
  const varint = useMemo(() => encodeVarint(length), [length])

  const bitExplain = (i) => {
    if (i >= 4) {
      if (!publish) {
        const map = {
          PUBLISH: 'DUP / QoS / RETAIN',
          PUBREL: '0010 — QoS 2 释放标志必须为 0010',
          SUBSCRIBE: '0010 — SUBSCRIBE 标志必须为 0010',
          UNSUBSCRIBE: '0010 — UNSUBSCRIBE 标志必须为 0010',
        }
        return {
          zh: `${selected.name} 该报文的标志位固定为 ${flags.join('')}。${map[selected.name] === '0010 — QoS 2 释放标志必须为 0010' ? '这是 MQTT 用于区分该控制报文的法定标志。' : map[selected.name] === '0010 — SUBSCRIBE 标志必须为 0010' ? '这是 MQTT 用于区分 SUBSCRIBE 的法定标志。' : map[selected.name] === '0010 — UNSUBSCRIBE 标志必须为 0010' ? '这是 MQTT 用于区分 UNSUBSCRIBE 的法定标志。' : '非 PUBLISH 报文不携带 DUP/QoS/RETAIN。'}`,
          en: `Flags for ${selected.name} are fixed to ${flags.join('')}. Only PUBLISH uses DUP / QoS / RETAIN.`,
        }
      }
      const f = FLAG_BITS[i - 4]
      return { zh: f.zh, en: f.en }
    }
    return {
      zh: `位 ${i} 属于报文类型高 4 位。当前值 ${bits[i]}，共同组成二进制 ${typeBits.join('')} = ${selectedCode}，代表 ${selected.name}（${selected.zh}）。`,
      en: `Bit ${i} is part of the 4-bit packet type. Together ${typeBits.join('')} = ${selectedCode}, meaning ${selected.name}.`,
    }
  }

  return (
    <section id="anatomy" className="section">
      <div className="section-head">
        <div className="eyebrow">{t.anatomy.tag}</div>
        <h2>{t.anatomy.title}</h2>
        <p>{t.anatomy.subtitle}</p>
      </div>

      <div className="anatomy-shell">
        <div className="panel anatomy-selector">
          <div className="panel-head"><span className="panel-title">{t.anatomy.select}</span></div>
          <div className="packet-chips">
            {PACKET_TYPES.map((p) => (
              <button
                key={p.code}
                className={`packet-chip mono ${selectedCode === p.code ? 'is-active' : ''}`}
                onClick={() => { setSelectedCode(p.code); setSelectedBit(7) }}
              >
                <span>{String(p.code).padStart(2, '0')}</span> {p.name}
              </button>
            ))}
          </div>
          <div className="selected-info">
            <span className="packet-badge tone-blue mono">0x{selectedCode.toString(16).toUpperCase().padStart(2, '0')}</span>
            <div>
              <strong>{selected.name} · {selected.zh}</strong>
              <p>{selected.desc[lang]}</p>
            </div>
          </div>
          {publish && (
            <div className="publish-flags">
              <label><input type="checkbox" checked={!!dup} onChange={(e) => setDup(e.target.checked ? 1 : 0)} /> DUP</label>
              <label>
                QoS
                <select value={qos} onChange={(e) => setQos(Number(e.target.value))}>
                  <option value={0}>0</option><option value={1}>1</option><option value={2}>2</option>
                </select>
              </label>
              <label><input type="checkbox" checked={!!retain} onChange={(e) => setRetain(e.target.checked ? 1 : 0)} /> RETAIN</label>
            </div>
          )}
        </div>

        <div className="panel anatomy-visual">
          <div className="bit-section">
            <div className="bit-header">
              <span>{t.anatomy.byte1}</span>
              <span className="mono-dim">{t.anatomy.bitInfo}</span>
            </div>
            <div className="bit-groups">
              <span className="bit-group-label">{t.anatomy.typeBits}</span>
              <span className="bit-group-label">{t.anatomy.flagBits}</span>
            </div>
            <div className="bit-grid">
              {bits.map((b, i) => (
                <button
                  key={i}
                  className={`bit-cell ${i >= 4 ? 'is-flag' : 'is-type'} ${selectedBit === i ? 'is-selected' : ''}`}
                  onClick={() => setSelectedBit(i)}
                >
                  <small>b{i}</small>
                  <strong className="mono">{b}</strong>
                </button>
              ))}
            </div>
            <div className="bit-explain">{bitExplain(selectedBit)[lang]}</div>
          </div>

          <div className="varint-section">
            <div className="bit-header">
              <span>{t.anatomy.remaining}</span>
              <span className="mono-dim">Varint · 1–4 bytes</span>
            </div>
            <div className="varint-control">
              <label htmlFor="rem-len">Remaining Length</label>
              <input id="rem-len" type="range" min="0" max="300000" step="1" value={length} onChange={(e) => setLength(Number(e.target.value))} />
              <span className="mono">{length} B</span>
            </div>
            <div className="varint-bytes">
              {varint.map((v, i) => (
                <div key={i} className="varint-byte mono">
                  <small>{t.anatomy.byte} {i + 2}</small>
                  <strong>{v.toString(2).padStart(8, '0')}</strong>
                  <span>0x{v.toString(16).toUpperCase().padStart(2, '0')}</span>
                  <em>{v & 128 ? 'continuation = 1' : 'last byte = 0'}</em>
                </div>
              ))}
            </div>
            <p className="varint-desc">{t.anatomy.remainingDesc}</p>
          </div>
        </div>
      </div>

      <div className="anatomy-layers">
        <div className="panel layer-card"><span className="layer-num mono">01</span><h3>{t.anatomy.byte1}</h3><p>{t.anatomy.fixedDesc}</p></div>
        <div className="panel layer-card"><span className="layer-num mono">02</span><h3>{t.anatomy.varHeader}</h3><p>{t.anatomy.varHeaderDesc}</p></div>
        <div className="panel layer-card"><span className="layer-num mono">03</span><h3>{t.anatomy.body}</h3><p>{t.anatomy.bodyDesc}</p></div>
      </div>
    </section>
  )
}
