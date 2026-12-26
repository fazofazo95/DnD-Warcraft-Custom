package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

type Creature struct {
	ID          string          `json:"id"`
	Name        string          `json:"name"`
	MaxHP       int             `json:"maxHp"`
	AC          int             `json:"ac"`
	Str         int             `json:"str"`
	Dex         int             `json:"dex"`
	Con         int             `json:"con"`
	Int         int             `json:"int"`
	Wis         int             `json:"wis"`
	Cha         int             `json:"cha"`
	CR          string          `json:"cr"`
	TypeName    string          `json:"typeName"`
	Speed       string          `json:"speed,omitempty"`
	SaveBonuses json.RawMessage `json:"saveBonuses,omitempty"`
	Attacks     json.RawMessage `json:"attacks,omitempty"`
	Features    string          `json:"features,omitempty"`
	IsBoss      bool            `json:"isBoss"`
}

func (h *Handler) ListCreatures(w http.ResponseWriter, r *http.Request) {
	rows, err := h.db.Query(
		`SELECT id, name, max_hp, ac, str_score, dex_score, con_score, int_score, wis_score, cha_score, cr, type_name,
		        speed, save_bonuses, attacks, features, is_boss
		 FROM creatures ORDER BY is_boss, name`,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	result := []Creature{}
	for rows.Next() {
		var c Creature
		var saveBonusesStr, attacksStr string
		var isBoss int
		rows.Scan(
			&c.ID, &c.Name, &c.MaxHP, &c.AC,
			&c.Str, &c.Dex, &c.Con, &c.Int, &c.Wis, &c.Cha,
			&c.CR, &c.TypeName, &c.Speed, &saveBonusesStr, &attacksStr, &c.Features, &isBoss,
		)
		c.IsBoss = isBoss != 0
		if saveBonusesStr != "" && saveBonusesStr != "{}" {
			c.SaveBonuses = json.RawMessage(saveBonusesStr)
		}
		if attacksStr != "" && attacksStr != "[]" {
			c.Attacks = json.RawMessage(attacksStr)
		}
		result = append(result, c)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(result)
}

func (h *Handler) SaveCreature(w http.ResponseWriter, r *http.Request) {
	var c Creature
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, "invalid body", http.StatusBadRequest)
		return
	}
	if c.ID == "" {
		c.ID = uuid.New().String()
	}
	if c.Name == "" {
		http.Error(w, "name required", http.StatusBadRequest)
		return
	}

	saveBonusesStr := "{}"
	if len(c.SaveBonuses) > 0 {
		saveBonusesStr = string(c.SaveBonuses)
	}
	attacksStr := "[]"
	if len(c.Attacks) > 0 {
		attacksStr = string(c.Attacks)
	}
	isBoss := 0
	if c.IsBoss {
		isBoss = 1
	}
	speed := c.Speed
	if speed == "" {
		speed = "30 ft."
	}

	_, err := h.db.Exec(
		`INSERT INTO creatures
		   (id, name, max_hp, ac, str_score, dex_score, con_score, int_score, wis_score, cha_score,
		    cr, type_name, speed, save_bonuses, attacks, features, is_boss)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		 ON CONFLICT(id) DO UPDATE SET
		   name=excluded.name, max_hp=excluded.max_hp, ac=excluded.ac,
		   str_score=excluded.str_score, dex_score=excluded.dex_score, con_score=excluded.con_score,
		   int_score=excluded.int_score, wis_score=excluded.wis_score, cha_score=excluded.cha_score,
		   cr=excluded.cr, type_name=excluded.type_name, speed=excluded.speed,
		   save_bonuses=excluded.save_bonuses, attacks=excluded.attacks, features=excluded.features,
		   is_boss=excluded.is_boss`,
		c.ID, c.Name, c.MaxHP, c.AC,
		c.Str, c.Dex, c.Con, c.Int, c.Wis, c.Cha,
		c.CR, c.TypeName, speed, saveBonusesStr, attacksStr, c.Features, isBoss,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

func (h *Handler) DeleteCreature(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	h.db.Exec("DELETE FROM creatures WHERE id=?", id)
	w.WriteHeader(http.StatusNoContent)
}
