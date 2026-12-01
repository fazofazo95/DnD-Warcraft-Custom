export interface ArmorOption {
  id: string
  name: string
  category: 'clothing' | 'light' | 'medium'
  baseAC: number
  dexCap: number | null
  description: string
}

export interface WeaponOption {
  id: string
  name: string
  category: 'simple_melee' | 'simple_ranged' | 'martial_melee' | 'martial_ranged'
  damage: string
  properties: string
  ammoType?: string
  ammoCount?: number
}

export const ARMORS: ArmorOption[] = [
  {
    id: 'robe',
    name: 'Robe / Clothing',
    category: 'clothing',
    baseAC: 10,
    dexCap: null,
    description: 'Simple clothing with no protection. Full DEX bonus applies. Monks & Barbarians use their Unarmored Defense formula instead.',
  },
  {
    id: 'leather',
    name: 'Leather Armor',
    category: 'light',
    baseAC: 11,
    dexCap: null,
    description: 'Supple leather shaped into a breastplate. Light and flexible — full DEX bonus applies.',
  },
  {
    id: 'studded_leather',
    name: 'Studded Leather',
    category: 'light',
    baseAC: 12,
    dexCap: null,
    description: 'Leather reinforced with close-set metal rivets. Full DEX bonus applies.',
  },
  {
    id: 'hide',
    name: 'Hide Armor',
    category: 'medium',
    baseAC: 12,
    dexCap: 2,
    description: 'Thick furs and pelts stitched together. DEX bonus capped at +2.',
  },
  {
    id: 'chain_shirt',
    name: 'Chain Shirt',
    category: 'medium',
    baseAC: 13,
    dexCap: 2,
    description: 'Interlocked metal rings worn under clothing or leather. DEX bonus capped at +2.',
  },
  {
    id: 'scale_mail',
    name: 'Scale Mail',
    category: 'medium',
    baseAC: 14,
    dexCap: 2,
    description: 'Overlapping metal scales on a leather backing. DEX bonus capped at +2.',
  },
]

export const WEAPONS: WeaponOption[] = [
  // Simple Melee
  { id: 'dagger',       name: 'Dagger',        category: 'simple_melee',   damage: '1d4 Piercing',    properties: 'Finesse, Light, Thrown (20/60 ft)' },
  { id: 'club',         name: 'Club',           category: 'simple_melee',   damage: '1d4 Bludgeoning', properties: 'Light' },
  { id: 'handaxe',      name: 'Handaxe',        category: 'simple_melee',   damage: '1d6 Slashing',    properties: 'Light, Thrown (20/60 ft)' },
  { id: 'light_hammer', name: 'Light Hammer',   category: 'simple_melee',   damage: '1d4 Bludgeoning', properties: 'Light, Thrown (20/60 ft)' },
  { id: 'mace',         name: 'Mace',           category: 'simple_melee',   damage: '1d6 Bludgeoning', properties: '—' },
  { id: 'quarterstaff', name: 'Quarterstaff',   category: 'simple_melee',   damage: '1d6 Bludgeoning', properties: 'Versatile (1d8)' },
  { id: 'spear',        name: 'Spear',          category: 'simple_melee',   damage: '1d6 Piercing',    properties: 'Thrown (20/60 ft), Versatile (1d8)' },
  { id: 'javelin',      name: 'Javelin',        category: 'simple_melee',   damage: '1d6 Piercing',    properties: 'Thrown (30/120 ft)' },
  // Simple Ranged
  { id: 'shortbow',       name: 'Shortbow',       category: 'simple_ranged', damage: '1d6 Piercing',    properties: 'Ammunition (80/320 ft), Two-Handed', ammoType: 'arrows', ammoCount: 150 },
  { id: 'light_crossbow', name: 'Light Crossbow', category: 'simple_ranged', damage: '1d8 Piercing',    properties: 'Ammunition (80/320 ft), Loading, Two-Handed', ammoType: 'bolts', ammoCount: 150 },
  { id: 'sling',          name: 'Sling',          category: 'simple_ranged', damage: '1d4 Bludgeoning', properties: 'Ammunition (30/120 ft)', ammoType: 'bullets', ammoCount: 150 },
  // Martial Melee
  { id: 'rapier',     name: 'Rapier',     category: 'martial_melee',   damage: '1d8 Piercing',    properties: 'Finesse' },
  { id: 'shortsword', name: 'Shortsword', category: 'martial_melee',   damage: '1d6 Piercing',    properties: 'Finesse, Light' },
  { id: 'longsword',  name: 'Longsword',  category: 'martial_melee',   damage: '1d8 Slashing',    properties: 'Versatile (1d10)' },
  { id: 'scimitar',   name: 'Scimitar',   category: 'martial_melee',   damage: '1d6 Slashing',    properties: 'Finesse, Light' },
  { id: 'battleaxe',  name: 'Battleaxe',  category: 'martial_melee',   damage: '1d8 Slashing',    properties: 'Versatile (1d10)' },
  { id: 'warhammer',  name: 'Warhammer',  category: 'martial_melee',   damage: '1d8 Bludgeoning', properties: 'Versatile (1d10)' },
  // Martial Ranged
  { id: 'hand_crossbow', name: 'Hand Crossbow', category: 'martial_ranged', damage: '1d6 Piercing', properties: 'Ammunition (30/120 ft), Light, Loading', ammoType: 'bolts', ammoCount: 150 },
  { id: 'longbow',       name: 'Longbow',       category: 'martial_ranged', damage: '1d8 Piercing', properties: 'Ammunition (150/600 ft), Heavy, Two-Handed', ammoType: 'arrows', ammoCount: 150 },
]

const ARMOR_PROF: Record<string, 'none' | 'light' | 'medium' | 'all'> = {
  Barbarian: 'medium', Bard: 'light',   Cleric: 'medium', Druid: 'medium',
  Fighter:   'all',    Monk: 'none',    Paladin: 'all',   Ranger: 'medium',
  Rogue:     'light',  Sorcerer: 'none', Warlock: 'light', Wizard: 'none',
}

const WEAPON_PROF: Record<string, 'simple' | 'monk' | 'bard_rogue' | 'all'> = {
  Barbarian: 'all',   Fighter: 'all',   Paladin: 'all',   Ranger: 'all',
  Bard: 'bard_rogue', Rogue: 'bard_rogue',
  Monk: 'monk',
  Cleric: 'simple', Druid: 'simple', Sorcerer: 'simple', Warlock: 'simple', Wizard: 'simple',
}

const SHIELD_CLASSES = new Set(['Barbarian', 'Cleric', 'Druid', 'Fighter', 'Paladin', 'Ranger'])

export function getAvailableArmors(className: string): ArmorOption[] {
  const prof = ARMOR_PROF[className] ?? 'none'
  if (prof === 'none')   return ARMORS.filter(a => a.category === 'clothing')
  if (prof === 'light')  return ARMORS.filter(a => a.category !== 'medium')
  if (prof === 'medium') return ARMORS
  return ARMORS
}

export function getAvailableWeapons(className: string): WeaponOption[] {
  const prof = WEAPON_PROF[className] ?? 'simple'
  const bardRogueExtra = new Set(['hand_crossbow', 'longsword', 'rapier', 'shortsword'])
  if (prof === 'all')      return WEAPONS
  if (prof === 'bard_rogue') return WEAPONS.filter(w => w.category.startsWith('simple') || bardRogueExtra.has(w.id))
  if (prof === 'monk')     return WEAPONS.filter(w => w.category.startsWith('simple') || w.id === 'shortsword')
  return WEAPONS.filter(w => w.category.startsWith('simple'))
}

export function canUseShield(className: string): boolean {
  return SHIELD_CLASSES.has(className)
}

export function armorACFormula(armor: ArmorOption, className: string): string {
  if (armor.category === 'clothing') {
    if (className === 'Monk')     return '10 + DEX mod + WIS mod (Unarmored Defense)'
    if (className === 'Barbarian') return '10 + DEX mod + CON mod (Unarmored Defense)'
    return '10 + DEX mod (full)'
  }
  if (armor.dexCap === null) return `${armor.baseAC} + DEX mod (full)`
  return `${armor.baseAC} + DEX mod (max +${armor.dexCap})`
}

export type SlotKey = 'head' | 'chest' | 'gauntlets' | 'boots' | 'neck' | 'ring1' | 'ring2' | 'melee' | 'offhand' | 'ranged'

export interface EquipmentSlots extends Record<SlotKey, string> {
  [key: string]: string
}

export const SHIELD = {
  id: 'shield',
  name: 'Shield',
  acBonus: 2,
  description: 'A wooden or metal shield. +2 AC. Requires one free hand.',
}

export type AnyItem = ArmorOption | WeaponOption | typeof SHIELD

export const SLOT_LABELS: Record<keyof EquipmentSlots, string> = {
  head: 'Head',
  chest: 'Chest',
  gauntlets: 'Gauntlets',
  boots: 'Boots',
  neck: 'Neck',
  ring1: 'Ring 1',
  ring2: 'Ring 2',
  melee: 'Melee Weapon',
  offhand: 'Offhand / Shield',
  ranged: 'Ranged Weapon',
}

export function emptySlots(): EquipmentSlots {
  return { head: '', chest: '', gauntlets: '', boots: '', neck: '', ring1: '', ring2: '', melee: '', offhand: '', ranged: '' }
}

export function initialSlotsFromCreation(armorType: string, weaponId: string, hasShield: boolean): EquipmentSlots {
  const slots = emptySlots()
  if (armorType) slots.chest = armorType
  const w = WEAPONS.find(w => w.id === weaponId)
  if (w) {
    if (w.category.includes('melee')) slots.melee = weaponId
    else slots.ranged = weaponId
  }
  if (hasShield) slots.offhand = 'shield'
  return slots
}

export function getItemForSlot(slotKey: string, itemId: string): AnyItem | null {
  if (!itemId) return null
  if (slotKey === 'chest') return ARMORS.find(a => a.id === itemId) ?? null
  if (slotKey === 'offhand' && itemId === 'shield') return SHIELD
  if (slotKey === 'melee' || slotKey === 'ranged') return WEAPONS.find(w => w.id === itemId) ?? null
  return null
}

export function getOptionsForSlot(slotKey: string, className: string): AnyItem[] {
  if (slotKey === 'chest') return getAvailableArmors(className)
  if (slotKey === 'offhand') return canUseShield(className) ? [SHIELD] : []
  if (slotKey === 'melee') return getAvailableWeapons(className).filter(w => (w as WeaponOption).category.includes('melee'))
  if (slotKey === 'ranged') return getAvailableWeapons(className).filter(w => (w as WeaponOption).category.includes('ranged'))
  return []
}

export function itemStatLine(slotKey: string, item: AnyItem): string {
  if (slotKey === 'chest') {
    const a = item as ArmorOption
    if (a.category === 'clothing') return 'Clothing (10 + DEX)'
    return a.dexCap === null ? `AC ${a.baseAC} + DEX` : `AC ${a.baseAC} + DEX (max +${a.dexCap})`
  }
  if (slotKey === 'offhand') return '+2 AC'
  if (slotKey === 'melee' || slotKey === 'ranged') return (item as WeaponOption).damage
  return ''
}

export interface BreakdownLine {
  label: string
  value: string
  note?: string
}

export function acBreakdownLines(
  slots: EquipmentSlots,
  scores: { dex: number; wis: number; con: number },
  className: string,
): BreakdownLine[] {
  const dexMod = Math.floor((scores.dex - 10) / 2)
  const armor = ARMORS.find(a => a.id === slots.chest)
  const lines: BreakdownLine[] = []
  const fmt = (n: number) => n >= 0 ? `+${n}` : `${n}`

  if (!armor || armor.category === 'clothing') {
    lines.push({ label: 'Base', value: '10' })
    if (className === 'Monk') {
      const wisMod = Math.floor((scores.wis - 10) / 2)
      lines.push({ label: 'DEX mod', value: fmt(dexMod) })
      lines.push({ label: 'WIS mod', value: fmt(wisMod), note: 'Unarmored Defense' })
    } else if (className === 'Barbarian') {
      const conMod = Math.floor((scores.con - 10) / 2)
      lines.push({ label: 'DEX mod', value: fmt(dexMod) })
      lines.push({ label: 'CON mod', value: fmt(conMod), note: 'Unarmored Defense' })
    } else {
      lines.push({ label: 'DEX mod', value: fmt(dexMod) })
    }
  } else {
    lines.push({ label: armor.name, value: `${armor.baseAC}` })
    const cappedDex = armor.dexCap !== null ? Math.min(dexMod, armor.dexCap) : dexMod
    if (armor.dexCap !== null && dexMod > armor.dexCap) {
      lines.push({ label: 'DEX mod', value: fmt(cappedDex), note: `actual ${fmt(dexMod)}, capped at +${armor.dexCap}` })
    } else {
      lines.push({ label: 'DEX mod', value: fmt(cappedDex) })
    }
  }

  if (slots.offhand === 'shield') lines.push({ label: 'Shield', value: '+2' })

  return lines
}

export function calculateACFromSlots(
  slots: EquipmentSlots,
  scores: { dex: number; wis: number; con: number },
  className: string,
): number {
  return calculateAC(slots.chest || 'robe', slots.offhand === 'shield', scores, className)
}

export function calculateAC(
  armorId: string,
  hasShield: boolean,
  scores: { dex: number; wis: number; con: number },
  className: string,
): number {
  const dexMod = Math.floor((scores.dex - 10) / 2)
  const armor = ARMORS.find(a => a.id === armorId)

  let ac: number
  if (!armor || armor.category === 'clothing') {
    if (className === 'Monk') {
      const wisMod = Math.floor((scores.wis - 10) / 2)
      ac = 10 + dexMod + wisMod
    } else if (className === 'Barbarian') {
      const conMod = Math.floor((scores.con - 10) / 2)
      ac = 10 + dexMod + conMod
    } else {
      ac = 10 + dexMod
    }
  } else {
    const cappedDex = armor.dexCap !== null ? Math.min(dexMod, armor.dexCap) : dexMod
    ac = armor.baseAC + cappedDex
  }

  if (hasShield) ac += 2
  return ac
}
