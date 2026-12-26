import type { InventoryItem } from '../types/character'

export interface ArmorOption {
  id: string
  name: string
  category: 'clothing' | 'light' | 'medium' | 'heavy'
  baseAC: number
  dexCap: number | null
  description: string
}

export type WeaponTag = 'Two-Handed' | 'Versatile' | 'Finesse' | 'Light' | 'Heavy' | 'Thrown' | 'Loading' | 'Reach' | 'Ammunition'

export const WEAPON_TAG_DESCRIPTIONS: Record<WeaponTag, string> = {
  'Two-Handed':  'Requires both hands to wield. Cannot be used with a shield.',
  'Versatile':   'Can be wielded one-handed or two-handed (higher damage die). Compatible with a shield.',
  'Finesse':     'You can use STR or DEX modifier for attack and damage rolls — your choice.',
  'Light':       'Small and easy to handle. Usable for two-weapon fighting.',
  'Heavy':       'Too large for Small creatures to handle effectively; they have disadvantage on attack rolls.',
  'Thrown':      'Can be thrown to make a ranged attack. Uses the same modifier as melee (Finesse weapons may use DEX).',
  'Loading':     'You can fire only once per Action, Bonus Action, or Reaction, regardless of extra attacks.',
  'Reach':       'Extends your melee reach by 5 feet.',
  'Ammunition':  'Requires ammo (arrows, bolts, bullets). You recover half your ammo after each battle.',
}

export interface WeaponOption {
  id: string
  name: string
  category: 'simple_melee' | 'simple_ranged' | 'martial_melee' | 'martial_ranged'
  damage: string
  properties: string
  tags: WeaponTag[]
  ammoType?: string
  ammoCount?: number
  description?: string
}

export function isTwoHandedWeapon(w: WeaponOption): boolean {
  return w.tags.includes('Two-Handed')
}

export function canEquipInOffhand(w: WeaponOption, feats: string[]): boolean {
  if (w.tags.includes('Two-Handed')) return false
  if (w.tags.includes('Light')) return true
  return feats.includes('Dual Wielder')
}

export function customWeaponToWeaponOption(item: InventoryItem): WeaponOption {
  const def = item.customWeapon!
  const enchStr = def.enchantBonus > 0 ? ` +${def.enchantBonus}` : ''
  return {
    id: item.id,
    name: item.name + enchStr,
    category: def.category,
    damage: `${def.damageDice} ${def.damageType}`,
    properties: def.tags.join(', ') || '—',
    tags: def.tags as WeaponTag[],
    description: item.description,
  }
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
  {
    id: 'breastplate',
    name: 'Breastplate',
    category: 'medium',
    baseAC: 14,
    dexCap: 2,
    description: 'A fitted metal chest piece over leather padding. Provides solid protection while maintaining mobility. DEX bonus capped at +2.',
  },
  {
    id: 'half_plate',
    name: 'Half Plate',
    category: 'medium',
    baseAC: 15,
    dexCap: 2,
    description: 'Metal plates covering the chest, shoulders, and arms over chain mesh. DEX bonus capped at +2.',
  },
  {
    id: 'ring_mail',
    name: 'Ring Mail',
    category: 'heavy',
    baseAC: 14,
    dexCap: 0,
    description: 'Leather armor with heavy metal rings sewn throughout. Inferior to chain mail, but no DEX requirement. No DEX bonus applies.',
  },
  {
    id: 'chain_mail',
    name: 'Chain Mail',
    category: 'heavy',
    baseAC: 16,
    dexCap: 0,
    description: 'Interlocked metal rings covering the whole body, worn over padding. Requires Strength 13+. No DEX bonus applies.',
  },
  {
    id: 'splint',
    name: 'Splint Armor',
    category: 'heavy',
    baseAC: 17,
    dexCap: 0,
    description: 'Narrow vertical strips of metal riveted to a leather backing with chain mesh between. Requires Strength 15+. No DEX bonus applies.',
  },
  {
    id: 'plate',
    name: 'Plate Armor',
    category: 'heavy',
    baseAC: 18,
    dexCap: 0,
    description: 'Full-body fitted metal plates with padded underlayer. The pinnacle of mundane armor. Requires Strength 15+. No DEX bonus applies.',
  },
]

export const WEAPONS: WeaponOption[] = [
  // Simple Melee
  { id: 'dagger',       name: 'Dagger',        category: 'simple_melee',   damage: '1d4 Piercing',    properties: 'Finesse, Light, Thrown (20/60 ft)',          tags: ['Finesse', 'Light', 'Thrown'] },
  { id: 'club',         name: 'Club',           category: 'simple_melee',   damage: '1d4 Bludgeoning', properties: 'Light',                                      tags: ['Light'] },
  { id: 'handaxe',      name: 'Handaxe',        category: 'simple_melee',   damage: '1d6 Slashing',    properties: 'Light, Thrown (20/60 ft)',                    tags: ['Light', 'Thrown'] },
  { id: 'light_hammer', name: 'Light Hammer',   category: 'simple_melee',   damage: '1d4 Bludgeoning', properties: 'Light, Thrown (20/60 ft)',                    tags: ['Light', 'Thrown'] },
  { id: 'mace',         name: 'Mace',           category: 'simple_melee',   damage: '1d6 Bludgeoning', properties: '—',                                           tags: [] },
  { id: 'quarterstaff', name: 'Quarterstaff',   category: 'simple_melee',   damage: '1d6 Bludgeoning', properties: 'Versatile (1d8)',                             tags: ['Versatile'] },
  { id: 'spear',        name: 'Spear',          category: 'simple_melee',   damage: '1d6 Piercing',    properties: 'Thrown (20/60 ft), Versatile (1d8)',          tags: ['Thrown', 'Versatile'] },
  { id: 'javelin',      name: 'Javelin',        category: 'simple_melee',   damage: '1d6 Piercing',    properties: 'Thrown (30/120 ft)',                          tags: ['Thrown'] },
  // Simple Ranged
  { id: 'shortbow',       name: 'Shortbow',       category: 'simple_ranged', damage: '1d6 Piercing',    properties: 'Ammunition (80/320 ft), Two-Handed',          tags: ['Ammunition', 'Two-Handed'], ammoType: 'arrows', ammoCount: 150 },
  { id: 'light_crossbow', name: 'Light Crossbow', category: 'simple_ranged', damage: '1d8 Piercing',    properties: 'Ammunition (80/320 ft), Loading, Two-Handed', tags: ['Ammunition', 'Loading', 'Two-Handed'], ammoType: 'bolts', ammoCount: 150 },
  { id: 'sling',          name: 'Sling',          category: 'simple_ranged', damage: '1d4 Bludgeoning', properties: 'Ammunition (30/120 ft)',                      tags: ['Ammunition'], ammoType: 'bullets', ammoCount: 150 },
  // Martial Melee
  { id: 'rapier',     name: 'Rapier',     category: 'martial_melee',   damage: '1d8 Piercing',    properties: 'Finesse',                     tags: ['Finesse'] },
  { id: 'shortsword', name: 'Shortsword', category: 'martial_melee',   damage: '1d6 Piercing',    properties: 'Finesse, Light',              tags: ['Finesse', 'Light'] },
  { id: 'longsword',  name: 'Longsword',  category: 'martial_melee',   damage: '1d8 Slashing',    properties: 'Versatile (1d10)',            tags: ['Versatile'] },
  { id: 'scimitar',   name: 'Scimitar',   category: 'martial_melee',   damage: '1d6 Slashing',    properties: 'Finesse, Light',              tags: ['Finesse', 'Light'] },
  { id: 'battleaxe',  name: 'Battleaxe',  category: 'martial_melee',   damage: '1d8 Slashing',    properties: 'Versatile (1d10)',            tags: ['Versatile'] },
  { id: 'warhammer',  name: 'Warhammer',  category: 'martial_melee',   damage: '1d8 Bludgeoning', properties: 'Versatile (1d10)',            tags: ['Versatile'] },
  // Martial Melee (heavy/two-handed)
  { id: 'greatsword', name: 'Greatsword', category: 'martial_melee',   damage: '2d6 Slashing',    properties: 'Heavy, Two-Handed',           tags: ['Heavy', 'Two-Handed'] },
  { id: 'greataxe',   name: 'Greataxe',   category: 'martial_melee',   damage: '1d12 Slashing',   properties: 'Heavy, Two-Handed',           tags: ['Heavy', 'Two-Handed'] },
  { id: 'maul',       name: 'Maul',       category: 'martial_melee',   damage: '2d6 Bludgeoning', properties: 'Heavy, Two-Handed',           tags: ['Heavy', 'Two-Handed'] },
  { id: 'flail',      name: 'Flail',      category: 'martial_melee',   damage: '1d8 Bludgeoning', properties: '—',                           tags: [] },
  { id: 'halberd',    name: 'Halberd',    category: 'martial_melee',   damage: '1d10 Slashing',   properties: 'Heavy, Reach, Two-Handed',    tags: ['Heavy', 'Reach', 'Two-Handed'] },
  { id: 'pike',       name: 'Pike',       category: 'martial_melee',   damage: '1d10 Piercing',   properties: 'Heavy, Reach, Two-Handed',    tags: ['Heavy', 'Reach', 'Two-Handed'] },
  // Martial Ranged
  { id: 'hand_crossbow',  name: 'Hand Crossbow',  category: 'martial_ranged', damage: '1d6 Piercing',  properties: 'Ammunition (30/120 ft), Light, Loading',            tags: ['Ammunition', 'Light', 'Loading'], ammoType: 'bolts',  ammoCount: 150 },
  { id: 'longbow',        name: 'Longbow',        category: 'martial_ranged', damage: '1d8 Piercing',  properties: 'Ammunition (150/600 ft), Heavy, Two-Handed',         tags: ['Ammunition', 'Heavy', 'Two-Handed'], ammoType: 'arrows', ammoCount: 150 },
  { id: 'heavy_crossbow', name: 'Heavy Crossbow', category: 'martial_ranged', damage: '1d10 Piercing', properties: 'Ammunition (100/400 ft), Heavy, Loading, Two-Handed', tags: ['Ammunition', 'Heavy', 'Loading', 'Two-Handed'], ammoType: 'bolts', ammoCount: 150 },
]

const ARMOR_PROF: Record<string, 'none' | 'light' | 'medium' | 'all'> = {
  Artificer: 'medium',
  Barbarian: 'medium', Bard: 'light',   Cleric: 'medium', Druid: 'medium',
  Fighter:   'all',    Monk: 'none',    Paladin: 'all',   Ranger: 'medium',
  Rogue:     'light',  Sorcerer: 'none', Warlock: 'light', Wizard: 'none',
}

export const WEAPON_PROF: Record<string, 'simple' | 'monk' | 'bard_rogue' | 'all'> = {
  Artificer: 'simple',
  Barbarian: 'all',   Fighter: 'all',   Paladin: 'all',   Ranger: 'all',
  Bard: 'bard_rogue', Rogue: 'bard_rogue',
  Monk: 'monk',
  Cleric: 'simple', Druid: 'simple', Sorcerer: 'simple', Warlock: 'simple', Wizard: 'simple',
}

const SHIELD_CLASSES = new Set(['Artificer', 'Barbarian', 'Cleric', 'Druid', 'Fighter', 'Paladin', 'Ranger'])

// Only these armors are available as starting gear during character creation.
// Others (leather, hide, scale mail, breastplate, etc.) come from loot/shops.
const STARTING_ARMOR_IDS = new Set(['robe', 'studded_leather', 'chain_shirt', 'chain_mail'])

export function getAvailableArmors(
  className: string,
  featureChoices?: Record<string, string>,
  feats?: string[],
): ArmorOption[] {
  let prof: 'none' | 'light' | 'medium' | 'all' = ARMOR_PROF[className] ?? 'none'
  if (className === 'Cleric' && featureChoices?.['Cleric:Divine Order'] === 'Protector') prof = 'all'
  if (feats?.includes('Heavily Armored') && prof !== 'all') prof = 'all'
  if (feats?.includes('Moderately Armored') && (prof === 'none' || prof === 'light')) prof = 'medium'
  if (feats?.includes('Lightly Armored') && prof === 'none') prof = 'light'

  if (prof === 'none')   return ARMORS.filter(a => a.category === 'clothing' && STARTING_ARMOR_IDS.has(a.id))
  if (prof === 'light')  return ARMORS.filter(a => (a.category === 'clothing' || a.category === 'light') && STARTING_ARMOR_IDS.has(a.id))
  if (prof === 'medium') return ARMORS.filter(a => a.category !== 'heavy' && STARTING_ARMOR_IDS.has(a.id))
  return ARMORS.filter(a => STARTING_ARMOR_IDS.has(a.id))
}

export function getAvailableWeapons(
  className: string,
  featureChoices?: Record<string, string>,
  feats?: string[],
): WeaponOption[] {
  let prof: 'simple' | 'monk' | 'bard_rogue' | 'all' = WEAPON_PROF[className] ?? 'simple'
  if (className === 'Cleric' && featureChoices?.['Cleric:Divine Order'] === 'Protector') prof = 'all'
  if (className === 'Druid' && featureChoices?.['Druid:Primal Order'] === 'Warden') prof = 'all'
  if (feats?.includes('Martial Weapon Training')) prof = 'all'

  const bardRogueExtra = new Set(['hand_crossbow', 'longsword', 'rapier', 'shortsword'])
  if (prof === 'all')        return WEAPONS
  if (prof === 'bard_rogue') return WEAPONS.filter(w => w.category.startsWith('simple') || bardRogueExtra.has(w.id))
  if (prof === 'monk')       return WEAPONS.filter(w => w.category.startsWith('simple') || w.id === 'shortsword')
  return WEAPONS.filter(w => w.category.startsWith('simple'))
}

export function canUseShield(className: string): boolean {
  return SHIELD_CLASSES.has(className)
}

export function getArmorProfLabel(className: string, featureChoices?: Record<string, string>, feats?: string[]): string {
  let prof: 'none' | 'light' | 'medium' | 'all' = ARMOR_PROF[className] ?? 'none'
  if (className === 'Cleric' && featureChoices?.['Cleric:Divine Order'] === 'Protector') prof = 'all'
  if (feats?.includes('Heavily Armored') && prof !== 'all') prof = 'all'
  if (feats?.includes('Moderately Armored') && (prof === 'none' || prof === 'light')) prof = 'medium'
  if (feats?.includes('Lightly Armored') && prof === 'none') prof = 'light'
  if (prof === 'none') return 'None'
  if (prof === 'light') return 'Light Armor'
  if (prof === 'medium') return 'Light + Medium Armor'
  return 'All Armor (Light, Medium, Heavy)'
}

export function getWeaponProfLabel(className: string, featureChoices?: Record<string, string>, feats?: string[]): string {
  let prof: 'simple' | 'monk' | 'bard_rogue' | 'all' = WEAPON_PROF[className] ?? 'simple'
  if (className === 'Cleric' && featureChoices?.['Cleric:Divine Order'] === 'Protector') prof = 'all'
  if (className === 'Druid' && featureChoices?.['Druid:Primal Order'] === 'Warden') prof = 'all'
  if (feats?.includes('Martial Weapon Training')) prof = 'all'
  if (prof === 'all') return 'Simple + Martial Weapons'
  if (prof === 'bard_rogue') return 'Simple Weapons + Hand Crossbow, Longsword, Rapier, Shortsword'
  if (prof === 'monk') return 'Simple Weapons + Shortsword'
  return 'Simple Weapons'
}

export function armorACFormula(armor: ArmorOption, className: string): string {
  if (armor.category === 'clothing') {
    if (className === 'Monk')     return '10 + DEX mod + WIS mod (Unarmored Defense)'
    if (className === 'Barbarian') return '10 + DEX mod + CON mod (Unarmored Defense)'
    return '10 + DEX mod (full)'
  }
  if (armor.category === 'heavy') return `${armor.baseAC} (no DEX bonus)`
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

export function getItemForSlot(slotKey: string, itemId: string, inventory?: InventoryItem[]): AnyItem | null {
  if (!itemId) return null
  if (slotKey === 'chest') {
    const std = ARMORS.find(a => a.id === itemId)
    if (std) return std
    if (inventory) {
      const inv = inventory.find(i => i.id === itemId && i.customArmor)
      if (inv?.customArmor) {
        const ca = inv.customArmor
        const dexCap = ca.category === 'heavy' ? 0 : ca.category === 'medium' ? 2 : null
        return { id: inv.id, name: inv.name, category: ca.category, baseAC: ca.baseAC, dexCap, description: inv.description ?? '' } as ArmorOption
      }
    }
    return null
  }
  if (slotKey === 'offhand') {
    if (itemId === 'shield') return SHIELD
    const std = WEAPONS.find(w => w.id === itemId)
    if (std) return std
    if (inventory) {
      const inv = inventory.find(i => i.id === itemId && i.customWeapon)
      if (inv) return customWeaponToWeaponOption(inv)
    }
    return null
  }
  if (slotKey === 'melee' || slotKey === 'ranged') {
    const std = WEAPONS.find(w => w.id === itemId)
    if (std) return std
    if (inventory) {
      const inv = inventory.find(i => i.id === itemId && i.customWeapon)
      if (inv) return customWeaponToWeaponOption(inv)
    }
    return null
  }
  if (['head', 'gauntlets', 'boots', 'neck', 'ring1', 'ring2'].includes(slotKey) && inventory) {
    const inv = inventory.find(i => i.id === itemId && i.customSlotItem)
    if (inv) return { id: inv.id, name: inv.name, category: 'clothing' as const, baseAC: 0, dexCap: null, description: inv.description ?? '' } as ArmorOption
  }
  return null
}

export function getOptionsForSlot(
  slotKey: string,
  className: string,
  featureChoices?: Record<string, string>,
  feats?: string[],
  inventory?: InventoryItem[],
): AnyItem[] {
  if (slotKey === 'chest') {
    const std = getAvailableArmors(className, featureChoices, feats)
    if (!inventory) return std
    const custom = inventory
      .filter(i => i.customArmor)
      .map(i => {
        const ca = i.customArmor!
        const dexCap = ca.category === 'heavy' ? 0 : ca.category === 'medium' ? 2 : null
        return { id: i.id, name: i.name, category: ca.category, baseAC: ca.baseAC, dexCap, description: i.description ?? '' } as ArmorOption
      })
    return [...std, ...custom]
  }
  if (slotKey === 'offhand') {
    const result: AnyItem[] = []
    if (canUseShield(className)) result.push(SHIELD)
    const availableWeapons = getAvailableWeapons(className, featureChoices, feats)
    result.push(...availableWeapons.filter(w => w.category.includes('melee') && canEquipInOffhand(w, feats ?? [])))
    if (inventory) {
      result.push(
        ...inventory
          .filter(i => i.customWeapon && i.customWeapon.category.includes('melee') && canEquipInOffhand(customWeaponToWeaponOption(i), feats ?? []))
          .map(i => customWeaponToWeaponOption(i))
      )
    }
    return result
  }
  if (slotKey === 'melee' || slotKey === 'ranged') {
    const stdWeapons = getAvailableWeapons(className, featureChoices, feats)
      .filter(w => slotKey === 'melee' ? w.category.includes('melee') : w.category.includes('ranged'))
    if (!inventory) return stdWeapons
    const customWeapons = inventory
      .filter(i => i.customWeapon && (slotKey === 'melee' ? i.customWeapon.category.includes('melee') : i.customWeapon.category.includes('ranged')))
      .map(i => customWeaponToWeaponOption(i))
    return [...stdWeapons, ...customWeapons]
  }
  if (['head', 'gauntlets', 'boots', 'neck', 'ring1', 'ring2'].includes(slotKey) && inventory) {
    return inventory
      .filter(i => i.customSlotItem && i.slotKey === slotKey)
      .map(i => ({ id: i.id, name: i.name, category: 'clothing' as const, baseAC: 0, dexCap: null, description: i.description ?? '' }) as ArmorOption)
  }
  return []
}

export interface EquipmentBonuses {
  saveBonuses: Record<string, number>
  skillBonuses: Record<string, number>
  statBonuses: Record<string, number>
  setStats: Record<string, number>
  atkBonus: number
  dmgBonus: number
  spellAtkBonus: number
  spellDcBonus: number
  extraSpellSlots: Record<string, number>
}

export function getEquipmentBonuses(slots: EquipmentSlots, inventory: InventoryItem[]): EquipmentBonuses {
  const result: EquipmentBonuses = {
    saveBonuses: {}, skillBonuses: {}, statBonuses: {}, setStats: {},
    atkBonus: 0, dmgBonus: 0, spellAtkBonus: 0, spellDcBonus: 0, extraSpellSlots: {},
  }
  for (const [, itemId] of Object.entries(slots)) {
    if (!itemId) continue
    const inv = inventory.find(i => i.id === itemId)
    if (!inv) continue
    const addRecord = (target: Record<string, number>, src?: Record<string, number>) => {
      if (!src) return
      for (const [k, v] of Object.entries(src)) target[k] = (target[k] ?? 0) + v
    }
    if (inv.customArmor) {
      const ca = inv.customArmor
      addRecord(result.saveBonuses, ca.saveBonuses)
      addRecord(result.skillBonuses, ca.skillBonuses)
      addRecord(result.statBonuses, ca.statBonuses)
    }
    if (inv.customSlotItem) {
      const csi = inv.customSlotItem
      addRecord(result.saveBonuses, csi.saveBonuses)
      addRecord(result.skillBonuses, csi.skillBonuses)
      addRecord(result.statBonuses, csi.statBonuses)
      for (const [k, v] of Object.entries(csi.setStats ?? {})) {
        result.setStats[k] = Math.max(result.setStats[k] ?? 0, v)
      }
      result.atkBonus += csi.atkBonus ?? 0
      result.dmgBonus += csi.dmgBonus ?? 0
      result.spellAtkBonus += csi.spellAtkBonus ?? 0
      result.spellDcBonus += csi.spellDcBonus ?? 0
      addRecord(result.extraSpellSlots, csi.spellSlots)
    }
  }
  return result
}

export function itemStatLine(slotKey: string, item: AnyItem): string {
  if (slotKey === 'chest') {
    const a = item as ArmorOption
    if (a.category === 'clothing') return 'Clothing (10 + DEX)'
    return a.dexCap === null ? `AC ${a.baseAC} + DEX` : `AC ${a.baseAC} + DEX (max +${a.dexCap})`
  }
  if (slotKey === 'offhand') {
    if ('acBonus' in item) return '+2 AC'
    return (item as WeaponOption).damage
  }
  if (slotKey === 'melee' || slotKey === 'ranged') return (item as WeaponOption).damage
  return ''
}

export interface BreakdownLine {
  label: string
  value: string
  note?: string
}

export function acFeatBonus(feats: string[], fightingStyles: Record<string, string>, slots: EquipmentSlots): number {
  let bonus = 0
  const hasArmor = !!slots.chest && slots.chest !== 'robe'
  // Defense fighting style: +1 AC when wearing armor
  if (Object.values(fightingStyles).includes('Defense') && hasArmor) bonus += 1
  // Feat: Defense fighting style via feat (Tavern Brawler etc.)
  if (feats.includes('Defense') && hasArmor) bonus += 1
  // Dual Wielder feat: +1 AC when wielding two one-handed weapons
  if (feats.includes('Dual Wielder') && slots.melee && slots.offhand && slots.offhand !== 'shield') bonus += 1
  return bonus
}

export function acBreakdownLines(
  slots: EquipmentSlots,
  scores: { dex: number; wis: number; con: number },
  className: string,
  fightingStyles?: Record<string, string>,
  feats?: string[],
  inventory?: InventoryItem[],
): BreakdownLine[] {
  const dexMod = Math.floor((scores.dex - 10) / 2)
  const lines: BreakdownLine[] = []
  const fmt = (n: number) => n >= 0 ? `+${n}` : `${n}`

  const customArmorItem = inventory?.find(i => i.id === slots.chest && i.customArmor)
  const armor = customArmorItem?.customArmor
    ? { name: customArmorItem.name, category: customArmorItem.customArmor.category, baseAC: customArmorItem.customArmor.baseAC, dexCap: customArmorItem.customArmor.category === 'heavy' ? 0 : customArmorItem.customArmor.category === 'medium' ? 2 : null } as ArmorOption
    : ARMORS.find(a => a.id === slots.chest)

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
  } else if (armor.category === 'heavy') {
    lines.push({ label: armor.name, value: `${armor.baseAC}`, note: 'no DEX bonus' })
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

  const fsBonus = acFeatBonus(feats ?? [], fightingStyles ?? {}, slots)
  if (fsBonus > 0) lines.push({ label: 'Defense (Fighting Style)', value: `+${fsBonus}` })

  if (inventory) {
    for (const [, itemId] of Object.entries(slots)) {
      if (!itemId) continue
      const inv = inventory.find(i => i.id === itemId && i.customSlotItem)
      if (inv?.customSlotItem?.acBonus) {
        lines.push({ label: inv.name, value: fmt(inv.customSlotItem.acBonus), note: 'item bonus' })
      }
    }
    if (customArmorItem?.customArmor?.extraAC) {
      lines.push({ label: `${customArmorItem.name} (Extra AC)`, value: fmt(customArmorItem.customArmor.extraAC) })
    }
  }

  return lines
}

export function calculateACFromSlots(
  slots: EquipmentSlots,
  scores: { dex: number; wis: number; con: number },
  className: string,
  fightingStyles?: Record<string, string>,
  feats?: string[],
  inventory?: InventoryItem[],
): number {
  const dexMod = Math.floor((scores.dex - 10) / 2)
  const customArmorItem = inventory?.find(i => i.id === slots.chest && i.customArmor)

  let base: number
  if (customArmorItem?.customArmor) {
    const ca = customArmorItem.customArmor
    if (ca.category === 'heavy') {
      base = ca.baseAC
    } else if (ca.category === 'medium') {
      base = ca.baseAC + Math.min(dexMod, 2)
    } else {
      base = ca.baseAC + dexMod
    }
    if (slots.offhand === 'shield') base += 2
  } else {
    base = calculateAC(slots.chest || 'robe', slots.offhand === 'shield', scores, className)
  }

  let slotBonus = 0
  if (inventory) {
    for (const [, itemId] of Object.entries(slots)) {
      if (!itemId) continue
      const inv = inventory.find(i => i.id === itemId && i.customSlotItem)
      if (inv?.customSlotItem?.acBonus) slotBonus += inv.customSlotItem.acBonus
    }
  }

  const extraAC = customArmorItem?.customArmor?.extraAC ?? 0
  return base + acFeatBonus(feats ?? [], fightingStyles ?? {}, slots) + slotBonus + extraAC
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
  } else if (armor.category === 'heavy') {
    ac = armor.baseAC
  } else {
    const cappedDex = armor.dexCap !== null ? Math.min(dexMod, armor.dexCap) : dexMod
    ac = armor.baseAC + cappedDex
  }

  if (hasShield) ac += 2
  return ac
}
