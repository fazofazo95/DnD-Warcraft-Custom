package handlers

import (
	"encoding/json"
	"net/http"
)

type ClassFeature struct {
	Name        string `json:"name"`
	Level       string `json:"level,omitempty"`
	Description string `json:"description"`
}

type SubclassInfo struct {
	Name        string         `json:"name"`
	Description string         `json:"description"`
	Features    []ClassFeature `json:"features"`
}

type LevelData struct {
	Level  int               `json:"level"`
	PB     int               `json:"pb"`
	Extras map[string]string `json:"extras"`
}

type ClassInfo struct {
	Name                string         `json:"name"`
	BaseClass           string         `json:"baseClass"`
	Subclasses          []SubclassInfo `json:"subclasses"`
	Armor               string         `json:"armor"`
	Description         string         `json:"description"`
	Features            []ClassFeature `json:"features"`
	Source              string         `json:"source"`
	IsCaster            bool           `json:"isCaster"`
	SpellcastingAbility string         `json:"spellcastingAbility"`
	ProgressionColumns  []string       `json:"progressionColumns"`
	Progression         []LevelData    `json:"progression"`
}

func (h *Handler) ListClasses(w http.ResponseWriter, r *http.Request) {
	classes := append(phbClasses(), wowClasses()...)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(classes)
}
