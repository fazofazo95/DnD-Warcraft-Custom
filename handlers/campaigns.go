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

func loadMembers(h *Handler, campaignID string) []models.CampaignMember {
	rows, err := h.db.Query(`SELECT user_id, username, joined_at FROM campaign_members WHERE campaign_id = ?`, campaignID)
	if err != nil {
		return []models.CampaignMember{}
	}
	defer rows.Close()
	members := []models.CampaignMember{}
	for rows.Next() {
		var m models.CampaignMember
		rows.Scan(&m.UserID, &m.Username, &m.JoinedAt) //nolint
		members = append(members, m)
	}
	return members
}

func loadJoinRequests(h *Handler, campaignID string) []models.CampaignJoinRequest {
	rows, err := h.db.Query(`SELECT id, user_id, username, status, created_at FROM campaign_join_requests WHERE campaign_id = ? ORDER BY created_at DESC`, campaignID)
	if err != nil {
		return []models.CampaignJoinRequest{}
	}
	defer rows.Close()
	reqs := []models.CampaignJoinRequest{}
	for rows.Next() {
		var req models.CampaignJoinRequest
		rows.Scan(&req.ID, &req.UserID, &req.Username, &req.Status, &req.CreatedAt) //nolint
		reqs = append(reqs, req)
	}
	return reqs
}

func enrichCampaign(c *models.Campaign, user *ContextUser) {
	if user == nil {
		return
	}
	c.IsCreator = user.Role == "admin" || c.CreatorID == user.ID
	for _, m := range c.Members {
		if m.UserID == user.ID {
			c.IsMember = true
			break
		}
	}
	for _, req := range c.JoinRequests {
		if req.UserID == user.ID && req.Status == "pending" {
			c.HasRequested = true
			break
		}
	}
}

func (h *Handler) ListCampaigns(w http.ResponseWriter, r *http.Request) {
	user := contextUser(r)
	rows, err := h.db.Query(`SELECT id, name, starting_level, summary, image_path, creator_id, created_at FROM campaigns ORDER BY created_at DESC`)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	campaigns := []models.Campaign{}
	for rows.Next() {
		var c models.Campaign
		if err := rows.Scan(&c.ID, &c.Name, &c.StartingLevel, &c.Summary, &c.ImagePath, &c.CreatorID, &c.CreatedAt); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		c.BannedFeats, c.BannedRaces = loadRestrictions(h, c.ID)
		c.Files = []models.CampaignFile{}
		c.Members = loadMembers(h, c.ID)
		if user != nil && (user.Role == "admin" || c.CreatorID == user.ID) {
			c.JoinRequests = loadJoinRequests(h, c.ID)
		}
		enrichCampaign(&c, user)
		campaigns = append(campaigns, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(campaigns)
}

func (h *Handler) CreateCampaign(w http.ResponseWriter, r *http.Request) {
	user := contextUser(r)

	var c models.Campaign
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	c.ID = uuid.New().String()
	if user != nil {
		c.CreatorID = user.ID
	}

	_, err := h.db.Exec(`INSERT INTO campaigns (id, name, starting_level, summary, image_path, creator_id) VALUES (?, ?, ?, ?, ?, ?)`,
		c.ID, c.Name, c.StartingLevel, c.Summary, c.ImagePath, c.CreatorID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	// Auto-add creator as member
	if user != nil {
		h.db.Exec(`INSERT INTO campaign_members (campaign_id, user_id, username) VALUES (?, ?, ?)`,
			c.ID, user.ID, user.Username) //nolint
	}

	c.BannedFeats = []string{}
	c.BannedRaces = []string{}
	c.Files = []models.CampaignFile{}
	c.Members = loadMembers(h, c.ID)
	c.IsMember = user != nil
	c.IsCreator = user != nil

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(c)
}

func (h *Handler) GetCampaign(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	user := contextUser(r)

	var c models.Campaign
	err := h.db.QueryRow(`SELECT id, name, starting_level, summary, image_path, creator_id, created_at FROM campaigns WHERE id = ?`, id).
		Scan(&c.ID, &c.Name, &c.StartingLevel, &c.Summary, &c.ImagePath, &c.CreatorID, &c.CreatedAt)
	if err != nil {
		http.Error(w, "campaign not found", http.StatusNotFound)
		return
	}

	fileRows, err := h.db.Query(`SELECT id, campaign_id, filename, file_type, file_path, is_hidden, created_at FROM campaign_files WHERE campaign_id = ? ORDER BY created_at DESC`, id)
	c.Files = []models.CampaignFile{}
	if err == nil {
		defer fileRows.Close()
		for fileRows.Next() {
			var f models.CampaignFile
			var isHidden int
			fileRows.Scan(&f.ID, &f.CampaignID, &f.Filename, &f.FileType, &f.FilePath, &isHidden, &f.CreatedAt) //nolint
			f.IsHidden = isHidden == 1
			c.Files = append(c.Files, f)
		}
	}

	c.BannedFeats, c.BannedRaces = loadRestrictions(h, id)
	c.Members = loadMembers(h, id)
	if user != nil && (user.Role == "admin" || c.CreatorID == user.ID) {
		c.JoinRequests = loadJoinRequests(h, id)
	}
	enrichCampaign(&c, user)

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

// RequestJoin — a player asks to join a campaign they're not already in.
func (h *Handler) RequestJoin(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	user := contextUser(r)
	if user == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	// Already a member?
	var count int
	h.db.QueryRow(`SELECT COUNT(*) FROM campaign_members WHERE campaign_id = ? AND user_id = ?`, campaignID, user.ID).Scan(&count) //nolint
	if count > 0 {
		http.Error(w, "already a member", http.StatusConflict)
		return
	}

	// Already pending?
	h.db.QueryRow(`SELECT COUNT(*) FROM campaign_join_requests WHERE campaign_id = ? AND user_id = ? AND status = 'pending'`, campaignID, user.ID).Scan(&count) //nolint
	if count > 0 {
		http.Error(w, "request already pending", http.StatusConflict)
		return
	}

	reqID := uuid.New().String()
	_, err := h.db.Exec(`INSERT INTO campaign_join_requests (id, campaign_id, user_id, username, status) VALUES (?, ?, ?, ?, 'pending')`,
		reqID, campaignID, user.ID, user.Username)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	hub.broadcast(campaignID, CampaignEvent{
		Type:    "join_request",
		Payload: map[string]string{"id": reqID, "userId": user.ID, "username": user.Username},
	})

	w.WriteHeader(http.StatusCreated)
}

// ApproveJoin — creator/admin approves a pending join request.
func (h *Handler) ApproveJoin(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	targetUserID := chi.URLParam(r, "userId")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	// Must be creator or admin
	var creatorID string
	h.db.QueryRow(`SELECT creator_id FROM campaigns WHERE id = ?`, campaignID).Scan(&creatorID) //nolint
	if actor.Role != "admin" && actor.ID != creatorID {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	// Get the username from the request
	var username string
	err := h.db.QueryRow(`SELECT username FROM campaign_join_requests WHERE campaign_id = ? AND user_id = ? AND status = 'pending'`,
		campaignID, targetUserID).Scan(&username)
	if err != nil {
		http.Error(w, "request not found", http.StatusNotFound)
		return
	}

	// Update request status
	h.db.Exec(`UPDATE campaign_join_requests SET status = 'approved' WHERE campaign_id = ? AND user_id = ? AND status = 'pending'`,
		campaignID, targetUserID) //nolint

	// Add to members
	h.db.Exec(`INSERT OR IGNORE INTO campaign_members (campaign_id, user_id, username) VALUES (?, ?, ?)`,
		campaignID, targetUserID, username) //nolint

	hub.broadcast(campaignID, CampaignEvent{
		Type:    "join_approved",
		Payload: map[string]string{"userId": targetUserID, "username": username},
	})

	w.WriteHeader(http.StatusNoContent)
}

// RejectJoin — creator/admin rejects a pending join request.
func (h *Handler) RejectJoin(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	targetUserID := chi.URLParam(r, "userId")
	actor := contextUser(r)
	if actor == nil {
		http.Error(w, "authentication required", http.StatusUnauthorized)
		return
	}

	var creatorID string
	h.db.QueryRow(`SELECT creator_id FROM campaigns WHERE id = ?`, campaignID).Scan(&creatorID) //nolint
	if actor.Role != "admin" && actor.ID != creatorID {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	h.db.Exec(`UPDATE campaign_join_requests SET status = 'rejected' WHERE campaign_id = ? AND user_id = ? AND status = 'pending'`,
		campaignID, targetUserID) //nolint

	hub.broadcast(campaignID, CampaignEvent{
		Type:    "join_rejected",
		Payload: map[string]string{"userId": targetUserID},
	})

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

	// hidden=true by default; pass hidden=false to make visible
	isHidden := 1
	if r.FormValue("hidden") == "false" {
		isHidden = 0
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
	h.db.Exec(`INSERT INTO campaign_files (id, campaign_id, filename, file_type, file_path, is_hidden) VALUES (?, ?, ?, ?, ?, ?)`,
		fileID, id, header.Filename, fileType, urlPath, isHidden) //nolint

	cf := models.CampaignFile{
		ID:         fileID,
		CampaignID: id,
		Filename:   header.Filename,
		FileType:   fileType,
		FilePath:   urlPath,
		IsHidden:   isHidden == 1,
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

func (h *Handler) UpdateCampaignFileVisibility(w http.ResponseWriter, r *http.Request) {
	campaignID := chi.URLParam(r, "id")
	fileID := chi.URLParam(r, "fileId")

	var payload struct {
		Hidden bool `json:"hidden"`
	}
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	isHidden := 0
	if payload.Hidden {
		isHidden = 1
	}
	h.db.Exec("UPDATE campaign_files SET is_hidden = ? WHERE id = ? AND campaign_id = ?", isHidden, fileID, campaignID) //nolint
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
