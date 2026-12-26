package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"

	"dnd-warcraft/models"
)

// preparesSpells returns true for classes that prepare spells from a full list.
func preparesSpells(class string) bool {
	switch class {
	case "Cleric", "Druid", "Paladin", "Wizard":
		return true
	}
	return false
}

func hitDieAvg(class string) int {
	switch class {
	case "Barbarian":
		return 7 // d12 avg
	case "Fighter", "Paladin", "Ranger":
		return 6 // d10 avg
	case "Sorcerer", "Wizard":
		return 4 // d6 avg
	default:
		return 5 // d8 avg
	}
}

// doLongRest applies full HP restore + sets needsPrepareSpells + restores superiority dice.
func (h *Handler) doLongRest(charID string, actor *ContextUser) error {
	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", charID)
	c, err := scanCharacter(row)
	if err == sql.ErrNoRows {
		return nil
	}
	if err != nil {
		return err
	}

	// Restore full HP
	c.HP = maxHP(c)

	// Restore superiority dice to max
	if c.CharacterFeatures.SuperiorityDiceMax > 0 {
		c.CharacterFeatures.SuperiorityDiceRemaining = c.CharacterFeatures.SuperiorityDiceMax
	}

	// Mark that prepare-spells classes need to prepare
	if preparesSpells(c.Class) {
		c.CharacterFeatures.NeedsPrepareSpells = true
	}

	// Restore companion to full HP on long rest
	if pc := c.CharacterFeatures.PrimalCompanion; pc != nil {
		wisMod := modNum(c.Wis)
		pc.CurrentHP = primalCompanionMaxHP(pc.BeastType, c.Level, wisMod)
	}

	return h.saveRestState(charID, &c)
}

// doShortRest applies partial HP recovery (1 hit die average per level/4, minimum 1).
func (h *Handler) doShortRest(charID string) error {
	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", charID)
	c, err := scanCharacter(row)
	if err == sql.ErrNoRows {
		return nil
	}
	if err != nil {
		return err
	}

	// Heal: average hit die per hit die spent (simplified: 1 hit die = avg + CON mod)
	conMod := modNum(c.Con)
	heal := hitDieAvg(c.Class) + conMod
	if heal < 1 {
		heal = 1
	}
	maxHp := maxHP(c)
	c.HP += heal
	if c.HP > maxHp {
		c.HP = maxHp
	}

	// Warlocks restore spell slots on Short Rest — handled client-side display only for now.
	// Battle Master: Short Rest restores ALL superiority dice
	if c.CharacterFeatures.SuperiorityDiceMax > 0 {
		c.CharacterFeatures.SuperiorityDiceRemaining = c.CharacterFeatures.SuperiorityDiceMax
	}

	// Heal companion on short rest: roll PB dice of companion's hit die + WIS mod
	if pc := c.CharacterFeatures.PrimalCompanion; pc != nil {
		wisMod := modNum(c.Wis)
		maxHp := primalCompanionMaxHP(pc.BeastType, c.Level, wisMod)
		hitDieAvg := 5 // d10 for land/sea (avg ~5.5 → 5)
		if pc.BeastType == "sky" {
			hitDieAvg = 3 // d6 for sky (avg ~3.5 → 3)
		}
		heal := c.ProficiencyBonus*hitDieAvg + wisMod
		if heal < 1 {
			heal = 1
		}
		pc.CurrentHP += heal
		if pc.CurrentHP > maxHp {
			pc.CurrentHP = maxHp
		}
	}

	return h.saveRestState(charID, &c)
}

func maxHP(c models.Character) int {
	// Hit die max (level 1) + (average hit die + CON mod) * (level-1)
	hitDie := hitDieForClass(c.Class)
	conMod := modNum(c.Con)
	hp := hitDie + conMod // level 1
	extra := hitDie/2 + 1 + conMod
	if extra < 1 {
		extra = 1
	}
	hp += extra * (c.Level - 1)
	return hp
}

func (h *Handler) saveRestState(charID string, c *models.Character) error {
	charFeaturesJSON, _ := json.Marshal(c.CharacterFeatures)
	_, err := h.db.Exec(
		"UPDATE characters SET hp = ?, character_features = ? WHERE id = ?",
		c.HP, string(charFeaturesJSON), charID,
	)
	return err
}

// LongRest handles a single character's long rest.
func (h *Handler) LongRest(w http.ResponseWriter, r *http.Request) {
	charID := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	if err := h.authorizeCharacterEdit(charID, actor); err != nil {
		http.Error(w, err.Error(), http.StatusForbidden)
		return
	}

	if err := h.doLongRest(charID, actor); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	// Return updated character
	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", charID)
	c, _ := scanCharacter(row)
	c.DMCanEdit = true
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

// ShortRest handles a single character's short rest.
func (h *Handler) ShortRest(w http.ResponseWriter, r *http.Request) {
	charID := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	if err := h.authorizeCharacterEdit(charID, actor); err != nil {
		http.Error(w, err.Error(), http.StatusForbidden)
		return
	}

	if err := h.doShortRest(charID); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", charID)
	c, _ := scanCharacter(row)
	c.DMCanEdit = true
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

// CampaignLongRest applies long rest to ALL characters in a campaign.
func (h *Handler) CampaignLongRest(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}
	if err := h.authorizeCampaignDM(campaignID, actor); err != nil {
		http.Error(w, err.Error(), http.StatusForbidden)
		return
	}

	rows, err := h.db.Query("SELECT id FROM characters WHERE campaign_id = ?", campaignID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	var ids []string
	for rows.Next() {
		var cid string
		rows.Scan(&cid)
		ids = append(ids, cid)
	}
	for _, cid := range ids {
		h.doLongRest(cid, actor) //nolint
	}
	w.WriteHeader(http.StatusNoContent)
}

// CampaignShortRest applies short rest to ALL characters in a campaign.
func (h *Handler) CampaignShortRest(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}
	if err := h.authorizeCampaignDM(campaignID, actor); err != nil {
		http.Error(w, err.Error(), http.StatusForbidden)
		return
	}

	rows, err := h.db.Query("SELECT id FROM characters WHERE campaign_id = ?", campaignID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	var ids []string
	for rows.Next() {
		var cid string
		rows.Scan(&cid)
		ids = append(ids, cid)
	}
	for _, cid := range ids {
		h.doShortRest(cid) //nolint
	}
	w.WriteHeader(http.StatusNoContent)
}

// PunchSpellPrepared marks that the player has prepared their spells (clears the flag).
func (h *Handler) ConfirmSpellPreparation(w http.ResponseWriter, r *http.Request) {
	charID := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	var payload struct {
		PreparedSpells []string `json:"preparedSpells"`
	}
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var charFeaturesRaw string
	h.db.QueryRow("SELECT character_features FROM characters WHERE id = ?", charID).Scan(&charFeaturesRaw)
	var features models.CharacterFeatures
	json.Unmarshal([]byte(charFeaturesRaw), &features)

	if payload.PreparedSpells == nil {
		payload.PreparedSpells = []string{}
	}
	features.PreparedSpells = payload.PreparedSpells
	features.NeedsPrepareSpells = false

	featuresJSON, _ := json.Marshal(features)
	h.db.Exec("UPDATE characters SET character_features = ? WHERE id = ?", string(featuresJSON), charID)

	row := h.db.QueryRow(selectFields+" FROM characters WHERE id = ?", charID)
	c, _ := scanCharacter(row)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

// authorizeCharacterEdit checks owner, admin, or campaign creator.
func (h *Handler) authorizeCharacterEdit(charID string, actor *ContextUser) error {
	var ownerID, campaignID string
	err := h.db.QueryRow("SELECT user_id, campaign_id FROM characters WHERE id = ?", charID).Scan(&ownerID, &campaignID)
	if err == sql.ErrNoRows {
		return sql.ErrNoRows
	}
	if actor.Role == "admin" || actor.ID == ownerID {
		return nil
	}
	if campaignID != "" {
		var creatorID string
		h.db.QueryRow("SELECT creator_id FROM campaigns WHERE id = ?", campaignID).Scan(&creatorID)
		if actor.ID == creatorID {
			return nil
		}
	}
	return sql.ErrNoRows // reuse as "forbidden" sentinel
}

// authorizeCampaignDM checks admin or campaign creator.
func (h *Handler) authorizeCampaignDM(campaignID string, actor *ContextUser) error {
	if actor.Role == "admin" {
		return nil
	}
	var creatorID string
	h.db.QueryRow("SELECT creator_id FROM campaigns WHERE id = ?", campaignID).Scan(&creatorID)
	if actor.ID == creatorID {
		return nil
	}
	return sql.ErrNoRows
}
