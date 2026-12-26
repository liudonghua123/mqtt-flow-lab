export const GLOSSARY = [
  {
    id: 'broker', category: 'architecture', term: 'Broker', zhName: '消息代理',
    icon: 'broker', related: ['CONNECT', 'PUBLISH', 'SUBSCRIBE'],
    def: {
      zh: 'MQTT 网络的核心服务端，负责接收客户端连接、保存订阅关系、按 Topic Filter 路由消息，并在客户端异常断线时代发遗嘱消息。Broker 不生产业务数据，只做转发与状态维护。',
      en: 'The central server in an MQTT network. It accepts connections, stores subscriptions, routes messages by topic filter, and publishes will messages on abnormal disconnects. It never produces application data.',
    },
    analogy: { zh: '像邮局分拣中心：发件人把包裹交给它，它按地址标签分发给订阅了这类地址的人。', en: 'Like a postal sorting hub: senders hand over parcels, and it routes them by label to everyone subscribed to that address.' },
  },
  {
    id: 'client', category: 'architecture', term: 'Client', zhName: '客户端',
    icon: 'client', related: ['CONNECT', 'CONNACK'],
    def: {
      zh: '任何通过 TCP/IP 连接到 Broker 的程序都叫 MQTT Client。同一客户端可同时发布与订阅；按行为角色可分为发布者（Publisher）与订阅者（Subscriber）。每个客户端用 Client Identifier 唯一标识。',
      en: 'Any program that opens a TCP/IP connection to a broker is an MQTT Client. One client can both publish and subscribe; by role we call them Publisher and Subscriber. A Client Identifier uniquely identifies each one.',
    },
    analogy: { zh: '像既是寄件人又是收件人的居民，门牌号就是 Client ID。', en: 'Like a resident who both sends and receives letters; the house number is the Client ID.' },
  },
  {
    id: 'topic', category: 'topic', term: 'Topic Name', zhName: '主题名',
    icon: 'topic', related: ['PUBLISH'],
    def: {
      zh: '发布消息时附带的 UTF-8 分层标签，用正斜杠 / 分隔层级，例如 sensors/room-01/temperature。主题区分大小写，不能包含通配符，也不需要预先创建。',
      en: 'A case-sensitive, slash-delimited UTF-8 label attached to every PUBLISH, e.g. sensors/room-01/temperature. Topic names are created on the fly and must not contain wildcards.',
    },
    analogy: { zh: '像快递面单上的地址：省市街道一层层写清楚。', en: 'Like a mailing address written from country down to street, level by level.' },
  },
  {
    id: 'filter', category: 'topic', term: 'Topic Filter', zhName: '主题过滤器',
    icon: 'filter', related: ['SUBSCRIBE', 'SUBACK'],
    def: {
      zh: 'SUBSCRIBE 报文中使用的订阅表达式，可包含通配符 + 与 #。Broker 用它和每条消息的 Topic Name 做匹配，决定是否投递以及使用什么 QoS。',
      en: 'The subscription expression sent in SUBSCRIBE, which may include + and # wildcards. The broker matches it against each published Topic Name to decide delivery and effective QoS.',
    },
    analogy: { zh: '像订阅的报纸类别：「所有城市的体育版」，而不是某一份具体报纸。', en: 'Like subscribing to "sports in any city" rather than one specific edition.' },
  },
  {
    id: 'wildcard', category: 'topic', term: 'Wildcard (+ / #)', zhName: '通配符',
    icon: 'wildcard', related: ['SUBSCRIBE', 'Topic Filter'],
    def: {
      zh: '+ 匹配恰好一个层级（如 sensors/+/temperature）；# 匹配零个或多个层级且必须位于过滤器末尾（如 sensors/#）。以 $SYS/ 开头的系统主题永远不匹配以 # 或 + 开头的订阅。',
      en: '+ matches exactly one level (sensors/+/temperature); # matches zero or more trailing levels and must be last (sensors/#). System topics starting with $SYS/ never match filters beginning with # or +.',
    },
    analogy: { zh: '+ 是一位占位符，# 是「以及后面全部」的省略号。', en: '+ is a single blank slot; # is an ellipsis meaning "and everything after".' },
  },
  {
    id: 'qos', category: 'qos', term: 'Quality of Service (QoS)', zhName: '服务质量等级',
    icon: 'qos', related: ['PUBLISH', 'PUBACK', 'PUBREC', 'PUBREL', 'PUBCOMP'],
    def: {
      zh: '定义消息交付保证的 0/1/2 三级协议：0 最多一次（fire and forget）、1 至少一次（可能重复）、2 恰好一次（四步握手）。发布端 QoS 与订阅端授予 QoS 中的较小值决定最终投递等级。',
      en: 'Three delivery guarantees: 0 at most once (fire and forget), 1 at least once (duplicates possible), 2 exactly once (four-step handshake). Effective QoS is the lower of publisher QoS and granted subscription QoS.',
    },
    analogy: { zh: '平信 / 挂号信 / 本人签收的回执专递，可靠度递增，成本也递增。', en: 'Regular mail / registered mail / signed courier — reliability rises, and so does overhead.' },
  },
  {
    id: 'granted-qos', category: 'qos', term: 'Granted QoS', zhName: '授予 QoS',
    icon: 'qos', related: ['SUBACK', 'QoS'],
    def: {
      zh: 'Broker 在 SUBACK 中实际授予某订阅的 QoS，不会高于客户端请求的 QoS 或 Broker 支持的上限。消息投递时按发布 QoS 与授予 QoS 的最小值执行。',
      en: 'The QoS the broker actually grants in SUBACK, capped by the client request and broker capability. Delivery uses min(publish QoS, granted QoS).',
    },
    analogy: { zh: '你申请了特快专递，但网点只支持挂号，回执上会写明实际能给的等级。', en: 'You request express delivery, but the office only offers registered mail; the receipt states what you actually get.' },
  },
  {
    id: 'packet-id', category: 'qos', term: 'Packet Identifier', zhName: '报文标识符',
    icon: 'packet', related: ['PUBLISH', 'PUBACK', 'PUBREC', 'SUBSCRIBE'],
    def: {
      zh: 'QoS > 0 的 PUBLISH 以及 SUBSCRIBE / UNSUBSCRIBE 等报文携带的 16 位非零 ID，用于把确认报文与原始报文一一对应。QoS 0 的 PUBLISH 不带 Packet ID。',
      en: 'A non-zero 16-bit ID carried by QoS > 0 PUBLISH and by SUBSCRIBE / UNSUBSCRIBE packets, used to correlate acknowledgements with the original packet. QoS 0 PUBLISH has none.',
    },
    analogy: { zh: '像挂号信的追踪单号，回执上必须印同一个号。', en: 'Like a tracking number that must be echoed on the receipt.' },
  },
  {
    id: 'dup', category: 'qos', term: 'DUP Flag', zhName: '重发标志',
    icon: 'packet', related: ['PUBLISH', 'QoS 1'],
    def: {
      zh: '位于 PUBLISH 固定头第 3 位。客户端重发 QoS > 0 的报文时置 1，提醒接收方这可能是重复投递；它不能用于判断消息是否真的重复，仅作提示。',
      en: 'Bit 3 of the PUBLISH fixed header. Set to 1 when a client retransmits a QoS > 0 packet, hinting that the receiver may have seen it already. It is a hint, not a deduplication guarantee.',
    },
    analogy: { zh: '信封上盖的「补发」章，告诉你这封可能已经寄过一次。', en: 'A "resend" stamp on the envelope warning that it may have been delivered before.' },
  },
  {
    id: 'retain', category: 'session', term: 'Retained Message', zhName: '保留消息',
    icon: 'retain', related: ['PUBLISH', 'RETAIN'],
    def: {
      zh: 'PUBLISH 中 RETAIN=1 时，Broker 为该主题保存最后一条保留消息（含 QoS）。任何新订阅者匹配该主题时立即收到它；向 Broker 发布同主题空载荷可清除保留消息。转发给已有在线订阅者时 RETAIN 位置 0。',
      en: 'When PUBLISH has RETAIN=1, the broker stores the last retained message per topic. New matching subscribers receive it immediately; publishing an empty payload clears it. Forwarded copies to existing subscribers have RETAIN=0.',
    },
    analogy: { zh: '像公告栏：新来的人一眼就能看到最新通知，不用等下次广播。', en: 'Like a notice board: newcomers read the latest status immediately instead of waiting for the next broadcast.' },
  },
  {
    id: 'will', category: 'session', term: 'Will Message', zhName: '遗嘱消息',
    icon: 'will', related: ['CONNECT', 'PUBLISH', 'DISCONNECT'],
    def: {
      zh: '客户端在 CONNECT 时登记的「身后话」：Will Topic、Will Payload、Will QoS、Will Retain。只有异常断线（未发 DISCONNECT，如心跳超时或网络中断）时，Broker 才代发给订阅者。',
      en: 'A message registered in CONNECT (Will Topic, Payload, QoS, Retain). Only on an abnormal disconnect — no DISCONNECT sent, e.g. Keepalive timeout or dropped network — does the broker publish it on the client’s behalf.',
    },
    analogy: { zh: '像设备的「失联讣告」：平时不响，一旦突然断线就自动广播离线。', en: 'Like an automatic "offline" notice broadcast only if the device vanishes without saying goodbye.' },
  },
  {
    id: 'keepalive', category: 'session', term: 'Keepalive', zhName: '保活心跳',
    icon: 'clock', related: ['PINGREQ', 'PINGRESP', 'CONNECT'],
    def: {
      zh: 'CONNECT 中声明的秒数，指客户端承诺的最大空闲间隔。空闲接近该时间时发送 PINGREQ，Broker 回 PINGRESP；若超过 1.5 倍 Keepalive 仍无报文，Broker 断开连接并触发遗嘱。',
      en: 'A duration in seconds declared in CONNECT as the maximum idle interval. The client sends PINGREQ near the limit and the broker replies PINGRESP; after 1.5 × Keepalive of silence the broker closes the connection and fires the Will.',
    },
    analogy: { zh: '像定期报平安的电话，太久没动静家里就当出事了。', en: 'Like a periodic "I am fine" check-in; too much silence triggers a welfare check.' },
  },
  {
    id: 'clean-start', category: 'session', term: 'Clean Start / Session', zhName: '会话与全新启动',
    icon: 'layers', related: ['CONNECT', 'CONNACK', 'Session Present'],
    def: {
      zh: 'Clean Start=true 要求 Broker 丢弃该 Client ID 的旧会话；false 则尝试恢复订阅与未完成的 QoS 1/2 消息。MQTT 5.0 另用 Session Expiry Interval 控制会话在断线后的保留时长。',
      en: 'Clean Start=true asks the broker to discard any prior session for that Client ID; false resumes subscriptions and in-flight QoS 1/2 messages. MQTT 5.0 adds Session Expiry Interval to bound how long a disconnected session survives.',
    },
    analogy: { zh: '住酒店：Clean Start 是重新开房，持久会话是保留行李和未读留言。', en: 'Like a hotel: Clean Start checks in fresh, while a persistent session keeps your luggage and unread messages.' },
  },
  {
    id: 'session-present', category: 'session', term: 'Session Present', zhName: '会话存在标志',
    icon: 'layers', related: ['CONNACK', 'Clean Start'],
    def: {
      zh: 'CONNACK 中的 1 位标志，告知客户端 Broker 是否保留了上一次的会话状态。客户端据此决定是否需要重新 SUBSCRIBE。',
      en: 'A single bit in CONNACK telling the client whether the broker retained state from a previous session, so the client knows whether it must re-subscribe.',
    },
    analogy: { zh: '前台告诉你：「你上次的房间和留言还在」。', en: 'The receptionist saying: "Your old room and messages are still here."' },
  },
  {
    id: 'payload', category: 'topic', term: 'Payload', zhName: '应用载荷',
    icon: 'packet', related: ['PUBLISH'],
    def: {
      zh: 'PUBLISH 报文携带的实际业务数据，是原始字节序列。MQTT 不规定编码格式，常见 JSON、纯文本、二进制 protobuf 或 CBOR；小载荷是降低带宽的关键。',
      en: 'The actual application data in a PUBLISH packet — an opaque byte sequence. MQTT imposes no encoding; JSON, plain text, protobuf or CBOR are all common. Small payloads are key to low bandwidth.',
    },
    analogy: { zh: '信封里真正装的那张信纸，信封格式与信纸内容互不干涉。', en: 'The letter inside the envelope: the envelope format does not constrain the stationery.' },
  },
  {
    id: 'fixed-header', category: 'session', term: 'Fixed Header & Remaining Length', zhName: '固定头与剩余长度',
    icon: 'packet', related: ['Control Packet'],
    def: {
      zh: '每个 MQTT 报文的前 2 字节起：首字节高 4 位表示报文类型、低 4 位为标志；后续 1–4 字节用变长整数（每字节低 7 位数值 + 最高位续接位）编码剩余长度。这就是 MQTT 极轻量的原因。',
      en: 'Every packet starts with at least 2 bytes: the first byte holds type (high nibble) and flags (low nibble); 1–4 following bytes encode remaining length as a varint (7 data bits + continuation bit). This is why MQTT is so lightweight.',
    },
    analogy: { zh: '快递单顶部的简短条码：一眼看出种类和长度，正文另附。', en: 'A tiny barcode at the top of a waybill that states type and size before the details follow.' },
  },
  {
    id: 'sys-topics', category: 'topic', term: '$SYS Topics', zhName: '系统主题',
    icon: 'topic', related: ['Topic Filter', 'Wildcard'],
    def: {
      zh: 'Broker 以 $SYS/ 为前缀发布自身运行指标（在线客户端数、消息吞吐、内存等）。规范规定通配符订阅 # 或 +/… 不会匹配 $SYS/，需显式订阅 $SYS/# 才能读取。',
      en: 'Broker diagnostics published under $SYS/ (connected clients, throughput, memory). Wildcard filters starting with # or + must not match $SYS/; subscribe explicitly to $SYS/# to read them.',
    },
    analogy: { zh: '后台运维频道，默认不混进普通广播里。', en: 'An operations channel kept separate from ordinary broadcasts by default.' },
  },
  {
    id: 'security', category: 'security', term: 'TLS / Auth / ACL', zhName: '加密、鉴权与访问控制',
    icon: 'shield', related: ['CONNECT', 'CONNACK'],
    def: {
      zh: 'MQTT 本身不强制安全：生产环境应启用 TLS（通常 8883 端口）加密链路，用用户名密码或 X.509 客户端证书鉴权，并在 Broker 配置基于 Client ID 的 Topic ACL，限制每个设备可发布与订阅的范围。',
      en: 'MQTT does not mandate security. In production, enable TLS (typically port 8883), authenticate with username/password or X.509 client certificates, and enforce per-client Topic ACLs on the broker.',
    },
    analogy: { zh: 'TLS 是密封运钞车，认证是工牌，ACL 是只能进某些楼层的门禁。', en: 'TLS is the armored truck, authentication the badge, and ACL the keycard that only opens certain floors.' },
  },
  {
    id: 'shared-sub', category: 'security', term: 'Shared Subscription', zhName: '共享订阅 (MQTT 5)',
    icon: 'layers', related: ['SUBSCRIBE', 'Broker'],
    def: {
      zh: 'MQTT 5.0 引入 $share/{group}/{filter} 语法：多个订阅者加入同一共享组后，Broker 在组内只把每条消息投递给其中一个成员，实现消费者横向扩展与负载均衡。',
      en: 'MQTT 5.0 introduces $share/{group}/{filter}: subscribers in the same group split messages so each message goes to exactly one member, enabling horizontal scaling of consumers.',
    },
    analogy: { zh: '一个客服团队共用一个工单队列，每张工单只分给一位值班员。', en: 'A support team sharing one ticket queue where each ticket goes to a single agent.' },
  },
]
