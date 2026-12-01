package models

type Campaign struct {
	ID           string         `json:"id"`
	Name         string         `json:"name"`
	StartingLevel int           `json:"startingLevel"`
	Summary      string         `json:"summary"`
	ImagePath    string         `json:"imagePath"`
	BannedFeats  []string       `json:"bannedFeats"`
	BannedRaces  []string       `json:"bannedRaces"`
	Files        []CampaignFile `json:"files"`
	CreatedAt    string         `json:"createdAt,omitempty"`
}

type CampaignFile struct {
	ID         string `json:"id"`
	CampaignID string `json:"campaignId"`
	Filename   string `json:"filename"`
	FileType   string `json:"fileType"`
	FilePath   string `json:"filePath"`
	CreatedAt  string `json:"createdAt,omitempty"`
}
