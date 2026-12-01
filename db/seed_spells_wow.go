package db

// Official spells from the D&D: World of Warcraft Gameplay Expansion.
// Classes use the WoW class name + (WoW) to distinguish from standard D&D classes.
// Base D&D class is noted in comments for future character-building reference.

var spellsWoW = []SpellSeed{

	// ─────────────────────────────────────────────────────────
	// DEATH KNIGHT (WoW)  —  base class: Paladin
	// ─────────────────────────────────────────────────────────

	{Name: "Bonestorm", Level: 5, School: "Abjuration",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You conjure a whirl of battering bone and gore around yourself. You regain 4d6 Hit Points, and each creature in a 10-foot Emanation originating from you makes a Constitution saving throw. A target takes 4d8 Necrotic damage on a failed save or half as much damage on a successful one."},

	{Name: "Chains of Ice", Level: 1, School: "Evocation",
		CastingTime: "1 Action", Range: "30 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You create chains of ice around a creature you can see within range. The target makes a Dexterity saving throw. On a failed save, the target takes 1d10 Cold damage, and its Speed is halved until the end of its next turn. On a successful save, the target takes half as much damage only.\nUsing a Higher-Level Spell Slot. The damage increases by 1d10 for each spell slot level above 1."},

	{Name: "Death and Decay", Level: 2, School: "Necromancy",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Corruption ripples out in a 20-foot-radius Sphere from a point on the ground you can see within range. Each creature in that area makes a Wisdom saving throw. On a failed save, a target takes 2d6 Necrotic damage and is cursed until the end of your next turn. If you deal damage to a cursed target with an attack roll, the target takes an extra 1d6 Necrotic damage. On a successful save, the target takes half as much damage only."},

	{Name: "Death Grip", Level: 1, School: "Abjuration",
		CastingTime: "1 Bonus Action", Range: "30 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You harness runic energies to bind a foe to you. One creature you can see within range must succeed on a Strength saving throw or be pulled straight toward you to the nearest unoccupied space within 5 feet of you."},

	{Name: "Frostscythe", Level: 2, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Sweeping your weapon before you, you unleash a blast of icy cold. Each creature in a 20-foot Cone makes a Constitution saving throw. On a failed save, a creature takes 3d8 Cold damage, and its Speed is reduced by 10 feet for 1 minute. On a successful save, a creature takes half as much damage only.\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 2."},

	{Name: "Leeching Strike", Level: 3, School: "Necromancy",
		CastingTime: "1 Bonus Action (immediately after hitting a target with a Melee weapon or Unarmed Strike)", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "The target hit by the strike takes an extra 3d8 Necrotic damage from the attack, and you regain 3d4 Hit Points.\nUsing a Higher-Level Spell Slot. The damage increases by 1d8, and the Hit Points you regain increase by 1d4, for each spell slot level above 3."},

	{Name: "Remorseless Winter", Level: 3, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You drain the warmth from nearby creatures. Each creature of your choice in a 30-foot Emanation originating from you makes a Constitution saving throw, taking 6d6 Cold damage on a failed save or half as much damage on a successful one. Whether or not a creature succeeds on its saving throw, its Speed is reduced to 10 feet until the end of its next turn as clinging frost hinders its movement.\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 3."},

	{Name: "Rune Strike", Level: 1, School: "Evocation",
		CastingTime: "1 Bonus Action (immediately after hitting a target with a Melee weapon or Unarmed Strike)", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "The target takes an extra 2d8 Necrotic damage. The damage increases by 1d8 if the target is a Celestial.\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 1."},

	{Name: "Scourge Strike", Level: 1, School: "Necromancy",
		CastingTime: "1 Bonus Action (immediately after hitting a target with a Melee weapon or Unarmed Strike)", Range: "Self", Components: []string{"V"},
		Duration: "1 minute",
		Classes:  []string{"Death Knight (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "The target takes an extra 2d6 Necrotic damage from the attack, and it must succeed on a Constitution saving throw or have the Poisoned condition until the spell ends. At the end of each of its turns, the Poisoned target repeats the save, ending the spell on itself on a success.\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1."},

	{Name: "Vampiric Blood", Level: 1, School: "Necromancy",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Death Knight (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "For the duration, your Hit Point maximum increases by 10. In addition, whenever you regain Hit Points, you regain an extra 1d6 Hit Points.\nUsing a Higher-Level Spell Slot. The additional healing increases by 1d6 for each spell slot level above 1."},

	// ─────────────────────────────────────────────────────────
	// DEMON HUNTER (WoW)  —  base class: Ranger
	// ─────────────────────────────────────────────────────────

	{Name: "Chaos Nova", Level: 4, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Chaos energy bursts out in a 20-foot Emanation originating from you. Each creature of your choice in the Emanation takes 2d6 Force damage and must succeed on a Wisdom saving throw or have the Stunned condition until the end of your next turn."},

	{Name: "Collapsing Star", Level: 4, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You channel Void energy into a cataclysmic blast that fills a 20-foot-radius Sphere centered on a point you can see within range. Each creature of your choice within the Sphere makes a Constitution saving throw, taking 4d12 Force damage on a failed save or half as much damage on a successful one."},

	{Name: "Consume Soul", Level: 1, School: "Necromancy",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You drain the essence from a creature within range, which makes a Constitution saving throw. On a failed save, it takes 4d4 Force damage, and you gain Temporary Hit Points equal to half the Force damage dealt. On a successful save, it takes half as much damage only.\nUsing a Higher-Level Spell Slot. The damage increases by 1d4 for each spell slot level above 1."},

	{Name: "Demon Spikes", Level: 3, School: "Transmutation",
		CastingTime: "1 Bonus Action", Range: "Self", Components: []string{"V"},
		Duration: "1 minute",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You surge with fel power and sprout hard, jagged spikes. You gain a +2 bonus to AC for the duration, and when a creature within 5 feet of you hits you with a melee attack roll, it takes 10 Piercing damage."},

	{Name: "Eye Beam", Level: 2, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Demon Hunter (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "You concentrate your magic into your eyes. When you cast the spell, and as a Magic action on your subsequent turns for the duration, you can unleash a burst of fel magic. Each creature in a 15-foot Cone makes a Dexterity saving throw, taking 3d6 Force damage on a failed save or half as much damage on a successful one.\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1."},

	{Name: "Fel Rush", Level: 1, School: "Transmutation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Fiery fel magic surrounds you and grants you explosive speed. Until the end of your turn, your Speed increases by 30 feet, and your movement doesn't provoke Opportunity Attacks. When you move within 5 feet of a creature or an object that isn't being worn or carried, it makes a Dexterity saving throw, taking 2d6 Fire damage on a failed save or half as much damage on a successful one. A creature or object can take this damage only once per turn.\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1."},

	{Name: "Fiery Brand", Level: 2, School: "Evocation",
		CastingTime: "1 Action", Range: "30 feet", Components: []string{"V"},
		Duration: "1 minute",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You magically place a fiery demonic symbol on a creature within range, which makes a Wisdom saving throw. On a failed save, the creature takes 3d10 Fire damage and is cursed. While it remains cursed, you have Resistance to all damage it deals. On a successful save, it takes half as much damage only. A cursed creature repeats the save at the end of each of its turns, ending the spell on a success."},

	{Name: "Infernal Strike", Level: 1, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You jump through the air without provoking Opportunity Attacks and land in an unoccupied space within 30 feet. Each creature in a 10-foot Emanation originating from you makes a Dexterity saving throw. On a failed save, a creature takes 2d6 Fire damage and has Disadvantage on attack rolls against creatures other than you until the start of your next turn. On a successful save, it takes half as much damage only.\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1."},

	{Name: "Metamorphosis", Level: 3, School: "Transmutation",
		CastingTime: "1 Bonus Action", Range: "Self", Components: []string{"V", "S", "M"},
		Material: "one soul fragment, which the spell consumes",
		Duration: "1 minute",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Uttering an incantation, you draw on fel or Void magic to transform yourself, taking on demonic features. You gain one of the following benefits of your choice until the spell ends:\nDevourer. When you roll damage for a spell, weapon, or feature that deals Force damage, you can treat any 1 or 2 on a damage die as a 3.\nHavoc. Whenever you hit a creature with an attack roll using a Melee weapon, the target takes an extra 1d6 Fire damage.\nVengeance. You have a +2 bonus to AC, and your Hit Point maximum and your current Hit Points increase by 5 for the spell's duration."},

	{Name: "Sigil of Chains", Level: 5, School: "Conjuration",
		CastingTime: "1 Action", Range: "90 feet", Components: []string{"V"},
		Duration: "1 round",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "A sigil appears at a point on the ground you can see within range, then erupts in a 20-foot-radius Sphere. Each creature in the Sphere makes a Dexterity saving throw. On a failed save, a creature takes 5d6 Force damage, is pulled up to 10 feet straight toward the sigil, and has the Restrained condition until the end of your next turn. On a successful save, the creature takes half as much damage, and its Speed is reduced by 10 feet until the end of your next turn."},

	{Name: "Sigil of Flame", Level: 2, School: "Evocation",
		CastingTime: "1 Action", Range: "90 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You inscribe a sigil in the air that then appears on a creature you can see within range. The target makes a Constitution saving throw, taking 2d8 Fire damage on a failed save or half as much damage on a successful one. Whether or not the target fails its saving throw, it radiates heat in a 10-foot Emanation originating from itself until the end of its next turn. At the start of the target's next turn, the target and each creature in the Emanation must succeed on a Constitution saving throw or take 1d8 Fire damage.\nUsing a Higher-Level Spell Slot. The damage (both initial and later) increases by 1d8 for each spell slot level above 2."},

	{Name: "Soul Reap", Level: 3, School: "Necromancy",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You cut a hole in the fabric of reality, sending a bolt of cosmic matter toward a creature in range. Make a ranged spell attack against the target, which gains no benefit from Half Cover or Three-Quarters Cover. On a hit, you deal 6d6 Force damage. If you roll a 6 on a d6 for this spell, you can roll another d6 and add it to the damage. When you cast this spell, the maximum number of these d6s you can add to the spell's damage equals your spellcasting ability modifier.\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 3."},

	{Name: "Throw Glaive", Level: 1, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Demon Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You create a demonic warglaive and hurl it at a creature or object in range. Make a ranged spell attack against the target. On a hit, the target takes 1d8 Slashing damage plus 1d8 Fire damage, and the glaive ricochets to a different target of your choice within 30 feet of the target. Make new attack and damage rolls against the new target.\nUsing a Higher-Level Spell Slot. The Fire damage increases by 1d8 for each spell slot level above 1. The glaive ricochets a maximum number of times equal to the level of the slot expended; a creature can be targeted only once by each casting of this spell."},

	// ─────────────────────────────────────────────────────────
	// DRUID (WoW)  —  base class: Druid
	// ─────────────────────────────────────────────────────────

	{Name: "Feral Prowl", Level: 2, School: "Transmutation",
		CastingTime: "1 Bonus Action", Range: "Self", Components: []string{"V"},
		Duration: "1 minute",
		Classes:  []string{"Druid (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You shape-shift as if you had used Wild Shape, but you don't expend a use of your Wild Shape. You have the Invisible condition until the spell ends. The spell ends early immediately after you make an attack roll, deal damage, cast a spell, or revert to your natural form."},

	{Name: "Innervate", Level: 5, School: "Transmutation",
		CastingTime: "1 Action", Range: "30 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Druid (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "A creature of your choice within range gains a level 4 spell slot. The spell slot vanishes after it is expended or the target finishes a Long Rest. It can use this spell slot to cast any spell it has prepared. In addition, you regain one expended use of Wild Shape."},

	{Name: "Moonfire", Level: 1, School: "Evocation",
		CastingTime: "1 Bonus Action", Range: "60 feet", Components: []string{"V"},
		Duration: "1 round",
		Classes:  []string{"Druid (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "A beam of lunar light burns a creature you can see within range. The target makes a Dexterity saving throw. On a failed save, it takes 2d8 Radiant damage, sheds Dim Light in a 10-foot radius, and can't benefit from the Invisible condition until the end of its next turn. At the end of its next turn, it takes an extra 1d8 Radiant damage, and the spell ends. On a successful save, it takes half the initial damage only.\nUsing a Higher-Level Spell Slot. Both the initial and the later damage increase by 1d8 for each spell slot level above 1."},

	{Name: "Regrowth", Level: 3, School: "Abjuration",
		CastingTime: "1 Action", Range: "120 feet", Components: []string{"V"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Druid (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "One creature you can see within range regains 3d8 Hit Points. For the duration, the target regains 1d8 Hit Points at the start of each of your turns. The spell ends early once it restores at least 24 Hit Points."},

	{Name: "Roar of Ursoc", Level: 2, School: "Transmutation",
		CastingTime: "1 Bonus Action", Range: "Self", Components: []string{"V"},
		Duration: "1 round",
		Classes:  []string{"Druid (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You shape-shift as if you had used Wild Shape, but you don't expend a use of your Wild Shape. Until the start of your next turn, any creature that starts its turn within 5 feet of you has Disadvantage on attack rolls against any creature other than you."},

	{Name: "Starfall", Level: 4, School: "Evocation",
		CastingTime: "1 Action", Range: "120 feet", Components: []string{"V", "S", "M"},
		Material: "a pinch of stardust",
		Duration: "1 round",
		Classes:  []string{"Druid (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You call down falling stars on creatures in a 30-foot radius, 40-foot-high Cylinder within range. Each creature in the Cylinder makes a Dexterity saving throw, taking 7d8 Radiant damage on a failed save or half as much damage on a successful one. Until the start of your next turn, a creature that enters the Cylinder for the first time on a turn or ends its turn there takes Radiant damage equal to your Druid level. A creature takes this damage only once per turn."},

	{Name: "Tranquility", Level: 6, School: "Abjuration",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Druid (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "Nature's power flows around you in a 60-foot Emanation for the duration. Creatures of your choice in the Emanation have Resistance to Bludgeoning, Piercing, and Slashing damage. As a Bonus Action, you can cause each ally in the Emanation to regain Hit Points equal to 2d8 plus your spellcasting ability modifier.\nUsing a Higher-Level Spell Slot. Creatures regain 1d8 additional Hit Points for each spell slot level above 6."},

	{Name: "Tree of Life", Level: 8, School: "Transmutation",
		CastingTime: "1 Bonus Action", Range: "Self", Components: []string{"V", "S"},
		Duration: "1 minute",
		Classes:  []string{"Druid (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You shape-shift into a Tree of Life form that resembles a treant. In this form, you gain the following benefits:\nTree Form. You become Large. Your Speed becomes 10 feet and can't be reduced, and Difficult Terrain doesn't cost you extra movement.\nBark Skin. You gain a +2 bonus to Armor Class and 10 Temporary Hit Points.\nCondition Immunity. You gain Immunity to the Paralyzed and Restrained conditions. You can't be shape-shifted against your will.\nSource of Life. When a spell you cast with a spell slot restores Hit Points to a creature, that creature regains an additional 1d8 Hit Points on the turn you cast the spell.\nSpells Enhanced. The spell save DC of your Druid spells increases by 1, and you have Advantage on the attack rolls of Druid spells you cast."},

	{Name: "Wrath", Level: 0, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Druid (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You hurl a ball of energy at a target within range. Make a ranged spell attack against the target. On a hit, the target takes 1d8 Lightning damage, and its Speed is reduced by 10 feet until the end of your next turn.\nCantrip Upgrade. The damage increases by 1d8 when you reach levels 5 (2d8), 11 (3d8), and 17 (4d8)."},

	// ─────────────────────────────────────────────────────────
	// EVOKER (WoW)  —  base class: Sorcerer
	// ─────────────────────────────────────────────────────────

	{Name: "Azure Strike", Level: 1, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V", "S"},
		Duration: "1 round",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You fire rays of arcane and frigid energy at up to two targets within range that are within 30 feet of each other. Make a ranged spell attack for each target. On a hit, the target takes 2d6 Force damage, and its Speed is reduced by 10 feet until the end of its next turn.\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1."},

	{Name: "Azure Sweep", Level: 6, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V", "S"},
		Duration: "1 minute",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Pure magic sweeps out from you in a 30-foot Emanation. Creatures of your choice in the Emanation make a Constitution saving throw. On a failed save, a creature takes 7d8 Force damage, and its Speed is reduced by 20 feet for the duration. On a successful save, the target takes half as much damage only."},

	{Name: "Blistering Scales", Level: 3, School: "Transmutation",
		CastingTime: "1 Bonus Action", Range: "30 feet", Components: []string{"V", "S", "M"},
		Material: "a scale of a Dragon",
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Evoker (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "Choose a willing creature you can see within range. Five explosive scales form on the target, granting it a +1 bonus to AC for the duration. If a creature hits the target with a melee attack roll before the spell ends, a scale explodes, and the attacking creature takes 1d8 Fire damage. The spell ends early if the target has no explosive scales.\nUsing a Higher-Level Spell Slot. The number of explosive scales that form on the target increases by one for each spell slot level above 3."},

	{Name: "Breath of Eons", Level: 4, School: "Abjuration",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V", "S"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Evoker (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "You draw on the magic of the bronze dragonflight. For the duration, you gain the following benefits:\nTemporal Wounds. When you move within 5 feet of a creature, you can curse it until the start of your next turn. While a creature is cursed, the next time it takes damage, it takes an extra 1d10 Force damage, and the curse ends. A creature can be cursed this way only once per turn.\nWings. You sprout spectral wings from your back if you don't already have wings. You have a Fly Speed of 60 feet and can hover. In addition, your movement doesn't provoke Opportunity Attacks."},

	{Name: "Dream Breath", Level: 2, School: "Abjuration",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You exhale verdant healing magic. Each creature of your choice in a 15-foot Cone regains 2d6 Hit Points.\nUsing a Higher-Level Spell Slot. The healing increases by 2d6 for each spell slot level above 2."},

	{Name: "Dream Flight", Level: 5, School: "Abjuration",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V", "S"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Evoker (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "You draw on the magic of the green dragonflight. For the duration, you gain the following benefits:\nHealing Presence. When you move within 5 feet of a creature, you can restore 5d4 Hit Points to that creature. A creature can regain these Hit Points only once per turn.\nWings. You sprout spectral wings from your back if you don't already have wings. You have a Fly Speed of 60 feet and can hover. In addition, your movement doesn't provoke Opportunity Attacks."},

	{Name: "Ebon Might", Level: 1, School: "Transmutation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "As you invoke the black dragonflight, draconic might erupts from you. Each creature of your choice in a 10-foot Emanation originating from you is empowered until the end of your next turn. While a creature is empowered, when it hits a target with an attack roll, the attack deals an extra 1d4 Force damage."},

	{Name: "Emberstorm", Level: 4, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "White-hot embers fill a 20-foot-radius Sphere centered on a point you choose within range. Each creature in the Sphere makes a Constitution saving throw, taking 6d8 Fire damage on a failed save or half as much damage on a successful one. Creatures and flammable objects in the Sphere that aren't being worn or carried start burning, taking 1d8 Fire damage at the start of each of their turns instead of the normal burning damage.\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 4."},

	{Name: "Emerald Blossom", Level: 3, School: "Conjuration",
		CastingTime: "1 Bonus Action", Range: "60 feet", Components: []string{"V", "S"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Evoker (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "You conjure a spectral bulb that sprouts from the ground in an unoccupied space that you can see within range. The bulb lasts for the duration. The bulb emits healing magic in a 10-foot Emanation at the end of each of your turns. Allies of your choice in the Emanation regain 5 Hit Points. The bulb vanishes when it restores a total of 20 Hit Points.\nUsing a Higher-Level Spell Slot. The total Hit Points the bulb can restore increases by 5 for each spell slot level above 3."},

	{Name: "Eruption", Level: 2, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "The ground in a 20-foot-radius Sphere centered on a point within range erupts with flames. Each creature in the Sphere makes a Dexterity saving throw, taking 3d8 Fire damage on a failed save or half as much damage on a successful one. The cracks turn the ground in the Sphere into Difficult Terrain until the end of your next turn, at which point they close.\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 2."},

	{Name: "Lay Waste", Level: 7, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You draw a deep breath and spew molten cinders along a 120-foot-long, 10-foot-wide Line originating from you in a direction you choose. Each creature in the Line makes a Dexterity saving throw, taking 12d6 Fire damage on a failed save or half as much damage on a successful one. You then teleport to an unoccupied space within 5 feet of the end of the Line."},

	{Name: "Living Flame", Level: 1, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Flickering flames hurtle toward a creature you choose within range. Choose one of these options:\nHealing Flames. The target regains 2d6 Hit Points.\nSearing Flames. Make a ranged attack roll against the target. On a hit, the target takes 2d8 Fire damage.\nUsing a Higher-Level Spell Slot. For every two spell slot levels above 1, you can choose an additional target (two targets with a level 3 or 4 slot, three targets with a level 5 or 6 slot, four targets with a level 7 or 8 slot, and five targets with a level 9 slot). You choose the flames' effect separately for each target."},

	{Name: "Rescue", Level: 5, School: "Conjuration",
		CastingTime: "1 Bonus Action", Range: "120 feet", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You teleport to an unoccupied space you can see within range. One willing creature within 60 feet of the space you left also teleports to an unoccupied space within 5 feet of your destination space."},

	{Name: "Shattering Star", Level: 5, School: "Evocation",
		CastingTime: "1 Action", Range: "90 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You exhale a bolt of concentrated power at a creature within range. Make a ranged spell attack against the target. On a hit, the target takes 10d8 Force damage, and it takes a −2 penalty to AC until the start of your next turn as clinging frost makes the target's exterior brittle.\nUsing a Higher-Level Spell Slot. The damage increases by 1d8 for each spell slot level above 5."},

	{Name: "Time Dilation", Level: 4, School: "Abjuration",
		CastingTime: "1 Reaction (when you or a creature you can see within 60 feet takes damage)", Range: "60 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "The target reduces the damage taken by 4d8. At the end of each of the target's turns, the target loses 1d8 Hit Points until it has lost a total of 4d8 Hit Points (roll these 4d8 separately from the damage reduction)."},

	{Name: "Upheaval", Level: 4, School: "Evocation",
		CastingTime: "1 Action", Range: "90 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Evoker (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Fiery stones erupt, filling a 20-foot-radius, 10-foot-tall Cylinder originating from a point on the ground you can see within range. Each creature in the Cylinder makes a Dexterity saving throw. On a failed save, a creature takes 1d12 Bludgeoning damage plus 3d8 Fire damage and is pushed vertically to the top of the cylinder, at which point the creature falls. On a successful save, a creature takes half as much damage only. Smoldering stones turn the ground in the Cylinder into Difficult Terrain until the end of your next turn.\nUsing a Higher-Level Spell Slot. The Bludgeoning damage increases by 1d12 for each spell slot level above 4."},

	// ─────────────────────────────────────────────────────────
	// HUNTER (WoW)  —  base class: Ranger
	// ─────────────────────────────────────────────────────────

	{Name: "Explosive Trap", Level: 5, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"S"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Hunter (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "An Invisible, intangible trap appears on the ground at a point you choose within range. The first time a creature comes within 5 feet of the trap, the trap explodes in a fiery burst that fills a 20-foot-radius Sphere centered on the trap. The spell ends, and each creature within the Sphere makes a Dexterity saving throw. On a failed save, a creature takes 8d6 Fire damage and, if it is Huge or smaller, is pushed 20 feet straight away from the trap's location."},

	{Name: "Freezing Trap", Level: 1, School: "Evocation",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"S"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Hunter (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "An Invisible, intangible trap appears on the ground at a point you choose within range. The first time a creature comes within 5 feet of the trap, the trap explodes in a burst of frost, the spell ends, and the triggering creature makes a Constitution saving throw. On a failed save, the target has the Restrained condition for 1 minute. If the creature takes any damage, the Restrained condition from the trap ends."},

	{Name: "Serpent Sting", Level: 3, School: "Necromancy",
		CastingTime: "1 Bonus Action (immediately after hitting a creature with a weapon)", Range: "Self", Components: []string{"V"},
		Duration: "1 minute",
		Classes:  []string{"Hunter (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "The target takes an extra 4d6 Poison damage from the attack, and the target has the Poisoned condition until the spell ends. At the end of each of its turns, the Poisoned target makes a Constitution saving throw. On a failed save, the creature takes 2d6 Poison damage. On a successful save, the spell ends."},

	// ─────────────────────────────────────────────────────────
	// MAGE (WoW)  —  base class: Wizard
	// ─────────────────────────────────────────────────────────

	{Name: "Combustion", Level: 6, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V", "S"},
		Duration: "1 minute",
		Classes:  []string{"Mage (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You engulf yourself in flames for the duration, shedding Bright Light in a 20-foot radius and Dim Light for an additional 10 feet. These flames grant you Immunity to Fire damage. While they last, you have Advantage on spell attack rolls. At the end of each of your turns, each creature of your choice in a 5-foot Emanation originating from you takes 3d8 Fire damage."},

	{Name: "Flurry", Level: 3, School: "Evocation",
		CastingTime: "1 Action", Range: "120 feet", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Mage (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You hurl three shards of ice at one target within range or at several. Make a ranged spell attack for each shard. On a hit, the target takes 3d6 Cold damage. On a Critical Hit, the target has the Restrained condition until the end of your next turn.\nUsing a Higher-Level Spell Slot. You create one additional shard of ice for each spell slot level above 3."},

	{Name: "Frost Nova", Level: 1, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V", "S"},
		Duration: "Instantaneous",
		Classes:  []string{"Mage (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You unleash a burst of frost, creating a 15-foot Emanation originating from you. Each creature of your choice in the Emanation makes a Constitution saving throw. On a failed save, a creature takes 2d6 Cold damage, and it has the Restrained condition until the end of your next turn. On a successful save, the creature takes half as much damage only.\nUsing a Higher-Level Spell Slot. The damage increases by 1d6 for each spell slot level above 1."},

	{Name: "Mass Polymorph (WoW)", Level: 9, School: "Transmutation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V", "S", "M"},
		Material: "a caterpillar cocoon",
		Duration: "Concentration, up to 1 hour", Concentration: true,
		Classes: []string{"Mage (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "You attempt to transform any number of creatures in a 30-foot Emanation originating from you into identical Beasts. Each creature in the Emanation must succeed on a Wisdom saving throw or shape shift into a Beast form for the duration. A creature that isn't a Beast, a Giant, a Humanoid, or a Monstrosity automatically succeeds on its saving throw. The new form can be any Beast you choose that has a Challenge Rating of 0 (Goat is recommended). Each target's game statistics are replaced by the stat block of the chosen Beast, but the target retains its alignment, personality, creature type, Hit Points, and Hit Point Dice. Each target gains a number of Temporary Hit Points equal to the Hit Points of the Beast form. The spell ends early on the target if it has no Temporary Hit Points left. The targets are limited in the actions they can perform by the anatomy of their new form, and they can't speak or cast spells. Each target's gear melds into the new form."},

	// ─────────────────────────────────────────────────────────
	// PALADIN (WoW)  —  base class: Paladin
	// ─────────────────────────────────────────────────────────

	{Name: "Consecration", Level: 2, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Paladin (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "You consecrate the area in a 15-foot Emanation originating from you. Creatures of your choice that start their turn in the Emanation take 1d8 Radiant damage. The Emanation is Difficult Terrain for Fiends and Undead."},

	{Name: "Divine Shield", Level: 4, School: "Abjuration",
		CastingTime: "1 Reaction (when you take damage)", Range: "Self", Components: []string{"V"},
		Duration: "1 round",
		Classes:  []string{"Paladin (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You have Immunity to all damage until the start of your next turn, including the triggering damage. For the duration, your Speed can't be reduced, any current reductions to your Speed are suspended, and no effect can move you against your will."},

	{Name: "Guided Prayer", Level: 3, School: "Evocation",
		CastingTime: "1 Reaction (when you become Bloodied or take damage while Bloodied)", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Paladin (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You regain Hit Points equal to 8d4 plus your spellcasting ability modifier. You have Advantage on the next attack roll you make before the end of your next turn."},

	// ─────────────────────────────────────────────────────────
	// PRIEST (WoW)  —  base class: Cleric
	// ─────────────────────────────────────────────────────────

	{Name: "Apotheosis", Level: 9, School: "Transmutation",
		CastingTime: "1 Bonus Action", Range: "Self", Components: []string{"V"},
		Duration: "1 minute",
		Classes:  []string{"Priest (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You transform into a spectral, angelic form that grants you the following benefits:\nAngelic Wings. You have a Fly Speed of 90 feet.\nSpectral Form. You have Resistance to Bludgeoning, Piercing, Radiant, and Slashing damage.\nHoly Empowerment. Whenever you cast a spell using a spell slot that restores Hit Points to one or more creatures or deals Radiant damage, determine the spell's effects as if you had used a spell slot 2 levels higher than the spell slot you used to cast it (maximum of level 9)."},

	{Name: "Holy Nova", Level: 4, School: "Evocation",
		CastingTime: "1 Action", Range: "Self", Components: []string{"V"},
		Duration: "Instantaneous",
		Classes:  []string{"Priest (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "An explosion of holy light surrounds you in a 30-foot Emanation, harming your enemies and healing your allies. Each creature of your choice in the Emanation makes a Constitution saving throw, taking 5d6 Radiant damage on a failed save or half as much damage on a successful one. Each other creature in the Emanation regains 3d6 Hit Points.\nUsing a Higher-Level Spell Slot. The damage and healing each increase by 1d6 for each spell slot level above 4."},

	{Name: "Prayer of Mending", Level: 3, School: "Abjuration",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V", "M"},
		Material: "a pinch of powdered silver",
		Duration: "1 minute",
		Classes:  []string{"Priest (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You place a holy ward on one willing creature in range. The next time that creature takes damage, the ward activates, and the creature regains Hit Points equal to 1d8 plus your spellcasting ability modifier. The ward then jumps to another ally of your choice within 30 feet of the warded creature, with the same effect. If no ally is in range, the spell ends, and it ends after the ward has healed five times.\nUsing a Higher-Level Spell Slot. The spell can heal one additional time for each spell slot level above 3."},

	{Name: "Psychic Horror", Level: 4, School: "Enchantment",
		CastingTime: "1 Action", Range: "30 feet", Components: []string{"V", "M"},
		Material: "a vial of shadow essence",
		Duration: "Instantaneous",
		Classes:  []string{"Priest (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "A creature within range is overwhelmed with mental visions of the Void and makes a Wisdom saving throw. On a failed save, the target takes 2d10 Psychic damage and has the Frightened condition for 1 minute. A Frightened creature also has the Stunned condition until the end of your next turn. At the end of each of its turns, the target repeats the save, ending the effect on itself on a success. On a successful save, the creature takes half as much damage only.\nUsing a Higher-Level Spell Slot. The damage increases by 1d10 for each spell slot level above 4."},

	{Name: "Shadow Word: Pain", Level: 1, School: "Necromancy",
		CastingTime: "1 Action", Range: "60 feet", Components: []string{"V"},
		Duration: "1 minute",
		Classes:  []string{"Priest (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "Speaking a word of Void power, you cause one creature in range to suffer agonizing pain. The target makes a Wisdom saving throw. On a failed save, the target takes Psychic damage equal to 1d10 plus your spellcasting ability modifier and is cursed for the duration. On a successful save, it takes half as much damage only. Until the curse ends, the target takes 1d10 Psychic damage at the start of each of its turns. It repeats the save at the end of each of its turns, ending the curse on a success.\nUsing a Higher-Level Spell Slot. The spell's initial damage increases by 1d10 for each spell slot level above 1."},

	{Name: "Void Eruption", Level: 5, School: "Necromancy",
		CastingTime: "1 Bonus Action", Range: "120 feet", Components: []string{"V"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Priest (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "Shadowy Void energy erupts in a 20-foot-radius Sphere centered on a point you choose within range. Each creature in the Sphere makes a Constitution saving throw, taking 5d6 Necrotic damage on a failed save or half as much damage on a successful one. At the same time, you take on a form of Void that grants you the following benefits for the duration:\nVoid Bolt. As a Bonus Action on your turn, you can hurl a bolt of Void energy at a creature within 60 feet of yourself. Make a ranged spell attack; on a hit, the target takes Necrotic damage equal to 2d6 plus your spellcasting ability modifier.\nVoid Stealth. While you are in an area of Dim Light or Darkness, you have the Invisible condition."},

	// ─────────────────────────────────────────────────────────
	// WARLOCK (WoW)  —  base class: Warlock
	// ─────────────────────────────────────────────────────────

	{Name: "Curse of Agony", Level: 2, School: "Necromancy",
		CastingTime: "1 Action", Range: "30 feet", Components: []string{"V", "S"},
		Duration: "1 minute",
		Classes:  []string{"Warlock (WoW)"},
		Source:   "World of Warcraft Gameplay Expansion",
		Description: "You curse one creature within range with excruciating pain. The target makes a Constitution saving throw; the spell's damage starts at 1d4 Psychic damage. On a failed save, the target takes the spell's damage, and the spell's damage die increases: from 1d4 to 1d6, 1d6 to 1d8, 1d8 to 1d10, or 1d10 to 1d12 (the maximum). On a successful save, the target takes the spell's damage, and the effect ends. The target repeats the save at the end of each of its turns."},

	{Name: "Hand of Gul'dan", Level: 3, School: "Conjuration",
		CastingTime: "1 Action", Range: "120 feet", Components: []string{"V", "S"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Warlock (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "A demonic meteor hurtles from you to a point you choose within range and then erupts. Each creature in a 20-foot-radius Sphere centered on that point makes a Dexterity saving throw, taking 2d8 Fire damage plus 2d8 Necrotic damage on a failed save or half as much damage on a successful one. Demonic spirits resembling fel imps flit about the Sphere for the duration. A creature that enters the Sphere or ends its turn there makes a Dexterity saving throw, taking 1d8 Fire damage plus 1d8 Necrotic damage on a failed save or half as much damage on a successful one. A creature can be affected by this spell only once per turn."},

	{Name: "Rain of Fire", Level: 3, School: "Evocation",
		CastingTime: "1 Action", Range: "120 feet", Components: []string{"V", "S"},
		Duration: "Concentration, up to 1 minute", Concentration: true,
		Classes: []string{"Warlock (WoW)"},
		Source:  "World of Warcraft Gameplay Expansion",
		Description: "Hellfire rains down in a 20-foot-radius, 40-foot-high Cylinder centered on a point within range. Until the spell ends, you can take a Magic action on later turns to move the Cylinder up to 60 feet. When the Cylinder appears, each creature in it makes a Dexterity saving throw, taking 3d8 Fire damage on a failed save or half as much damage on a successful one. A creature also makes this save when the spell's area moves into its space and when it enters the spell's area or ends its turn there. A creature makes this save only once per turn. You have Advantage on spell attack rolls against a creature in the Cylinder, and you deal an extra 1d6 Necrotic damage to the target if you hit.\nUsing a Higher-Level Spell Slot. The Fire damage increases by 1d8 for each spell slot level above 3."},
}
