package handlers

import (
	"encoding/json"
	"net/http"
)

type ItemLibraryEntry struct {
	ID       string          `json:"id"`
	Name     string          `json:"name"`
	SlotKey  string          `json:"slotKey"`
	ItemData json.RawMessage `json:"itemData"`
}

func (h *Handler) ListItemLibrary(w http.ResponseWriter, r *http.Request) {
	rows, err := h.db.Query("SELECT id, name, slot_key, item_data FROM item_library ORDER BY name")
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	result := []ItemLibraryEntry{}
	for rows.Next() {
		var e ItemLibraryEntry
		var raw string
		rows.Scan(&e.ID, &e.Name, &e.SlotKey, &raw)
		e.ItemData = json.RawMessage(raw)
		result = append(result, e)
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(result)
}

func (h *Handler) SaveItemLibrary(w http.ResponseWriter, r *http.Request) {
	var entry ItemLibraryEntry
	if err := json.NewDecoder(r.Body).Decode(&entry); err != nil {
		http.Error(w, "invalid body", http.StatusBadRequest)
		return
	}
	if entry.ID == "" || entry.Name == "" {
		http.Error(w, "id and name required", http.StatusBadRequest)
		return
	}
	raw, _ := json.Marshal(entry.ItemData)
	_, err := h.db.Exec(
		`INSERT INTO item_library (id, name, slot_key, item_data) VALUES (?, ?, ?, ?)
		 ON CONFLICT(id) DO UPDATE SET name=excluded.name, slot_key=excluded.slot_key, item_data=excluded.item_data`,
		entry.ID, entry.Name, entry.SlotKey, string(raw),
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(entry)
}

func (h *Handler) DeleteItemLibrary(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	if id == "" {
		http.Error(w, "id required", http.StatusBadRequest)
		return
	}
	h.db.Exec("DELETE FROM item_library WHERE id = ?", id)
	w.WriteHeader(http.StatusNoContent)
}
