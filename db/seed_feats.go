package db

import (
	"database/sql"
	"encoding/json"

	"github.com/google/uuid"
)

type FeatSeed struct {
	Name         string
	Category     string
	Prerequisite string
	ASIOptions   []string // ability abbreviations that can be improved, empty = none
	ASIAmount    int      // amount of improvement per option (usually 1)
	Source       string
	Description  string
	Repeatable   bool
}

// SeedFeats inserts all feats into the database if the table is empty.
func SeedFeats(db *sql.DB) error {
	var count int
	db.QueryRow("SELECT COUNT(*) FROM feats").Scan(&count)
	if count > 0 {
		return nil
	}

	tx, err := db.Begin()
	if err != nil {
		return err
	}
	stmt, err := tx.Prepare(`
		INSERT INTO feats (id, name, category, prerequisite, asi_options, asi_amount, source, description, repeatable)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`)
	if err != nil {
		tx.Rollback()
		return err
	}
	defer stmt.Close()

	for _, f := range allFeats() {
		asiJSON, _ := json.Marshal(f.ASIOptions)
		amount := f.ASIAmount
		if amount == 0 {
			amount = 1
		}
		repeatable := 0
		if f.Repeatable {
			repeatable = 1
		}
		if _, err := stmt.Exec(uuid.New().String(), f.Name, f.Category, f.Prerequisite, string(asiJSON), amount, f.Source, f.Description, repeatable); err != nil {
			tx.Rollback()
			return err
		}
	}
	return tx.Commit()
}

var mainFeats = []FeatSeed{

	// =========================================================
	// ORIGIN FEATS — 2024 Player's Handbook
	// =========================================================
	{
		Name:        "Alert",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Always on the lookout for danger.\n\n• Initiative Proficiency: Add your Proficiency Bonus to Initiative rolls.\n• No Surprise: You can never be Surprised.",
	},
	{
		Name:        "Crafter",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Skilled at crafting things.\n\n• Tool Proficiency: Gain proficiency in 3 Artisan's Tools of your choice.\n• Discount: When crafting with tools you're proficient with, gold cost is halved.\n• Fast Crafter: Once per Long Rest, craft one item worth up to 20 gp during a Short Rest.",
	},
	{
		Name:        "Healer",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Expert field medic.\n\n• Battle Medic: Use a Healer's Kit as a Magic action to restore 1d8 + Proficiency Bonus HP to a creature. Once per creature per Short Rest.\n• Healing Rerolls: When you roll a 1 on any healing die, reroll it and use the new result.",
	},
	{
		Name:        "Lucky",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Fate bends to your will.\n\n• Luck Points: 2 Luck Points per Long Rest.\n• Advantage: Spend a Luck Point to roll an extra d20 on an attack roll, ability check, or saving throw — choose which d20 to use.\n• Disadvantage: Spend a Luck Point to give an attacker Disadvantage against you.",
	},
	{
		Name:        "Magic Initiate",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Repeatable:  true,
		Description: "Trained in magical basics. Choose a spell list (Cleric, Druid, Sorcerer, Warlock, or Wizard).\n\n• Two Cantrips from the chosen list.\n• One 1st-level spell from that list: cast once per Long Rest for free; can also use spell slots.\n• Spellcasting ability matches the chosen class (or your own if already a caster).\n\nRepeatable: once per different spell list.",
	},
	{
		Name:        "Musician",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Talented musician.\n\n• Instrument Training: Proficiency in 3 musical instruments of your choice.\n• Inspiring Song: After a Short or Long Rest, give a Bardic Inspiration die (d6) to allies who heard you perform — up to your Proficiency Bonus in creatures.",
	},
	{
		Name:        "Savage Attacker",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Brutal combatant.\n\n• Once per turn when you hit with a weapon attack, roll the weapon's damage dice twice and use the higher result.",
	},
	{
		Name:        "Skilled",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Repeatable:  true,
		Description: "Practiced in many areas.\n\n• Proficiency: Gain proficiency in 3 skills or tools of your choice.\n\nRepeatable.",
	},
	{
		Name:        "Tavern Brawler",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Hardened bar-fighter.\n\n• Unarmed Damage: Unarmed strikes deal 1d4 + Strength modifier Bludgeoning damage.\n• Damage Rerolls: Reroll 1s on unarmed strike damage dice.\n• Shove: After hitting with an Unarmed Strike, attempt to Grapple or Shove the target as a Bonus Action.",
	},
	{
		Name:        "Tough",
		Category:    "Origin",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Unusually hardy.\n\n• HP Maximum increases by 2 per character level (applies retroactively — +2 at level 1, then +2 each subsequent level).",
	},

	// =========================================================
	// GENERAL FEATS — 2024 Player's Handbook
	// =========================================================
	{
		Name:        "Ability Score Improvement",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		ASIAmount:   2,
		Repeatable:  true,
		Description: "Increase your ability scores.\n\n• Add 2 to one ability score of your choice, OR add 1 to each of two different ability scores. Max 20 per score.\n\nRepeatable.",
	},
	{
		Name:        "Actor",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"cha"},
		Description: "Skilled performer and mimic.\n\n• Impersonation: Advantage on Charisma (Deception) and Charisma (Performance) checks when impersonating another creature.\n• Mimicry: Mimic another person's speech or animal sounds. Creatures must succeed on a Wisdom (Insight) check to detect the fake.\n\nGrants +1 Charisma.",
	},
	{
		Name:        "Athlete",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Practiced in physical fitness.\n\n• Climb Speed: Climbing no longer costs extra movement.\n• Hop Up: Stand from Prone using only 5 feet of movement.\n• Jump Distance: Running jump requires only 5 feet of movement beforehand.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Charger",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Expert at charging down enemies.\n\n• Improved Dash: When you Dash, your Speed increases by 10 feet for that action.\n• Charge Attack: If you move 10+ ft in a straight line before hitting, deal +1d8 damage or push 10 ft on a Shove.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Chef",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"con", "wis"},
		Description: "Talented cook and herbalist.\n\n• Tool Proficiency: Cook's Utensils.\n• Replenishing Meal: During a Short Rest, create snacks (up to Proficiency Bonus in creatures) that each restore 1 HP.\n• Bolstering Treats: After a Long Rest, cook treats (up to Proficiency Bonus) that each grant 1d8 Temporary HP.\n\nGrants +1 Constitution or Wisdom.",
	},
	{
		Name:        "Crossbow Expert",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"dex"},
		Description: "Expert crossbow user.\n\n• Bypass Loading: Ignore the Loading property of crossbows.\n• Firing in Melee: No Disadvantage on ranged crossbow attacks when within 5 ft of an enemy.\n• Dual Wielding: When making an extra attack with a hand crossbow as a Bonus Action, you may do so even without a free hand.\n\nGrants +1 Dexterity.",
	},
	{
		Name:        "Crusher",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "con"},
		Description: "Skilled with bludgeoning weapons.\n\n• Push: Once per turn, hitting with Bludgeoning damage pushes the target 5 feet.\n• Daze: Critical hit with Bludgeoning imposes Disadvantage on the target's next attack roll before your next turn.\n\nGrants +1 Strength or Constitution.",
	},
	{
		Name:         "Defensive Duelist",
		Category:     "General",
		Prerequisite: "Dexterity 13 or higher",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"dex"},
		Description:  "Expert duelist.\n\n• Parry: When hit by a melee attack while holding a Finesse weapon, use your Reaction to add your Proficiency Bonus to your AC for that attack.\n\nGrants +1 Dexterity.",
	},
	{
		Name:        "Dual Wielder",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Expert with paired weapons.\n\n• Two-Weapon Expert: Use two-weapon fighting with any weapon lacking the Two-Handed property (not just Light).\n• Quick Draw: Draw or stow two one-handed weapons at once.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Durable",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"con"},
		Description: "Unusually resilient.\n\n• Defy Death: When you succeed on a Death Saving Throw, regain 1 HP.\n• Recovery: When spending Hit Dice during a Short Rest, the minimum HP regained equals twice your Constitution modifier.\n\nGrants +1 Constitution.",
	},
	{
		Name:         "Elemental Adept",
		Category:     "General",
		Prerequisite: "Spellcasting or Pact Magic feature",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"int", "wis", "cha"},
		Repeatable:   true,
		Description:  "Master of elemental energy. Choose one damage type: Acid, Cold, Fire, Lightning, or Thunder.\n\n• Energy Mastery: Spells you cast with that damage type ignore resistance to that type.\n• Minimum Damage: Treat 1s rolled for that damage type as 2s.\n\nGrants +1 Intelligence, Wisdom, or Charisma. Repeatable (once per damage type).",
	},
	{
		Name:        "Fey Touched",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Touched by the Feywild.\n\n• Misty Step: Learn Misty Step — cast once per Long Rest without a spell slot (or use slots).\n• Fey Magic: Learn one 1st-level Divination or Enchantment spell — cast once per Long Rest without a slot.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Grappler",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Skilled wrestler.\n\n• Improved Grapple: Once per turn while Grappling, make an additional Unarmed Strike as a Bonus Action against the Grappled creature.\n• Uncanny Strength: Advantage on attack rolls against creatures you have Grappled.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Great Weapon Master",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str"},
		Description: "Devastating two-handed fighter.\n\n• Cleave: Once per turn, when you score a critical hit or reduce a creature to 0 HP with a melee weapon, make a Bonus Action melee attack.\n• Heavy Hitter: Before attacking with a Heavy melee weapon, choose to take -5 to the attack roll for +10 to damage.\n\nGrants +1 Strength.",
	},
	{
		Name:         "Heavily Armored",
		Category:     "General",
		Prerequisite: "Medium Armor proficiency",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "con"},
		Description:  "Trained with heavy armor.\n\n• Armor Training: Gain Heavy armor proficiency.\n\nGrants +1 Strength or Constitution.",
	},
	{
		Name:         "Heavy Armor Master",
		Category:     "General",
		Prerequisite: "Heavy Armor proficiency",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "con"},
		Description:  "Expert heavy armor user.\n\n• Damage Reduction: While wearing Heavy armor, reduce incoming Bludgeoning, Piercing, and Slashing damage by 3.\n\nGrants +1 Strength or Constitution.",
	},
	{
		Name:        "Inspiring Leader",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"wis", "cha"},
		Description: "Inspiring commander.\n\n• Inspiring Speech: After a Short or Long Rest, give a speech to up to 6 friendly creatures who can hear you. Each gains Temporary HP equal to your Proficiency Bonus + Charisma modifier.\n\nGrants +1 Wisdom or Charisma.",
	},
	{
		Name:        "Keen Mind",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"int"},
		Description: "Remarkable intellect and memory.\n\n• Lore Knowledge: Always know the direction to North, hours remaining until sunrise/sunset, and anything you've deliberately memorized.\n• Quick Study: Once per Short or Long Rest, review written text to perfectly recall all key information.\n\nGrants +1 Intelligence.",
	},
	{
		Name:        "Lightly Armored",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Trained with light armor.\n\n• Armor Training: Gain Light armor and Shield proficiency.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Mage Slayer",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Skilled at fighting spellcasters.\n\n• Concentration Breaker: Advantage on saving throws against spells cast by creatures you've damaged since your last turn.\n• Guarded Mind: Once per Short or Long Rest, when you fail an Intelligence, Wisdom, or Charisma saving throw, treat it as a success instead.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Martial Weapon Training",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Trained with all martial weapons.\n\n• Martial Proficiency: Gain proficiency with all Martial weapons.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:         "Medium Armor Master",
		Category:     "General",
		Prerequisite: "Medium Armor proficiency",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex"},
		Description:  "Expert with medium armor.\n\n• No Stealth Penalty: Medium armor no longer imposes Disadvantage on Dexterity (Stealth) checks.\n• Better Defense: Maximum DEX bonus to AC with Medium armor becomes +3 (up from +2).\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:         "Moderately Armored",
		Category:     "General",
		Prerequisite: "Light Armor proficiency",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex"},
		Description:  "Trained with medium armor.\n\n• Armor Training: Gain Medium armor and Shield proficiency.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Mounted Combatant",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex", "wis"},
		Description: "Skilled mounted warrior.\n\n• Mounted Strike: Advantage on melee attack rolls against unmounted creatures smaller than your mount.\n• Leap: If your mount jumps, opportunity attacks against you have Disadvantage during that jump.\n• Redirect Attack: When an attack targets you while mounted, use a Reaction to redirect that attack to your mount.\n\nGrants +1 Strength, Dexterity, or Wisdom.",
	},
	{
		Name:        "Observant",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"int", "wis"},
		Description: "Sharp-eyed and perceptive.\n\n• Lip Reader: If you understand a language, you can read lips.\n• Keen Observer: +5 bonus to your passive Perception and passive Investigation scores.\n\nGrants +1 Intelligence or Wisdom.",
	},
	{
		Name:        "Piercer",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Skilled with piercing weapons.\n\n• Flexible: Once per turn, ignore resistance to Piercing damage when dealing it.\n• Reroll: Once per turn when you deal Piercing damage, reroll one damage die and use either result.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Poisoner",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"dex", "int"},
		Description: "Expert with poisons.\n\n• Tool Proficiency: Poisoner's Kit.\n• Potent Poison: When you deal Poison damage, ignore Poison resistance.\n• Quick Venom: Use a Bonus Action to apply poison from your Poisoner's Kit to a weapon or piece of ammunition.\n\nGrants +1 Dexterity or Intelligence.",
	},
	{
		Name:        "Polearm Master",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Deadly polearm fighter.\n\n• Pole Strike: Make a Bonus Action melee attack with the butt end of a Glaive, Halberd, Quarterstaff, or Spear (1d4 Bludgeoning, counts as polearm).\n• Reactive Strike: Opportunity attacks when a creature enters your reach, not just leaves it.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Resilient",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Resilient in a chosen area.\n\n• Saving Throw Proficiency: Choose one ability score — gain proficiency in saving throws using that ability.\n\nGrants +1 to the chosen ability score.",
	},
	{
		Name:        "Ritual Caster",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"int", "wis", "cha"},
		Repeatable:  true,
		Description: "Learned in ritual magic.\n\n• Ritual Spells: Learn 2 ritual spells of 1st or 2nd level from any class (choose when taking).\n• Quick Ritualist: Cast a known ritual in its normal casting time — no extra 10-minute addition.\n\nGrants +1 Intelligence, Wisdom, or Charisma. Repeatable (new spells each time).",
	},
	{
		Name:        "Sentinel",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Powerful guardian.\n\n• Guardian: When you hit a creature with an Opportunity Attack, that creature's Speed becomes 0 for the rest of the turn.\n• Interfere: You can make Opportunity Attacks against creatures that attack allies within 5 feet of you, even if those creatures don't move.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Shadow Touched",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Touched by the Shadowfell.\n\n• Invisibility: Learn Invisibility — cast once per Long Rest without a slot (or use slots).\n• Shadow Magic: Learn one 1st-level Illusion or Necromancy spell — cast once per Long Rest without a slot.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Sharpshooter",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"dex"},
		Description: "Expert ranged attacker.\n\n• Bypass Cover: Ignore half and three-quarters cover on ranged weapon attacks.\n• Far Shot: No Disadvantage on ranged attacks made at long range.\n\nGrants +1 Dexterity.",
	},
	{
		Name:        "Shield Master",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str"},
		Description: "Expert shield user.\n\n• Shield Bash: After taking the Attack action, Shove a creature as a Bonus Action using your shield.\n• Interpose Shield: When targeted by an effect requiring a Dexterity saving throw, use a Reaction to gain +2 to that save.\n\nGrants +1 Strength.",
	},
	{
		Name:        "Skill Expert",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Highly trained in a skill.\n\n• Proficiency: Gain proficiency in one skill of your choice.\n• Expertise: Double Proficiency Bonus for one skill you're already proficient in.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Skulker",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"dex"},
		Description: "Expert at hiding.\n\n• Concealment: Can attempt to Hide when only Lightly Obscured.\n• Fog of War: Advantage on Dexterity (Stealth) checks in dim light or darkness.\n• Noise Tolerance: Missing with a ranged attack while Hidden doesn't reveal your location.\n\nGrants +1 Dexterity.",
	},
	{
		Name:        "Slasher",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Skilled with slashing weapons.\n\n• Hamstring: Once per turn when dealing Slashing damage, reduce the target's Speed by 10 ft until the start of your next turn.\n• Critical Wound: Critical hit with Slashing imposes Disadvantage on the target's next attack roll before your next turn.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Speedy",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"dex", "con"},
		Description: "Remarkably quick on your feet.\n\n• Speed Increase: Speed increases by 10 feet.\n• Dash Ease: Difficult terrain doesn't cost extra movement when you Dash.\n• Agile: After making a melee attack, you don't provoke Opportunity Attacks from that creature for the rest of the turn.\n\nGrants +1 Dexterity or Constitution.",
	},
	{
		Name:         "Spell Sniper",
		Category:     "General",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"int", "wis", "cha"},
		Description:  "Deadly ranged spellcaster.\n\n• Far Caster: Double the range of spells that require an attack roll.\n• Bypass Cover: Ignore half and three-quarters cover on ranged spell attack rolls.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Telekinetic",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Psychic telekinetic.\n\n• Mage Hand: Learn Mage Hand cantrip (invisible). Use as a Bonus Action to push/pull a creature 5 feet, or make a Shove check using Intelligence.\n• Mental Shove: Use your Bonus Action to attempt to Shove a creature using your Intelligence modifier instead of Strength.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Telepathic",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Psychic communicator.\n\n• Telepathy: Speak telepathically to one creature within 60 ft — no shared language required.\n• Detect Thoughts: Cast Detect Thoughts once per Long Rest without a slot.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:         "War Caster",
		Category:     "General",
		Prerequisite: "Spellcasting or Pact Magic feature",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"int", "wis", "cha"},
		Description:  "Practiced at magic under pressure.\n\n• Concentration Aid: Advantage on Constitution saving throws to maintain Concentration on a spell.\n• Reactive Spell: Cast a spell as an Opportunity Attack (instead of making a melee attack).\n• Somatic Freedom: Perform somatic spell components even when both hands are occupied.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Weapon Master",
		Category:    "General",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{"str", "dex"},
		Description: "Mastery of weapons.\n\n• Mastery Property: Use the Mastery property of 4 weapons you're proficient with (instead of the number your class normally allows).\n\nGrants +1 Strength or Dexterity.",
	},

	// =========================================================
	// FIGHTING STYLE FEATS — 2024 Player's Handbook
	// =========================================================
	{
		Name:        "Archery",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "+2 bonus to attack rolls made with Ranged weapons.",
	},
	{
		Name:        "Blind Fighting",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Blindsight 10 feet — you can see invisible creatures and those in magical darkness within 10 feet of you.",
	},
	{
		Name:        "Defense",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "+1 bonus to AC while wearing armor.",
	},
	{
		Name:        "Dueling",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "+2 bonus to damage rolls when wielding a melee weapon in one hand and no other weapons (shields are allowed).",
	},
	{
		Name:        "Great Weapon Fighting",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "When rolling damage for an attack with a Two-Handed or Versatile weapon (using two hands), reroll 1s and 2s and use the new result.",
	},
	{
		Name:        "Interception",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "When a creature you can see hits a target within 5 ft of you with an attack, use a Reaction to reduce the damage by 1d10 + your Proficiency Bonus. Requires a Shield or Simple/Martial weapon in hand.",
	},
	{
		Name:        "Nick",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "When you make the extra attack granted by the Light weapon property, you don't expend your Bonus Action — it's made as part of the Attack action instead.",
	},
	{
		Name:        "Protection",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "When a creature attacks a target other than you that is within 5 feet of you, use a Reaction to impose Disadvantage on that attack roll. Requires a Shield.",
	},
	{
		Name:        "Thrown Weapon Fighting",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Draw a weapon with the Thrown property as part of the attack that uses it. +2 bonus to damage rolls with Thrown weapons.",
	},
	{
		Name:        "Two-Weapon Fighting",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Add your ability modifier to the damage roll of your Bonus Action attack when two-weapon fighting.",
	},
	{
		Name:        "Unarmed Fighting",
		Category:    "Fighting Style",
		Source:      "Player's Handbook (2024)",
		ASIOptions:  []string{},
		Description: "Unarmed strikes deal 1d6 Bludgeoning damage (1d8 if you have no weapon or shield in either hand). If you have a creature Grappled at the start of their turn, they take 1d4 Bludgeoning damage.",
	},

	// =========================================================
	// EPIC BOON FEATS — 2024 Player's Handbook (Level 19+)
	// =========================================================
	{
		Name:         "Boon of Combat Prowess",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Peerless Aim: Once per turn when you miss with a weapon attack, change that miss to a hit.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Dimensional Travel",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Spatial Awareness: Know the exact distance and direction to any location you have visited before.\n\nBlink Step: After taking the Attack action, Misty Step for free as a Bonus Action (no spell slot required).\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Energy Resistance",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Energy Resistances: Choose two damage types — gain resistance to both. After each Long Rest, you may change your chosen types.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Fate",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Improve Fate: When you or a creature within 60 ft makes an attack roll, ability check, or saving throw, use a Reaction to add or subtract 2d4 from the roll. Proficiency Bonus times per Long Rest.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Fortitude",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Fortified Health: Your Hit Point maximum increases by 40.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Irresistible Offense",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex"},
		Description:  "Overcome Defenses: Attacks made with weapons or Unarmed Strikes bypass resistance and immunity to Bludgeoning, Piercing, and Slashing damage.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:         "Boon of Night Spirit",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Merge with Shadows: While in Darkness, become Invisible and can move through the spaces of other creatures as if they were difficult terrain. Invisibility ends when you make an attack or cast a spell.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Recovery",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Last Stand: Once per Long Rest, when you have 0 HP and aren't dead, use a Bonus Action to regain HP equal to half your Hit Point maximum.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Skill",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "All-Around Expertise: Gain proficiency in all skills.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Speed",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Fleet Step: Speed increases by 30 feet. When you Dash, Opportunity Attacks against you have Disadvantage.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Boon of Spell Recall",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"int", "wis", "cha"},
		Description:  "Free Casting: Once per Long Rest, cast a 1st–4th level spell you know or have prepared without expending a spell slot.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:         "Boon of Truesight",
		Category:     "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Player's Handbook (2024)",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Truesight 60 feet — see through illusions, detect invisible creatures, see in magical darkness, and perceive the Ethereal Plane within 60 feet.\n\nGrants +1 to any ability score.",
	},

	// =========================================================
	// DARK GIFTS — Van Richten's Guide to Ravenloft
	// =========================================================
	{
		Name:        "Aberrant Anatomy",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "A dark power has altered your body in strange ways. You gain one physical mutation (chosen from a table) that grants an unusual ability — such as a detachable limb, vestigial appendage, or unnatural resilience. This mutation can frighten or unsettle others who observe it. The dark burden: your altered form makes normal social interactions more difficult.",
	},
	{
		Name:        "Echoing Soul",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "Your soul resonates with echoes of the dead.\n\n• Hear the Dead: When within 10 ft of a corpse, use an action to hear its last spoken words or dying thoughts.\n• Undead Affinity: Undead creatures have difficulty targeting you — they treat you as undead for targeting restrictions.\n\nThe dark burden: you occasionally hear the whispers of the dead unbidden.",
	},
	{
		Name:        "Gathered Whispers",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "Spirits whisper secrets to you constantly.\n\n• Advantage on Intelligence (History) and Intelligence (Arcana) checks.\n• The whispers are persistent: Disadvantage on Wisdom (Perception) checks relying on hearing.\n\nThe dark burden: the constant whispers are maddening in silence — DC 10 Wisdom check to concentrate during quiet moments.",
	},
	{
		Name:        "Living Shadow",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "Your shadow has a life of its own.\n\n• Shadow Manipulation: As a Bonus Action, animate your shadow to interact with objects within 15 ft (open doors, pick up items, perform simple tasks).\n• Frightening Presence: Creatures that witness your independent shadow must succeed on a Wisdom saving throw (DC = 8 + Proficiency Bonus + CHA modifier) or be Frightened until end of their next turn. Once per creature per day.\n\nThe dark burden: your shadow occasionally acts on its own desires.",
	},
	{
		Name:        "Mist Walker",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "You have an affinity with the mysterious Mists of Ravenloft.\n\n• Misty Step at Will: Cast Misty Step without expending a spell slot.\n• Carry One: When you cast Misty Step, one willing creature within 5 ft can teleport with you.\n\nThe dark burden: the dark powers occasionally redirect your Misty Step — the DM may alter your destination once per session.",
	},
	{
		Name:        "Second Skin",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "A dark entity has bonded with your flesh.\n\n• Natural Armor: AC increases by 1 (doesn't stack with armor — use highest).\n• Alter Form: Suppress or alter your physical appearance — appear as a different humanoid — for up to 1 hour per Long Rest.\n\nThe dark burden: your true nature can be perceived by True Seeing, and the entity occasionally influences your behavior.",
	},
	{
		Name:        "Symbiotic Being",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "An entity of dark power has fused with your soul. Choose one benefit:\n\n• Immunity to the Frightened condition.\n• Immunity to the Charmed condition.\n• Cast Speak with Dead once per Long Rest (no spell slot required).\n\nThe dark burden: the entity occasionally compels your actions — the DM may impose a compulsion once per session.",
	},
	{
		Name:        "Touch of Death",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "Death energy courses through your hands.\n\n• Necrotic Touch: As a Magic action, touch a creature and deal 2d6 Necrotic damage (no attack roll needed; CON save for half). Proficiency Bonus times per Long Rest.\n• Soul Harvest: When a creature dies within 10 ft of you, regain HP equal to your Proficiency Bonus.\n\nThe dark burden: living creatures instinctively sense your connection to death.",
	},
	{
		Name:        "Watchers",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "Unseen eyes observe through you.\n\n• Truesight 30 ft: See through illusions, detect invisible creatures, see in magical darkness, and perceive the Ethereal Plane within 30 feet.\n\nThe dark burden: you are constantly observed by an unknown entity — you can never benefit from the Invisible condition, and divination spells targeting you automatically succeed on their saving throws.",
	},
	{
		Name:        "Sharp Eye",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "A dark gift sharpens your perception beyond natural limits.\n\n• Uncanny Sight: Can't be surprised while conscious. Advantage on Perception checks.\n• Night Vision: Darkvision 60 ft (or extend existing Darkvision by 60 ft).\n\nThe dark burden: your eyes appear unnaturally pale or luminous, unnerving those who meet your gaze.",
	},
	{
		Name:        "Survivor",
		Category:    "Dark Gift",
		Source:      "Van Richten's Guide to Ravenloft",
		ASIOptions:  []string{},
		Description: "Dark forces have hardened you against death.\n\n• Death Ward: Once per Long Rest, the first time you would drop to 0 HP, you instead drop to 1 HP.\n• Resilient Form: Advantage on Constitution saving throws against disease and poison.\n\nThe dark burden: you carry the weight of past deaths, and you sometimes sense your own demise in dreams.",
	},

	// =========================================================
	// SPECIES FEATS — Xanathar's Guide to Everything
	// =========================================================
	{
		Name:         "Bountiful Luck",
		Category:     "Species",
		Prerequisite: "Halfling",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{},
		Description:  "When an allied creature within 30 ft rolls a 1 on an attack roll, ability check, or saving throw, use your Reaction to let them reroll the d20. They must use the new roll. Once per round.",
	},
	{
		Name:         "Dragon Fear",
		Category:     "Species",
		Prerequisite: "Dragonborn",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"str", "con", "cha"},
		Description:  "When frightened or instead of using your Breath Weapon, roar to terrify foes. Creatures within 30 ft must succeed on a Wisdom saving throw (DC = 8 + PB + CHA modifier) or be Frightened of you until the end of your next turn.\n\nGrants +1 Strength, Constitution, or Charisma.",
	},
	{
		Name:         "Dragon Hide",
		Category:     "Species",
		Prerequisite: "Dragonborn",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"str", "con", "cha"},
		Description:  "Manifest scales and claws.\n\n• Natural Armor: AC equals 13 + DEX modifier when not wearing armor.\n• Claws: Unarmed strikes deal 1d4 Slashing damage.\n\nGrants +1 Strength, Constitution, or Charisma.",
	},
	{
		Name:         "Drow High Magic",
		Category:     "Species",
		Prerequisite: "Elf (Drow subrace)",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{},
		Description:  "Learn Detect Magic (always prepared, doesn't count against spells). Can cast Levitate and Dispel Magic once per Long Rest without a spell slot. Charisma is your spellcasting ability for these spells.",
	},
	{
		Name:         "Dwarven Fortitude",
		Category:     "Species",
		Prerequisite: "Dwarf",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"con"},
		Description:  "Stubborn endurance of dwarven blood.\n\n• Dodge Healing: Whenever you take the Dodge action, you can spend one Hit Die to heal (roll the die, add CON modifier, regain that many HP).\n\nGrants +1 Constitution.",
	},
	{
		Name:         "Elven Accuracy",
		Category:     "Species",
		Prerequisite: "Elf or Half-Elf",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"dex", "int", "wis", "cha"},
		Description:  "Preternatural accuracy of the elves.\n\n• Triple Advantage: When making an attack roll with Advantage using Dexterity, Intelligence, Wisdom, or Charisma, reroll one of the two dice and use the highest of the three results.\n\nGrants +1 Dexterity, Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:         "Fade Away",
		Category:     "Species",
		Prerequisite: "Gnome",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"dex", "int"},
		Description:  "Gnomish magic lets you vanish when hurt.\n\n• Vanish: When you take damage, use a Reaction to become Invisible until the end of your next turn or until you attack or cast a spell. Once per Short or Long Rest.\n\nGrants +1 Dexterity or Intelligence.",
	},
	{
		Name:         "Fey Teleportation",
		Category:     "Species",
		Prerequisite: "High Elf",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"int", "cha"},
		Description:  "Fey magic flows through your high elf blood.\n\n• Sylvan: Learn the Sylvan language.\n• Misty Step: Cast Misty Step once per Short Rest without a spell slot. Intelligence or Charisma is your spellcasting ability.\n\nGrants +1 Intelligence or Charisma.",
	},
	{
		Name:         "Flames of Phlegethos",
		Category:     "Species",
		Prerequisite: "Tiefling",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"int", "cha"},
		Description:  "Channel the fires of your infernal heritage.\n\n• Fire Rerolls: Reroll 1s on Fire damage dice (must keep new result).\n• Fiery Mantle: When you cast a Fire spell, envelop yourself in flames until end of next turn — creatures that touch or hit you take 1d4 Fire damage; sheds Bright Light 30 ft and Dim Light 30 ft.\n\nGrants +1 Intelligence or Charisma.",
	},
	{
		Name:         "Infernal Constitution",
		Category:     "Species",
		Prerequisite: "Tiefling",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"con"},
		Description:  "Hardened by infernal blood.\n\n• Resistance: Resistance to Cold and Poison damage.\n• Poison Resilience: Advantage on saving throws against Poison.\n\nGrants +1 Constitution.",
	},
	{
		Name:         "Orcish Fury",
		Category:     "Species",
		Prerequisite: "Half-Orc",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"str", "con"},
		Description:  "Fierce orcish spirit.\n\n• Brutal Blow: Once per Short or Long Rest, when you hit with a weapon, add one extra die of that weapon's damage.\n• Ferocious Charge: When you use Relentless Endurance to drop to 1 HP, make one weapon attack as a Reaction.\n\nGrants +1 Strength or Constitution.",
	},
	{
		Name:         "Second Chance",
		Category:     "Species",
		Prerequisite: "Halfling",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"dex", "con", "cha"},
		Description:  "Halfling luck at its finest.\n\n• Lucky Escape: When a creature hits you with an attack roll, use a Reaction to force them to reroll. They must use the new roll. Once per Short or Long Rest.\n\nGrants +1 Dexterity, Constitution, or Charisma.",
	},
	{
		Name:         "Squat Nimbleness",
		Category:     "Species",
		Prerequisite: "Dwarf, Gnome, or Halfling",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{"str", "dex"},
		Description:  "Small stature used to advantage.\n\n• Speed Increase: Speed increases by 5 ft.\n• Escape Artist: Advantage on Strength (Athletics) and Dexterity (Acrobatics) checks to escape Grapples.\n• Skill Proficiency: Gain proficiency in Acrobatics or Athletics.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:         "Wood Elf Magic",
		Category:     "Species",
		Prerequisite: "Wood Elf",
		Source:       "Xanathar's Guide to Everything",
		ASIOptions:   []string{},
		Description:  "Ancient wood elf arcane tradition.\n\n• Druidcraft: Learn the Druidcraft cantrip.\n• Cantrip: Learn one additional Druid cantrip of your choice.\n• Forest Spells: Cast Longstrider and Pass without Trace once per Long Rest without a slot. Wisdom is your spellcasting ability.",
	},

	// =========================================================
	// FEATS — Tasha's Cauldron of Everything
	// =========================================================
	{
		Name:        "Artificer Initiate",
		Category:    "General",
		Source:      "Tasha's Cauldron of Everything",
		ASIOptions:  []string{},
		Description: "Learned in artificer magic.\n\n• Two Cantrips from the Artificer spell list.\n• One 1st-level Artificer spell — cast once per Long Rest without a slot; can use spell slots.\n• Tool Proficiency: One artisan's tool. Intelligence is your spellcasting ability.",
	},
	{
		Name:        "Eldritch Adept",
		Category:    "General",
		Source:      "Tasha's Cauldron of Everything",
		ASIOptions:  []string{},
		Repeatable:  true,
		Description: "Learn one Eldritch Invocation from the Warlock class. If the invocation requires Pact Magic, you must have that feature to take this feat. Repeatable (different invocation each time).",
	},
	{
		Name:        "Fighting Initiate",
		Category:    "General",
		Source:      "Tasha's Cauldron of Everything",
		ASIOptions:  []string{},
		Repeatable:  true,
		Description: "Learn one Fighting Style feat from the Fighter class. Repeatable (different style each time). Prerequisite: Proficiency with a martial weapon.",
	},
	{
		Name:         "Gunner",
		Category:     "General",
		Source:       "Tasha's Cauldron of Everything",
		ASIOptions:   []string{"dex"},
		Prerequisite: "Proficiency with a Firearm",
		Description:  "Expert with firearms.\n\n• Proficiency: Gain proficiency with all Firearms.\n• Dual Wielding: When making an extra attack with a hand firearm as a Bonus Action, no free hand required.\n• No Melee Penalty: No Disadvantage on ranged firearm attacks within 5 ft of an enemy.\n\nGrants +1 Dexterity.",
	},
	{
		Name:        "Metamagic Adept",
		Category:    "General",
		Source:      "Tasha's Cauldron of Everything",
		ASIOptions:  []string{},
		Repeatable:  true,
		Description: "Master of metamagic. Prerequisite: Spellcasting or Pact Magic feature.\n\n• Metamagic Options: Learn 2 Metamagic options from the Sorcerer's list.\n• Sorcery Points: Gain 2 Sorcery Points (recharge on Long Rest) used only for Metamagic.\n\nRepeatable (new Metamagic options each time).",
	},

	// =========================================================
	// FEATS — Bigby Presents: Glory of the Giants
	// =========================================================
	{
		Name:        "Strike of the Giants",
		Category:    "General",
		Source:      "Bigby Presents: Glory of the Giants",
		ASIOptions:  []string{},
		Description: "Channel the power of giants in your strikes. Choose a type of giant (Hill, Frost, Stone, Fire, Cloud, or Storm). Once per turn when you hit a Large or smaller creature with a weapon attack, your strike has an additional effect based on the chosen giant type (knockback, cold, petrification threat, burning, etc.).",
	},
	{
		Name:         "Ember of the Fire Giant",
		Category:    "General",
		Prerequisite: "Strike of the Giants (Fire Giant)",
		Source:       "Bigby Presents: Glory of the Giants",
		ASIOptions:   []string{"str", "con", "wis"},
		Description:  "Harness Fire Giant power.\n\n• Searing Ignition: When creatures within 15 ft attack you, use Reaction to deal Fire damage equal to your PB to them. Proficiency Bonus times per Long Rest.\n\nGrants +1 Strength, Constitution, or Wisdom.",
	},
	{
		Name:         "Fury of the Frost Giant",
		Category:    "General",
		Prerequisite: "Strike of the Giants (Frost Giant)",
		Source:       "Bigby Presents: Glory of the Giants",
		ASIOptions:   []string{"str", "con", "wis"},
		Description:  "Harness Frost Giant power.\n\n• Frigid Retaliation: When hit by a melee attack, use Reaction to deal Cold damage equal to 1d6 + PB to the attacker. Proficiency Bonus times per Long Rest.\n\nGrants +1 Strength, Constitution, or Wisdom.",
	},
	{
		Name:         "Guile of the Cloud Giant",
		Category:    "General",
		Prerequisite: "Strike of the Giants (Cloud Giant)",
		Source:       "Bigby Presents: Glory of the Giants",
		ASIOptions:   []string{"str", "con", "cha"},
		Description:  "Harness Cloud Giant power.\n\n• Misty Form: Bonus Action to become partially misty — attacks against you have Disadvantage until start of your next turn. Proficiency Bonus times per Long Rest.\n\nGrants +1 Strength, Constitution, or Charisma.",
	},
	{
		Name:         "Keenness of the Stone Giant",
		Category:    "General",
		Prerequisite: "Strike of the Giants (Stone Giant)",
		Source:       "Bigby Presents: Glory of the Giants",
		ASIOptions:   []string{"str", "con", "wis"},
		Description:  "Harness Stone Giant power.\n\n• Stone Sense: Tremorsense 30 ft. Advantage on Perception checks relying on touch or vibration.\n\nGrants +1 Strength, Constitution, or Wisdom.",
	},
	{
		Name:         "Soul of the Storm Giant",
		Category:    "General",
		Prerequisite: "Strike of the Giants (Storm Giant)",
		Source:       "Bigby Presents: Glory of the Giants",
		ASIOptions:   []string{"str", "wis", "cha"},
		Description:  "Harness Storm Giant power.\n\n• Stormy Aura: When a creature hits you with an attack, use Reaction to push them 10 ft away and deal Lightning or Thunder damage equal to your PB. Proficiency Bonus times per Long Rest.\n\nGrants +1 Strength, Wisdom, or Charisma.",
	},
	{
		Name:         "Vigor of the Hill Giant",
		Category:    "General",
		Prerequisite: "Strike of the Giants (Hill Giant)",
		Source:       "Bigby Presents: Glory of the Giants",
		ASIOptions:   []string{"str", "con", "wis"},
		Description:  "Harness Hill Giant power.\n\n• Bulwark: When you take damage, reduce it by an amount equal to your PB (Proficiency Bonus times per Long Rest).\n\nGrants +1 Strength, Constitution, or Wisdom.",
	},
	{
		Name:        "Rune Shaper",
		Category:    "General",
		Source:      "Bigby Presents: Glory of the Giants",
		ASIOptions:  []string{},
		Description: "Master of giant rune magic. Learn to carve giant runes — gain 2 Runes from the Giant Rune list. Each Rune can be inscribed on an object and grants a specific magical effect. Rune charges recharge on Long Rest.",
	},

	// =========================================================
	// FEATS — Planescape: Adventures in the Multiverse
	// =========================================================
	{
		Name:         "Scion of the Outer Planes",
		Category:    "Other",
		Source:       "Planescape: Adventures in the Multiverse",
		ASIOptions:   []string{},
		Description:  "Choose one Outer Plane (Abyss, Mechanus, Limbo, Mount Celestia, etc.). Gain a cantrip and one 1st-level spell from that plane's associated magic list. Cast the 1st-level spell once per Long Rest without a slot. The plane shapes your alignment and appearance subtly.",
	},
	{
		Name:         "Planar Wanderer",
		Category:    "Other",
		Source:       "Planescape: Adventures in the Multiverse",
		ASIOptions:   []string{},
		Description:  "Hardened by travel across the planes.\n\n• Planar Acclimation: Advantage on saves against environmental hazards from planar travel (extreme temperatures, gravity shifts, etc.).\n• Resistance: Resistance to one damage type associated with your most-visited plane (chosen on taking feat).",
	},
	{
		Name:         "Outlands Envoy",
		Category:    "Other",
		Source:       "Planescape: Adventures in the Multiverse",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Diplomat of the Outlands.\n\n• Languages: Learn two additional languages.\n• Planar Lore: Proficiency in Arcana and History related to the planes.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Cohort of Chaos",
		Category:    "Other",
		Source:       "Planescape: Adventures in the Multiverse",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Born of Limbo's pure chaos. After each Long Rest, roll on a table to determine a random magical effect that persists until your next Long Rest (bonus to a stat, random cantrip, environmental aura, etc.).\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Agent of Order",
		Category:    "Other",
		Source:       "Planescape: Adventures in the Multiverse",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Agent of Mechanus.\n\n• Stasis Field: Once per Long Rest, when a creature fails a save against one of your spells or abilities, reduce their speed to 0 until end of their next turn.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Baleful Scion",
		Category:    "Other",
		Source:       "Planescape: Adventures in the Multiverse",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Born under dark omens.\n\n• Necrotic Restoration: When a creature fails a save against your spell or ability, regain HP equal to half your PB.\n\nGrants +1 to any ability score.",
	},
	{
		Name:         "Righteous Heritor",
		Category:    "Other",
		Source:       "Planescape: Adventures in the Multiverse",
		ASIOptions:   []string{"str", "dex", "con", "int", "wis", "cha"},
		Description:  "Born of Mount Celestia's light.\n\n• Protective Light: When an ally within 30 ft is hit by an attack, use Reaction to give them Resistance to that attack's damage (once per Long Rest).\n\nGrants +1 to any ability score.",
	},

	// =========================================================
	// FEATS — D&D: World of Warcraft Gameplay Expansion
	// =========================================================
	{
		Name:         "Arathi Heritage",
		Category:     "Origin",
		Prerequisite: "Human species",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{},
		Description:  "Human Origin feat. You are descended from the Arathi — humans with mixed elven bloodlines.\n\n• Fey Ancestry: You have Advantage on saving throws to avoid or end the Charmed condition on yourself.\n• Lethargy Resilience: When you fail a saving throw to avoid or end the Unconscious condition, you can succeed instead. Once you use this trait, you can't use it again until you finish a number of Long Rests equal to 1d4.",
	},
	{
		Name:         "Child of the Sea",
		Category:     "Origin",
		Prerequisite: "Human species",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{},
		Description:  "Human Origin feat. As a Kul Tiran, you have a deep affinity with the ocean.\n\n• Lasting Breath: You can hold your breath for a number of minutes equal to 2 + your Constitution modifier (minimum 1 minute).\n• Ocean Born: You have a Swim Speed equal to your walking Speed.",
	},
	{
		Name:         "Will to Survive",
		Category:     "Origin",
		Prerequisite: "Human species",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{},
		Description:  "Human Origin feat. Draw on the proud heritage of Stormwind or Stromgarde.\n\n• Will to Survive: When you have the Incapacitated condition but not the Unconscious condition, you can ignore the Incapacitated condition on your turn. If you do, you gain 1 Exhaustion level.",
	},
	{
		Name:         "Clearcasting",
		Category:     "General",
		Prerequisite: "Level 4+",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{"int"},
		Description:  "Mage General feat from the World of Warcraft Gameplay Expansion.\n\n• Ability Score Increase: +1 Intelligence.\n• Clearcasting: When you score a Critical Hit with a spell's attack roll, you can take a Reaction to cast a cantrip with a casting time of an action.\n• Force Adept: When you roll damage for a spell you cast that deals Force damage, treat any 1 on a damage die as a 2.",
	},
	{
		Name:         "Elusive Brawler",
		Category:     "General",
		Prerequisite: "Level 4+, Dexterity and Wisdom 13+",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{"dex", "wis"},
		Description:  "Monk General feat from the World of Warcraft Gameplay Expansion.\n\n• Ability Score Increase: +1 Dexterity or Wisdom.\n• Reactive Dodge: When you take damage, you can take a Reaction to take the Dodge action.",
	},
	{
		Name:         "Enveloping Mist",
		Category:     "General",
		Prerequisite: "Level 4+, Dexterity and Wisdom 13+",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{"dex", "wis"},
		Description:  "Monk General feat from the World of Warcraft Gameplay Expansion.\n\n• Ability Score Increase: +1 Dexterity or Wisdom.\n• Enveloping Mist: When you cast a spell or use a feature to restore Hit Points to a creature, the creature is wrapped in a healing mist. Roll one of the dice from the feature that healed it, and note that number as the creature's Life Cocoon value.\n\nIf the creature is hit by an attack roll before the start of its next turn, you can take a Reaction to reduce the damage it takes from that attack by its Life Cocoon value. The mist then disappears.\n\nAt the start of the creature's next turn, if the mist persists, the creature gains Temporary Hit Points equal to its Life Cocoon value.",
	},
	{
		Name:         "Fingers of Frost",
		Category:     "General",
		Prerequisite: "Level 4+",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{"int"},
		Description:  "Mage General feat from the World of Warcraft Gameplay Expansion.\n\n• Ability Score Increase: +1 Intelligence.\n• Cold Mastery: Spells you cast ignore Resistance to Cold damage.\n• Frostbite: When you deal Cold damage to a creature that has the Restrained condition, it takes extra Cold damage. Roll a number of d4s equal to your Proficiency Bonus and add them together.",
	},
	{
		Name:         "Fists of Fury",
		Category:     "General",
		Prerequisite: "Level 4+, Dexterity and Wisdom 13+",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{"dex", "wis"},
		Description:  "Monk General feat from the World of Warcraft Gameplay Expansion.\n\n• Ability Score Increase: +1 Dexterity or Wisdom.\n• Clean Hits: When you roll damage for an attack with an Unarmed Strike or a weapon that has the Light property, treat any 1 on a damage die as a 2.\n• Combo Strikes: When you deal damage to a creature with an Unarmed Strike, you gain a +1 bonus to the damage roll for each time you previously hit that creature with a melee attack roll in the same turn.",
	},
	{
		Name:         "Hot Streak",
		Category:     "General",
		Prerequisite: "Level 4+",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{"int"},
		Description:  "Mage General feat from the World of Warcraft Gameplay Expansion.\n\n• Ability Score Increase: +1 Intelligence.\n• Fire Mastery: Spells you cast ignore Resistance to Fire damage.\n• Ignite: When a spell you cast deals Fire damage to a creature, the target starts burning. When you deal Fire damage to a creature that is already burning, the flames become more severe, increasing the burning damage by 1d4.",
	},
	{
		Name:        "Inscription Adept",
		Category:    "General",
		Source:      "World of Warcraft Homebrew",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Skilled in the arcane art of Inscription.\n\n• Tool Proficiency: Calligrapher's Supplies.\n• Scroll Craft: Can craft spell scrolls of 1st–2nd level in half the normal time and cost.\n• Glyph Knowledge: Advantage on Arcana checks to identify magical inscriptions or wards.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:         "Stagger and Sway",
		Category:     "General",
		Prerequisite: "Level 4+, Dexterity and Wisdom 13+",
		Source:       "World of Warcraft Gameplay Expansion",
		ASIOptions:   []string{"dex", "wis"},
		Description:  "Monk General feat from the World of Warcraft Gameplay Expansion.\n\n• Ability Score Increase: +1 Dexterity or Wisdom.\n• Defer Damage: When you take damage, reduce the damage you take by your Dexterity modifier (minimum of 1). Then add a d6 to your Delayed Reaction pool. At the end of your turn, remove all the dice from your Delayed Reaction pool and roll them. You take Force damage equal to the total rolled.\n• Purify: As a Bonus Action, you can remove a number of dice equal to your Wisdom modifier from your Delayed Reaction pool.",
	},
	{
		Name:        "Void Warrior",
		Category:    "Fighting Style",
		Source:      "World of Warcraft Gameplay Expansion",
		ASIOptions:  []string{},
		Description: "Fighting Style feat for Demon Hunters from the World of Warcraft Gameplay Expansion.\n\n• Void Cantrips: Learn 2 cantrips from the Warlock spell list. Wisdom is your spellcasting ability for these cantrips.",
	},

	// =========================================================
	// FEATS — Fizban's Treasury of Dragons
	// =========================================================
	{
		Name:        "Gift of the Chromatic Dragon",
		Category:    "Other",
		Source:      "Fizban's Treasury of Dragons",
		ASIOptions:  []string{},
		Description: "Infuse yourself with Chromatic dragon power.\n\n• Chromatic Infusion: As a Bonus Action, touch a weapon — it deals +1d4 Acid, Cold, Fire, Lightning, or Poison damage (your choice) for 1 minute. Once per Long Rest.\n• Reactive Scales: When damaged, use Reaction for Resistance to Acid, Cold, Fire, Lightning, or Poison (once per Long Rest).",
	},
	{
		Name:        "Gift of the Gem Dragon",
		Category:    "Other",
		Source:      "Fizban's Treasury of Dragons",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Infuse yourself with Gem dragon power.\n\n• Telekinetic Reprisal: When hit by a melee attack, use Reaction to push the attacker up to 10 ft (STR save). Once per Long Rest.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Gift of the Metallic Dragon",
		Category:    "Other",
		Source:      "Fizban's Treasury of Dragons",
		ASIOptions:  []string{},
		Description: "Infuse yourself with Metallic dragon power.\n\n• Draconic Healing: Learn Cure Wounds — cast using CON or CHA (Proficiency Bonus times per Long Rest).\n• Protective Wings: When a creature within 5 ft is hit by an attack, use Reaction to give them +1d4 AC for that attack (once per Long Rest).",
	},

	// =========================================================
	// FEATS — Forgotten Realms: Heroes of Faerûn
	// =========================================================
	{
		Name:        "Spellfire Spark",
		Category:    "Origin",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{},
		Description: "You possess a spark of Spellfire, the most ancient of Faerûnian magic.\n\n• Absorb Magic: When hit by a magical attack, reduce damage by 1d6 + CON modifier (once per Short Rest).\n• Spellfire Burst: Expend absorbed magic as a Bonus Action to regain 1 HP per spell level absorbed.",
	},
	{
		Name:        "Harper Agent",
		Category:    "Origin",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{},
		Description: "Trained as an agent of the Harpers.\n\n• Harper Training: Proficiency in Insight and one of: Arcana, History, or Stealth.\n• Cipher Knowledge: Advantage on checks to send or decode hidden messages.\n• Network: Can contact a Harper contact in any major city for safe haven or information.",
	},
	{
		Name:        "Lords Alliance Agent",
		Category:    "Origin",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{},
		Description: "Agent of the Lords' Alliance, the coalition of Faerûnian rulers.\n\n• Diplomatic Training: Proficiency in History and Persuasion.\n• Authority: Can invoke the Lords' Alliance name in civilized Faerûn — civilians are helpful, city guards neutral.\n• Resources: Access to Alliance safehouses and basic supplies in member cities.",
	},
	{
		Name:        "Emerald Enclave Fledgling",
		Category:    "Origin",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{},
		Description: "Initiate of the Emerald Enclave, guardians of the natural order.\n\n• Nature's Ally: Proficiency in Nature and Survival.\n• Speak with Animals: Cast once per Long Rest without a slot.\n• Enclave Knowledge: Advantage on checks related to natural creatures, plant life, and weather.",
	},
	{
		Name:        "Zhentarim Ruffian",
		Category:    "Origin",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{},
		Description: "Enforcer trained by the Black Network.\n\n• Intimidation Training: Proficiency in Intimidation and one of: Athletics, Stealth, or Thieves' Tools.\n• Threat Display: Advantage on Intimidation checks against merchants, common folk, and those without criminal connections.",
	},
	{
		Name:        "Purple Dragon Rook",
		Category:    "Origin",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{},
		Description: "Recruit of the Purple Dragons, elite soldiers of Cormyr.\n\n• Military Training: Proficiency in Athletics and Persuasion.\n• Formation Fighting: When adjacent to an ally who also has this feat, you each gain +1 to AC.",
	},
	{
		Name:        "Tyro of the Gauntlet",
		Category:    "Origin",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{},
		Description: "Novice of the Order of the Gauntlet, holy warriors against evil.\n\n• Sacred Training: Proficiency in Religion and Medicine.\n• Divine Favor: Cast Divine Favor once per Long Rest without a slot (Wisdom spellcasting).",
	},
	{
		Name:        "Cult of the Dragon Initiate",
		Category:    "Origin",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{},
		Description: "Initiate of the Cult of the Dragon.\n\n• Draconic Whispers: Proficiency in Arcana and Deception.\n• Dragon Reverence: Advantage on Persuasion checks with Cultists and Chromatic dragons.",
	},
	{
		Name:        "Spellfire Adept",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Prerequisite: "Spellfire Spark feat",
		Description: "Your Spellfire has grown in power.\n\n• Spellfire Heal: Use absorbed magic to restore HP equal to PB × spell level to yourself or an adjacent creature.\n• Spellfire Blast: Expend 2+ spell levels to deal 1d6 Radiant damage per level (60 ft range) to a creature. CON save for half.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Enclave Magic",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Trained in the nature magic of the Emerald Enclave.\n\n• Nature Cantrip: Learn Shillelagh or Thorn Whip.\n• Enclave Spell: Learn Entangle — cast once per Long Rest without a slot.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Harper Teamwork",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Harper training in coordinated action.\n\n• Coordinated Strike: When you and an ally both attack the same target in a round, deal +1d4 damage on your next hit against that target.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Order's Resilience",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"str", "wis", "cha"},
		Description: "Trained resilience of the Order of the Gauntlet.\n\n• Stalwart: Advantage on saves against Fear and Charm effects.\n• Lay Low: Once per Long Rest, Resistance to one damage instance as a Reaction.\n\nGrants +1 Strength, Wisdom, or Charisma.",
	},
	{
		Name:        "Purple Dragon Commandant",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"str", "dex"},
		Prerequisite: "Purple Dragon Rook feat",
		Description: "Seasoned Purple Dragon officer.\n\n• Rally: Once per Short Rest, give allies within 30 ft who can hear you Advantage on their next attack roll or saving throw.\n• Formation Shield: Adjacent allies benefit from your Formation Fighting bonus.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Lordly Resolve",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"str", "cha"},
		Description: "Noble resolve of a Faerûnian lord.\n\n• Commanding Presence: Advantage on Persuasion checks when in a position of authority.\n• Dauntless: Immune to the Frightened condition from creatures of Challenge Rating equal to or lower than your level.\n\nGrants +1 Strength or Charisma.",
	},
	{
		Name:        "Street Justice",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"str", "dex"},
		Description: "Fighting style of Faerûn's urban criminals.\n\n• Dirty Strike: Once per turn, if you have Advantage on an attack roll, deal +2d4 damage on a hit.\n• Alley Escape: When targeted by an opportunity attack, your speed doesn't decrease to 0 if hit.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Zhentarim Tactics",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Black Network battlefield tactics.\n\n• Flanking Expertise: When flanking an enemy with an ally, your attacks deal +1d4 damage.\n• Network Contacts: Advantage on checks to find illegal goods, fences, or hired muscle in urban areas.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Cold Caster",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Specialization in Cold magic.\n\n• Piercing Cold: When you deal Cold damage, reduce the target's speed by 10 ft until the end of their next turn.\n• Frostbite: Critical hits with Cold spells inflict the Restrained condition until end of their next turn.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Dragonscarred",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"con", "cha"},
		Description: "Marked by dragon fire or acid — the wounds have transformed you.\n\n• Draconic Resistance: Resistance to one damage type (Acid, Cold, Fire, Lightning, or Poison) based on the dragon that scarred you.\n• Draconic Intimidation: Advantage on Intimidation checks — your scars unsettle others.\n\nGrants +1 Constitution or Charisma.",
	},
	{
		Name:        "Fairy Trickster",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Fey mischief made manifest.\n\n• Minor Illusion: Know the Minor Illusion cantrip.\n• Vexing Hex: Once per Short Rest, impose Disadvantage on a creature's next saving throw against magic.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Genie Magic",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Touched by genie magic of the Elemental Planes.\n\n• Wish Echo: Once per Long Rest, cast one spell you've previously cast within the last minute without expending a spell slot (3rd level or lower).\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Mythal Touched",
		Category:    "General",
		Source:      "Forgotten Realms: Heroes of Faerûn",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Infused with the ancient elvish mythal magic.\n\n• Mythal Protection: Resistance to one school of magic's damage (chosen on taking feat).\n• Ancient Power: Once per Long Rest, counterspell at 3rd level without a slot.\n\nGrants +1 to any ability score.",
	},

	// =========================================================
	// FEATS — Astarion's Book of Hungers
	// =========================================================
	{
		Name:        "Tireless Reveler",
		Category:    "Origin",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{},
		Description: "The night is yours.\n\n• Night Owl: Need only 2 hours of rest for a Short Rest's benefits. Full rest counts as only 4 hours of sleep.\n• Reveler's Charm: Advantage on Persuasion checks in social settings at night.",
	},
	{
		Name:        "Vampire Hunter",
		Category:    "Origin",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{},
		Description: "Dedicated vampire slayer.\n\n• Hunter's Knowledge: Proficiency in Religion. Know weaknesses and lore of vampires.\n• Sacred Weapon: When striking undead or fiends with a weapon, deal +1d4 Radiant damage.\n• Detect Undead: Sense undead presence within 30 ft (like Detect Evil and Good for Undead only). Once per Short Rest.",
	},
	{
		Name:        "Vampire's Plaything",
		Category:    "Origin",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{},
		Description: "Marked by a vampire's attention.\n\n• Blood Bond: Resistance to Necrotic damage.\n• Enthralled: Advantage on saves against Charmed by undead, but Disadvantage on saves against Charmed by the specific vampire who marked you.\n• Vitality Drain: When a creature drains your blood (necrotic attack), you regain 1d4 HP as the bond sustains you.",
	},
	{
		Name:        "Bloodlust",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"str", "dex", "con"},
		Description: "Feral fighting instinct.\n\n• Blood Frenzy: Advantage on melee attack rolls against creatures that are below half their HP maximum.\n• Reckless Charge: Once per turn, deal +1d6 damage on a hit, but the target can make one attack against you as a Reaction.\n\nGrants +1 Strength, Dexterity, or Constitution.",
	},
	{
		Name:        "Bomber",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"dex"},
		Description: "Expert at throwing explosive devices.\n\n• Precision Throw: +2 to attack rolls with thrown improvised explosive weapons.\n• Quick Fuse: Can throw a bomb as a Bonus Action.\n\nGrants +1 Dexterity.",
	},
	{
		Name:        "Cloying Mists",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Command sinister mists.\n\n• Veil: Create a 10-ft-radius sphere of magical mist within 60 ft that lasts 1 minute — Lightly Obscured inside. Once per Short Rest.\n• Mist Step: Can teleport between two points both inside a Veil cloud as a Bonus Action.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Delicious Pain",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Pain only sharpens your focus.\n\n• Pain Rush: When you take damage that reduces you below half your HP maximum, gain Advantage on your next attack roll or ability check before the end of your next turn.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Light Bringer",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Specialized in combating creatures of darkness.\n\n• Radiant Infusion: When dealing Radiant damage, deal +1d4 extra damage to undead and fiends.\n• Holy Symbol: Undead within 10 ft of you have Disadvantage on attack rolls when you present a holy symbol as a Bonus Action.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Love Bites",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Your bite carries supernatural allure.\n\n• Bite Attack: Unarmed strike option — 1d4 Piercing damage + CON modifier. On hit, target must succeed DC (8 + PB + CHA) WIS save or be Charmed until end of their next turn.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Putrefy",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Command death energy to rot flesh.\n\n• Rot Touch: As a Magic action, touch a creature and deal 1d8 Necrotic damage — the creature can't regain HP until the start of your next turn. Proficiency Bonus times per Long Rest.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Rebuke",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Punish those who strike at you.\n\n• Retaliation: When a creature hits you with an attack, use a Reaction to deal 1d8 damage of a type you have resistance to, back to the attacker. Once per turn.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Treacherous Allure",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Supernatural magnetism.\n\n• Beguile: Once per Short Rest, as a Bonus Action, force a creature within 30 ft to make a WIS save (DC 8 + PB + CHA) or move up to its speed toward you.\n• Allure Aura: Creatures that fail the save also have Disadvantage on the first attack they make against you that turn.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Vampire Touched",
		Category:    "General",
		Source:      "Astarion's Book of Hungers",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Infused with vampiric essence.\n\n• Blood Drain: When you deal Necrotic damage, regain HP equal to half the damage dealt (once per turn).\n• Undead Sight: Darkvision 60 ft. See through magical darkness created by undead.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Boon of Blazing Dawn",
		Category:    "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Astarion's Book of Hungers",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Radiance of the first light.\n\n• Dawn Burst: Once per Long Rest, as a Magic action, emit blinding radiance — creatures within 30 ft take 6d8 Radiant damage (CON save for half) and are Blinded until end of their next turn.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Boon of Looming Shadows",
		Category:    "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Astarion's Book of Hungers",
		ASIOptions:  []string{"str", "dex", "con", "int", "wis", "cha"},
		Description: "Become one with shadow.\n\n• Shadow Step: Once per turn, teleport up to 60 ft to a point you can see in Dim Light or Darkness as a Bonus Action.\n• Shadow Form: Once per Long Rest, become a Shadow for 1 minute — invisible in dim/dark, Resistance to all damage except Radiant and Force.\n\nGrants +1 to any ability score.",
	},
	{
		Name:        "Boon of Misty Escape",
		Category:    "Epic Boon",
		Prerequisite: "Level 19+",
		Source:       "Astarion's Book of Hungers",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Escape death like mist.\n\n• Mist Form: Once per Long Rest, when you would die (not just reach 0 HP), transform into mist instead. You are Incapacitated and can move up to 100 ft before reforming with 1 HP at the destination.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},

	// =========================================================
	// FEATS — The Book of Many Things
	// =========================================================
	{
		Name:        "Cartomancer",
		Category:    "General",
		Source:      "The Book of Many Things",
		ASIOptions:  []string{},
		Description: "Master of card magic.\n\n• Card Focus: Use a deck of cards as a spellcasting focus.\n• Card Tricks: Learn the Prestidigitation cantrip.\n• Sleeve Trick: Once per Long Rest, as a Bonus Action, produce a spell scroll from your sleeve and cast it without being noticed (Sleight of Hand vs Perception).",
	},

	// =========================================================
	// FEATS — D&D Beyond Exclusive
	// =========================================================
	{
		Name:        "Fey Pact",
		Category:    "Other",
		Source:      "D&D Beyond",
		ASIOptions:  []string{},
		Description: "A pact with a Fey entity.\n\n• Fey Cantrip: Learn one cantrip from the Druid or Bard list.\n• Fey Bargain: Once per Long Rest, ask the fey patron a yes/no question — they must answer truthfully, but may answer evasively.",
	},
	{
		Name:        "Infernal Pact",
		Category:    "Other",
		Source:      "D&D Beyond",
		ASIOptions:  []string{},
		Description: "A pact with an Infernal entity.\n\n• Infernal Cantrip: Learn one cantrip from the Warlock list.\n• Dark Bargain: Once per Long Rest, deal an extra 2d6 Necrotic damage on a hit — but take 1d6 Necrotic damage yourself.",
	},
	{
		Name:        "Shadow Pact",
		Category:    "Other",
		Source:      "D&D Beyond",
		ASIOptions:  []string{},
		Description: "A pact with a shadow entity.\n\n• Shadow Cantrip: Learn Minor Illusion.\n• Shadow Favor: Once per Long Rest, become Invisible until end of your next turn as a Bonus Action.",
	},
	{
		Name:        "Upper Planes Pact",
		Category:    "Other",
		Source:      "D&D Beyond",
		ASIOptions:  []string{},
		Description: "A pact with a Celestial entity.\n\n• Celestial Cantrip: Learn Light or Sacred Flame.\n• Heavenly Bargain: Once per Long Rest, Cure Wounds on yourself or an ally as a Bonus Action (1d8 + WIS modifier).",
	},
	{
		Name:        "Pack Fighting",
		Category:    "Fighting Style",
		Source:      "D&D Beyond",
		ASIOptions:  []string{},
		Description: "Expert coordinated fighter.\n\n• Pack Tactics: When an ally is adjacent to your target, your attack rolls have Advantage.",
	},
	{
		Name:        "Prone Fighting",
		Category:    "Fighting Style",
		Source:      "D&D Beyond",
		ASIOptions:  []string{},
		Description: "Expert at fighting from the ground.\n\n• Ground Mastery: No Disadvantage on melee attack rolls while Prone. Standing up only costs 5 ft of movement.",
	},
	{
		Name:        "Fey Sentinel",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Fey ward against intrusion.\n\n• Ward: Spend 10 minutes to place an invisible magical ward in a 30-ft area. Sense when any creature enters the ward (name and creature type). Once per Long Rest.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Fey Tormentor",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Cruel fey magic.\n\n• Torment: Once per Short Rest, force a creature within 30 ft to make a WIS save or be Frightened of you for 1 minute.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Infernal Bulwark",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"con", "cha"},
		Description: "Infernal fire hardens your defenses.\n\n• Hellfire Shield: When you cast a spell that deals Fire damage, gain Temporary HP equal to the spell's level × 2.\n\nGrants +1 Constitution or Charisma.",
	},
	{
		Name:        "Infernal Dragoon",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"con", "cha"},
		Description: "Mounted infernal combatant.\n\n• Hellrider: When mounted on an infernal or fiendish steed, your melee attacks deal +1d6 Fire damage.\n• Blazing Charge: When your mount Dashes, you deal +1d8 Fire on the first melee hit that turn.\n\nGrants +1 Constitution or Charisma.",
	},
	{
		Name:        "Shadow Trapper",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"str", "wis"},
		Description: "Hunt from the darkness.\n\n• Shadow Snare: Once per Short Rest, as a Bonus Action while Hidden, place a shadow snare at a point within 30 ft. First creature to enter that point is Restrained until it succeeds a STR save (DC 8 + PB + WIS).\n\nGrants +1 Strength or Wisdom.",
	},
	{
		Name:        "Shadow Weaver",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Weave shadow into tangible form.\n\n• Shadow Grasp: Once per Short Rest, create a shadow hand within 30 ft that Restrains a creature (STR save DC 8 + PB + spellcasting modifier) for up to 1 minute.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Shifting Combatant",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"str", "dex"},
		Description: "Expert at repositioning in combat.\n\n• Combat Slide: When you hit with a melee attack, move up to 10 ft without provoking Opportunity Attacks.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Tactical Combatant",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"str", "dex"},
		Description: "Superior battlefield tactics.\n\n• Read the Field: Once per Short Rest, choose a creature you can see — until your next Short Rest, you know its HP maximum, immunities, and resistances.\n\nGrants +1 Strength or Dexterity.",
	},
	{
		Name:        "Ysgardian Warrior",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"str", "dex", "con"},
		Description: "Warrior trained in the brutal traditions of Ysgard.\n\n• Reckless Assault: Once per turn, take -2 to AC to deal +1d6 on all melee attacks until start of your next turn.\n• Die Hard: When reduced to 0 HP, make a DC 10 CON save — on success, drop to 1 HP instead (once per Long Rest).\n\nGrants +1 Strength, Dexterity, or Constitution.",
	},
	{
		Name:        "Elysium Diplomat",
		Category:    "General",
		Source:      "D&D Beyond",
		ASIOptions:  []string{"int", "wis", "cha"},
		Description: "Peacemaker gifted by Elysium.\n\n• Calm Emotions: Cast Calm Emotions once per Long Rest without a slot.\n• Blessed Words: Advantage on Persuasion checks when attempting to prevent violence or negotiate peace.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},

	// =========================================================
	// FEATS — Lorwyn: First Light (Magic: The Gathering Crossover)
	// =========================================================
	{
		Name:        "Child of the Sun",
		Category:    "Origin",
		Source:      "Lorwyn: First Light",
		ASIOptions:  []string{},
		Description: "Born under Lorwyn's perpetual sun.\n\n• Radiant Nature: Know the Light cantrip. Resistance to Radiant damage.\n• Bright Step: Once per Long Rest, teleport to a point of bright light within 60 ft.",
	},
	{
		Name:        "Shadowmoor Hexer",
		Category:    "Origin",
		Source:      "Lorwyn: First Light",
		ASIOptions:  []string{},
		Description: "Touched by the Shadowmoor's dark magic.\n\n• Hex Cantrip: Know the Vicious Mockery cantrip.\n• Faerie Curse: Once per Long Rest, curse a creature within 30 ft — it has Disadvantage on one type of roll (chosen on casting) for 1 minute (WIS save to resist).",
	},

	// =========================================================
	// FEATS — Dragonlance: Shadow of the Dragon Queen
	// =========================================================
	{
		Name:        "Squire of Solamnia",
		Category:    "Other",
		Source:      "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:  []string{},
		Description: "Squire of the Knights of Solamnia.\n\n• Mount Up: Mounting or dismounting a creature costs only 5 ft of movement.\n• Precise Strike: Once per turn, once per Short Rest — reroll one attack roll against a creature your mount is adjacent to, using the new result.",
	},
	{
		Name:        "Knight of the Crown",
		Category:    "Other",
		Source:      "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:  []string{"str", "dex", "con"},
		Prerequisite: "Squire of Solamnia feat",
		Description: "Knight of the Crown — first rank of the Knights of Solamnia, honoring Strength.\n\n• Strength of the Crown: Once per Short Rest, add your PB to a Strength check or saving throw.\n• Crown's Protection: When an ally within 5 ft would take damage, use Reaction to grant them Resistance to that damage.\n\nGrants +1 Strength, Dexterity, or Constitution.",
	},
	{
		Name:        "Knight of the Sword",
		Category:    "Other",
		Source:      "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:  []string{"int", "wis", "cha"},
		Prerequisite: "Knight of the Crown feat",
		Description: "Knight of the Sword — honoring Courage and Wisdom.\n\n• Sword's Justice: Once per Short Rest, when you miss a melee attack, reroll it.\n• Shield of Wisdom: Advantage on WIS saves. Proficiency in WIS saves if not already.\n\nGrants +1 Intelligence, Wisdom, or Charisma.",
	},
	{
		Name:        "Knight of the Rose",
		Category:    "Other",
		Source:      "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:  []string{"con", "wis", "cha"},
		Prerequisite: "Knight of the Sword feat",
		Description: "Knight of the Rose — highest rank, honoring Honor and Obedience.\n\n• Rose's Honor: Allies within 10 ft gain +1 to attack rolls and saving throws.\n• Honorbound: Immune to the Frightened condition. Advantage on Charisma checks when representing the Order.\n\nGrants +1 Constitution, Wisdom, or Charisma.",
	},
	{
		Name:        "Initiate of High Sorcery",
		Category:    "Other",
		Source:      "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:  []string{},
		Description: "Initiate of one of the three Mages of High Sorcery orders (White, Red, or Black Robes).\n\n• Order Cantrip: Gain a cantrip based on your order.\n• Order Spell: Learn one 1st-level spell from your order's list — cast once per Long Rest without a slot.",
	},
	{
		Name:        "Adept of the White Robes",
		Category:    "Other",
		Prerequisite: "Initiate of High Sorcery (White) feat",
		Source:       "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:   []string{},
		Description:  "Adept of the White Robes (Good). Devoted to Solinari.\n\n• Protective Ward: When you or a creature within 30 ft fails a save, use Reaction to add your PB to the roll (once per Long Rest).\n• White Robe Spells: Learn additional White Robe spells from the Order's list.",
	},
	{
		Name:        "Adept of the Red Robes",
		Category:    "Other",
		Prerequisite: "Initiate of High Sorcery (Red) feat",
		Source:       "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:   []string{},
		Description:  "Adept of the Red Robes (Neutral). Devoted to Lunitari.\n\n• Magical Balance: Once per Long Rest, when you roll for damage with a spell, roll one extra die and choose which result to use.\n• Red Robe Spells: Learn additional Red Robe spells from the Order's list.",
	},
	{
		Name:        "Adept of the Black Robes",
		Category:    "Other",
		Prerequisite: "Initiate of High Sorcery (Black) feat",
		Source:       "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:   []string{},
		Description:  "Adept of the Black Robes (Evil). Devoted to Nuitari.\n\n• Dread Countenance: Once per Long Rest, when a creature fails a save against your spell, Frighten it until end of its next turn.\n• Black Robe Spells: Learn additional Black Robe spells from the Order's list.",
	},
	{
		Name:        "Divinely Favored",
		Category:    "Other",
		Source:      "Dragonlance: Shadow of the Dragon Queen",
		ASIOptions:  []string{},
		Description: "Touched by a Dragonlance deity (Paladine, Takhisis, Reorx, etc.).\n\n• Divine Cantrip: Know one cantrip from your deity's domain.\n• Divine Spell: Learn one 1st-level spell tied to your deity — cast once per Long Rest without a slot.",
	},

	// =========================================================
	// FEATS — Strixhaven: A Curriculum of Chaos
	// =========================================================
	{
		Name:        "Strixhaven Initiate",
		Category:    "Other",
		Source:      "Strixhaven: A Curriculum of Chaos",
		ASIOptions:  []string{},
		Description: "Student of one of Strixhaven's colleges (Lorehold, Prismari, Quandrix, Silverquill, or Witherbloom).\n\n• Two Cantrips from your college's spell list.\n• One 1st-level spell from that list — cast once per Long Rest without slot.\n• Study Group: Once per Long Rest, give an ally Advantage on an Intelligence check.",
	},
	{
		Name:        "Strixhaven Mascot",
		Category:    "Other",
		Prerequisite: "Strixhaven Initiate feat, 4th level",
		Source:       "Strixhaven: A Curriculum of Chaos",
		ASIOptions:  []string{},
		Description: "Bonded with your college's mascot creature.\n\n• Mascot Familiar: Gain a familiar in the form of your college's mascot (Spirit Statue, Fractal, Inkling, etc.) via Find Familiar.\n• Mascot Aid: Once per Long Rest, your mascot can carry out a Help action on your behalf.",
	},

	// =========================================================
	// FEATS — Eberron: Forge of the Artificer (Dragonmarks)
	// =========================================================
	{
		Name:         "Mark of Detection",
		Category:     "Dragonmark",
		Prerequisite: "Half-Elf",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Detection (House Medani). Spells: Detect Magic (cantrip), Detect Poison and Disease, See Invisibility. +1d4 to Perception and Insight checks. Proficiency in Perception and Insight.",
	},
	{
		Name:         "Mark of Finding",
		Category:     "Dragonmark",
		Prerequisite: "Human or Half-Orc",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Finding (House Tharashk). Spells: Hunter's Mark (cantrip-like), Longstrider. Darkvision 60 ft. +1d4 to Perception and Survival checks when tracking or finding creatures.",
	},
	{
		Name:         "Mark of Handling",
		Category:     "Dragonmark",
		Prerequisite: "Human",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Handling (House Vadalis). Spells: Animal Friendship, Speak with Animals. +1d4 to Animal Handling checks. Can calm hostile beasts as a Bonus Action.",
	},
	{
		Name:         "Mark of Healing",
		Category:     "Dragonmark",
		Prerequisite: "Halfling",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Healing (House Jorasco). Spells: Cure Wounds, Lesser Restoration. +1d4 to Medicine checks. When casting healing spells, the target regains +1d4 additional HP.",
	},
	{
		Name:         "Mark of Hospitality",
		Category:     "Dragonmark",
		Prerequisite: "Halfling",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Hospitality (House Ghallanda). Spells: Friends, Prestidigitation, Purify Food and Drink. +1d4 to Persuasion and Performance checks when providing hospitality.",
	},
	{
		Name:         "Mark of Making",
		Category:     "Dragonmark",
		Prerequisite: "Human",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Making (House Cannith). Spells: Mending (cantrip), Magic Weapon. +1d4 to any tool proficiency check when crafting or repairing. Can create basic tools from raw materials in 1 minute.",
	},
	{
		Name:         "Mark of Passage",
		Category:     "Dragonmark",
		Prerequisite: "Human",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Passage (House Orien). Spells: Expeditious Retreat, Misty Step. +10 ft Speed. +1d4 to Athletics and Acrobatics checks related to movement.",
	},
	{
		Name:         "Mark of Scribing",
		Category:     "Dragonmark",
		Prerequisite: "Gnome",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Scribing (House Sivis). Spells: Comprehend Languages, Sending. +1d4 to History and Arcana checks. Can create perfect copies of written texts. Understand and speak any language for 1 hour per Long Rest.",
	},
	{
		Name:         "Mark of Sentinel",
		Category:     "Dragonmark",
		Prerequisite: "Human",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Sentinel (House Deneith). Spells: Blade Ward (cantrip), Shield. +1d4 to Perception and Insight checks. Can't be Surprised. +1 to AC when you haven't moved on your turn.",
	},
	{
		Name:         "Mark of Shadow",
		Category:     "Dragonmark",
		Prerequisite: "Elf",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Shadow (House Phiarlan/Thuranni). Spells: Dancing Lights (cantrip), Disguise Self. +1d4 to Stealth and Deception checks. Can become Invisible until end of next turn as Bonus Action (once per Short Rest).",
	},
	{
		Name:         "Mark of Storm",
		Category:     "Dragonmark",
		Prerequisite: "Half-Elf",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Storm (House Lyrandar). Spells: Fog Cloud, Gust of Wind. Resistance to Lightning and Thunder damage. Fly Speed 30 ft when outdoors (once per Long Rest for 1 hour). +1d4 to Nature and Sailing checks.",
	},
	{
		Name:         "Mark of Warding",
		Category:     "Dragonmark",
		Prerequisite: "Dwarf",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{},
		Description:   "Dragonmark of Warding (House Kundarak). Spells: Alarm, Arcane Lock. +1d4 to Arcana and Investigation checks related to security. Can detect magical traps within 30 ft. Locks and safes you ward are three times harder to bypass.",
	},
	{
		Name:         "Aberrant Dragonmark",
		Category:     "Dragonmark",
		Source:        "Eberron: Forge of the Artificer",
		ASIOptions:    []string{"con"},
		Description:   "An unpredictable, aberrant dragonmark — not tied to any house.\n\n• Two Cantrips from the Sorcerer list.\n• One 1st-level Sorcerer spell — cast once per Long Rest without a slot.\n• Wild Magic: When casting with the aberrant mark, roll a d20. On a 1, roll on the Wild Magic Surge table.\n\nGrants +1 Constitution.",
	},
}
