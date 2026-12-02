package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"dnd-warcraft/models"
)

type Handler struct {
	db        *sql.DB
	JWTSecret string
}

func New(db *sql.DB, jwtSecret string) *Handler {
	return &Handler{db: db, JWTSecret: jwtSecret}
}

func modNum(score int) int {
	return (score - 10) / 2
}

func hitDieForClass(cls string) int {
	switch cls {
	case "Barbarian":
		return 12
	case "Fighter", "Paladin", "Ranger":
		return 10
	case "Sorcerer", "Wizard":
		return 6
	default:
		return 8
	}
}

func scanCharacter(row interface {
	Scan(...any) error
}) (models.Character, error) {
	var c models.Character
	var skills, saves, equipment, equipmentSlots string
	var classLevels, spellsKnown, charFeatures, inventory string
	var hasShield, hasCape, hasCowl, levelUpGranted int
	err := row.Scan(
		&c.ID, &c.Name, &c.LastName, &c.Species, &c.Lineage, &c.Class, &c.Background, &c.Level,
		&c.Str, &c.Dex, &c.Con, &c.Int, &c.Wis, &c.Cha,
		&c.HP, &c.ProficiencyBonus, &skills, &saves, &c.Feat, &c.Feat2, &equipment,
		&c.ArmorType, &c.Weapon, &hasShield, &hasCape, &hasCowl, &c.AC, &equipmentSlots,
		&c.HeightCm, &c.WeightKg, &c.HairColor, &c.EyeColor, &c.SkinColor,
		&c.Age, &c.AbilityBonusPlus2, &c.AbilityBonusPlus1, &c.BackgroundStory, &c.CreatedAt, &c.CampaignID,
		&classLevels, &spellsKnown, &charFeatures, &inventory, &c.Gold, &c.UserID, &levelUpGranted,
	)
	if err != nil {
		return c, err
	}
	c.HasShield = hasShield == 1
	c.HasCape = hasCape == 1
	c.HasCowl = hasCowl == 1
	c.LevelUpGranted = levelUpGranted == 1
	json.Unmarshal([]byte(skills), &c.SkillProficiencies)
	json.Unmarshal([]byte(saves), &c.SavingThrowProficiencies)
	json.Unmarshal([]byte(equipment), &c.Equipment)
	if err := json.Unmarshal([]byte(equipmentSlots), &c.EquipmentSlots); err != nil || c.EquipmentSlots == nil {
		c.EquipmentSlots = map[string]string{}
	}
	if err := json.Unmarshal([]byte(classLevels), &c.ClassLevels); err != nil || c.ClassLevels == nil || len(c.ClassLevels) == 0 {
		c.ClassLevels = map[string]int{c.Class: c.Level}
	}
	if err := json.Unmarshal([]byte(spellsKnown), &c.SpellsKnown); err != nil || c.SpellsKnown == nil {
		c.SpellsKnown = []string{}
	}
	if json.Unmarshal([]byte(charFeatures), &c.CharacterFeatures) != nil {
		c.CharacterFeatures = models.CharacterFeatures{}
	}
	if c.CharacterFeatures.FightingStyles == nil {
		c.CharacterFeatures.FightingStyles = map[string]string{}
	}
	if c.CharacterFeatures.Subclasses == nil {
		c.CharacterFeatures.Subclasses = map[string]string{}
	}
	if c.CharacterFeatures.Invocations == nil {
		c.CharacterFeatures.Invocations = []string{}
	}
	if c.CharacterFeatures.WeaponMasteries == nil {
		c.CharacterFeatures.WeaponMasteries = []string{}
	}
	if c.CharacterFeatures.LevelFeats == nil {
		c.CharacterFeatures.LevelFeats = []string{}
	}
	if c.CharacterFeatures.FeatureChoices == nil {
		c.CharacterFeatures.FeatureChoices = map[string]string{}
	}
	if c.CharacterFeatures.FreeSpells == nil {
		c.CharacterFeatures.FreeSpells = []string{}
	}
	if c.CharacterFeatures.DMFeats == nil {
		c.CharacterFeatures.DMFeats = []string{}
	}
	if c.CharacterFeatures.CustomFeats == nil {
		c.CharacterFeatures.CustomFeats = []models.CustomFeat{}
	}
	if err := json.Unmarshal([]byte(inventory), &c.Inventory); err != nil || c.Inventory == nil {
		c.Inventory = []models.InventoryItem{}
	}
	return c, nil
}

const selectFields = `
	SELECT id, name, last_name, species, lineage, class, background, level,
	       str_score, dex_score, con_score, int_score, wis_score, cha_score,
	       hp, proficiency_bonus, skill_proficiencies, saving_throw_proficiencies,
	       feat, feat2, equipment, armor_type, weapon, has_shield, has_cape, has_cowl, ac, equipment_slots,
	       height_cm, weight_kg, hair_color, eye_color, skin_color,
	       age, ability_bonus_plus2, ability_bonus_plus1, background_story, created_at, campaign_id,
	       class_levels, spells_known, character_features, inventory, gold, user_id, level_up_granted`

func (h *Handler) ListCharacters(w http.ResponseWriter, r *http.Request) {
	user := contextUser(r)
	if user == nil {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode([]models.Character{})
		return
	}

	var query string
	var args []any
	if user.Role == "admin" {
		query = selectFields + " FROM characters WHERE campaign_id = '' ORDER BY created_at DESC"
	} else {
		query = selectFields + " FROM characters WHERE campaign_id = '' AND user_id = ? ORDER BY created_at DESC"
		args = []any{user.ID}
	}
	rows, err := h.db.Query(query, args...)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	characters := []models.Character{}
	for rows.Next() {
		c, err := scanCharacter(rows)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		characters = append(characters, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(characters)
}

func (h *Handler) CreateCharacter(w http.ResponseWriter, r *http.Request) {
	var c models.Character
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	c.ID = uuid.New().String()
	c.Level = 1
	c.ProficiencyBonus = 2
	if u := contextUser(r); u != nil {
		c.UserID = u.ID
	}

	skills, _ := json.Marshal(c.SkillProficiencies)
	saves, _ := json.Marshal(c.SavingThrowProficiencies)
	equipment, _ := json.Marshal(c.Equipment)
	if c.EquipmentSlots == nil {
		c.EquipmentSlots = map[string]string{}
	}
	equipmentSlots, _ := json.Marshal(c.EquipmentSlots)

	hasShield, hasCape, hasCowl := 0, 0, 0
	if c.HasShield {
		hasShield = 1
	}
	if c.HasCape {
		hasCape = 1
	}
	if c.HasCowl {
		hasCowl = 1
	}

	// Ensure class levels default to {class: 1} if not set
	if c.ClassLevels == nil || len(c.ClassLevels) == 0 {
		c.ClassLevels = map[string]int{c.Class: 1}
	}
	if c.SpellsKnown == nil {
		c.SpellsKnown = []string{}
	}
	if c.CharacterFeatures.FightingStyles == nil {
		c.CharacterFeatures.FightingStyles = map[string]string{}
	}
	if c.CharacterFeatures.Subclasses == nil {
		c.CharacterFeatures.Subclasses = map[string]string{}
	}
	if c.CharacterFeatures.Invocations == nil {
		c.CharacterFeatures.Invocations = []string{}
	}
	if c.CharacterFeatures.WeaponMasteries == nil {
		c.CharacterFeatures.WeaponMasteries = []string{}
	}
	if c.CharacterFeatures.LevelFeats == nil {
		c.CharacterFeatures.LevelFeats = []string{}
	}
	if c.CharacterFeatures.FeatureChoices == nil {
		c.CharacterFeatures.FeatureChoices = map[string]string{}
	}

	classLevels, _ := json.Marshal(c.ClassLevels)
	spellsKnown, _ := json.Marshal(c.SpellsKnown)
	charFeatures, _ := json.Marshal(c.CharacterFeatures)

	// Seed starting inventory: 2× Lesser Healing Potion
	startingInventory := []models.InventoryItem{
		{
			ID:          uuid.New().String(),
			Name:        "Lesser Healing Potion",
			ItemType:    "consumable",
			Quantity:    2,
			Description: "Drink to regain 2d4+2 hit points.",
		},
	}
	inventoryJSON, _ := json.Marshal(startingInventory)
	startingGold := 50

	_, err := h.db.Exec(`
		INSERT INTO characters (
			id, name, last_name, species, lineage, class, background, level,
			str_score, dex_score, con_score, int_score, wis_score, cha_score,
			hp, proficiency_bonus, skill_proficiencies, saving_throw_proficiencies,
			feat, feat2, equipment, armor_type, weapon, has_shield, has_cape, has_cowl, ac, equipment_slots,
			height_cm, weight_kg, hair_color, eye_color, skin_color,
			age, ability_bonus_plus2, ability_bonus_plus1, background_story, campaign_id,
			class_levels, spells_known, character_features, inventory, gold, user_id
		) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
	`,
		c.ID, c.Name, c.LastName, c.Species, c.Lineage, c.Class, c.Background, c.Level,
		c.Str, c.Dex, c.Con, c.Int, c.Wis, c.Cha,
		c.HP, c.ProficiencyBonus,
		string(skills), string(saves), c.Feat, c.Feat2, string(equipment),
		c.ArmorType, c.Weapon, hasShield, hasCape, hasCowl, c.AC, string(equipmentSlots),
		c.HeightCm, c.WeightKg, c.HairColor, c.EyeColor, c.SkinColor,
		c.Age, c.AbilityBonusPlus2, c.AbilityBonusPlus1, c.BackgroundStory, c.CampaignID,
		string(classLevels), string(spellsKnown), string(charFeatures), string(inventoryJSON), startingGold, c.UserID,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(c)
}

func (h *Handler) DeleteCharacter(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if _, err := h.db.Exec("DELETE FROM characters WHERE id = ?", id); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) GetCharacter(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", id)
	c, err := scanCharacter(row)
	if err == sql.ErrNoRows {
		http.Error(w, "character not found", http.StatusNotFound)
		return
	}
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	actor := contextUser(r)
	if actor != nil {
		if actor.Role == "admin" {
			c.DMCanEdit = true
		} else if c.CampaignID != "" {
			var creatorID string
			h.db.QueryRow("SELECT creator_id FROM campaigns WHERE id = ?", c.CampaignID).Scan(&creatorID)
			c.DMCanEdit = actor.ID == creatorID
		}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

func (h *Handler) LevelUpCharacter(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	var payload struct {
		ClassName       string            `json:"className"`
		IsNewClass      bool              `json:"isNewClass"`
		Subclass        string            `json:"subclass"`
		FightingStyle   string            `json:"fightingStyle"`
		WeaponMasteries []string          `json:"weaponMasteries"`
		Invocations     []string          `json:"invocations"`
		SpellsAdded     []string          `json:"spellsAdded"`
		SpellsRemoved   []string          `json:"spellsRemoved"`
		FreeSpellsAdded []string          `json:"freeSpellsAdded"`
		SkillsAdded     []string          `json:"skillsAdded"`
		ASI             map[string]int    `json:"asi"`
		FeatChoice      string            `json:"featChoice"`
		FeatureChoices  map[string]string `json:"featureChoices"`
	}
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", id)
	c, err := scanCharacter(row)
	if err != nil {
		http.Error(w, "character not found", http.StatusNotFound)
		return
	}

	// Authorization: owner, admin, or campaign creator
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}
	authorized := actor.Role == "admin" || actor.ID == c.UserID
	if !authorized && c.CampaignID != "" {
		var creatorID string
		h.db.QueryRow("SELECT creator_id FROM campaigns WHERE id = ?", c.CampaignID).Scan(&creatorID)
		authorized = actor.ID == creatorID
	}
	if !authorized {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	// Update class levels
	c.ClassLevels[payload.ClassName]++
	c.Level++
	c.ProficiencyBonus = (c.Level-1)/4 + 2

	// HP increase: average hit die + CON mod (minimum 1)
	hitDie := hitDieForClass(payload.ClassName)
	conMod := modNum(c.Con)
	hpGain := hitDie/2 + 1 + conMod
	if hpGain < 1 {
		hpGain = 1
	}
	c.HP += hpGain

	// Apply fighting style
	if payload.FightingStyle != "" {
		c.CharacterFeatures.FightingStyles[payload.ClassName] = payload.FightingStyle
	}

	// Apply subclass
	if payload.Subclass != "" {
		c.CharacterFeatures.Subclasses[payload.ClassName] = payload.Subclass
	}

	// Apply invocations (full replacement)
	if payload.Invocations != nil {
		c.CharacterFeatures.Invocations = payload.Invocations
	}

	// Apply weapon masteries (full replacement)
	if payload.WeaponMasteries != nil {
		c.CharacterFeatures.WeaponMasteries = payload.WeaponMasteries
	}

	// Apply spell changes
	spellSet := map[string]bool{}
	for _, s := range c.SpellsKnown {
		spellSet[s] = true
	}
	for _, s := range payload.SpellsRemoved {
		delete(spellSet, s)
	}
	for _, s := range payload.SpellsAdded {
		spellSet[s] = true
	}
	newSpells := make([]string, 0, len(spellSet))
	for s := range spellSet {
		newSpells = append(newSpells, s)
	}
	c.SpellsKnown = newSpells

	// Apply free-cast spells (from Magic Initiate etc.)
	if len(payload.FreeSpellsAdded) > 0 {
		freeSet := map[string]bool{}
		for _, s := range c.CharacterFeatures.FreeSpells {
			freeSet[s] = true
		}
		for _, s := range payload.FreeSpellsAdded {
			freeSet[s] = true
		}
		merged := make([]string, 0, len(freeSet))
		for s := range freeSet {
			merged = append(merged, s)
		}
		c.CharacterFeatures.FreeSpells = merged
	}

	// Apply skill proficiencies from feats
	if len(payload.SkillsAdded) > 0 {
		skillSet := map[string]bool{}
		for _, s := range c.SkillProficiencies {
			skillSet[s] = true
		}
		for _, s := range payload.SkillsAdded {
			skillSet[s] = true
		}
		merged := make([]string, 0, len(skillSet))
		for s := range skillSet {
			merged = append(merged, s)
		}
		c.SkillProficiencies = merged
	}

	// Apply ASI
	oldConMod := modNum(c.Con)
	for stat, val := range payload.ASI {
		switch stat {
		case "str":
			c.Str += val
		case "dex":
			c.Dex += val
		case "con":
			c.Con += val
		case "int":
			c.Int += val
		case "wis":
			c.Wis += val
		case "cha":
			c.Cha += val
		}
	}
	// If CON improved, retroactively add HP for all past levels
	if _, ok := payload.ASI["con"]; ok {
		newConMod := modNum(c.Con)
		c.HP += (newConMod - oldConMod) * c.Level
	}

	// Apply feat choice
	if payload.FeatChoice != "" {
		c.CharacterFeatures.LevelFeats = append(c.CharacterFeatures.LevelFeats, payload.FeatChoice)
	}

	// Apply feature choices (Divine Order, Primal Order, Pact Boon, etc.)
	for k, v := range payload.FeatureChoices {
		if c.CharacterFeatures.FeatureChoices == nil {
			c.CharacterFeatures.FeatureChoices = map[string]string{}
		}
		c.CharacterFeatures.FeatureChoices[k] = v
	}

	// Marshal updated JSON fields
	classLevelsJSON, _ := json.Marshal(c.ClassLevels)
	spellsKnownJSON, _ := json.Marshal(c.SpellsKnown)
	charFeaturesJSON, _ := json.Marshal(c.CharacterFeatures)

	_, err = h.db.Exec(`
		UPDATE characters SET
			level = ?, proficiency_bonus = ?, hp = ?,
			str_score = ?, dex_score = ?, con_score = ?, int_score = ?, wis_score = ?, cha_score = ?,
			class_levels = ?, spells_known = ?, character_features = ?,
			level_up_granted = 0
		WHERE id = ?`,
		c.Level, c.ProficiencyBonus, c.HP,
		c.Str, c.Dex, c.Con, c.Int, c.Wis, c.Cha,
		string(classLevelsJSON), string(spellsKnownJSON), string(charFeaturesJSON),
		id,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	c.LevelUpGranted = false
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

func (h *Handler) UpdateCharacterEquipment(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	// Fetch character to check ownership
	var ownerID, campaignID string
	err := h.db.QueryRow("SELECT user_id, campaign_id FROM characters WHERE id = ?", id).Scan(&ownerID, &campaignID)
	if err == sql.ErrNoRows {
		http.Error(w, "character not found", http.StatusNotFound)
		return
	}

	// Allow: admin, character owner, or campaign creator
	authorized := actor.Role == "admin" || actor.ID == ownerID
	if !authorized && campaignID != "" {
		var creatorID string
		h.db.QueryRow("SELECT creator_id FROM campaigns WHERE id = ?", campaignID).Scan(&creatorID)
		authorized = actor.ID == creatorID
	}
	if !authorized {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	var payload struct {
		EquipmentSlots map[string]string      `json:"equipmentSlots"`
		AC             int                    `json:"ac"`
		Inventory      []models.InventoryItem `json:"inventory"`
		Gold           int                    `json:"gold"`
	}
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	if payload.Inventory == nil {
		payload.Inventory = []models.InventoryItem{}
	}
	slotsJSON, _ := json.Marshal(payload.EquipmentSlots)
	inventoryJSON, _ := json.Marshal(payload.Inventory)
	if _, execErr := h.db.Exec(
		"UPDATE characters SET equipment_slots = ?, ac = ?, inventory = ?, gold = ? WHERE id = ?",
		string(slotsJSON), payload.AC, string(inventoryJSON), payload.Gold, id,
	); execErr != nil {
		http.Error(w, execErr.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
