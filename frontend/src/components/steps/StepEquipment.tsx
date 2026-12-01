import {
  ARMORS, WEAPONS,
  getAvailableArmors, getAvailableWeapons, canUseShield,
  armorACFormula, calculateAC,
} from '../../data/equipment'
import type { ArmorOption, WeaponOption } from '../../data/equipment'

interface Props {
  className: string
  scores: { str: number; dex: number; con: number; int: number; wis: number; cha: number }
  armorType: string
  weapon: string
  hasShield: boolean
  hasCape: boolean
  hasCowl: boolean
  featureChoices?: Record<string, string>
  feats?: string[]
  onChangeArmor: (id: string) => void
  onChangeWeapon: (id: string) => void
  onChangeShield: (v: boolean) => void
  onChangeCape: (v: boolean) => void
  onChangeCowl: (v: boolean) => void
}

function ArmorCard({ armor, selected, className: cls, onClick }: {
  armor: ArmorOption
  selected: boolean
  className: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded border px-3 py-2.5 transition-all
        ${selected
          ? 'border-gold bg-gold/10 text-gold'
          : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40 hover:bg-dark-surface'
        }`}
    >
      <div className="font-display text-sm mb-0.5">{armor.name}</div>
      <div className={`text-xs font-body ${selected ? 'text-gold/70' : 'text-gray-500'}`}>
        {armorACFormula(armor, cls)}
      </div>
      <div className={`text-xs font-body mt-1 ${selected ? 'text-gold/50' : 'text-gray-600'}`}>
        {armor.category === 'clothing' ? 'Clothing' : armor.category === 'light' ? 'Light Armor' : armor.category === 'medium' ? 'Medium Armor' : 'Heavy Armor'}
      </div>
      <div className={`text-xs font-body mt-1 leading-relaxed ${selected ? 'text-gold/40' : 'text-gray-700'}`}>
        {armor.description}
      </div>
    </button>
  )
}

function WeaponCard({ weapon, selected, onClick }: {
  weapon: WeaponOption
  selected: boolean
  onClick: () => void
}) {
  const isRanged = weapon.category.endsWith('ranged')
  const isMartial = weapon.category.startsWith('martial')
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded border px-3 py-2.5 transition-all
        ${selected
          ? 'border-gold bg-gold/10 text-gold'
          : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40 hover:bg-dark-surface'
        }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-display text-sm">{weapon.name}</div>
          <div className={`text-xs font-body mt-0.5 ${selected ? 'text-gold/70' : 'text-gray-400'}`}>
            {weapon.damage}
          </div>
          <div className={`text-xs font-body mt-0.5 ${selected ? 'text-gold/50' : 'text-gray-600'}`}>
            {weapon.properties}
          </div>
          {weapon.ammoCount && (
            <div className={`text-xs font-body mt-1 ${selected ? 'text-blue-300/80' : 'text-blue-400/60'}`}>
              +{weapon.ammoCount} {weapon.ammoType}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1 items-end shrink-0">
          <span className={`text-xs px-1.5 py-0.5 rounded font-display ${
            isMartial
              ? 'bg-crimson/20 text-crimson-light border border-crimson/30'
              : 'bg-dark-surface text-gray-500 border border-dark-border'
          }`}>
            {isMartial ? 'Martial' : 'Simple'}
          </span>
          <span className={`text-xs px-1.5 py-0.5 rounded font-display ${
            isRanged
              ? 'bg-blue-900/30 text-blue-300 border border-blue-700/30'
              : 'bg-dark-surface text-gray-500 border border-dark-border'
          }`}>
            {isRanged ? 'Ranged' : 'Melee'}
          </span>
        </div>
      </div>
    </button>
  )
}

export default function StepEquipment({
  className: cls, scores,
  armorType, weapon, hasShield, hasCape, hasCowl,
  featureChoices, feats,
  onChangeArmor, onChangeWeapon, onChangeShield, onChangeCape, onChangeCowl,
}: Props) {
  const availableArmors = getAvailableArmors(cls, featureChoices, feats)
  const availableWeapons = getAvailableWeapons(cls, featureChoices, feats)
  const shieldAllowed = canUseShield(cls)

  const selectedArmor = ARMORS.find(a => a.id === armorType)
  const selectedWeapon = WEAPONS.find(w => w.id === weapon)
  const ac = armorType ? calculateAC(armorType, hasShield, scores, cls) : null

  const acBreakdown = (() => {
    if (!armorType) return null
    const armor = ARMORS.find(a => a.id === armorType)
    const dexMod = Math.floor((scores.dex - 10) / 2)
    const parts: string[] = []
    if (!armor || armor.category === 'clothing') {
      if (cls === 'Monk') {
        const wisMod = Math.floor((scores.wis - 10) / 2)
        parts.push('10', `DEX ${dexMod >= 0 ? '+' : ''}${dexMod}`, `WIS ${wisMod >= 0 ? '+' : ''}${wisMod}`)
      } else if (cls === 'Barbarian') {
        const conMod = Math.floor((scores.con - 10) / 2)
        parts.push('10', `DEX ${dexMod >= 0 ? '+' : ''}${dexMod}`, `CON ${conMod >= 0 ? '+' : ''}${conMod}`)
      } else {
        parts.push('10', `DEX ${dexMod >= 0 ? '+' : ''}${dexMod}`)
      }
    } else {
      const cappedDex = armor.dexCap !== null ? Math.min(dexMod, armor.dexCap) : dexMod
      parts.push(`${armor.baseAC} (${armor.name})`, `DEX ${cappedDex >= 0 ? '+' : ''}${cappedDex}${armor.dexCap !== null ? ` (capped +${armor.dexCap})` : ''}`)
    }
    if (hasShield) parts.push('Shield +2')
    return parts.join(' + ')
  })()

  return (
    <div>
      <h2 className="text-3xl font-display text-gold mb-2 text-center">Choose Your Equipment</h2>
      <p className="text-gray-400 font-body text-lg mb-6 text-center">Your starting gear for the adventure ahead.</p>

      {/* Armor */}
      <div className="mb-6">
        <h3 className="text-gold font-display text-sm mb-1">Armor</h3>
        <p className="text-gray-500 font-body text-xs mb-3">
          {cls === 'Monk' || cls === 'Sorcerer' || cls === 'Wizard'
            ? 'You are only proficient with clothing. Monks gain Unarmored Defense (DEX + WIS).'
            : cls === 'Barbarian'
              ? 'Light and Medium armor available. Wearing a Robe uses Unarmored Defense (DEX + CON).'
              : 'Select one armor type.'
          }
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {availableArmors.map(armor => (
            <ArmorCard
              key={armor.id}
              armor={armor}
              selected={armorType === armor.id}
              className={cls}
              onClick={() => onChangeArmor(armor.id)}
            />
          ))}
        </div>
      </div>

      {/* Weapon */}
      <div className="mb-6">
        <h3 className="text-gold font-display text-sm mb-1">Weapon</h3>
        <p className="text-gray-500 font-body text-xs mb-3">
          Ranged weapons include 150× ammunition. Hover a card for property details.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {availableWeapons.map(w => (
            <WeaponCard
              key={w.id}
              weapon={w}
              selected={weapon === w.id}
              onClick={() => onChangeWeapon(w.id)}
            />
          ))}
        </div>
      </div>

      {/* Shield */}
      {shieldAllowed && (
        <div className="mb-6">
          <h3 className="text-gold font-display text-sm mb-3">Shield</h3>
          <button
            onClick={() => onChangeShield(!hasShield)}
            className={`flex items-center gap-3 px-4 py-3 rounded border transition-all
              ${hasShield
                ? 'border-gold bg-gold/10 text-gold'
                : 'border-dark-border bg-dark-card text-gray-400 hover:border-gold/40'
              }`}
          >
            <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${hasShield ? 'border-gold bg-gold/20' : 'border-gray-600'}`}>
              {hasShield && <span className="text-gold text-xs">✓</span>}
            </div>
            <div>
              <div className="font-display text-sm">Shield</div>
              <div className="font-body text-xs text-gray-500 mt-0.5">+2 AC · Requires a free hand</div>
            </div>
            {hasShield && <span className="ml-auto text-xs font-display text-gold bg-gold/10 px-2 py-0.5 rounded">+2 AC</span>}
          </button>
        </div>
      )}

      {/* Cosmetics */}
      <div className="mb-6">
        <h3 className="text-gold font-display text-sm mb-1">Cosmetics</h3>
        <p className="text-gray-500 font-body text-xs mb-3">Visual accessories only — no mechanical effect.</p>
        <div className="flex gap-3">
          {[
            { label: 'Cape', desc: 'A flowing cape attached to your body armour', value: hasCape, onChange: onChangeCape },
            { label: 'Cowl', desc: 'A hood draped over your head', value: hasCowl, onChange: onChangeCowl },
          ].map(item => (
            <button
              key={item.label}
              onClick={() => item.onChange(!item.value)}
              className={`flex items-center gap-2.5 px-4 py-3 rounded border transition-all
                ${item.value
                  ? 'border-gold/50 bg-gold/5 text-gray-200'
                  : 'border-dark-border bg-dark-card text-gray-500 hover:border-gold/30'
                }`}
            >
              <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${item.value ? 'border-gold/50 bg-gold/10' : 'border-gray-600'}`}>
                {item.value && <span className="text-gold text-xs">✓</span>}
              </div>
              <div className="text-left">
                <div className="font-display text-sm">{item.label}</div>
                <div className="font-body text-xs text-gray-600 mt-0.5">{item.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* AC Preview */}
      <div className="mt-4 bg-dark-card border border-dark-border rounded px-5 py-4">
        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-gray-500 font-body text-xs mb-1">Armor Class</div>
            <div className={`font-display text-4xl ${ac !== null ? 'text-gold' : 'text-gray-600'}`}>
              {ac !== null ? ac : '—'}
            </div>
          </div>
          <div className="flex-1">
            {acBreakdown && (
              <div className="text-gray-400 font-body text-sm">{acBreakdown}</div>
            )}
            {selectedArmor && (
              <div className="mt-1 text-gray-500 font-body text-xs">
                Armor: {selectedArmor.name}
                {hasShield ? ' · Shield equipped' : ''}
              </div>
            )}
            {selectedWeapon && (
              <div className="mt-1 text-gray-500 font-body text-xs">
                Weapon: {selectedWeapon.name} · {selectedWeapon.damage}
                {selectedWeapon.ammoCount ? ` · ${selectedWeapon.ammoCount}× ${selectedWeapon.ammoType}` : ''}
              </div>
            )}
            {(hasCape || hasCowl) && (
              <div className="mt-1 text-gray-600 font-body text-xs">
                Cosmetics: {[hasCape && 'Cape', hasCowl && 'Cowl'].filter(Boolean).join(', ')}
              </div>
            )}
          </div>
        </div>
        {(!armorType || !weapon) && (
          <p className="text-gray-600 font-body text-xs mt-3">Select an armor and a weapon to continue.</p>
        )}
      </div>
    </div>
  )
}
