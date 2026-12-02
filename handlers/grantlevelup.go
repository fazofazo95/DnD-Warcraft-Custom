package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
)

func (h *Handler) GrantLevelUp(w http.ResponseWriter, r *http.Request) {
	charID := chi.URLParam(r, "id")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	var campaignID string
	err := h.db.QueryRow("SELECT campaign_id FROM characters WHERE id = ?", charID).Scan(&campaignID)
	if err == sql.ErrNoRows {
		http.Error(w, "character not found", http.StatusNotFound)
		return
	}

	// Only admin or campaign creator may grant/revoke
	authorized := actor.Role == "admin"
	if !authorized && campaignID != "" {
		var creatorID string
		h.db.QueryRow("SELECT creator_id FROM campaigns WHERE id = ?", campaignID).Scan(&creatorID)
		authorized = actor.ID == creatorID
	}
	if !authorized {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	var body struct {
		Granted bool `json:"granted"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	val := 0
	if body.Granted {
		val = 1
	}
	if _, err := h.db.Exec("UPDATE characters SET level_up_granted = ? WHERE id = ?", val, charID); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
