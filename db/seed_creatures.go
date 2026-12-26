package db

import "database/sql"

type seedCreature struct {
	id, name, cr, typeName, speed    string
	saveBonuses, attacks, features   string
	maxHp, ac                        int
	strS, dexS, conS, intS, wisS, chaS int
	isBoss                           bool
}

func SeedCreatures(database *sql.DB) error {
	seeds := []seedCreature{
		// ── Standard Enemies ──────────────────────────────────────────────────
		{
			id: "seed-orc-warrior-lv3", name: "Orc Warrior", cr: "1/2", typeName: "Humanoid (Orc)",
			speed: "30 ft.", maxHp: 15, ac: 13,
			strS: 16, dexS: 12, conS: 16, intS: 7, wisS: 10, chaS: 8,
			saveBonuses: `{}`,
			attacks: `[
				{"name":"Greataxe","toHit":5,"damage":"1d12+3","damageType":"slashing"}
			]`,
			features: `TRAITS
Aggressive. As a Bonus Action, the warrior can move up to its speed toward a hostile creature it can see.

ACTIONS
Greataxe. Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 9 (1d12+3) slashing damage.`,
			isBoss: false,
		},
		{
			id: "seed-orc-shaman-lv3", name: "Orc Shaman", cr: "1", typeName: "Humanoid (Orc)",
			speed: "30 ft.", maxHp: 22, ac: 12,
			strS: 10, dexS: 10, conS: 12, intS: 10, wisS: 15, chaS: 11,
			saveBonuses: `{"wis":4,"con":3}`,
			attacks: `[
				{"name":"Totem Strike","toHit":2,"damage":"1d6","damageType":"bludgeoning","notes":"+1d4 thunder (spiritual charge)"}
			]`,
			features: `TRAITS
Spellcasting. 3rd-level caster. Spellcasting ability: Wisdom (spell save DC 12, +4 to hit).
  Cantrips (at will): Poison Spray (1d12 poison, DC 12 CON), Thunderclap (5 ft. burst, DC 12 CON, 1d6 thunder)
  1st level (3 slots): Healing Word, Thunderwave, Earth Tremor
  2nd level (2 slots): Earthbind, Hold Person

ACTIONS
Totem Strike (Quarterstaff). Melee Weapon Attack: +2 to hit, reach 5 ft. Hit: 3 (1d6) bludgeoning + 2 (1d4) thunder.
Thunderwave (1st-level slot). Each creature in a 15-ft. cube: DC 12 CON save or 2d8 thunder damage + pushed 10 ft. Success: half, no push.
Earth Tremor (1st-level slot). Each creature in 10-ft. radius: DC 12 DEX save or 1d6 bludgeoning + prone (if on ground).

BONUS ACTIONS
Healing Word (1st-level slot). One creature within 60 ft. regains 1d4+2 hit points.`,
			isBoss: false,
		},
		{
			id: "seed-human-fighter-lv3", name: "Human Fighter", cr: "1", typeName: "Humanoid (Human)",
			speed: "30 ft.", maxHp: 20, ac: 16,
			strS: 15, dexS: 10, conS: 14, intS: 10, wisS: 11, chaS: 10,
			saveBonuses: `{"str":4,"con":4}`,
			attacks: `[
				{"name":"Longsword","toHit":4,"damage":"1d8+2","damageType":"slashing","notes":"or 1d10+2 two-handed"},
				{"name":"Shield Bash","toHit":4,"damage":"1d4+2","damageType":"bludgeoning","notes":"DC 12 STR or pushed 5 ft. + speed -10 ft."}
			]`,
			features: `TRAITS
Battle Discipline. The fighter does not provoke opportunity attacks when using Disengage.

ACTIONS
Longsword. Melee Weapon Attack: +4 to hit, reach 5 ft. Hit: 7 (1d8+2) slashing, or 8 (1d10+2) two-handed.
Shield Bash. Melee Weapon Attack: +4 to hit, reach 5 ft. Hit: 4 (1d4+2) bludgeoning. Target: DC 12 STR save or pushed 5 ft. and speed -10 ft. until start of fighter's next turn.

BONUS ACTIONS
Second Wind (1/combat). The fighter regains 1d10+1 hit points.

REACTIONS
Parry. When hit by a melee attack the fighter can see, reduce the damage by 1d6+2 (must be wielding a melee weapon).`,
			isBoss: false,
		},
		{
			id: "seed-dwarf-marksman-lv3", name: "Dwarf Marksman", cr: "1", typeName: "Humanoid (Dwarf)",
			speed: "25 ft.", maxHp: 19, ac: 14,
			strS: 10, dexS: 15, conS: 16, intS: 11, wisS: 12, chaS: 9,
			saveBonuses: `{"dex":4,"con":5}`,
			attacks: `[
				{"name":"Flintlock Rifle","toHit":4,"damage":"2d6+2","damageType":"piercing","notes":"range 80/320 ft., reload as bonus action"},
				{"name":"Bayonet","toHit":2,"damage":"1d6+1","damageType":"piercing"}
			]`,
			features: `TRAITS
Dwarven Resilience. Advantage on saving throws against poison.
Marksman's Eye. Ignores the long range penalty on ranged attack rolls.
Damage Resistances: Poison.

ACTIONS
Flintlock Rifle. Ranged Weapon Attack: +4 to hit, range 80/320 ft. Hit: 9 (2d6+2) piercing. Fires once per action; reloading takes a bonus action.
Bayonet. Melee Weapon Attack: +2 to hit, reach 5 ft. Hit: 4 (1d6+1) piercing.

BONUS ACTIONS
Steady Aim. Speed becomes 0 until end of turn; gain advantage on next ranged attack roll before end of turn.`,
			isBoss: false,
		},

		// ── Bosses ────────────────────────────────────────────────────────────
		{
			id: "seed-matthias-shaw-lv3", name: "Matthias Shaw", cr: "4", typeName: "Humanoid (Human)",
			speed: "35 ft.", maxHp: 65, ac: 16,
			strS: 10, dexS: 18, conS: 14, intS: 15, wisS: 13, chaS: 14,
			saveBonuses: `{"dex":6,"int":4}`,
			attacks: `[
				{"name":"Shortsword ×2 (Multiattack)","toHit":6,"damage":"1d6+4","damageType":"piercing","notes":"+1d6 poison, DC 13 CON or Poisoned"},
				{"name":"Shadow Step","toHit":6,"damage":"1d6+4","damageType":"piercing","notes":"Recharge 5–6, teleport 30 ft., attack with advantage, +1d6 poison"}
			]`,
			features: `TRAITS
Sneak Attack (3d6). Once per turn, +10 (3d6) damage with finesse or ranged weapon when advantaged or ally within 5 ft. of target.
Cunning Action. Bonus action: Dash, Disengage, or Hide.
Evasion. DEX save for half → no damage on success, half on fail.
Uncanny Dodge (Reaction). Halve damage from one attack Shaw can see per round.
Poisoned Blade. Attacks deal extra 1d6 poison. Target: DC 13 CON save or Poisoned until end of its next turn.
Legendary Resistance (1/Day). Can succeed on a failed saving throw.
Damage Immunities: Poison.

ACTIONS
Multiattack. Shaw makes two Shortsword attacks.
Shortsword. Melee Weapon Attack: +6 to hit, reach 5 ft. Hit: 7 (1d6+4) piercing + 3 (1d6) poison.
Shadow Step (Recharge 5–6). Teleport up to 30 ft. to unoccupied space in dim light or darkness. Make one Shortsword attack with advantage against a creature within 5 ft.
SI:7 Contingency (1/Day). A hidden Human Fighter (12 HP) appears within 10 ft. at the start of Shaw's next turn, acting immediately after him.

BONUS ACTIONS
Cunning Action. Dash, Disengage, or Hide.

LEGENDARY ACTIONS (1/round, end of another creature's turn)
Sidestep. Move up to half speed without provoking opportunity attacks.
Quick Scan. Perception check; on 15+ automatically learn positions of hidden creatures within 30 ft.
Poison Strike (costs 2). One Shortsword attack; on hit, poison save DC becomes 15.`,
			isBoss: true,
		},
		{
			id: "seed-rexxar-lv3", name: "Rexxar", cr: "5", typeName: "Humanoid (Half-Orc)",
			speed: "35 ft.", maxHp: 90, ac: 16,
			strS: 20, dexS: 13, conS: 18, intS: 11, wisS: 15, chaS: 12,
			saveBonuses: `{"str":7,"con":6}`,
			attacks: `[
				{"name":"Hand Axe ×2 (Multiattack)","toHit":7,"damage":"1d6+5","damageType":"slashing"},
				{"name":"Hand Axe (thrown)","toHit":7,"damage":"1d6+5","damageType":"slashing","notes":"range 20/60 ft."},
				{"name":"Bestial Fury","toHit":7,"damage":"1d6+5+1d6","damageType":"slashing","notes":"Recharge 5–6, two axe attacks + Misha Maul, +1d6 slashing until end of next turn"}
			]`,
			features: `TRAITS
Relentless (1/Combat). When reduced to 0 HP, DC 10 CON save → drop to 1 HP instead.
Spirit Bond. When Misha hits a creature, Rexxar gains 4 (1d6+1) temporary HP (new replaces old).
Dual Wielder. Adds STR modifier to off-hand axe damage rolls.
Primal Ferocity. Melee attacks score critical hits on a roll of 19 or 20.
Damage Resistances (while raging): Bludgeoning, Piercing, and Slashing from non-magical weapons.

ACTIONS
Multiattack. Two Hand Axe attacks, or forgo one to command Misha (Claws).
Hand Axe (melee). Melee Weapon Attack: +7 to hit, reach 5 ft. Hit: 8 (1d6+5) slashing.
Hand Axe (thrown). Ranged Weapon Attack: +7 to hit, range 20/60 ft. Hit: 8 (1d6+5) slashing.
Bestial Fury (Recharge 5–6). Two Hand Axe attacks + command Misha to Maul. Each axe attack deals +1d6 slashing until end of Rexxar's next turn.

BONUS ACTIONS
Command Misha. Misha takes the Attack action (Claws + Bite multiattack).
Spirit Mend (1/Combat). Misha regains 2d6+4 hit points.

REACTIONS
Pack Defense. When Misha would be hit by an attack and Rexxar is within 5 ft., the attack targets Rexxar instead (uses his AC and HP).`,
			isBoss: true,
		},
		{
			id: "seed-misha-lv3", name: "Misha (Brown Bear)", cr: "1", typeName: "Beast",
			speed: "40 ft., Climb 30 ft.", maxHp: 34, ac: 11,
			strS: 19, dexS: 10, conS: 16, intS: 2, wisS: 13, chaS: 7,
			saveBonuses: `{}`,
			attacks: `[
				{"name":"Claws","toHit":6,"damage":"2d6+4","damageType":"slashing"},
				{"name":"Bite","toHit":6,"damage":"2d6+4","damageType":"piercing"},
				{"name":"Maul (Bestial Fury)","toHit":6,"damage":"2d6+4","damageType":"piercing","notes":"DC 14 STR or Prone; free Bite if target is prone"}
			]`,
			features: `TRAITS
Companion Bond. Only acts when Rexxar commands her (Bonus Action) or Bestial Fury is triggered. If Rexxar is killed or incapacitated, Misha acts freely each round with full Multiattack, attacks the creature that last damaged Rexxar, and her attack rolls have advantage.

ACTIONS
Multiattack. One Claws attack and one Bite attack.
Claws. Melee Weapon Attack: +6 to hit, reach 5 ft. Hit: 11 (2d6+4) slashing.
Bite. Melee Weapon Attack: +6 to hit, reach 5 ft. Hit: 11 (2d6+4) piercing.
Maul (via Bestial Fury). Target: DC 14 STR save or Prone. If prone, Misha makes a free Bite attack against it.`,
			isBoss: true,
		},

		// ── Worgen & Undead (Lv4 Encounter) ──────────────────────────────────
		{
			id: "seed-worgen-standard", name: "Worgen", cr: "1", typeName: "Humanoid (Worgen)",
			speed: "35 ft.", maxHp: 22, ac: 13,
			strS: 16, dexS: 15, conS: 14, intS: 8, wisS: 11, chaS: 8,
			saveBonuses: `{}`,
			attacks: `[
				{"name":"Claws","toHit":5,"damage":"2d4+3","damageType":"slashing","notes":"DC 12 STR or knocked prone"},
				{"name":"Bite","toHit":5,"damage":"1d6+3","damageType":"piercing"}
			]`,
			features: `TRAITS
Pack Tactics. The worgen has advantage on attack rolls against a creature if at least one ally is within 5 ft. of the creature and not incapacitated.
Darkvision 60 ft.

ACTIONS
Multiattack. The worgen makes one Claws attack and one Bite attack.
Claws. Melee Weapon Attack: +5 to hit, reach 5 ft. Hit: 8 (2d4+3) slashing. Target: DC 12 STR save or knocked prone.
Bite. Melee Weapon Attack: +5 to hit, reach 5 ft. Hit: 7 (1d6+3) piercing.

BONUS ACTIONS
Darkflight. The worgen moves up to its speed without provoking opportunity attacks.`,
			isBoss: false,
		},
		{
			id: "seed-undead-ghoul", name: "Undead Ghoul", cr: "1", typeName: "Undead",
			speed: "30 ft.", maxHp: 22, ac: 12,
			strS: 13, dexS: 15, conS: 10, intS: 7, wisS: 10, chaS: 6,
			saveBonuses: `{}`,
			attacks: `[
				{"name":"Claws","toHit":4,"damage":"2d4+2","damageType":"slashing","notes":"DC 10 CON or Paralyzed until end of its next turn"},
				{"name":"Bite","toHit":4,"damage":"2d6+2","damageType":"piercing","notes":"+2d6 piercing vs prone or incapacitated target"}
			]`,
			features: `TRAITS
Undead. Immune to poison damage, the poisoned condition, charmed, and exhaustion. Darkvision 60 ft.
Undead Fortitude (1/Day). When damage reduces the ghoul to 0 HP, it makes a CON save (DC = 5 + damage dealt), unless the damage is radiant or from a critical hit. On success, it drops to 1 HP instead.

ACTIONS
Claws. Melee Weapon Attack: +4 to hit, reach 5 ft. Hit: 7 (2d4+2) slashing. Target: DC 10 CON save or Paralyzed until end of its next turn.
Bite. Melee Weapon Attack: +4 to hit, reach 5 ft. Hit: 9 (2d6+2) piercing. If the target is prone or incapacitated, the attack deals an extra 7 (2d6) piercing damage.`,
			isBoss: false,
		},
		{
			id: "seed-withered-specter", name: "Withered Specter", cr: "2", typeName: "Undead",
			speed: "0 ft., fly 50 ft. (hover)", maxHp: 28, ac: 12,
			strS: 1, dexS: 14, conS: 11, intS: 10, wisS: 10, chaS: 11,
			saveBonuses: `{}`,
			attacks: `[
				{"name":"Life Drain","toHit":4,"damage":"3d6","damageType":"necrotic","notes":"DC 10 CON or HP max reduced by damage; specter regains HP equal to half damage dealt"}
			]`,
			features: `TRAITS
Incorporeal Movement. The specter can move through creatures and objects as if they were difficult terrain. It takes 5 (1d10) force damage if it ends its turn inside an object.
Sunlight Sensitivity. The specter has disadvantage on attack rolls and Perception checks in direct sunlight.
Damage Resistances: Acid, fire, lightning, thunder; bludgeoning, piercing, and slashing from nonmagical attacks.
Damage Immunities: Cold, necrotic, poison.
Condition Immunities: Exhaustion, frightened, grappled, paralyzed, petrified, poisoned, prone, restrained.

ACTIONS
Life Drain. Melee Spell Attack: +4 to hit, reach 5 ft. Hit: 10 (3d6) necrotic. Target: DC 10 CON save or its HP maximum is reduced by the damage dealt until it finishes a Long Rest. The specter regains HP equal to half the damage dealt. The target dies if its HP maximum is reduced to 0.`,
			isBoss: false,
		},
		{
			id: "seed-moonmaw-boss", name: "Moonmaw", cr: "5", typeName: "Humanoid (Worgen)",
			speed: "40 ft.", maxHp: 95, ac: 15,
			strS: 20, dexS: 16, conS: 18, intS: 10, wisS: 13, chaS: 14,
			saveBonuses: `{"str":7,"con":6,"wis":3}`,
			attacks: `[
				{"name":"Claws + Bite (Multiattack)","toHit":7,"damage":"2d6+5","damageType":"slashing","notes":"Claws: 2d6+5 slashing; Bite: 2d8+5 piercing, DC 15 STR or Grappled (escape DC 15)"},
				{"name":"Savage Leap","toHit":0,"damage":"3d10+5","damageType":"bludgeoning","notes":"Recharge 5–6; leap up to 20 ft., DC 15 STR or knocked prone + free Claw attack; half damage on success"}
			]`,
			features: `TRAITS
Legendary Resistance (1/Day). When Moonmaw fails a saving throw, it can choose to succeed instead.
Pack Leader. Allied worgen and beasts within 30 ft. have advantage on attack rolls against creatures Moonmaw can see.
Relentless (1/Combat). When damage would reduce Moonmaw to 0 HP, DC 14 CON save → drop to 1 HP instead.
Darkvision 60 ft.

ACTIONS
Multiattack. Moonmaw makes one Claws attack and one Bite attack.
Claws. Melee Weapon Attack: +7 to hit, reach 5 ft. Hit: 12 (2d6+5) slashing.
Bite. Melee Weapon Attack: +7 to hit, reach 5 ft. Hit: 14 (2d8+5) piercing. Target: DC 15 STR save or Grappled (escape DC 15).
Savage Leap (Recharge 5–6). Moonmaw leaps up to 20 ft. toward a target. That target makes a DC 15 STR save. Fail: 21 (3d10+5) bludgeoning + knocked prone. Success: half damage only. Moonmaw then makes one free Claw attack against the target.

BONUS ACTIONS
Darkflight. Moonmaw moves up to its speed without provoking opportunity attacks.
Howl (1/Day). All creatures within 30 ft. that can hear Moonmaw must make a DC 13 WIS save or be Frightened of Moonmaw until the end of their next turn.

REACTIONS
Feral Counter. When Moonmaw takes damage from a melee attack, it makes one Claw attack against the attacker (if within 5 ft.).`,
			isBoss: true,
		},
		{
			id: "seed-plaguebringer-hallorn", name: "PlagueBringer Hallorn", cr: "5", typeName: "Humanoid (Human)",
			speed: "30 ft.", maxHp: 82, ac: 13,
			strS: 10, dexS: 14, conS: 14, intS: 17, wisS: 13, chaS: 11,
			saveBonuses: `{"int":6,"wis":4,"con":5}`,
			attacks: `[
				{"name":"Chill Touch","toHit":6,"damage":"2d8","damageType":"necrotic","notes":"range 120 ft.; target cannot regain HP until start of Hallorn's next turn"},
				{"name":"Inflict Wounds (1st)","toHit":6,"damage":"3d10","damageType":"necrotic","notes":"melee; upcast: +1d10 per slot level above 1st"},
				{"name":"Vampiric Touch (3rd, Conc.)","toHit":6,"damage":"3d6","damageType":"necrotic","notes":"melee; Hallorn regains HP equal to half damage; re-use each turn as action"}
			]`,
			features: `TRAITS
Legendary Resistance (1/Day). When Hallorn fails a saving throw, he can choose to succeed instead.
Spellcasting. 7th-level caster. INT-based (spell save DC 14, +6 to hit).
  Cantrips (at will): Chill Touch, Poison Spray (1d12 poison, DC 14 CON)
  1st level (4 slots): Inflict Wounds, Ray of Sickness, False Life
  2nd level (3 slots): Ray of Enfeeblement, Blindness/Deafness, Web
  3rd level (2 slots): Animate Dead, Fear, Vampiric Touch
Undead Thralls. At the start of combat, two Undead Ghouls are already animated under Hallorn's control. If both are destroyed, Hallorn can use Animate Dead (3rd-level slot) to raise new ones from nearby corpses.
Plague Aura. Any creature that starts its turn within 5 ft. of Hallorn must make a DC 13 CON save or take 3 (1d6) poison damage.

ACTIONS
Multiattack. Hallorn uses Chill Touch and casts one spell, or uses Vampiric Touch twice (while concentrating).
Chill Touch. Ranged Spell Attack: +6 to hit, range 120 ft. Hit: 9 (2d8) necrotic. Target cannot regain HP until start of Hallorn's next turn.
Inflict Wounds (1st-level slot). Melee Spell Attack: +6 to hit, reach 5 ft. Hit: 16 (3d10) necrotic. 2nd-level: 4d10. 3rd-level: 5d10.
Ray of Sickness (1st-level slot). Ranged Spell Attack: +6 to hit, range 60 ft. Hit: 9 (2d8) poison. Target: DC 14 CON save or Poisoned until end of its next turn.
Fear (3rd-level slot). 30-ft. cone. DC 14 WIS save or Frightened for 1 minute (must use movement to get as far away as possible; repeat save at end of each turn).
Vampiric Touch (3rd-level slot, Concentration). Melee Spell Attack: +6 to hit, reach 5 ft. Hit: 10 (3d6) necrotic. Hallorn regains HP equal to half the damage dealt. While concentrating, can re-cast as an action each turn.
Animate Dead (3rd-level slot). Hallorn animates up to 2 Undead Ghouls from nearby corpses within 10 ft.

BONUS ACTIONS
Dark Bargain (1/Day). Hallorn loses 15 HP and a friendly undead within 30 ft. regains 15 HP.`,
			isBoss: true,
		},

		// ── Infinite Dragonflight ──────────────────────────────────────────────
		{
			id: "seed-infinite-whelp", name: "Infinite Whelp", cr: "1/2", typeName: "Small Dragon",
			speed: "30 ft., fly 60 ft.", maxHp: 16, ac: 13,
			strS: 12, dexS: 14, conS: 13, intS: 8, wisS: 10, chaS: 9,
			saveBonuses: `{}`,
			attacks: `[
				{"name":"Bite","toHit":5,"damage":"1d8+3","damageType":"piercing","notes":"Time Bite: target has disadvantage on its next attack roll"},
				{"name":"Sand Breath","toHit":0,"damage":"2d6","damageType":"force","notes":"Recharge 6; 15-ft cone, DC 12 CON or speed halved until end of next turn; half damage on success"}
			]`,
			features: `TRAITS
Small Dragon. The whelp can fly at 60 ft.

ACTIONS
Bite. Melee Weapon Attack: +5 to hit, reach 5 ft. Hit: 7 (1d8+3) piercing. Time Bite: the target has disadvantage on its next attack roll.
Sand Breath (Recharge 6). 15-foot cone. DC 12 CON save. On failure: 7 (2d6) force damage + speed halved until end of its next turn. On success: half damage only.`,
			isBoss: false,
		},
		{
			id: "seed-infinite-dragonspawn", name: "Infinite Dragonspawn", cr: "2", typeName: "Medium Dragon",
			speed: "30 ft.", maxHp: 45, ac: 15,
			strS: 16, dexS: 12, conS: 14, intS: 10, wisS: 10, chaS: 10,
			saveBonuses: `{}`,
			attacks: `[
				{"name":"Halberd ×2 (Multiattack)","toHit":5,"damage":"1d10+3","damageType":"slashing","notes":"reach 10 ft."},
				{"name":"Temporal Step","toHit":0,"damage":"—","damageType":"—","notes":"1/day; Bonus Action teleport up to 30 ft. (Misty Step)"}
			]`,
			features: `ACTIONS
Multiattack. The dragonspawn makes two Halberd attacks.
Halberd. Melee Weapon Attack: +5 to hit, reach 10 ft. Hit: 8 (1d10+3) slashing.

BONUS ACTIONS
Temporal Step (1/Day). As Misty Step — teleport up to 30 ft. to an unoccupied space it can see.`,
			isBoss: false,
		},
		{
			id: "seed-infinite-saboteur", name: "Infinite Saboteur", cr: "3", typeName: "Medium Dragon",
			speed: "30 ft.", maxHp: 55, ac: 14,
			strS: 12, dexS: 16, conS: 14, intS: 14, wisS: 12, chaS: 15,
			saveBonuses: `{}`,
			attacks: `[
				{"name":"Sand Dagger ×2 (Multiattack)","toHit":6,"damage":"1d4+4","damageType":"piercing","notes":"+2d6 necrotic"}
			]`,
			features: `TRAITS
Change Shape. Can take the form of any Medium humanoid it has seen, including a PC. DC 16 Insight to see through the disguise.

ACTIONS
Multiattack. The saboteur makes two Sand Dagger attacks.
Sand Dagger. Melee Weapon Attack: +6 to hit, reach 5 ft. Hit: 6 (1d4+4) piercing + 7 (2d6) necrotic.

REACTIONS
Time Slip (1/Day). When reduced below half HP, it immediately teleports up to 60 ft. to an unoccupied space it can see (no action required).`,
			isBoss: false,
		},
		{
			id: "seed-infinite-chronomancer", name: "Infinite Chronomancer", cr: "4", typeName: "Medium Dragon",
			speed: "30 ft.", maxHp: 60, ac: 13,
			strS: 10, dexS: 12, conS: 13, intS: 16, wisS: 14, chaS: 13,
			saveBonuses: `{"int":5,"wis":4}`,
			attacks: `[
				{"name":"Sand Bolt","toHit":6,"damage":"2d8","damageType":"force","notes":"range 120 ft."}
			]`,
			features: `TRAITS
Spellcasting. INT-based (spell save DC 14).
  Slow (1/day)
  Haste (1/day, cast on an ally)

ACTIONS
Sand Bolt. Ranged Spell Attack: +6 to hit, range 120 ft. Hit: 9 (2d8) force.

REACTIONS
Rewind (1/Day). When hit by an attack, the chronomancer undoes the hit — the attack misses, and no damage or effects are applied.`,
			isBoss: false,
		},
		{
			id: "seed-epoch-warden-sathrix", name: "Epoch-Warden Sathrix", cr: "6", typeName: "Medium Dragon",
			speed: "30 ft., fly 30 ft.", maxHp: 110, ac: 15,
			strS: 14, dexS: 14, conS: 16, intS: 18, wisS: 15, chaS: 16,
			saveBonuses: `{"int":7,"wis":5,"con":6}`,
			attacks: `[
				{"name":"Sand Bolt ×2 (Multiattack)","toHit":7,"damage":"2d10","damageType":"force","notes":"range 120 ft."}
			]`,
			features: `TRAITS
Legendary Resistance (1/Day). When Sathrix fails a saving throw, it can choose to succeed instead.
Spellcasting. INT-based (spell save DC 15).
  Slow (2/day)
  Haste (1/day, self or ally)

ACTIONS
Multiattack. Sathrix makes two Sand Bolt attacks.
Sand Bolt. Ranged Spell Attack: +7 to hit, range 120 ft. Hit: 11 (2d10) force.

REACTIONS
Rewind (2/Day). When hit by an attack, Sathrix undoes the hit — the attack misses, and no damage or effects are applied.

LAIR ACTIONS (initiative count 20, once per round)
Temporal Rewind. One creature Sathrix can see is moved back to the position it occupied at the start of its previous turn (movement does not provoke opportunity attacks).`,
			isBoss: true,
		},
	}

	for _, c := range seeds {
		isBoss := 0
		if c.isBoss {
			isBoss = 1
		}
		database.Exec( //nolint
			`INSERT OR IGNORE INTO creatures
			   (id, name, max_hp, ac, str_score, dex_score, con_score, int_score, wis_score, cha_score,
			    cr, type_name, speed, save_bonuses, attacks, features, is_boss)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			c.id, c.name, c.maxHp, c.ac,
			c.strS, c.dexS, c.conS, c.intS, c.wisS, c.chaS,
			c.cr, c.typeName, c.speed, c.saveBonuses, c.attacks, c.features, isBoss,
		)
	}
	return nil
}
