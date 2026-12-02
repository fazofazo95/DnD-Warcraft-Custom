import { useEffect, useState } from 'react'
import MagicInitiateSpellPicker from '../MagicInitiateSpellPicker'
import { FEAT_SPELL_GRANTS, FEAT_SKILLS } from '../../data/levelFeatures'

interface FeatData {
  id: string
  name: string
  category: string
  prerequisite: string
  description: string
  source: string
}

const ALL_SKILLS = [
  'Acrobatics', 'Animal Handling', 'Arcana', 'Athletics', 'Deception',
  'History', 'Insight', 'Intimidation', 'Investigation', 'Medicine',
  'Nature', 'Perception', 'Performance', 'Persuasion', 'Religion',
  'Sleight of Hand', 'Stealth', 'Survival',
]

interface Props {
  species: string
  feat: string
  feat2: string
  backgroundSkills: string[]
  backgroundStory: string
  bannedFeats?: string[]
  existingSpells?: string[]
  featGrantedSpells?: string[]
  featGrantedFreeSpells?: string[]
  feat2GrantedSpells?: string[]
  feat2GrantedFreeSpells?: string[]
  onChangeFeat: (feat: string) => void
  onChangeFeat2: (feat2: string) => void
  onChangeSkills: (skills: string[]) => void
  onChangeStory: (story: string) => void
  onChangeFeatSpells?: (spells: string[], freeSpells: string[]) => void
  onChangeFeat2Spells?: (spells: string[], freeSpells: string[]) => void
}

function FeatPicker({
  label,
  selected,
  feats,
  loading,
  disabledName,
  onChange,
}: {
  label: string
  selected: string
  feats: FeatData[]
  loading: boolean
  disabledName: string
  onChange: (name: string) => void
}) {
  const [search, setSearch] = useState('')

  const filtered = search
    ? feats.filter(f =>
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.description.toLowerCase().includes(search.toLowerCase())
      )
    : feats

  const selectedFeat = feats.find(f => f.name === selected)

  return (
    <div>
      <h3 className="font-display text-gold text-sm uppercase tracking-widest mb-3">{label}</h3>
      <div className="flex gap-4">
        <div className="flex flex-col gap-1 flex-shrink-0 w-48">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search feats…"
            className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                       placeholder-gray-600 focus:outline-none focus:border-gold transition-colors mb-1"
          />
          {loading ? (
            <p className="text-gray-500 font-body text-xs px-2">Loading…</p>
          ) : (
            <div className="overflow-y-auto max-h-72 flex flex-col gap-1">
              {filtered.map(f => {
                const isDisabled = f.name === disabledName
                return (
                  <button
                    key={f.name}
                    onClick={() => !isDisabled && onChange(f.name)}
                    disabled={isDisabled}
                    className={`px-3 py-2 rounded border text-sm font-display text-left transition-all
                      ${selected === f.name
                        ? 'border-gold bg-gold/10 text-gold'
                        : isDisabled
                          ? 'border-dark-border bg-dark-card text-gray-600 opacity-40 cursor-not-allowed'
                          : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/50 hover:text-white'
                      }`}
                  >
                    {f.name}
                  </button>
                )
              })}
            </div>
          )}
        </div>
        <div className="flex-1 bg-dark-card border border-dark-border rounded p-4 min-h-40">
          {selectedFeat ? (
            <>
              <h4 className="text-lg font-display text-gold mb-1">{selectedFeat.name}</h4>
              {selectedFeat.prerequisite && (
                <p className="text-gray-500 font-body text-xs mb-2 italic">Prerequisite: {selectedFeat.prerequisite}</p>
              )}
              <div className="border-t border-dark-border my-2" />
              <p className="text-gray-300 font-body text-sm leading-relaxed whitespace-pre-line">
                {selectedFeat.description}
              </p>
              <p className="text-gray-600 font-body text-xs mt-3">{selectedFeat.source}</p>
            </>
          ) : (
            <p className="text-gray-600 font-body italic text-sm">Select a feat to read its description.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function StepBackground({
  species, feat, feat2, backgroundSkills, backgroundStory,
  bannedFeats = [],
  existingSpells = [],
  featGrantedSpells = [], featGrantedFreeSpells = [],
  feat2GrantedSpells = [], feat2GrantedFreeSpells = [],
  onChangeFeat, onChangeFeat2, onChangeSkills, onChangeStory,
  onChangeFeatSpells, onChangeFeat2Spells,
}: Props) {
  const [feats, setFeats] = useState<FeatData[]>([])
  const [loading, setLoading] = useState(true)

  const isHuman = species === 'Human'

  useEffect(() => {
    fetch('/api/feats')
      .then(r => r.json())
      .then((data: FeatData[]) => {
        setFeats((data ?? []).filter(f => f.category === 'Origin' && !bannedFeats.includes(f.name)))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function toggleSkill(skill: string) {
    if (backgroundSkills.includes(skill)) {
      onChangeSkills(backgroundSkills.filter(s => s !== skill))
    } else if (backgroundSkills.length < 2) {
      onChangeSkills([...backgroundSkills, skill])
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-display text-gold mb-2">Background</h2>
        <p className="text-gray-400 font-body text-lg">
          {isHuman
            ? 'Humans gain two Origin feats (Versatile). Choose your skills and write your story.'
            : 'Choose your origin feat, two skills, and write your character\'s story.'}
        </p>
      </div>

      {/* Origin Feat(s) */}
      <FeatPicker
        label="Origin Feat"
        selected={feat}
        feats={feats}
        loading={loading}
        disabledName={feat2}
        onChange={f => { onChangeFeat(f); onChangeFeatSpells?.([], []) }}
      />
      {FEAT_SPELL_GRANTS[feat] && onChangeFeatSpells && (
        <MagicInitiateSpellPicker
          featName={feat}
          existingSpells={[...existingSpells, ...featGrantedSpells, ...feat2GrantedSpells]}
          selected={featGrantedSpells}
          freeSelected={featGrantedFreeSpells}
          onChange={onChangeFeatSpells}
        />
      )}

      {isHuman && (
        <>
          <FeatPicker
            label="Origin Feat 2 (Versatile)"
            selected={feat2}
            feats={feats}
            loading={loading}
            disabledName={feat}
            onChange={f => { onChangeFeat2(f); onChangeFeat2Spells?.([], []) }}
          />
          {FEAT_SPELL_GRANTS[feat2] && onChangeFeat2Spells && (
            <MagicInitiateSpellPicker
              featName={feat2}
              existingSpells={[...existingSpells, ...featGrantedSpells, ...feat2GrantedSpells]}
              selected={feat2GrantedSpells}
              freeSelected={feat2GrantedFreeSpells}
              onChange={onChangeFeat2Spells}
            />
          )}
        </>
      )}

      {/* Background Skills */}
      <div>
        <h3 className="font-display text-gold text-sm uppercase tracking-widest mb-1">Background Skills</h3>
        <p className="text-gray-500 font-body text-sm mb-3">
          Choose <span className="text-gold">2</span> skills ({backgroundSkills.length}/2 chosen).
        </p>
        {(() => {
          const warnings: string[] = []
          for (const f of [feat, feat2].filter(Boolean)) {
            const grant = FEAT_SKILLS[f]
            if (!grant || grant.fixed.length === 0) continue
            const dupes = grant.fixed.filter(s => backgroundSkills.includes(s))
            if (dupes.length > 0) {
              warnings.push(`${f} grants ${dupes.join(', ')} — overlap with your background skills. The feat grant is wasted on ${dupes.length > 1 ? 'these' : 'this'}.`)
            }
          }
          return warnings.length > 0 ? (
            <div className="mb-3 bg-amber-900/30 border border-amber-500/50 rounded px-4 py-2.5 space-y-1">
              {warnings.map(w => (
                <p key={w} className="text-amber-300 font-body text-xs leading-relaxed">
                  <span className="font-display text-amber-400">Warning</span> — {w}
                </p>
              ))}
            </div>
          ) : null
        })()}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {ALL_SKILLS.map(skill => {
            const chosen = backgroundSkills.includes(skill)
            const canAdd = !chosen && backgroundSkills.length < 2
            return (
              <button
                key={skill}
                onClick={() => toggleSkill(skill)}
                disabled={!chosen && !canAdd}
                className={`px-2 py-2 rounded border text-xs font-body text-left transition-all
                  ${chosen
                    ? 'border-gold bg-gold/10 text-gold cursor-pointer'
                    : canAdd
                      ? 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/50 cursor-pointer'
                      : 'border-dark-border bg-dark-card text-gray-600 cursor-not-allowed opacity-40'
                  }`}
              >
                {skill}
              </button>
            )
          })}
        </div>
      </div>

      {/* Background Story */}
      <div>
        <h3 className="font-display text-gold text-sm uppercase tracking-widest mb-1">Your Story</h3>
        <p className="text-gray-500 font-body text-sm mb-3">
          Where did you come from? What drives you?
        </p>
        <textarea
          value={backgroundStory}
          onChange={e => onChangeStory(e.target.value)}
          placeholder="Write your character's background story here…"
          rows={6}
          maxLength={2000}
          className="w-full bg-dark-bg border border-dark-border rounded px-4 py-3 text-white font-body text-sm
                     placeholder-gray-600 focus:outline-none focus:border-gold transition-colors resize-y"
        />
        <div className="text-right text-gray-600 font-body text-xs mt-1">{backgroundStory.length}/2000</div>
      </div>
    </div>
  )
}
