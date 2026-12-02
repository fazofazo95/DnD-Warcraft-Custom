export interface RaceSpellGrant {
  spellName: string
  atLevel: number    // 1 = granted at creation, 3+ = unlocked at that character level
  freeCast: boolean  // true for level 1+ spells (once per long rest); cantrips are always false
}

export interface RaceGrant {
  skills?: string[]
  skillChoiceCount?: number   // extra free-pick skill choices (e.g. Human Skillful)
  spells?: RaceSpellGrant[]
}

function sp(spellName: string, atLevel: number): RaceSpellGrant {
  return { spellName, atLevel, freeCast: true }
}
function cantrip(spellName: string): RaceSpellGrant {
  return { spellName, atLevel: 1, freeCast: false }
}

// Key: "Race" for race-wide grants, "Race:Lineage" for lineage-specific.
// getRaceGrants() merges both levels.
const RACE_GRANTS_RAW: Record<string, RaceGrant> = {
  // ── ELF (all lineages) ──────────────────────────────────────────
  'Elf': { skills: ['Perception'] },
  'Elf:Blood Elf (Horde)': { spells: [
    cantrip('Prestidigitation'),
    sp('Detect Magic', 3),
    sp('Arcane Vigor', 5),
  ]},
  'Elf:High Elf (Alliance)': { spells: [
    cantrip('Prestidigitation'),
    sp('Detect Magic', 3),
    sp('Misty Step', 5),
  ]},
  'Elf:Night Elf (Alliance)': {
    skills: ['Stealth'],
    spells: [
      sp('Longstrider', 3),
      sp('Pass Without Trace', 5),
    ],
  },
  'Elf:Nightborne (Horde)': { spells: [
    cantrip('Arcane Pulse'),
    sp('Faerie Fire', 3),
    sp('Darkness', 5),
  ]},
  'Elf:Void Elf (Alliance)': { spells: [
    cantrip('Mind Sliver'),
    sp('Entropic Embrace', 3),
    sp('Misty Step', 5),
  ]},

  // ── DRAENEI lineages ────────────────────────────────────────────
  'Draenei:Draenei': { spells: [
    cantrip('Spare the Dying'),
    sp('Healing Word', 3),
    sp('Prayer of Healing', 5),
  ]},
  'Draenei:Krokul (Broken)': { spells: [
    cantrip('Poison Spray'),
    sp('Ray of Sickness', 3),
    sp('Hold Person', 5),
  ]},
  'Draenei:Lightforged': { spells: [
    cantrip('Sacred Flame'),
    sp('Guiding Bolt', 3),
    sp('Aid', 5),
  ]},
  "Draenei:Man'ari (Penitent)": { spells: [
    cantrip('Fire Bolt'),
    sp('Hellish Rebuke', 3),
    sp('Darkness', 5),
  ]},

  // ── GNOME lineages ──────────────────────────────────────────────
  'Gnome:Rock Gnome': { spells: [
    cantrip('Mending'),
    cantrip('Prestidigitation'),
  ]},
  'Gnome:Forest Gnome': { spells: [
    cantrip('Minor Illusion'),
    sp('Speak with Animals', 1),  // level 1: free once per LR
  ]},

  // ── HARANIR ─────────────────────────────────────────────────────
  'Haranir': {
    skills: ['Nature', 'Survival'],
    spells: [
      cantrip('Druidcraft'),
      cantrip('Thorn Whip'),
      sp('Entangle', 3),
      sp('Spike Growth', 5),
    ],
  },

  // ── HUMAN ───────────────────────────────────────────────────────
  'Human': { skillChoiceCount: 1 },
}

export function getRaceGrants(species: string, lineage: string): RaceGrant {
  const race = RACE_GRANTS_RAW[species] ?? {}
  const lin = lineage ? (RACE_GRANTS_RAW[`${species}:${lineage}`] ?? {}) : {}
  return {
    skills: [...(race.skills ?? []), ...(lin.skills ?? [])],
    skillChoiceCount: (race.skillChoiceCount ?? 0) + (lin.skillChoiceCount ?? 0),
    spells: [...(race.spells ?? []), ...(lin.spells ?? [])],
  }
}

/** Returns all spell grants that unlock at a specific character level. */
export function getRaceSpellsAtLevel(species: string, lineage: string, level: number): RaceSpellGrant[] {
  return getRaceGrants(species, lineage).spells?.filter(s => s.atLevel === level) ?? []
}
