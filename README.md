# MQTT Flow Lab

[中文文档](./README.zh-CN.md) · [Live Demo](https://liudonghua123.github.io/mqtt-flow-lab/)

A multi-page, browser-based explainer for the MQTT publish / subscribe protocol. Follow control packets across nine interactive pages: run the full session simulator, watch animated message journeys and DUP retransmissions, explore a live topic tree, decode a PUBLISH byte by byte, and read deep dives on 19 core terms.

![MQTT Flow Lab preview](./docs/preview.png)

## Features

- **Multi-page SPA** — `react-router-dom` with `HashRouter` (gh-pages friendly), nine routes plus individual term pages, active-link highlighting and scroll reset on navigation.
- **End-to-end flow simulator** — animated topology with flying packet tokens, step-by-step or auto-play control, speed adjustment, timeline scrubbing and a live packet inspector.
- **Protocol-accurate sequences** — CONNECT / CONNACK, SUBSCRIBE / SUBACK, PUBLISH, PUBACK, PUBREC / PUBREL / PUBCOMP, PINGREQ / PINGRESP, plus optional Retained replay and Will message on abnormal disconnect.
- **Animated message journey** — six auto-looping scenes (TLS connect, subscriptions, publish, broker fan-out, per-leg PUBACK, retained replay) with `animateMotion` packets, pause / step / scene dots and a key insight per scene.
- **QoS 0 / 1 / 2 comparison + retransmission demo** — side-by-side sequence diagrams plus a playable PUBACK-loss / timeout / DUP=1 retry story with a switch to disable the loss.
- **Live topic tree** — topic levels drawn as an SVG tree; matching branches light up as you type a filter, clicking a leaf animates a routed publish path.
- **Bit-level packet anatomy + byte stream** — interactive fixed-header nibble, PUBLISH flags (DUP / QoS / RETAIN), Remaining Length varint encoding, and a full PUBLISH hex stream whose segments can be played one by one (QoS 0 / 1 toggle).
- **Rich glossary with detail pages** — 19 terms in 5 categories, each with a one-line definition, analogy, multi-paragraph deep dive, key fields, common pitfalls, runnable snippets, related-term cross links and previous / next navigation.
- **Preferences** — Chinese / English, system / light / dark theme, top / side navigation, persisted in `localStorage` and overridable via `?lang=en&theme=dark&nav=side`.
- **Responsive & animated** — pure SVG motion, zero emoji, reduced-motion friendly.

## Pages

| Route | Content |
| --- | --- |
| `#/` | Home: hero, five-step learning path, six explore cards, featured terms |
| `#/lab` | Interactive end-to-end flow simulator |
| `#/journey` | Six-scene animated message journey |
| `#/qos` | QoS 0/1/2 sequence comparison + DUP retransmission demo |
| `#/topics` | Wildcard matcher + live topic tree |
| `#/packet` | Packet anatomy + PUBLISH byte stream |
| `#/glossary` | Searchable / filterable glossary index |
| `#/glossary/:id` | Deep-dive page for a single term |
| `#/scenarios` | Use cases and production security checklist |

## Architecture

```text
src/
├── App.jsx                   # HashRouter, route table, shared lab config, footer
├── context/AppContext.jsx    # Language, theme, navigation position state
├── data/
│   ├── i18n.js               # zh / en copy dictionary
│   ├── packets.js            # Flow generator, topic matcher, packet metadata
│   └── glossary.js           # 19 rich bilingual glossary entries
├── pages/
│   ├── HomePage.jsx          # Learning path, explore cards, featured terms
│   ├── LabPage.jsx           # FlowLab wrapper
│   ├── JourneyPage.jsx       # Six-scene animated story (SVG animateMotion)
│   ├── QosPage.jsx           # QoS comparison + retransmission demo
│   ├── TopicsPage.jsx        # Matcher + topic tree
│   ├── PacketPage.jsx        # Anatomy + byte stream
│   ├── GlossaryPage.jsx      # Searchable glossary index
│   ├── TermPage.jsx          # Term deep dive, code block, pager
│   ├── ScenariosPage.jsx     # Use cases
│   └── NotFoundPage.jsx      # 404 route
├── components/
│   ├── Background.jsx        # Ambient animated gradient + grid
│   ├── Navbar.jsx            # Route-aware top / side navigation + preferences
│   ├── Hero.jsx              # Intro + live pulse topology
│   ├── FlowLab.jsx           # Simulation state machine & controls
│   ├── TopologyCanvas.jsx    # SVG nodes, lanes and in-flight packets
│   ├── PacketInspector.jsx   # Current step details + packet log
│   ├── QosCompare.jsx        # QoS sequence diagrams
│   ├── RetransmitDemo.jsx    # PUBACK loss / DUP retry animation
│   ├── TopicMatcher.jsx      # Wildcard matcher UI
│   ├── TopicTree.jsx         # SVG topic tree with routing animation
│   ├── PacketAnatomy.jsx     # Fixed header & varint inspector
│   ├── HexStream.jsx         # PUBLISH byte stream, segment by segment
│   ├── UseCases.jsx          # Scenarios & production security checklist
│   └── Icons.jsx             # Custom SVG icon & glyph set
└── styles/global.css         # Design tokens, themes, animations, responsive rules
```

The flow engine in `src/data/packets.js` is pure JavaScript: `buildFlow(config)` returns an ordered list of packet steps (direction, flags, fields, bilingual explanation). `FlowLab.jsx` drives playback with `requestAnimationFrame` and passes the active step plus eased progress to `TopologyCanvas.jsx`, which positions the packet token along a quadratic Bézier lane. Lab configuration lives in `App.jsx`, so the QoS page can switch the simulator's level and jump straight to `#/lab`.

## Tech Stack

Vite 6 + React 19 + react-router-dom 7, plain CSS with custom properties, handcrafted SVG motion. No UI framework, no charting runtime, no backend — everything runs client-side.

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

Enable **Settings → Pages → Build and deployment → Source: Deploy from a branch → gh-pages / root** if it is not already active. Because routing uses the URL hash, a static host needs no rewrite rules.

## Contributing

Issues and pull requests are welcome. Please keep copy bilingual (`zh` and `en` in `src/data/i18n.js`), keep new glossary terms in `src/data/glossary.js`, add a route in `App.jsx` and `ROUTES` in `Navbar.jsx` for new pages, and verify `npm run build` before submitting.

## License

[MIT](./LICENSE)
