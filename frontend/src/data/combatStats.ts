import { WEAPONS, WEAPON_PROF, customWeaponToWeaponOption } from './equipment'
import { SPELLCASTING_ABILITY } from './classes'
import type { EquipmentSlots, WeaponOption, EquipmentBonuses } from './equipment'
import type { Character, InventoryItem, CustomWeaponDef } from '../types/character'

function modNum(score: number) { return Math.floor((score - 10) / 2) }
function fmtBonus(n: number) { return n >= 0 ? `+${n}` : `${n}` }

function resolveWeapon(weaponId: string, inventory?: InventoryItem[]): { w: WeaponOption; customDef?: CustomWeaponDef } | null {
  const std = WEAPONS.find(x => x.id === weaponId)
  if (std) return { w: std }
  if (inventory) {
    const inv = inventory.find(i => i.id === weaponId && i.customWeapon)
    if (inv?.customWeapon) return { w: customWeaponToWeaponOption(inv), customDef: inv.customWeapon }
  }
  return null
}

function isProficientWithWeapon(weaponId: string, character: Character, inventory?: InventoryItem[]): boolean {
  const resolved = resolveWeapon(weaponId, inventory)
  if (!resolved) return false
  const { w } = resolved
  const prof = WEAPON_PROF[character.class] ?? 'simple'
  if (prof === 'all') return true
  if (w.category.startsWith('simple')) return true
  if (prof === 'bard_rogue') {
    const extra = new Set(['hand_crossbow', 'longsword', 'rapier', 'shortsword'])
    return extra.has(w.id)
  }
  if (prof === 'monk') return w.id === 'shortsword'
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
  const parts = dmgStr.split(' ')
  return { dice: parts[0] ?? dmgStr, type: parts.slice(1).join(' ') }
}

function versatileDamage(w: { id: string; properties: string }): string | null {
  const m = w.properties.match(/Versatile \(([^)]+)\)/)
  return m ? m[1] : null
}

function buildExtraDamageStr(customDef: CustomWeaponDef, character: Character): string {
  let extra = ''
  for (const e of customDef.extraDamage) {
    const scalingMod = e.scaling ? modNum(character[e.scaling as keyof Character] as number) : 0
    const flatTotal = (e.flat ?? 0) + scalingMod
    let part = ''
    if (e.dice && flatTotal !== 0) part = `${e.dice} ${fmtBonus(flatTotal)} ${e.type}`
    else if (e.dice) part = `${e.dice} ${e.type}`
    else if (flatTotal !== 0) part = `${fmtBonus(flatTotal)} ${e.type}`
    if (part) {
      extra += `, ${part}`
      if (e.scaling) extra += ` (${e.scaling.toUpperCase()})`
    }
  }
  return extra
}

export function getCombatStats(character: Character, slots: EquipmentSlots, inventory?: InventoryItem[], equipBonuses?: EquipmentBonuses): CombatStats {
  const str = character.str, dex = character.dex
  const prof = character.proficiencyBonus
  const globalAtkBonus = equipBonuses?.atkBonus ?? 0
  const globalDmgBonus = equipBonuses?.dmgBonus ?? 0
  const fightingStyles = character.characterFeatures?.fightingStyles ?? {}
  const hasTWF = Object.values(fightingStyles).includes('Two-Weapon Fighting')
  const hasDueling = Object.values(fightingStyles).includes('Dueling')

  const meleeId = slots.melee
  const offhandId = slots.offhand
  const rangedId = slots.ranged
  const hasShield = offhandId === 'shield'

  const weaponLines: AttackLine[] = []

  // ── Melee weapon ─────────────────────────────────────────────────────────
  if (meleeId) {
    const resolved = resolveWeapon(meleeId, inventory)
    if (resolved) {
      const { w, customDef } = resolved
      const isFinesse = w.tags.includes('Finesse')
      const isVersatile = w.tags.includes('Versatile')
      const isTwoHanded = w.tags.includes('Two-Handed')
      const enchantBonus = customDef?.enchantBonus ?? 0

      let abilityMod = modNum(str)
      let abilityLabel = 'STR'
      if (isFinesse && modNum(dex) > modNum(str)) {
        abilityMod = modNum(dex); abilityLabel = 'DEX'
      }

      const profBonus = isProficientWithWeapon(meleeId, character, inventory) ? prof : 0
      const atkBonus = abilityMod + profBonus + enchantBonus + globalAtkBonus

      const offhandResolved = offhandId && offhandId !== 'shield' ? resolveWeapon(offhandId, inventory) : null
      const offhandWeapon = offhandResolved?.w ?? null
      const useVersatile = isVersatile && !hasShield && !offhandWeapon
      let damageDice: string
      if (useVersatile) {
        damageDice = versatileDamage(w) ?? parseDamage(w.damage).dice
      } else {
        damageDice = parseDamage(w.damage).dice
      }
      const dmgType = parseDamage(w.damage).type
      let dmgBonus = abilityMod + enchantBonus + globalDmgBonus

      if (hasDueling && !isTwoHanded && !offhandWeapon && !useVersatile) {
        dmgBonus += 2
      }

      let dmgStr = `${damageDice} ${fmtBonus(dmgBonus)} ${dmgType}`
      if (customDef?.extraDamage?.length) dmgStr += buildExtraDamageStr(customDef, character)

      const notes: string[] = []
      if (useVersatile) notes.push('two-handed grip')
      if (abilityLabel === 'DEX') notes.push('finesse → DEX')
      if (hasDueling && !isTwoHanded && !offhandWeapon && !useVersatile) notes.push('Dueling +2')
      if (enchantBonus > 0) notes.push(`+${enchantBonus} enchanted`)

      weaponLines.push({
        label: w.name,
        attack: `1d20 ${fmtBonus(atkBonus)}`,
        damage: dmgStr,
        note: notes.join(', ') || undefined,
      })
    }
  }

  // ── Offhand weapon (dual wield) ───────────────────────────────────────────
  if (offhandId && offhandId !== 'shield') {
    const resolved = resolveWeapon(offhandId, inventory)
    if (resolved) {
      const { w, customDef } = resolved
      const allFeats = [
        character.feat, character.feat2,
        ...(character.characterFeatures?.levelFeats ?? []),
        ...(character.characterFeatures?.dmFeats ?? []),
      ].filter(Boolean)
      const hasDualWielder = allFeats.includes('Dual Wielder')
      const isEligible = w.tags.includes('Light') || (!w.tags.includes('Two-Handed') && hasDualWielder)

      if (isEligible) {
        const isFinesse = w.tags.includes('Finesse')
        const enchantBonus = customDef?.enchantBonus ?? 0

        let abilityMod = modNum(str)
        let abilityLabel = 'STR'
        if (isFinesse && modNum(dex) > modNum(str)) {
          abilityMod = modNum(dex); abilityLabel = 'DEX'
        }

        const profBonus = isProficientWithWeapon(offhandId, character, inventory) ? prof : 0
        const atkBonus = abilityMod + profBonus + enchantBonus + globalAtkBonus
        const dmgBonus = (hasTWF ? abilityMod : 0) + enchantBonus + globalDmgBonus
        const { dice: damageDice, type: dmgType } = parseDamage(w.damage)

        const notes: string[] = [
          'off-hand',
          hasTWF ? '+ability mod (TWF)' : 'no ability mod',
          ...(abilityLabel === 'DEX' ? ['finesse → DEX'] : []),
          ...(enchantBonus > 0 ? [`+${enchantBonus} enchanted`] : []),
          ...(!w.tags.includes('Light') && hasDualWielder ? ['Dual Wielder'] : []),
        ]

        let dmgStr = `${damageDice} ${fmtBonus(dmgBonus)} ${dmgType}`
        if (customDef?.extraDamage?.length) dmgStr += buildExtraDamageStr(customDef, character)

        weaponLines.push({
          label: `${w.name} (Off-hand)`,
          attack: `1d20 ${fmtBonus(atkBonus)}`,
          damage: dmgStr,
          note: notes.join(', '),
        })
      }
    }
  }

  // ── Ranged weapon ─────────────────────────────────────────────────────────
  if (rangedId) {
    const resolved = resolveWeapon(rangedId, inventory)
    if (resolved) {
      const { w, customDef } = resolved
      const isFinesse = w.tags.includes('Finesse')
      const enchantBonus = customDef?.enchantBonus ?? 0

      let abilityMod = modNum(dex)
      let abilityLabel = 'DEX'
      if (isFinesse && modNum(str) > modNum(dex)) {
        abilityMod = modNum(str); abilityLabel = 'STR'
      }

      const profBonus = isProficientWithWeapon(rangedId, character, inventory) ? prof : 0
      const atkBonus = abilityMod + profBonus + enchantBonus + globalAtkBonus
      const { dice: damageDice, type: dmgType } = parseDamage(w.damage)
      const dmgBonus = abilityMod + enchantBonus + globalDmgBonus

      let dmgStr = `${damageDice} ${fmtBonus(dmgBonus)} ${dmgType}`
      if (customDef?.extraDamage?.length) dmgStr += buildExtraDamageStr(customDef, character)

      const notes: string[] = []
      if (abilityLabel === 'STR') notes.push('finesse → STR')
      if (enchantBonus > 0) notes.push(`+${enchantBonus} enchanted`)

      weaponLines.push({
        label: w.name,
        attack: `1d20 ${fmtBonus(atkBonus)}`,
        damage: dmgStr,
        note: notes.join(', ') || undefined,
      })
    }
  }

  // ── Spell stats ───────────────────────────────────────────────────────────
  const spellAbilityKey = SPELLCASTING_ABILITY[character.class]
  let spellAttack: string | undefined
  let spellSaveDC: number | undefined
  let spellAbilityLabel: string | undefined
  if (spellAbilityKey) {
    const spellMod = modNum(character[spellAbilityKey] as number)
    const spellAtkBonus = spellMod + prof + (equipBonuses?.spellAtkBonus ?? 0)
    spellAttack = fmtBonus(spellAtkBonus)
    spellSaveDC = 8 + spellMod + prof + (equipBonuses?.spellDcBonus ?? 0)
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
