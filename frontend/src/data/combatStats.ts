import { WEAPONS, WEAPON_PROF } from './equipment'
import { SPELLCASTING_ABILITY } from './classes'
import type { EquipmentSlots } from './equipment'
import type { Character } from '../types/character'

function modNum(score: number) { return Math.floor((score - 10) / 2) }
function fmtBonus(n: number) { return n >= 0 ? `+${n}` : `${n}` }

function isProficientWithWeapon(weaponId: string, character: Character): boolean {
  const weapon = WEAPONS.find(w => w.id === weaponId)
  if (!weapon) return false
  const prof = WEAPON_PROF[character.class] ?? 'simple'
  if (prof === 'all') return true
  if (weapon.category.startsWith('simple')) return true
  if (prof === 'bard_rogue') {
    const extra = new Set(['hand_crossbow', 'longsword', 'rapier', 'shortsword'])
    return extra.has(weapon.id)
  }
  if (prof === 'monk') return weapon.id === 'shortsword'
  return false
}

export interface AttackLine {
  label: string
  attack: string    // e.g. "1d20 +5"
  damage: string    // e.g. "1d8 +3 Slashing"
  note?: string
}

export interface CombatStats {
  weapons: AttackLine[]
  spellAttack?: string    // e.g. "+7"
  spellSaveDC?: number
  spellAbility?: string
}

function parseDamage(dmgStr: string): { dice: string; type: string } {
  // "1d8 Slashing" → { dice: "1d8", type: "Slashing" }
  const parts = dmgStr.split(' ')
  return { dice: parts[0] ?? dmgStr, type: parts.slice(1).join(' ') }
}

function versatileDamage(w: { id: string; properties: string }): string | null {
  const m = w.properties.match(/Versatile \(([^)]+)\)/)
  return m ? m[1] : null
}

export function getCombatStats(character: Character, slots: EquipmentSlots): CombatStats {
  const str = character.str, dex = character.dex
  const prof = character.proficiencyBonus
  const fightingStyles = character.characterFeatures?.fightingStyles ?? {}
  const hasDefense = Object.values(fightingStyles).includes('Defense')
  const hasTWF = Object.values(fightingStyles).includes('Two-Weapon Fighting')
  const hasDueling = Object.values(fightingStyles).includes('Dueling') // +2 dmg one-handed no two-weapon

  const meleeId = slots.melee
  const offhandId = slots.offhand
  const rangedId = slots.ranged
  const hasShield = offhandId === 'shield'

  const weaponLines: AttackLine[] = []

  // ── Melee weapon ─────────────────────────────────────────────────────────
  if (meleeId) {
    const w = WEAPONS.find(x => x.id === meleeId)
    if (w) {
      const isFinesse = w.tags.includes('Finesse')
      const isVersatile = w.tags.includes('Versatile')
      const isTwoHanded = w.tags.includes('Two-Handed')

      // Ability mod
      let abilityMod = modNum(str)
      let abilityLabel = 'STR'
      if (isFinesse && modNum(dex) > modNum(str)) {
        abilityMod = modNum(dex); abilityLabel = 'DEX'
      }

      const profBonus = isProficientWithWeapon(meleeId, character) ? prof : 0
      const atkBonus = abilityMod + profBonus

      // Damage die: Versatile uses 2H if no shield and no offhand weapon
      const offhandWeapon = offhandId && offhandId !== 'shield' ? WEAPONS.find(x => x.id === offhandId) : null
      const useVersatile = isVersatile && !hasShield && !offhandWeapon
      let damageDice: string
      if (useVersatile) {
        damageDice = versatileDamage(w) ?? parseDamage(w.damage).dice
      } else {
        damageDice = parseDamage(w.damage).dice
      }
      const dmgType = parseDamage(w.damage).type
      let dmgBonus = abilityMod

      // Dueling: +2 damage with a one-handed weapon and no two-weapon fighting
      if (hasDueling && !isTwoHanded && !offhandWeapon && !useVersatile) {
        dmgBonus += 2
      }

      const notes: string[] = []
      if (useVersatile) notes.push('two-handed grip')
      if (abilityLabel === 'DEX') notes.push('finesse → DEX')
      if (hasDueling && !isTwoHanded && !offhandWeapon) notes.push('Dueling +2')

      weaponLines.push({
        label: w.name,
        attack: `1d20 ${fmtBonus(atkBonus)}`,
        damage: `${damageDice} ${fmtBonus(dmgBonus)} ${dmgType}`,
        note: notes.join(', ') || undefined,
      })
    }
  }

  // ── Offhand weapon (dual wield) ───────────────────────────────────────────
  if (offhandId && offhandId !== 'shield') {
    const w = WEAPONS.find(x => x.id === offhandId)
    if (w && w.tags.includes('Light')) {
      const isFinesse = w.tags.includes('Finesse')
      let abilityMod = modNum(str)
      let abilityLabel = 'STR'
      if (isFinesse && modNum(dex) > modNum(str)) {
        abilityMod = modNum(dex); abilityLabel = 'DEX'
      }

      const profBonus = isProficientWithWeapon(offhandId, character) ? prof : 0
      const atkBonus = abilityMod + profBonus
      // Off-hand: no ability mod to damage unless Two-Weapon Fighting style
      const dmgBonus = hasTWF ? abilityMod : 0
      const { dice: damageDice, type: dmgType } = parseDamage(w.damage)
      const notes = ['off-hand', ...(abilityLabel === 'DEX' ? ['finesse → DEX'] : [])]

      weaponLines.push({
        label: `${w.name} (Off-hand)`,
        attack: `1d20 ${fmtBonus(atkBonus)}`,
        damage: `${damageDice} ${fmtBonus(dmgBonus)} ${dmgType}`,
        note: notes.join(', '),
      })
    }
  }

  // ── Ranged weapon ─────────────────────────────────────────────────────────
  if (rangedId) {
    const w = WEAPONS.find(x => x.id === rangedId)
    if (w) {
      const isFinesse = w.tags.includes('Finesse')
      let abilityMod = modNum(dex)
      let abilityLabel = 'DEX'
      if (isFinesse && modNum(str) > modNum(dex)) {
        abilityMod = modNum(str); abilityLabel = 'STR'
      }

      const profBonus = isProficientWithWeapon(rangedId, character) ? prof : 0
      const atkBonus = abilityMod + profBonus
      const { dice: damageDice, type: dmgType } = parseDamage(w.damage)

      weaponLines.push({
        label: w.name,
        attack: `1d20 ${fmtBonus(atkBonus)}`,
        damage: `${damageDice} ${fmtBonus(abilityMod)} ${dmgType}`,
        note: abilityLabel === 'STR' ? 'finesse → STR' : undefined,
      })
    }
  }

  // ── Unarmed strike (always present) ──────────────────────────────────────
  const strMod = modNum(str)
  const unarmedAtk = strMod + prof
  const unarmedDmg = 1 + strMod

  // ── Spell stats ───────────────────────────────────────────────────────────
  const spellAbilityKey = SPELLCASTING_ABILITY[character.class]
  let spellAttack: string | undefined
  let spellSaveDC: number | undefined
  let spellAbilityLabel: string | undefined
  if (spellAbilityKey) {
    const spellMod = modNum(character[spellAbilityKey] as number)
    const spellAtkBonus = spellMod + prof
    spellAttack = fmtBonus(spellAtkBonus)
    spellSaveDC = 8 + spellMod + prof
    spellAbilityLabel = spellAbilityKey.toUpperCase()
  }

  return {
    weapons: weaponLines,
    spellAttack,
    spellSaveDC,
    spellAbility: spellAbilityLabel,
  }
}

export function superiorityDiceInfo(level: number): { dieSize: number; count: number } {
  const dieSize = level >= 15 ? 12 : level >= 7 ? 10 : 8
  const count = level >= 15 ? 6 : level >= 7 ? 5 : 4
  return { dieSize, count }
}
