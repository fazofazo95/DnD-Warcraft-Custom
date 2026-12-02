import { useEffect, useState } from 'react'
import { FEAT_SPELL_GRANTS } from '../data/levelFeatures'

interface Spell {
  id: string
  name: string
  level: number
  school: string
  classes: string[]
}

interface Props {
  featName: string
  existingSpells: string[]  // already-known spell IDs to exclude from picks
  selected: string[]
  freeSelected: string[]
  onChange: (spells: string[], freeSpells: string[]) => void
}

export default function MagicInitiateSpellPicker({ featName, existingSpells, selected, freeSelected, onChange }: Props) {
  const [allSpells, setAllSpells] = useState<Spell[]>([])
  const [chosenList, setChosenList] = useState('')

  useEffect(() => {
    fetch('/api/spells').then(r => r.json()).then(setAllSpells).catch(() => {})
  }, [])

  useEffect(() => {
    setChosenList('')
  }, [featName])

  const grant = FEAT_SPELL_GRANTS[featName]
  if (!grant) return null

  const listChoices = grant.listChoiceRequired ? (grant.listChoices ?? []) : []
  const activeList = grant.listChoiceRequired ? chosenList : (grant.fixedList ?? '')

  const availableCantrips = activeList
    ? allSpells.filter(s => s.level === 0 && s.classes.includes(activeList) && !existingSpells.includes(s.id))
    : []
  const availableLevel1 = activeList
    ? allSpells.filter(s => s.level === 1 && s.classes.includes(activeList) && !existingSpells.includes(s.id))
    : []

  const selectedCantrips = selected.filter(id => availableCantrips.some(s => s.id === id))
  const selectedLevel1 = selected.filter(id => availableLevel1.some(s => s.id === id))

  function changeList(cls: string) {
    setChosenList(cls)
    onChange([], [])
  }

  function toggleCantrip(id: string) {
    if (selectedCantrips.includes(id)) {
      onChange(selected.filter(x => x !== id), freeSelected.filter(x => x !== id))
    } else if (selectedCantrips.length < grant.cantrips) {
      onChange([...selected, id], freeSelected)
    }
  }

  function pickLevel1(id: string) {
    const withoutOldL1 = selected.filter(x => !availableLevel1.some(s => s.id === x))
    const freeWithoutOld = freeSelected.filter(x => !availableLevel1.some(s => s.id === x))
    if (selectedLevel1.includes(id)) {
      onChange(withoutOldL1, freeWithoutOld)
    } else {
      const newFree = grant.freeCast ? [...freeWithoutOld, id] : freeWithoutOld
      onChange([...withoutOldL1, id], newFree)
    }
  }

  return (
    <div className="mt-4 p-4 bg-dark-card border border-gold/20 rounded space-y-4">
      <p className="text-xs font-display text-gold uppercase tracking-wider">
        {featName} — Spell Selection
      </p>

      {grant.listChoiceRequired && (
        <div>
          <p className="text-xs font-body text-gray-400 mb-2">Choose a spell list:</p>
          <div className="flex gap-2 flex-wrap">
            {listChoices.map(cls => (
              <button
                key={cls}
                onClick={() => changeList(cls)}
                className={`px-3 py-1.5 rounded border text-xs font-display transition-colors ${
                  chosenList === cls
                    ? 'border-gold bg-gold/10 text-gold'
                    : 'border-dark-border text-gray-400 hover:border-gold/40'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeList && (
        <>
          <div>
            <p className="text-xs font-body text-gray-400 mb-2">
              Cantrips ({selectedCantrips.length}/{grant.cantrips}):
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
              {availableCantrips.map(sp => {
                const sel = selectedCantrips.includes(sp.id)
                const disabled = !sel && selectedCantrips.length >= grant.cantrips
                return (
                  <button
                    key={sp.id}
                    onClick={() => toggleCantrip(sp.id)}
                    disabled={disabled}
                    className={`text-left px-2 py-2 rounded border text-xs transition-colors ${
                      sel
                        ? 'border-green-600 bg-green-900/30 text-white'
                        : disabled
                          ? 'border-dark-border text-gray-700 cursor-not-allowed'
                          : 'border-dark-border text-gray-300 hover:border-gold/40'
                    }`}
                  >
                    <div className="font-display leading-tight">{sp.name}</div>
                    <div className="text-[10px] text-gold/50">{sp.school}</div>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-body text-gray-400 mb-1">
              1st-level spell ({selectedLevel1.length}/1):
            </p>
            {grant.freeCast && (
              <p className="text-[10px] font-body text-green-400/70 mb-2">
                This spell gets a free cast per Long Rest.
              </p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
              {availableLevel1.map(sp => {
                const sel = selectedLevel1.includes(sp.id)
                return (
                  <button
                    key={sp.id}
                    onClick={() => pickLevel1(sp.id)}
                    className={`text-left px-2 py-2 rounded border text-xs transition-colors ${
                      sel
                        ? 'border-green-600 bg-green-900/30 text-white'
                        : 'border-dark-border text-gray-300 hover:border-gold/40'
                    }`}
                  >
                    <div className="font-display leading-tight">{sp.name}</div>
                    <div className="text-[10px] text-gold/50">{sp.school}</div>
                    {sel && grant.freeCast && (
                      <div className="text-[10px] text-green-400 mt-0.5">Free cast / Long Rest</div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
