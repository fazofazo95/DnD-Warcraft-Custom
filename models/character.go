package models

type InventoryItem struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	ItemType    string `json:"itemType"` // "weapon", "armor", "shield", "consumable", "misc"
	RefID       string `json:"refId,omitempty"`
	SlotKey     string `json:"slotKey,omitempty"`
	Quantity    int    `json:"quantity"`
	Description string `json:"description,omitempty"`
}

type CustomFeat struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

type CharacterFeatures struct {
	FightingStyles     map[string]string `json:"fightingStyles"`
	Subclasses         map[string]string `json:"subclasses"`
	Invocations        []string          `json:"invocations"`
	WeaponMasteries    []string          `json:"weaponMasteries"`
	LevelFeats         []string          `json:"levelFeats"`
	FeatureChoices     map[string]string `json:"featureChoices"`
	FreeSpells         []string          `json:"freeSpells"`
	DMFeats            []string          `json:"dmFeats"`
	CustomFeats        []CustomFeat      `json:"customFeats"`
	PreparedSpells     []string          `json:"preparedSpells"`
	NeedsPrepareSpells bool              `json:"needsPrepareSpells"`
	Maneuvers          []string          `json:"maneuvers"`
	SuperiorityDiceMax int               `json:"superiorityDiceMax"`
	SuperiorityDiceRemaining int         `json:"superiorityDiceRemaining"`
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
	Inventory                []InventoryItem   `json:"inventory"`
	Gold                     int               `json:"gold"`
	UserID                   string            `json:"userId,omitempty"`
	CreatedAt                string            `json:"createdAt,omitempty"`
	DMCanEdit                bool              `json:"dmCanEdit,omitempty"`
	LevelUpGranted           bool              `json:"levelUpGranted"`
}
