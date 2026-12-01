package handlers

import (
	"encoding/json"
	"net/http"
)

type Spell struct {
	ID            string   `json:"id"`
	Name          string   `json:"name"`
	Level         int      `json:"level"`
	School        string   `json:"school"`
	CastingTime   string   `json:"castingTime"`
	Range         string   `json:"range"`
	Components    []string `json:"components"`
	Material      string   `json:"material"`
	Duration      string   `json:"duration"`
	Concentration bool     `json:"concentration"`
	Ritual        bool     `json:"ritual"`
	Classes       []string `json:"classes"`
	Source        string   `json:"source"`
	Description   string   `json:"description"`
}

func (h *Handler) ListSpells(w http.ResponseWriter, r *http.Request) {
	rows, err := h.db.Query(`
		SELECT id, name, level, school, casting_time, range,
		       components, material, duration, concentration, ritual,
		       classes, source, description
		FROM spells
		ORDER BY level, name
	`)
	if err != nil {
		http.Error(w, "failed to query spells", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var spells []Spell
	for rows.Next() {
		var s Spell
		var componentsJSON, classesJSON string
		var concentration, ritual int

		if err := rows.Scan(
			&s.ID, &s.Name, &s.Level, &s.School, &s.CastingTime, &s.Range,
			&componentsJSON, &s.Material, &s.Duration, &concentration, &ritual,
			&classesJSON, &s.Source, &s.Description,
		); err != nil {
			http.Error(w, "failed to scan spell", http.StatusInternalServerError)
			return
		}

		s.Concentration = concentration == 1
		s.Ritual = ritual == 1

		if err := json.Unmarshal([]byte(componentsJSON), &s.Components); err != nil {
			s.Components = []string{}
		}
		if err := json.Unmarshal([]byte(classesJSON), &s.Classes); err != nil {
			s.Classes = []string{}
		}

		spells = append(spells, s)
	}

	if spells == nil {
		spells = []Spell{}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(spells)
}
