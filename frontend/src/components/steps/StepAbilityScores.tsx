import {
  ABILITY_NAMES, ABILITY_LABELS, POINT_BUY_COST, POINT_BUY_TOTAL,
  pointsSpent, modifier,
} from '../../types/character'
import type { AbilityScores } from '../../types/character'

interface Props {
  scores: AbilityScores
  bonusPlus2: keyof AbilityScores | ''
  bonusPlus1: keyof AbilityScores | ''
  onChange: (scores: AbilityScores, bonusPlus2: keyof AbilityScores | '', bonusPlus1: keyof AbilityScores | '') => void
}

export default function StepAbilityScores({ scores, bonusPlus2, bonusPlus1, onChange }: Props) {
  const spent = pointsSpent(scores)
  const remaining = POINT_BUY_TOTAL - spent

  function setScore(ab: keyof AbilityScores, val: number) {
    const next = { ...scores, [ab]: val }
    if (pointsSpent(next) <= POINT_BUY_TOTAL) {
      onChange(next, bonusPlus2, bonusPlus1)
    }
  }

  function setBonus2(ab: keyof AbilityScores) {
    const newB2 = bonusPlus2 === ab ? '' : ab
    const newB1 = bonusPlus1 === ab ? '' : bonusPlus1
    onChange(scores, newB2, newB1)
  }

  function setBonus1(ab: keyof AbilityScores) {
    const newB1 = bonusPlus1 === ab ? '' : ab
    const newB2 = bonusPlus2 === ab ? '' : bonusPlus2
    onChange(scores, newB2, newB1)
  }

  return (
    <div>
      <h2 className="text-3xl font-display text-gold mb-2 text-center">Assign Ability Scores</h2>
      <p className="text-gray-400 font-body text-lg mb-1 text-center">
        Point Buy — distribute <span className="text-gold">27 points</span> across your abilities.
      </p>
      <p className="text-center text-gray-500 font-body text-sm mb-2">
        Base 8 each · Max 15 · Cost: 1pt per point (8–13), 2pt per point (14–15)
      </p>
      <p className="text-center font-body text-sm mb-6">
        <span className={remaining === 0 ? 'text-green-400' : 'text-gold'}>
          {remaining} point{remaining !== 1 ? 's' : ''} remaining
        </span>
      </p>

      <div className="max-w-2xl mx-auto space-y-2 mb-8">
        {ABILITY_NAMES.map(ab => {
          const base = scores[ab]
          const racial2 = bonusPlus2 === ab ? 2 : 0
          const racial1 = bonusPlus1 === ab ? 1 : 0
          const final = base + racial2 + racial1
          const cost = POINT_BUY_COST[base] ?? 0

          return (
            <div key={ab} className="flex items-center gap-3 bg-dark-card border border-dark-border rounded px-4 py-3">
              <div className="w-28 font-display text-sm text-gray-200 shrink-0">{ABILITY_LABELS[ab]}</div>

              {/* Decrease */}
              <button
                onClick={() => setScore(ab, Math.max(8, base - 1))}
                disabled={base <= 8}
                className="w-7 h-7 rounded bg-dark-bg border border-dark-border text-gray-400
                           hover:border-gold/50 hover:text-white transition-colors disabled:opacity-30 font-body text-lg leading-none"
              >
                −
              </button>

              <div className="w-8 text-center font-display text-white text-lg">{base}</div>

              {/* Increase */}
              <button
                onClick={() => setScore(ab, Math.min(15, base + 1))}
                disabled={base >= 15 || remaining < (POINT_BUY_COST[base + 1] ?? 99) - cost}
                className="w-7 h-7 rounded bg-dark-bg border border-dark-border text-gray-400
                           hover:border-gold/50 hover:text-white transition-colors disabled:opacity-30 font-body text-lg leading-none"
              >
                +
              </button>

              <div className="text-gray-600 font-body text-xs w-12 shrink-0">
                {cost > 0 ? `${cost}pt` : '—'}
              </div>

              {/* Racial bonus selectors */}
              <div className="flex gap-1 ml-auto">
                <button
                  onClick={() => setBonus2(ab)}
                  title="+2 racial bonus"
                  className={`px-2 py-1 rounded text-xs font-display transition-colors border
                    ${bonusPlus2 === ab
                      ? 'bg-gold text-dark-bg border-gold'
                      : 'bg-dark-bg text-gray-500 border-dark-border hover:border-gold/50 hover:text-gray-200'
                    }`}
                >
                  +2
                </button>
                <button
                  onClick={() => setBonus1(ab)}
                  title="+1 racial bonus"
                  className={`px-2 py-1 rounded text-xs font-display transition-colors border
                    ${bonusPlus1 === ab
                      ? 'bg-gold/70 text-dark-bg border-gold/70'
                      : 'bg-dark-bg text-gray-500 border-dark-border hover:border-gold/50 hover:text-gray-200'
                    }`}
                >
                  +1
                </button>
              </div>

              {/* Final score */}
              <div className="text-center w-12 shrink-0">
                <div className="text-white text-xl font-display">{final}</div>
                <div className="text-gold text-xs font-body">{modifier(final)}</div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="max-w-2xl mx-auto bg-dark-card border border-dark-border rounded px-4 py-3 font-body text-sm text-gray-400">
        <span className="text-gold font-display text-xs block mb-1 uppercase tracking-widest">Racial Bonuses</span>
        Choose <span className="text-gold">+2</span> and <span className="text-gold">+1</span> using the buttons above (different abilities).{' '}
        {bonusPlus2 ? <span className="text-green-400">+2 → {ABILITY_LABELS[bonusPlus2]}</span> : <span className="text-gray-600">+2 not chosen</span>}
        {' · '}
        {bonusPlus1 ? <span className="text-green-400">+1 → {ABILITY_LABELS[bonusPlus1]}</span> : <span className="text-gray-600">+1 not chosen</span>}
      </div>
    </div>
  )
}
