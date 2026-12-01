// 2024 PHB (D&D 5.5e) Backgrounds
import type { AbilityScores } from '../types/character'

export interface BackgroundData {
  name: string
  abilityIncreases: Partial<Record<keyof AbilityScores, number>>
  skillProficiencies: string[]
  toolProficiency: string
  feat: string
  equipment: string[]
  description: string
}

export const BACKGROUNDS: BackgroundData[] = [
  {
    name: 'Acolyte',
    abilityIncreases: { wis: 2, int: 1 },
    skillProficiencies: ['Insight', 'Religion'],
    toolProficiency: "Calligrapher's Supplies",
    feat: 'Magic Initiate (Cleric)',
    equipment: ['Holy symbol', 'Prayer book', '5 sticks of incense', 'Vestments', 'Common clothes', '10 gp'],
    description: 'You have spent your life in service to a temple, learning its rituals and holy texts.',
  },
  {
    name: 'Artisan',
    abilityIncreases: { int: 2, wis: 1 },
    skillProficiencies: ['Investigation', 'Persuasion'],
    toolProficiency: "Artisan's Tools (one type)",
    feat: 'Crafter',
    equipment: ["Artisan's tools (one type)", 'Letter of introduction from your guild', 'Traveler\'s clothes', '15 gp'],
    description: 'You were trained as a skilled craftsperson and are a member of an artisan\'s guild.',
  },
  {
    name: 'Charlatan',
    abilityIncreases: { cha: 2, dex: 1 },
    skillProficiencies: ['Deception', 'Sleight of Hand'],
    toolProficiency: 'Forgery Kit',
    feat: 'Skilled',
    equipment: ['Fine clothes', 'Disguise kit', 'Tools of the con (10 stoppered bottles, set of weighted dice, or deck of marked cards)', '15 gp'],
    description: 'You have always had a talent for making people believe what you want them to.',
  },
  {
    name: 'Criminal',
    abilityIncreases: { dex: 2, int: 1 },
    skillProficiencies: ['Deception', 'Stealth'],
    toolProficiency: "Thieves' Tools",
    feat: 'Alert',
    equipment: ["Crowbar", "Dark common clothes with hood", "15 gp"],
    description: 'You are an experienced criminal with a history of breaking the law.',
  },
  {
    name: 'Entertainer',
    abilityIncreases: { cha: 2, dex: 1 },
    skillProficiencies: ['Acrobatics', 'Performance'],
    toolProficiency: 'Musical Instrument (one type)',
    feat: 'Musician',
    equipment: ['Musical instrument (one type)', "Entertainer's costume", '15 gp'],
    description: 'You thrive in front of an audience and have honed your talents as an entertainer.',
  },
  {
    name: 'Farmer',
    abilityIncreases: { con: 2, wis: 1 },
    skillProficiencies: ['Animal Handling', 'Nature'],
    toolProficiency: "Carpenter's Tools",
    feat: 'Tough',
    equipment: ['Sickle', "Carpenter's tools", 'Healer\'s kit', 'Iron pot', 'Common clothes', '30 gp'],
    description: 'You grew up working the land, familiar with the cycles of nature and hard physical labor.',
  },
  {
    name: 'Guard',
    abilityIncreases: { str: 2, int: 1 },
    skillProficiencies: ['Athletics', 'Perception'],
    toolProficiency: 'Gaming Set (one type)',
    feat: 'Alert',
    equipment: ['Spear', 'Light crossbow', '20 bolts', 'Gaming set (one type)', 'Common clothes', '10 gp'],
    description: 'Your were employed to protect a person, place, or thing, standing vigilant against threats.',
  },
  {
    name: 'Guide',
    abilityIncreases: { wis: 2, dex: 1 },
    skillProficiencies: ['Stealth', 'Survival'],
    toolProficiency: "Cartographer's Tools",
    feat: 'Magic Initiate (Druid)',
    equipment: ["Cartographer's tools", 'Staff', 'Traveler\'s clothes', 'Hunting trap', '15 gp'],
    description: 'You grew up in the wilderness, learning to navigate the land and survive off it.',
  },
  {
    name: 'Hermit',
    abilityIncreases: { con: 2, wis: 1 },
    skillProficiencies: ['Medicine', 'Religion'],
    toolProficiency: 'Herbalism Kit',
    feat: 'Healer',
    equipment: ['Scroll case with notes', 'Winter blanket', 'Common clothes', 'Herbalism kit', '5 gp'],
    description: 'You lived in seclusion, contemplating great mysteries of the universe.',
  },
  {
    name: 'Merchant',
    abilityIncreases: { cha: 2, int: 1 },
    skillProficiencies: ['Animal Handling', 'Persuasion'],
    toolProficiency: "Navigator's Tools",
    feat: 'Lucky',
    equipment: ["Navigator's tools", 'Mule', 'Cart', 'Common clothes', '25 gp'],
    description: 'You worked as a trader, learning the art of negotiation and the value of goods.',
  },
  {
    name: 'Noble',
    abilityIncreases: { cha: 2, int: 1 },
    skillProficiencies: ['History', 'Persuasion'],
    toolProficiency: 'Gaming Set (one type)',
    feat: 'Skilled',
    equipment: ['Fine clothes', 'Signet ring', 'Scroll of pedigree', 'Gaming set (one type)', '25 gp'],
    description: 'You were born into wealth and privilege, trained in the arts of leadership.',
  },
  {
    name: 'Sage',
    abilityIncreases: { int: 2, wis: 1 },
    skillProficiencies: ['Arcana', 'History'],
    toolProficiency: "Calligrapher's Supplies",
    feat: 'Magic Initiate (Wizard)',
    equipment: ["Calligrapher's supplies", 'Book of lore', 'Common clothes', '10 gp'],
    description: 'You spent years learning the lore of the multiverse through study and experimentation.',
  },
  {
    name: 'Sailor',
    abilityIncreases: { str: 2, dex: 1 },
    skillProficiencies: ['Athletics', 'Perception'],
    toolProficiency: "Navigator's Tools",
    feat: 'Tavern Brawler',
    equipment: ['Belaying pin (club)', 'Silken rope (50 ft)', 'Lucky charm', 'Common clothes', '10 gp'],
    description: 'You sailed on a seagoing vessel for years, weathering storms and facing monsters.',
  },
  {
    name: 'Scribe',
    abilityIncreases: { int: 2, wis: 1 },
    skillProficiencies: ['Investigation', 'Perception'],
    toolProficiency: "Calligrapher's Supplies",
    feat: 'Skilled',
    equipment: ["Calligrapher's supplies", 'Fine ink (1 ounce)', 'Common clothes', '10 gp'],
    description: 'You spent time copying texts and keeping records, absorbing much knowledge along the way.',
  },
  {
    name: 'Soldier',
    abilityIncreases: { str: 2, con: 1 },
    skillProficiencies: ['Athletics', 'Intimidation'],
    toolProficiency: 'Gaming Set (one type)',
    feat: 'Savage Attacker',
    equipment: ['Insignia of rank', 'Trophy from a fallen enemy', 'Gaming set (one type)', 'Common clothes', '10 gp'],
    description: 'War has been your life for as long as you care to remember.',
  },
  {
    name: 'Wayfarer',
    abilityIncreases: { dex: 2, wis: 1 },
    skillProficiencies: ['Insight', 'Stealth'],
    toolProficiency: "Thieves' Tools",
    feat: 'Lucky',
    equipment: ["Thieves' tools", 'Gaming set (one type)', 'Common clothes', '15 gp'],
    description: 'You grew up on the margins of society, surviving by your wits and adaptability.',
  },
]

export const FEATS_INFO: Record<string, string> = {
  Alert: 'Initiative +5. Can\'t be surprised. Hidden attackers have no advantage against you.',
  Crafter: 'Tool proficiency in 3 extra tools. During a Long Rest, craft one item worth up to 20 gp.',
  Healer: 'Stabilize a creature and restore 1 HP. Healer\'s Kit use restores 1d6+4 HP + max HD. Once per creature per Short Rest.',
  Lucky: 'Gain 2 Luck Points per Long Rest. Spend to roll an extra d20 and choose which result to use.',
  'Magic Initiate (Cleric)': 'Learn 2 Cleric cantrips and one 1st-level Cleric spell (cast once per Long Rest without slot).',
  'Magic Initiate (Druid)': 'Learn 2 Druid cantrips and one 1st-level Druid spell (cast once per Long Rest without slot).',
  'Magic Initiate (Wizard)': 'Learn 2 Wizard cantrips and one 1st-level Wizard spell (cast once per Long Rest without slot).',
  Musician: 'Proficiency in 3 musical instruments. After a Short/Long Rest, give Bardic Inspiration to allies who heard you play.',
  'Savage Attacker': 'Once per turn, reroll a weapon\'s damage dice and use either result.',
  Skilled: 'Gain proficiency in 3 skills or tools of your choice.',
  'Tavern Brawler': 'Unarmed strike damage increases to 1d4. Grapple as a Bonus Action after hitting with unarmed strike.',
  Tough: 'HP maximum increases by 2 per level (retroactively applied).',
}
