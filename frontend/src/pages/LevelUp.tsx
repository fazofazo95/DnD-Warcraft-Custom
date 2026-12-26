import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import type { Character } from '../types/character'
import { CLASSES } from '../data/classes'
import {
  FIGHTING_STYLES, FIGHTING_STYLE_LEVEL,
  MASTERY_WEAPONS, WEAPON_MASTERY_STARTING, WEAPON_MASTERY_GAINS,
  ASI_LEVELS, SUBCLASS_LEVEL,
  CLASS_SPELLCASTING, CLASS_SPELLCASTING_ABILITY, WARLOCK_INVOCATIONS_KNOWN,
  CLASS_LEVEL_FEATURES, FEAT_SPELL_GRANTS, FEAT_SKILLS,
  maxSpellLevel, getSpellLimit,
  proficiencyBonus as calcProfBonus,
  formatClassLevels,
} from '../data/levelFeatures'
import type { LevelFeatureDef } from '../data/levelFeatures'
import MagicInitiateSpellPicker from '../components/MagicInitiateSpellPicker'
import { ABILITY_NAMES, modifier } from '../types/character'
import { getRaceSpellsAtLevel } from '../data/raceGrants'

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
  prerequisite: string
  asiOptions: string[]
  asiAmount: number
}

interface SubclassInfo {
  name: string
  source: string
  description: string
}

interface ClassApiData {
  name: string
  subclasses: SubclassInfo[]
}

type WizardStep = 'class' | 'features' | 'featureChoices' | 'fightingStyle' | 'subclass' | 'weaponMastery' | 'invocations' | 'spells' | 'asi' | 'confirm'

export default function LevelUp() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedClass = searchParams.get('class') ?? ''

  const [character, setCharacter] = useState<Character | null>(null)
  const [spells, setSpells] = useState<Spell[]>([])
  const [feats, setFeats] = useState<Feat[]>([])
  const [classesApi, setClassesApi] = useState<ClassApiData[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Wizard state
  const [steps, setSteps] = useState<WizardStep[]>(['class'])
  const [currentStepIdx, setCurrentStepIdx] = useState(0)

  // Choices
  const [chosenClass, setChosenClass] = useState('')
  const [isNewClass, setIsNewClass] = useState(false)
  const [chosenFightingStyle, setChosenFightingStyle] = useState('')
  const [chosenSubclass, setChosenSubclass] = useState('')
  const [chosenMasteries, setChosenMasteries] = useState<string[]>([])
  const [chosenInvocations, setChosenInvocations] = useState<string[]>([])
  const [spellsAdded, setSpellsAdded] = useState<string[]>([])
  const [spellsRemoved, setSpellsRemoved] = useState<string[]>([])
  const [asiChoice, setAsiChoice] = useState<Record<string, number>>({})
  const [featChoice, setFeatChoice] = useState('')
  const [asiOrFeat, setAsiOrFeat] = useState<'asi' | 'feat'>('asi')
  const [featureChoiceSelections, setFeatureChoiceSelections] = useState<Record<string, string>>({})
  const [featGrantedSpells, setFeatGrantedSpells] = useState<string[]>([])
  const [featGrantedFreeSpells, setFeatGrantedFreeSpells] = useState<string[]>([])
  const [featChosenSkills, setFeatChosenSkills] = useState<string[]>([])

  const [spellFilter, setSpellFilter] = useState('')
  const ebonBladeAutoApplied = useRef(false)

  // When first picking Oath of the Ebon Blade at level 3, auto-remove existing Paladin spells
  const currentStepForHook = steps[currentStepIdx]
  useEffect(() => {
    if (currentStepForHook !== 'spells' || chosenSubclass !== 'Oath of the Ebon Blade') return
    if (ebonBladeAutoApplied.current) return
    ebonBladeAutoApplied.current = true
    const paladinIds = new Set(spells.filter(s => s.classes.includes('Paladin')).map(s => s.id))
    const toRemove = (character?.spellsKnown ?? []).filter(id => paladinIds.has(id))
    if (toRemove.length > 0) setSpellsRemoved(toRemove)
  }, [currentStepForHook, chosenSubclass])

  // Reset ref when subclass or class changes
  useEffect(() => {
    ebonBladeAutoApplied.current = false
  }, [chosenSubclass, chosenClass])

  useEffect(() => {
    Promise.all([
      fetch(`/api/characters/${id}`).then(r => r.json()),
      fetch('/api/spells').then(r => r.json()),
      fetch('/api/feats').then(r => r.json()),
      fetch('/api/classes').then(r => r.json()),
    ]).then(([char, sp, ft, cls]) => {
      setCharacter(char)
      setSpells(sp)
      setFeats(ft)
      setClassesApi(cls)
      setChosenInvocations(char.characterFeatures?.invocations ?? [])
      setChosenMasteries(char.characterFeatures?.weaponMasteries ?? [])

      // Auto-select class from query param
      if (preselectedClass) {
        // Fall back to character.level if classLevels doesn't have this class (old characters)
        const currentClassLvl = char.classLevels?.[preselectedClass] ?? (char.class === preselectedClass ? char.level : undefined)
        if (currentClassLvl !== undefined) {
          const newLvl = currentClassLvl + 1
          const newSteps = computeStepsForClass(preselectedClass, newLvl, false, char.characterFeatures?.subclasses ?? {})
          setChosenClass(preselectedClass)
          setIsNewClass(false)
          setChosenMasteries(char.characterFeatures?.weaponMasteries ?? [])
          setSteps(newSteps)
          setCurrentStepIdx(1)
        }
      }
    }).catch(() => navigate(`/characters/${id}`))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center">
      <p className="text-gray-500 font-body">Loading...</p>
    </div>
  )
  if (!character) return null

  const currentStep = steps[currentStepIdx]
  const totalLevel = character.level + 1

  // Race spell grants for this level (computed once character is loaded)
  const spellNameToId: Record<string, string> = {}
  for (const s of spells) spellNameToId[s.name] = s.id

  const raceGrantsThisLevel = getRaceSpellsAtLevel(character.species, character.lineage, totalLevel)
    .filter(g => !character.spellsKnown.includes(spellNameToId[g.spellName] ?? ''))
  const raceSpellIdsThisLevel = raceGrantsThisLevel.map(g => spellNameToId[g.spellName]).filter(Boolean)
  const raceFreeSpellIdsThisLevel = raceGrantsThisLevel.filter(g => g.freeCast).map(g => spellNameToId[g.spellName]).filter(Boolean)
  // For old characters whose classLevels may be empty, fall back to character.level for their primary class
  const currentClassLevel = character.classLevels?.[chosenClass] ?? (character.class === chosenClass ? character.level : 0)
  const newClassLevel = currentClassLevel + 1
  const newProfBonus = calcProfBonus(totalLevel)

  const classApiData = classesApi.find(c => c.name === chosenClass)
  const subclasses = classApiData?.subclasses ?? []

  const castingType = CLASS_SPELLCASTING[chosenClass]
  const maxSL = castingType && castingType !== 'none' ? maxSpellLevel(newClassLevel, castingType) : 0

  // Death Knight (Oath of the Ebon Blade) uses its own spell list, not standard Paladin
  const isEbonBlade = chosenClass === 'Paladin' && (
    chosenSubclass === 'Oath of the Ebon Blade' ||
    character?.characterFeatures?.subclasses?.['Paladin'] === 'Oath of the Ebon Blade'
  )

  const classSpells = isEbonBlade
    ? spells.filter(s => s.classes.includes('Death Knight'))
    : spells.filter(s => s.classes.includes(chosenClass))
  const cantripsForClass = classSpells.filter(s => s.level === 0)
  const levelSpellsForClass = classSpells.filter(s => s.level > 0 && s.level <= maxSL)

  // Compute spellcasting ability modifier for spell limits
  const spellAbilityKey = CLASS_SPELLCASTING_ABILITY[chosenClass] ?? ''
  const spellAbilityScore = spellAbilityKey === 'WIS' ? character.wis
    : spellAbilityKey === 'CHA' ? character.cha
    : spellAbilityKey === 'INT' ? character.int
    : 10
  const spellAbilityMod = Math.floor((spellAbilityScore - 10) / 2)
  const allFeatureChoices = {
    ...(character?.characterFeatures?.featureChoices ?? {}),
    ...featureChoiceSelections,
  }
  const spellLimit = getSpellLimit(chosenClass, newClassLevel, spellAbilityMod, allFeatureChoices)

  const currentKnown = new Set(character.spellsKnown ?? [])
  const previewKnown = new Set([
    ...[...currentKnown].filter(sid => !spellsRemoved.includes(sid)),
    ...spellsAdded,
  ])

  // Count how many cantrips / spells from this class are in the preview
  const previewClassCantrips = cantripsForClass.filter(s => previewKnown.has(s.id))
  const previewClassSpells = levelSpellsForClass.filter(s => previewKnown.has(s.id))
  const canAddCantrip = previewClassCantrips.length < spellLimit.cantrips
  const canAddSpell = previewClassSpells.length < spellLimit.spells

  const invocationFeats = feats.filter(f => f.category === 'Eldritch Invocation')
  const invocationsCount = chosenClass === 'Warlock' ? (WARLOCK_INVOCATIONS_KNOWN[newClassLevel] ?? 2) : 0
  const prevInvocationsCount = chosenClass === 'Warlock' ? (WARLOCK_INVOCATIONS_KNOWN[newClassLevel - 1] ?? 0) : 0

  const masteryTotal = isNewClass
    ? (WEAPON_MASTERY_STARTING[chosenClass] ?? 0)
    : (character.characterFeatures?.weaponMasteries?.length ?? 0) + (WEAPON_MASTERY_GAINS[chosenClass]?.[newClassLevel] ?? 0)
  const masteryGain = isNewClass
    ? (WEAPON_MASTERY_STARTING[chosenClass] ?? 0)
    : (WEAPON_MASTERY_GAINS[chosenClass]?.[newClassLevel] ?? 0)

  const generalFeats = feats.filter(f => f.category !== 'Eldritch Invocation')

  function computeStepsForClass(cls: string, newLvl: number, newClass: boolean, currentSubclasses: Record<string, string>): WizardStep[] {
    const result: WizardStep[] = ['class', 'features']

    // Check if any features at this level have explicit options (Divine Order, Primal Order, Pact Boon, etc.)
    const levelsToCheck = newClass ? [1] : [newLvl]
    const hasOptionFeatures = levelsToCheck.some(lv =>
      (CLASS_LEVEL_FEATURES[cls]?.[lv] ?? []).some((f: LevelFeatureDef) => f.options && f.isChoice && f.name.toLowerCase() !== 'spellcasting')
    )
    if (hasOptionFeatures) result.push('featureChoices')

    if ((FIGHTING_STYLE_LEVEL[cls] === newLvl) || (newClass && FIGHTING_STYLE_LEVEL[cls] === 1)) {
      if (FIGHTING_STYLES[cls]) result.push('fightingStyle')
    }
    if (SUBCLASS_LEVEL[cls] === newLvl && !currentSubclasses[cls]) {
      result.push('subclass')
    }
    const willGainMasteries = newClass
      ? (WEAPON_MASTERY_STARTING[cls] ?? 0) > 0
      : (WEAPON_MASTERY_GAINS[cls]?.[newLvl] ?? 0) > 0
    if (willGainMasteries) result.push('weaponMastery')

    if (cls === 'Warlock') {
      const gained = newClass
        ? (WARLOCK_INVOCATIONS_KNOWN[1] ?? 2)
        : (WARLOCK_INVOCATIONS_KNOWN[newLvl] ?? 0) - (WARLOCK_INVOCATIONS_KNOWN[newLvl - 1] ?? 0)
      if (gained > 0) result.push('invocations')
    }

    // Only add spells step when this class can actually access spells at this level
    const castType = CLASS_SPELLCASTING[cls]
    if (castType && castType !== 'none' && maxSpellLevel(newLvl, castType) > 0) {
      result.push('spells')
    }

    if ((ASI_LEVELS[cls] ?? []).includes(newLvl)) result.push('asi')

    result.push('confirm')
    return result
  }

  function handleClassChosen(cls: string, newCls: boolean) {
    const currentLvl = character!.classLevels?.[cls] ?? (character!.class === cls ? character!.level : 0)
    const newLvl = currentLvl + 1
    const currentSubclasses = character!.characterFeatures?.subclasses ?? {}
    setChosenClass(cls)
    setIsNewClass(newCls)
    setChosenFightingStyle('')
    setChosenSubclass('')
    setChosenInvocations(character!.characterFeatures?.invocations ?? [])
    const baseMasteries = character!.characterFeatures?.weaponMasteries ?? []
    setChosenMasteries(newCls ? [] : baseMasteries)
    setSpellsAdded([])
    setSpellsRemoved([])
    setAsiChoice({})
    setFeatChoice('')
    setAsiOrFeat('asi')
    setFeatureChoiceSelections({})
    setFeatGrantedSpells([])
    setFeatGrantedFreeSpells([])
    const newSteps = computeStepsForClass(cls, newLvl, newCls, currentSubclasses)
    setSteps(newSteps)
    setCurrentStepIdx(1)
  }

  function next() { setCurrentStepIdx(i => Math.min(i + 1, steps.length - 1)) }
  function back() {
    // When class was preselected from popup, skip the class step going back
    const firstAllowedIdx = preselectedClass ? 1 : 0
    if (currentStepIdx <= firstAllowedIdx) navigate(`/characters/${id}`)
    else setCurrentStepIdx(i => i - 1)
  }

  function canAdvanceCurrentStep(): boolean {
    switch (currentStep) {
      case 'class': return chosenClass !== ''
      case 'features': return true
      case 'featureChoices': {
        // All option-features at the relevant level(s) must be chosen
        const levelsToCheck = isNewClass ? [1] : [newClassLevel]
        return levelsToCheck.every(lv =>
          (CLASS_LEVEL_FEATURES[chosenClass]?.[lv] ?? [])
            .filter((f: LevelFeatureDef) => f.options && f.isChoice)
            .every((f: LevelFeatureDef) => !!featureChoiceSelections[`${chosenClass}:${f.name}`])
        )
      }
      case 'fightingStyle': return chosenFightingStyle !== ''
      case 'subclass': return chosenSubclass !== ''
      case 'weaponMastery': return chosenMasteries.length === masteryTotal
      case 'invocations': return chosenInvocations.length === invocationsCount
      case 'spells': {
        if (isEbonBlade) return true
        if (spellLimit.cantrips > 0 && previewClassCantrips.length > spellLimit.cantrips) return false
        if (spellLimit.spells > 0 && previewClassSpells.length > spellLimit.spells) return false
        return true
      }
      case 'asi': {
        if (asiOrFeat === 'feat') {
          if (!featChoice) return false
          const spellGrant = FEAT_SPELL_GRANTS[featChoice]
          if (spellGrant && featGrantedSpells.length < spellGrant.cantrips + spellGrant.levelOneSpells) return false
          const skillGrant = FEAT_SKILLS[featChoice]
          if (skillGrant && skillGrant.choiceCount > 0 && featChosenSkills.length < skillGrant.choiceCount) return false
          return true
        }
        const total = Object.values(asiChoice).reduce((a, b) => a + b, 0)
        return total === 2
      }
      case 'confirm': return true
    }
  }

  async function handleSubmit() {
    setSubmitting(true)
    try {
      const res = await fetch(`/api/characters/${id}/levelup`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          className: chosenClass,
          isNewClass,
          fightingStyle: chosenFightingStyle,
          subclass: chosenSubclass,
          weaponMasteries: chosenMasteries,
          invocations: steps.includes('invocations') ? chosenInvocations : null,
          spellsAdded: [...spellsAdded, ...featGrantedSpells, ...raceSpellIdsThisLevel],
          spellsRemoved,
          freeSpellsAdded: [...featGrantedFreeSpells, ...raceFreeSpellIdsThisLevel],
          skillsAdded: (() => {
            if (asiOrFeat !== 'feat' || !featChoice) return []
            const grant = FEAT_SKILLS[featChoice]
            if (!grant) return []
            return [...grant.fixed, ...featChosenSkills]
          })(),
          asi: asiOrFeat === 'asi' ? asiChoice : {},
          featChoice: asiOrFeat === 'feat' ? featChoice : '',
          featureChoices: featureChoiceSelections,
        }),
      })
      if (res.ok) {
        navigate(`/characters/${id}`)
      } else {
        const errText = await res.text().catch(() => '')
        alert(`Level up failed (${res.status}): ${errText || res.statusText}`)
      }
    } catch (e) {
      alert(`Could not reach the server: ${e}`)
    } finally {
      setSubmitting(false)
    }
  }

  const stepLabels: Record<WizardStep, string> = {
    class: 'Class', features: 'Features', featureChoices: 'Choices',
    fightingStyle: 'Fighting Style', subclass: 'Subclass',
    weaponMastery: 'Weapon Mastery', invocations: 'Invocations',
    spells: 'Spells', asi: 'ASI / Feat', confirm: 'Confirm',
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <div className="border-b border-dark-border bg-dark-surface px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-display text-gold">Level Up</h1>
            <p className="text-gray-400 font-body text-sm mt-0.5">
              {character.name} · Level {character.level} → {totalLevel}
              {chosenClass && <span className="text-gold/60 ml-2">({formatClassLevels({ ...character.classLevels, [chosenClass]: newClassLevel })})</span>}
            </p>
          </div>
          <button onClick={() => navigate(`/characters/${id}`)} className="text-gray-400 hover:text-white font-body text-sm transition-colors">
            ← Cancel
          </button>
        </div>
      </div>

      {/* Step tabs */}
      <div className="bg-dark-surface border-b border-dark-border px-6 py-3 overflow-x-auto">
        <div className="max-w-3xl mx-auto flex items-center gap-1 min-w-max">
          {steps
            .filter(s => !(s === 'class' && preselectedClass))
            .map((s, displayIdx) => {
              const realIdx = steps.indexOf(s)
              const firstAllowed = preselectedClass ? 1 : 0
              const canClick = realIdx < currentStepIdx && realIdx >= firstAllowed
              return (
                <div key={s} className="flex items-center gap-1">
                  <button
                    onClick={() => canClick && setCurrentStepIdx(realIdx)}
                    className={`px-3 py-1 rounded text-xs font-display transition-colors whitespace-nowrap ${
                      realIdx === currentStepIdx ? 'bg-gold text-dark-bg'
                      : canClick ? 'text-gold/70 hover:text-gold cursor-pointer'
                      : 'text-gray-600 cursor-default'
                    }`}
                  >
                    {displayIdx + 1}. {stepLabels[s]}
                  </button>
                  {displayIdx < steps.filter(s2 => !(s2 === 'class' && preselectedClass)).length - 1 && (
                    <span className="text-dark-border">›</span>
                  )}
                </div>
              )
            })}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-10">

        {/* ── Step: Class ───────────────────────────────────────────────── */}
        {currentStep === 'class' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display text-gold mb-1">Choose Class</h2>
              <p className="text-gray-400 font-body text-sm">Level up an existing class or multiclass into a new one.</p>
            </div>

            {Object.keys(character.classLevels ?? {}).length > 0 && (
              <div>
                <h3 className="text-gray-500 font-display text-xs uppercase tracking-wider mb-2">Level up existing class</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(character.classLevels ?? {}).map(([cls, lv]) => (
                    <button
                      key={cls}
                      onClick={() => handleClassChosen(cls, false)}
                      className={`text-left px-4 py-3 rounded border transition-colors ${
                        chosenClass === cls && !isNewClass
                          ? 'border-gold bg-gold/10'
                          : 'border-dark-border bg-dark-card hover:border-gold/40'
                      }`}
                    >
                      <div className="font-display text-sm text-white">{cls}</div>
                      <div className="text-xs font-body text-gold mt-0.5">Level {lv} → {lv + 1}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-gray-500 font-display text-xs uppercase tracking-wider mb-2">Multiclass into new class</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CLASSES
                  .filter(c => {
                    const levels = (character.classLevels && Object.keys(character.classLevels).length > 0)
                      ? character.classLevels
                      : { [character.class]: character.level }
                    return !levels[c.name]
                  })
                  .map(c => (
                    <button
                      key={c.name}
                      onClick={() => handleClassChosen(c.name, true)}
                      className={`text-left px-4 py-3 rounded border transition-colors ${
                        chosenClass === c.name && isNewClass
                          ? 'border-gold bg-gold/10'
                          : 'border-dark-border bg-dark-card hover:border-gold/40'
                      }`}
                    >
                      <div className="font-display text-sm text-white">{c.name}</div>
                      <div className="text-xs font-body text-gray-500 mt-0.5">d{c.hitDie} · {c.primaryAbility}</div>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Step: Features ───────────────────────────────────────────── */}
        {currentStep === 'features' && (() => {
          const features = CLASS_LEVEL_FEATURES[chosenClass]?.[newClassLevel] ?? []
          const hitDie = CLASSES.find(c => c.name === chosenClass)?.hitDie ?? 8
          return (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-display text-gold mb-1">
                  {chosenClass} Level {newClassLevel}
                </h2>
                <p className="text-gray-400 font-body text-sm">
                  You gain a d{hitDie} Hit Die + CON mod HP, and the following features:
                </p>
              </div>

              {features.length === 0 ? (
                <p className="text-gray-500 font-body text-sm italic">No specific features listed for this level.</p>
              ) : (
                <div className="space-y-3">
                  {features.map(f => (
                    <div
                      key={f.name}
                      className={`rounded border px-4 py-3 ${f.isChoice ? 'border-gold/40 bg-gold/5' : 'border-dark-border bg-dark-card'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`font-display text-sm ${f.isChoice ? 'text-gold' : 'text-white'}`}>{f.name}</span>
                        {f.isChoice && (
                          <span className="text-[10px] font-body px-1.5 py-0.5 rounded bg-gold/20 text-gold uppercase tracking-wide">Choice</span>
                        )}
                      </div>
                      <p className="font-body text-xs text-gray-400 mt-1 leading-relaxed">{f.description}</p>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-gray-500 font-body text-xs">
                Features marked <span className="text-gold">Choice</span> will have their own steps in this wizard.
              </p>
            </div>
          )
        })()}

        {/* ── Step: Feature Choices (Divine Order, Primal Order, Pact Boon, etc.) ── */}
        {currentStep === 'featureChoices' && (() => {
          const levelsToCheck = isNewClass ? [1] : [newClassLevel]
          const choiceFeatures = levelsToCheck.flatMap(lv =>
            (CLASS_LEVEL_FEATURES[chosenClass]?.[lv] ?? []).filter(
              (f: LevelFeatureDef) => f.options && f.isChoice
            )
          )
          return (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-display text-gold mb-1">Class Choices</h2>
                <p className="text-gray-400 font-body text-sm">
                  Choose your {chosenClass} options.
                </p>
              </div>
              {choiceFeatures.map(feat => {
                const key = `${chosenClass}:${feat.name}`
                const chosen = featureChoiceSelections[key]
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
                          onClick={() => setFeatureChoiceSelections(prev => ({ ...prev, [key]: opt.name }))}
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
            </div>
          )
        })()}

        {/* ── Step: Fighting Style ──────────────────────────────────────── */}
        {currentStep === 'fightingStyle' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display text-gold mb-1">Fighting Style</h2>
              <p className="text-gray-400 font-body text-sm">Choose a fighting style for your {chosenClass}.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(FIGHTING_STYLES[chosenClass] ?? []).map(style => (
                <button
                  key={style.name}
                  onClick={() => setChosenFightingStyle(style.name)}
                  className={`text-left px-4 py-3 rounded border transition-colors ${
                    chosenFightingStyle === style.name
                      ? 'border-gold bg-gold/10 text-white'
                      : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                  }`}
                >
                  <div className="font-display text-sm">{style.name}</div>
                  <div className="font-body text-xs text-gray-500 mt-1 leading-relaxed">{style.description}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Step: Subclass ────────────────────────────────────────────── */}
        {currentStep === 'subclass' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display text-gold mb-1">Choose Subclass</h2>
              <p className="text-gray-400 font-body text-sm">
                Choose your {chosenClass} archetype at level {newClassLevel}.
              </p>
            </div>
            {subclasses.length === 0 ? (
              <p className="text-gray-500 font-body text-sm">No subclasses found for {chosenClass}.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {subclasses.map(sc => (
                  <button
                    key={sc.name}
                    onClick={() => setChosenSubclass(sc.name)}
                    className={`text-left px-4 py-3 rounded border transition-colors ${
                      chosenSubclass === sc.name
                        ? 'border-gold bg-gold/10 text-white'
                        : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                    }`}
                  >
                    <div className="font-display text-sm">{sc.name}</div>
                    {sc.source && <div className="text-[10px] font-body text-gold/50 mt-0.5">{sc.source}</div>}
                    {sc.description && (
                      <div className="text-xs font-body text-gray-500 mt-1.5 leading-relaxed line-clamp-3">{sc.description}</div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Step: Weapon Mastery ──────────────────────────────────────── */}
        {currentStep === 'weaponMastery' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display text-gold mb-1">Weapon Masteries</h2>
              <p className="text-gray-400 font-body text-sm">
                {isNewClass
                  ? `Choose ${masteryGain} weapon mastery slot${masteryGain > 1 ? 's' : ''} for your new ${chosenClass} class.`
                  : `You gain ${masteryGain} new mastery slot. Choose ${masteryTotal} total weapons to master.`}
                {' '}({chosenMasteries.length}/{masteryTotal} selected)
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MASTERY_WEAPONS.map(w => {
                const selected = chosenMasteries.includes(w.id)
                const disabled = !selected && chosenMasteries.length >= masteryTotal
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      if (selected) setChosenMasteries(m => m.filter(x => x !== w.id))
                      else if (!disabled) setChosenMasteries(m => [...m, w.id])
                    }}
                    disabled={disabled}
                    className={`text-left px-3 py-2.5 rounded border transition-colors ${
                      selected ? 'border-gold bg-gold/10 text-white'
                      : disabled ? 'border-dark-border bg-dark-card text-gray-700 cursor-not-allowed'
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

        {/* ── Step: Invocations ─────────────────────────────────────────── */}
        {currentStep === 'invocations' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display text-gold mb-1">Eldritch Invocations</h2>
              <p className="text-gray-400 font-body text-sm">
                You know {invocationsCount} invocations at Warlock {newClassLevel}.
                {invocationsCount > prevInvocationsCount && ` (+${invocationsCount - prevInvocationsCount} new)`}
                {' '}({chosenInvocations.length}/{invocationsCount} selected)
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[480px] overflow-y-auto pr-1">
              {invocationFeats.map(feat => {
                const sel = chosenInvocations.includes(feat.name)
                const disabled = !sel && chosenInvocations.length >= invocationsCount
                return (
                  <button
                    key={feat.id}
                    onClick={() => {
                      if (sel) setChosenInvocations(inv => inv.filter(x => x !== feat.name))
                      else if (!disabled) setChosenInvocations(inv => [...inv, feat.name])
                    }}
                    disabled={disabled}
                    className={`text-left px-3 py-2.5 rounded border transition-colors ${
                      sel ? 'border-gold bg-gold/10 text-white'
                      : disabled ? 'border-dark-border bg-dark-card text-gray-700 cursor-not-allowed'
                      : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                    }`}
                  >
                    <div className="font-display text-xs">{feat.name}</div>
                    {feat.prerequisite && <div className="text-[10px] font-body text-gold/50 mt-0.5">Req: {feat.prerequisite}</div>}
                    <div className="text-[10px] font-body text-gray-500 mt-1 leading-tight line-clamp-3">{feat.description}</div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── Step: Spells ──────────────────────────────────────────────── */}
        {currentStep === 'spells' && (() => {
          const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th']

          function SpellCard({ sp }: { sp: Spell }) {
            const alreadyKnown = currentKnown.has(sp.id) && !spellsRemoved.includes(sp.id)
            const beingAdded = spellsAdded.includes(sp.id)
            const beingRemoved = spellsRemoved.includes(sp.id)
            const isCantrip = sp.level === 0
            const atLimit = isCantrip ? !canAddCantrip : !canAddSpell
            const isDisabled = !beingAdded && !alreadyKnown && !beingRemoved && atLimit

            return (
              <div className="relative group">
                <button
                  disabled={isDisabled}
                  onClick={() => {
                    if (beingAdded) {
                      setSpellsAdded(a => a.filter(x => x !== sp.id))
                    } else if (alreadyKnown) {
                      setSpellsRemoved(r => [...r, sp.id])
                    } else if (beingRemoved) {
                      setSpellsRemoved(r => r.filter(x => x !== sp.id))
                    } else if (!atLimit) {
                      setSpellsAdded(a => [...a, sp.id])
                    }
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded border transition-colors ${
                    beingAdded ? 'border-green-600 bg-green-900/30 text-white'
                    : beingRemoved ? 'border-red-700/60 bg-red-900/20 text-gray-500'
                    : alreadyKnown ? 'border-gold/50 bg-gold/5 text-white'
                    : isDisabled ? 'border-dark-border bg-dark-card/50 text-gray-700 cursor-not-allowed'
                    : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                  }`}
                >
                  <div className="font-display text-xs leading-tight">{sp.name}</div>
                  <div className="text-[10px] font-body text-gold/60 mt-0.5">
                    {sp.school}{sp.concentration ? ' · Conc.' : ''}
                  </div>
                  <div className="text-[10px] font-body text-gray-600 mt-0.5 leading-tight">
                    {sp.castingTime} · {sp.range}
                  </div>
                  {beingAdded && <div className="text-[10px] text-green-400 mt-0.5 font-body">+ Adding</div>}
                  {beingRemoved && <div className="text-[10px] text-red-400 mt-0.5 font-body line-through">Removing</div>}
                  {alreadyKnown && !beingRemoved && (
                    <div className="text-[10px] text-gold/40 mt-0.5 font-body">Known — click to remove</div>
                  )}
                </button>
                {/* Hover tooltip */}
                <div className="pointer-events-none absolute bottom-full left-0 mb-1.5 z-50 w-72 bg-dark-surface border border-gold/40 rounded shadow-2xl px-3 py-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="text-gold font-display text-xs mb-1">{sp.name}</div>
                  <div className="text-[10px] font-body text-gray-400 mb-1.5">
                    {sp.level === 0 ? 'Cantrip' : `${['1st','2nd','3rd','4th','5th','6th','7th','8th','9th'][sp.level-1]}-level`} {sp.school}
                    {sp.concentration ? ' · Concentration' : ''}
                    {sp.duration ? ` · ${sp.duration}` : ''}
                  </div>
                  <p className="text-[11px] font-body text-gray-300 leading-relaxed">{sp.description}</p>
                </div>
              </div>
            )
          }

          const spellsByLevel: Spell[][] = []
          if (cantripsForClass.length > 0) spellsByLevel.push(cantripsForClass)
          for (let lv = 1; lv <= maxSL; lv++) {
            const group = levelSpellsForClass.filter(s => s.level === lv)
            if (group.length > 0) spellsByLevel.push(group)
          }

          const filteredGroups = spellsByLevel.map(group =>
            group.filter(s => !spellFilter || s.name.toLowerCase().includes(spellFilter.toLowerCase()))
          ).filter(g => g.length > 0)

          const styleLabel = spellLimit.spells > 0
            ? (spellLimit.cantrips > 0
              ? `${previewClassCantrips.length}/${spellLimit.cantrips} cantrips · ${previewClassSpells.length}/${spellLimit.spells} spells`
              : `${previewClassSpells.length}/${spellLimit.spells} spells`)
            : ''

          const removedPaladinSpells = spellsRemoved.length > 0
            ? spells.filter(s => spellsRemoved.includes(s.id))
            : []

          return (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-display text-gold mb-1">
                  {isEbonBlade ? 'Death Knight Spells' : `${chosenClass} Spells`}
                </h2>
                <div className="flex items-center gap-4 text-sm font-body text-gray-400">
                  {isEbonBlade
                    ? <span className="text-gray-500">Death Knight-exclusive spell list replaces Paladin spells.</span>
                    : <span>Max spell level: {maxSL > 0 ? ORDINALS[maxSL - 1] : '—'}</span>
                  }
                  {styleLabel && <span className="text-gold/70">{styleLabel}</span>}
                </div>
              </div>

              {isEbonBlade && removedPaladinSpells.length > 0 && (
                <div className="bg-red-900/20 border border-red-700/40 rounded px-4 py-2.5 font-body text-xs text-red-300">
                  <span className="font-display text-red-400">Paladin spells removed: </span>
                  {removedPaladinSpells.map(s => s.name).join(', ')}
                </div>
              )}

              <input
                type="text"
                placeholder="Search spells…"
                value={spellFilter}
                onChange={e => setSpellFilter(e.target.value)}
                className="w-full bg-dark-surface border border-dark-border rounded px-3 py-2 text-sm font-body text-gray-300 placeholder-gray-600 focus:outline-none focus:border-gold/40"
              />

              {filteredGroups.map(group => {
                const lv = group[0].level
                const isCantrip = lv === 0
                const count = isCantrip ? previewClassCantrips.length : previewClassSpells.length
                const limit = isCantrip ? spellLimit.cantrips : spellLimit.spells
                const header = isCantrip ? 'Cantrips' : `${ORDINALS[lv - 1]} Level`
                const countLabel = limit > 0 ? `${count} / ${limit}` : `${count}`

                return (
                  <div key={lv}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-gray-400 font-display text-xs uppercase tracking-wider">{header}</h3>
                      <span className={`text-xs font-body ${count >= limit && limit > 0 ? 'text-gold' : 'text-gray-600'}`}>
                        {countLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {group.map(sp => <SpellCard key={sp.id} sp={sp} />)}
                    </div>
                  </div>
                )
              })}

              {filteredGroups.length === 0 && (
                <p className="text-gray-600 font-body text-sm italic">No spells match your search.</p>
              )}
            </div>
          )
        })()}

        {/* ── Step: ASI / Feat ──────────────────────────────────────────── */}
        {currentStep === 'asi' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display text-gold mb-1">Ability Score Improvement</h2>
              <p className="text-gray-400 font-body text-sm">Increase two ability scores by 1, one by 2, or choose a feat.</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setAsiOrFeat('asi')}
                className={`px-4 py-2 rounded border font-display text-sm transition-colors ${
                  asiOrFeat === 'asi' ? 'border-gold bg-gold/10 text-white' : 'border-dark-border text-gray-400 hover:border-gold/40'
                }`}
              >
                Ability Score Improvement
              </button>
              <button
                onClick={() => setAsiOrFeat('feat')}
                className={`px-4 py-2 rounded border font-display text-sm transition-colors ${
                  asiOrFeat === 'feat' ? 'border-gold bg-gold/10 text-white' : 'border-dark-border text-gray-400 hover:border-gold/40'
                }`}
              >
                Choose a Feat
              </button>
            </div>

            {asiOrFeat === 'asi' && (
              <div>
                <p className="text-gray-500 font-body text-xs mb-3">
                  Distribute +2 points across ability scores. Max +2 to any one score.{' '}
                  ({Object.values(asiChoice).reduce((a, b) => a + b, 0)}/2 points used)
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {ABILITY_NAMES.map(ab => {
                    const current = character![ab]
                    const added = asiChoice[ab] ?? 0
                    const total = current + added
                    return (
                      <div key={ab} className="text-center bg-dark-card border border-dark-border rounded py-3 px-2">
                        <div className="text-gray-500 font-display text-xs">{ab.toUpperCase()}</div>
                        <div className="text-white text-lg font-display">{total}</div>
                        <div className="text-gold text-xs font-body">{modifier(total)}</div>
                        <div className="flex justify-center gap-1 mt-1">
                          <button
                            onClick={() => setAsiChoice(prev => {
                              const n = { ...prev, [ab]: (prev[ab] ?? 0) - 1 }
                              if (n[ab] <= 0) delete n[ab]
                              return n
                            })}
                            disabled={(asiChoice[ab] ?? 0) <= 0}
                            className="w-5 h-5 rounded bg-dark-surface text-gray-400 hover:text-white font-display text-xs disabled:opacity-30 disabled:cursor-not-allowed"
                          >−</button>
                          <button
                            onClick={() => setAsiChoice(prev => ({
                              ...prev,
                              [ab]: Math.min(2, (prev[ab] ?? 0) + 1),
                            }))}
                            disabled={
                              (asiChoice[ab] ?? 0) >= 2 ||
                              Object.values(asiChoice).reduce((a, b) => a + b, 0) >= 2
                            }
                            className="w-5 h-5 rounded bg-dark-surface text-gray-400 hover:text-white font-display text-xs disabled:opacity-30 disabled:cursor-not-allowed"
                          >+</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {asiOrFeat === 'feat' && (
              <div>
                <p className="text-gray-500 font-body text-xs mb-3">Choose a feat from the list below.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
                  {generalFeats
                    .filter(f => f.category !== 'Eldritch Invocation')
                    .map(feat => {
                      const sel = featChoice === feat.name
                      return (
                        <button
                          key={feat.id}
                          onClick={() => {
                            setFeatChoice(feat.name)
                            setFeatGrantedSpells([])
                            setFeatGrantedFreeSpells([])
                            setFeatChosenSkills([])
                          }}
                          className={`text-left px-3 py-2.5 rounded border transition-colors ${
                            sel ? 'border-gold bg-gold/10 text-white'
                            : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                          }`}
                        >
                          <div className="font-display text-xs">{feat.name}</div>
                          {feat.category && <div className="text-[10px] font-body text-gold/50 mt-0.5">{feat.category}</div>}
                          <div className="text-[10px] font-body text-gray-500 mt-1 leading-tight line-clamp-2">{feat.description}</div>
                        </button>
                      )
                    })}
                </div>
                {FEAT_SPELL_GRANTS[featChoice] && (
                  <MagicInitiateSpellPicker
                    featName={featChoice}
                    existingSpells={[...(character?.spellsKnown ?? []), ...spellsAdded]}
                    selected={featGrantedSpells}
                    freeSelected={featGrantedFreeSpells}
                    onChange={(spells, free) => { setFeatGrantedSpells(spells); setFeatGrantedFreeSpells(free) }}
                  />
                )}
                {(() => {
                  const grant = featChoice ? FEAT_SKILLS[featChoice] : null
                  if (!grant) return null
                  const fixedSkills = grant.fixed
                  const existingProfs = character?.skillProficiencies ?? []
                  const warnings = fixedSkills.filter(s => existingProfs.includes(s))
                  const needsChoices = grant.choiceCount > 0
                  const choicePool = grant.choiceFrom ?? ['Acrobatics', 'Animal Handling', 'Arcana', 'Athletics', 'Deception', 'History', 'Insight', 'Intimidation', 'Investigation', 'Medicine', 'Nature', 'Perception', 'Performance', 'Persuasion', 'Religion', 'Sleight of Hand', 'Stealth', 'Survival']
                  return (
                    <div className="mt-4 space-y-3">
                      {warnings.length > 0 && (
                        <div className="bg-amber-900/30 border border-amber-500/50 rounded px-4 py-2.5">
                          <p className="text-amber-300 font-body text-xs leading-relaxed">
                            <span className="font-display text-amber-400">Warning</span> — {featChoice} grants {warnings.join(', ')}, but you already have {warnings.length > 1 ? 'these proficiencies' : 'this proficiency'}. The grant is wasted.
                          </p>
                        </div>
                      )}
                      {fixedSkills.length > 0 && (
                        <div className="bg-dark-card border border-gold/20 rounded px-4 py-2.5">
                          <p className="text-gold/80 font-body text-xs">
                            <span className="font-display">Feat Bonus</span> — Auto-grants: {fixedSkills.join(', ')}
                          </p>
                        </div>
                      )}
                      {needsChoices && (
                        <div>
                          <p className="text-gray-400 font-body text-xs mb-2">
                            {featChoice} grants {grant.choiceCount} skill choice{grant.choiceCount > 1 ? 's' : ''} ({featChosenSkills.length}/{grant.choiceCount} chosen):
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {choicePool
                              .filter(s => !existingProfs.includes(s) && !fixedSkills.includes(s))
                              .map(skill => {
                                const sel = featChosenSkills.includes(skill)
                                const canAdd = !sel && featChosenSkills.length < grant.choiceCount
                                return (
                                  <button
                                    key={skill}
                                    onClick={() => {
                                      if (sel) setFeatChosenSkills(featChosenSkills.filter(s => s !== skill))
                                      else if (canAdd) setFeatChosenSkills([...featChosenSkills, skill])
                                    }}
                                    className={`px-3 py-2 rounded border text-xs font-body text-left transition-all ${
                                      sel
                                        ? 'border-gold bg-gold/10 text-gold cursor-pointer'
                                        : canAdd
                                          ? 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/50 cursor-pointer'
                                          : 'border-dark-border bg-dark-card text-gray-600 cursor-not-allowed opacity-50'
                                    }`}
                                  >
                                    {skill}
                                  </button>
                                )
                              })}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })()}
              </div>
            )}
          </div>
        )}

        {/* ── Step: Confirm ─────────────────────────────────────────────── */}
        {currentStep === 'confirm' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display text-gold mb-1">Confirm Level Up</h2>
              <p className="text-gray-400 font-body text-sm">Review your choices before leveling up.</p>
            </div>

            <div className="bg-dark-card border border-dark-border rounded p-4 space-y-2 font-body text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Character Level</span>
                <span className="text-white font-display">{character.level} → {totalLevel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Class</span>
                <span className="text-white font-display">{chosenClass} {newClassLevel - 1} → {newClassLevel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Proficiency Bonus</span>
                <span className="text-white font-display">+{character.proficiencyBonus} → +{newProfBonus}</span>
              </div>
              {chosenFightingStyle && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Fighting Style</span>
                  <span className="text-gold font-display">{chosenFightingStyle}</span>
                </div>
              )}
              {chosenSubclass && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Subclass</span>
                  <span className="text-gold font-display">{chosenSubclass}</span>
                </div>
              )}
              {steps.includes('weaponMastery') && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Weapon Masteries</span>
                  <span className="text-white font-display">{chosenMasteries.length} selected</span>
                </div>
              )}
              {spellsAdded.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Spells learned</span>
                  <span className="text-green-400 font-display">+{spellsAdded.length}</span>
                </div>
              )}
              {spellsRemoved.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Spells forgotten</span>
                  <span className="text-red-400 font-display">−{spellsRemoved.length}</span>
                </div>
              )}
              {steps.includes('asi') && (
                <div className="flex justify-between">
                  <span className="text-gray-400">ASI / Feat</span>
                  <span className="text-gold font-display">
                    {asiOrFeat === 'feat' ? featChoice : Object.entries(asiChoice).map(([k, v]) => `${k.toUpperCase()} +${v}`).join(', ')}
                  </span>
                </div>
              )}
              {raceGrantsThisLevel.length > 0 && (
                <div className="pt-2 border-t border-dark-border">
                  <div className="text-gray-400 text-sm mb-1">Race spells unlocked at level {totalLevel}</div>
                  {raceGrantsThisLevel.map(g => (
                    <div key={g.spellName} className="flex justify-between">
                      <span className="text-gold font-display text-xs">{g.spellName}</span>
                      <span className="text-gray-500 font-body text-xs">{g.freeCast ? 'once per long rest' : 'cantrip'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full py-3 bg-gold/90 text-dark-bg rounded font-display text-sm hover:bg-gold transition-colors disabled:opacity-50"
            >
              {submitting ? 'Leveling up…' : `Level Up to ${totalLevel}!`}
            </button>
          </div>
        )}

        {/* Navigation */}
        {currentStep !== 'confirm' && (
          <div className="flex justify-between mt-10">
            <button
              onClick={back}
              className="px-6 py-3 border border-dark-border rounded font-display text-sm text-gray-400 hover:border-gold/50 hover:text-white transition-colors"
            >
              ← {currentStepIdx === 0 ? 'Cancel' : 'Back'}
            </button>
            <button
              onClick={next}
              disabled={!canAdvanceCurrentStep()}
              className="px-8 py-3 bg-gold/90 text-dark-bg rounded font-display text-sm hover:bg-gold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        )}
        {currentStep === 'confirm' && (
          <div className="mt-6">
            <button onClick={back} className="text-gray-500 hover:text-gray-300 font-body text-sm transition-colors">← Back</button>
          </div>
        )}
      </div>
    </div>
  )
}
