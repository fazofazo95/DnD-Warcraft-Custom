package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type ArchiveEntry struct {
	ID         string          `json:"id"`
	CampaignID string          `json:"campaignId"`
	Type       string          `json:"type"` // "battle" | "dm_edit"
	Title      string          `json:"title"`
	Summary    string          `json:"summary"`
	Data       json.RawMessage `json:"data"`
	CreatedAt  string          `json:"createdAt"`
}

func (h *Handler) ListArchive(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	rows, err := h.db.Query(
		`SELECT id, campaign_id, type, title, summary, data, created_at
		 FROM archive_entries WHERE campaign_id = ? ORDER BY created_at DESC`,
		campaignID,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	result := []ArchiveEntry{}
	for rows.Next() {
		var e ArchiveEntry
		var dataStr string
		rows.Scan(&e.ID, &e.CampaignID, &e.Type, &e.Title, &e.Summary, &dataStr, &e.CreatedAt)
		e.Data = json.RawMessage(dataStr)
		result = append(result, e)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(result)
}

func (h *Handler) CreateArchiveEntry(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	var e ArchiveEntry
	if err := json.NewDecoder(r.Body).Decode(&e); err != nil {
		http.Error(w, "invalid body", http.StatusBadRequest)
		return
	}
	e.ID = uuid.New().String()
	e.CampaignID = campaignID

	dataStr := "{}"
	if len(e.Data) > 0 {
		dataStr = string(e.Data)
	}

	_, err := h.db.Exec(
		`INSERT INTO archive_entries (id, campaign_id, type, title, summary, data) VALUES (?, ?, ?, ?, ?, ?)`,
		e.ID, e.CampaignID, e.Type, e.Title, e.Summary, dataStr,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(e)
}

// SaveBattleToArchive is called internally by EndBattle.
func (h *Handler) SaveBattleToArchive(campaignID string, battle *Battle) {
	type participantSummary struct {
		DisplayName string `json:"displayName"`
		Name        string `json:"name"`
		Type        string `json:"type"` // "player" | "monster"
		TypeName    string `json:"typeName,omitempty"`
		MaxHP       int    `json:"maxHp"`
		FinalHP     int    `json:"finalHp"`
		Alive       bool   `json:"alive"`
	}
	type battleData struct {
		Round        int                  `json:"round"`
		Participants []participantSummary `json:"participants"`
	}

	var data battleData
	data.Round = battle.Round
	for _, p := range battle.Participants {
		data.Participants = append(data.Participants, participantSummary{
			DisplayName: p.DisplayName,
			Name:        p.Name,
			Type:        p.ParticipantType,
			TypeName:    p.TypeName,
			MaxHP:       p.MaxHP,
			FinalHP:     p.CurrentHP,
			Alive:       p.IsAlive,
		})
	}

	// Build summary line
	players := 0
	monsters := 0
	for _, p := range battle.Participants {
		if p.ParticipantType == "player" {
			players++
		} else {
			monsters++
		}
	}
	summary := ""
	if players > 0 {
		summary += formatCount(players, "player")
	}
	if monsters > 0 {
		if summary != "" {
			summary += ", "
		}
		summary += formatCount(monsters, "monster")
	}
	summary += " — " + formatCount(battle.Round-1, "round")

	dataBytes, _ := json.Marshal(data)
	id := uuid.New().String()
	h.db.Exec( //nolint
		`INSERT INTO archive_entries (id, campaign_id, type, title, summary, data) VALUES (?, ?, ?, ?, ?, ?)`,
		id, campaignID, "battle", "Battle Record", summary, string(dataBytes),
	)
}

func formatCount(n int, noun string) string {
	s := ""
	if n == 1 {
		s = "1 " + noun
	} else {
		s = itoa(n) + " " + noun + "s"
	}
	return s
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	buf := make([]byte, 0, 10)
	neg := n < 0
	if neg {
		n = -n
	}
	for n > 0 {
		buf = append([]byte{byte('0' + n%10)}, buf...)
		n /= 10
	}
	if neg {
		buf = append([]byte{'-'}, buf...)
	}
	return string(buf)
}
