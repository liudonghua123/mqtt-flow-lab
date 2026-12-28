// Rich bilingual glossary: definition, analogy, deep-dive sections, fields,
// pitfalls, runnable snippets and cross references.
export const GLOSSARY = [
  {
    id: 'broker', category: 'architecture', term: 'Broker', zhName: '消息代理',
    icon: 'broker', related: ['CONNECT', 'PUBLISH', 'SUBSCRIBE'], seeAlso: ['client', 'filter', 'shared-sub'],
    def: {
      zh: 'MQTT 网络的核心服务端，负责接收客户端连接、保存订阅关系、按 Topic Filter 路由消息，并在客户端异常断线时代发遗嘱消息。Broker 不生产业务数据，只做转发与状态维护。',
      en: 'The central server in an MQTT network. It accepts connections, stores subscriptions, routes messages by topic filter, and publishes will messages on abnormal disconnects. It never produces application data.',
    },
    analogy: { zh: '像邮局分拣中心：发件人把包裹交给它，它按地址标签分发给订阅了这类地址的人。', en: 'Like a postal sorting hub: senders hand over parcels, and it routes them by label to everyone subscribed to that address.' },
    details: {
      zh: [
        { h: '它在每条消息上做什么', p: '收到 PUBLISH 后，Broker 先按 QoS 规则完成接收确认，再遍历会话表找出所有匹配的 Topic Filter，为每个订阅复制一份消息并按「min(发布 QoS, 授予 QoS)」投递。Retain 标志为 1 时还会更新保留消息缓存。' },
        { h: '它替客户端记住什么', p: '会话状态包括订阅列表、未确认的 QoS 1/2 消息、（可选的）离线队列与保留消息。Clean Start 与 Session Expiry 决定这些状态何时被丢弃。' },
        { h: '生产环境怎么选', p: 'Mosquitto 轻量适合边缘与开发；EMQX、HiveMQ 支持集群、规则引擎与丰富监控。选型时重点看连接数上限、集群能力、ACL 与可观测性，而不是单纯的吞吐量 benchmark。' },
      ],
      en: [
        { h: 'What it does per message', p: 'On each PUBLISH the broker completes the QoS receive handshake, walks its session table for matching topic filters, then forwards one copy per subscription at min(publish QoS, granted QoS). RETAIN=1 also updates the retained-message cache.' },
        { h: 'State it keeps for clients', p: 'Session state covers subscriptions, unacknowledged QoS 1/2 messages, optional offline queues and retained messages. Clean Start and Session Expiry decide when that state is discarded.' },
        { h: 'Choosing one for production', p: 'Mosquitto is light and great at the edge; EMQX and HiveMQ add clustering, rule engines and observability. Evaluate connection limits, clustering, ACLs and metrics rather than raw throughput benchmarks.' },
      ],
    },
    pitfalls: {
      zh: ['Broker 不是数据库：默认不会持久化所有历史消息，只保留每主题一条 Retain 消息。', 'Broker 之间默认不互通，跨机房同步需要桥接（bridge）或集群能力。'],
      en: ['A broker is not a database: it does not persist full history by default, only one retained message per topic.', 'Brokers do not federate automatically; bridging or clustering is required across sites.'],
    },
    code: {
      lang: 'bash',
      label: { zh: '用 Mosquitto 在本地跑一个 Broker', en: 'Run a local broker with Mosquitto' },
      text: '# install (Ubuntu)\nsudo apt install mosquitto mosquitto-clients\n\n# allow anonymous local connections for testing only\nprintf "listener 1883\\nallow_anonymous true\\n" > mosquitto-test.conf\nmosquitto -c mosquitto-test.conf -v',
    },
  },
  {
    id: 'client', category: 'architecture', term: 'Client', zhName: '客户端',
    icon: 'client', related: ['CONNECT', 'CONNACK'], seeAlso: ['broker', 'keepalive', 'clean-start'],
    def: {
      zh: '任何通过 TCP/IP 连接到 Broker 的程序都叫 MQTT Client。同一客户端可同时发布与订阅；按行为角色可分为发布者（Publisher）与订阅者（Subscriber）。每个客户端用 Client Identifier 唯一标识。',
      en: 'Any program that opens a TCP/IP connection to a broker is an MQTT Client. One client can both publish and subscribe; by role we call them Publisher and Subscriber. A Client Identifier uniquely identifies each one.',
    },
    analogy: { zh: '像既是寄件人又是收件人的居民，门牌号就是 Client ID。', en: 'Like a resident who both sends and receives letters; the house number is the Client ID.' },
    details: {
      zh: [
        { h: 'Client ID 是身份，不是显示名', p: 'Broker 用 Client ID 区分会话。两个相同 Client ID 的客户端同时上线时，后连接者会把前一个踢下线（takeover）。所以设备 ID 要稳定且全局唯一，例如 chip-序列号。' },
        { h: '发布与订阅可以在同一条连接上', p: '一个客户端可以先 SUBSCRIBE 自己的状态主题，再 PUBLISH 遥测数据；协议层面没有任何角色限制。网桥、网关通常都是「既发又订」。' },
      ],
      en: [
        { h: 'Client ID is identity, not a label', p: 'The broker keys sessions by Client ID. If two clients connect with the same ID, the newer connection takes over and the older one is dropped. Use stable, globally unique IDs such as a chip serial number.' },
        { h: 'Publish and subscribe share one connection', p: 'A client can SUBSCRIBE to its command topic and PUBLISH telemetry on the same TCP connection. There is no role restriction — bridges and gateways typically do both.' },
      ],
    },
    pitfalls: {
      zh: ['不要用随机 Client ID 配合持久会话，否则每次重连都拿不到之前的订阅。', '嵌入式设备上 Client ID 过长会浪费宝贵的报文字节。'],
      en: ['Do not combine random Client IDs with persistent sessions; you will never resume your subscriptions.', 'Overly long Client IDs waste bytes on constrained devices.'],
    },
    code: {
      lang: 'javascript',
      label: { zh: 'MQTT.js：一个既发又订的客户端', en: 'MQTT.js: a client that publishes and subscribes' },
      text: "import mqtt from 'mqtt'\n\nconst client = mqtt.connect('mqtt://localhost:1883', {\n  clientId: 'demo-client-01',\n  keepalive: 30,\n  clean: true,\n})\n\nclient.on('connect', () => {\n  client.subscribe('sensors/+/temperature', { qos: 1 })\n  client.publish('sensors/room-01/temperature', JSON.stringify({ temp: 23.6 }), { qos: 1 })\n})\n\nclient.on('message', (topic, payload) => {\n  console.log(topic, payload.toString())\n})",
    },
  },
  {
    id: 'topic', category: 'topic', term: 'Topic Name', zhName: '主题名',
    icon: 'topic', related: ['PUBLISH'], seeAlso: ['filter', 'wildcard', 'sys-topics'],
    def: {
      zh: '发布消息时附带的 UTF-8 分层标签，用正斜杠 / 分隔层级，例如 sensors/room-01/temperature。主题区分大小写，不能包含通配符，也不需要预先创建。',
      en: 'A case-sensitive, slash-delimited UTF-8 label attached to every PUBLISH, e.g. sensors/room-01/temperature. Topic names are created on the fly and must not contain wildcards.',
    },
    analogy: { zh: '像快递面单上的地址：省市街道一层层写清楚。', en: 'Like a mailing address written from country down to street, level by level.' },
    details: {
      zh: [
        { h: '命名规则', p: '主题是 UTF-8 字符串，编码后长度 1–65535 字节；区分大小写，Sensors/Temp 与 sensors/temp 是两个主题。允许空层级（a//b），但不建议以 / 开头，因为会多出一个空的首层级。' },
        { h: '层级即权限边界', p: '好的层级设计让 ACL 与通配符订阅都变简单。常见模式是「区域/设备类型/设备ID/指标」，例如 factory/line-01/motor-07/temperature，运维可以只授予某条产线的读写权限。' },
        { h: '无需预先注册', p: 'Broker 不需要建主题表：第一次 PUBLISH 或 SUBSCRIBE 时主题自然存在，没有订阅者的主题消息直接被丢弃（Retain 除外）。' },
      ],
      en: [
        { h: 'Naming rules', p: 'Topics are UTF-8 strings of 1–65,535 encoded bytes and case-sensitive — Sensors/Temp differs from sensors/temp. Empty levels (a//b) are legal, but avoid a leading slash since it creates an empty first level.' },
        { h: 'Levels are permission boundaries', p: 'A good hierarchy makes ACLs and wildcard subscriptions easy. A common pattern is region/device-type/device-id/metric, e.g. factory/line-01/motor-07/temperature, so operators can scope access to a single line.' },
        { h: 'No registration needed', p: 'Brokers keep no topic registry: a topic exists the moment it is published or subscribed. Messages on topics with no subscribers are dropped unless retained.' },
      ],
    },
    pitfalls: {
      zh: ['主题里不要放敏感信息（用户名、手机号），它会被所有有权限的订阅者看到。', '频繁创建带随机 ID 的主题配合 Retain 会让 Broker 缓存膨胀。'],
      en: ['Never put secrets or personal data in topics; every authorized subscriber can see them.', 'Random per-message topics combined with Retain can bloat the broker cache.'],
    },
    fields: [
      { k: 'Encoding', v: 'UTF-8', note: { zh: '禁止包含 U+0000', en: 'Must not contain U+0000' } },
      { k: 'Max length', v: '65,535 bytes', note: { zh: '编码后的字节数', en: 'Encoded byte length' } },
      { k: 'Wildcards', v: 'not allowed', note: { zh: '+ / # 只能出现在 Topic Filter', en: '+ and # belong to topic filters only' } },
    ],
  },
  {
    id: 'filter', category: 'topic', term: 'Topic Filter', zhName: '主题过滤器',
    icon: 'filter', related: ['SUBSCRIBE', 'SUBACK'], seeAlso: ['topic', 'wildcard', 'granted-qos'],
    def: {
      zh: 'SUBSCRIBE 报文中使用的订阅表达式，可包含通配符 + 与 #。Broker 用它和每条消息的 Topic Name 做匹配，决定是否投递以及使用什么 QoS。',
      en: 'The subscription expression sent in SUBSCRIBE, which may include + and # wildcards. The broker matches it against each published Topic Name to decide delivery and effective QoS.',
    },
    analogy: { zh: '像订阅的报纸类别：「所有城市的体育版」，而不是某一份具体报纸。', en: 'Like subscribing to "sports in any city" rather than one specific edition.' },
    details: {
      zh: [
        { h: '与 Topic Name 的区别', p: 'Topic Name 是消息的地址，Topic Filter 是接收规则。前者不能含通配符，后者可以。SUBSCRIBE 的载荷里可以一次携带多个过滤器，每个都有独立的请求 QoS。' },
        { h: '匹配是逐层进行的', p: 'Broker 把过滤器与主题都按 / 切层，逐层比较：普通层必须完全相等，+ 代表任意一层，# 代表剩余全部层。所有层都匹配才算命中。' },
      ],
      en: [
        { h: 'Filter vs. topic name', p: 'A Topic Name addresses a message; a Topic Filter is a receive rule. Only filters may contain wildcards. One SUBSCRIBE payload can carry several filters, each with its own requested QoS.' },
        { h: 'Matching is level by level', p: 'The broker splits both filter and topic on / and compares each level: literal levels must be equal, + matches any single level, and # matches everything remaining.' },
      ],
    },
    pitfalls: {
      zh: ['订阅 # 会收到 Broker 上几乎所有消息，容易打爆客户端与 ACL 审计。', '同一个客户端重复订阅同一过滤器会覆盖旧订阅的 QoS，而不是叠加。'],
      en: ['Subscribing to # delivers almost everything and can overwhelm clients and ACL audits.', 'Re-subscribing the same filter overwrites its QoS instead of adding a duplicate subscription.'],
    },
    code: {
      lang: 'bash',
      label: { zh: 'mosquitto_sub 订阅多个过滤器', en: 'Subscribe to multiple filters with mosquitto_sub' },
      text: 'mosquitto_sub -h localhost -t "home/+/temperature" -t "factory/#" -q 1 -v',
    },
  },
  {
    id: 'wildcard', category: 'topic', term: 'Wildcard (+ / #)', zhName: '通配符',
    icon: 'wildcard', related: ['SUBSCRIBE', 'Topic Filter'], seeAlso: ['filter', 'sys-topics', 'topic'],
    def: {
      zh: '+ 匹配恰好一个层级（如 sensors/+/temperature）；# 匹配零个或多个层级且必须位于过滤器末尾（如 sensors/#）。以 $SYS/ 开头的系统主题永远不匹配以 # 或 + 开头的订阅。',
      en: '+ matches exactly one level (sensors/+/temperature); # matches zero or more trailing levels and must be last (sensors/#). System topics starting with $SYS/ never match filters beginning with # or +.',
    },
    analogy: { zh: '+ 是一位占位符，# 是「以及后面全部」的省略号。', en: '+ is a single blank slot; # is an ellipsis meaning "and everything after".' },
    details: {
      zh: [
        { h: '合法与非法写法', p: '+ 必须独占一层：home/+/temp 合法，home/te+mp 非法。# 只能是最后一层且独占：home/# 合法，home/#/temp 与 home/living# 都非法。单独的 # 匹配所有非 $SYS 主题。' },
        { h: '+ 不匹配空层', p: 'home/+/temperature 匹配 home/kitchen/temperature，但不匹配 home/temperature（少一层），也不匹配 home//temperature 之外的空层语义需谨慎，尽量别让主题出现空层。' },
        { h: '$SYS 隔离', p: '规范规定以 $ 开头的主题不匹配以 # 或 + 开头的过滤器，避免运维数据被普通订阅意外收走。要读取必须显式写 $SYS/#。' },
      ],
      en: [
        { h: 'Valid and invalid forms', p: '+ must occupy a whole level: home/+/temp is valid, home/te+mp is not. # must be the final whole level: home/# is valid, home/#/temp and home/living# are not. A bare # matches every non-$SYS topic.' },
        { h: '+ never spans levels', p: 'home/+/temperature matches home/kitchen/temperature but not home/temperature (one level short). Avoid empty levels in topics — their wildcard semantics are a common source of surprises.' },
        { h: '$SYS isolation', p: 'Topics starting with $ never match filters beginning with # or +, keeping broker diagnostics out of ordinary subscriptions. Read them explicitly via $SYS/#.' },
      ],
    },
    pitfalls: {
      zh: ['把 # 放在中间是非法过滤器，Broker 会拒绝订阅。', '以为 + 能匹配多层是新手最常见错误，多层请用 #。'],
      en: ['Placing # mid-filter is invalid and the broker will reject the subscription.', 'Expecting + to match multiple levels is the classic beginner mistake — use # for that.'],
    },
    fields: [
      { k: '+', v: 'single level', note: { zh: '恰好一层，必须独占该层', en: 'Exactly one level, whole-level only' } },
      { k: '#', v: 'multi level', note: { zh: '零层或多层，只能在末尾', en: 'Zero or more levels, final position only' } },
      { k: '$SYS/', v: 'excluded', note: { zh: '不被 # / + 开头的过滤器匹配', en: 'Not matched by filters starting with # or +' } },
    ],
  },
  {
    id: 'qos', category: 'qos', term: 'Quality of Service (QoS)', zhName: '服务质量等级',
    icon: 'qos', related: ['PUBLISH', 'PUBACK', 'PUBREC', 'PUBREL', 'PUBCOMP'], seeAlso: ['granted-qos', 'dup', 'packet-id'],
    def: {
      zh: '定义消息交付保证的 0/1/2 三级协议：0 最多一次（fire and forget）、1 至少一次（可能重复）、2 恰好一次（四步握手）。发布端 QoS 与订阅端授予 QoS 中的较小值决定最终投递等级。',
      en: 'Three delivery guarantees: 0 at most once (fire and forget), 1 at least once (duplicates possible), 2 exactly once (four-step handshake). Effective QoS is the lower of publisher QoS and granted subscription QoS.',
    },
    analogy: { zh: '平信 / 挂号信 / 本人签收的回执专递，可靠度递增，成本也递增。', en: 'Regular mail / registered mail / signed courier — reliability rises, and so does overhead.' },
    details: {
      zh: [
        { h: 'QoS 0：最少开销', p: '没有确认、没有重传、没有 Packet ID。适合高频可丢弃的遥测，例如每秒一次的温度采样——丢一帧下一秒就补上。' },
        { h: 'QoS 1：至少一次', p: '接收方回 PUBACK，发送方超时重发。代价是可能重复：ACK 丢失时同一条消息会被投递两次。消费端要做幂等，例如用消息 ID 去重。' },
        { h: 'QoS 2：恰好一次', p: 'PUBLISH → PUBREC → PUBREL → PUBCOMP 四步握手通过 Packet ID 状态机消除重复。带宽与延迟最高，只用于真正不能重复的指令，例如计费、开锁。' },
      ],
      en: [
        { h: 'QoS 0: minimal overhead', p: 'No acknowledgement, no retransmission, no Packet ID. Ideal for high-frequency lossy telemetry such as 1 Hz temperature samples — a lost frame is replaced one second later.' },
        { h: 'QoS 1: at least once', p: 'The receiver answers PUBACK and the sender retries on timeout. Duplicates are possible when an ACK is lost, so consumers should be idempotent, e.g. deduplicate by message ID.' },
        { h: 'QoS 2: exactly once', p: 'The four-step PUBLISH → PUBREC → PUBREL → PUBCOMP handshake uses a Packet ID state machine to eliminate duplicates. Highest cost; reserve it for commands that must not repeat, like billing or unlocking.' },
      ],
    },
    pitfalls: {
      zh: ['QoS 是逐链路协商的，发布 QoS 2 不代表订阅者一定按 QoS 2 收到。', '所有消息都用 QoS 2 会显著增加 Broker 状态与延迟，先评估是否真有必要。'],
      en: ['QoS is negotiated per leg; publishing at QoS 2 does not guarantee QoS 2 delivery.', 'Using QoS 2 everywhere inflates broker state and latency — justify it per use case.'],
    },
    fields: [
      { k: 'QoS 0', v: 'PUBLISH only', note: { zh: '最多一次，无确认', en: 'At most once, no ack' } },
      { k: 'QoS 1', v: 'PUBLISH + PUBACK', note: { zh: '至少一次，可能重复', en: 'At least once, duplicates possible' } },
      { k: 'QoS 2', v: '4-step handshake', note: { zh: '恰好一次，开销最大', en: 'Exactly once, highest overhead' } },
    ],
  },
  {
    id: 'granted-qos', category: 'qos', term: 'Granted QoS', zhName: '授予 QoS',
    icon: 'qos', related: ['SUBACK', 'QoS'], seeAlso: ['qos', 'filter'],
    def: {
      zh: 'Broker 在 SUBACK 中实际授予某订阅的 QoS，不会高于客户端请求的 QoS 或 Broker 支持的上限。消息投递时按发布 QoS 与授予 QoS 的最小值执行。',
      en: 'The QoS the broker actually grants in SUBACK, capped by the client request and broker capability. Delivery uses min(publish QoS, granted QoS).',
    },
    analogy: { zh: '你申请了特快专递，但网点只支持挂号，回执上会写明实际能给的等级。', en: 'You request express delivery, but the office only offers registered mail; the receipt states what you actually get.' },
    details: {
      zh: [
        { h: '降级发生在哪里', p: 'SUBACK 的载荷为每个过滤器返回一个字节：0、1、2 表示授予的 QoS，0x80 表示订阅失败。Broker 可以因为管理员配置（maximum QoS）或 ACL 把 QoS 2 请求降级为 1。' },
        { h: '投递时取最小值', p: '假设传感器以 QoS 2 发布，而 App 订阅时只请求并被授予 QoS 0，那么 App 收到的是 QoS 0 的消息。这是「发布端再可靠也无法弥补接收端的弱保证」的直接体现。' },
      ],
      en: [
        { h: 'Where downgrades happen', p: 'SUBACK returns one byte per filter: 0, 1 or 2 for the granted QoS, 0x80 for failure. A broker may downgrade a QoS 2 request because of a configured maximum or ACL policy.' },
        { h: 'Delivery uses the minimum', p: 'If a sensor publishes at QoS 2 but the app was granted QoS 0, the app receives QoS 0. A strong publisher guarantee cannot compensate for a weak subscription guarantee.' },
      ],
    },
    pitfalls: {
      zh: ['不要只看 SUBSCRIBE 是否成功，要检查 SUBACK 返回的实际授予 QoS。', '授予 QoS 低于预期时，问题通常在 Broker 的 maximum QoS 或 ACL 配置。'],
      en: ['Do not just check that SUBSCRIBE succeeded — inspect the granted QoS in SUBACK.', 'Unexpectedly low granted QoS usually points to broker maximum QoS or ACL settings.'],
    },
  },
  {
    id: 'packet-id', category: 'qos', term: 'Packet Identifier', zhName: '报文标识符',
    icon: 'packet', related: ['PUBLISH', 'PUBACK', 'PUBREC', 'SUBSCRIBE'], seeAlso: ['qos', 'dup'],
    def: {
      zh: 'QoS > 0 的 PUBLISH 以及 SUBSCRIBE / UNSUBSCRIBE 等报文携带的 16 位非零 ID，用于把确认报文与原始报文一一对应。QoS 0 的 PUBLISH 不带 Packet ID。',
      en: 'A non-zero 16-bit ID carried by QoS > 0 PUBLISH and by SUBSCRIBE / UNSUBSCRIBE packets, used to correlate acknowledgements with the original packet. QoS 0 PUBLISH has none.',
    },
    analogy: { zh: '像挂号信的追踪单号，回执上必须印同一个号。', en: 'Like a tracking number that must be echoed on the receipt.' },
    details: {
      zh: [
        { h: '取值与生命周期', p: 'Packet ID 是 2 字节大端整数，范围 1–65535（0 非法）。它在「报文发出 → 收到对应确认」期间必须唯一；确认完成后可以复用。客户端通常用自增计数器分配。' },
        { h: '同时承担去重依据', p: 'QoS 2 的恰好一次正是靠接收方暂存 Packet ID 实现的；QoS 1 的消费端也可以用 (Client ID, Packet ID) 做短期去重缓存。' },
      ],
      en: [
        { h: 'Range and lifecycle', p: 'A Packet ID is a 2-byte big-endian integer from 1 to 65,535 (0 is invalid). It must stay unique while in flight and may be reused after its acknowledgement completes. Clients typically allocate with a counter.' },
        { h: 'Doubles as a dedup key', p: 'QoS 2 exactly-once works because the receiver tracks Packet IDs; QoS 1 consumers can also deduplicate using a short-lived (Client ID, Packet ID) cache.' },
      ],
    },
    pitfalls: {
      zh: ['Packet ID 只在一条连接内有意义，不同客户端之间的 ID 互不相干。', '高并发场景注意 ID 耗尽：未确认报文过多时分配器需要等待，而不是直接回绕复用。'],
      en: ['Packet IDs are scoped to one connection; different clients may reuse the same values.', 'Under heavy concurrency, wait for free IDs instead of wrapping around while packets are still unacknowledged.'],
    },
    fields: [
      { k: 'Size', v: '2 bytes', note: { zh: '大端序', en: 'Big-endian' } },
      { k: 'Range', v: '1 – 65535', note: { zh: '0 为非法值', en: '0 is invalid' } },
      { k: 'Used by', v: 'QoS>0 PUBLISH, SUBSCRIBE…', note: { zh: 'QoS 0 不携带', en: 'Absent in QoS 0 PUBLISH' } },
    ],
  },
  {
    id: 'dup', category: 'qos', term: 'DUP Flag', zhName: '重发标志',
    icon: 'packet', related: ['PUBLISH', 'QoS 1'], seeAlso: ['qos', 'packet-id'],
    def: {
      zh: '位于 PUBLISH 固定头第 3 位。客户端重发 QoS > 0 的报文时置 1，提醒接收方这可能是重复投递；它不能用于判断消息是否真的重复，仅作提示。',
      en: 'Bit 3 of the PUBLISH fixed header. Set to 1 when a client retransmits a QoS > 0 packet, hinting that the receiver may have seen it already. It is a hint, not a deduplication guarantee.',
    },
    analogy: { zh: '信封上盖的「补发」章，告诉你这封可能已经寄过一次。', en: 'A "resend" stamp on the envelope warning that it may have been delivered before.' },
    details: {
      zh: [
        { h: '什么时候置 1', p: '发送方在 QoS 1/2 报文超时未获确认时重传，必须把 DUP 置 1。首次发送恒为 0。Broker 向客户端重发未确认的 PUBLISH 时同样适用。' },
        { h: '为什么不能拿它判重', p: 'DUP=0 的消息也可能是重复的（例如应用层重发），而 DUP=1 的消息也可能其实没送达过。真正的去重要靠 Packet ID 状态机或业务唯一键。' },
      ],
      en: [
        { h: 'When it is set', p: 'A sender sets DUP=1 whenever it retransmits a QoS 1/2 packet after a timeout; first transmissions always use 0. The same rule applies to brokers redelivering unacknowledged PUBLISH packets.' },
        { h: 'Why it cannot detect duplicates', p: 'DUP=0 messages can still be duplicates (application-level resends), and DUP=1 messages may never have been delivered. Real deduplication relies on the Packet ID state machine or business keys.' },
      ],
    },
    pitfalls: {
      zh: ['QoS 0 的 PUBLISH 不允许 DUP=1，因为根本没有重传机制。', '不要因为 DUP=1 就直接丢弃消息，可能恰好那次才是首次送达。'],
      en: ['QoS 0 PUBLISH must never set DUP — there is no retransmission at all.', 'Never drop a message just because DUP=1; that copy may be the first one that actually arrives.'],
    },
  },
  {
    id: 'retain', category: 'session', term: 'Retained Message', zhName: '保留消息',
    icon: 'retain', related: ['PUBLISH', 'RETAIN'], seeAlso: ['will', 'topic', 'qos'],
    def: {
      zh: 'PUBLISH 中 RETAIN=1 时，Broker 为该主题保存最后一条保留消息（含 QoS）。任何新订阅者匹配该主题时立即收到它；向 Broker 发布同主题空载荷可清除保留消息。转发给已有在线订阅者时 RETAIN 位置 0。',
      en: 'When PUBLISH has RETAIN=1, the broker stores the last retained message per topic. New matching subscribers receive it immediately; publishing an empty payload clears it. Forwarded copies to existing subscribers have RETAIN=0.',
    },
    analogy: { zh: '像公告栏：新来的人一眼就能看到最新通知，不用等下次广播。', en: 'Like a notice board: newcomers read the latest status immediately instead of waiting for the next broadcast.' },
    details: {
      zh: [
        { h: '每个主题只有一条', p: 'Retain 是「最新值缓存」而不是历史日志。同一主题再次 RETAIN 发布会覆盖旧值。它非常适合状态：在线/离线、开关位置、最新读数、设备影子。' },
        { h: 'RETAIN 标志的两种取值场景', p: '新订阅者收到保留消息时 RETAIN=1，客户端因此知道这是「历史快照」；而在线订阅者收到实时转发时 RETAIN=0。用 MQTT.js 时可以通过 packet.retain 区分两者。' },
        { h: '如何删除', p: '向该主题发送一条零字节载荷且 RETAIN=1 的 PUBLISH 即可清除保留消息。注意这是唯一官方删除方式，单纯 RETAIN=0 发布不会清除。' },
      ],
      en: [
        { h: 'One per topic', p: 'Retain is a latest-value cache, not a history log. A new retained PUBLISH overwrites the old one. It fits state perfectly: presence, switch positions, latest readings and device shadows.' },
        { h: 'Reading the RETAIN flag', p: 'Retained replays arrive with RETAIN=1 so clients know they are snapshots; live forwards to existing subscribers use RETAIN=0. In MQTT.js, inspect packet.retain to tell them apart.' },
        { h: 'How to delete', p: 'Publish a zero-byte payload with RETAIN=1 to the same topic. A normal RETAIN=0 publish does not clear the stored message.' },
      ],
    },
    pitfalls: {
      zh: ['大量不同主题都开 Retain 会撑大 Broker 内存，应只给状态类主题使用。', 'Retain 不能替代离线消息队列，断线期间的普通消息仍可能丢失。'],
      en: ['Retaining everything inflates broker memory — reserve it for state topics.', 'Retained messages are not an offline queue; ordinary messages published while offline are still lost.'],
    },
    code: {
      lang: 'bash',
      label: { zh: '设置、读取与清除保留消息', en: 'Set, read and clear a retained message' },
      text: '# set retained value\nmosquitto_pub -h localhost -t "device/pub-01/status" -m "online" -r -q 1\n\n# new subscriber receives it immediately\nmosquitto_sub -h localhost -t "device/pub-01/status" -v\n\n# clear by publishing an empty retained payload\nmosquitto_pub -h localhost -t "device/pub-01/status" -n -r',
    },
  },
  {
    id: 'will', category: 'session', term: 'Will Message', zhName: '遗嘱消息',
    icon: 'will', related: ['CONNECT', 'PUBLISH', 'DISCONNECT'], seeAlso: ['keepalive', 'retain', 'client'],
    def: {
      zh: '客户端在 CONNECT 时登记的「身后话」：Will Topic、Will Payload、Will QoS、Will Retain。只有异常断线（未发 DISCONNECT，如心跳超时或网络中断）时，Broker 才代发给订阅者。',
      en: 'A message registered in CONNECT (Will Topic, Payload, QoS, Retain). Only on an abnormal disconnect — no DISCONNECT sent, e.g. Keepalive timeout or dropped network — does the broker publish it on the client’s behalf.',
    },
    analogy: { zh: '像设备的「失联讣告」：平时不响，一旦突然断线就自动广播离线。', en: 'Like an automatic "offline" notice broadcast only if the device vanishes without saying goodbye.' },
    details: {
      zh: [
        { h: '触发条件', p: '网络中断、Keepalive 超时（1.5 倍无报文）、客户端协议错误被 Broker 关闭连接，都会触发遗嘱。客户端正常发送 DISCONNECT 或会话被管理员清除时不发。' },
        { h: '在线状态的标准做法', p: '上线时向 device/{id}/status 发送 RETAIN=1 的 "online"，同时把 Will 设为同主题 RETAIN=1 的 "offline"。这样任何订阅者随时都能拿到正确的当前状态。' },
        { h: 'MQTT 5 的延迟遗嘱', p: 'Will Delay Interval 让 Broker 等待若干秒再发遗嘱，期间若客户端重连成功则取消发送，避免弱网环境下的状态抖动。' },
      ],
      en: [
        { h: 'Trigger conditions', p: 'Network failure, Keepalive timeout (1.5× silence) and protocol-error disconnects all fire the Will. A graceful DISCONNECT or administrative session removal does not.' },
        { h: 'The standard presence pattern', p: 'On connect, publish RETAIN=1 "online" to device/{id}/status and register a Will on the same topic with RETAIN=1 "offline". Subscribers then always see the correct current state.' },
        { h: 'Delayed wills in MQTT 5', p: 'Will Delay Interval postpones publication; if the client reconnects within the delay, the Will is cancelled — useful to avoid flapping on unstable networks.' },
      ],
    },
    pitfalls: {
      zh: ['遗嘱只在连接建立时登记，连接失败后修改配置不会生效。', 'Keepalive 设置过长会让「离线」状态很晚才被发现，需在实时性与流量之间权衡。'],
      en: ['The Will is registered only during CONNECT; later configuration changes have no effect.', 'A very long Keepalive delays offline detection — balance timeliness against traffic.'],
    },
    code: {
      lang: 'javascript',
      label: { zh: 'MQTT.js 注册在线状态与遗嘱', en: 'Register presence and a Will with MQTT.js' },
      text: "const client = mqtt.connect('mqtt://localhost:1883', {\n  clientId: 'sensor-01',\n  keepalive: 30,\n  will: {\n    topic: 'device/sensor-01/status',\n    payload: 'offline',\n    qos: 1,\n    retain: true,\n  },\n})\n\nclient.on('connect', () => {\n  client.publish('device/sensor-01/status', 'online', { qos: 1, retain: true })\n})",
    },
  },
  {
    id: 'keepalive', category: 'session', term: 'Keepalive', zhName: '保活心跳',
    icon: 'clock', related: ['PINGREQ', 'PINGRESP', 'CONNECT'], seeAlso: ['will', 'client'],
    def: {
      zh: 'CONNECT 中声明的秒数，指客户端承诺的最大空闲间隔。空闲接近该时间时发送 PINGREQ，Broker 回 PINGRESP；若超过 1.5 倍 Keepalive 仍无报文，Broker 断开连接并触发遗嘱。',
      en: 'A duration in seconds declared in CONNECT as the maximum idle interval. The client sends PINGREQ near the limit and the broker replies PINGRESP; after 1.5 × Keepalive of silence the broker closes the connection and fires the Will.',
    },
    analogy: { zh: '像定期报平安的电话，太久没动静家里就当出事了。', en: 'Like a periodic "I am fine" check-in; too much silence triggers a welfare check.' },
    details: {
      zh: [
        { h: '任何报文都算心跳', p: 'Keepalive 并不要求定期发 PINGREQ：只要连接上有任何控制报文（PUBLISH、SUBSCRIBE 等），空闲计时器就会重置。只有真正空闲时才需要 PINGREQ/PINGRESP，它们各自只有 2 字节。' },
        { h: '1.5 倍规则与 0 值', p: 'Broker 允许 0.5 倍 Keepalive 的宽限来吸收网络抖动，超过 1.5 倍仍无报文就判定死亡。Keepalive=0 表示关闭心跳机制，此时异常断线只能靠 TCP 层发现，不推荐。' },
      ],
      en: [
        { h: 'Any packet counts', p: 'Keepalive does not require periodic pings: any control packet resets the idle timer. PINGREQ/PINGRESP are only needed during real idleness and cost just 2 bytes each.' },
        { h: 'The 1.5× rule and zero', p: 'Brokers allow half an interval of slack for jitter and declare the connection dead after 1.5 × Keepalive of silence. Keepalive=0 disables the mechanism entirely and is not recommended.' },
      ],
    },
    pitfalls: {
      zh: ['移动网络 NAT 超时可能只有几分钟，Keepalive 过长会被运营商静默断连。', '客户端阻塞事件循环导致无法发 PINGREQ，也会被 Broker 误判为掉线。'],
      en: ['Mobile NAT timeouts can be only minutes; long Keepalive values get silently dropped by carriers.', 'A blocked client event loop that cannot send PINGREQ will look dead to the broker.'],
    },
    fields: [
      { k: 'Unit', v: 'seconds', note: { zh: '2 字节整数，0–65535', en: '2-byte integer, 0–65535' } },
      { k: 'PINGREQ size', v: '2 bytes', note: { zh: 'C0 00，无载荷', en: 'C0 00, no payload' } },
      { k: 'Timeout', v: '1.5 × Keepalive', note: { zh: 'Broker 侧判定阈值', en: 'Broker-side liveness threshold' } },
    ],
  },
  {
    id: 'clean-start', category: 'session', term: 'Clean Start / Session', zhName: '会话与全新启动',
    icon: 'layers', related: ['CONNECT', 'CONNACK', 'Session Present'], seeAlso: ['session-present', 'client', 'qos'],
    def: {
      zh: 'Clean Start=true 要求 Broker 丢弃该 Client ID 的旧会话；false 则尝试恢复订阅与未完成的 QoS 1/2 消息。MQTT 5.0 另用 Session Expiry Interval 控制会话在断线后的保留时长。',
      en: 'Clean Start=true asks the broker to discard any prior session for that Client ID; false resumes subscriptions and in-flight QoS 1/2 messages. MQTT 5.0 adds Session Expiry Interval to bound how long a disconnected session survives.',
    },
    analogy: { zh: '住酒店：Clean Start 是重新开房，持久会话是保留行李和未读留言。', en: 'Like a hotel: Clean Start checks in fresh, while a persistent session keeps your luggage and unread messages.' },
    details: {
      zh: [
        { h: '会话里到底有什么', p: '订阅关系、QoS 1/2 未完成的消息、（Broker 可选实现的）离线期间缓存的消息。持久会话重连后无需重新 SUBSCRIBE，断线期间的 QoS 1/2 消息也可能被补发。' },
        { h: 'MQTT 3.1.1 与 5.0 的差异', p: '3.1.1 的 Clean Session=false 意味着会话永久保存，直到 Clean Session=true 连接清除。5.0 拆成 Clean Start（本次是否丢弃旧会话）与 Session Expiry Interval（断线后保留多久），表达力更强。' },
      ],
      en: [
        { h: 'What a session contains', p: 'Subscriptions, in-flight QoS 1/2 messages and, if implemented, messages queued while offline. A resumed session needs no re-subscription and may receive messages published during the outage.' },
        { h: '3.1.1 vs 5.0', p: 'In 3.1.1, Clean Session=false keeps state indefinitely until a clean connect wipes it. MQTT 5.0 splits this into Clean Start (discard now?) and Session Expiry Interval (how long to keep after disconnect).' },
      ],
    },
    pitfalls: {
      zh: ['持久会话配合随机 Client ID 毫无意义，重连时身份对不上。', 'Broker 离线队列有上限，长期离线的设备不应指望消息全部补发。'],
      en: ['Persistent sessions are pointless with random Client IDs — identity will not match on reconnect.', 'Offline queues are bounded; do not expect full backfill after long outages.'],
    },
  },
  {
    id: 'session-present', category: 'session', term: 'Session Present', zhName: '会话存在标志',
    icon: 'layers', related: ['CONNACK', 'Clean Start'], seeAlso: ['clean-start', 'client'],
    def: {
      zh: 'CONNACK 中的 1 位标志，告知客户端 Broker 是否保留了上一次的会话状态。客户端据此决定是否需要重新 SUBSCRIBE。',
      en: 'A single bit in CONNACK telling the client whether the broker retained state from a previous session, so the client knows whether it must re-subscribe.',
    },
    analogy: { zh: '前台告诉你：「你上次的房间和留言还在」。', en: 'The receptionist saying: "Your old room and messages are still here."' },
    details: {
      zh: [
        { h: '客户端的典型逻辑', p: 'CONNACK 到达后：Session Present=0 说明 Broker 没有旧会话（可能已过期或被清除），客户端应重新订阅所有过滤器；=1 则可跳过订阅，直接进入正常收发。' },
        { h: '与 Clean Start 的组合', p: 'Clean Start=1 时 Session Present 必为 0。Clean Start=0 且 Broker 找到旧会话时才为 1。MQTT 5 中即使 Session Present=1，超过 Session Expiry 后也会变 0。' },
      ],
      en: [
        { h: 'Typical client logic', p: 'After CONNACK: Session Present=0 means no stored session (expired or wiped), so the client should re-subscribe to all filters. A value of 1 lets it skip subscribing and resume immediately.' },
        { h: 'Interaction with Clean Start', p: 'Clean Start=1 forces Session Present=0. It is 1 only when Clean Start=0 and the broker finds previous state; in MQTT 5 an expired session also reports 0.' },
      ],
    },
    pitfalls: {
      zh: ['把 Session Present=0 当成连接失败是错误的，它只表示没有旧会话。', '多 Broker 集群切换节点时，旧会话可能不存在，客户端必须能处理。'],
      en: ['Session Present=0 is not a connection failure; it only means no previous session exists.', 'After failover to another cluster node the old session may be gone — clients must handle that.'],
    },
  },
  {
    id: 'payload', category: 'topic', term: 'Payload', zhName: '应用载荷',
    icon: 'packet', related: ['PUBLISH'], seeAlso: ['topic', 'fixed-header'],
    def: {
      zh: 'PUBLISH 报文携带的实际业务数据，是原始字节序列。MQTT 不规定编码格式，常见 JSON、纯文本、二进制 protobuf 或 CBOR；小载荷是降低带宽的关键。',
      en: 'The actual application data in a PUBLISH packet — an opaque byte sequence. MQTT imposes no encoding; JSON, plain text, protobuf or CBOR are all common. Small payloads are key to low bandwidth.',
    },
    analogy: { zh: '信封里真正装的那张信纸，信封格式与信纸内容互不干涉。', en: 'The letter inside the envelope: the envelope format does not constrain the stationery.' },
    details: {
      zh: [
        { h: '格式选择建议', p: '调试与低频数据用 JSON 可读性最好；高频或窄带场景用 protobuf/CBOR 甚至自定义二进制。MQTT 5 可用 Content Type 与 Payload Format Indicator 属性显式声明格式，方便异构系统解析。' },
        { h: '大小与成本', p: '理论上单条消息最大约 256 MB（受剩余长度 4 字节限制），但 Broker 通常配置更小的上限。大文件应走 HTTP 下发链接，MQTT 只传元数据。' },
      ],
      en: [
        { h: 'Choosing a format', p: 'JSON is great for debugging and low-rate data; protobuf, CBOR or custom binary suit high-rate or constrained links. MQTT 5 adds Content Type and Payload Format Indicator properties to declare the encoding explicitly.' },
        { h: 'Size and cost', p: 'The protocol allows up to ~256 MB per message (bounded by the 4-byte remaining length), but brokers usually enforce smaller limits. Send large files over HTTP and use MQTT for the metadata.' },
      ],
    },
    pitfalls: {
      zh: ['在 JSON 里重复长长的字段名会显著增加流量，可用短键或二进制格式。', '空载荷在 Retain 主题上有特殊含义：表示清除保留消息。'],
      en: ['Long repeated JSON keys waste bandwidth — use short keys or a binary format.', 'An empty payload on a retained topic means "delete the retained message".'],
    },
  },
  {
    id: 'fixed-header', category: 'session', term: 'Fixed Header & Remaining Length', zhName: '固定头与剩余长度',
    icon: 'packet', related: ['Control Packet'], seeAlso: ['payload', 'packet-id'],
    def: {
      zh: '每个 MQTT 报文的前 2 字节起：首字节高 4 位表示报文类型、低 4 位为标志；后续 1–4 字节用变长整数（每字节低 7 位数值 + 最高位续接位）编码剩余长度。这就是 MQTT 极轻量的原因。',
      en: 'Every packet starts with at least 2 bytes: the first byte holds type (high nibble) and flags (low nibble); 1–4 following bytes encode remaining length as a varint (7 data bits + continuation bit). This is why MQTT is so lightweight.',
    },
    analogy: { zh: '快递单顶部的简短条码：一眼看出种类和长度，正文另附。', en: 'A tiny barcode at the top of a waybill that states type and size before the details follow.' },
    details: {
      zh: [
        { h: '首字节的布局', p: '例如 0x32 = 0011 0010：高 4 位 0011 表示 PUBLISH，低 4 位 0010 表示 QoS 1。PUBREL、SUBSCRIBE、UNSUBSCRIBE 的低 4 位固定为 0010，是协议规定的法定标志。' },
        { h: 'Varint 怎么编码', p: '每字节低 7 位存数值，最高位为 1 表示还有后续字节。小于 128 用 1 字节，128–16383 用 2 字节，以此类推，最多 4 字节可表示 268,435,455。小报文因此只需 1 字节长度。' },
      ],
      en: [
        { h: 'Layout of the first byte', p: 'For example 0x32 = 0011 0010: the high nibble 0011 means PUBLISH and the low nibble 0010 means QoS 1. PUBREL, SUBSCRIBE and UNSUBSCRIBE always use flags 0010 as required by the spec.' },
        { h: 'How the varint works', p: 'Each byte stores 7 data bits, with the top bit marking continuation. Values below 128 take one byte, 128–16,383 take two, and four bytes cover up to 268,435,455 — so small packets spend just one byte on length.' },
      ],
    },
    pitfalls: {
      zh: ['不要把剩余长度当成整个报文长度，它不包含固定头自身。', '变长整数多字节时是「低字节在前」的小端式排列，与 Packet ID 的大端不同。'],
      en: ['Remaining length excludes the fixed header itself.', 'The varint stores least-significant groups first, unlike the big-endian Packet ID.'],
    },
    code: {
      lang: 'javascript',
      label: { zh: '编码 / 解码剩余长度 Varint', en: 'Encode and decode the remaining-length varint' },
      text: 'function encodeVarint(n) {\n  const out = []\n  do {\n    let digit = n % 128\n    n = Math.floor(n / 128)\n    if (n > 0) digit |= 0x80\n    out.push(digit)\n  } while (n > 0)\n  return out\n}\n\nencodeVarint(44)    // [0x2C]\nencodeVarint(128)   // [0x80, 0x01]\nencodeVarint(16384) // [0x80, 0x80, 0x01]',
    },
  },
  {
    id: 'sys-topics', category: 'topic', term: '$SYS Topics', zhName: '系统主题',
    icon: 'topic', related: ['Topic Filter', 'Wildcard'], seeAlso: ['wildcard', 'broker', 'topic'],
    def: {
      zh: 'Broker 以 $SYS/ 为前缀发布自身运行指标（在线客户端数、消息吞吐、内存等）。规范规定通配符订阅 # 或 +/… 不会匹配 $SYS/，需显式订阅 $SYS/# 才能读取。',
      en: 'Broker diagnostics published under $SYS/ (connected clients, throughput, memory). Wildcard filters starting with # or + must not match $SYS/; subscribe explicitly to $SYS/# to read them.',
    },
    analogy: { zh: '后台运维频道，默认不混进普通广播里。', en: 'An operations channel kept separate from ordinary broadcasts by default.' },
    details: {
      zh: [
        { h: '能看到什么', p: '不同 Broker 指标不同，Mosquitto 常见 $SYS/broker/clients/connected、$SYS/broker/messages/received、$SYS/broker/uptime 等，多以 Retain 方式发布，方便监控随时读取。' },
        { h: '用于监控与排障', p: '把 $SYS/# 接入 Prometheus 或 Grafana 可以零侵入地观察连接数与吞吐。排障时先看在线客户端数与 retained 数量，常能快速定位异常设备。' },
      ],
      en: [
        { h: 'What you can read', p: 'Metrics vary by broker; Mosquitto exposes $SYS/broker/clients/connected, $SYS/broker/messages/received, $SYS/broker/uptime and more, usually retained so monitors can read them at any time.' },
        { h: 'Monitoring and debugging', p: 'Feeding $SYS/# into Prometheus or Grafana gives zero-instrumentation visibility. When debugging, check connected clients and retained counts first to spot misbehaving devices.' },
      ],
    },
    pitfalls: {
      zh: ['$SYS 主题的内容与命名不是标准强制的，跨 Broker 迁移时要重新适配。', '生产环境应限制 $SYS/# 的订阅权限，避免暴露运行细节。'],
      en: ['$SYS naming is implementation-specific; re-adapt dashboards when changing brokers.', 'Restrict $SYS/# subscriptions in production to avoid leaking operational details.'],
    },
    code: {
      lang: 'bash',
      label: { zh: '读取 Broker 运行指标', en: 'Read broker runtime metrics' },
      text: 'mosquitto_sub -h localhost -t "$SYS/broker/clients/connected" -v\nmosquitto_sub -h localhost -t "$SYS/#" -v   # full diagnostics stream',
    },
  },
  {
    id: 'security', category: 'security', term: 'TLS / Auth / ACL', zhName: '加密、鉴权与访问控制',
    icon: 'shield', related: ['CONNECT', 'CONNACK'], seeAlso: ['client', 'broker'],
    def: {
      zh: 'MQTT 本身不强制安全：生产环境应启用 TLS（通常 8883 端口）加密链路，用用户名密码或 X.509 客户端证书鉴权，并在 Broker 配置基于 Client ID 的 Topic ACL，限制每个设备可发布与订阅的范围。',
      en: 'MQTT does not mandate security. In production, enable TLS (typically port 8883), authenticate with username/password or X.509 client certificates, and enforce per-client Topic ACLs on the broker.',
    },
    analogy: { zh: 'TLS 是密封运钞车，认证是工牌，ACL 是只能进某些楼层的门禁。', en: 'TLS is the armored truck, authentication the badge, and ACL the keycard that only opens certain floors.' },
    details: {
      zh: [
        { h: '三层防护各自解决什么', p: 'TLS 防窃听与篡改；认证确认「你是谁」（用户名密码、客户端证书、MQTT 5 增强认证 SCRAM）；ACL 决定「你能做什么」，例如设备只能写 device/{自己的ID}/#。' },
        { h: '证书与端口', p: 'MQTTS 默认 8883，WebSocket over TLS 常用 443。设备端建议预置 CA 证书并校验主机名；资源极其受限的设备可使用 PSK 或轻量 TLS 库。' },
        { h: 'WebSocket 场景', p: '浏览器无法直接连 TCP 1883，需要通过 wss:// 连接 Broker 的 WebSocket 端口，并同样套用认证与 ACL。' },
      ],
      en: [
        { h: 'What each layer solves', p: 'TLS prevents eavesdropping and tampering; authentication proves who you are (username/password, X.509, or MQTT 5 enhanced auth such as SCRAM); ACLs define what you may do, e.g. a device may only write device/{its-own-id}/#.' },
        { h: 'Certificates and ports', p: 'MQTTS defaults to 8883 and secure WebSocket typically uses 443. Devices should ship with the CA certificate and verify hostnames; very constrained hardware can use PSK or lightweight TLS stacks.' },
        { h: 'Browser scenarios', p: 'Browsers cannot open raw TCP 1883, so they connect over wss:// to the broker’s WebSocket listener, with the same authentication and ACL rules applied.' },
      ],
    },
    pitfalls: {
      zh: ['不要在 URL 里写死生产密码并提交到前端代码，任何人都能查看。', '允许匿名 + 开放 # 订阅等于把整场内网数据公开，务必关闭。'],
      en: ['Never hardcode production credentials into frontend code; anyone can read them.', 'Anonymous access plus open # subscriptions exposes your whole fleet — disable both.'],
    },
    code: {
      lang: 'bash',
      label: { zh: '带认证与 TLS 的连接示例', en: 'Authenticated TLS connection example' },
      text: 'mosquitto_pub -h broker.example.com -p 8883 \\\n  --cafile ca.crt \\\n  -u "sensor-01" -P "$MQTT_PASSWORD" \\\n  -t "device/sensor-01/telemetry" -m \'{"temp":23.6}\' -q 1',
    },
  },
  {
    id: 'shared-sub', category: 'security', term: 'Shared Subscription', zhName: '共享订阅 (MQTT 5)',
    icon: 'layers', related: ['SUBSCRIBE', 'Broker'], seeAlso: ['broker', 'filter', 'qos'],
    def: {
      zh: 'MQTT 5.0 引入 $share/{group}/{filter} 语法：多个订阅者加入同一共享组后，Broker 在组内只把每条消息投递给其中一个成员，实现消费者横向扩展与负载均衡。',
      en: 'MQTT 5.0 introduces $share/{group}/{filter}: subscribers in the same group split messages so each message goes to exactly one member, enabling horizontal scaling of consumers.',
    },
    analogy: { zh: '一个客服团队共用一个工单队列，每张工单只分给一位值班员。', en: 'A support team sharing one ticket queue where each ticket goes to a single agent.' },
    details: {
      zh: [
        { h: '与普通订阅的区别', p: '普通订阅是扇出：每个订阅者都收到一份。共享订阅是竞争消费：同组内只有一个成员收到，组与组之间仍然各自扇出，因此可以同时做「多副本处理 + 多业务线消费」。' },
        { h: '分配策略与注意事项', p: '常见实现为轮询（round-robin）或随机，具体由 Broker 决定。由于消息可能落到不同实例，消费端不要依赖本地顺序；需要顺序时请用单实例或按设备 ID 分组。' },
      ],
      en: [
        { h: 'Versus normal subscriptions', p: 'Normal subscriptions fan out to every subscriber. Shared subscriptions compete within a group — one member gets each message — while different groups still each receive a copy, enabling both scaling and multiple pipelines.' },
        { h: 'Strategies and caveats', p: 'Brokers typically dispatch round-robin or randomly. Because messages land on different instances, do not rely on local ordering; use a single consumer or partition by device ID when order matters.' },
      ],
    },
    pitfalls: {
      zh: ['$share 是 MQTT 5 特性，3.1.1 客户端连接无法使用（EMQX 等也提供 3.1.1 扩展，但非标准）。', '共享订阅不等于消息队列的持久化，全组离线时消息仍可能丢失。'],
      en: ['$share is MQTT 5; pure 3.1.1 clients cannot use it (some brokers offer proprietary 3.1.1 extensions).', 'Shared subscriptions are not durable queues; with the whole group offline, messages can still be lost.'],
    },
    code: {
      lang: 'bash',
      label: { zh: '启动两个同组消费者', en: 'Start two consumers in one group' },
      text: '# terminal A\nmosquitto_sub -h localhost -V mqttv5 -t "$share/workers/sensors/#" -v\n\n# terminal B — messages are split between A and B\nmosquitto_sub -h localhost -V mqttv5 -t "$share/workers/sensors/#" -v',
    },
  },
]

export const GLOSSARY_CATEGORIES = ['architecture', 'topic', 'qos', 'session', 'security']

export function getTerm(id) {
  return GLOSSARY.find((g) => g.id === id)
}
