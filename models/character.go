package models

type CharacterFeatures struct {
	FightingStyles  map[string]string `json:"fightingStyles"`
	Subclasses      map[string]string `json:"subclasses"`
	Invocations     []string          `json:"invocations"`
	WeaponMasteries []string          `json:"weaponMasteries"`
	LevelFeats      []string          `json:"levelFeats"`
	FeatureChoices  map[string]string `json:"featureChoices"`  // key = "Class:FeatureName"
}

type Character struct {
	ID                       string   `json:"id"`
	Name                     string   `json:"name"`
	LastName                 string   `json:"lastName"`
	Species                  string   `json:"species"`
	Lineage                  string   `json:"lineage"`
	Class                    string   `json:"class"`
	Background               string   `json:"background"`
	Level                    int      `json:"level"`
	Str                      int      `json:"str"`
	Dex                      int      `json:"dex"`
	Con                      int      `json:"con"`
	Int                      int      `json:"int"`
	Wis                      int      `json:"wis"`
	Cha                      int      `json:"cha"`
	HP                       int      `json:"hp"`
	ProficiencyBonus         int      `json:"proficiencyBonus"`
	SkillProficiencies       []string `json:"skillProficiencies"`
	SavingThrowProficiencies []string `json:"savingThrowProficiencies"`
	Feat                     string   `json:"feat"`
	Feat2                    string   `json:"feat2"`
	Equipment                []string `json:"equipment"`
	ArmorType                string   `json:"armorType"`
	Weapon                   string   `json:"weapon"`
	HasShield                bool     `json:"hasShield"`
	HasCape                  bool     `json:"hasCape"`
	HasCowl                  bool     `json:"hasCowl"`
	AC                       int               `json:"ac"`
	EquipmentSlots           map[string]string `json:"equipmentSlots"`
	HeightCm                 float64  `json:"heightCm"`
	WeightKg                 float64  `json:"weightKg"`
	HairColor                string   `json:"hairColor"`
	EyeColor                 string   `json:"eyeColor"`
	SkinColor                string   `json:"skinColor"`
	Age                      int      `json:"age"`
	AbilityBonusPlus2        string   `json:"abilityBonusPlus2"`
	AbilityBonusPlus1        string   `json:"abilityBonusPlus1"`
	BackgroundStory          string            `json:"backgroundStory"`
	CampaignID               string            `json:"campaignId,omitempty"`
	ClassLevels              map[string]int    `json:"classLevels"`
	SpellsKnown              []string          `json:"spellsKnown"`
	CharacterFeatures        CharacterFeatures `json:"characterFeatures"`
	CreatedAt                string            `json:"createdAt,omitempty"`
}
