import { useEffect, useState } from 'react'

interface Spell {
  id: string
  name: string
  level: number
  school: string
  castingTime: string
  range: string
  components: string[]
  material: string
  duration: string
  concentration: boolean
  ritual: boolean
  classes: string[]
  source: string
  description: string
}

const SCHOOLS = ['Abjuration', 'Conjuration', 'Divination', 'Enchantment', 'Evocation', 'Illusion', 'Necromancy', 'Transmutation']
const CLASSES = ['Artificer', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard']
const WOW_CLASSES = ['Death Knight (WoW)', 'Demon Hunter (WoW)', 'Druid (WoW)', 'Evoker (WoW)', 'Hunter (WoW)', 'Mage (WoW)', 'Paladin (WoW)', 'Priest (WoW)', 'Warlock (WoW)']
const LEVEL_LABELS: Record<number, string> = { 0: 'Cantrip', 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', 6: '6th', 7: '7th', 8: '8th', 9: '9th' }

const SCHOOL_COLORS: Record<string, string> = {
  Abjuration: 'bg-blue-900 text-blue-200',
  Conjuration: 'bg-amber-900 text-amber-200',
  Divination: 'bg-indigo-900 text-indigo-200',
  Enchantment: 'bg-pink-900 text-pink-200',
  Evocation: 'bg-red-900 text-red-200',
  Illusion: 'bg-purple-900 text-purple-200',
  Necromancy: 'bg-green-900 text-green-200',
  Transmutation: 'bg-orange-900 text-orange-200',
}

export default function SpellList() {
  const [spells, setSpells] = useState<Spell[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState<number | null>(null)
  const [schoolFilter, setSchoolFilter] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [ritualOnly, setRitualOnly] = useState(false)
  const [concOnly, setConcOnly] = useState(false)
  const [showHomebrew, setShowHomebrew] = useState(false)

  useEffect(() => {
    fetch('/api/spells')
      .then(r => r.json())
      .then(data => { setSpells(data); setLoading(false) })
      .catch(() => { setError('Failed to load spells'); setLoading(false) })
  }, [])

  const sources = [...new Set(spells.map(s => s.source))].sort()

  const filtered = spells.filter(s => {
    const q = search.toLowerCase()
    if (q && !s.name.toLowerCase().includes(q) && !s.description.toLowerCase().includes(q) && !s.source.toLowerCase().includes(q))
      return false
    if (levelFilter !== null && s.level !== levelFilter) return false
    if (schoolFilter && s.school !== schoolFilter) return false
    if (classFilter && !s.classes.includes(classFilter)) return false
    if (sourceFilter && s.source !== sourceFilter) return false
    if (!showHomebrew && s.source === 'World of Warcraft Homebrew') return false
    if (ritualOnly && !s.ritual) return false
    if (concOnly && !s.concentration) return false
    return true
  })

  if (loading) return <div className="min-h-screen bg-dark-bg flex items-center justify-center text-gold font-cinzel text-xl">Loading spells…</div>
  if (error) return <div className="min-h-screen bg-dark-bg flex items-center justify-center text-crimson font-cinzel text-xl">{error}</div>

  return (
    <div className="min-h-screen bg-dark-bg text-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="font-cinzel text-3xl text-gold mb-6 text-center tracking-wide">Spell Compendium</h1>

        {/* Search */}
        <input
          type="text"
          placeholder="Search spells by name, description, or source…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full mb-4 px-4 py-2 rounded bg-gray-800 border border-gray-700 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-gold"
        />

        {/* Level filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setLevelFilter(null)}
            className={`px-3 py-1 rounded text-sm font-cinzel ${levelFilter === null ? 'bg-gold text-dark-bg' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
          >
            All Levels
          </button>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(lvl => (
            <button
              key={lvl}
              onClick={() => setLevelFilter(levelFilter === lvl ? null : lvl)}
              className={`px-3 py-1 rounded text-sm font-cinzel ${levelFilter === lvl ? 'bg-gold text-dark-bg' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
            >
              {LEVEL_LABELS[lvl]}
            </button>
          ))}
        </div>

        {/* Row 2 filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <select
            value={schoolFilter}
            onChange={e => setSchoolFilter(e.target.value)}
            className="px-3 py-2 rounded bg-gray-800 border border-gray-700 text-gray-200 focus:outline-none focus:border-gold"
          >
            <option value="">All Schools</option>
            {SCHOOLS.map(sch => <option key={sch} value={sch}>{sch}</option>)}
          </select>

          <select
            value={classFilter}
            onChange={e => setClassFilter(e.target.value)}
            className="px-3 py-2 rounded bg-gray-800 border border-gray-700 text-gray-200 focus:outline-none focus:border-gold"
          >
            <option value="">All Classes</option>
            <optgroup label="── D&D Classes ──">
              {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
            </optgroup>
            <optgroup label="── Warcraft Classes ──">
              {WOW_CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
            </optgroup>
          </select>

          <select
            value={sourceFilter}
            onChange={e => setSourceFilter(e.target.value)}
            className="px-3 py-2 rounded bg-gray-800 border border-gray-700 text-gray-200 focus:outline-none focus:border-gold"
          >
            <option value="">All Sources</option>
            {sources.map(src => <option key={src} value={src}>{src}</option>)}
          </select>

          <label className="flex items-center gap-2 px-3 py-2 rounded bg-gray-800 border border-gray-700 cursor-pointer select-none">
            <input type="checkbox" checked={ritualOnly} onChange={e => setRitualOnly(e.target.checked)} className="accent-gold" />
            <span className="text-sm text-gray-300">Ritual only</span>
          </label>

          <label className="flex items-center gap-2 px-3 py-2 rounded bg-gray-800 border border-gray-700 cursor-pointer select-none">
            <input type="checkbox" checked={concOnly} onChange={e => setConcOnly(e.target.checked)} className="accent-gold" />
            <span className="text-sm text-gray-300">Concentration only</span>
          </label>

          <label className="flex items-center gap-2 px-3 py-2 rounded bg-gray-800 border border-amber-700 cursor-pointer select-none">
            <input type="checkbox" checked={showHomebrew} onChange={e => setShowHomebrew(e.target.checked)} className="accent-amber-500" />
            <span className="text-sm text-amber-400">Show WoW Homebrew</span>
          </label>
        </div>

        <p className="text-sm text-gray-500 mb-4">{filtered.length} spell{filtered.length !== 1 ? 's' : ''} found</p>

        {/* Spell cards */}
        <div className="space-y-2">
          {filtered.map(spell => {
            const isOpen = expanded === spell.id
            const schoolColor = SCHOOL_COLORS[spell.school] ?? 'bg-gray-800 text-gray-300'

            return (
              <div key={spell.id} className="border border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : spell.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-gray-900 hover:bg-gray-800 transition-colors text-left"
                >
                  {/* Level badge */}
                  <span className="flex-shrink-0 w-14 text-center text-xs font-cinzel bg-gray-800 text-gold border border-gold/30 rounded px-1 py-0.5">
                    {LEVEL_LABELS[spell.level]}
                  </span>

                  {/* Name */}
                  <span className="flex-1 font-cinzel text-gray-100">{spell.name}</span>

                  {/* Tags */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs rounded px-2 py-0.5 ${schoolColor}`}>{spell.school}</span>
                    {spell.ritual && <span className="text-xs bg-teal-900 text-teal-300 rounded px-2 py-0.5">Ritual</span>}
                    {spell.concentration && <span className="text-xs bg-yellow-900 text-yellow-300 rounded px-2 py-0.5">Conc.</span>}
                    <span className="text-gray-500 text-xs ml-1">{isOpen ? '▲' : '▼'}</span>
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 py-4 bg-gray-950 border-t border-gray-800 space-y-3">
                    {/* Meta row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">Casting Time</span>
                        <p className="text-gray-200">{spell.castingTime}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Range</span>
                        <p className="text-gray-200">{spell.range}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Duration</span>
                        <p className="text-gray-200">{spell.duration}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Components</span>
                        <p className="text-gray-200">{spell.components.join(', ')}</p>
                      </div>
                    </div>

                    {spell.material && (
                      <p className="text-sm text-gray-400 italic">Materials: {spell.material}</p>
                    )}

                    {/* Classes */}
                    {spell.classes.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {spell.classes.map(cls => (
                          <span key={cls} className="text-xs bg-gray-800 text-gray-300 border border-gray-600 rounded px-2 py-0.5">{cls}</span>
                        ))}
                      </div>
                    )}

                    {/* Description */}
                    <p className="text-gray-300 text-sm whitespace-pre-line leading-relaxed">{spell.description}</p>

                    {/* Source */}
                    <p className="text-xs text-gray-600 italic">Source: {spell.source}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center text-gray-500 mt-12 font-cinzel">No spells match your filters.</div>
        )}
      </div>
    </div>
  )
}
