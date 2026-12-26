// All data needed for the level-up system and class features

// ── Fighting Styles ──────────────────────────────────────────────────────────

export interface FightingStyleDef {
  name: string
  description: string
}

export const FIGHTING_STYLES: Record<string, FightingStyleDef[]> = {
  Fighter: [
    { name: 'Archery', description: '+2 to attack rolls with ranged weapons.' },
    { name: 'Defense', description: '+1 to AC while wearing armor.' },
    { name: 'Dueling', description: '+2 to damage rolls when wielding a melee weapon in one hand and no other weapons.' },
    { name: 'Great Weapon Fighting', description: 'Reroll 1s and 2s on damage dice for two-handed or versatile weapons.' },
    { name: 'Protection', description: 'Reaction: impose Disadvantage on an attack against a creature within 5 ft while you have a shield.' },
    { name: 'Two-Weapon Fighting', description: 'Add your ability modifier to off-hand weapon attacks.' },
    { name: 'Blind Fighting', description: 'Blindsight 10 ft.' },
    { name: 'Interception', description: 'Reaction: reduce damage to a creature within 5 ft by 1d10 + PB.' },
    { name: 'Superior Technique', description: 'Learn one Battle Master maneuver and get one Superiority Die (d6).' },
    { name: 'Thrown Weapon Fighting', description: 'Draw thrown weapons as part of the attack; +2 to damage with thrown weapons.' },
    { name: 'Unarmed Fighting', description: 'Unarmed strikes deal 1d6 (1d8 with free hand). Grappled target takes 1d4 at start of your turns.' },
  ],
  Paladin: [
    { name: 'Defense', description: '+1 to AC while wearing armor.' },
    { name: 'Dueling', description: '+2 to damage rolls when wielding a melee weapon in one hand and no other weapons.' },
    { name: 'Great Weapon Fighting', description: 'Reroll 1s and 2s on damage dice for two-handed or versatile weapons.' },
    { name: 'Protection', description: 'Reaction: impose Disadvantage on an attack against a creature within 5 ft while you have a shield.' },
    { name: 'Blessed Warrior', description: 'Learn two Cleric cantrips. CHA is your spellcasting ability for them.' },
  ],
  Ranger: [
    { name: 'Archery', description: '+2 to attack rolls with ranged weapons.' },
    { name: 'Defense', description: '+1 to AC while wearing armor.' },
    { name: 'Druidic Warrior', description: 'Learn two Druid cantrips. WIS is your spellcasting ability for them.' },
    { name: 'Dueling', description: '+2 to damage rolls when wielding a melee weapon in one hand and no other weapons.' },
    { name: 'Two-Weapon Fighting', description: 'Add your ability modifier to off-hand weapon attacks.' },
    { name: 'Blind Fighting', description: 'Blindsight 10 ft.' },
    { name: 'Thrown Weapon Fighting', description: 'Draw thrown weapons as part of the attack; +2 to damage with thrown weapons.' },
  ],
}

// Class level at which a class first gains a Fighting Style
export const FIGHTING_STYLE_LEVEL: Record<string, number> = {
  Fighter: 1,
  Paladin: 2,
  Ranger: 2,
}

// ── Weapon Masteries ─────────────────────────────────────────────────────────

export interface MasteryDef {
  id: string
  name: string
  mastery: string
  effect: string
}

export const MASTERY_WEAPONS: MasteryDef[] = [
  { id: 'longsword',       name: 'Longsword',      mastery: 'Vex',    effect: 'If you deal damage, the next attack against that creature before your next turn has Advantage.' },
  { id: 'rapier',          name: 'Rapier',         mastery: 'Vex',    effect: 'If you deal damage, the next attack against that creature before your next turn has Advantage.' },
  { id: 'shortsword',      name: 'Shortsword',     mastery: 'Nick',   effect: 'Your Two-Weapon Fighting bonus attack doesn\'t require a Bonus Action.' },
  { id: 'dagger',          name: 'Dagger',         mastery: 'Nick',   effect: 'Your Two-Weapon Fighting bonus attack doesn\'t require a Bonus Action.' },
  { id: 'greatsword',      name: 'Greatsword',     mastery: 'Graze',  effect: 'If you miss, you still deal damage equal to your ability modifier.' },
  { id: 'greataxe',        name: 'Greataxe',       mastery: 'Cleave', effect: 'If you deal damage, make an extra attack against a second creature within 5 ft.' },
  { id: 'handaxe',         name: 'Handaxe',        mastery: 'Vex',    effect: 'If you deal damage, the next attack against that creature before your next turn has Advantage.' },
  { id: 'warhammer',       name: 'Warhammer',      mastery: 'Push',   effect: 'If you deal damage, push the target 10 ft in a direction of your choice.' },
  { id: 'mace',            name: 'Mace',           mastery: 'Sap',    effect: 'If you deal damage, the target has Disadvantage on its next attack roll before your next turn.' },
  { id: 'quarterstaff',    name: 'Quarterstaff',   mastery: 'Topple', effect: 'If you deal damage, target must pass a STR save (DC 8+PB+STR) or fall Prone.' },
  { id: 'spear',           name: 'Spear',          mastery: 'Sap',    effect: 'If you deal damage, the target has Disadvantage on its next attack roll before your next turn.' },
  { id: 'flail',           name: 'Flail',          mastery: 'Sap',    effect: 'If you deal damage, the target has Disadvantage on its next attack roll before your next turn.' },
  { id: 'longbow',         name: 'Longbow',        mastery: 'Slow',   effect: 'If you deal damage, reduce the target\'s Speed by 10 ft until the start of your next turn.' },
  { id: 'shortbow',        name: 'Shortbow',       mastery: 'Vex',    effect: 'If you deal damage, the next attack against that creature before your next turn has Advantage.' },
  { id: 'hand_crossbow',   name: 'Hand Crossbow',  mastery: 'Vex',    effect: 'If you deal damage, the next attack against that creature before your next turn has Advantage.' },
  { id: 'heavy_crossbow',  name: 'Heavy Crossbow', mastery: 'Push',   effect: 'If you deal damage, push the target 10 ft in a direction of your choice.' },
  { id: 'pike',            name: 'Pike',           mastery: 'Push',   effect: 'If you deal damage, push the target 10 ft in a direction of your choice.' },
  { id: 'halberd',         name: 'Halberd',        mastery: 'Cleave', effect: 'If you deal damage, make an extra attack against a second creature within 5 ft.' },
]

// How many weapon masteries each class gets and when they gain more
export const WEAPON_MASTERY_STARTING: Record<string, number> = {
  Barbarian: 2, Fighter: 3, Paladin: 2, Ranger: 2, Rogue: 2,
}

// Extra mastery at which class level (map classLevel → +count)
export const WEAPON_MASTERY_GAINS: Record<string, Record<number, number>> = {
  Barbarian: { 4: 1 },
  Fighter:   { 4: 1, 10: 1 },
  Paladin:   { 10: 1 },
  Ranger:    { 10: 1 },
  Rogue:     { 10: 1 },
}

// ── ASI & Feats ───────────────────────────────────────────────────────────────

// Class levels at which that class grants ASI or Feat
export const ASI_LEVELS: Record<string, number[]> = {
  Artificer: [4, 8, 12, 16, 19],
  Barbarian: [4, 8, 12, 16, 19],
  Bard:      [4, 8, 12, 16, 19],
  Cleric:    [4, 8, 12, 16, 19],
  Druid:     [4, 8, 12, 16, 19],
  Fighter:   [4, 6, 8, 12, 14, 16, 19],
  Monk:      [4, 8, 12, 16, 19],
  Paladin:   [4, 8, 12, 16, 19],
  Ranger:    [4, 8, 12, 16, 19],
  Rogue:     [4, 8, 10, 12, 16, 19],
  Sorcerer:  [4, 8, 12, 16, 19],
  Warlock:   [4, 8, 12, 16, 19],
  Wizard:    [4, 8, 12, 16, 19],
}

// ── Subclasses ────────────────────────────────────────────────────────────────

// Subclass-specific features shown in character view, keyed by class → subclass → Paladin class level
// Features listed at "level 1/2" for a subclass chosen at level 3 are displayed under the subclass pick level
export const SUBCLASS_LEVEL_FEATURES: Record<string, Record<string, Record<number, LevelFeatureDef[]>>> = {
  Paladin: {
    'Oath of the Ebon Blade': {
      3: [
        {
          name: 'Death Coil',
          description: 'Replaces Lay on Hands. Your creature type becomes Undead. Pool of d8s = 1 + CHA modifier (min 1). Bonus Action: target within 60 ft makes CON save; expend up to CHA modifier dice (min 1). Failed save = Necrotic damage equal to roll; success = half. If target is Undead, may restore HP equal to roll instead. Pool recharges on Long Rest.',
        },
        {
          name: 'Runic Smite',
          description: 'Replaces Divine Smite. Rune Strike is always prepared and can be cast once per Long Rest without a spell slot.',
        },
        {
          name: 'Runeforging',
          description: 'On Long Rest, inscribe a rune on a melee weapon. Blood: gain THP = CHA mod + Paladin level, restored on each kill. Frost: ignore Resistance to Cold damage; +1d4 Cold on Light-property extra attack. Unholy: ignore Resistance to Necrotic; Heavy weapons deal bonus Necrotic = CHA mod on first hit each turn.',
          isChoice: true,
        },
        {
          name: 'Runic Power',
          description: 'After casting Rune Strike, expend Channel Divinity. Blood: regain HP = Necrotic dealt. Frost: 10-ft burst deals 2d6 Cold to target and nearby enemies. Unholy: curse target — subtracts 1d6 from its next saving throw.',
        },
      ],
      5: [
        {
          name: 'Faithful Steed (Death Knight)',
          description: 'Your summoned steed can be Undead, dealing Necrotic with Otherworldly Slam. It gains Ghostly Stride (1/Long Rest Bonus Action): move through creatures/objects; take 1d10 Force damage if inside an object at end of turn.',
        },
      ],
      7: [
        {
          name: 'Aura of Deathly Endurance',
          description: 'You and your allies have Resistance to Cold, Necrotic, and Psychic damage while in your Aura of Protection.',
        },
      ],
      11: [
        {
          name: 'Runic Strikes',
          description: 'Replaces Radiant Strikes. When you hit with a melee weapon or Unarmed Strike, deal an extra 1d8 Necrotic damage.',
        },
      ],
      14: [
        {
          name: 'Improved Death Coil',
          description: 'Replaces Restoring Touch. When you deal damage with Death Coil, the target takes extra Necrotic damage equal to your CHA modifier (min 1) regardless of save. If the target is Undead and you restore HP, it regains additional HP equal to your Paladin level.',
        },
      ],
      15: [
        {
          name: 'Runic Mastery',
          description: '1/Long Rest. Blood: Reaction — reduce damage to a nearby creature by Paladin level, losing that many HP yourself. Frost: replace one attack with a 30-ft Cone of 8d6 Cold (DEX save). Unholy: cast Summon Undead without Concentration (1 min); Undead gets THP = Paladin level + CHA mod, deals bonus Necrotic = half Paladin level on first hit each turn.',
        },
      ],
      20: [
        {
          name: 'Aspect of the Horsemen',
          description: 'Bonus Action, 10 min, 1/Long Rest (or expend a level 5 slot). Generate Runic Power: restore a Runic Mastery use by expending a level 4 slot. Runeforging: choose any rune effect for Runic Power/Mastery, not just your inscribed rune.',
        },
      ],
    },
  },
}

// Features that are replaced by subclass features and should be hidden when that subclass is active
export const SUBCLASS_REPLACED_FEATURES: Record<string, Record<string, string[]>> = {
  Paladin: {
    'Oath of the Ebon Blade': ['Divine Smite', 'Radiant Strikes', 'Restoring Touch'],
  },
}

// ── Feat Spell Grants ─────────────────────────────────────────────────────────

export interface FeatSpellGrant {
  listChoiceRequired: boolean
  listChoices?: string[]   // class names the player picks from (for Magic Initiate etc.)
  fixedList?: string       // if no choice needed, the class list to use
  cantrips: number
  levelOneSpells: number
  freeCast: boolean        // whether the level-1 spell(s) have a free cast per Long Rest
}

export const FEAT_SPELL_GRANTS: Record<string, FeatSpellGrant> = {
  'Magic Initiate': {
    listChoiceRequired: true,
    listChoices: ['Bard', 'Cleric', 'Druid', 'Sorcerer', 'Warlock', 'Wizard'],
    cantrips: 2,
    levelOneSpells: 1,
    freeCast: true,
  },
  'Artificer Initiate': {
    listChoiceRequired: false,
    fixedList: 'Artificer',
    cantrips: 2,
    levelOneSpells: 1,
    freeCast: true,
  },
  'Strixhaven Initiate': {
    listChoiceRequired: false,
    fixedList: 'Wizard',
    cantrips: 2,
    levelOneSpells: 1,
    freeCast: true,
  },
}

// Class level at which a character chooses their subclass
export const SUBCLASS_LEVEL: Record<string, number> = {
  Artificer: 3,
  Barbarian: 3, Bard: 3, Cleric: 3, Druid: 3, Fighter: 3,
  Monk: 3, Paladin: 3, Ranger: 3, Rogue: 3, Sorcerer: 3,
  Warlock: 3, Wizard: 3,
}

// ── Spellcasting ──────────────────────────────────────────────────────────────

export type SpellcastingType = 'full' | 'half' | 'artificer' | 'warlock' | 'none'

export const CLASS_SPELLCASTING: Record<string, SpellcastingType> = {
  Artificer: 'artificer',
  Barbarian: 'none', Fighter: 'none', Monk: 'none', Rogue: 'none',
  Bard: 'full', Cleric: 'full', Druid: 'full', Sorcerer: 'full', Wizard: 'full',
  Paladin: 'half', Ranger: 'half',
  Warlock: 'warlock',
}

export const CLASS_SPELLCASTING_ABILITY: Record<string, string> = {
  Artificer: 'INT',
  Bard: 'CHA', Cleric: 'WIS', Druid: 'WIS',
  Paladin: 'CHA', Ranger: 'WIS',
  Sorcerer: 'CHA', Warlock: 'CHA', Wizard: 'INT',
}

// Max spell level accessible given a class level, per spellcasting type
export function maxSpellLevel(classLevel: number, type: SpellcastingType): number {
  if (type === 'none') return 0
  if (type === 'full') {
    const table = [1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,9,9]
    return table[Math.min(classLevel, 20) - 1]
  }
  if (type === 'half') {
    if (classLevel < 2) return 0
    const table = [0,1,1,1,2,2,3,3,4,4,5,5,5,5,5,5,5,5,5,5]
    return table[Math.min(classLevel, 20) - 1]
  }
  if (type === 'artificer') {
    // Half-caster that starts at level 1 (not 2)
    const table = [1,1,1,1,2,2,3,3,4,4,5,5,5,5,5,5,5,5,5,5]
    return table[Math.min(classLevel, 20) - 1]
  }
  if (type === 'warlock') {
    const table = [1,1,2,2,3,3,4,4,5,5,5,5,5,5,5,5,5,5,5,5]
    return table[Math.min(classLevel, 20) - 1]
  }
  return 0
}

// Starting spells (cantrips + spells) for character creation
export const STARTING_SPELLS: Partial<Record<string, { cantrips: number; spells: number }>> = {
  Artificer: { cantrips: 2, spells: 2 },
  Bard:     { cantrips: 2, spells: 4 },
  Cleric:   { cantrips: 3, spells: 3 },
  Druid:    { cantrips: 2, spells: 2 },
  Sorcerer: { cantrips: 4, spells: 2 },
  Warlock:  { cantrips: 2, spells: 2 },
  Wizard:   { cantrips: 3, spells: 6 },
}

// Warlock: invocations known by class level
export const WARLOCK_INVOCATIONS_KNOWN: Record<number, number> = {
  1: 2, 2: 2, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5, 10: 5,
  11: 5, 12: 6, 13: 6, 14: 6, 15: 7, 16: 7, 17: 7, 18: 8, 19: 8, 20: 8,
}

// ── Hit dice ──────────────────────────────────────────────────────────────────

export const HIT_DICE: Record<string, number> = {
  Barbarian: 12,
  Fighter: 10, Paladin: 10, Ranger: 10,
  Artificer: 8, Bard: 8, Cleric: 8, Druid: 8, Monk: 8, Rogue: 8, Warlock: 8,
  Sorcerer: 6, Wizard: 6,
}

export function hitDieForClass(cls: string): number {
  return HIT_DICE[cls] ?? 8
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function proficiencyBonus(totalLevel: number): number {
  return Math.floor((totalLevel - 1) / 4) + 2
}

export function formatClassLevels(classLevels: Record<string, number>): string {
  const entries = Object.entries(classLevels).filter(([, v]) => v > 0)
  if (entries.length === 0) return ''
  return entries.map(([cls, lv]) => `${cls} ${lv}`).join(' / ')
}

// Does this class level require selecting a fighting style?
export function needsFightingStyle(cls: string, newClassLevel: number): boolean {
  return FIGHTING_STYLE_LEVEL[cls] === newClassLevel
}

// Does this class level require a subclass choice?
export function needsSubclass(cls: string, newClassLevel: number, existingSubclasses: Record<string, string>): boolean {
  return SUBCLASS_LEVEL[cls] === newClassLevel && !existingSubclasses[cls]
}

// Does this class level trigger an ASI/Feat?
export function needsASI(cls: string, newClassLevel: number): boolean {
  return (ASI_LEVELS[cls] ?? []).includes(newClassLevel)
}

// Does this class level add weapon mastery slots?
export function masteryGainAtLevel(cls: string, newClassLevel: number): number {
  return WEAPON_MASTERY_GAINS[cls]?.[newClassLevel] ?? 0
}

// Does this class + level have spellcasting?
export function isSpellcaster(cls: string): boolean {
  return CLASS_SPELLCASTING[cls] !== 'none' && CLASS_SPELLCASTING[cls] !== undefined
}

// ── Class Level Features ──────────────────────────────────────────────────────

export interface FeatureOption {
  name: string
  description: string
}

export interface LevelFeatureDef {
  name: string
  description: string
  isChoice?: boolean  // true = handled by a wizard step
  options?: FeatureOption[]  // present on features that offer a fixed list of options
}

export const CLASS_LEVEL_FEATURES: Record<string, Record<number, LevelFeatureDef[]>> = {
  Artificer: {
    1:  [{ name: 'Magical Tinkering', description: 'Touch a Tiny nonmagical object as an action to give it a magical effect: emit light (5 ft), emit a recorded sound, give off an odor or nonverbal message, or display a static visual.' },
         { name: 'Spellcasting', description: 'Cast Artificer spells using INT. Requires tinker\'s tools or other artisan\'s tools as a spellcasting focus.', isChoice: true }],
    2:  [{ name: 'Infuse Item', description: 'Infuse a nonmagical item with a magic infusion formula. You learn 4 Infusions and can have 2 active at once; active count scales with level.' },
         { name: 'The Right Tool for the Job', description: 'Spend 1 hour and 10 gp to magically craft a set of artisan\'s tools into any other set of artisan\'s tools.' }],
    3:  [{ name: 'Artificer Specialist', description: 'Choose your Artificer subclass (Alchemist, Artillerist, Battle Smith, or Armorer).', isChoice: true },
         { name: 'Flash of Genius', description: 'When a creature within 30 ft fails a check or save, use your reaction to add your INT mod to the roll (uses = INT mod, recharge on Long Rest).' }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Artificer Specialist Feature', description: 'You gain a feature from your Artificer Specialist subclass.' },
         { name: 'Extra Attack', description: 'Attack twice instead of once when you take the Attack action.' }],
    6:  [{ name: 'Tool Expertise', description: 'Your proficiency bonus is doubled for any ability check that uses your proficiency with a tool.' }],
    7:  [{ name: 'Flash of Genius (improved)', description: 'You can now also add your INT modifier to attack rolls when using Flash of Genius.' }],
    8:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    9:  [{ name: 'Artificer Specialist Feature', description: 'You gain a feature from your Artificer Specialist subclass.' }],
    10: [{ name: 'Magic Item Adept', description: 'Craft magic items in one-quarter the normal time and at half cost. Attune to 4 magic items (instead of 3).' }],
    11: [{ name: 'Spell-Storing Item', description: 'After a Long Rest, store a 1st- or 2nd-level Artificer spell in an item. Any creature can use the item to cast the spell (uses = 2 × INT mod, recharge daily).' }],
    12: [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    13: [{ name: 'Artificer Specialist Feature', description: 'You gain a feature from your Artificer Specialist subclass.' }],
    14: [{ name: 'Magic Item Savant', description: 'Attune to 5 magic items. Ignore class, race, spell, and level requirements on magic items.' }],
    15: [{ name: 'Artificer Specialist Feature', description: 'You gain a feature from your Artificer Specialist subclass.' }],
    16: [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    18: [{ name: 'Magic Item Master', description: 'Attune to 6 magic items.' }],
    19: [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    20: [{ name: 'Soul of Artifice', description: '+1 to all saving throws per attuned magic item (max +6). When you drop to 0 HP, end one of your infusions to drop to 1 HP instead (reaction).' }],
  },
  Barbarian: {
    1:  [{ name: 'Rage', description: 'Bonus action — enter a rage. Advantage on STR checks/saves, STR attack bonus, resistance to bludgeoning/piercing/slashing.' },
         { name: 'Unarmored Defense', description: 'AC = 10 + DEX mod + CON mod while not wearing armor.' },
         { name: 'Weapon Mastery', description: 'Master 2 weapons of your choice.', isChoice: true }],
    2:  [{ name: 'Reckless Attack', description: 'Attack with advantage on first attack each turn, but attacks against you also have advantage until your next turn.' },
         { name: 'Danger Sense', description: 'Advantage on DEX saving throws against effects you can see, unless incapacitated.' }],
    3:  [{ name: 'Primal Path', description: 'Choose your Barbarian subclass.', isChoice: true },
         { name: 'Primal Knowledge', description: 'Gain proficiency in one skill from the Barbarian list.', isChoice: true, options: [
           { name: 'Athletics', description: 'Proficiency in Athletics checks.' },
           { name: 'Intimidation', description: 'Proficiency in Intimidation checks.' },
           { name: 'Nature', description: 'Proficiency in Nature checks.' },
           { name: 'Perception', description: 'Proficiency in Perception checks.' },
           { name: 'Stealth', description: 'Proficiency in Stealth checks.' },
           { name: 'Survival', description: 'Proficiency in Survival checks.' },
         ] }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Extra Attack', description: 'Attack twice instead of once when you take the Attack action.' },
         { name: 'Fast Movement', description: 'Speed increases by 10 ft while not wearing heavy armor.' }],
    6:  [{ name: 'Primal Path Feature', description: 'You gain a feature from your Primal Path subclass.' }],
    7:  [{ name: 'Feral Instinct', description: 'Advantage on Initiative. If surprised, you can still act normally if you enter Rage before anything else.' }],
    8:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
  },
  Bard: {
    1:  [{ name: 'Bardic Inspiration', description: 'Bonus action — give a creature a d6 Bardic Inspiration die to add to one check, save, or attack.' },
         { name: 'Spellcasting', description: 'You can cast Bard spells using CHA.', isChoice: true }],
    2:  [{ name: 'Expertise', description: 'Choose 2 skill proficiencies — your bonus doubles for those skills.' },
         { name: 'Jack of All Trades', description: 'Add half your proficiency bonus (rounded down) to ability checks you aren\'t proficient in.' }],
    3:  [{ name: 'Bard College', description: 'Choose your Bard College subclass.', isChoice: true },
         { name: 'Bardic Inspiration upgrade', description: 'Bardic Inspiration die increases to d8.' }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Font of Inspiration', description: 'Regain Bardic Inspiration uses on a Short or Long Rest.' },
         { name: 'Bardic Inspiration d8', description: 'Bardic Inspiration die is now d8.' }],
    6:  [{ name: 'Bard College Feature', description: 'You gain a feature from your Bard College subclass.' },
         { name: 'Countercharm', description: 'Action — give yourself and nearby allies advantage on saves against being Frightened or Charmed.' }],
  },
  Cleric: {
    1:  [{ name: 'Divine Order', description: 'Choose Protector (martial weapons + Heavy armor) or Thaumaturge (one extra cantrip + spell).', isChoice: true, options: [
           { name: 'Protector', description: 'You gain proficiency with Martial weapons and Heavy Armor.' },
           { name: 'Thaumaturge', description: 'You learn one additional Cleric cantrip and gain one additional prepared spell.' },
         ] },
         { name: 'Spellcasting', description: 'Cast Cleric spells using WIS.', isChoice: true }],
    2:  [{ name: 'Channel Divinity', description: 'Use Channel Divinity once per Short Rest. Grants Divine Spark or Turn Undead.' },
         { name: 'Divine Spark', description: 'Use Channel Divinity to restore HP or deal Radiant/Necrotic damage equal to Xd8 (X = PB) + WIS.' }],
    3:  [{ name: 'Cleric Subclass', description: 'Choose your Divine Domain subclass.', isChoice: true }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Sear Undead', description: 'When you Turn Undead, it deals Radiant damage to undead equal to WIS mod × PB.' }],
    6:  [{ name: 'Subclass Feature', description: 'You gain a feature from your Divine Domain subclass.' },
         { name: 'Channel Divinity (2/rest)', description: 'You can now use Channel Divinity twice per Short Rest.' }],
  },
  Druid: {
    1:  [{ name: 'Primal Order', description: 'Choose Magician (extra cantrip) or Warden (medium armor + shields + martial weapons).', isChoice: true, options: [
           { name: 'Magician', description: 'You learn one extra Druid cantrip and can cast a prepared spell as a Ritual.' },
           { name: 'Warden', description: 'You gain proficiency with Medium Armor, Shields, and Martial weapons.' },
         ] },
         { name: 'Spellcasting', description: 'Cast Druid spells using WIS.', isChoice: true },
         { name: 'Wild Shape', description: 'Transform into a beast. CR limit and uses scale with level.' }],
    2:  [{ name: 'Wild Shape: Beast of the Land/Sea/Sky', description: 'Wild Shape is enhanced; you can use it as a Bonus Action and gain expanded beast options.' },
         { name: 'Wild Companion', description: 'Expend a use of Wild Shape to cast Find Familiar (no material components).' }],
    3:  [{ name: 'Druid Circle', description: 'Choose your Druid Circle subclass.', isChoice: true }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true },
         { name: 'Wild Shape Improvement', description: 'Wild Shape CR limit increases.' }],
    5:  [{ name: 'Wild Resurgence', description: 'Once per Long Rest, regain an expended use of Wild Shape as a Bonus Action.' }],
  },
  Fighter: {
    1:  [{ name: 'Fighting Style', description: 'Choose a Fighting Style.', isChoice: true },
         { name: 'Second Wind', description: 'Bonus action — regain 1d10 + Fighter level HP. Recharges on Short or Long Rest.' },
         { name: 'Weapon Mastery', description: 'Master 3 weapons of your choice.', isChoice: true }],
    2:  [{ name: 'Action Surge', description: 'Once per Short Rest, take an additional action on your turn.' },
         { name: 'Tactical Mind', description: 'When you fail an ability check, expend a Superiority Die to potentially succeed.' }],
    3:  [{ name: 'Martial Archetype', description: 'Choose your Fighter subclass.', isChoice: true }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true },
         { name: 'Weapon Mastery (4th)', description: 'You can now master one additional weapon.', isChoice: true }],
    5:  [{ name: 'Extra Attack', description: 'Attack twice instead of once when you take the Attack action.' }],
    6:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
  },
  Monk: {
    1:  [{ name: 'Martial Arts', description: 'Unarmed strikes and monk weapons deal 1d6; use DEX instead of STR; bonus unarmed strike after Attack action.' },
         { name: 'Unarmored Defense', description: 'AC = 10 + DEX mod + WIS mod while not wearing armor or shield.' },
         { name: 'Weapon Mastery', description: 'Master 2 weapons from the monk weapons list.', isChoice: true }],
    2:  [{ name: 'Monk\'s Discipline / Ki', description: 'Ki pool equal to Monk level. Use Ki for Flurry of Blows, Patient Defense, Step of the Wind.' },
         { name: 'Unarmored Movement', description: 'Speed increases by 10 ft while not wearing armor or shield.' },
         { name: 'Uncanny Metabolism', description: 'On Initiative, regain Ki equal to PB and HP equal to Martial Arts die × PB (once per Long Rest).' }],
    3:  [{ name: 'Monk Subclass', description: 'Choose your Monk subclass.', isChoice: true },
         { name: 'Deflect Attacks', description: 'Reaction — reduce damage from an attack by 1d10 + DEX mod + Monk level. Redirect at 0.' }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true },
         { name: 'Slow Fall', description: 'Reaction — reduce falling damage by Monk level × 5.' }],
    5:  [{ name: 'Stunning Strike', description: 'Spend 1 Ki after hitting — target must make a CON save or be Stunned until your next turn.' },
         { name: 'Extra Attack', description: 'Attack twice instead of once when you take the Attack action.' }],
  },
  Paladin: {
    1:  [{ name: 'Lay on Hands', description: 'Pool of healing equal to Paladin level × 5. Heal or cure disease/poison as an action.' },
         { name: 'Divine Sense', description: 'Detect celestials, fiends, and undead within 60 ft. Uses = 1 + CHA mod per Long Rest.' },
         { name: 'Weapon Mastery', description: 'Master 2 weapons of your choice.', isChoice: true }],
    2:  [{ name: 'Fighting Style', description: 'Choose a Fighting Style.', isChoice: true },
         { name: 'Spellcasting', description: 'Cast Paladin spells using CHA.', isChoice: true },
         { name: 'Divine Smite', description: 'When you hit with a weapon, expend a spell slot to deal 2d8 Radiant (+1d8 per slot level above 1st, max 5d8).' }],
    3:  [{ name: 'Paladin Subclass', description: 'Choose your Sacred Oath subclass.', isChoice: true },
         { name: 'Channel Divinity', description: 'Use Channel Divinity abilities from your Sacred Oath.' }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Extra Attack', description: 'Attack twice instead of once when you take the Attack action.' },
         { name: 'Faithful Steed', description: 'Summon or dismiss a celestial mount as a Bonus Action (once per Long Rest or spell slot).' }],
  },
  Ranger: {
    1:  [{ name: 'Expertise', description: 'Choose 2 skill proficiencies — your bonus doubles for those skills.' },
         { name: 'Favored Enemy', description: 'Always have Hunter\'s Mark prepared; it doesn\'t count against spells prepared. Advantage on INT checks about marked creature type.' },
         { name: 'Weapon Mastery', description: 'Master 2 weapons of your choice.', isChoice: true }],
    2:  [{ name: 'Fighting Style', description: 'Choose a Fighting Style.', isChoice: true },
         { name: 'Spellcasting', description: 'Cast Ranger spells using WIS.', isChoice: true },
         { name: 'Deft Explorer', description: 'Expertise in one skill; ignore difficult terrain; can\'t be lost in natural environments.' }],
    3:  [{ name: 'Ranger Subclass', description: 'Choose your Ranger Conclave subclass.', isChoice: true }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Extra Attack', description: 'Attack twice instead of once when you take the Attack action.' }],
  },
  Rogue: {
    1:  [{ name: 'Expertise', description: 'Choose 2 skill proficiencies (or Thieves\' Tools) — your bonus doubles for those skills.' },
         { name: 'Sneak Attack', description: '1d6 extra damage when you have advantage or an ally is adjacent to the target.' },
         { name: 'Thieves\' Cant', description: 'You know the secret language of rogues and thieves.' },
         { name: 'Weapon Mastery', description: 'Master 2 weapons of your choice.', isChoice: true }],
    2:  [{ name: 'Cunning Action', description: 'Bonus action — Dash, Disengage, or Hide.' }],
    3:  [{ name: 'Roguish Archetype', description: 'Choose your Roguish Archetype subclass.', isChoice: true },
         { name: 'Steady Aim', description: 'Bonus action — gain advantage on your next attack this turn (you can\'t move before attacking).' }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Uncanny Dodge', description: 'Reaction — halve damage from one attack that hits you.' },
         { name: 'Sneak Attack (3d6)', description: 'Sneak Attack increases to 3d6.' }],
  },
  Sorcerer: {
    1:  [{ name: 'Innate Sorcery', description: 'Bonus action — enter Innate Sorcery for 1 min (twice/long rest): +1 to spell DC & attack rolls, can use Sorcery Points for Metamagic.' },
         { name: 'Spellcasting', description: 'Cast Sorcerer spells using CHA.', isChoice: true },
         { name: 'Sorcerer Origin', description: 'Note: Sorcerer subclass is chosen at level 3.' }],
    2:  [{ name: 'Font of Magic', description: 'Gain Sorcery Points equal to Sorcerer level. Convert between Sorcery Points and spell slots.' },
         { name: 'Metamagic (2)', description: 'Choose 2 Metamagic options. Use Sorcery Points to modify spells.' }],
    3:  [{ name: 'Sorcerer Subclass', description: 'Choose your Sorcerous Origin subclass.', isChoice: true },
         { name: 'Metamagic (3rd)', description: 'Learn one additional Metamagic option.' }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Sorcerous Restoration', description: 'Regain 4 Sorcery Points on a Short Rest.' }],
  },
  Warlock: {
    1:  [{ name: 'Eldritch Invocations', description: 'Choose 2 Eldritch Invocations.', isChoice: true },
         { name: 'Pact Magic', description: 'Cast Warlock spells using CHA. Spell slots recharge on Short Rest.' },
         { name: 'Spellcasting', description: 'Choose starting spells.', isChoice: true }],
    2:  [{ name: 'Magical Cunning', description: 'Once per Long Rest, regain half your expended Pact Magic spell slots as a Bonus Action.' }],
    3:  [{ name: 'Warlock Subclass', description: 'Choose your Otherworldly Patron subclass.', isChoice: true },
         { name: 'Pact Boon', description: 'Gain a magical pact boon from your patron.', isChoice: true, options: [
           { name: 'Pact of the Blade', description: 'Create a pact weapon bonded to you. You can use CHA for attacks with it.' },
           { name: 'Pact of the Tome', description: 'Gain a Book of Shadows with 3 cantrips of your choice from any class list.' },
           { name: 'Pact of the Talisman', description: 'Your patron gives you a talisman — the wearer adds 1d4 to any failed ability check.' },
         ] }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Contact Patron', description: 'Cast Contact Other Plane once per Long Rest to contact your patron.' }],
  },
  Wizard: {
    1:  [{ name: 'Arcane Recovery', description: 'Short Rest — recover spell slots totaling up to half Wizard level (rounded up).' },
         { name: 'Spellcasting', description: 'Cast Wizard spells using INT.', isChoice: true },
         { name: 'Spellbook', description: 'Your spellbook holds 6 1st-level spells. You add spells each level.' }],
    2:  [{ name: 'Scholar', description: 'Expertise in Arcana or History, and proficiency in the other if not already.' },
         { name: 'Spellbook (level up)', description: 'Add 2 new Wizard spells of any level you can cast to your spellbook.', isChoice: true }],
    3:  [{ name: 'Wizard Subclass', description: 'Choose your Arcane Tradition subclass.', isChoice: true },
         { name: 'Spellbook (level up)', description: 'Add 2 new Wizard spells to your spellbook.', isChoice: true }],
    4:  [{ name: 'Ability Score Improvement', description: '+2 to one ability score, or +1 to two, or choose a feat.', isChoice: true }],
    5:  [{ name: 'Memorize Spell', description: 'Replace one prepared spell with another from your spellbook when you finish a Long Rest.' }],
  },
}

// ── Spell Slot Tables ─────────────────────────────────────────────────────────

// Full caster spell slots by class level (index = level - 1, values = slots per spell level 1-9)
export const SPELL_SLOTS_FULL: number[][] = [
  [2,0,0,0,0,0,0,0,0],  // 1
  [3,0,0,0,0,0,0,0,0],  // 2
  [4,2,0,0,0,0,0,0,0],  // 3
  [4,3,0,0,0,0,0,0,0],  // 4
  [4,3,2,0,0,0,0,0,0],  // 5
  [4,3,3,0,0,0,0,0,0],  // 6
  [4,3,3,1,0,0,0,0,0],  // 7
  [4,3,3,2,0,0,0,0,0],  // 8
  [4,3,3,3,1,0,0,0,0],  // 9
  [4,3,3,3,2,0,0,0,0],  // 10
  [4,3,3,3,2,1,0,0,0],  // 11
  [4,3,3,3,2,1,0,0,0],  // 12
  [4,3,3,3,2,1,1,0,0],  // 13
  [4,3,3,3,2,1,1,0,0],  // 14
  [4,3,3,3,2,1,1,1,0],  // 15
  [4,3,3,3,2,1,1,1,0],  // 16
  [4,3,3,3,2,1,1,1,1],  // 17
  [4,3,3,3,3,1,1,1,1],  // 18
  [4,3,3,3,3,2,1,1,1],  // 19
  [4,3,3,3,3,2,2,1,1],  // 20
]

// Half caster spell slots by class level (Paladin, Ranger — start at level 2)
export const SPELL_SLOTS_HALF: number[][] = [
  [0,0,0,0,0],  // 1
  [2,0,0,0,0],  // 2
  [3,0,0,0,0],  // 3
  [3,0,0,0,0],  // 4
  [4,2,0,0,0],  // 5
  [4,2,0,0,0],  // 6
  [4,3,0,0,0],  // 7
  [4,3,0,0,0],  // 8
  [4,3,2,0,0],  // 9
  [4,3,2,0,0],  // 10
  [4,3,3,0,0],  // 11
  [4,3,3,0,0],  // 12
  [4,3,3,1,0],  // 13
  [4,3,3,1,0],  // 14
  [4,3,3,2,0],  // 15
  [4,3,3,2,0],  // 16
  [4,3,3,3,1],  // 17
  [4,3,3,3,1],  // 18
  [4,3,3,3,2],  // 19
  [4,3,3,3,2],  // 20
]

// Artificer spell slots by class level (half-caster shifted 1 level earlier — starts at level 1)
export const SPELL_SLOTS_ARTIFICER: number[][] = [
  [2,0,0,0,0],  // 1
  [2,0,0,0,0],  // 2
  [3,0,0,0,0],  // 3
  [3,0,0,0,0],  // 4
  [4,2,0,0,0],  // 5
  [4,2,0,0,0],  // 6
  [4,3,0,0,0],  // 7
  [4,3,0,0,0],  // 8
  [4,3,2,0,0],  // 9
  [4,3,2,0,0],  // 10
  [4,3,3,0,0],  // 11
  [4,3,3,0,0],  // 12
  [4,3,3,1,0],  // 13
  [4,3,3,1,0],  // 14
  [4,3,3,2,0],  // 15
  [4,3,3,2,0],  // 16
  [4,3,3,3,1],  // 17
  [4,3,3,3,1],  // 18
  [4,3,3,3,2],  // 19
  [4,3,3,3,2],  // 20
]

// Warlock pact magic by class level (Short Rest recharge)
export const WARLOCK_PACT_SLOTS: { slots: number; spellLevel: number }[] = [
  { slots: 1, spellLevel: 1 },  // 1
  { slots: 2, spellLevel: 1 },  // 2
  { slots: 2, spellLevel: 2 },  // 3
  { slots: 2, spellLevel: 2 },  // 4
  { slots: 2, spellLevel: 3 },  // 5
  { slots: 2, spellLevel: 3 },  // 6
  { slots: 2, spellLevel: 4 },  // 7
  { slots: 2, spellLevel: 4 },  // 8
  { slots: 2, spellLevel: 5 },  // 9
  { slots: 2, spellLevel: 5 },  // 10
  { slots: 3, spellLevel: 5 },  // 11
  { slots: 3, spellLevel: 5 },  // 12
  { slots: 3, spellLevel: 5 },  // 13
  { slots: 3, spellLevel: 5 },  // 14
  { slots: 3, spellLevel: 5 },  // 15
  { slots: 3, spellLevel: 5 },  // 16
  { slots: 4, spellLevel: 5 },  // 17
  { slots: 4, spellLevel: 5 },  // 18
  { slots: 4, spellLevel: 5 },  // 19
  { slots: 4, spellLevel: 5 },  // 20
]

export interface SpellSlotInfo {
  combined: number[]       // 9 entries: slots per spell level (index 0 = 1st level slots)
  warlockSlotLevel: number // 0 if no warlock levels
  warlockSlotCount: number // 0 if no warlock levels
}

export function getSpellSlotInfo(classLevels: Record<string, number>): SpellSlotInfo {
  const classes = Object.entries(classLevels)
  let warlockLevel = 0
  let effectiveCasterLevel = 0
  let fullCasterCount = 0
  let halfCasterLevel = 0
  let artificerLevel = 0

  for (const [cls, lv] of classes) {
    const castType = CLASS_SPELLCASTING[cls]
    if (castType === 'full') {
      effectiveCasterLevel += lv
      fullCasterCount++
    } else if (castType === 'half') {
      effectiveCasterLevel += Math.floor(lv / 2)
      halfCasterLevel = lv
    } else if (castType === 'artificer') {
      effectiveCasterLevel += Math.ceil(lv / 2)
      artificerLevel = lv
    } else if (castType === 'warlock') {
      warlockLevel = lv
    }
  }

  let combined: number[] = [0,0,0,0,0,0,0,0,0]
  if (effectiveCasterLevel > 0) {
    const isOnlyArtificer = artificerLevel > 0 && halfCasterLevel === 0 && fullCasterCount === 0
    const isOnlyHalfCaster = halfCasterLevel > 0 && fullCasterCount === 0 && artificerLevel === 0
    if (isOnlyArtificer) {
      const row = SPELL_SLOTS_ARTIFICER[Math.min(artificerLevel, 20) - 1]
      combined = [...row, ...new Array(9 - row.length).fill(0)]
    } else if (isOnlyHalfCaster) {
      const row = SPELL_SLOTS_HALF[Math.min(halfCasterLevel, 20) - 1]
      combined = [...row, ...new Array(9 - row.length).fill(0)]
    } else {
      combined = SPELL_SLOTS_FULL[Math.min(effectiveCasterLevel, 20) - 1]
    }
  }

  const warlockInfo = warlockLevel > 0 ? WARLOCK_PACT_SLOTS[Math.min(warlockLevel, 20) - 1] : null
  return {
    combined,
    warlockSlotLevel: warlockInfo?.spellLevel ?? 0,
    warlockSlotCount: warlockInfo?.slots ?? 0,
  }
}

// ── Spell Limits ─────────────────────────────────────────────────────────────

// Cantrips known by class and class level (index = level - 1)
export const CANTRIPS_KNOWN: Record<string, number[]> = {
  Artificer:[2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
  Bard:     [2,2,2,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4],
  Cleric:   [3,3,3,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5],
  Druid:    [2,2,2,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4],
  Sorcerer: [4,4,4,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6],
  Warlock:  [2,2,2,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4],
  Wizard:   [3,3,3,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5],
}

// Fixed spells known for "known" spellcasters (Bard, Ranger, Sorcerer, Warlock)
export const SPELLS_KNOWN_TABLE: Partial<Record<string, number[]>> = {
  Bard:     [4,5,6,7,8,9,10,11,12,13,14,15,15,16,16,16,17,17,18,22],
  Ranger:   [2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,10,11,11],
  Sorcerer: [2,3,4,5,6,7,8,9,10,11,12,12,13,13,14,14,15,15,15,15],
  Warlock:  [2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],
}

// 'known' = fixed known list | 'prepared' = ability mod + level | 'wizard' = spellbook
export type SpellcastingStyle = 'known' | 'prepared' | 'wizard' | 'none'

export const CLASS_SPELLCASTING_STYLE: Record<string, SpellcastingStyle> = {
  Artificer: 'prepared',
  Bard: 'known', Ranger: 'known', Sorcerer: 'known', Warlock: 'known',
  Cleric: 'prepared', Druid: 'prepared', Paladin: 'prepared',
  Wizard: 'wizard',
  Barbarian: 'none', Fighter: 'none', Monk: 'none', Rogue: 'none',
}

export function getSpellLimit(
  cls: string,
  classLevel: number,
  abilityMod: number,
  featureChoices?: Record<string, string>,
): { cantrips: number; spells: number } {
  let cantrips = CANTRIPS_KNOWN[cls]?.[Math.min(classLevel, 20) - 1] ?? 0
  const style = CLASS_SPELLCASTING_STYLE[cls]
  let spells = 0
  if (style === 'known') {
    spells = SPELLS_KNOWN_TABLE[cls]?.[Math.min(classLevel, 20) - 1] ?? 0
  } else if (style === 'prepared') {
    if (cls === 'Artificer') {
      spells = Math.max(1, abilityMod + Math.ceil(classLevel / 2))
    } else if (cls === 'Paladin') {
      spells = Math.max(1, abilityMod + Math.floor(classLevel / 2))
    } else {
      spells = Math.max(1, abilityMod + classLevel)
    }
  } else if (style === 'wizard') {
    spells = 6 + 2 * (classLevel - 1)
  }
  if (featureChoices?.['Cleric:Divine Order'] === 'Thaumaturge') {
    cantrips += 1
    spells += 1
  }
  if (featureChoices?.['Druid:Primal Order'] === 'Magician') {
    cantrips += 1
  }
  return { cantrips, spells }
}

// ── Feat Skill Proficiencies ──────────────────────────────────────────────────

export interface FeatSkillGrant {
  fixed: string[]       // skills always granted (no choice needed)
  choiceCount: number   // how many free-pick additional skill slots
  choiceFrom?: string[] // if set, picks must come from this list; else any skill
}

const ALL_SKILL_NAMES = [
  'Acrobatics', 'Animal Handling', 'Arcana', 'Athletics', 'Deception',
  'History', 'Insight', 'Intimidation', 'Investigation', 'Medicine',
  'Nature', 'Perception', 'Performance', 'Persuasion', 'Religion',
  'Sleight of Hand', 'Stealth', 'Survival',
]

export const FEAT_SKILLS: Record<string, FeatSkillGrant> = {
  // Origin feats
  'Skilled':                    { fixed: [],                                    choiceCount: 3 },
  'Skill Expert':               { fixed: [],                                    choiceCount: 1 },
  'Harper Agent':               { fixed: ['Insight'],                           choiceCount: 1, choiceFrom: ['Arcana', 'History', 'Stealth'] },
  'Lords Alliance Agent':       { fixed: ['History', 'Persuasion'],             choiceCount: 0 },
  'Emerald Enclave Fledgling':  { fixed: ['Nature', 'Survival'],                choiceCount: 0 },
  'Zhentarim Ruffian':          { fixed: ['Intimidation'],                      choiceCount: 1, choiceFrom: ['Athletics', 'Stealth'] },
  'Purple Dragon Rook':         { fixed: ['Athletics', 'Persuasion'],           choiceCount: 0 },
  'Cult of the Dragon Initiate':{ fixed: ['Arcana', 'Deception'],               choiceCount: 0 },
  'Tyro of the Gauntlet':       { fixed: ['Religion', 'Medicine'],              choiceCount: 0 },
  'Vampire Hunter':             { fixed: ['Religion'],                          choiceCount: 0 },
  // Species feats
  'Squat Nimbleness':           { fixed: [],                                    choiceCount: 1, choiceFrom: ['Acrobatics', 'Athletics'] },
  // General feats
  'Outlands Envoy':             { fixed: ['Arcana', 'History'],                 choiceCount: 0 },
  // Dragonmark feats
  'Mark of Detection':          { fixed: ['Perception', 'Insight'],             choiceCount: 0 },
  // Epic Boons
  'Boon of Skill':              { fixed: ALL_SKILL_NAMES,                       choiceCount: 0 },
}

export function getFeatSkillGrant(feats: string[]): { fixed: string[]; choiceCount: number } {
  const fixed: string[] = []
  let choiceCount = 0
  for (const feat of feats) {
    const grant = FEAT_SKILLS[feat]
    if (!grant) continue
    for (const s of grant.fixed) {
      if (!fixed.includes(s)) fixed.push(s)
    }
    choiceCount += grant.choiceCount
  }
  return { fixed, choiceCount }
}

// Max spell level a character can access across all their class levels
export function maxSpellLevelForCharacter(classLevels: Record<string, number>): number {
  let max = 0
  for (const [cls, lv] of Object.entries(classLevels)) {
    const type = CLASS_SPELLCASTING[cls]
    if (type && type !== 'none') {
      max = Math.max(max, maxSpellLevel(lv, type))
    }
  }
  return max
}
