import { useEffect, useState } from 'react'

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

interface PhysicalInfo {
  lineage: string
  heightCm: number
  weightKg: number
  hairColor: string
  eyeColor: string
  skinColor: string
  age: number
}

interface Props {
  selected: string
  physical: PhysicalInfo
  bannedRaces?: string[]
  onSelect: (name: string, physical: PhysicalInfo) => void
}

const SIZE_HINTS: Record<string, { heightMin: number; heightMax: number; weightMin: number; weightMax: number }> = {
  Small:  { heightMin: 90,  heightMax: 150, weightMin: 20,  weightMax: 60  },
  Medium: { heightMin: 150, heightMax: 220, weightMin: 50,  weightMax: 160 },
  Large:  { heightMin: 200, heightMax: 300, weightMin: 100, weightMax: 300 },
}

function speedMeters(ft: number): string {
  return `${Math.round(ft * 0.3048)}m`
}

export default function StepSpecies({ selected, physical, bannedRaces = [], onSelect }: Props) {
  const [races, setRaces] = useState<RaceInfo[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/races')
      .then(r => r.json())
      .then(data => { setRaces((data ?? []).filter((r: RaceInfo) => !bannedRaces.includes(r.name))); setLoading(false) })
      .catch(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const race = races.find(r => r.name === selected)
  const hints = SIZE_HINTS[race?.size ?? 'Medium']

  function updatePhysical(partial: Partial<PhysicalInfo>) {
    onSelect(selected, { ...physical, ...partial })
  }

  function selectRace(name: string) {
    // Reset lineage when race changes
    onSelect(name, { ...physical, lineage: '' })
  }

  if (loading) {
    return <p className="text-gray-500 font-body text-center py-20">Loading races…</p>
  }

  return (
    <div>
      <h2 className="text-3xl font-display text-gold mb-2 text-center">Choose Your Race</h2>
      <p className="text-gray-400 font-body text-lg mb-6 text-center">Your race shapes your innate abilities and origin.</p>

      <div className="flex gap-4 mb-6">
        {/* Race list */}
        <div className="flex flex-col gap-1 flex-shrink-0 w-44 overflow-y-auto max-h-96">
          {races.map(r => (
            <button
              key={r.name}
              onClick={() => selectRace(r.name)}
              className={`px-3 py-2.5 rounded border text-sm font-display text-left transition-all
                ${selected === r.name
                  ? 'border-gold bg-gold/10 text-gold'
                  : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/50 hover:text-white'
                }`}
            >
              {r.name}
            </button>
          ))}
        </div>

        {/* Race details */}
        <div className="flex-1 bg-dark-card border border-dark-border rounded p-5 min-h-64">
          {race ? (
            <>
              <div className="flex items-baseline gap-3 mb-1 flex-wrap">
                <h3 className="text-xl font-display text-gold">{race.name}</h3>
                <span className="text-gray-400 text-sm font-body">
                  {race.size} · {speedMeters(race.speed)} speed · {race.faction}
                </span>
              </div>
              <p className="text-gray-400 font-body text-sm mb-3 italic">{race.description}</p>
              <div className="border-t border-dark-border my-3" />
              <div className="space-y-2">
                {race.traits.map(t => (
                  <div key={t.name}>
                    <span className="text-gold font-display text-sm">{t.name}. </span>
                    <span className="text-gray-300 font-body text-sm">{t.description}</span>
                  </div>
                ))}
              </div>
              {race.lineages && race.lineages.length > 0 && (
                <>
                  <div className="border-t border-dark-border my-3" />
                  <p className="text-gray-500 text-xs font-body mb-2">Lineages (optional)</p>
                  <div className="space-y-1">
                    {race.lineages.map(l => (
                      <button
                        key={l.name}
                        onClick={() => updatePhysical({ lineage: physical.lineage === l.name ? '' : l.name })}
                        className={`w-full text-left px-3 py-2 rounded border text-sm transition-all
                          ${physical.lineage === l.name
                            ? 'border-gold bg-gold/10 text-gold'
                            : 'border-dark-border bg-dark-bg text-gray-300 hover:border-gold/40'
                          }`}
                      >
                        <span className="font-display">{l.name}</span>
                        <span className="text-gray-500 font-body text-xs ml-2">{l.description}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <p className="text-gray-600 font-body italic">Select a race to see its traits.</p>
          )}
        </div>
      </div>

      {/* Physical characteristics */}
      {selected && (
        <div className="bg-dark-card border border-dark-border rounded p-5">
          <h3 className="text-gold font-display text-sm mb-4 uppercase tracking-widest">Physical Characteristics</h3>
          {hints && (
            <p className="text-gray-500 font-body text-xs mb-4">
              Typical for {race?.size ?? 'Medium'} {selected}: {hints.heightMin}–{hints.heightMax} cm · {hints.weightMin}–{hints.weightMax} kg
            </p>
          )}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-gray-400 font-body text-xs mb-1">Height (cm) <span className="text-crimson-light">*</span></label>
              <input
                type="number"
                value={physical.heightCm || ''}
                onChange={e => updatePhysical({ heightCm: parseFloat(e.target.value) || 0 })}
                placeholder={hints ? `${hints.heightMin}–${hints.heightMax}` : '170'}
                min={50} max={400}
                className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                           focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-body text-xs mb-1">Weight (kg) <span className="text-crimson-light">*</span></label>
              <input
                type="number"
                value={physical.weightKg || ''}
                onChange={e => updatePhysical({ weightKg: parseFloat(e.target.value) || 0 })}
                placeholder={hints ? `${hints.weightMin}–${hints.weightMax}` : '70'}
                min={10} max={500}
                className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                           focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-body text-xs mb-1">Age <span className="text-crimson-light">*</span></label>
              <input
                type="number"
                value={physical.age || ''}
                onChange={e => updatePhysical({ age: parseInt(e.target.value) || 0 })}
                placeholder="25"
                min={1} max={10000}
                className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                           focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-body text-xs mb-1">Hair Color</label>
              <input
                type="text"
                value={physical.hairColor}
                onChange={e => updatePhysical({ hairColor: e.target.value })}
                placeholder="e.g. Black, Silver, None"
                maxLength={40}
                className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                           focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-body text-xs mb-1">Eye Color</label>
              <input
                type="text"
                value={physical.eyeColor}
                onChange={e => updatePhysical({ eyeColor: e.target.value })}
                placeholder="e.g. Blue, Glowing Green"
                maxLength={40}
                className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                           focus:outline-none focus:border-gold transition-colors"
              />
            </div>
            <div>
              <label className="block text-gray-400 font-body text-xs mb-1">Skin Color</label>
              <input
                type="text"
                value={physical.skinColor}
                onChange={e => updatePhysical({ skinColor: e.target.value })}
                placeholder="e.g. Tan, Deep Blue, Moss Green"
                maxLength={40}
                className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                           focus:outline-none focus:border-gold transition-colors"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
