package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type BattleParticipant struct {
	ID              string         `json:"id"`
	Name            string         `json:"name"`
	DisplayName     string         `json:"displayName"`
	ParticipantType string         `json:"participantType"` // "player" or "monster"
	CharacterID     string         `json:"characterId,omitempty"`
	Initiative      int            `json:"initiative"`
	CurrentHP       int            `json:"currentHp"`
	MaxHP           int            `json:"maxHp"`
	AC              int             `json:"ac"`
	Saves           map[string]int  `json:"saves"`
	IsAlive         bool            `json:"isAlive"`
	TypeName        string          `json:"typeName,omitempty"`
	Speed           string          `json:"speed,omitempty"`
	Attacks         json.RawMessage `json:"attacks,omitempty"`
	Features        string          `json:"features,omitempty"`
}

type Battle struct {
	ID           string              `json:"id"`
	CampaignID   string              `json:"campaignId"`
	State        string              `json:"state"`
	Participants []BattleParticipant `json:"participants"`
	Round        int                 `json:"round"`
	ActiveIndex  int                 `json:"activeIndex"`
}

func (h *Handler) StartBattle(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	var body Battle
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "invalid body", http.StatusBadRequest)
		return
	}
	body.CampaignID = campaignID
	if body.State != "setup" && body.State != "active" {
		body.State = "setup"
	}
	body.Round = 1
	body.ActiveIndex = 0
	if body.ID == "" {
		body.ID = uuid.New().String()
	}

	// End any existing active battle for this campaign first
	h.db.Exec("DELETE FROM battles WHERE campaign_id = ? AND state != 'ended'", campaignID)

	parts, _ := json.Marshal(body.Participants)
	_, err := h.db.Exec(
		`INSERT INTO battles (id, campaign_id, state, participants, round, active_index) VALUES (?, ?, ?, ?, ?, ?)`,
		body.ID, campaignID, body.State, string(parts), body.Round, body.ActiveIndex,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(body)
}

func (h *Handler) GetActiveBattle(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	var battle Battle
	var parts string
	err := h.db.QueryRow(
		`SELECT id, campaign_id, state, participants, round, active_index FROM battles WHERE campaign_id = ? AND state != 'ended' ORDER BY created_at DESC LIMIT 1`,
		campaignID,
	).Scan(&battle.ID, &battle.CampaignID, &battle.State, &parts, &battle.Round, &battle.ActiveIndex)
	if err != nil {
		// No active battle
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte("null"))
		return
	}
	json.Unmarshal([]byte(parts), &battle.Participants)
	if battle.Participants == nil {
		battle.Participants = []BattleParticipant{}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(battle)
}

func (h *Handler) UpdateBattle(w http.ResponseWriter, r *http.Request) {
	battleID := chi.URLParam(r, "battleId")
	var body Battle
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "invalid body", http.StatusBadRequest)
		return
	}
	parts, _ := json.Marshal(body.Participants)
	_, err := h.db.Exec(
		`UPDATE battles SET state=?, participants=?, round=?, active_index=? WHERE id=?`,
		body.State, string(parts), body.Round, body.ActiveIndex, battleID,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	body.ID = battleID
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(body)
}

func (h *Handler) EndBattle(w http.ResponseWriter, r *http.Request) {
	battleID := chi.URLParam(r, "battleId")

	// Load battle before ending so we can archive it
	var battle Battle
	var parts, campaignID string
	err := h.db.QueryRow(
		`SELECT id, campaign_id, state, participants, round, active_index FROM battles WHERE id=?`, battleID,
	).Scan(&battle.ID, &campaignID, &battle.State, &parts, &battle.Round, &battle.ActiveIndex)
	if err == nil {
		json.Unmarshal([]byte(parts), &battle.Participants)
		if battle.Participants == nil {
			battle.Participants = []BattleParticipant{}
		}
		h.SaveBattleToArchive(campaignID, &battle)
	}

	h.db.Exec("UPDATE battles SET state='ended' WHERE id=?", battleID)
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) UpdateBattleHP(w http.ResponseWriter, r *http.Request) {
	battleID := chi.URLParam(r, "battleId")
	var body struct {
		ParticipantID string `json:"participantId"`
		NewHP         int    `json:"newHp"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "invalid body", http.StatusBadRequest)
		return
	}

	var parts string
	var battle Battle
	err := h.db.QueryRow(
		`SELECT id, campaign_id, state, participants, round, active_index FROM battles WHERE id=?`, battleID,
	).Scan(&battle.ID, &battle.CampaignID, &battle.State, &parts, &battle.Round, &battle.ActiveIndex)
	if err != nil {
		http.Error(w, "battle not found", http.StatusNotFound)
		return
	}
	json.Unmarshal([]byte(parts), &battle.Participants)

	for i, p := range battle.Participants {
		if p.ID == body.ParticipantID {
			hp := body.NewHP
			if hp < 0 { hp = 0 }
			if hp > p.MaxHP { hp = p.MaxHP }
			battle.Participants[i].CurrentHP = hp
			battle.Participants[i].IsAlive = hp > 0

			// Sync to character sheet if this is a player
			if p.CharacterID != "" {
				h.db.Exec(`UPDATE characters SET hp=? WHERE id=?`, hp, p.CharacterID)
			}
			break
		}
	}

	newParts, _ := json.Marshal(battle.Participants)
	h.db.Exec(`UPDATE battles SET participants=? WHERE id=?`, string(newParts), battleID)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(battle)
}
