import React, { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { matchTopic } from '../data/packets.js'
import { Icon } from './Icons.jsx'

const TOPICS = [
  'home/living-room/temperature',
  'home/living-room/humidity',
  'home/bedroom/temperature',
  'home/kitchen/smoke',
  'factory/line-01/speed',
  'factory/line-01/temperature',
  'factory/line-02/speed',
  '$SYS/broker/clients/connected',
]

function buildTree() {
  const root = { id: '', label: 'root', depth: 0, children: [], parent: null }
  const map = { '': root }
  TOPICS.forEach((topic) => {
    const parts = topic.split('/')
    let parent = root
    parts.forEach((part, depth) => {
      const id = parts.slice(0, depth + 1).join('/')
      if (!map[id]) {
        map[id] = { id, label: part, depth: depth + 1, children: [], parent, topic: depth === parts.length - 1 ? topic : null }
        parent.children.push(map[id])
      }
      parent = map[id]
    })
  })

  const leaves = Object.values(map).filter((n) => n.children.length === 0 && n.depth > 0)
  leaves.forEach((leaf, i) => { leaf.y = 42 + i * 46 })
  const assignY = (node) => {
    if (node.children.length === 0) return node.y ?? 0
    node.y = node.children.reduce((sum, c) => sum + assignY(c), 0) / node.children.length
    return node.y
  }
  assignY(root)

  Object.values(map).forEach((n) => {
    n.x = n.children.length === 0 && n.depth > 0 ? 740 : 60 + n.depth * 170
    n.isLeaf = n.children.length === 0 && n.depth > 0
  })

  const links = Object.values(map).filter((n) => n.parent).map((n) => ({
    id: `${n.parent.id}>${n.id}`,
    from: n.parent,
    to: n,
    d: `M${n.parent.x + 12} ${n.parent.y} C ${(n.parent.x + n.x) / 2} ${n.parent.y}, ${(n.parent.x + n.x) / 2} ${n.y}, ${n.x - 12} ${n.y}`,
  }))

  return { root, nodes: Object.values(map), links, leaves, map }
}

export default function TopicTree() {
  const { t, lang } = useApp()
  const [filter, setFilter] = useState('home/+/temperature')
  const [publish, setPublish] = useState(null)
  const tree = useMemo(buildTree, [])

  const matchedTopics = useMemo(
    () => TOPICS.filter((topic) => matchTopic(filter.trim(), topic).matched),
    [filter]
  )

  const matchSet = useMemo(() => {
    const set = new Set()
    matchedTopics.forEach((topic) => {
      const parts = topic.split('/')
      for (let i = 0; i <= parts.length; i++) set.add(parts.slice(0, i).join('/'))
    })
    return set
  }, [matchedTopics])

  const publishPath = useMemo(() => {
    if (!publish) return null
    const chain = []
    let node = tree.map[publish.topic]
    while (node) { chain.unshift(node); node = node.parent }
    const d = chain.map((n, i) => {
      if (i === 0) return `M${n.x + 12} ${n.y}`
      const prev = chain[i - 1]
      return `C ${(prev.x + n.x) / 2} ${prev.y}, ${(prev.x + n.x) / 2} ${n.y}, ${n.x - 12} ${n.y}`
    }).join(' ')
    return { d, topic: publish.topic, key: publish.n }
  }, [publish, tree])

  return (
    <section className="section">
      <div className="section-head">
        <div className="eyebrow">{t.tree.tag}</div>
        <h2>{t.tree.title}</h2>
        <p>{t.tree.subtitle}</p>
      </div>

      <div className="panel tree-panel">
        <div className="tree-toolbar">
          <div className="field-group">
            <label htmlFor="tree-filter">{t.tree.filter}</label>
            <input id="tree-filter" className="text-input mono" value={filter} onChange={(e) => setFilter(e.target.value)} spellCheck="false" />
          </div>
          <div className="tree-stats">
            <span className="stat-badge mono">{matchedTopics.length} / {TOPICS.length} {t.tree.matched}</span>
            <span className="legend-item"><i className="legend-swatch swatch-cyan" />{t.tree.legendMatch}</span>
            <span className="legend-item"><i className="legend-swatch swatch-purple" />{t.tree.legendRoute}</span>
          </div>
        </div>

        <svg viewBox="0 0 880 420" className="tree-svg">
          <defs>
            <filter id="treeGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="3.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {tree.links.map((l) => (
            <path key={l.id} d={l.d} className={`tree-link ${matchSet.has(l.to.id) ? 'is-match' : ''}`} />
          ))}

          {tree.nodes.filter((n) => n.depth > 0).map((n) => (
            <g
              key={n.id}
              className={`tree-node ${matchSet.has(n.id) ? 'is-match' : ''} ${n.isLeaf ? 'is-leaf' : ''}`}
              onClick={() => n.isLeaf && setPublish({ topic: n.topic, n: (publish?.n || 0) + 1 })}
              role={n.isLeaf ? 'button' : undefined}
            >
              {n.isLeaf ? (
                <>
                  <circle cx={n.x} cy={n.y} r="7" className="tree-leaf-dot" />
                  <text x={n.x + 14} y={n.y + 4} className="tree-leaf-label mono">{n.label}</text>
                </>
              ) : (
                <>
                  <rect x={n.x - 46} y={n.y - 14} width="92" height="28" rx="9" className="tree-node-box" />
                  <text x={n.x} y={n.y + 4} textAnchor="middle" className="tree-node-label mono">{n.label}</text>
                </>
              )}
            </g>
          ))}

          <g className="tree-node">
            <rect x={tree.root.x - 46} y={tree.root.y - 14} width="92" height="28" rx="9" className="tree-node-box tree-node-box--root" />
            <text x={tree.root.x} y={tree.root.y + 4} textAnchor="middle" className="tree-node-label mono">MQTT</text>
          </g>

          {publishPath && (
            <g key={publishPath.key}>
              <path d={publishPath.d} className="tree-publish-path" />
              <circle r="7" className="tone-purple" filter="url(#treeGlow)">
                <animateMotion dur="1.5s" path={publishPath.d} fill="freeze" />
              </circle>
            </g>
          )}
        </svg>

        <div className="tree-footer">
          {publish ? (
            <span className="tree-publish-info mono"><Icon name="bolt" size={14} /> {t.tree.publish}: {publish.topic}</span>
          ) : (
            <span className="mono-dim">{t.tree.idle}</span>
          )}
        </div>
      </div>
    </section>
  )
}
