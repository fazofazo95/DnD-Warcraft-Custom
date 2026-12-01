package handlers

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"dnd-warcraft/models"
)

func loadRestrictions(h *Handler, campaignID string) ([]string, []string) {
	rows, err := h.db.Query(`SELECT type, value FROM campaign_restrictions WHERE campaign_id = ?`, campaignID)
	if err != nil {
		return []string{}, []string{}
	}
	defer rows.Close()
	bannedFeats := []string{}
	bannedRaces := []string{}
	for rows.Next() {
		var t, v string
		rows.Scan(&t, &v) //nolint
		if t == "feat" {
			bannedFeats = append(bannedFeats, v)
		} else {
			bannedRaces = append(bannedRaces, v)
		}
	}
	return bannedFeats, bannedRaces
}

func (h *Handler) ListCampaigns(w http.ResponseWriter, r *http.Request) {
	rows, err := h.db.Query(`
		SELECT id, name, starting_level, summary, image_path, created_at
		FROM campaigns ORDER BY created_at DESC
	`)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	campaigns := []models.Campaign{}
	for rows.Next() {
		var c models.Campaign
		if err := rows.Scan(&c.ID, &c.Name, &c.StartingLevel, &c.Summary, &c.ImagePath, &c.CreatedAt); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		c.BannedFeats, c.BannedRaces = loadRestrictions(h, c.ID)
		c.Files = []models.CampaignFile{}
		campaigns = append(campaigns, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(campaigns)
}

func (h *Handler) CreateCampaign(w http.ResponseWriter, r *http.Request) {
	var c models.Campaign
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	c.ID = uuid.New().String()

	_, err := h.db.Exec(`
		INSERT INTO campaigns (id, name, starting_level, summary, image_path)
		VALUES (?, ?, ?, ?, ?)
	`, c.ID, c.Name, c.StartingLevel, c.Summary, c.ImagePath)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	c.BannedFeats = []string{}
	c.BannedRaces = []string{}
	c.Files = []models.CampaignFile{}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(c)
}

func (h *Handler) GetCampaign(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var c models.Campaign
	err := h.db.QueryRow(`
		SELECT id, name, starting_level, summary, image_path, created_at
		FROM campaigns WHERE id = ?
	`, id).Scan(&c.ID, &c.Name, &c.StartingLevel, &c.Summary, &c.ImagePath, &c.CreatedAt)
	if err != nil {
		http.Error(w, "campaign not found", http.StatusNotFound)
		return
	}

	fileRows, err := h.db.Query(`
		SELECT id, campaign_id, filename, file_type, file_path, created_at
		FROM campaign_files WHERE campaign_id = ? ORDER BY created_at DESC
	`, id)
	c.Files = []models.CampaignFile{}
	if err == nil {
		defer fileRows.Close()
		for fileRows.Next() {
			var f models.CampaignFile
			fileRows.Scan(&f.ID, &f.CampaignID, &f.Filename, &f.FileType, &f.FilePath, &f.CreatedAt) //nolint
			c.Files = append(c.Files, f)
		}
	}

	c.BannedFeats, c.BannedRaces = loadRestrictions(h, id)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

func (h *Handler) DeleteCampaign(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	os.RemoveAll(filepath.Join("uploads", "campaigns", id))
	if _, err := h.db.Exec("DELETE FROM campaigns WHERE id = ?", id); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) UploadCampaignImage(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := r.ParseMultipartForm(5 << 20); err != nil {
		http.Error(w, "file too large (max 5 MB)", http.StatusBadRequest)
		return
	}
	file, header, err := r.FormFile("image")
	if err != nil {
		http.Error(w, "no image field", http.StatusBadRequest)
		return
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	allowed := map[string]bool{".jpg": true, ".jpeg": true, ".png": true, ".gif": true, ".webp": true}
	if !allowed[ext] {
		http.Error(w, "unsupported image type", http.StatusBadRequest)
		return
	}

	dir := filepath.Join("uploads", "campaigns", id)
	os.MkdirAll(dir, 0755) //nolint

	// Remove any previous image
	for _, e := range []string{".jpg", ".jpeg", ".png", ".gif", ".webp"} {
		os.Remove(filepath.Join(dir, "image"+e)) //nolint
	}

	dst, err := os.Create(filepath.Join(dir, "image"+ext))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer dst.Close()
	io.Copy(dst, file) //nolint

	urlPath := fmt.Sprintf("/uploads/campaigns/%s/image%s", id, ext)
	h.db.Exec("UPDATE campaigns SET image_path = ? WHERE id = ?", urlPath, id) //nolint

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"imagePath": urlPath})
}

func (h *Handler) UploadCampaignFile(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := r.ParseMultipartForm(10 << 20); err != nil {
		http.Error(w, "file too large (max 10 MB)", http.StatusBadRequest)
		return
	}
	file, header, err := r.FormFile("file")
	if err != nil {
		http.Error(w, "no file field", http.StatusBadRequest)
		return
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	allowed := map[string]bool{
		".jpg": true, ".jpeg": true, ".png": true, ".gif": true, ".webp": true,
		".pdf": true, ".doc": true, ".docx": true, ".txt": true, ".md": true,
	}
	if !allowed[ext] {
		http.Error(w, "unsupported file type", http.StatusBadRequest)
		return
	}

	fileType := "document"
	switch ext {
	case ".jpg", ".jpeg", ".png", ".gif", ".webp":
		fileType = "image"
	case ".pdf":
		fileType = "pdf"
	}

	fileID := uuid.New().String()
	dir := filepath.Join("uploads", "campaigns", id, "files")
	os.MkdirAll(dir, 0755) //nolint

	saveName := fileID + ext
	dst, err := os.Create(filepath.Join(dir, saveName))
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer dst.Close()
	io.Copy(dst, file) //nolint

	urlPath := fmt.Sprintf("/uploads/campaigns/%s/files/%s", id, saveName)
	h.db.Exec(`INSERT INTO campaign_files (id, campaign_id, filename, file_type, file_path) VALUES (?, ?, ?, ?, ?)`,
		fileID, id, header.Filename, fileType, urlPath) //nolint

	cf := models.CampaignFile{
		ID:         fileID,
		CampaignID: id,
		Filename:   header.Filename,
		FileType:   fileType,
		FilePath:   urlPath,
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(cf)
}

func (h *Handler) DeleteCampaignFile(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	fileID := chi.URLParam(r, "fileId")

	var filePath string
	h.db.QueryRow("SELECT file_path FROM campaign_files WHERE id = ? AND campaign_id = ?", fileID, id).Scan(&filePath) //nolint

	if filePath != "" {
		localPath := strings.TrimPrefix(filePath, "/")
		os.Remove(localPath) //nolint
	}

	h.db.Exec("DELETE FROM campaign_files WHERE id = ? AND campaign_id = ?", fileID, id) //nolint
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) UpdateCampaignRestrictions(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var payload struct {
		BannedFeats []string `json:"bannedFeats"`
		BannedRaces []string `json:"bannedRaces"`
	}
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	h.db.Exec("DELETE FROM campaign_restrictions WHERE campaign_id = ?", id) //nolint

	for _, feat := range payload.BannedFeats {
		h.db.Exec(`INSERT INTO campaign_restrictions (id, campaign_id, type, value) VALUES (?, ?, 'feat', ?)`,
			uuid.New().String(), id, feat) //nolint
	}
	for _, race := range payload.BannedRaces {
		h.db.Exec(`INSERT INTO campaign_restrictions (id, campaign_id, type, value) VALUES (?, ?, 'race', ?)`,
			uuid.New().String(), id, race) //nolint
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) ListCampaignCharacters(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	rows, err := h.db.Query(selectFields+" FROM characters WHERE campaign_id = ? ORDER BY created_at DESC", id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	characters := []models.Character{}
	for rows.Next() {
		c, err := scanCharacter(rows)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		characters = append(characters, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(characters)
}
