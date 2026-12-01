export interface Campaign {
  id: string
  name: string
  startingLevel: number
  summary: string
  imagePath: string
  bannedFeats: string[]
  bannedRaces: string[]
  files: CampaignFile[]
  createdAt?: string
}

export interface CampaignFile {
  id: string
  campaignId: string
  filename: string
  fileType: string
  filePath: string
  createdAt?: string
}
