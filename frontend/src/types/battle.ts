export interface CreatureAttack {
  name: string
  toHit: number
  damage: string
  damageType: string
  notes?: string
}

export interface Creature {
  id: string
  name: string
  maxHp: number
  ac: number
  str: number
  dex: number
  con: number
  int: number
  wis: number
  cha: number
  cr: string
  typeName: string
  speed?: string
  saveBonuses?: Record<string, number>
  attacks?: CreatureAttack[]
  features?: string
  isBoss?: boolean
}

export interface BattleParticipant {
  id: string
  name: string
  displayName: string
  participantType: 'player' | 'monster'
  characterId?: string
  initiative: number
  currentHp: number
  maxHp: number
  ac: number
  saves: Record<string, number>
  isAlive: boolean
  typeName?: string
  speed?: string
  attacks?: CreatureAttack[]
  features?: string
}

export interface Battle {
  id: string
  campaignId: string
  state: 'setup' | 'active' | 'ended'
  participants: BattleParticipant[]
  round: number
  activeIndex: number
}
