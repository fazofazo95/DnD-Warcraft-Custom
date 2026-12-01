// 2024 PHB (D&D 5.5e) Species
export interface SpeciesData {
  name: string
  size: string
  speed: number
  darkvision?: number
  traits: { name: string; description: string }[]
}

export const SPECIES: SpeciesData[] = [
  {
    name: 'Aasimar',
    size: 'Medium',
    speed: 30,
    darkvision: 60,
    traits: [
      { name: 'Celestial Resistance', description: 'Resistance to Necrotic and Radiant damage.' },
      { name: 'Healing Hands', description: 'As a Magic action, touch a creature to restore HP equal to your Proficiency Bonus. Once per Long Rest.' },
      { name: 'Light Bearer', description: 'You know the Light cantrip (Charisma spellcasting).' },
      { name: 'Celestial Revelation', description: 'At 3rd level, transform to gain additional powers.' },
    ],
  },
  {
    name: 'Dragonborn',
    size: 'Medium',
    speed: 30,
    darkvision: 60,
    traits: [
      { name: 'Draconic Ancestry', description: 'Choose a dragon type to determine your Breath Weapon damage type and Damage Resistance.' },
      { name: 'Breath Weapon', description: 'Exhale destructive energy as a Magic action. Recharges on Short or Long Rest.' },
      { name: 'Damage Resistance', description: 'Resistance to the damage type associated with your Draconic Ancestry.' },
      { name: 'Draconic Flight', description: 'At 5th level, sprout wings and gain a Fly Speed equal to your Speed.' },
    ],
  },
  {
    name: 'Dwarf',
    size: 'Medium',
    speed: 30,
    darkvision: 120,
    traits: [
      { name: 'Dwarven Resilience', description: 'Resistance to Poison damage and Advantage on saves against Poison.' },
      { name: 'Stonecunning', description: 'As a Bonus Action, gain Tremorsense 60 ft for 10 minutes. Proficiency Bonus times per Long Rest.' },
    ],
  },
  {
    name: 'Elf',
    size: 'Medium',
    speed: 30,
    darkvision: 60,
    traits: [
      { name: 'Elven Lineage', description: 'Choose High Elf, Wood Elf, or Drow — each grants unique spells and features.' },
      { name: 'Fey Ancestry', description: 'Advantage on saves against Charmed. Magic can\'t put you to sleep.' },
      { name: 'Keen Senses', description: 'Proficiency in the Perception skill.' },
      { name: 'Trance', description: 'You don\'t need to sleep. A 4-hour trance replaces an 8-hour sleep.' },
    ],
  },
  {
    name: 'Gnome',
    size: 'Small',
    speed: 30,
    darkvision: 60,
    traits: [
      { name: 'Gnomish Cunning', description: 'Advantage on Intelligence, Wisdom, and Charisma saving throws against magic.' },
      { name: 'Gnomish Lineage', description: 'Choose Forest Gnome (Minor Illusion + speak with small animals) or Rock Gnome (Mending + Prestidigitation).' },
    ],
  },
  {
    name: 'Goliath',
    size: 'Medium',
    speed: 35,
    traits: [
      { name: 'Giant Ancestry', description: 'Choose a giant type to gain a unique magical ability (Hill, Frost, Stone, Fire, Cloud, or Storm).' },
      { name: 'Large Form', description: 'At 5th level, you can magically increase your size to Large for 10 minutes. Once per Long Rest.' },
      { name: 'Powerful Build', description: 'You count as Large when determining carrying capacity and grappling.' },
    ],
  },
  {
    name: 'Halfling',
    size: 'Small',
    speed: 30,
    traits: [
      { name: 'Brave', description: 'Advantage on saving throws against the Frightened condition.' },
      { name: 'Halfling Nimbleness', description: 'You can move through the space of a larger creature.' },
      { name: 'Luck', description: 'When you roll a 1 on a d20 for an attack, check, or save, reroll and use the new roll.' },
      { name: 'Naturally Stealthy', description: 'You can attempt to Hide when only obscured by a Medium or larger creature.' },
    ],
  },
  {
    name: 'Human',
    size: 'Medium',
    speed: 30,
    traits: [
      { name: 'Resourceful', description: 'You gain Heroic Inspiration whenever you finish a Long Rest.' },
      { name: 'Skillful', description: 'You gain proficiency in one skill of your choice.' },
      { name: 'Versatile', description: 'You gain one Origin feat of your choice.' },
    ],
  },
  {
    name: 'Orc',
    size: 'Medium',
    speed: 30,
    darkvision: 120,
    traits: [
      { name: 'Adrenaline Rush', description: 'You can Dash as a Bonus Action and gain Temp HP equal to your Proficiency Bonus. Proficiency Bonus times per Long Rest.' },
      { name: 'Relentless Endurance', description: 'When reduced to 0 HP, drop to 1 HP instead. Once per Long Rest.' },
    ],
  },
  {
    name: 'Tiefling',
    size: 'Medium',
    speed: 30,
    darkvision: 60,
    traits: [
      { name: 'Fiendish Legacy', description: 'Choose Abyssal, Chthonic, or Infernal lineage — each grants unique resistances and spells.' },
      { name: 'Otherworldly Presence', description: 'You know the Thaumaturgy cantrip (Charisma spellcasting).' },
    ],
  },
]
