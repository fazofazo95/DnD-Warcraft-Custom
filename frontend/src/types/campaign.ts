export interface CampaignMember {
  userId: string
  username: string
  joinedAt?: string
}

export interface CampaignJoinRequest {
  id: string
  userId: string
  username: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt?: string
}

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
  creatorId: string
  members: CampaignMember[]
  joinRequests?: CampaignJoinRequest[]
  isMember: boolean
  isCreator: boolean
  hasRequested: boolean
}

export interface CampaignFile {
  id: string
  campaignId: string
  filename: string
  fileType: string
  filePath: string
  isHidden: boolean
  createdAt?: string
}
