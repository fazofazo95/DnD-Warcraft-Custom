import { useEffect, useState, useMemo } from 'react'

interface ClassFeature {
  name: string
  level?: string
  description: string
}

interface SubclassInfo {
  name: string
  description: string
  features: ClassFeature[]
}

interface LevelData {
  level: number
  pb: number
  extras: Record<string, string>
}

interface ClassInfo {
  name: string
  baseClass: string
  subclasses: SubclassInfo[]
  armor: string
  description: string
  features: ClassFeature[]
  source: string
  isCaster: boolean
  spellcastingAbility: string
  progressionColumns: string[]
  progression: LevelData[]
}

const SOURCE_SHORT: Record<string, string> = {
  "Player's Handbook (2024)": 'PHB 2024',
  'World of Warcraft Gameplay Expansion': 'WoW',
}

export default function ClassList() {
  const [classes, setClasses] = useState<ClassInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterSource, setFilterSource] = useState('All')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [activeSubclass, setActiveSubclass] = useState<Record<string, number>>({})

  useEffect(() => {
    fetch('/api/classes')
      .then(r => r.json())
      .then(data => { setClasses(data ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const sources = useMemo(() => {
    return ['All', ...Array.from(new Set(classes.map(c => c.source))).sort()]
  }, [classes])

  const filtered = useMemo(() => {
    return classes.filter(c => {
      if (filterSource !== 'All' && c.source !== filterSource) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          c.name.toLowerCase().includes(q) ||
          c.baseClass.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.subclasses.some(s => s.name.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [classes, filterSource, search])

  function getActiveSubclass(className: string) {
    return activeSubclass[className] ?? 0
  }

  function setSubclassTab(className: string, idx: number) {
    setActiveSubclass(prev => ({ ...prev, [className]: idx }))
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Controls */}
      <div className="bg-dark-surface border-b border-dark-border px-6 py-4">
        <div className="max-w-6xl mx-auto space-y-3">
          <input
            type="text"
            placeholder="Search classes by name, specialization…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-dark-card border border-dark-border rounded px-4 py-2.5
                       text-gray-200 font-body text-sm placeholder-gray-600
                       focus:outline-none focus:border-gold/50"
          />
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-gray-500 font-body text-xs whitespace-nowrap">Source:</span>
              <div className="flex flex-wrap gap-1">
                {sources.map(s => (
                  <button
                    key={s}
                    onClick={() => setFilterSource(s)}
                    className={`px-2.5 py-1 rounded text-xs font-display transition-colors ${
                      filterSource === s
                        ? 'bg-gold text-dark-bg'
                        : 'bg-dark-card text-gray-400 hover:text-gray-200 border border-dark-border'
                    }`}
                  >
                    {s === 'All' ? 'All' : (SOURCE_SHORT[s] ?? s)}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-gray-600 font-body text-xs ml-auto">
              {filtered.length} of {classes.length} classes
            </span>
          </div>
        </div>
      </div>

      {/* Class list */}
      <div className="max-w-6xl mx-auto px-6 py-6">
        {loading ? (
          <p className="text-gray-500 font-body text-center py-20">Loading classes…</p>
        ) : filtered.length === 0 ? (
          <p className="text-gray-500 font-body text-center py-20">No classes match your filters.</p>
        ) : (
          <div className="space-y-2">
            {filtered.map(c => (
              <div
                key={c.name}
                className="bg-dark-card border border-dark-border rounded overflow-hidden"
              >
                {/* Row */}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-dark-surface/50 transition-colors"
                  onClick={() => setExpanded(expanded === c.name ? null : c.name)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-white font-display text-sm">{c.name}</span>
                      <span className="text-gray-500 font-body text-xs">· {c.baseClass}</span>
                      {c.isCaster && c.spellcastingAbility && (
                        <span className="px-1.5 py-0.5 rounded text-xs font-display bg-blue-900/40 text-blue-300 border border-blue-700/40">
                          {c.spellcastingAbility} Spellcaster
                        </span>
                      )}
                    </div>
                    {c.subclasses.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {c.subclasses.map((s, i) => (
                          <span key={s.name}>
                            <span className="text-xs text-gold/70 font-body">{s.name}</span>
                            {i < c.subclasses.length - 1 && (
                              <span className="text-gray-600 text-xs mx-1">/</span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <span className={`shrink-0 px-2 py-0.5 rounded border text-xs font-display hidden sm:block ${
                    c.source === "Player's Handbook (2024)"
                      ? 'bg-indigo-900/40 text-indigo-300 border-indigo-700/40'
                      : 'bg-yellow-900/30 text-yellow-300 border-yellow-700/40'
                  }`}>
                    {SOURCE_SHORT[c.source] ?? c.source}
                  </span>

                  <span className="text-gray-600 text-sm shrink-0">{expanded === c.name ? '▲' : '▼'}</span>
                </div>

                {/* Expanded panel */}
                {expanded === c.name && (
                  <div className="border-t border-dark-border bg-dark-bg/50 px-5 py-4">
                    {/* Meta row */}
                    <div className="flex flex-wrap gap-4 mb-4 text-sm font-body">
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Base Class</span>
                        <span className="text-gray-200">{c.baseClass}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Armor</span>
                        <span className="text-gray-200">{c.armor}</span>
                      </div>
                      {c.isCaster && (
                        <div>
                          <span className="text-gray-500 text-xs block mb-0.5">Spellcasting</span>
                          <span className="text-blue-300">{c.spellcastingAbility}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Source</span>
                        <span className="text-gray-400">{c.source}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-300 font-body text-sm leading-relaxed mb-5">{c.description}</p>

                    {/* Level Progression Table */}
                    {c.progression && c.progression.length > 0 && (
                      <div className="mb-6">
                        <span className="text-gray-500 text-xs block mb-2">Level Progression</span>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs font-body border-collapse">
                            <thead>
                              <tr className="border-b border-dark-border">
                                <th className="text-left text-gray-500 py-1.5 pr-3 font-normal">Level</th>
                                <th className="text-left text-gray-500 py-1.5 pr-3 font-normal">PB</th>
                                {c.progressionColumns.map(col => (
                                  <th key={col} className="text-left text-gray-500 py-1.5 pr-3 font-normal">{col}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {c.progression.map(row => (
                                <tr key={row.level} className="border-b border-dark-border/40 hover:bg-dark-surface/30">
                                  <td className="py-1 pr-3 text-gold font-display">{row.level}</td>
                                  <td className="py-1 pr-3 text-gray-400">+{row.pb}</td>
                                  {c.progressionColumns.map(col => (
                                    <td key={col} className="py-1 pr-3 text-gray-300">{row.extras[col] ?? '—'}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Class Features */}
                    <div className="mb-6">
                      <span className="text-gray-500 text-xs block mb-2">Class Features</span>
                      <div className="space-y-2">
                        {c.features.map(f => (
                          <div key={f.name} className="bg-dark-surface rounded px-3 py-2.5">
                            <div className="flex items-baseline gap-2 mb-1">
                              <span className="text-gold font-display text-sm">{f.name}</span>
                              {f.level && (
                                <span className="text-gray-500 font-body text-xs">Level {f.level}</span>
                              )}
                            </div>
                            <p className="text-gray-300 font-body text-sm leading-relaxed whitespace-pre-line">
                              {f.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Subclasses / Specializations */}
                    {c.subclasses.length > 0 && (
                      <div>
                        <span className="text-gray-500 text-xs block mb-2">Specializations</span>

                        {/* Tabs */}
                        <div className="flex flex-wrap gap-1 mb-3 border-b border-dark-border pb-2">
                          {c.subclasses.map((s, idx) => (
                            <button
                              key={s.name}
                              onClick={() => setSubclassTab(c.name, idx)}
                              className={`px-3 py-1.5 rounded-t text-xs font-display transition-colors ${
                                getActiveSubclass(c.name) === idx
                                  ? 'bg-gold text-dark-bg'
                                  : 'bg-dark-surface text-gray-400 hover:text-gray-200 border border-dark-border'
                              }`}
                            >
                              {s.name}
                            </button>
                          ))}
                        </div>

                        {/* Active subclass content */}
                        {(() => {
                          const sub = c.subclasses[getActiveSubclass(c.name)]
                          if (!sub) return null
                          return (
                            <div className="bg-dark-surface/60 rounded border border-dark-border/50 p-4">
                              <p className="text-gray-300 font-body text-sm leading-relaxed mb-3 italic">
                                {sub.description}
                              </p>
                              <div className="space-y-2">
                                {sub.features.map(f => (
                                  <div key={f.name} className="bg-dark-bg/60 rounded px-3 py-2.5">
                                    <div className="flex items-baseline gap-2 mb-1">
                                      <span className="text-crimson font-display text-sm">{f.name}</span>
                                      {f.level && (
                                        <span className="text-gray-500 font-body text-xs">Level {f.level}</span>
                                      )}
                                    </div>
                                    <p className="text-gray-300 font-body text-sm leading-relaxed whitespace-pre-line">
                                      {f.description}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        })()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
