import { useEffect, useState, useMemo } from 'react'

interface Feat {
  id: string
  name: string
  category: string
  prerequisite: string
  asiOptions: string[]
  asiAmount: number
  source: string
  description: string
  repeatable: boolean
}

const CATEGORY_ORDER = [
  'Origin',
  'General',
  'Fighting Style',
  'Epic Boon',
  'Dark Gift',
  'Species',
  'Dragonmark',
  'Other',
]

const CATEGORY_COLORS: Record<string, string> = {
  'Origin':        'bg-emerald-900/40 text-emerald-300 border-emerald-700/40',
  'General':       'bg-blue-900/40 text-blue-300 border-blue-700/40',
  'Fighting Style':'bg-orange-900/40 text-orange-300 border-orange-700/40',
  'Epic Boon':     'bg-purple-900/40 text-purple-300 border-purple-700/40',
  'Dark Gift':     'bg-red-900/40 text-red-300 border-red-700/40',
  'Species':       'bg-teal-900/40 text-teal-300 border-teal-700/40',
  'Dragonmark':    'bg-yellow-900/40 text-yellow-300 border-yellow-700/40',
  'Other':         'bg-gray-800/60 text-gray-400 border-gray-600/40',
}

const ASI_LABELS: Record<string, string> = {
  str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA',
}

function ASIBadges({ options, amount }: { options: string[]; amount: number }) {
  if (!options || options.length === 0) return <span className="text-gray-600 text-xs">None</span>
  if (options.length === 6) return (
    <span className="text-gray-400 text-xs">Any +{amount}</span>
  )
  return (
    <span className="flex flex-wrap gap-1">
      {options.map(o => (
        <span key={o} className="px-1.5 py-0.5 bg-gold/10 border border-gold/30 text-gold text-xs rounded font-display">
          {ASI_LABELS[o]} +{amount}
        </span>
      ))}
    </span>
  )
}

export default function FeatList() {
  const [feats, setFeats] = useState<Feat[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')
  const [filterSource, setFilterSource] = useState('All')
  const [filterASI, setFilterASI] = useState('All')
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/feats')
      .then(r => r.json())
      .then(data => { setFeats(data ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const categories = useMemo(() => {
    const cats = Array.from(new Set(feats.map(f => f.category)))
    return ['All', ...CATEGORY_ORDER.filter(c => cats.includes(c)), ...cats.filter(c => !CATEGORY_ORDER.includes(c))]
  }, [feats])

  const sources = useMemo(() => {
    return ['All', ...Array.from(new Set(feats.map(f => f.source))).sort()]
  }, [feats])

  const filtered = useMemo(() => {
    return feats.filter(f => {
      if (filterCategory !== 'All' && f.category !== filterCategory) return false
      if (filterSource !== 'All' && f.source !== filterSource) return false
      if (filterASI !== 'All') {
        if (filterASI === 'None' && f.asiOptions.length > 0) return false
        if (filterASI !== 'None' && !f.asiOptions.includes(filterASI.toLowerCase())) return false
      }
      if (search) {
        const q = search.toLowerCase()
        return (
          f.name.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q) ||
          f.prerequisite.toLowerCase().includes(q) ||
          f.source.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [feats, filterCategory, filterSource, filterASI, search])

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Controls */}
      <div className="bg-dark-surface border-b border-dark-border px-6 py-4">
        <div className="max-w-6xl mx-auto space-y-3">
          {/* Search */}
          <input
            type="text"
            placeholder="Search feats by name, description, source…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-dark-card border border-dark-border rounded px-4 py-2.5
                       text-gray-200 font-body text-sm placeholder-gray-600
                       focus:outline-none focus:border-gold/50"
          />
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {/* Category */}
            <div className="flex items-center gap-1.5">
              <span className="text-gray-500 font-body text-xs">Category:</span>
              <div className="flex flex-wrap gap-1">
                {categories.map(c => (
                  <button
                    key={c}
                    onClick={() => setFilterCategory(c)}
                    className={`px-2.5 py-1 rounded text-xs font-display transition-colors ${
                      filterCategory === c
                        ? 'bg-gold text-dark-bg'
                        : 'bg-dark-card text-gray-400 hover:text-gray-200 border border-dark-border'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            {/* Source */}
            <div className="flex items-center gap-2">
              <span className="text-gray-500 font-body text-xs whitespace-nowrap">Source:</span>
              <select
                value={filterSource}
                onChange={e => setFilterSource(e.target.value)}
                className="bg-dark-card border border-dark-border rounded px-2 py-1 text-gray-300 font-body text-xs
                           focus:outline-none focus:border-gold/50"
              >
                {sources.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {/* ASI filter */}
            <div className="flex items-center gap-2">
              <span className="text-gray-500 font-body text-xs whitespace-nowrap">Grants ASI:</span>
              <select
                value={filterASI}
                onChange={e => setFilterASI(e.target.value)}
                className="bg-dark-card border border-dark-border rounded px-2 py-1 text-gray-300 font-body text-xs
                           focus:outline-none focus:border-gold/50"
              >
                {['All','None','STR','DEX','CON','INT','WIS','CHA'].map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <span className="text-gray-600 font-body text-xs self-center ml-auto">
              {filtered.length} of {feats.length} feats
            </span>
          </div>
        </div>
      </div>

      {/* Feat list */}
      <div className="max-w-6xl mx-auto px-6 py-6">
        {loading ? (
          <p className="text-gray-500 font-body text-center py-20">Loading feats…</p>
        ) : filtered.length === 0 ? (
          <p className="text-gray-500 font-body text-center py-20">No feats match your filters.</p>
        ) : (
          <div className="space-y-2">
            {filtered.map(f => (
              <div
                key={f.id}
                className="bg-dark-card border border-dark-border rounded overflow-hidden"
              >
                {/* Row — always visible */}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-dark-surface/50 transition-colors"
                  onClick={() => setExpanded(expanded === f.id ? null : f.id)}
                >
                  {/* Category badge */}
                  <span className={`shrink-0 px-2 py-0.5 rounded border text-xs font-display ${CATEGORY_COLORS[f.category] ?? CATEGORY_COLORS['Other']}`}>
                    {f.category}
                  </span>

                  {/* Name + prereq */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-white font-display text-sm">{f.name}</span>
                      {f.repeatable && (
                        <span className="text-xs text-teal-400 font-body">↺ Repeatable</span>
                      )}
                      {f.prerequisite && (
                        <span className="text-gray-500 font-body text-xs truncate">· Req: {f.prerequisite}</span>
                      )}
                    </div>
                  </div>

                  {/* ASI */}
                  <div className="shrink-0 hidden sm:flex items-center">
                    <ASIBadges options={f.asiOptions} amount={f.asiAmount} />
                  </div>

                  {/* Source — small */}
                  <span className="shrink-0 text-gray-600 font-body text-xs hidden md:block max-w-[180px] truncate text-right">
                    {f.source}
                  </span>

                  <span className="text-gray-600 text-sm shrink-0">{expanded === f.id ? '▲' : '▼'}</span>
                </div>

                {/* Expanded panel */}
                {expanded === f.id && (
                  <div className="border-t border-dark-border bg-dark-bg/50 px-5 py-4">
                    {/* Meta row */}
                    <div className="flex flex-wrap gap-4 mb-4 text-sm font-body">
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Source</span>
                        <span className="text-gray-200">{f.source}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Category</span>
                        <span className="text-gray-200">{f.category}</span>
                      </div>
                      {f.prerequisite && (
                        <div>
                          <span className="text-gray-500 text-xs block mb-0.5">Prerequisite</span>
                          <span className="text-yellow-300">{f.prerequisite}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Ability Score Improvement</span>
                        <ASIBadges options={f.asiOptions} amount={f.asiAmount} />
                      </div>
                      {f.repeatable && (
                        <div>
                          <span className="text-gray-500 text-xs block mb-0.5">Repeatable</span>
                          <span className="text-teal-400">Yes</span>
                        </div>
                      )}
                    </div>
                    {/* Description */}
                    <div>
                      <span className="text-gray-500 text-xs block mb-1.5">Description</span>
                      <div className="text-gray-200 font-body text-sm leading-relaxed whitespace-pre-line">
                        {f.description}
                      </div>
                    </div>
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
