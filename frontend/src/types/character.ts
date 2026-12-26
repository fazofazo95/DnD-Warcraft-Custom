export interface AbilityScores {
  str: number
  dex: number
  con: number
  int: number
  wis: number
  cha: number
}

export interface ExtraDamageEntry {
  dice?: string
  flat?: number
  type: string
  scaling?: string  // ability key: 'str'|'dex'|'con'|'int'|'wis'|'cha'
}

export interface CustomWeaponDef {
  damageDice: string
  damageType: string
  category: 'simple_melee' | 'simple_ranged' | 'martial_melee' | 'martial_ranged'
  tags: string[]
  enchantBonus: number
  extraDamage: ExtraDamageEntry[]
}

export interface CustomArmorDef {
  baseAC: number
  category: 'clothing' | 'light' | 'medium' | 'heavy'
  extraAC: number
  saveBonuses: Record<string, number>
  skillBonuses: Record<string, number>
  statBonuses: Record<string, number>
}

export interface CustomSlotItemDef {
  acBonus: number
  armorType?: 'light' | 'medium' | 'heavy'
  saveBonuses: Record<string, number>
  skillBonuses: Record<string, number>
  atkBonus: number
  dmgBonus: number
  statBonuses: Record<string, number>
  setStats: Record<string, number>
  spellSlots: Record<string, number>
  spellAtkBonus: number
  spellDcBonus: number
}

export interface InventoryItem {
  id: string
  name: string
  itemType: 'weapon' | 'armor' | 'shield' | 'consumable' | 'misc'
  refId?: string
  slotKey?: 'melee' | 'offhand' | 'ranged' | 'chest' | 'head' | 'gauntlets' | 'boots' | 'neck' | 'ring1' | 'ring2'
  quantity: number
  description?: string
  customWeapon?: CustomWeaponDef
  customArmor?: CustomArmorDef
  customSlotItem?: CustomSlotItemDef
}

export interface CustomFeat {
  name: string
  description: string
}

export interface CustomSpell {
  id: string
  name: string
  level: number
  school: string
  castingTime: string
  range: string
  duration: string
  concentration: boolean
  description: string
}

export interface PrimalCompanion {
  beastType: 'land' | 'sea' | 'sky'
  name: string
  animalType: string
  currentHp: number
}

export interface CharacterFeatures {
  fightingStyles: Record<string, string>
  subclasses: Record<string, string>
  invocations: string[]
  weaponMasteries: string[]
  levelFeats: string[]
  featureChoices: Record<string, string>
  freeSpells: string[]
  dmFeats: string[]
  customFeats: CustomFeat[]
  preparedSpells: string[]
  needsPrepareSpells: boolean
  maneuvers: string[]
  superiorityDiceMax: number
  superiorityDiceRemaining: number
  primalCompanion?: PrimalCompanion
  customSpells?: CustomSpell[]
}

export interface Character {
  id: string
  name: string
  lastName: string
  species: string
  lineage: string
  class: string
  background: string
  level: number
  str: number
  dex: number
  con: number
  int: number
  wis: number
  cha: number
  hp: number
  proficiencyBonus: number
  skillProficiencies: string[]
  savingThrowProficiencies: string[]
  feat: string
  feat2: string
  equipment: string[]
  armorType: string
  weapon: string
  hasShield: boolean
  hasCape: boolean
  hasCowl: boolean
  ac: number
  equipmentSlots: Record<string, string>
  heightCm: number
  weightKg: number
  hairColor: string
  eyeColor: string
  skinColor: string
  age: number
  abilityBonusPlus2: string
  abilityBonusPlus1: string
  backgroundStory: string
  campaignId?: string
  classLevels: Record<string, number>
  spellsKnown: string[]
  characterFeatures: CharacterFeatures
  inventory: InventoryItem[]
  gold: number
  userId?: string
  createdAt?: string
  dmCanEdit?: boolean
  levelUpGranted: boolean
}

export interface CharacterDraft {
  name: string
  lastName: string
  species: string
  lineage: string
  heightCm: number
  weightKg: number
  hairColor: string
  eyeColor: string
  skinColor: string
  age: number
  class: string
  feat: string
  feat2: string
  backgroundSkills: string[]
  backgroundStory: string
  baseScores: AbilityScores
  abilityBonusPlus2: keyof AbilityScores | ''
  abilityBonusPlus1: keyof AbilityScores | ''
  chosenSkills: string[]
  armorType: string
  weapon: string
  hasShield: boolean
  hasCape: boolean
  hasCowl: boolean
  // Level 1 class feature choices
  fightingStyle: string
  weaponMasteries: string[]
  spellsKnown: string[]
  invocations: string[]
  featureChoices: Record<string, string>
  // Spells granted by feats (Magic Initiate etc.)
  featGrantedSpells: string[]
  featGrantedFreeSpells: string[]
  feat2GrantedSpells: string[]
  feat2GrantedFreeSpells: string[]
}

export const ABILITY_NAMES: (keyof AbilityScores)[] = ['str', 'dex', 'con', 'int', 'wis', 'cha']

export const ABILITY_LABELS: Record<keyof AbilityScores, string> = {
  str: 'Strength',
  dex: 'Dexterity',
  con: 'Constitution',
  int: 'Intelligence',
  wis: 'Wisdom',
  cha: 'Charisma',
}

// BG3-style point buy cost table (score → total points spent from base 8)
export const POINT_BUY_COST: Record<number, number> = {
  8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9,
}

export const POINT_BUY_TOTAL = 27

export function pointsSpent(scores: AbilityScores): number {
  return ABILITY_NAMES.reduce((sum, ab) => sum + (POINT_BUY_COST[scores[ab]] ?? 0), 0)
}

export function modifier(score: number): string {
  const mod = Math.floor((score - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

export function modNum(score: number): number {
  return Math.floor((score - 10) / 2)
}
