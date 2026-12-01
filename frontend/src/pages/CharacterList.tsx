import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ABILITY_NAMES, modifier, modNum } from '../types/character'
import type { Character } from '../types/character'

export default function CharacterList() {
  const [characters, setCharacters] = useState<Character[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const navigate = useNavigate()

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/characters')
      const data = await res.json()
      setCharacters(data ?? [])
    } catch {
      setCharacters([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function deleteCharacter(id: string, name: string) {
    if (!confirm(`Delete ${name}? This cannot be undone.`)) return
    await fetch(`/api/characters/${id}`, { method: 'DELETE' })
    load()
  }

  function savingThrow(c: Character, ab: keyof Character & string): number {
    const score = c[ab] as number
    const mod = modNum(score)
    const proficient = c.savingThrowProficiencies?.includes(ab)
    return mod + (proficient ? c.proficiencyBonus : 0)
  }

  function savingThrowStr(c: Character, ab: keyof Character & string): string {
    const val = savingThrow(c, ab)
    return val >= 0 ? `+${val}` : `${val}`
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-gray-500 font-body text-center py-20">Loading...</p>
        ) : characters.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-gray-500 font-body text-xl mb-2">No characters yet.</p>
            <p className="text-gray-600 font-body mb-6">Your adventure awaits.</p>
            <button
              onClick={() => navigate('/create')}
              className="px-8 py-3 border border-gold/40 text-gold font-display rounded hover:bg-gold/10 transition-colors"
            >
              Create Your First Character
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {characters.map(c => (
              <div key={c.id} className="bg-dark-card border border-dark-border rounded overflow-hidden">
                {/* Card header */}
                <div
                  className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-dark-surface/50 transition-colors"
                  onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-baseline gap-3 flex-wrap">
                      <h2 className="text-lg font-display text-white">
                        {c.name}{c.lastName ? ` ${c.lastName}` : ''}
                      </h2>
                      <span className="text-gold font-body text-sm">{c.class}</span>
                      <span className="text-gray-500 font-body text-sm">{c.species}{c.lineage ? ` (${c.lineage})` : ''}</span>
                    </div>
                    <div className="text-gray-500 font-body text-xs mt-0.5">
                      Level {c.level} · {c.hp} HP · AC {c.ac}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {(['str', 'dex', 'con'] as const).map(ab => (
                      <div key={ab} className="text-center hidden sm:block">
                        <div className="text-gray-500 font-display text-xs">{ab.toUpperCase()}</div>
                        <div className="text-white font-display text-sm">{c[ab]}</div>
                        <div className="text-gold font-body text-xs">{modifier(c[ab])}</div>
                      </div>
                    ))}
                    <span className="text-gray-600 text-lg">{expanded === c.id ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* Expanded details */}
                {expanded === c.id && (
                  <div className="border-t border-dark-border px-5 py-4 bg-dark-bg/40 space-y-4">
                    {/* Core stats row */}
                    <div className="flex flex-wrap gap-4 font-body text-sm">
                      <div className="bg-dark-surface rounded px-4 py-2 text-center">
                        <div className="text-gray-500 text-xs mb-0.5">AC</div>
                        <div className="text-white font-display text-xl">{c.ac}</div>
                      </div>
                      <div className="bg-dark-surface rounded px-4 py-2 text-center">
                        <div className="text-gray-500 text-xs mb-0.5">HP</div>
                        <div className="text-white font-display text-xl">{c.hp}</div>
                      </div>
                      <div className="bg-dark-surface rounded px-4 py-2 text-center">
                        <div className="text-gray-500 text-xs mb-0.5">Prof.</div>
                        <div className="text-white font-display text-xl">+{c.proficiencyBonus}</div>
                      </div>
                      <div className="bg-dark-surface rounded px-4 py-2 text-center">
                        <div className="text-gray-500 text-xs mb-0.5">Level</div>
                        <div className="text-white font-display text-xl">{c.level}</div>
                      </div>
                    </div>

                    {/* Ability scores */}
                    <div className="grid grid-cols-6 gap-2">
                      {ABILITY_NAMES.map(ab => (
                        <div key={ab} className="text-center bg-dark-surface rounded py-2">
                          <div className="text-gray-500 font-display text-xs">{ab.toUpperCase()}</div>
                          <div className="text-white text-lg font-display">{c[ab]}</div>
                          <div className="text-gold text-xs font-body">{modifier(c[ab])}</div>
                        </div>
                      ))}
                    </div>

                    {/* Saving throws — all 6 */}
                    <div>
                      <div className="text-gray-400 font-body text-xs mb-2">Saving Throws</div>
                      <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
                        {ABILITY_NAMES.map(ab => {
                          const proficient = c.savingThrowProficiencies?.includes(ab)
                          return (
                            <div
                              key={ab}
                              className={`text-center rounded py-2 border ${
                                proficient
                                  ? 'bg-gold/10 border-gold/40'
                                  : 'bg-dark-surface border-dark-border'
                              }`}
                            >
                              <div className={`font-display text-xs ${proficient ? 'text-gold' : 'text-gray-500'}`}>
                                {ab.toUpperCase()}
                              </div>
                              <div className={`font-display text-sm ${proficient ? 'text-gold' : 'text-gray-300'}`}>
                                {savingThrowStr(c, ab)}
                              </div>
                              {proficient && <div className="text-gold text-xs">●</div>}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Skills, feat, equipment */}
                    <div className="grid grid-cols-2 gap-4 font-body text-sm">
                      <div>
                        <span className="text-gray-400 block mb-1">Origin Feat{c.feat2 ? 's' : ''}</span>
                        <span className="text-gray-200">
                          {c.feat || '—'}{c.feat2 ? `, ${c.feat2}` : ''}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400 block mb-1">Skills</span>
                        <span className="text-gray-200">{c.skillProficiencies?.join(', ') || '—'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400 block mb-1">Equipment</span>
                        <span className="text-gray-200">{c.equipment?.join(', ') || '—'}</span>
                      </div>
                    </div>

                    {/* Background story */}
                    {c.backgroundStory && (
                      <div>
                        <div className="text-gray-400 font-body text-xs mb-2">Background Story</div>
                        <p className="text-gray-300 font-body text-sm leading-relaxed whitespace-pre-line bg-dark-surface rounded px-4 py-3 border border-dark-border">
                          {c.backgroundStory}
                        </p>
                      </div>
                    )}

                    {/* Physical characteristics */}
                    {(c.heightCm > 0 || c.hairColor) && (
                      <div>
                        <div className="text-gray-400 font-body text-xs mb-2">Physical</div>
                        <div className="flex flex-wrap gap-4 font-body text-sm text-gray-300">
                          {c.heightCm > 0 && <span>{c.heightCm} cm</span>}
                          {c.weightKg > 0 && <span>{c.weightKg} kg</span>}
                          {c.age > 0 && <span>Age {c.age}</span>}
                          {c.hairColor && <span>Hair: {c.hairColor}</span>}
                          {c.eyeColor && <span>Eyes: {c.eyeColor}</span>}
                          {c.skinColor && <span>Skin: {c.skinColor}</span>}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <button
                        onClick={() => navigate(`/characters/${c.id}`)}
                        className="px-4 py-1.5 border border-gold/40 text-gold font-body text-sm rounded
                                   hover:bg-gold/10 transition-colors"
                      >
                        View Character
                      </button>
                      <button
                        onClick={() => deleteCharacter(c.id, c.name)}
                        className="px-4 py-1.5 border border-crimson/50 text-crimson-light font-body text-sm rounded
                                   hover:bg-crimson/10 transition-colors"
                      >
                        Delete Character
                      </button>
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
