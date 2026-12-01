import { useState } from 'react'
import { CLASSES } from '../../data/classes'

interface Props {
  selected: string
  onSelect: (name: string) => void
}

export default function StepClass({ selected, onSelect }: Props) {
  const [hovered, setHovered] = useState<string | null>(null)
  const preview = CLASSES.find(c => c.name === (hovered ?? selected))

  return (
    <div>
      <h2 className="text-3xl font-display text-gold mb-2 text-center">Choose Your Class</h2>
      <p className="text-gray-400 font-body text-lg mb-6 text-center">Your class defines how you fight, cast, and adventure.</p>

      <div className="flex gap-4">
        <div className="grid grid-cols-2 gap-2 flex-shrink-0 w-56">
          {CLASSES.map(c => (
            <button
              key={c.name}
              onClick={() => onSelect(c.name)}
              onMouseEnter={() => setHovered(c.name)}
              onMouseLeave={() => setHovered(null)}
              className={`px-3 py-3 rounded border text-sm font-display text-left transition-all
                ${selected === c.name
                  ? 'border-gold bg-gold/10 text-gold'
                  : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/50 hover:text-white'
                }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {preview ? (
          <div className="flex-1 bg-dark-card border border-dark-border rounded p-5 overflow-y-auto max-h-[70vh]">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-1">
              <h3 className="text-xl font-display text-gold">{preview.name}</h3>
              <span className="text-gray-400 text-sm font-body">d{preview.hitDie} Hit Die</span>
              <span className="text-gray-400 text-sm font-body">Primary: {preview.primaryAbility}</span>
            </div>
            <div className="flex flex-wrap gap-x-4 text-sm font-body text-gray-400 mb-3">
              <span>Saves: {preview.savingThrows.map(s => s.toUpperCase()).join(', ')}</span>
              <span>Skills: choose {preview.numSkillChoices}</span>
            </div>

            <div className="border-t border-dark-border my-3" />

            <div className="space-y-2">
              {preview.features.map((f, i) => (
                <div key={i} className="flex gap-2">
                  {f.level && f.level > 1 && (
                    <span className="text-gray-600 font-display text-xs whitespace-nowrap mt-0.5 w-8 flex-shrink-0">
                      L{f.level}
                    </span>
                  )}
                  {(!f.level || f.level <= 1) && (
                    <span className="w-8 flex-shrink-0" />
                  )}
                  <div>
                    <span className={`font-display text-sm ${f.isSubclassHeader ? 'text-crimson-light' : f.level && f.level > 1 ? 'text-gold/80' : 'text-gold'}`}>
                      {f.name}{f.isSubclassHeader ? '' : '.'}{' '}
                    </span>
                    <span className="text-gray-300 font-body text-sm">{f.description}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-dark-border mt-4 pt-3">
              <p className="text-gray-500 font-body text-sm">
                <span className="text-gray-400">Armor:</span> {preview.armorProficiencies.join(', ')}
              </p>
              <p className="text-gray-500 font-body text-sm">
                <span className="text-gray-400">Skills to pick from:</span> {preview.skillChoices.join(', ')}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-dark-card border border-dark-border rounded p-5">
            <p className="text-gray-600 font-body italic">Hover over a class to see its features.</p>
          </div>
        )}
      </div>
    </div>
  )
}
