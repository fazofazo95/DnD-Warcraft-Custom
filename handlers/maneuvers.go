package handlers

import (
	"encoding/json"
	"net/http"
)

func (h *Handler) ListManeuvers(w http.ResponseWriter, r *http.Request) {
	rows, err := h.db.Query("SELECT id, name, description FROM maneuvers ORDER BY name")
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	type Maneuver struct {
		ID          string `json:"id"`
		Name        string `json:"name"`
		Description string `json:"description"`
	}

	result := []Maneuver{}
	for rows.Next() {
		var m Maneuver
		rows.Scan(&m.ID, &m.Name, &m.Description)
		result = append(result, m)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(result)
}
