import type { AbilityScores } from '../types/character'

export interface SkillDef {
  name: string
  ability: keyof AbilityScores
  description: string
}

export const ALL_SKILLS: SkillDef[] = [
  {
    name: 'Acrobatics',
    ability: 'dex',
    description: 'Balance, tumble, and escape from holds. Used when you need precise body control — staying upright on ice, flipping over an enemy, or wriggling free of a grapple.',
  },
  {
    name: 'Animal Handling',
    ability: 'wis',
    description: 'Calm, control, or read the behavior of animals. Used to keep a spooked horse steady, guide a trained beast, or intuit what a creature is about to do.',
  },
  {
    name: 'Arcana',
    ability: 'int',
    description: 'Recall knowledge about spells, magic items, arcane symbols, the planes, and the creatures that inhabit them.',
  },
  {
    name: 'Athletics',
    ability: 'str',
    description: 'Climb, swim, jump, and perform feats of raw strength. Also called on to grapple an enemy, shove them, or resist being knocked prone.',
  },
  {
    name: 'Deception',
    ability: 'cha',
    description: 'Mislead others through outright lies, misdirection, misleading half-truths, or a convincing disguise. Used whenever you need someone to believe something false.',
  },
  {
    name: 'History',
    ability: 'int',
    description: 'Recall events, legends, wars, and figures from the past — ancient empires, famous battles, notable people, and significant artifacts.',
  },
  {
    name: 'Insight',
    ability: 'wis',
    description: 'Read a creature\'s true intentions, detect lies, and gauge emotional state from subtle body language, tone, and behavior. The counterpart to Deception.',
  },
  {
    name: 'Intimidation',
    ability: 'cha',
    description: 'Influence others through threats, menacing displays, or hostile coercion. Used to frighten enemies, extract information, or demand compliance.',
  },
  {
    name: 'Investigation',
    ability: 'int',
    description: 'Search for clues and deduce conclusions from evidence. Unlike Perception (noticing things), Investigation is about reasoning — finding the hidden door, connecting the clues, spotting the forgery.',
  },
  {
    name: 'Medicine',
    ability: 'wis',
    description: 'Stabilize a dying creature, diagnose a disease, or recall medical knowledge. Also used to identify poison or determine a cause of death.',
  },
  {
    name: 'Nature',
    ability: 'int',
    description: 'Recall knowledge about terrain, plants, weather, animals, and the natural world — including what creatures live where and how they behave.',
  },
  {
    name: 'Perception',
    ability: 'wis',
    description: 'Notice details in your environment — sounds, smells, movement, hidden creatures, or anything out of the ordinary. The most commonly called-on skill in the game.',
  },
  {
    name: 'Performance',
    ability: 'cha',
    description: 'Entertain an audience through music, dance, acting, storytelling, or another art form. Used when you want to impress or move a crowd.',
  },
  {
    name: 'Persuasion',
    ability: 'cha',
    description: 'Influence others through honest appeals, good faith arguments, or social grace. Used when you want to genuinely convince someone of something, rather than trick them.',
  },
  {
    name: 'Religion',
    ability: 'int',
    description: 'Recall knowledge about gods, holy rites, prayers, divine magic, the undead, and the celestial and fiendish planes.',
  },
  {
    name: 'Sleight of Hand',
    ability: 'dex',
    description: 'Pick pockets, plant objects on a person, palm small items, or perform other manual trickery without being noticed.',
  },
  {
    name: 'Stealth',
    ability: 'dex',
    description: 'Move silently and stay hidden from enemies. Called on whenever you try to conceal your presence, follow someone without being seen, or slip past a guard.',
  },
  {
    name: 'Survival',
    ability: 'wis',
    description: 'Track creatures through the wilderness, forage for food and water, navigate by the stars, predict weather, and endure harsh environments.',
  },
]

export const SAVING_THROW_INFO: Record<string, { label: string; description: string }> = {
  str: {
    label: 'Strength',
    description: 'Resist being moved against your will — forced movement, shoves, crushing effects, and anything that physically overpowers your body.',
  },
  dex: {
    label: 'Dexterity',
    description: 'Dodge area-of-effect harm — explosions, breath weapons, falling debris, and spells that can be sidestepped with quick reflexes.',
  },
  con: {
    label: 'Constitution',
    description: 'Endure physical hardship — maintain concentration on a spell, resist poison and disease, survive exhaustion, and power through intense environments.',
  },
  int: {
    label: 'Intelligence',
    description: 'Resist mind-altering magic — illusions that distort reality, spells that rewrite memories, and effects that undermine your ability to reason.',
  },
  wis: {
    label: 'Wisdom',
    description: 'Withstand mental influence — fear effects, charm spells, compulsions, and attacks that try to override your will or sanity.',
  },
  cha: {
    label: 'Charisma',
    description: 'Maintain your identity against soul-affecting magic — banishment, possession, and effects that try to separate you from your sense of self.',
  },
}
