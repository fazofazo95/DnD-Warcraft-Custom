import { useEffect, useState, useMemo } from 'react'

interface RaceTrait {
  name: string
  description: string
}

interface RaceLineage {
  name: string
  description: string
}

interface RaceInfo {
  name: string
  faction: string
  creatureType: string
  size: string
  speed: number
  description: string
  traits: RaceTrait[]
  lineages?: RaceLineage[]
  source: string
}

const FACTION_COLORS: Record<string, string> = {
  'Alliance':          'bg-blue-900/40 text-blue-300 border-blue-700/40',
  'Horde':             'bg-red-900/40 text-red-300 border-red-700/40',
  'Alliance or Horde': 'bg-purple-900/40 text-purple-300 border-purple-700/40',
  'Neutral':           'bg-gray-800/60 text-gray-400 border-gray-600/40',
}

const TYPE_COLORS: Record<string, string> = {
  'Humanoid': 'bg-emerald-900/40 text-emerald-300 border-emerald-700/40',
  'Undead':   'bg-violet-900/40 text-violet-300 border-violet-700/40',
  'Dragon':   'bg-orange-900/40 text-orange-300 border-orange-700/40',
  'Construct':'bg-yellow-900/40 text-yellow-300 border-yellow-700/40',
}

function factionBadge(faction: string) {
  const cls = FACTION_COLORS[faction] ?? FACTION_COLORS['Neutral']
  return `shrink-0 px-2 py-0.5 rounded border text-xs font-display ${cls}`
}

function typeBadge(type: string) {
  const cls = TYPE_COLORS[type] ?? TYPE_COLORS['Humanoid']
  return `shrink-0 px-2 py-0.5 rounded border text-xs font-display ${cls}`
}

export default function RaceList() {
  const [races, setRaces] = useState<RaceInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterFaction, setFilterFaction] = useState('All')
  const [filterType, setFilterType] = useState('All')
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/races')
      .then(r => r.json())
      .then(data => { setRaces(data ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const factions = useMemo(() => {
    return ['All', ...Array.from(new Set(races.map(r => r.faction))).sort()]
  }, [races])

  const types = useMemo(() => {
    return ['All', ...Array.from(new Set(races.map(r => r.creatureType))).sort()]
  }, [races])

  const filtered = useMemo(() => {
    return races.filter(r => {
      if (filterFaction !== 'All' && r.faction !== filterFaction) return false
      if (filterType !== 'All' && r.creatureType !== filterType) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          r.name.toLowerCase().includes(q) ||
          r.faction.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.traits.some(t => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [races, filterFaction, filterType, search])

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Controls */}
      <div className="bg-dark-surface border-b border-dark-border px-6 py-4">
        <div className="max-w-6xl mx-auto space-y-3">
          <input
            type="text"
            placeholder="Search races by name, faction, trait…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-dark-card border border-dark-border rounded px-4 py-2.5
                       text-gray-200 font-body text-sm placeholder-gray-600
                       focus:outline-none focus:border-gold/50"
          />
          <div className="flex flex-wrap gap-4">
            {/* Faction filter */}
            <div className="flex items-center gap-2">
              <span className="text-gray-500 font-body text-xs">Faction:</span>
              <div className="flex flex-wrap gap-1">
                {factions.map(f => (
                  <button
                    key={f}
                    onClick={() => setFilterFaction(f)}
                    className={`px-2.5 py-1 rounded text-xs font-display transition-colors ${
                      filterFaction === f
                        ? 'bg-gold text-dark-bg'
                        : 'bg-dark-card text-gray-400 hover:text-gray-200 border border-dark-border'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            {/* Type filter */}
            <div className="flex items-center gap-2">
              <span className="text-gray-500 font-body text-xs">Type:</span>
              <div className="flex flex-wrap gap-1">
                {types.map(t => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-2.5 py-1 rounded text-xs font-display transition-colors ${
                      filterType === t
                        ? 'bg-gold text-dark-bg'
                        : 'bg-dark-card text-gray-400 hover:text-gray-200 border border-dark-border'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-gray-600 font-body text-xs self-center ml-auto">
              {filtered.length} of {races.length} races
            </span>
          </div>
        </div>
      </div>

      {/* Race list */}
      <div className="max-w-6xl mx-auto px-6 py-6">
        {loading ? (
          <p className="text-gray-500 font-body text-center py-20">Loading races…</p>
        ) : filtered.length === 0 ? (
          <p className="text-gray-500 font-body text-center py-20">No races match your filters.</p>
        ) : (
          <div className="space-y-2">
            {filtered.map(race => (
              <div
                key={race.name}
                className="bg-dark-card border border-dark-border rounded overflow-hidden"
              >
                {/* Row */}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-dark-surface/50 transition-colors"
                  onClick={() => setExpanded(expanded === race.name ? null : race.name)}
                >
                  <span className={factionBadge(race.faction)}>{race.faction}</span>
                  <span className={typeBadge(race.creatureType)}>{race.creatureType}</span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-white font-display text-sm">{race.name}</span>
                      <span className="text-gray-500 font-body text-xs">· {race.size} · {race.speed} ft</span>
                    </div>
                  </div>

                  <span className="shrink-0 text-gray-600 font-body text-xs hidden sm:block">
                    {race.traits.length} traits
                  </span>

                  <span className="text-gray-600 text-sm shrink-0">{expanded === race.name ? '▲' : '▼'}</span>
                </div>

                {/* Expanded panel */}
                {expanded === race.name && (
                  <div className="border-t border-dark-border bg-dark-bg/50 px-5 py-4">
                    {/* Meta row */}
                    <div className="flex flex-wrap gap-4 mb-4 text-sm font-body">
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Faction</span>
                        <span className="text-gray-200">{race.faction}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Type</span>
                        <span className="text-gray-200">{race.creatureType}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Size</span>
                        <span className="text-gray-200">{race.size}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Speed</span>
                        <span className="text-gray-200">{race.speed} ft</span>
                      </div>
                      <div>
                        <span className="text-gray-500 text-xs block mb-0.5">Source</span>
                        <span className="text-gray-400">{race.source}</span>
                      </div>
                    </div>

                    {/* Lore */}
                    <p className="text-gray-300 font-body text-sm leading-relaxed mb-4">{race.description}</p>

                    {/* Traits */}
                    <div className="mb-4">
                      <span className="text-gray-500 text-xs block mb-2">Racial Traits</span>
                      <div className="space-y-2">
                        {race.traits.map(t => (
                          <div key={t.name} className="bg-dark-surface rounded px-3 py-2.5">
                            <span className="text-gold font-display text-sm block mb-0.5">{t.name}</span>
                            <p className="text-gray-300 font-body text-sm leading-relaxed">{t.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Lineages */}
                    {race.lineages && race.lineages.length > 0 && (
                      <div>
                        <span className="text-gray-500 text-xs block mb-2">Lineages / Variants</span>
                        <div className="space-y-2">
                          {race.lineages.map(l => (
                            <div key={l.name} className="bg-dark-surface rounded px-3 py-2.5">
                              <span className="text-crimson font-display text-sm block mb-0.5">{l.name}</span>
                              <p className="text-gray-300 font-body text-sm leading-relaxed">{l.description}</p>
                            </div>
                          ))}
                        </div>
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
