package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"

	"dnd-warcraft/models"
)

type primalCompanionGrant struct {
	BeastType  string `json:"beastType"`
	Name       string `json:"name"`
	AnimalType string `json:"animalType"`
}

type dmEditPayload struct {
	Str    int `json:"str"`
	Dex    int `json:"dex"`
	Con    int `json:"con"`
	IntSc  int `json:"int"`
	Wis    int `json:"wis"`
	Cha    int `json:"cha"`
	HP     int `json:"hp"`
	AC     int `json:"ac"`
	Gold   int `json:"gold"`

	SkillProficiencies       []string              `json:"skillProficiencies"`
	SavingThrowProficiencies []string              `json:"savingThrowProficiencies"`
	SpellsKnown              []string              `json:"spellsKnown"`
	FreeSpells               []string              `json:"freeSpells"`
	DMFeats                  []string              `json:"dmFeats"`
	CustomFeats              []models.CustomFeat   `json:"customFeats"`
	Inventory                []models.InventoryItem `json:"inventory"`
	Maneuvers                []string              `json:"maneuvers"`
	SuperiorityDiceMax       int                   `json:"superiorityDiceMax"`
	CustomSpells             []models.CustomSpell  `json:"customSpells"`

	// Primal Companion: null = remove, non-null = grant/update (sets HP to max)
	PrimalCompanion       *primalCompanionGrant `json:"primalCompanion"`
	UpdatePrimalCompanion bool                  `json:"updatePrimalCompanion"`
}

func (h *Handler) DMEditCharacter(w http.ResponseWriter, r *http.Request) {
	charID := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	// Fetch character to get campaignID
	var campaignID string
	err := h.db.QueryRow("SELECT campaign_id FROM characters WHERE id = ?", charID).Scan(&campaignID)
	if err == sql.ErrNoRows {
		http.Error(w, "character not found", http.StatusNotFound)
		return
	}

	// Authorization: admin or campaign creator
	if actor.Role != "admin" {
		if campaignID == "" {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
		var creatorID string
		h.db.QueryRow("SELECT creator_id FROM campaigns WHERE id = ?", campaignID).Scan(&creatorID)
		if actor.ID != creatorID {
			http.Error(w, "forbidden", http.StatusForbidden)
			return
		}
	}

	var payload dmEditPayload
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Read existing character_features to preserve fields we don't touch (class features, subclass, etc.)
	var charFeaturesRaw string
	h.db.QueryRow("SELECT character_features FROM characters WHERE id = ?", charID).Scan(&charFeaturesRaw)
	var features models.CharacterFeatures
	json.Unmarshal([]byte(charFeaturesRaw), &features)

	// Apply DM edits to features
	if payload.DMFeats == nil {
		payload.DMFeats = []string{}
	}
	if payload.CustomFeats == nil {
		payload.CustomFeats = []models.CustomFeat{}
	}
	if payload.FreeSpells == nil {
		payload.FreeSpells = []string{}
	}
	features.DMFeats = payload.DMFeats
	features.CustomFeats = payload.CustomFeats
	features.FreeSpells = payload.FreeSpells
	if payload.Maneuvers == nil {
		payload.Maneuvers = []string{}
	}
	features.Maneuvers = payload.Maneuvers
	features.SuperiorityDiceMax = payload.SuperiorityDiceMax
	if payload.CustomSpells == nil {
		payload.CustomSpells = []models.CustomSpell{}
	}
	features.CustomSpells = payload.CustomSpells

	// Primal Companion
	if payload.UpdatePrimalCompanion {
		if payload.PrimalCompanion == nil {
			features.PrimalCompanion = nil
		} else {
			// Load character level and WIS to compute initial max HP
			var level, wisScore int
			h.db.QueryRow("SELECT level, wis_score FROM characters WHERE id = ?", charID).Scan(&level, &wisScore)
			wisMod := modNum(wisScore)
			maxHP := primalCompanionMaxHP(payload.PrimalCompanion.BeastType, level, wisMod)
			existingHP := maxHP
			// Preserve current HP if same type (just updating name/animalType)
			if features.PrimalCompanion != nil && features.PrimalCompanion.BeastType == payload.PrimalCompanion.BeastType {
				existingHP = features.PrimalCompanion.CurrentHP
				if existingHP > maxHP {
					existingHP = maxHP
				}
			}
			features.PrimalCompanion = &models.PrimalCompanion{
				BeastType:  payload.PrimalCompanion.BeastType,
				Name:       payload.PrimalCompanion.Name,
				AnimalType: payload.PrimalCompanion.AnimalType,
				CurrentHP:  existingHP,
			}
		}
	}

	// Ensure nil maps/slices are initialized before serialising
	if features.FightingStyles == nil {
		features.FightingStyles = map[string]string{}
	}
	if features.Subclasses == nil {
		features.Subclasses = map[string]string{}
	}
	if features.Invocations == nil {
		features.Invocations = []string{}
	}
	if features.WeaponMasteries == nil {
		features.WeaponMasteries = []string{}
	}
	if features.LevelFeats == nil {
		features.LevelFeats = []string{}
	}
	if features.FeatureChoices == nil {
		features.FeatureChoices = map[string]string{}
	}

	featuresJSON, _ := json.Marshal(features)

	if payload.SkillProficiencies == nil {
		payload.SkillProficiencies = []string{}
	}
	if payload.SavingThrowProficiencies == nil {
		payload.SavingThrowProficiencies = []string{}
	}
	if payload.SpellsKnown == nil {
		payload.SpellsKnown = []string{}
	}
	if payload.Inventory == nil {
		payload.Inventory = []models.InventoryItem{}
	}

	skillsJSON, _ := json.Marshal(payload.SkillProficiencies)
	savesJSON, _ := json.Marshal(payload.SavingThrowProficiencies)
	spellsJSON, _ := json.Marshal(payload.SpellsKnown)
	inventoryJSON, _ := json.Marshal(payload.Inventory)

	_, err = h.db.Exec(`
		UPDATE characters SET
			str_score = ?, dex_score = ?, con_score = ?, int_score = ?, wis_score = ?, cha_score = ?,
			hp = ?, ac = ?, gold = ?,
			skill_proficiencies = ?, saving_throw_proficiencies = ?,
			spells_known = ?, character_features = ?, inventory = ?
		WHERE id = ?
	`,
		payload.Str, payload.Dex, payload.Con, payload.IntSc, payload.Wis, payload.Cha,
		payload.HP, payload.AC, payload.Gold,
		string(skillsJSON), string(savesJSON),
		string(spellsJSON), string(featuresJSON), string(inventoryJSON),
		charID,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	// Return the updated character
	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", charID)
	c, err := scanCharacter(row)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	c.DMCanEdit = true // actor already verified above

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

// primalCompanionMaxHP computes the companion's max HP from the ranger's level and WIS modifier.
func primalCompanionMaxHP(beastType string, level, wisMod int) int {
	var hp int
	if beastType == "sky" {
		hp = 4*level + wisMod
	} else {
		hp = 5*level + wisMod
	}
	if hp < 1 {
		hp = 1
	}
	return hp
}

// UpdateCompanionHP lets the character owner (or DM) update the companion's current HP.
func (h *Handler) UpdateCompanionHP(w http.ResponseWriter, r *http.Request) {
	charID := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}
	if err := h.authorizeCharacterEdit(charID, actor); err != nil {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	var payload struct {
		CurrentHP int `json:"currentHp"`
	}
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var charFeaturesRaw string
	h.db.QueryRow("SELECT character_features FROM characters WHERE id = ?", charID).Scan(&charFeaturesRaw)
	var features models.CharacterFeatures
	json.Unmarshal([]byte(charFeaturesRaw), &features)

	if features.PrimalCompanion == nil {
		http.Error(w, "no primal companion", http.StatusBadRequest)
		return
	}

	features.PrimalCompanion.CurrentHP = payload.CurrentHP
	if features.PrimalCompanion.CurrentHP < 0 {
		features.PrimalCompanion.CurrentHP = 0
	}

	featuresJSON, _ := json.Marshal(features)
	h.db.Exec("UPDATE characters SET character_features = ? WHERE id = ?", string(featuresJSON), charID)

	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", charID)
	c, _ := scanCharacter(row)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}
