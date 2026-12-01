package handlers

import (
	"encoding/json"
	"net/http"
)

type RaceTrait struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

type RaceLineage struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

type RaceInfo struct {
	Name         string        `json:"name"`
	Faction      string        `json:"faction"`
	CreatureType string        `json:"creatureType"`
	Size         string        `json:"size"`
	Speed        int           `json:"speed"`
	Description  string        `json:"description"`
	Traits       []RaceTrait   `json:"traits"`
	Lineages     []RaceLineage `json:"lineages,omitempty"`
	Source       string        `json:"source"`
}

func (h *Handler) ListRaces(w http.ResponseWriter, r *http.Request) {
	races := wowRaces()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(races)
}

func wowRaces() []RaceInfo {
	return []RaceInfo{
		{
			Name:         "Dracthyr",
			Faction:      "Alliance or Horde",
			CreatureType: "Dragon",
			Size:         "Medium (~7 ft)",
			Speed:        30,
			Description:  "Created by Neltharion the Earth-Warder, dracthyr blend dragon essence with mortal adaptability. Sealed in magical stasis for nearly twenty millennia, they awakened when Raszageth returned. The five weyrns — Adamant Vigil, Dark Talons, Ebon Scales, Healing Wings, and Obsidian Warders — have each chosen their path.",
			Traits: []RaceTrait{
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light."},
				{Name: "Gliding Wings", Description: "While in natural form and not Incapacitated, subtract up to 100 ft from fall distance when calculating falling damage. Move up to 2 ft horizontally per 1 ft descended."},
				{Name: "Natural Weaponry", Description: "While in natural form, wings and tail are powerful weapons. As a Bonus Action, make an Unarmed Strike to Shove a creature."},
				{Name: "Visage", Description: "As a Magic action, shape-shift into a humanoid visage (appearance chosen at character creation) or back. Doesn't change clothing, equipment, or game statistics."},
				{Name: "Draconic Flight (Level 5)", Description: "As a Bonus Action, leap into the air and gain a Fly Speed equal to your Speed for 10 minutes. Once per Long Rest."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Draenei",
			Faction:      "Alliance",
			CreatureType: "Humanoid",
			Size:         "Medium (over 7 ft)",
			Speed:        30,
			Description:  "Exiled eredar who fled the Burning Legion under Prophet Velen's guidance, the draenei were shepherded by the naaru and devoted themselves to the Holy Light. They arrived on Azeroth via the dimensional ship Exodar and joined the Alliance.",
			Traits: []RaceTrait{
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light."},
				{Name: "Eredar Lineage", Description: "Choose a lineage (Draenei, Krokul, Lightforged, or Man'ari) granting a cantrip, damage type resistance, and spells at levels 3 and 5. Spellcasting ability: Intelligence, Wisdom, or Charisma (chosen at character creation)."},
				{Name: "Heroic Presence", Description: "When you cast a spell granted by your Eredar Lineage and don't have Heroic Inspiration, you gain it. Once per Short or Long Rest."},
			},
			Lineages: []RaceLineage{
				{Name: "Draenei", Description: "Resistance to Necrotic damage; know Spare the Dying cantrip. Level 3: Healing Word. Level 5: Prayer of Healing."},
				{Name: "Krokul (Broken)", Description: "Resistance to Poison damage; know Poison Spray cantrip. Level 3: Ray of Sickness. Level 5: Hold Person. The Krokul are draenei twisted and weakened by the Burning Legion's corruption."},
				{Name: "Lightforged", Description: "Resistance to Radiant damage; know Sacred Flame cantrip. Level 3: Guiding Bolt. Level 5: Aid. Battle-hardened by centuries of war against the Burning Legion alongside the Army of the Light."},
				{Name: "Man'ari (Penitent)", Description: "Resistance to Fire damage; know Fire Bolt cantrip. Level 3: Hellish Rebuke. Level 5: Darkness. Eredar who served the Burning Legion but have repented and seek redemption."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Dwarf",
			Faction:      "Alliance",
			CreatureType: "Humanoid",
			Size:         "Medium (~4–5 ft)",
			Speed:        25,
			Description:  "Descended from earthen titan-forged affected by the curse of flesh, dwarves emerged from Uldaman to settle in Dun Morogh and built the great city of Ironforge. Three clans — Bronzebeard, Dark Iron, and Wildhammer — are represented on the Council of Three Hammers. The Frostborn are an independent clan in Northrend.",
			Traits: []RaceTrait{
				{Name: "Darkvision (120 ft)", Description: "See in darkness up to 120 feet as if it were dim light."},
				{Name: "Dwarven Resilience", Description: "Resistance to Poison damage. Advantage on saves to avoid or end the Poisoned condition."},
				{Name: "Dwarven Toughness", Description: "Your HP maximum increases by 1 at 1st level and by 1 for each subsequent character level."},
				{Name: "Stonecunning", Description: "When you finish a Short or Long Rest, gain Tremorsense 60 ft for 10 minutes while touching the ground. Uses equal to Proficiency Bonus per Long Rest."},
			},
			Lineages: []RaceLineage{
				{Name: "Bronzebeard", Description: "The largest and most traditional of Ironforge's clans, the Bronzebeards ruled the city for over 250 years. Stout warriors and master miners with auburn or brown hair and traditional dwarven values. Visual choice only — all clans share the same traits."},
				{Name: "Dark Iron", Description: "Fire-touched dwarves who served Ragnaros in Blackrock Mountain for over two centuries after their defeat in the War of the Three Hammers. Dark gray or charcoal skin with glowing orange eyes. Now a proud member of the Alliance. Visual choice only — all clans share the same traits."},
				{Name: "Wildhammer", Description: "Storm-blessed gryphon riders of Aerie Peak in the Hinterlands. Rugged and wild in appearance, with ritual tattoos and a loose shamanic tradition. Known for their fierce independence and kinship with the sky. Visual choice only — all clans share the same traits."},
				{Name: "Frostborn", Description: "Cold-adapted dwarves descended from earthen who succumbed to the curse of flesh in Northrend. Pale skin with blue-tinted hues, hardened by arctic conditions. Independent from Ironforge's politics but friendly to their southern kin. Visual choice only — all clans share the same traits."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Earthen",
			Faction:      "Alliance or Horde",
			CreatureType: "Humanoid",
			Size:         "Medium (~4–5 ft)",
			Speed:        30,
			Description:  "Ancient titan-forged who did not succumb to the curse of flesh. Earthen bodies are made from living stone infused with Azerite. They don't need to eat, though consuming certain minerals provides benefits.",
			Traits: []RaceTrait{
				{Name: "Darkvision (120 ft)", Description: "See in darkness up to 120 feet as if it were dim light."},
				{Name: "Azerite Surge", Description: "When you take the Attack action, replace one attack with a 15-ft Cone blast. Allies in Cone regain HP; other creatures make a DEX save (DC 8+CON+PB) or take Radiant damage (same amount). Scales: 1d10 → 2d10 → 3d10 → 4d10 at levels 1/5/11/17. Uses equal to Proficiency Bonus per Long Rest."},
				{Name: "Earthen Resilience", Description: "Resistance to Poison damage. Advantage on saves to avoid or end the Poisoned condition."},
				{Name: "Ingest Minerals", Description: "Don't gain Exhaustion levels from malnutrition."},
				{Name: "Quiet Contemplation", Description: "When you spend Hit Dice during a Short Rest, regain 1 additional HP per Hit Die spent."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Elf",
			Faction:      "Alliance or Horde",
			CreatureType: "Humanoid",
			Size:         "Medium (~6–8 ft)",
			Speed:        30,
			Description:  "Once a unified empire, the elves were shattered by the War of the Ancients. Night elves embraced nature, blood elves survived the Sunwell's destruction, void elves harness shadow, and the nightborne emerged from millennia of Nightwell-fueled isolation. High elves remain with no nation of their own.",
			Traits: []RaceTrait{
				{Name: "Darkvision (60 ft)", Description: "Base elven darkvision — 60 ft. Some lineages (Nightborne, Void Elf) extend this to 120 ft."},
				{Name: "Fey Ancestry", Description: "Advantage on saves to avoid or end the Charmed condition."},
				{Name: "Keen Senses", Description: "Proficiency in the Perception skill."},
				{Name: "Trance", Description: "You don't need to sleep. A Long Rest takes 4 hours if spent in an inactive, motionless state; you retain consciousness."},
				{Name: "Elven Lineage", Description: "Choose one Azerothian lineage below, or the High Elf option from the PHB (Prestidigitation + Detect Magic + Misty Step)."},
			},
			Lineages: []RaceLineage{
				{Name: "Blood Elf (Horde)", Description: "Know Prestidigitation (can swap for different Wizard cantrip after each Long Rest). Level 3: Detect Magic. Level 5: Arcane Vigor. Eyes glow green or gold; survivors of Quel'Thalas who renamed themselves to honor their fallen kindred."},
				{Name: "High Elf (Alliance)", Description: "Know Prestidigitation. Level 3: Detect Magic. Level 5: Misty Step. High elves never joined the blood elves and remain with no nation of their own, wandering Azeroth as wanderers or joining various Alliance factions. Silver or golden hair; blue or green eyes."},
				{Name: "Night Elf (Alliance)", Description: "Proficiency in Stealth. In Dim Light or Darkness, Hide as Bonus Action. Level 3: Longstrider. Level 5: Pass Without Trace. Purple skin, glowing eyes, devoted to druidic ways. Faction: Alliance."},
				{Name: "Nightborne (Horde)", Description: "Darkvision 120 ft. Know Arcane Pulse cantrip (10-ft Emanation, CON save, 1d8 Force + Speed –10 ft). Level 3: Faerie Fire. Level 5: Darkness. Transformed by millennia of Nightwell energy in isolated Suramar. Faction: Horde."},
				{Name: "Void Elf (Alliance)", Description: "Darkvision 120 ft. Know Mind Sliver cantrip. Level 3: Entropic Embrace (Reaction: 1 min — auto-Concentration saves, Lightly Obscured, +1d4 Necrotic or healing once/turn). Level 5: Misty Step. Eyes glow violet; trained by Alleria Windrunner to harness the Void. Faction: Alliance."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Forsaken",
			Faction:      "Horde",
			CreatureType: "Undead",
			Size:         "Medium or Small",
			Speed:        30,
			Description:  "Undead who broke free of the Lich King's control under Sylvanas Windrunner, carving out the Undercity beneath the ruins of Lordaeron. After Sylvanas abandoned them, the Forsaken are led by a Desolate Council. The Holy Light is acutely painful to them.",
			Traits: []RaceTrait{
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light."},
				{Name: "Deathly Endurance", Description: "Resistance to Necrotic damage."},
				{Name: "Everlasting", Description: "No Exhaustion from dehydration, malnutrition, or suffocation. Can't be put to sleep by magic. Long Rest requires only 4 hours of inactive, motionless rest; you retain consciousness."},
				{Name: "Touch of the Grave", Description: "When you deal damage to a creature, roll Proficiency Bonus d4s. Deal extra Necrotic damage equal to the total; regain HP equal to that extra damage. Once per Long Rest."},
				{Name: "Will of the Forsaken", Description: "Advantage on saves to avoid or end the Charmed or Frightened condition."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Gnome",
			Faction:      "Alliance",
			CreatureType: "Humanoid",
			Size:         "Small (~3–4 ft)",
			Speed:        25,
			Description:  "Technological innovators who built the city of Gnomeregan. After losing it to toxic radiation, survivors now shelter with their dwarf cousins while working to reclaim their home. Mechagnomes are gnomes who reversed the curse of flesh, finding the ideal balance between flesh and steel.",
			Traits: []RaceTrait{
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light. (Mechagnomes use their own trait block instead.)"},
				{Name: "Gnomish Cunning", Description: "Advantage on Intelligence, Wisdom, and Charisma saving throws against magic."},
				{Name: "Gnomish Lineage", Description: "Choose Rock Gnome, Forest Gnome, or Mechagnome (see lineages). Rock Gnome is standard; Mechagnome replaces all base gnome traits."},
			},
			Lineages: []RaceLineage{
				{Name: "Rock Gnome", Description: "Know Mending and Prestidigitation cantrips. Tinker: Using artisan's tools, craft a Tiny Clockwork Toy, Fire Starter, or Music Box (1 hour, 10 gp materials). The device stops working after 24 hours or when you use this feature again."},
				{Name: "Forest Gnome", Description: "Know Minor Illusion cantrip. Speak with Animals (always prepared, once per Long Rest without spell slot). Forest gnomes are even more reclusive than their kin and are rarely encountered."},
				{Name: "Mechagnome (Construct)", Description: "Replaces all base gnome traits. Creature Type: Construct. Speed: 30 ft. Built for Success (add 1d4 to any D20 Test after rolling, PB times/LR). Emergency Fail-Safe (Bloodied Reaction: spend Hit Die + regain HP, 1/SR or LR). Mechanical Nature (Poison resist + Advantage vs Paralyzed/Poisoned, no exhaustion from dehydration/malnutrition/suffocation). Sentry's Rest (no sleep, LR in 6 hours). Specialized Design (proficiency in 2 tools)."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Goblin",
			Faction:      "Horde",
			CreatureType: "Humanoid",
			Size:         "Small (~4 ft)",
			Speed:        30,
			Description:  "Created using kaja'mite ore by Keeper Mimiron, goblins were enslaved by Zandalari trolls until they used their own inventions to overthrow them. The Bilgewater Cartel was forced to flee when Deathwing's eruption destroyed Kezan, eventually aligning with the Horde.",
			Traits: []RaceTrait{
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light."},
				{Name: "Fey Ancestry", Description: "Advantage on saves to avoid or end the Charmed condition."},
				{Name: "Fury of the Small", Description: "When you damage a creature larger than yourself, deal extra damage equal to your Proficiency Bonus (same type). Uses equal to Proficiency Bonus per Long Rest; once per turn."},
				{Name: "Nimble Escape", Description: "Take the Disengage or Hide action as a Bonus Action on each of your turns."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Haranir",
			Faction:      "Neutral",
			CreatureType: "Humanoid",
			Size:         "Medium (~7–8 ft)",
			Speed:        30,
			Description:  "Reclusive people dwelling in the magical subterranean forests of Harandar, where the roots of the World Trees grow together. They resemble a cross between night elves and trolls — with tusks, bat-like ears, and grayish-purple skin with patches of fur or sharp quills.",
			Traits: []RaceTrait{
				{Name: "Darkvision (120 ft)", Description: "See in darkness up to 120 feet as if it were dim light."},
				{Name: "Gift of the World Trees", Description: "Proficiency in the Nature and Survival skills."},
				{Name: "Haranir Magic", Description: "Know Druidcraft and Thorn Whip cantrips. At level 3: Entangle (always prepared, once per LR without slot). At level 5: Spike Growth (always prepared, once per LR without slot). Spellcasting ability: Intelligence, Wisdom, or Charisma (chosen at character creation)."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Human",
			Faction:      "Alliance",
			CreatureType: "Humanoid",
			Size:         "Medium (~5–6 ft)",
			Speed:        30,
			Description:  "Descended from vrykul of Northrend, humans formed the Empire of Arathor which split into the Seven Kingdoms. Stormwind stands as the strongest human bastion and heart of the Alliance. The Arathi Empire is a distant branch of mixed human-elf heritage who recently made contact with Azeroth.",
			Traits: []RaceTrait{
				{Name: "Resourceful", Description: "Whenever you finish a Long Rest, you gain Heroic Inspiration."},
				{Name: "Skillful", Description: "You gain proficiency in one skill of your choice."},
				{Name: "Versatile", Description: "Additional Origin feat — by being Human you have unlocked more options in the Origins tab."},
				},
			Lineages: []RaceLineage{
				{Name: "Dalaran", Description: "City of mages, seat of the Kirin Tor. Humans from Dalaran are steeped in arcane tradition and often pursue magical study. Visual/lore choice — same traits as all humans."},
				{Name: "Kul Tiran", Description: "Island nation of skilled sailors and tidesages. Kul Tirans have an affinity with the sea and are known for their stout builds. May choose Child of the Sea as one of their Origin feats. Visual/lore choice."},
				{Name: "Arathi", Description: "The Arathi Empire descends from a mixed human-elf bloodline and recently made contact with Azeroth. May choose Arathi Heritage as one of their Origin feats. Visual/lore choice."},
				{Name: "Stormwind", Description: "The heart of the Alliance and greatest human kingdom on Azeroth. Stormwind humans are proud and resilient, forged by the wars against the Horde. May choose Will to Survive as one of their Origin feats. Visual/lore choice."},
				{Name: "Stromgarde", Description: "Ancient city-state in the Arathi Highlands, restored after long years of ruin. Warriors of Stromgarde are fierce and disciplined. May choose Will to Survive as one of their Origin feats. Visual/lore choice."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Orc",
			Faction:      "Horde",
			CreatureType: "Humanoid",
			Size:         "Medium (~6–7 ft)",
			Speed:        30,
			Description:  "Orcs originate from Draenor. Originally shamanistic, they were corrupted by Kil'jaeden through demon blood, turning their skin green. Under Warchief Thrall they broke free, claiming the wastelands of Durotar. Mag'har orcs were never touched by fel magic and retain their original brown or gray skin.",
			Traits: []RaceTrait{
				{Name: "Adrenaline Rush", Description: "Take the Dash action as a Bonus Action; regain HP equal to your Proficiency Bonus (can't use this if you're at 0 HP). Uses equal to Proficiency Bonus per Long Rest."},
				{Name: "Darkvision (120 ft)", Description: "See in darkness up to 120 feet as if it were dim light."},
				{Name: "Relentless Endurance", Description: "When reduced to 0 HP but not killed outright, drop to 1 HP instead. Once per Long Rest."},
			},
			Lineages: []RaceLineage{
				{Name: "Green Orc", Description: "Orcs corrupted by Kil'jaeden's demon blood, whose skin was turned green by fel magic. Now free of demonic corruption under Thrall's leadership, though they retain their green skin. The most common orcish heritage in Durotar and Orgrimmar."},
				{Name: "Mag'har Orc", Description: "Uncorrupted orcs who never drank demon blood. Retain original brown or gray skin and preserve ancient shamanistic traditions from before the Burning Legion's intervention. 'Mag'har' means 'uncorrupted' in Orcish. Visual/lore choice — same traits as standard orcs."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Pandaren",
			Faction:      "Alliance or Horde",
			CreatureType: "Humanoid",
			Size:         "Medium (~6–7 ft)",
			Speed:        30,
			Description:  "Ancient people bonded with the August Celestials. After overthrowing mogu oppressors, their empire was hidden in magical mist for ten thousand years. Some pandaren live on the Wandering Isle — the back of a giant sea turtle named Shen-zin Su. Huojin (Horde) and Tushui (Alliance) are the two philosophical sects.",
			Traits: []RaceTrait{
				{Name: "Bouncy", Description: "Resistance to Bludgeoning damage from falling."},
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light."},
				{Name: "Inner Peace", Description: "When spending Hit Dice after a Short Rest, regain 1 additional HP per Hit Die spent."},
				{Name: "Quaking Palm", Description: "When you hit a creature with a melee attack on your turn, your movement doesn't provoke Opportunity Attacks from that creature until the end of your turn."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Tauren",
			Faction:      "Horde",
			CreatureType: "Humanoid",
			Size:         "Medium (~8–9 ft)",
			Speed:        30,
			Description:  "Descended from the yaungol, the tauren were shaped by magic near the Well of Eternity. Chieftain Cairne Bloodhoof allied with Thrall to claim Mulgore. Highmountain tauren bear moose-like antlers, a blessing of Cenarius. Taunka are ancient yaungol descendants who adapted to Northrend's harsh climate.",
			Traits: []RaceTrait{
				{Name: "Horns", Description: "When you hit with an Unarmed Strike and deal damage, you can deal Piercing damage equal to 1d6 + Strength modifier instead of normal Unarmed Strike damage."},
				{Name: "Goring Rush", Description: "Immediately after taking the Dash action and moving at least 20 ft, make one Unarmed Strike as a Bonus Action."},
				{Name: "Hammering Horns", Description: "Immediately after hitting a creature with a melee attack as part of the Attack action, use a Bonus Action to Shove that target (must be within 5 ft). When shoving this way, push the target up to 10 ft instead of 5 ft."},
				{Name: "Tauren Lineage", Description: "Choose one lineage from the options below. Saving throw DC (if any) = 8 + STR/CON/WIS modifier (choose when selecting lineage) + Proficiency Bonus."},
			},
			Lineages: []RaceLineage{
				{Name: "Mulgore Tauren", Description: "War Stomp: When you take the Attack action, replace one attack with a magically empowered stomp. Creatures in a 5-ft Emanation make a CON save or are Stunned until end of your current turn. Can't use while Prone, flying, climbing, or swimming."},
				{Name: "Highmountain Tauren", Description: "Bull Rush: As an action, move up to your Speed without provoking Opportunity Attacks, moving through other creatures' spaces. Medium or smaller creatures whose space you enter make a STR save or take Bludgeoning damage equal to PB + STR modifier and fall Prone. Once per turn."},
				{Name: "Taunka", Description: "+1 bonus to AC; Resistance to Cold damage. Taunka are ancient yaungol descendants who adapted to the harsh arctic conditions of Northrend, with shamans who wrest power from hostile elemental forces."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Troll",
			Faction:      "Horde",
			CreatureType: "Humanoid",
			Size:         "Medium (~7 ft)",
			Speed:        30,
			Description:  "Among Azeroth's oldest peoples, trolls established great empires (Zandalar, Amani, Gurubashi, Drakkari). The Darkspear tribe joined Thrall's Horde, while the Zandalari joined under Queen Talanji. Forest trolls (Amani) recently allied with blood elves. Skin tones vary: jungle trolls are green/purple, forest trolls are green, ice trolls are blue/white, Zandalari are green/blue/gray/black.",
			Traits: []RaceTrait{
				{Name: "Bloodied Frenzy", Description: "While Bloodied (at or below half HP), you have Advantage on attack rolls."},
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light."},
				{Name: "Troll Healing", Description: "When spending Hit Dice after a Short Rest, regain HP equal to the maximum roll of the dice plus Constitution modifier (instead of rolling)."},
				{Name: "Troll Lineage", Description: "Choose one lineage from the options below — each reflects a different troll tribe."},
			},
			Lineages: []RaceLineage{
				{Name: "Amani Troll", Description: "Whenever you spend Heroic Inspiration, you regain 1 expended Hit Point Die. Forest trolls of Zul'Aman, former bitter enemies of the high elves of Quel'Thalas, now forging an uneasy alliance with the blood elves against Void threats."},
				{Name: "Darkspear Troll", Description: "When you take the Dash action, Difficult Terrain composed of ice, rubble, snow, or undergrowth doesn't cost you extra movement until the end of your turn. The Darkspear tribe joined Thrall's Horde after being driven from Stranglethorn, settling on the Echo Isles off the coast of Durotar."},
				{Name: "Zandalari Troll", Description: "If you roll a 1 on the d20 for a D20 Test, you gain Heroic Inspiration at the end of the current turn. The ancient Zandalari Empire — from which all trolls descend — joined the Horde under Queen Talanji. Warriors ride mighty dinosaurs into battle."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Vulpera",
			Faction:      "Horde",
			CreatureType: "Humanoid",
			Size:         "Small (~4–5 ft)",
			Speed:        30,
			Description:  "Small fox-like people native to the deserts of Vol'dun, vulpera travel in close-knit caravans, scavenging across the dunes. Despite their small stature, they are fierce and cunning. Long terrorized by the serpentine sethrak, the vulpera allied with the Horde after the Fourth War.",
			Traits: []RaceTrait{
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light."},
				{Name: "Fire Resistance", Description: "Resistance to Fire damage."},
				{Name: "Nose for Trouble", Description: "The first time you take damage after rolling Initiative, reduce it by your character level (minimum 0)."},
				{Name: "Vulpera Nimbleness", Description: "Move through the space of any creature that is a size larger than you. You can't stop in that space."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
		{
			Name:         "Worgen",
			Faction:      "Alliance",
			CreatureType: "Humanoid",
			Size:         "Medium (4–7 ft)",
			Speed:        30,
			Description:  "The worgen curse originated among night elf druids who adopted a bestial pack form inspired by Goldrinn. The curse spread to Gilneas when Archmage Arugal summoned worgen to fight the Scourge. Night elf druids taught Gilneans the Ritual of Balance to control their transformation.",
			Traits: []RaceTrait{
				{Name: "Darkflight", Description: "As a Bonus Action, shape-shift into a more bestial appearance for 1 minute (or revert as Bonus Action). On entering: gain Temp HP equal to 2×Proficiency Bonus. Uses equal to Proficiency Bonus per Long Rest. Benefits while in bestial form: Speed +10 ft, Reactive Movement (Reaction: move 10 ft when creature ends turn within 5 ft, no OA), Resistance to Necrotic damage."},
				{Name: "Darkvision (60 ft)", Description: "See in darkness up to 60 feet as if it were dim light."},
				{Name: "Instinctual Shift", Description: "When you roll Initiative while you have one or more Darkflight uses remaining, you can immediately use it to shape-shift (no action required)."},
			},
			Source: "World of Warcraft Gameplay Expansion",
		},
	}
}
