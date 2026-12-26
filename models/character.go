package models

type ExtraDamageEntry struct {
	Dice    string `json:"dice,omitempty"`
	Flat    *int   `json:"flat,omitempty"`
	Type    string `json:"type"`
	Scaling string `json:"scaling,omitempty"`
}

type CustomWeaponDef struct {
	DamageDice   string             `json:"damageDice"`
	DamageType   string             `json:"damageType"`
	Category     string             `json:"category"`
	Tags         []string           `json:"tags"`
	EnchantBonus int                `json:"enchantBonus"`
	ExtraDamage  []ExtraDamageEntry `json:"extraDamage"`
}

type CustomArmorDef struct {
	BaseAC       int            `json:"baseAC"`
	Category     string         `json:"category"`
	ExtraAC      int            `json:"extraAC"`
	SaveBonuses  map[string]int `json:"saveBonuses,omitempty"`
	SkillBonuses map[string]int `json:"skillBonuses,omitempty"`
	StatBonuses  map[string]int `json:"statBonuses,omitempty"`
}

type CustomSlotItemDef struct {
	ACBonus      int            `json:"acBonus"`
	ArmorType    string         `json:"armorType,omitempty"`
	SaveBonuses  map[string]int `json:"saveBonuses,omitempty"`
	SkillBonuses map[string]int `json:"skillBonuses,omitempty"`
	AtkBonus     int            `json:"atkBonus"`
	DmgBonus     int            `json:"dmgBonus"`
	StatBonuses  map[string]int `json:"statBonuses,omitempty"`
	SetStats     map[string]int `json:"setStats,omitempty"`
	SpellSlots   map[string]int `json:"spellSlots,omitempty"`
	SpellAtkBonus int           `json:"spellAtkBonus"`
	SpellDcBonus  int           `json:"spellDcBonus"`
}

type InventoryItem struct {
	ID             string             `json:"id"`
	Name           string             `json:"name"`
	ItemType       string             `json:"itemType"`
	RefID          string             `json:"refId,omitempty"`
	SlotKey        string             `json:"slotKey,omitempty"`
	Quantity       int                `json:"quantity"`
	Description    string             `json:"description,omitempty"`
	CustomWeapon   *CustomWeaponDef   `json:"customWeapon,omitempty"`
	CustomArmor    *CustomArmorDef    `json:"customArmor,omitempty"`
	CustomSlotItem *CustomSlotItemDef `json:"customSlotItem,omitempty"`
}

type CustomFeat struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

type CustomSpell struct {
	ID            string `json:"id"`
	Name          string `json:"name"`
	Level         int    `json:"level"`
	School        string `json:"school"`
	CastingTime   string `json:"castingTime"`
	Range         string `json:"range"`
	Duration      string `json:"duration"`
	Concentration bool   `json:"concentration"`
	Description   string `json:"description"`
}

type PrimalCompanion struct {
	BeastType  string `json:"beastType"`  // "land", "sea", "sky"
	Name       string `json:"name"`
	AnimalType string `json:"animalType"` // e.g. "Wolf", "Giant Sea Horse", "Giant Eagle"
	CurrentHP  int    `json:"currentHp"`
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
	PrimalCompanion    *PrimalCompanion  `json:"primalCompanion,omitempty"`
	CustomSpells       []CustomSpell     `json:"customSpells"`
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
