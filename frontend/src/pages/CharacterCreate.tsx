import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CLASSES } from '../data/classes'
import { POINT_BUY_TOTAL, pointsSpent } from '../types/character'
import type { AbilityScores, CharacterDraft } from '../types/character'
import { calculateAC, initialSlotsFromCreation } from '../data/equipment'
import {
  FIGHTING_STYLE_LEVEL, WEAPON_MASTERY_STARTING, CLASS_LEVEL_FEATURES,
  getFeatSkillGrant, FEAT_SPELL_GRANTS,
} from '../data/levelFeatures'
import { getRaceGrants } from '../data/raceGrants'
import type { LevelFeatureDef } from '../data/levelFeatures'
import StepName from '../components/steps/StepName'
import StepSpecies from '../components/steps/StepSpecies'
import StepClass from '../components/steps/StepClass'
import StepBackground from '../components/steps/StepBackground'
import StepAbilityScores from '../components/steps/StepAbilityScores'
import StepSkills from '../components/steps/StepSkills'
import StepEquipment from '../components/steps/StepEquipment'
import StepReview from '../components/steps/StepReview'
import StepClassFeatures from '../components/steps/StepClassFeatures'

const STEPS = ['Name', 'Race', 'Class', 'Class Features', 'Background', 'Ability Scores', 'Skills', 'Equipment', 'Review']

const EMPTY_SCORES: AbilityScores = { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 }

function emptyDraft(): CharacterDraft {
  return {
    name: '',
    lastName: '',
    species: '',
    lineage: '',
    heightCm: 0,
    weightKg: 0,
    hairColor: '',
    eyeColor: '',
    skinColor: '',
    age: 0,
    class: '',
    feat: '',
    feat2: '',
    backgroundSkills: [],
    backgroundStory: '',
    baseScores: { ...EMPTY_SCORES },
    abilityBonusPlus2: '',
    abilityBonusPlus1: '',
    chosenSkills: [],
    armorType: '',
    weapon: '',
    hasShield: false,
    hasCape: false,
    hasCowl: false,
    fightingStyle: '',
    weaponMasteries: [],
    spellsKnown: [],
    invocations: [],
    featureChoices: {},
    featGrantedSpells: [],
    featGrantedFreeSpells: [],
    feat2GrantedSpells: [],
    feat2GrantedFreeSpells: [],
  }
}

function canAdvance(step: number, draft: CharacterDraft): boolean {
  switch (step) {
    case 0: return draft.name.trim().length >= 2
    case 1: return draft.species !== '' && draft.heightCm > 0 && draft.weightKg > 0 && draft.age > 0
    case 2: return draft.class !== ''
    case 3: {
      if (FIGHTING_STYLE_LEVEL[draft.class] === 1 && !draft.fightingStyle) return false
      const masteryCount = WEAPON_MASTERY_STARTING[draft.class] ?? 0
      if (masteryCount > 0 && draft.weaponMasteries.length < masteryCount) return false
      // All option features at level 1 must be chosen
      const optionFeats = (CLASS_LEVEL_FEATURES[draft.class]?.[1] ?? [])
        .filter((f: LevelFeatureDef) => f.options && f.isChoice)
      for (const f of optionFeats) {
        if (!draft.featureChoices[`${draft.class}:${f.name}`]) return false
      }
      return true
    }
    case 4: {
      const featOk = draft.feat !== ''
      const feat2Ok = draft.species !== 'Human' || draft.feat2 !== ''
      if (!featOk || !feat2Ok || draft.backgroundSkills.length !== 2) return false
      const grant1 = FEAT_SPELL_GRANTS[draft.feat]
      if (grant1 && draft.featGrantedSpells.length < grant1.cantrips + grant1.levelOneSpells) return false
      const grant2 = draft.feat2 ? FEAT_SPELL_GRANTS[draft.feat2] : null
      if (grant2 && draft.feat2GrantedSpells.length < grant2.cantrips + grant2.levelOneSpells) return false
      return true
    }
    case 5: {
      const spent = pointsSpent(draft.baseScores)
      return spent <= POINT_BUY_TOTAL && draft.abilityBonusPlus2 !== '' && draft.abilityBonusPlus1 !== ''
    }
    case 6: {
      const classData = CLASSES.find(c => c.name === draft.class)
      const classSkillCount = classData?.numSkillChoices ?? 2
      const { choiceCount } = getFeatSkillGrant([draft.feat, draft.feat2].filter(Boolean))
      const raceGrant = getRaceGrants(draft.species, draft.lineage)
      return draft.chosenSkills.length === classSkillCount + choiceCount + (raceGrant.skillChoiceCount ?? 0)
    }
    case 7: return draft.armorType !== '' && draft.weapon !== ''
    default: return true
  }
}

export default function CharacterCreate() {
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<CharacterDraft>(emptyDraft())
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const campaignId = searchParams.get('campaign') ?? ''
  const [campaignName, setCampaignName] = useState('')
  const [bannedFeats, setBannedFeats] = useState<string[]>([])
  const [bannedRaces, setBannedRaces] = useState<string[]>([])
  const [spellNameToId, setSpellNameToId] = useState<Record<string, string>>({})

  useEffect(() => {
    fetch('/api/spells')
      .then(r => r.json())
      .then((spells: { id: string; name: string }[]) => {
        const map: Record<string, string> = {}
        for (const s of spells) map[s.name] = s.id
        setSpellNameToId(map)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!campaignId) return
    fetch(`/api/campaigns/${campaignId}`)
      .then(r => r.json())
      .then(data => {
        setCampaignName(data.name ?? '')
        setBannedFeats(data.bannedFeats ?? [])
        setBannedRaces(data.bannedRaces ?? [])
      })
      .catch(() => {})
  }, [campaignId])

  function updateDraft(partial: Partial<CharacterDraft>) {
    setDraft(prev => ({ ...prev, ...partial }))
  }

  async function handleSubmit() {
    setSubmitting(true)
    const classData = CLASSES.find(c => c.name === draft.class)

    const finalScores: AbilityScores = { ...draft.baseScores }
    if (draft.abilityBonusPlus2) finalScores[draft.abilityBonusPlus2] += 2
    if (draft.abilityBonusPlus1) finalScores[draft.abilityBonusPlus1] += 1

    const conMod = Math.floor((finalScores.con - 10) / 2)
    const hp = (classData?.hitDie ?? 8) + conMod
    const { fixed: fixedFeatSkills } = getFeatSkillGrant([draft.feat, draft.feat2].filter(Boolean))
    const raceGrant = getRaceGrants(draft.species, draft.lineage)
    const allSkills = [...new Set([...draft.backgroundSkills, ...draft.chosenSkills, ...fixedFeatSkills, ...(raceGrant.skills ?? [])])]
    const ac = calculateAC(draft.armorType, draft.hasShield, finalScores, draft.class)
    const equipmentSlots = initialSlotsFromCreation(draft.armorType, draft.weapon, draft.hasShield)

    const payload = {
      name: draft.name.trim(),
      lastName: draft.lastName.trim(),
      species: draft.species,
      lineage: draft.lineage,
      class: draft.class,
      background: '',
      level: 1,
      str: finalScores.str,
      dex: finalScores.dex,
      con: finalScores.con,
      int: finalScores.int,
      wis: finalScores.wis,
      cha: finalScores.cha,
      hp,
      proficiencyBonus: 2,
      skillProficiencies: allSkills,
      savingThrowProficiencies: classData?.savingThrows ?? [],
      feat: draft.feat,
      feat2: draft.feat2,
      equipment: [],
      armorType: draft.armorType,
      weapon: draft.weapon,
      hasShield: draft.hasShield,
      hasCape: draft.hasCape,
      hasCowl: draft.hasCowl,
      ac,
      equipmentSlots,
      heightCm: draft.heightCm,
      weightKg: draft.weightKg,
      hairColor: draft.hairColor,
      eyeColor: draft.eyeColor,
      skinColor: draft.skinColor,
      age: draft.age,
      abilityBonusPlus2: draft.abilityBonusPlus2,
      abilityBonusPlus1: draft.abilityBonusPlus1,
      backgroundStory: draft.backgroundStory,
      campaignId,
      classLevels: { [draft.class]: 1 },
      spellsKnown: (() => {
        const raceSpellsAtCreation = (raceGrant.spells ?? []).filter(s => s.atLevel === 1)
        const raceSpellIds = raceSpellsAtCreation.map(s => spellNameToId[s.spellName]).filter(Boolean)
        return [...draft.spellsKnown, ...draft.featGrantedSpells, ...draft.feat2GrantedSpells, ...raceSpellIds]
      })(),
      characterFeatures: {
        fightingStyles: draft.fightingStyle ? { [draft.class]: draft.fightingStyle } : {},
        subclasses: {},
        invocations: draft.invocations,
        weaponMasteries: draft.weaponMasteries,
        levelFeats: [],
        featureChoices: draft.featureChoices,
        freeSpells: (() => {
          const raceSpellsAtCreation = (raceGrant.spells ?? []).filter(s => s.atLevel === 1 && s.freeCast)
          const raceFreeIds = raceSpellsAtCreation.map(s => spellNameToId[s.spellName]).filter(Boolean)
          return [...draft.featGrantedFreeSpells, ...draft.feat2GrantedFreeSpells, ...raceFreeIds]
        })(),
      },
    }

    try {
      const res = await fetch('/api/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        navigate(campaignId ? `/campaigns/${campaignId}` : '/characters')
      } else {
        alert('Failed to save character. Please try again.')
      }
    } catch {
      alert('Could not reach the server.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleClassSelect(cls: string) {
    updateDraft({ class: cls, chosenSkills: [], fightingStyle: '', weaponMasteries: [], spellsKnown: [], invocations: [], featureChoices: {} })
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      <div className="border-b border-dark-border bg-dark-surface px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-display text-gold">Character Creation</h1>
            {campaignName && (
              <p className="text-xs font-body text-gray-500 mt-0.5">Campaign: <span className="text-gold/70">{campaignName}</span></p>
            )}
          </div>
          <button
            onClick={() => navigate(campaignId ? `/campaigns/${campaignId}` : '/characters')}
            className="text-gray-400 hover:text-white font-body text-sm transition-colors"
          >
            ← {campaignId ? 'Back to Campaign' : 'Back to Characters'}
          </button>
        </div>
      </div>

      <div className="bg-dark-surface border-b border-dark-border px-6 py-3 overflow-x-auto">
        <div className="max-w-4xl mx-auto flex items-center gap-1 min-w-max">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-1">
              <button
                onClick={() => i < step && setStep(i)}
                className={`px-3 py-1 rounded text-xs font-display transition-colors whitespace-nowrap
                  ${i === step
                    ? 'bg-gold text-dark-bg'
                    : i < step
                      ? 'text-gold/70 hover:text-gold cursor-pointer'
                      : 'text-gray-600 cursor-default'
                  }`}
              >
                {i + 1}. {s}
              </button>
              {i < STEPS.length - 1 && <span className="text-dark-border">›</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-10">
        {step === 0 && (
          <StepName
            name={draft.name}
            lastName={draft.lastName}
            onChange={(name, lastName) => updateDraft({ name, lastName })}
          />
        )}
        {step === 1 && (
          <StepSpecies
            selected={draft.species}
            physical={{
              lineage: draft.lineage,
              heightCm: draft.heightCm,
              weightKg: draft.weightKg,
              hairColor: draft.hairColor,
              eyeColor: draft.eyeColor,
              skinColor: draft.skinColor,
              age: draft.age,
            }}
            bannedRaces={bannedRaces}
            onSelect={(species, physical) => updateDraft({
              species,
              lineage: physical.lineage,
              heightCm: physical.heightCm,
              weightKg: physical.weightKg,
              hairColor: physical.hairColor,
              eyeColor: physical.eyeColor,
              skinColor: physical.skinColor,
              age: physical.age,
            })}
          />
        )}
        {step === 2 && <StepClass selected={draft.class} onSelect={handleClassSelect} />}
        {step === 3 && (
          <StepClassFeatures
            className={draft.class}
            fightingStyle={draft.fightingStyle}
            weaponMasteries={draft.weaponMasteries}
            spellsKnown={draft.spellsKnown}
            invocations={draft.invocations}
            featureChoices={draft.featureChoices}
            onChangeFightingStyle={fightingStyle => updateDraft({ fightingStyle })}
            onChangeWeaponMasteries={weaponMasteries => updateDraft({ weaponMasteries })}
            onChangeSpells={spellsKnown => updateDraft({ spellsKnown })}
            onChangeInvocations={invocations => updateDraft({ invocations })}
            onChangeFeatureChoices={featureChoices => updateDraft({ featureChoices })}
          />
        )}
        {step === 4 && (
          <StepBackground
            species={draft.species}
            feat={draft.feat}
            feat2={draft.feat2}
            backgroundSkills={draft.backgroundSkills}
            backgroundStory={draft.backgroundStory}
            bannedFeats={bannedFeats}
            existingSpells={draft.spellsKnown}
            featGrantedSpells={draft.featGrantedSpells}
            featGrantedFreeSpells={draft.featGrantedFreeSpells}
            feat2GrantedSpells={draft.feat2GrantedSpells}
            feat2GrantedFreeSpells={draft.feat2GrantedFreeSpells}
            onChangeFeat={feat => updateDraft({ feat, featGrantedSpells: [], featGrantedFreeSpells: [] })}
            onChangeFeat2={feat2 => updateDraft({ feat2, feat2GrantedSpells: [], feat2GrantedFreeSpells: [] })}
            onChangeSkills={backgroundSkills => updateDraft({ backgroundSkills })}
            onChangeStory={backgroundStory => updateDraft({ backgroundStory })}
            onChangeFeatSpells={(featGrantedSpells, featGrantedFreeSpells) => updateDraft({ featGrantedSpells, featGrantedFreeSpells })}
            onChangeFeat2Spells={(feat2GrantedSpells, feat2GrantedFreeSpells) => updateDraft({ feat2GrantedSpells, feat2GrantedFreeSpells })}
          />
        )}
        {step === 5 && (
          <StepAbilityScores
            scores={draft.baseScores}
            bonusPlus2={draft.abilityBonusPlus2}
            bonusPlus1={draft.abilityBonusPlus1}
            onChange={(baseScores, abilityBonusPlus2, abilityBonusPlus1) =>
              updateDraft({ baseScores, abilityBonusPlus2, abilityBonusPlus1 })
            }
          />
        )}
        {step === 6 && (() => {
          const rg = getRaceGrants(draft.species, draft.lineage)
          return (
            <StepSkills
              selectedClass={draft.class}
              backgroundSkills={draft.backgroundSkills}
              chosenSkills={draft.chosenSkills}
              feat={draft.feat}
              feat2={draft.feat2}
              raceGrantedSkills={rg.skills ?? []}
              raceSkillChoiceCount={rg.skillChoiceCount ?? 0}
              onChange={chosenSkills => updateDraft({ chosenSkills })}
            />
          )
        })()}
        {step === 7 && (() => {
          const finalScores: AbilityScores = { ...draft.baseScores }
          if (draft.abilityBonusPlus2) finalScores[draft.abilityBonusPlus2 as keyof AbilityScores] += 2
          if (draft.abilityBonusPlus1) finalScores[draft.abilityBonusPlus1 as keyof AbilityScores] += 1
          return (
            <StepEquipment
              className={draft.class}
              scores={finalScores}
              armorType={draft.armorType}
              weapon={draft.weapon}
              hasShield={draft.hasShield}
              hasCape={draft.hasCape}
              hasCowl={draft.hasCowl}
              featureChoices={draft.featureChoices}
              feats={[draft.feat, draft.feat2].filter(Boolean)}
              onChangeArmor={armorType => updateDraft({ armorType })}
              onChangeWeapon={weapon => updateDraft({ weapon })}
              onChangeShield={hasShield => updateDraft({ hasShield })}
              onChangeCape={hasCape => updateDraft({ hasCape })}
              onChangeCowl={hasCowl => updateDraft({ hasCowl })}
            />
          )
        })()}
        {step === 8 && <StepReview draft={draft} onSubmit={handleSubmit} submitting={submitting} />}

        {step < 8 && (
          <div className="flex justify-between mt-10">
            <button
              onClick={() => setStep(s => s - 1)}
              disabled={step === 0}
              className="px-6 py-3 border border-dark-border rounded font-display text-sm text-gray-400
                         hover:border-gold/50 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={!canAdvance(step, draft)}
              className="px-8 py-3 bg-gold/90 text-dark-bg rounded font-display text-sm
                         hover:bg-gold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
