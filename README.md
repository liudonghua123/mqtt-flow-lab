# MQTT Flow Lab

[中文文档](./README.zh-CN.md) · [Live Demo](https://liudonghua123.github.io/mqtt-flow-lab/)

An interactive, browser-based explainer for the MQTT publish / subscribe protocol. Watch control packets travel between a Publisher, a Broker and a Subscriber, compare QoS 0/1/2 handshakes, inspect the fixed header bit by bit, and look up 19 core terms.

![MQTT Flow Lab preview](./docs/preview.png)

## Features

- **End-to-end flow simulator** — animated topology with flying packet tokens, step-by-step or auto-play control, speed adjustment, timeline scrubbing and a live packet inspector.
- **Protocol-accurate sequences** — CONNECT / CONNACK, SUBSCRIBE / SUBACK, PUBLISH, PUBACK, PUBREC / PUBREL / PUBCOMP, PINGREQ / PINGRESP, plus optional Retained replay and Will message on abnormal disconnect.
- **QoS 0 / 1 / 2 comparison** — sequence diagrams side by side; clicking a card switches the live simulator.
- **Wildcard topic matcher** — live `+` / `#` matching with level-by-level breakdown and `$SYS/` rule handling.
- **Bit-level packet anatomy** — interactive fixed-header nibble, PUBLISH flags (DUP / QoS / RETAIN) and Remaining Length varint encoding.
- **Searchable glossary** — 19 terms across 5 categories with definitions, plain analogies and related packets.
- **Preferences** — Chinese / English, system / light / dark theme, top / side navigation, persisted in `localStorage` and overridable via `?lang=en&theme=dark&nav=side`.
- **Responsive & animated** — pure SVG motion, zero emoji, reduced-motion friendly.

## Architecture

```text
src/
├── App.jsx                   # Section composition, scroll spy, shared lab config
├── context/AppContext.jsx    # Language, theme, navigation position state
├── data/
│   ├── i18n.js               # zh / en copy dictionary
│   ├── packets.js            # Flow generator, topic matcher, packet metadata
│   └── glossary.js           # 19 bilingual glossary entries
├── components/
│   ├── Background.jsx        # Ambient animated gradient + grid
│   ├── Navbar.jsx            # Top / side navigation + preferences popover
│   ├── Hero.jsx              # Intro + live pulse topology
│   ├── FlowLab.jsx           # Simulation state machine & controls
│   ├── TopologyCanvas.jsx    # SVG nodes, lanes and in-flight packets
│   ├── PacketInspector.jsx   # Current step details + packet log
│   ├── QosCompare.jsx        # QoS sequence diagrams
│   ├── TopicMatcher.jsx      # Wildcard matcher UI
│   ├── PacketAnatomy.jsx     # Fixed header & varint inspector
│   ├── Glossary.jsx          # Searchable term cards
│   ├── UseCases.jsx          # Scenarios & production security checklist
│   └── Icons.jsx             # Custom SVG icon & glyph set
└── styles/global.css         # Design tokens, themes, animations, responsive rules
```

The flow engine in `src/data/packets.js` is pure JavaScript: `buildFlow(config)` returns an ordered list of packet steps (direction, flags, fields, bilingual explanation). `FlowLab.jsx` drives playback with `requestAnimationFrame` and passes the active step plus eased progress to `TopologyCanvas.jsx`, which positions the packet token along a quadratic Bézier lane.

## Tech Stack

Vite 6 + React 19, plain CSS with custom properties, handcrafted SVG motion. No UI framework, no charting runtime, no backend — everything runs client-side.

## Getting Started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to dist/
npm run preview  # preview the production build
```

## Deployment

`.github/workflows/deploy.yml` builds on every push to `main` and pushes `dist/` to the `gh-pages` branch via `peaceiris/actions-gh-pages@v4`.

Vite's `base` defaults to `/mqtt-flow-lab/` for GitHub project pages. For a custom domain or user site, set the repository variable `VITE_BASE=/` (or pass `VITE_BASE=/your-path/`).

Enable **Settings → Pages → Build and deployment → Source: Deploy from a branch → gh-pages / root** if it is not already active.

## Contributing

Issues and pull requests are welcome. Please keep copy bilingual (`zh` and `en` in `src/data/i18n.js`), keep new glossary terms in `src/data/glossary.js`, and verify `npm run build` before submitting.

## License

[MIT](./LICENSE)
