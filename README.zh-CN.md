# MQTT Flow Lab — 交互式 MQTT 协议实验室

[English](./README.md) · [在线演示](https://liudonghua123.github.io/mqtt-flow-lab/)

一个多页面的 MQTT 发布 / 订阅协议科普站。九个交互页面串起完整学习路径：跑通全流程演练、观看消息旅程与 DUP 重传动画、点亮动态主题树、逐字节拆解 PUBLISH 报文，并深入阅读 19 个核心术语。

![MQTT Flow Lab 预览](./docs/preview.png)

## 功能特性

- **多页面单页应用** — `react-router-dom` + `HashRouter`（适配 gh-pages），九个路由外加独立术语详情页，导航高亮与切换自动回顶。
- **全流程交互演练** — 动态拓扑与飞行报文，支持自动播放 / 单步、倍速、时间轴跳转与实时报文观察器。
- **贴合规范的报文时序** — CONNECT / CONNACK、SUBSCRIBE / SUBACK、PUBLISH、PUBACK、PUBREC / PUBREL / PUBCOMP、PINGREQ / PINGRESP；可开启 Retain 保留消息回放，以及异常掉线触发的 Will 遗嘱消息。
- **消息旅程动画** — 六个自动循环场景（TLS 建连、订阅声明、发布、Broker 扇出、按链路 PUBACK、保留值回放），报文沿 `animateMotion` 飞行，支持暂停 / 下一幕 / 场景点与逐幕要点解读。
- **QoS 0 / 1 / 2 对比 + 重传演示** — 并排时序图，加上可播放的 PUBACK 丢失 / 超时 / DUP=1 重传剧情，可关闭「丢包」开关对照。
- **动态主题树** — 主题层级画成 SVG 树；输入过滤器即时点亮匹配分支，点击叶子节点播放消息路由路径动画。
- **位级报文解剖 + 字节流** — 交互式固定头首字节、PUBLISH 的 DUP / QoS / RETAIN 标志、剩余长度 Varint 编码，以及可逐段播放的完整 PUBLISH 十六进制字节流（QoS 0 / 1 切换）。
- **术语库与深度详情页** — 5 个分类共 19 个术语，每条含一句话定义、直观类比、多段深入解读、关键字段、常见误区、可复制示例代码、相关术语跳转与上一篇 / 下一篇。
- **界面偏好** — 中 / 英双语、跟随系统 / 浅色 / 深色主题、顶部 / 左侧导航栏；保存在 `localStorage`，也支持 `?lang=zh&theme=dark&nav=side` 链接参数。
- **动效优先与响应式** — 纯 SVG 动效与动态浅色背景，不使用 emoji，尊重系统减少动效设置。

## 页面一览

| 路由 | 内容 |
| --- | --- |
| `#/` | 首页：Hero、五步学习路径、六张探索卡片、术语精选 |
| `#/lab` | 端到端交互演练场 |
| `#/journey` | 六幕消息旅程动画 |
| `#/qos` | QoS 0/1/2 时序对比 + DUP 重传演示 |
| `#/topics` | 通配符匹配器 + 动态主题树 |
| `#/packet` | 报文解剖 + PUBLISH 字节流 |
| `#/glossary` | 可搜索 / 可筛选的术语库 |
| `#/glossary/:id` | 单个术语的深度解读页 |
| `#/scenarios` | 应用场景与上线安全清单 |

## 项目结构

```text
src/
├── App.jsx                   # HashRouter、路由表、演练场共享配置、页脚
├── context/AppContext.jsx    # 语言、主题、导航栏位置状态
├── data/
│   ├── i18n.js               # 中英双语文案字典
│   ├── packets.js            # 流程生成器、主题匹配器、报文元数据
│   └── glossary.js           # 19 条富内容双语术语
├── pages/
│   ├── HomePage.jsx          # 学习路径、探索卡片、术语精选
│   ├── LabPage.jsx           # 演练场容器
│   ├── JourneyPage.jsx       # 六幕动画故事（SVG animateMotion）
│   ├── QosPage.jsx           # QoS 对比 + 重传演示
│   ├── TopicsPage.jsx        # 匹配器 + 主题树
│   ├── PacketPage.jsx        # 报文解剖 + 字节流
│   ├── GlossaryPage.jsx      # 术语库索引
│   ├── TermPage.jsx          # 术语详情、代码块、翻页
│   ├── ScenariosPage.jsx     # 应用场景
│   └── NotFoundPage.jsx      # 404 页面
├── components/
│   ├── Background.jsx        # 动态渐变光斑与网格背景
│   ├── Navbar.jsx            # 路由感知的顶部 / 左侧导航与设置面板
│   ├── Hero.jsx              # 首屏与实时协议脉冲拓扑
│   ├── FlowLab.jsx           # 演练场状态机与控制区
│   ├── TopologyCanvas.jsx    # SVG 节点、链路与飞行报文
│   ├── PacketInspector.jsx   # 当前步骤详情与报文日志
│   ├── QosCompare.jsx        # QoS 时序对比图
│   ├── RetransmitDemo.jsx    # PUBACK 丢失 / DUP 重传动画
│   ├── TopicMatcher.jsx      # 通配符匹配界面
│   ├── TopicTree.jsx         # 带路由动画的 SVG 主题树
│   ├── PacketAnatomy.jsx     # 固定头与 Varint 解剖
│   ├── HexStream.jsx         # PUBLISH 字节流逐段演示
│   ├── UseCases.jsx          # 场景与安全清单
│   └── Icons.jsx             # 自绘 SVG 图标集
└── styles/global.css         # 设计变量、主题、动效与响应式规则
```

`src/data/packets.js` 中的流程引擎是纯函数：`buildFlow(config)` 按序生成报文步骤（方向、标志位、关键字段、双语解释）。`FlowLab.jsx` 通过 `requestAnimationFrame` 驱动播放进度，把当前步骤与进度交给 `TopologyCanvas.jsx`，后者沿二次贝塞尔链路计算报文位置。演练场配置提升到 `App.jsx`，因此 QoS 页可以直接切换等级并跳转到 `#/lab`。

## 技术栈

Vite 6 + React 19 + react-router-dom 7，纯 CSS 变量与自定义 SVG 动效；无 UI 组件库、无后端，完全静态客户端运行。

## 本地开发

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 输出到 dist/
npm run preview  # 预览生产构建
```

## 部署

`.github/workflows/deploy.yml` 在每次推送到 `main` 时执行构建，并通过 `peaceiris/actions-gh-pages@v4` 将 `dist/` 推送到 `gh-pages` 分支。

Vite 的 `base` 默认为 `/mqtt-flow-lab/`（适配 GitHub 项目站点）。若使用自定义域名或用户站点，可将仓库变量 `VITE_BASE` 设为 `/`（或指定子路径）。如未自动开启，请在仓库 **Settings → Pages** 中选择 Source 为 `Deploy from a branch`，分支 `gh-pages`、`/ (root)`。由于路由使用 URL hash，静态托管无需配置重写规则。

## 参与贡献

欢迎提交 Issue 与 Pull Request。文案请保持中英双语同步（见 `src/data/i18n.js`），新增术语请写入 `src/data/glossary.js`，新增页面需同时在 `App.jsx` 与 `Navbar.jsx` 的 `ROUTES` 注册，提交前确认 `npm run build` 通过。

## 开源协议

[MIT](./LICENSE)
