package models

type CampaignMember struct {
	UserID   string `json:"userId"`
	Username string `json:"username"`
	JoinedAt string `json:"joinedAt,omitempty"`
}

type CampaignJoinRequest struct {
	ID        string `json:"id"`
	UserID    string `json:"userId"`
	Username  string `json:"username"`
	Status    string `json:"status"` // "pending" / "approved" / "rejected"
	CreatedAt string `json:"createdAt,omitempty"`
}

type Campaign struct {
	ID           string                `json:"id"`
	Name         string                `json:"name"`
	StartingLevel int                  `json:"startingLevel"`
	Summary      string                `json:"summary"`
	ImagePath    string                `json:"imagePath"`
	BannedFeats  []string              `json:"bannedFeats"`
	BannedRaces  []string              `json:"bannedRaces"`
	Files        []CampaignFile        `json:"files"`
	CreatedAt    string                `json:"createdAt,omitempty"`
	CreatorID    string                `json:"creatorId"`
	Members      []CampaignMember      `json:"members"`
	JoinRequests []CampaignJoinRequest `json:"joinRequests,omitempty"`
	IsMember     bool                  `json:"isMember"`
	IsCreator    bool                  `json:"isCreator"`
	HasRequested bool                  `json:"hasRequested"`
}

type CampaignFile struct {
	ID         string `json:"id"`
	CampaignID string `json:"campaignId"`
	Filename   string `json:"filename"`
	FileType   string `json:"fileType"`
	FilePath   string `json:"filePath"`
	IsHidden   bool   `json:"isHidden"`
	CreatedAt  string `json:"createdAt,omitempty"`
}
