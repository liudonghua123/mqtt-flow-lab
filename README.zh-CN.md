# MQTT Flow Lab — 交互式 MQTT 协议实验室

[English](./README.md) · [在线演示](https://liudonghua123.github.io/mqtt-flow-lab/)

一个运行在浏览器里的 MQTT 发布 / 订阅协议科普站。用动态拓扑观察控制报文在发布者、Broker 与订阅者之间往返，对比 QoS 0/1/2 握手，按位拆解固定头，并查阅 19 个核心术语。

![MQTT Flow Lab 预览](./docs/preview.png)

## 功能特性

- **全流程交互演练** — 动态拓扑与飞行报文，支持自动播放 / 单步、倍速、时间轴跳转与实时报文观察器。
- **贴合规范的报文时序** — CONNECT / CONNACK、SUBSCRIBE / SUBACK、PUBLISH、PUBACK、PUBREC / PUBREL / PUBCOMP、PINGREQ / PINGRESP；可开启 Retain 保留消息回放，以及异常掉线触发的 Will 遗嘱消息。
- **QoS 0 / 1 / 2 对比** — 并排展示时序图，点击卡片即可联动切换演练场的 QoS 等级。
- **主题通配符匹配器** — 实时验证 `+` / `#` 匹配结果、逐层拆解与 `$SYS/` 特殊规则。
- **位级报文解剖** — 交互式固定头首字节、PUBLISH 的 DUP / QoS / RETAIN 标志与剩余长度 Varint 编码演示。
- **可搜索术语表** — 5 个分类共 19 个术语，含定义、直观类比与关联报文。
- **界面偏好** — 中 / 英双语、跟随系统 / 浅色 / 深色主题、顶部 / 左侧导航栏；保存在 `localStorage`，也支持 `?lang=zh&theme=dark&nav=side` 链接参数。
- **动效优先与响应式** — 纯 SVG 动效与动态浅色背景，不使用 emoji，尊重系统减少动效设置。

## 项目结构

```text
src/
├── App.jsx                   # 页面编排、滚动高亮、演练场共享配置
├── context/AppContext.jsx    # 语言、主题、导航栏位置状态
├── data/
│   ├── i18n.js               # 中英双语文案字典
│   ├── packets.js            # 流程生成器、主题匹配器、报文元数据
│   └── glossary.js           # 19 条双语术语
├── components/
│   ├── Background.jsx        # 动态渐变光斑与网格背景
│   ├── Navbar.jsx            # 顶部 / 左侧导航与设置面板
│   ├── Hero.jsx              # 首屏与实时协议脉冲拓扑
│   ├── FlowLab.jsx           # 演练场状态机与控制区
│   ├── TopologyCanvas.jsx    # SVG 节点、链路与飞行报文
│   ├── PacketInspector.jsx   # 当前步骤详情与报文日志
│   ├── QosCompare.jsx        # QoS 时序对比图
│   ├── TopicMatcher.jsx      # 通配符匹配界面
│   ├── PacketAnatomy.jsx     # 固定头与 Varint 解剖
│   ├── Glossary.jsx          # 术语搜索与卡片
│   ├── UseCases.jsx          # 场景与安全清单
│   └── Icons.jsx             # 自绘 SVG 图标集
└── styles/global.css         # 设计变量、主题、动效与响应式规则
```

`src/data/packets.js` 中的流程引擎是纯函数：`buildFlow(config)` 按序生成报文步骤（方向、标志位、关键字段、双语解释）。`FlowLab.jsx` 通过 `requestAnimationFrame` 驱动播放进度，把当前步骤与进度交给 `TopologyCanvas.jsx`，后者沿二次贝塞尔链路计算报文位置。

## 技术栈

Vite 6 + React 19，纯 CSS 变量与自定义 SVG 动效；无 UI 组件库、无后端，完全静态客户端运行。

## 本地开发

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 输出到 dist/
npm run preview  # 预览生产构建
```

## 部署

`.github/workflows/deploy.yml` 在每次推送到 `main` 时执行构建，并通过 `peaceiris/actions-gh-pages@v4` 将 `dist/` 推送到 `gh-pages` 分支。

Vite 的 `base` 默认为 `/mqtt-flow-lab/`（适配 GitHub 项目站点）。若使用自定义域名或用户站点，可将仓库变量 `VITE_BASE` 设为 `/`（或指定子路径）。如未自动开启，请在仓库 **Settings → Pages** 中选择 Source 为 `Deploy from a branch`，分支 `gh-pages`、`/ (root)`。

## 参与贡献

欢迎提交 Issue 与 Pull Request。文案请保持中英双语同步（见 `src/data/i18n.js`），新增术语请写入 `src/data/glossary.js`，提交前确认 `npm run build` 通过。

## 开源协议

[MIT](./LICENSE)
