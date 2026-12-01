import { CLASSES } from '../../data/classes'
import { ABILITY_NAMES, modifier } from '../../types/character'
import type { AbilityScores, CharacterDraft } from '../../types/character'

interface Props {
  draft: CharacterDraft
  onSubmit: () => void
  submitting: boolean
}

function finalScores(draft: CharacterDraft): AbilityScores {
  const result = { ...draft.baseScores }
  if (draft.abilityBonusPlus2) result[draft.abilityBonusPlus2] += 2
  if (draft.abilityBonusPlus1) result[draft.abilityBonusPlus1] += 1
  return result
}

export default function StepReview({ draft, onSubmit, submitting }: Props) {
  const classData = CLASSES.find(c => c.name === draft.class)
  const scores = finalScores(draft)
  const conMod = Math.floor((scores.con - 10) / 2)
  const hp = (classData?.hitDie ?? 8) + conMod
  const dexMod = Math.floor((scores.dex - 10) / 2)
  const ac = 10 + dexMod
  const allSkills = [...new Set([...draft.backgroundSkills, ...draft.chosenSkills])].sort()

  return (
    <div>
      <h2 className="text-3xl font-display text-gold mb-2 text-center">Review Your Character</h2>
      <p className="text-gray-400 font-body text-lg mb-6 text-center">Everything looks good? Save your hero.</p>

      <div className="max-w-2xl mx-auto space-y-4">
        {/* Identity */}
        <div className="bg-dark-card border border-dark-border rounded p-4">
          <h3 className="font-display text-gold text-sm mb-3 uppercase tracking-widest">Identity</h3>
          <div className="grid grid-cols-2 gap-y-1 font-body text-sm">
            <span className="text-gray-400">Name</span>
            <span className="text-white font-display">
              {draft.name}{draft.lastName ? ` ${draft.lastName}` : ''}
            </span>
            <span className="text-gray-400">Race</span>
            <span className="text-white">{draft.species}{draft.lineage ? ` (${draft.lineage})` : ''}</span>
            <span className="text-gray-400">Class</span>
            <span className="text-white">{draft.class}</span>
            <span className="text-gray-400">Level</span>
            <span className="text-white">1</span>
            <span className="text-gray-400">Hit Points</span>
            <span className="text-white">{hp} (d{classData?.hitDie} + CON {conMod >= 0 ? '+' : ''}{conMod})</span>
            <span className="text-gray-400">Armor Class</span>
            <span className="text-white">{ac} (10 + DEX {dexMod >= 0 ? '+' : ''}{dexMod})</span>
            <span className="text-gray-400">Proficiency Bonus</span>
            <span className="text-white">+2</span>
          </div>
        </div>

        {/* Physical */}
        <div className="bg-dark-card border border-dark-border rounded p-4">
          <h3 className="font-display text-gold text-sm mb-3 uppercase tracking-widest">Physical</h3>
          <div className="grid grid-cols-2 gap-y-1 font-body text-sm">
            <span className="text-gray-400">Height</span><span className="text-white">{draft.heightCm} cm</span>
            <span className="text-gray-400">Weight</span><span className="text-white">{draft.weightKg} kg</span>
            <span className="text-gray-400">Age</span><span className="text-white">{draft.age}</span>
            {draft.hairColor && <><span className="text-gray-400">Hair</span><span className="text-white">{draft.hairColor}</span></>}
            {draft.eyeColor && <><span className="text-gray-400">Eyes</span><span className="text-white">{draft.eyeColor}</span></>}
            {draft.skinColor && <><span className="text-gray-400">Skin</span><span className="text-white">{draft.skinColor}</span></>}
          </div>
        </div>

        {/* Ability Scores */}
        <div className="bg-dark-card border border-dark-border rounded p-4">
          <h3 className="font-display text-gold text-sm mb-3 uppercase tracking-widest">Ability Scores</h3>
          <div className="grid grid-cols-6 gap-2">
            {ABILITY_NAMES.map(ab => {
              const racial = (draft.abilityBonusPlus2 === ab ? 2 : 0) + (draft.abilityBonusPlus1 === ab ? 1 : 0)
              return (
                <div key={ab} className="text-center bg-dark-bg rounded py-2">
                  <div className="text-gray-400 font-display text-xs">{ab.toUpperCase()}</div>
                  <div className="text-white text-xl font-display mt-1">{scores[ab]}</div>
                  <div className="text-gold text-sm font-body">{modifier(scores[ab])}</div>
                  {racial > 0 && <div className="text-green-500 text-xs font-body">+{racial}</div>}
                </div>
              )
            })}
          </div>
        </div>

        {/* Background */}
        <div className="bg-dark-card border border-dark-border rounded p-4">
          <h3 className="font-display text-gold text-sm mb-3 uppercase tracking-widest">Background</h3>
          <div className="grid grid-cols-2 gap-y-1 font-body text-sm mb-3">
            <span className="text-gray-400">Origin Feat</span>
            <span className="text-white">{draft.feat || '—'}</span>
            <span className="text-gray-400">Skills</span>
            <span className="text-white">{allSkills.join(', ') || '—'}</span>
            <span className="text-gray-400">Saving Throws</span>
            <span className="text-white">{classData?.savingThrows.map(s => s.toUpperCase()).join(', ')}</span>
          </div>
          {draft.backgroundStory && (
            <div>
              <span className="text-gray-400 block font-body text-xs mb-1">Story</span>
              <p className="text-gray-300 font-body text-sm leading-relaxed whitespace-pre-line line-clamp-4">
                {draft.backgroundStory}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="text-center mt-8">
        <button
          onClick={onSubmit}
          disabled={submitting}
          className="px-10 py-4 bg-gold text-dark-bg font-display text-lg rounded
                     hover:bg-gold-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Saving...' : 'Create Character'}
        </button>
      </div>
    </div>
  )
}
