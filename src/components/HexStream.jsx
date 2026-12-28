import React, { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { Icon } from './Icons.jsx'

const SEG_ORDER = ['fixed', 'remaining', 'topicLen', 'topic', 'packetId', 'payload']

function encodeVarint(n) {
  const out = []
  let v = n
  do {
    let d = v % 128
    v = Math.floor(v / 128)
    if (v > 0) d |= 128
    out.push(d)
  } while (v > 0)
  return out
}

function buildPacket(qos) {
  const topic = 'sensors/room-01/temperature'
  const payload = '{"temp":23.6}'
  const encoder = new TextEncoder()
  const topicBytes = [...encoder.encode(topic)]
  const payloadBytes = [...encoder.encode(payload)]
  const bytes = []
  const push = (arr, seg) => arr.forEach((b) => bytes.push({ b, seg }))

  push([0x30 | (qos << 1)], 'fixed')
  const remaining = 2 + topicBytes.length + (qos > 0 ? 2 : 0) + payloadBytes.length
  push(encodeVarint(remaining), 'remaining')
  push([topicBytes.length >> 8, topicBytes.length & 0xff], 'topicLen')
  push(topicBytes, 'topic')
  if (qos > 0) push([0x00, 0x64], 'packetId')
  push(payloadBytes, 'payload')

  return { bytes, remaining, topic, payload }
}

export default function HexStream() {
  const { t, lang } = useApp()
  const [qos, setQos] = useState(1)
  const [segIndex, setSegIndex] = useState(-1)
  const packet = useMemo(() => buildPacket(qos), [qos])
  const activeSeg = segIndex >= 0 ? SEG_ORDER[segIndex] : null

  useEffect(() => { setSegIndex(-1) }, [qos])

  useEffect(() => {
    if (segIndex < 0 || segIndex >= SEG_ORDER.length - 1) return
    const timer = setTimeout(() => setSegIndex((i) => i + 1), 1400)
    return () => clearTimeout(timer)
  }, [segIndex])

  const segments = SEG_ORDER.filter((seg) => packet.bytes.some((b) => b.seg === seg)).map((seg) => {
    const idxs = packet.bytes.map((b, i) => (b.seg === seg ? i : -1)).filter((i) => i >= 0)
    const first = idxs[0]
    const last = idxs[idxs.length - 1]
    const meta = {
      fixed: {
        name: 'Fixed Header',
        value: `0x${packet.bytes[0].b.toString(16).toUpperCase().padStart(2, '0')}`,
        meaning: { zh: `高 4 位 0011 = PUBLISH；低 4 位 QoS=${qos}、DUP=0、RETAIN=0。`, en: `High nibble 0011 = PUBLISH; low nibble QoS=${qos}, DUP=0, RETAIN=0.` },
      },
      remaining: {
        name: 'Remaining Length',
        value: `${packet.remaining} (0x${packet.remaining.toString(16).toUpperCase()})`,
        meaning: { zh: '固定头之后还剩多少字节，用 Varint 编码。', en: 'How many bytes follow the fixed header, encoded as a varint.' },
      },
      topicLen: {
        name: 'Topic Length',
        value: `${packet.topic.length} bytes`,
        meaning: { zh: 'UTF-8 主题名的长度前缀，大端 2 字节。', en: 'Big-endian 2-byte length prefix for the UTF-8 topic name.' },
      },
      topic: {
        name: 'Topic Name',
        value: packet.topic,
        meaning: { zh: '可变头中的主题名，按 UTF-8 编码，逐字节对应字符。', en: 'The topic name in the variable header, UTF-8 encoded byte by byte.' },
      },
      packetId: {
        name: 'Packet Identifier',
        value: '0x0064 = 100',
        meaning: { zh: 'QoS > 0 时必须携带，用于与 PUBACK 等确认报文配对。', en: 'Required when QoS > 0 to correlate acknowledgements such as PUBACK.' },
      },
      payload: {
        name: 'Payload',
        value: packet.payload,
        meaning: { zh: '应用数据，原始字节；这里是一段 JSON 文本。', en: 'Application data as raw bytes — here a JSON text.' },
      },
    }[seg]
    return { seg, ...meta, range: `${first}–${last}`, count: idxs.length, start: first, end: last }
  })

  const total = packet.bytes.length

  return (
    <section className="section">
      <div className="section-head">
        <div className="eyebrow">{t.hex.tag}</div>
        <h2>{t.hex.title}</h2>
        <p>{t.hex.subtitle}</p>
      </div>

      <div className="panel hex-panel">
        <div className="journey-toolbar">
          <div className="journey-controls">
            <button className="btn btn-primary btn-sm" onClick={() => setSegIndex(0)}>
              <Icon name="play" size={14} />{t.hex.play}
            </button>
            <button className="icon-btn" onClick={() => setSegIndex(-1)} title={t.hex.reset} aria-label={t.hex.reset}>
              <Icon name="reset" size={16} />
            </button>
          </div>
          <div className="segmented">
            {[0, 1].map((q) => (
              <button key={q} className={qos === q ? 'is-active' : ''} onClick={() => setQos(q)}>QoS {q}</button>
            ))}
          </div>
          <span className="mono-dim">{total} bytes total · remaining {packet.remaining}</span>
        </div>

        <div className="hex-grid">
          {packet.bytes.map((b, i) => (
            <button
              key={i}
              className={`hex-byte seg-${b.seg} ${activeSeg && activeSeg !== b.seg ? 'is-dim' : ''} ${activeSeg === b.seg ? 'is-active' : ''}`}
              onClick={() => setSegIndex(SEG_ORDER.indexOf(b.seg))}
              title={`offset ${i} · ${b.seg}`}
            >
              {b.b.toString(16).toUpperCase().padStart(2, '0')}
            </button>
          ))}
        </div>

        <div className="hex-table">
          <div className="hex-row hex-row--head">
            <span>{t.hex.segment}</span><span>{t.hex.offset}</span><span>{t.hex.bytes}</span><span>{t.hex.value}</span><span>{t.hex.meaning}</span>
          </div>
          {segments.map((s) => (
            <button
              key={s.seg}
              className={`hex-row seg-${s.seg} ${activeSeg === s.seg ? 'is-active' : ''}`}
              onClick={() => setSegIndex(SEG_ORDER.indexOf(s.seg))}
            >
              <span className="hex-seg-name">{s.name}</span>
              <span className="mono">{s.range}</span>
              <span className="mono">{s.count}</span>
              <span className="mono hex-value">{s.value}</span>
              <span className="hex-meaning">{s.meaning[lang]}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
