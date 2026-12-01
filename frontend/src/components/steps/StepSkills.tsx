import { CLASSES } from '../../data/classes'
import { ALL_SKILLS } from '../../data/skills'
import { FEAT_SKILLS, getFeatSkillGrant } from '../../data/levelFeatures'

interface Props {
  selectedClass: string
  backgroundSkills: string[]
  chosenSkills: string[]
  feat?: string
  feat2?: string
  onChange: (skills: string[]) => void
}

export default function StepSkills({ selectedClass, backgroundSkills, chosenSkills, feat = '', feat2 = '', onChange }: Props) {
  const classData = CLASSES.find(c => c.name === selectedClass)
  const numClassChoices = classData?.numSkillChoices ?? 2
  const availableClassChoices = classData?.skillChoices ?? []

  const featsArr = [feat, feat2].filter(Boolean)
  const { fixed: fixedFeatSkills, choiceCount } = getFeatSkillGrant(featsArr)

  // All "auto-granted" skills (can't be removed, don't count toward class picks)
  const autoGranted = new Set([...backgroundSkills, ...fixedFeatSkills])

  // Determine which feat skills have a limited choice pool
  const choiceFromLimited: string[] = []
  for (const f of featsArr) {
    const grant = FEAT_SKILLS[f]
    if (grant && grant.choiceCount > 0 && grant.choiceFrom) {
      for (const s of grant.choiceFrom) {
        if (!choiceFromLimited.includes(s)) choiceFromLimited.push(s)
      }
    }
  }
  const hasLimitedPool = choiceFromLimited.length > 0 && featsArr.some(f => {
    const g = FEAT_SKILLS[f]
    return g && g.choiceCount > 0 && g.choiceFrom
  })
  const hasOpenPool = featsArr.some(f => {
    const g = FEAT_SKILLS[f]
    return g && g.choiceCount > 0 && !g.choiceFrom
  })

  const totalChoices = numClassChoices + choiceCount

  // Build skill list
  const allAvailableSkills = (() => {
    const base = new Set([...backgroundSkills, ...availableClassChoices, ...fixedFeatSkills])
    if (hasOpenPool) {
      for (const s of ALL_SKILLS) base.add(s.name)
    } else if (hasLimitedPool) {
      for (const s of choiceFromLimited) base.add(s)
    }
    return [...base].sort()
  })()

  function toggle(skill: string) {
    if (autoGranted.has(skill)) return
    if (chosenSkills.includes(skill)) {
      onChange(chosenSkills.filter(s => s !== skill))
    } else if (chosenSkills.length < totalChoices) {
      onChange([...chosenSkills, skill])
    }
  }

  const chosenCount = chosenSkills.length

  // Describe the feat bonus for the banner
  const featBonusLines: string[] = []
  for (const f of featsArr) {
    const grant = FEAT_SKILLS[f]
    if (!grant) continue
    const parts: string[] = []
    if (grant.fixed.length > 0) parts.push(`${grant.fixed.join(', ')} (auto-granted)`)
    if (grant.choiceCount > 0) {
      const pool = grant.choiceFrom ? ` from {${grant.choiceFrom.join(', ')}}` : ''
      parts.push(`+${grant.choiceCount} choice${grant.choiceCount > 1 ? 's' : ''}${pool}`)
    }
    if (parts.length > 0) featBonusLines.push(`${f}: ${parts.join(' · ')}`)
  }

  return (
    <div>
      <h2 className="text-3xl font-display text-gold mb-2 text-center">Class Skills</h2>
      <p className="text-gray-400 font-body text-lg mb-2 text-center">
        Pick <span className="text-gold">{totalChoices}</span> skill{totalChoices !== 1 ? 's' : ''} ({chosenCount}/{totalChoices} chosen).
      </p>
      <p className="text-center text-gray-500 font-body text-sm mb-2">
        Gold = auto-granted (background or feat). Click to toggle class skills.
      </p>

      {featBonusLines.length > 0 && (
        <div className="max-w-2xl mx-auto mb-4 bg-dark-card border border-gold/30 rounded px-4 py-2.5 space-y-1">
          {featBonusLines.map(line => (
            <p key={line} className="text-gold/80 font-body text-xs leading-relaxed">
              <span className="font-display">Feat Bonus</span> — {line}
            </p>
          ))}
        </div>
      )}

      <div className="max-w-2xl mx-auto grid grid-cols-3 gap-2">
        {allAvailableSkills.map(skill => {
          const fromAuto = autoGranted.has(skill)
          const chosen = chosenSkills.includes(skill)
          const isClassSkill = availableClassChoices.includes(skill)
          const isFeatFixed = fixedFeatSkills.includes(skill)
          const isFeatChoice = !isClassSkill && !isFeatFixed && (hasOpenPool || choiceFromLimited.includes(skill))
          const isSelectable = isClassSkill || isFeatChoice
          const canAdd = !chosen && chosenCount < totalChoices && !fromAuto

          return (
            <button
              key={skill}
              onClick={() => toggle(skill)}
              disabled={!isSelectable && !fromAuto}
              className={`px-3 py-2.5 rounded border text-sm font-body text-left transition-all
                ${fromAuto
                  ? 'border-gold/60 bg-gold/10 text-gold cursor-default'
                  : chosen
                    ? 'border-gold bg-gold/10 text-gold cursor-pointer'
                    : canAdd && isSelectable
                      ? 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/50 cursor-pointer'
                      : 'border-dark-border bg-dark-card text-gray-600 cursor-not-allowed opacity-50'
                }`}
            >
              <span>{skill}</span>
              {fromAuto && backgroundSkills.includes(skill) && <span className="ml-1 text-xs opacity-70">(bg)</span>}
              {isFeatFixed && <span className="ml-1 text-xs opacity-70">(feat)</span>}
              {!fromAuto && isFeatChoice && <span className="ml-1 text-xs text-gold/50">(feat pick)</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
