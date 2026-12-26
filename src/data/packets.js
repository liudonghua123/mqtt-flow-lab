// Pure protocol simulation helpers: packet flow, topic matching, packet type metadata.

export const PACKET_TYPES = [
  { code: 1, name: 'CONNECT', zh: '连接请求', desc: { zh: '客户端发起连接，声明 Client ID、Clean Start、Keepalive 与遗嘱。', en: 'Client initiates a connection with Client ID, Clean Start, Keepalive and Will.' } },
  { code: 2, name: 'CONNACK', zh: '连接确认', desc: { zh: 'Broker 返回连接返回码与会话存在标志。', en: 'Broker replies with a reason code and Session Present flag.' } },
  { code: 3, name: 'PUBLISH', zh: '发布消息', desc: { zh: '承载主题与应用载荷，固定头含 QoS、DUP、RETAIN 标志。', en: 'Carries topic and application payload; header holds QoS, DUP and RETAIN flags.' } },
  { code: 4, name: 'PUBACK', zh: '发布确认 (QoS 1)', desc: { zh: '确认收到 QoS 1 的 PUBLISH。', en: 'Acknowledges a QoS 1 PUBLISH.' } },
  { code: 5, name: 'PUBREC', zh: '收到已发布 (QoS 2)', desc: { zh: 'QoS 2 第一步确认：接收方已收到消息。', en: 'QoS 2 step 1: receiver has received the PUBLISH.' } },
  { code: 6, name: 'PUBREL', zh: '释放已发布 (QoS 2)', desc: { zh: 'QoS 2 第二步：发送方释放消息并声明不再重发。', en: 'QoS 2 step 2: sender releases the message and stops retrying.' } },
  { code: 7, name: 'PUBCOMP', zh: '发布完成 (QoS 2)', desc: { zh: 'QoS 2 第三步：接收方确认完成，流程结束。', en: 'QoS 2 step 3: receiver confirms completion.' } },
  { code: 8, name: 'SUBSCRIBE', zh: '订阅请求', desc: { zh: '客户端列出一个或多个 Topic Filter 及请求的 QoS。', en: 'Client lists one or more topic filters with requested QoS.' } },
  { code: 9, name: 'SUBACK', zh: '订阅确认', desc: { zh: 'Broker 为每个过滤器返回授予的 QoS（可能被降级）。', en: 'Broker returns granted QoS for each filter (may be downgraded).' } },
  { code: 10, name: 'UNSUBSCRIBE', zh: '取消订阅', desc: { zh: '客户端取消已有订阅。', en: 'Client removes an existing subscription.' } },
  { code: 11, name: 'UNSUBACK', zh: '取消订阅确认', desc: { zh: 'Broker 确认取消订阅完成。', en: 'Broker confirms unsubscription.' } },
  { code: 12, name: 'PINGREQ', zh: '心跳请求', desc: { zh: '客户端在 Keepalive 超时前发送，证实连接仍存活。', en: 'Sent by the client before Keepalive expires to prove liveness.' } },
  { code: 13, name: 'PINGRESP', zh: '心跳响应', desc: { zh: 'Broker 回应 PINGREQ。', en: 'Broker responds to PINGREQ.' } },
  { code: 14, name: 'DISCONNECT', zh: '断开连接', desc: { zh: '客户端优雅关闭连接（异常掉线时不会发送）。', en: 'Graceful connection close (not sent on abnormal disconnect).' } },
]

export const FLAG_BITS = [
  { bit: 3, label: 'DUP', zh: '重发标志：QoS > 0 重传时置 1', en: 'Duplicate: set to 1 when a QoS > 0 packet is retransmitted' },
  { bit: 2, label: 'QoS1', zh: 'QoS 最高位（与位 1 组合表示 0/1/2）', en: 'QoS high bit (combined with bit 1 for 0/1/2)' },
  { bit: 1, label: 'QoS0', zh: 'QoS 最低位；QoS 3 为非法值', en: 'QoS low bit; QoS 3 is invalid' },
  { bit: 0, label: 'RETAIN', zh: '保留标志：Broker 需保存此消息', en: 'Retain: broker should store this message' },
]

export const FIXED_HEADER_FLAGS = {
  CONNECT: '0000', CONNACK: '0000', PUBLISH: 'DUP|QoS|RETAIN', PUBACK: '0000',
  PUBREC: '0000', PUBREL: '0010', PUBCOMP: '0000', SUBSCRIBE: '0010',
  SUBACK: '0000', UNSUBSCRIBE: '0010', UNSUBACK: '0000',
  PINGREQ: '0000', PINGRESP: '0000', DISCONNECT: '0000',
}

const zh = (s) => ({ zh: s.zh, en: s.en })

function makeStep(config) {
  return {
    ...config,
    fields: config.fields || [],
  }
}

function publishAckChain(from, to, packetId, qos, prefix, tag = null) {
  const steps = []
  if (qos === 1) {
    steps.push(makeStep({
      id: `${prefix}-puback`, from: to, to: from, packet: 'PUBACK', packetId, qos: 1, tag,
      phase: 'ack',
      title: zh({ zh: 'QoS 1 确认', en: 'QoS 1 acknowledgement' }),
      detail: zh({ zh: '接收方回送 PUBACK（Packet ID 一致），发送方据此删除本地副本；若超时未收到则重发并置 DUP=1。', en: 'Receiver sends PUBACK with the same Packet ID so the sender can drop its copy; on timeout the sender retries with DUP=1.' }),
      fields: [
        { k: 'Packet Identifier', v: String(packetId) },
        { k: 'Reason Code (v5)', v: '0x00 Success' },
      ],
    }))
  } else if (qos === 2) {
    steps.push(makeStep({
      id: `${prefix}-pubrec`, from: to, to: from, packet: 'PUBREC', packetId, qos: 2, tag,
      phase: 'ack',
      title: zh({ zh: 'QoS 2 · 第一阶段 PUBREC', en: 'QoS 2 · Phase 1 PUBREC' }),
      detail: zh({ zh: '接收方持久化 Packet ID 后回复 PUBREC，表示已收到但不重复交付给应用。', en: 'Receiver persists the Packet ID and replies with PUBREC — received, not yet delivered to the application.' }),
      fields: [{ k: 'Packet Identifier', v: String(packetId) }, { k: 'Reason Code', v: '0x00' }],
    }))
    steps.push(makeStep({
      id: `${prefix}-pubrel`, from, to, packet: 'PUBREL', packetId, qos: 2, tag,
      phase: 'ack',
      title: zh({ zh: 'QoS 2 · 第二阶段 PUBREL', en: 'QoS 2 · Phase 2 PUBREL' }),
      detail: zh({ zh: '发送方收到 PUBREC 后发送 PUBREL（固定头 Flags=0010），释放重传队列并等待最终确认。', en: 'After PUBREC the sender transmits PUBREL (header flags 0010), releasing its retry queue.' }),
      fields: [{ k: 'Packet Identifier', v: String(packetId) }, { k: 'Fixed Header Flags', v: '0010' }],
    }))
    steps.push(makeStep({
      id: `${prefix}-pubcomp`, from: to, to: from, packet: 'PUBCOMP', packetId, qos: 2, tag,
      phase: 'ack',
      title: zh({ zh: 'QoS 2 · 第三阶段 PUBCOMP', en: 'QoS 2 · Phase 3 PUBCOMP' }),
      detail: zh({ zh: '接收方交付消息并丢弃记录，回送 PUBCOMP。四步握手完成，保证恰好一次交付。', en: 'Receiver delivers the message, drops its record and replies PUBCOMP — exactly-once delivery completed.' }),
      fields: [{ k: 'Packet Identifier', v: String(packetId) }, { k: 'Reason Code', v: '0x00' }],
    }))
  }
  return steps
}

export function buildFlow(cfg) {
  const qos = Number(cfg.qos)
  const topic = cfg.topic || 'sensors/room-01/temperature'
  const payload = cfg.payload || '{"temp":23.6}'
  const filter = cfg.subFilter || 'sensors/#'
  const retain = !!cfg.retain
  const will = !!cfg.will
  const keepalive = !!cfg.keepalive
  const drop = !!cfg.drop
  const steps = []
  const willTopic = 'device/pub-01/status'

  steps.push(makeStep({
    id: 'connect-pub', from: 'pub', to: 'broker', packet: 'CONNECT', phase: 'connect',
    title: zh({ zh: '发布者建立连接', en: 'Publisher opens a connection' }),
    detail: zh({
      zh: '客户端通过 TCP/IP（可选 TLS）连接 Broker，在 CONNECT 报文中声明协议版本、Client ID、Clean Start、Keepalive；勾选遗嘱后还会附带 Will Topic 与 Will Payload。',
      en: 'The client opens a TCP/IP (optionally TLS) connection and declares protocol level, Client ID, Clean Start and Keepalive. With Will enabled it also supplies Will Topic and Will Payload.',
    }),
    fields: [
      { k: 'Client Identifier', v: 'pub-01' },
      { k: 'Protocol Level', v: '5 (MQTT 5.0)' },
      { k: 'Clean Start', v: 'true' },
      { k: 'Keep Alive', v: keepalive ? '15 s' : '60 s' },
      ...(will ? [{ k: 'Will Topic / Payload', v: `${willTopic} → "offline"` }] : []),
    ],
  }))

  steps.push(makeStep({
    id: 'connack-pub', from: 'broker', to: 'pub', packet: 'CONNACK', phase: 'connect',
    title: zh({ zh: 'Broker 接受连接', en: 'Broker accepts the connection' }),
    detail: zh({ zh: 'Broker 验证凭证并返回 CONNACK。Reason Code 0x00 表示连接成功；Session Present 指示是否恢复了此前的持久会话。', en: 'The broker authenticates the client and replies with CONNACK. Reason Code 0x00 means accepted; Session Present indicates session resumption.' }),
    fields: [{ k: 'Reason Code', v: '0x00 Success' }, { k: 'Session Present', v: 'false' }],
  }))

  steps.push(makeStep({
    id: 'connect-sub', from: 'sub', to: 'broker', packet: 'CONNECT', phase: 'connect',
    title: zh({ zh: '订阅者建立连接', en: 'Subscriber opens a connection' }),
    detail: zh({ zh: '订阅者以独立 Client ID 接入同一个 Broker。发布者与订阅者彼此不知道对方存在，这就是发布/订阅模型的解耦。', en: 'The subscriber connects with its own Client ID. Neither client knows about the other — that decoupling is the essence of pub/sub.' }),
    fields: [{ k: 'Client Identifier', v: 'sub-01' }, { k: 'Clean Start', v: 'true' }, { k: 'Keep Alive', v: '60 s' }],
  }))

  steps.push(makeStep({
    id: 'connack-sub', from: 'broker', to: 'sub', packet: 'CONNACK', phase: 'connect',
    title: zh({ zh: 'Broker 接受订阅者', en: 'Broker accepts the subscriber' }),
    detail: zh({ zh: '订阅者连接就绪，可以开始声明自己感兴趣的主题过滤器。', en: 'The subscriber is ready to declare the topic filters it cares about.' }),
    fields: [{ k: 'Reason Code', v: '0x00 Success' }, { k: 'Session Present', v: 'false' }],
  }))

  steps.push(makeStep({
    id: 'subscribe', from: 'sub', to: 'broker', packet: 'SUBSCRIBE', packetId: 10, qos, phase: 'subscribe',
    title: zh({ zh: '订阅主题过滤器', en: 'Subscribe to a topic filter' }),
    detail: zh({
      zh: '订阅者发送 SUBSCRIBE，声明过滤器与期望 QoS。Broker 会把此订阅写入会话状态，用于后续路由匹配。',
      en: 'The subscriber sends SUBSCRIBE with a filter and requested QoS. The broker stores the subscription in session state for routing.',
    }),
    fields: [
      { k: 'Packet Identifier', v: '10' },
      { k: 'Topic Filter', v: filter },
      { k: 'Requested QoS', v: String(qos) },
      { k: 'Fixed Header Flags', v: '0010' },
    ],
  }))

  steps.push(makeStep({
    id: 'suback', from: 'broker', to: 'sub', packet: 'SUBACK', packetId: 10, qos, phase: 'subscribe',
    title: zh({ zh: 'Broker 授予订阅 QoS', en: 'Broker grants the subscription QoS' }),
    detail: zh({ zh: 'SUBACK 返回每个过滤器的授予 QoS，它是「请求 QoS」与「Broker 最大 QoS」的较小值。此后该订阅正式生效。', en: 'SUBACK returns the granted QoS — the minimum of requested QoS and the broker maximum. The subscription is now active.' }),
    fields: [{ k: 'Packet Identifier', v: '10' }, { k: 'Granted QoS', v: String(qos) }, { k: 'Reason Code', v: '0x00 / Granted QoS' }],
  }))

  if (retain) {
    steps.push(makeStep({
      id: 'retained-replay', from: 'broker', to: 'sub', packet: 'PUBLISH', packetId: qos > 0 ? 101 : null, qos, retain: true, tag: 'retained', phase: 'subscribe',
      title: zh({ zh: '立即投递保留消息', en: 'Immediate retained message delivery' }),
      detail: zh({
        zh: '该主题此前存有一条 Retain 消息，Broker 在订阅成功后立即回放给新订阅者，并置 RETAIN=1。这样离线设备不会错过最新状态。',
        en: 'A retained message already exists for this topic. Right after SUBACK the broker replays it with RETAIN=1 so late joiners see the latest state.',
      }),
      fields: [{ k: 'Topic Name', v: topic }, { k: 'RETAIN', v: '1' }, { k: 'Payload', v: '{"temp":22.1} (cached)' }],
    }))
    steps.push(...publishAckChain('broker', 'sub', 101, qos, 'retained', 'retained'))
  }

  steps.push(makeStep({
    id: 'publish-up', from: 'pub', to: 'broker', packet: 'PUBLISH', packetId: qos > 0 ? 100 : null, qos, retain, phase: 'publish',
    title: zh({ zh: '发布消息到 Broker', en: 'Publish a message to the broker' }),
    detail: zh({
      zh: `发布者把 Topic「${topic}」与载荷发送到 Broker。QoS ${qos} 决定确认链：${qos === 0 ? '无需确认，发完即忘' : qos === 1 ? '等待 PUBACK 确认' : '执行 PUBREC / PUBREL / PUBCOMP 四步握手'}。` + (retain ? ' RETAIN=1 让 Broker 同时缓存这条消息。' : ''),
      en: `Publisher sends topic "${topic}" and payload to the broker. QoS ${qos} selects the ack chain: ${qos === 0 ? 'no acknowledgement' : qos === 1 ? 'wait for PUBACK' : 'four-step PUBREC / PUBREL / PUBCOMP handshake'}.` + (retain ? ' RETAIN=1 also makes the broker cache this message.' : ''),
    }),
    fields: [
      { k: 'Topic Name', v: topic },
      { k: 'QoS', v: String(qos) },
      { k: 'DUP / RETAIN', v: `0 / ${retain ? 1 : 0}` },
      ...(qos > 0 ? [{ k: 'Packet Identifier', v: '100' }] : []),
      { k: 'Payload', v: payload },
    ],
  }))

  steps.push(...publishAckChain('pub', 'broker', 100, qos, 'pub-leg'))

  steps.push(makeStep({
    id: 'publish-down', from: 'broker', to: 'sub', packet: 'PUBLISH', packetId: qos > 0 ? 200 : null, qos, retain: false, phase: 'publish',
    title: zh({ zh: 'Broker 匹配并路由消息', en: 'Broker matches and routes the message' }),
    detail: zh({
      zh: `Broker 用发布 Topic 逐条比对会话中的订阅过滤器（当前「${filter}」）。匹配成功则复制消息投递给订阅者；转发给在线订阅者时 RETAIN 位必须置 0。`,
      en: `The broker matches the publish topic against active filters (currently "${filter}"). On a match it forwards a copy; the RETAIN bit must be 0 when delivering to an existing subscriber.`,
    }),
    fields: [
      { k: 'Topic Name', v: topic },
      { k: 'Matched Filter', v: filter },
      { k: 'QoS', v: String(qos) },
      { k: 'RETAIN', v: '0' },
      { k: 'Payload', v: payload },
    ],
  }))

  steps.push(...publishAckChain('sub', 'broker', 200, qos, 'sub-leg'))

  if (keepalive) {
    steps.push(makeStep({
      id: 'pingreq', from: 'pub', to: 'broker', packet: 'PINGREQ', phase: 'keepalive',
      title: zh({ zh: '心跳请求 PINGREQ', en: 'Keepalive PINGREQ' }),
      detail: zh({ zh: '连接空闲接近 Keepalive 时限时，客户端发送仅 2 字节的 PINGREQ，证明自己仍在线。', en: 'When idle approaches the Keepalive interval, the client sends a 2-byte PINGREQ to prove it is alive.' }),
      fields: [{ k: 'Remaining Length', v: '0' }, { k: 'Total Size', v: '2 bytes' }],
    }))
    steps.push(makeStep({
      id: 'pingresp', from: 'broker', to: 'pub', packet: 'PINGRESP', phase: 'keepalive',
      title: zh({ zh: '心跳响应 PINGRESP', en: 'Keepalive PINGRESP' }),
      detail: zh({ zh: 'Broker 立即回复 PINGRESP。若超过 1.5 倍 Keepalive 未收到任何报文，Broker 将判定连接超时并断开。', en: 'Broker replies immediately. If no packet arrives within 1.5 × Keepalive, the broker considers the connection dead.' }),
      fields: [{ k: 'Remaining Length', v: '0' }, { k: 'Total Size', v: '2 bytes' }],
    }))
  }

  if (drop) {
    steps.push(makeStep({
      id: 'abnormal-drop', from: 'pub', to: 'broker', packet: 'DROP', phase: 'disconnect',
      title: zh({ zh: '发布者异常断线', en: 'Publisher drops abnormally' }),
      detail: zh({ zh: '网络突然中断，客户端来不及发送 DISCONNECT 报文。Broker 通过 Keepalive 超时或 TCP FIN/RST 检测到连接失效。', en: 'The network drops before the client can send DISCONNECT. The broker detects the failure via Keepalive timeout or TCP FIN/RST.' }),
      fields: [{ k: 'DISCONNECT sent', v: 'false' }, { k: 'Detection', v: 'Keepalive timeout / TCP RST' }],
    }))
    if (will) {
      steps.push(makeStep({
        id: 'will-publish', from: 'broker', to: 'sub', packet: 'PUBLISH', packetId: 201, qos: 1, will: true, tag: 'will', phase: 'disconnect',
        title: zh({ zh: 'Broker 代发遗嘱消息', en: 'Broker publishes the Will message' }),
        detail: zh({
          zh: '因为建立连接时登记了 Will，Broker 立即向订阅者发布遗嘱主题「device/pub-01/status = offline」，让其他设备第一时间感知掉线。',
          en: 'Because a Will was registered at CONNECT, the broker publishes "device/pub-01/status = offline" to subscribers so peers learn about the failure immediately.',
        }),
        fields: [{ k: 'Will Topic', v: willTopic }, { k: 'Will Payload', v: '"offline"' }, { k: 'Will QoS', v: '1' }],
      }))
      steps.push(makeStep({
        id: 'will-ack', from: 'sub', to: 'broker', packet: 'PUBACK', packetId: 201, qos: 1, tag: 'will', phase: 'disconnect',
        title: zh({ zh: '订阅者确认遗嘱', en: 'Subscriber acknowledges the Will' }),
        detail: zh({ zh: '遗嘱消息按 Will QoS 完成确认流程，状态变更可靠送达。', en: 'The Will message completes its QoS 1 acknowledgement, reliably delivering the presence update.' }),
        fields: [{ k: 'Packet Identifier', v: '201' }],
      }))
    } else {
      steps.push(makeStep({
        id: 'no-will', from: 'broker', to: 'sub', packet: 'NOTICE', phase: 'disconnect',
        title: zh({ zh: '无遗嘱，仅清理会话', en: 'No Will — session cleanup only' }),
        detail: zh({ zh: '未设置 Will 时 Broker 只清理会话状态（Clean Start 下直接丢弃），订阅者不会收到掉线通知。打开「遗嘱消息」可对比效果。', en: 'Without a Will the broker simply cleans session state; subscribers receive no offline notice. Enable Will to compare.' }),
        fields: [{ k: 'Will Flag', v: '0' }],
      }))
    }
  }

  return steps
}

// MQTT topic filter matching rules (3.1.1 / 5.0)
export function matchTopic(filter, topic) {
  if (!filter || !topic) return { matched: false, reason: { zh: '请输入过滤器与主题', en: 'Enter both filter and topic' }, segments: [] }
  if (topic.includes('+') || topic.includes('#')) {
    return { matched: false, reason: { zh: '发布主题名不能包含 + 或 # 通配符', en: 'Publish topic names must not contain + or #' }, segments: [] }
  }
  const fParts = filter.split('/')
  const tParts = topic.split('/')
  const badHash = fParts.some((p, i) => p.includes('#') && (p !== '#' || i !== fParts.length - 1))
  const badPlus = fParts.some((p) => p.includes('+') && p !== '+')
  if (badHash || badPlus) {
    return { matched: false, reason: { zh: '通配符语法非法：+ 必须独占一层，# 必须独占最末层', en: 'Invalid wildcard syntax: + must occupy a whole level, # must be the final whole level' }, segments: [] }
  }
  if (topic.startsWith('$SYS/') && (filter.startsWith('#') || filter.startsWith('+'))) {
    return { matched: false, reason: { zh: '$SYS/ 系统主题不匹配以 # 或 + 开头的过滤器', en: '$SYS/ topics never match filters starting with # or +' }, segments: [] }
  }

  const segments = []
  let i = 0
  for (; i < fParts.length; i++) {
    const f = fParts[i]
    if (f === '#') {
      segments.push({ filter: '#', topic: tParts.slice(i).join('/') || '(empty)', ok: true })
      return { matched: true, reason: { zh: '# 匹配剩余所有层级', en: '# matches all remaining levels' }, segments }
    }
    const t = tParts[i] ?? ''
    const ok = f === '+' ? t !== '' : f === t
    segments.push({ filter: f, topic: t || '(none)', ok })
    if (!ok) {
      return {
        matched: false,
        reason: { zh: `第 ${i + 1} 层不匹配：过滤器「${f}」≠ 主题「${t || '空'}」`, en: `Level ${i + 1} mismatch: filter "${f}" ≠ topic "${t || 'empty'}"` },
        segments,
      }
    }
  }
  if (i < tParts.length) {
    return { matched: false, reason: { zh: '主题层级多于过滤器，且过滤器没有 # 通配符', en: 'Topic has more levels than the filter, which has no # wildcard' }, segments }
  }
  return { matched: true, reason: { zh: '逐层完全匹配', en: 'Exact level-by-level match' }, segments }
}
