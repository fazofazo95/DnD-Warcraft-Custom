import { CLASSES } from '../../data/classes'

interface Props {
  selectedClass: string
  backgroundSkills: string[]
  chosenSkills: string[]
  onChange: (skills: string[]) => void
}

export default function StepSkills({ selectedClass, backgroundSkills, chosenSkills, onChange }: Props) {
  const classData = CLASSES.find(c => c.name === selectedClass)
  const numChoices = classData?.numSkillChoices ?? 2
  const availableChoices = classData?.skillChoices ?? []

  function toggle(skill: string) {
    if (backgroundSkills.includes(skill)) return
    if (chosenSkills.includes(skill)) {
      onChange(chosenSkills.filter(s => s !== skill))
    } else if (chosenSkills.length < numChoices) {
      onChange([...chosenSkills, skill])
    }
  }

  const allSkills = [...new Set([...backgroundSkills, ...availableChoices])].sort()

  return (
    <div>
      <h2 className="text-3xl font-display text-gold mb-2 text-center">Class Skills</h2>
      <p className="text-gray-400 font-body text-lg mb-2 text-center">
        Pick <span className="text-gold">{numChoices}</span> skills from your class list ({chosenSkills.length}/{numChoices} chosen).
      </p>
      <p className="text-center text-gray-500 font-body text-sm mb-6">
        Gold = from background (already included). Click to toggle class skills.
      </p>

      <div className="max-w-2xl mx-auto grid grid-cols-3 gap-2">
        {allSkills.map(skill => {
          const fromBg = backgroundSkills.includes(skill)
          const chosen = chosenSkills.includes(skill)
          const canAdd = !chosen && chosenSkills.length < numChoices && !fromBg
          const isClassSkill = availableChoices.includes(skill)

          return (
            <button
              key={skill}
              onClick={() => toggle(skill)}
              disabled={!isClassSkill && !fromBg}
              className={`px-3 py-2.5 rounded border text-sm font-body text-left transition-all
                ${fromBg
                  ? 'border-gold/60 bg-gold/10 text-gold cursor-default'
                  : chosen
                    ? 'border-gold bg-gold/10 text-gold cursor-pointer'
                    : canAdd
                      ? 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/50 cursor-pointer'
                      : 'border-dark-border bg-dark-card text-gray-600 cursor-not-allowed opacity-50'
                }`}
            >
              <span>{skill}</span>
              {fromBg && <span className="ml-1 text-xs opacity-70">(bg)</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
