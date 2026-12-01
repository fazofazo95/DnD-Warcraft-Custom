package handlers

import (
	"encoding/json"
	"net/http"
)

type Feat struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Category    string   `json:"category"`
	Prerequisite string  `json:"prerequisite"`
	ASIOptions  []string `json:"asiOptions"`
	ASIAmount   int      `json:"asiAmount"`
	Source      string   `json:"source"`
	Description string   `json:"description"`
	Repeatable  bool     `json:"repeatable"`
}

func (h *Handler) ListFeats(w http.ResponseWriter, r *http.Request) {
	rows, err := h.db.Query(`
		SELECT id, name, category, prerequisite, asi_options, asi_amount, source, description, repeatable
		FROM feats ORDER BY category, name
	`)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	feats := []Feat{}
	for rows.Next() {
		var f Feat
		var asiJSON string
		var repeatable int
		if err := rows.Scan(
			&f.ID, &f.Name, &f.Category, &f.Prerequisite,
			&asiJSON, &f.ASIAmount, &f.Source, &f.Description, &repeatable,
		); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		json.Unmarshal([]byte(asiJSON), &f.ASIOptions)
		f.Repeatable = repeatable == 1
		feats = append(feats, f)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(feats)
}
