import { useEffect, useState } from 'react'
import {
  FIGHTING_STYLES, FIGHTING_STYLE_LEVEL,
  MASTERY_WEAPONS, WEAPON_MASTERY_STARTING,
  STARTING_SPELLS, CLASS_SPELLCASTING, WARLOCK_INVOCATIONS_KNOWN,
  CLASS_LEVEL_FEATURES,
  maxSpellLevel,
} from '../../data/levelFeatures'
import type { LevelFeatureDef } from '../../data/levelFeatures'

interface Spell {
  id: string
  name: string
  level: number
  school: string
  classes: string[]
  description: string
  castingTime: string
  range: string
  duration: string
  concentration: boolean
}

interface Feat {
  id: string
  name: string
  category: string
  description: string
}

interface Props {
  className: string
  fightingStyle: string
  weaponMasteries: string[]
  spellsKnown: string[]
  invocations: string[]
  featureChoices: Record<string, string>
  onChangeFightingStyle: (v: string) => void
  onChangeWeaponMasteries: (v: string[]) => void
  onChangeSpells: (v: string[]) => void
  onChangeInvocations: (v: string[]) => void
  onChangeFeatureChoices: (v: Record<string, string>) => void
}

export default function StepClassFeatures({
  className,
  fightingStyle,
  weaponMasteries,
  spellsKnown,
  invocations,
  featureChoices,
  onChangeFightingStyle,
  onChangeWeaponMasteries,
  onChangeSpells,
  onChangeInvocations,
  onChangeFeatureChoices,
}: Props) {
  const [spells, setSpells] = useState<Spell[]>([])
  const [invocationFeats, setInvocationFeats] = useState<Feat[]>([])
  const [spellFilter, setSpellFilter] = useState('')
  const [spellLevelFilter, setSpellLevelFilter] = useState<number | null>(null)

  const castingType = CLASS_SPELLCASTING[className]
  const isSpellcaster = castingType && castingType !== 'none'
  const fightingStyleLevel = FIGHTING_STYLE_LEVEL[className]
  const hasFightingStyle = fightingStyleLevel === 1
  const masteryCount = WEAPON_MASTERY_STARTING[className] ?? 0
  const hasMasteries = masteryCount > 0
  const isWarlock = className === 'Warlock'
  const startingSpellCounts = STARTING_SPELLS[className]

  // Level-1 features with explicit options (Divine Order, Primal Order, etc.)
  const optionFeatures: LevelFeatureDef[] = (CLASS_LEVEL_FEATURES[className]?.[1] ?? [])
    .filter(f => f.options && f.isChoice)

  const maxSL = isSpellcaster ? maxSpellLevel(1, castingType) : 0

  useEffect(() => {
    if (!isSpellcaster) return
    fetch('/api/spells')
      .then(r => r.json())
      .then((data: Spell[]) => setSpells(data))
      .catch(() => {})
  }, [isSpellcaster])

  useEffect(() => {
    if (!isWarlock) return
    fetch('/api/feats')
      .then(r => r.json())
      .then((data: Feat[]) => setInvocationFeats(data.filter(f => f.category === 'Eldritch Invocation')))
      .catch(() => {})
  }, [isWarlock])

  const classSpells = spells.filter(s => s.classes.includes(className))
  const cantrips = classSpells.filter(s => s.level === 0)
  const levelSpells = classSpells.filter(s => s.level > 0 && s.level <= maxSL)
  const invocationsCount = WARLOCK_INVOCATIONS_KNOWN[1] ?? 2

  const filteredCantrips = cantrips.filter(s =>
    !spellFilter || s.name.toLowerCase().includes(spellFilter.toLowerCase())
  )
  const filteredLevelSpells = levelSpells.filter(s =>
    (!spellFilter || s.name.toLowerCase().includes(spellFilter.toLowerCase())) &&
    (spellLevelFilter === null || s.level === spellLevelFilter)
  )

  const chosenCantrips = spellsKnown.filter(id => cantrips.some(s => s.id === id))
  const chosenLevelSpells = spellsKnown.filter(id => levelSpells.some(s => s.id === id))

  const thaumaturgeBonus = className === 'Cleric' && featureChoices['Cleric:Divine Order'] === 'Thaumaturge'
  const magicianBonus = className === 'Druid' && featureChoices['Druid:Primal Order'] === 'Magician'
  const maxCantrips = (startingSpellCounts?.cantrips ?? 0) + (thaumaturgeBonus ? 1 : 0) + (magicianBonus ? 1 : 0)
  const maxSpells = (startingSpellCounts?.spells ?? 0) + (thaumaturgeBonus ? 1 : 0)

  function toggleSpell(id: string, isCant: boolean) {
    const isChosen = spellsKnown.includes(id)
    if (isChosen) {
      onChangeSpells(spellsKnown.filter(s => s !== id))
    } else {
      const currentOfType = isCant ? chosenCantrips.length : chosenLevelSpells.length
      const max = isCant ? maxCantrips : maxSpells
      if (currentOfType >= max) return
      onChangeSpells([...spellsKnown, id])
    }
  }

  function toggleMastery(id: string) {
    if (weaponMasteries.includes(id)) {
      onChangeWeaponMasteries(weaponMasteries.filter(m => m !== id))
    } else {
      if (weaponMasteries.length >= masteryCount) return
      onChangeWeaponMasteries([...weaponMasteries, id])
    }
  }

  function toggleInvocation(name: string) {
    if (invocations.includes(name)) {
      onChangeInvocations(invocations.filter(i => i !== name))
    } else {
      if (invocations.length >= invocationsCount) return
      onChangeInvocations([...invocations, name])
    }
  }

  const hasAnything = hasFightingStyle || hasMasteries || isSpellcaster || optionFeatures.length > 0

  if (!hasAnything) {
    return (
      <div className="text-center py-16">
        <div className="text-gray-500 font-display text-lg mb-2">{className}</div>
        <p className="text-gray-600 font-body text-sm">No special choices required at level 1.</p>
        <p className="text-gray-600 font-body text-xs mt-1">Continue to the next step.</p>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-2xl font-display text-gold mb-1">Class Features</h2>
        <p className="text-gray-400 font-body text-sm">Choose your starting {className} features.</p>
      </div>

      {/* Option features (Divine Order, Primal Order, etc.) */}
      {optionFeatures.map(feat => {
        const key = `${className}:${feat.name}`
        const chosen = featureChoices[key]
        return (
          <div key={feat.name}>
            <h3 className="text-gray-300 font-display text-sm uppercase tracking-wider mb-1">
              {feat.name} <span className="text-red-400 ml-1">*</span>
            </h3>
            <p className="text-gray-500 font-body text-xs mb-3">{feat.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {feat.options!.map(opt => (
                <button
                  key={opt.name}
                  onClick={() => onChangeFeatureChoices({ ...featureChoices, [key]: opt.name })}
                  className={`text-left px-4 py-3 rounded border transition-colors ${
                    chosen === opt.name
                      ? 'border-gold bg-gold/10 text-white'
                      : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                  }`}
                >
                  <div className="font-display text-sm">{opt.name}</div>
                  <div className="font-body text-xs text-gray-500 mt-1 leading-relaxed">{opt.description}</div>
                </button>
              ))}
            </div>
          </div>
        )
      })}

      {/* Fighting Style */}
      {hasFightingStyle && (
        <div>
          <h3 className="text-gray-300 font-display text-sm uppercase tracking-wider mb-3">
            Fighting Style <span className="text-red-400 ml-1">*</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(FIGHTING_STYLES[className] ?? []).map(style => {
              const selected = fightingStyle === style.name
              return (
                <button
                  key={style.name}
                  onClick={() => onChangeFightingStyle(selected ? '' : style.name)}
                  className={`text-left px-4 py-3 rounded border transition-colors ${
                    selected
                      ? 'border-gold bg-gold/10 text-white'
                      : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                  }`}
                >
                  <div className="font-display text-sm">{style.name}</div>
                  <div className="font-body text-xs text-gray-500 mt-1 leading-relaxed">{style.description}</div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Weapon Masteries */}
      {hasMasteries && (
        <div>
          <h3 className="text-gray-300 font-display text-sm uppercase tracking-wider mb-1">
            Weapon Masteries <span className="text-red-400 ml-1">*</span>
          </h3>
          <p className="text-gray-500 font-body text-xs mb-3">
            Choose {masteryCount} weapon{masteryCount > 1 ? 's' : ''} to master.
            ({weaponMasteries.length}/{masteryCount} selected)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MASTERY_WEAPONS.map(w => {
              const selected = weaponMasteries.includes(w.id)
              const disabled = !selected && weaponMasteries.length >= masteryCount
              return (
                <button
                  key={w.id}
                  onClick={() => toggleMastery(w.id)}
                  disabled={disabled}
                  className={`text-left px-3 py-2.5 rounded border transition-colors ${
                    selected
                      ? 'border-gold bg-gold/10 text-white'
                      : disabled
                        ? 'border-dark-border bg-dark-card text-gray-700 cursor-not-allowed'
                        : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                  }`}
                >
                  <div className="font-display text-xs">{w.name}</div>
                  <div className="text-[10px] font-body text-gold/70 mt-0.5">{w.mastery}</div>
                  <div className="text-[10px] font-body text-gray-600 mt-1 leading-tight line-clamp-2">{w.effect}</div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Starting Spells */}
      {isSpellcaster && startingSpellCounts && (
        <div>
          <h3 className="text-gray-300 font-display text-sm uppercase tracking-wider mb-3">
            Starting Spells
          </h3>

          {/* Cantrips */}
          {maxCantrips > 0 && (
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-gray-400 font-body text-xs">
                  Cantrips ({chosenCantrips.length}/{maxCantrips})
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filteredCantrips.map(sp => {
                  const sel = spellsKnown.includes(sp.id)
                  const disabled = !sel && chosenCantrips.length >= maxCantrips
                  return (
                    <button
                      key={sp.id}
                      onClick={() => toggleSpell(sp.id, true)}
                      disabled={disabled}
                      className={`text-left px-3 py-2 rounded border transition-colors ${
                        sel ? 'border-gold bg-gold/10 text-white'
                        : disabled ? 'border-dark-border bg-dark-card text-gray-700 cursor-not-allowed'
                        : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                      }`}
                    >
                      <div className="font-display text-xs">{sp.name}</div>
                      <div className="text-[10px] font-body text-gold/60 mt-0.5">{sp.school}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Level Spells */}
          {maxSpells > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <span className="text-gray-400 font-body text-xs">
                  Spells ({chosenLevelSpells.length}/{maxSpells}) — up to level {maxSL}
                </span>
                <input
                  type="text"
                  placeholder="Filter spells…"
                  value={spellFilter}
                  onChange={e => setSpellFilter(e.target.value)}
                  className="ml-auto bg-dark-surface border border-dark-border rounded px-2 py-1 text-xs font-body text-gray-300 placeholder-gray-600 focus:outline-none focus:border-gold/40 w-40"
                />
                <select
                  value={spellLevelFilter ?? ''}
                  onChange={e => setSpellLevelFilter(e.target.value === '' ? null : Number(e.target.value))}
                  className="bg-dark-surface border border-dark-border rounded px-2 py-1 text-xs font-body text-gray-300 focus:outline-none focus:border-gold/40"
                >
                  <option value="">All levels</option>
                  {Array.from({ length: maxSL }, (_, i) => i + 1).map(lv => (
                    <option key={lv} value={lv}>Level {lv}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
                {filteredLevelSpells.map(sp => {
                  const sel = spellsKnown.includes(sp.id)
                  const disabled = !sel && chosenLevelSpells.length >= maxSpells
                  return (
                    <button
                      key={sp.id}
                      onClick={() => toggleSpell(sp.id, false)}
                      disabled={disabled}
                      className={`text-left px-3 py-2 rounded border transition-colors ${
                        sel ? 'border-gold bg-gold/10 text-white'
                        : disabled ? 'border-dark-border bg-dark-card text-gray-700 cursor-not-allowed'
                        : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                      }`}
                    >
                      <div className="font-display text-xs">{sp.name}</div>
                      <div className="text-[10px] font-body text-gold/60 mt-0.5">
                        Lv {sp.level} · {sp.school}
                        {sp.concentration && ' · Conc.'}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Eldritch Invocations (Warlock) */}
      {isWarlock && (
        <div>
          <h3 className="text-gray-300 font-display text-sm uppercase tracking-wider mb-1">
            Eldritch Invocations <span className="text-red-400 ml-1">*</span>
          </h3>
          <p className="text-gray-500 font-body text-xs mb-3">
            Choose {invocationsCount} eldritch invocation{invocationsCount > 1 ? 's' : ''}.
            ({invocations.length}/{invocationsCount} selected)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
            {invocationFeats.map(feat => {
              const selected = invocations.includes(feat.name)
              const disabled = !selected && invocations.length >= invocationsCount
              return (
                <button
                  key={feat.id}
                  onClick={() => toggleInvocation(feat.name)}
                  disabled={disabled}
                  className={`text-left px-3 py-2.5 rounded border transition-colors ${
                    selected ? 'border-gold bg-gold/10 text-white'
                    : disabled ? 'border-dark-border bg-dark-card text-gray-700 cursor-not-allowed'
                    : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                  }`}
                >
                  <div className="font-display text-xs">{feat.name}</div>
                  <div className="text-[10px] font-body text-gray-500 mt-1 leading-tight line-clamp-2">{feat.description}</div>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
