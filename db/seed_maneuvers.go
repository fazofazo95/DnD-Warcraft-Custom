package db

import "database/sql"

func SeedManeuvers(database *sql.DB) error {
	_, err := database.Exec(`
		CREATE TABLE IF NOT EXISTS maneuvers (
			id          TEXT PRIMARY KEY,
			name        TEXT NOT NULL UNIQUE,
			description TEXT NOT NULL
		)
	`)
	if err != nil {
		return err
	}

	maneuvers := []struct{ id, name, description string }{
		{"ambush", "Ambush", "When you make a Dexterity (Stealth) check or an initiative roll, you can expend one Superiority Die and add the die to the roll, provided you aren't incapacitated."},
		{"bait_and_switch", "Bait and Switch", "When you're within 5 feet of a creature on your turn, you can expend one Superiority Die and switch places with that creature, provided you spend at least 5 feet of movement and the creature is willing and not incapacitated. Roll the Superiority Die and add it to your AC or the creature's AC until the start of your next turn."},
		{"commander_strike", "Commander's Strike", "When you take the Attack action on your turn, you can forgo one of your attacks and use a bonus action to direct one of your companions to strike. When you do so, choose a friendly creature who can see or hear you and expend one Superiority Die. That creature can immediately use its reaction to make one weapon attack, adding the Superiority Die to the attack's damage roll."},
		{"commanding_presence", "Commanding Presence", "When you make a Charisma (Intimidation), a Charisma (Performance), or a Charisma (Persuasion) check, you can expend one Superiority Die and add the Superiority Die to the ability check."},
		{"disarming_attack", "Disarming Attack", "When you hit a creature with a weapon attack, you can expend one Superiority Die to attempt to disarm the target, forcing it to drop one item of your choice that it's holding. Add the Superiority Die to the attack's damage roll, and the target must make a Strength saving throw (DC = 8 + your proficiency bonus + your Strength or Dexterity modifier). On a failed save, it drops the object you choose."},
		{"distracting_strike", "Distracting Strike", "When you hit a creature with a weapon attack, you can expend one Superiority Die to distract the creature. Add the Superiority Die to the attack's damage roll. The next attack roll against the target by an attacker other than you has advantage if the attack is made before the start of your next turn."},
		{"evasive_footwork", "Evasive Footwork", "When you move, you can expend one Superiority Die, rolling the die and adding the result to your AC until you stop moving."},
		{"feinting_attack", "Feinting Attack", "You can expend one Superiority Die and use a bonus action on your turn to feint, choosing one creature within 5 feet of you as your target. You have advantage on your next attack roll against that creature before the end of your turn. If that attack hits, add the Superiority Die to the attack's damage roll."},
		{"goading_attack", "Goading Attack", "When you hit a creature with a weapon attack, you can expend one Superiority Die to attempt to goad the target into attacking you. Add the Superiority Die to the attack's damage roll, and the target must make a Wisdom saving throw (DC = 8 + your proficiency bonus + your Strength or Dexterity modifier). On a failed save, the target has disadvantage on all attack rolls against targets other than you until the end of your next turn."},
		{"lunging_attack", "Lunging Attack", "When you make a melee weapon attack on your turn, you can expend one Superiority Die to increase your reach for that attack by 5 feet. If you hit, you add the Superiority Die to the attack's damage roll."},
		{"maneuvering_attack", "Maneuvering Attack", "When you hit a creature with a weapon attack, you can expend one Superiority Die to maneuver one of your comrades into a more advantageous position. Add the Superiority Die to the attack's damage roll, and choose a friendly creature who can see or hear you. That creature can use its reaction to move up to half its speed without provoking opportunity attacks from the target of your attack."},
		{"menacing_attack", "Menacing Attack", "When you hit a creature with a weapon attack, you can expend one Superiority Die to attempt to frighten the target. Add the Superiority Die to the attack's damage roll, and the target must make a Wisdom saving throw (DC = 8 + your proficiency bonus + your Strength or Dexterity modifier). On a failed save, it is frightened of you until the end of your next turn."},
		{"parry", "Parry", "When another creature damages you with a melee attack, you can use your reaction and expend one Superiority Die to reduce the damage by the number you roll on your Superiority Die + your Dexterity modifier."},
		{"precision_attack", "Precision Attack", "When you make a weapon attack roll against a creature, you can expend one Superiority Die and add the die to the roll. You can use this maneuver before or after making the attack roll, but before any effects of the attack are applied."},
		{"pushing_attack", "Pushing Attack", "When you hit a creature with a weapon attack, you can expend one Superiority Die to attempt to drive the target back. Add the Superiority Die to the attack's damage roll, and if the target is Large or smaller, it must make a Strength saving throw (DC = 8 + your proficiency bonus + your Strength or Dexterity modifier). On a failed save, you push the target up to 15 feet away from you."},
		{"quick_toss", "Quick Toss", "As a bonus action, you can expend one Superiority Die and make a ranged attack with a weapon that has the thrown property. You can draw the weapon as part of making this attack. If you hit, add the Superiority Die to the weapon's damage roll."},
		{"rally", "Rally", "On your turn, you can use a bonus action and expend one Superiority Die to bolster the resolve of one of your companions. When you do so, choose a friendly creature who can see or hear you. That creature gains temporary hit points equal to the Superiority Die roll + your Charisma modifier."},
		{"riposte", "Riposte", "When a creature misses you with a melee attack, you can use your reaction and expend one Superiority Die to make a melee weapon attack against the creature. If you hit, you add the Superiority Die to the attack's damage roll."},
		{"sweeping_attack", "Sweeping Attack", "When you hit a creature with a melee weapon attack, you can expend one Superiority Die to attempt to damage another creature with the same attack. Choose another creature within 5 feet of the original target and within your reach. If the original attack roll would hit the second creature, it takes damage equal to the number you roll on your Superiority Die. The damage is of the same type dealt by the original attack."},
		{"tactical_assessment", "Tactical Assessment", "When you make an Intelligence (History), an Intelligence (Investigation), or a Wisdom (Insight) check, you can expend one Superiority Die and add the Superiority Die to the ability check."},
		{"trip_attack", "Trip Attack", "When you hit a creature with a weapon attack, you can expend one Superiority Die to attempt to knock the target down. Add the Superiority Die to the attack's damage roll, and if the target is Large or smaller, it must make a Strength saving throw (DC = 8 + your proficiency bonus + your Strength or Dexterity modifier). On a failed save, you knock the target prone."},
		// Warcraft-specific maneuvers
		{"battle_shout", "Battle Shout", "As a Bonus Action, expend one Superiority Die to shout encouragement to allies within 30 feet that can hear you. Until the start of your next turn, each affected ally adds the Superiority Die to the damage roll the next time it hits with a melee attack."},
		{"demoralizing_shout", "Demoralizing Shout", "As a Bonus Action, expend one Superiority Die to shout at enemies within 30 feet that can hear you. Until end of your next turn, each affected enemy subtracts the Superiority Die from the damage roll the next time it hits a target other than you with a melee attack."},
		{"heroic_leap", "Heroic Leap", "As a Bonus Action, expend one Superiority Die to jump a number of feet up to your Strength score. Creatures within 5 feet when you land must make a Strength saving throw (DC = 8 + your proficiency bonus + your Strength modifier), taking Bludgeoning damage equal to the Superiority Die roll on a failed save, or half as much on a success."},
		{"mortal_strike", "Mortal Strike", "When you hit a creature with an attack roll, expend one Superiority Die to prevent the target from healing. Add the Superiority Die to the attack's damage roll. The target can't regain Hit Points until the end of your next turn."},
		{"warding_maneuver", "Warding Maneuver", "When you or a creature within 5 feet of you is hit by an attack roll, you can take a Reaction and expend one Superiority Die (requires a melee weapon or Shield equipped). Add the Superiority Die to the target's AC against the triggering attack. If the attack still hits, the target has Resistance against the attack's damage."},
	}

	for _, m := range maneuvers {
		database.Exec(
			`INSERT OR IGNORE INTO maneuvers (id, name, description) VALUES (?, ?, ?)`,
			m.id, m.name, m.description,
		)
	}
	return nil
}
