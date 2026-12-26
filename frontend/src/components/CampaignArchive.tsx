import { useEffect, useState } from 'react'

interface ArchiveEntry {
  id: string
  campaignId: string
  type: 'battle' | 'dm_edit'
  title: string
  summary: string
  data: BattleData | DMEditData
  createdAt: string
}

interface BattleParticipantSummary {
  displayName: string
  name: string
  type: 'player' | 'monster'
  typeName?: string
  maxHp: number
  finalHp: number
  alive: boolean
}

interface BattleData {
  round: number
  participants: BattleParticipantSummary[]
}

interface ChangeRecord {
  kind: string
  name: string
  detail?: string
}

interface DMEditData {
  characterName: string
  changes: ChangeRecord[]
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

function kindLabel(kind: string): { label: string; color: string } {
  switch (kind) {
    case 'spell_added':     return { label: 'Spell granted',    color: 'text-blue-400' }
    case 'spell_removed':   return { label: 'Spell removed',    color: 'text-gray-500' }
    case 'feat_added':      return { label: 'Feat granted',     color: 'text-gold' }
    case 'feat_removed':    return { label: 'Feat removed',     color: 'text-gray-500' }
    case 'item_added':      return { label: 'Item granted',     color: 'text-green-400' }
    case 'item_removed':    return { label: 'Item removed',     color: 'text-gray-500' }
    case 'maneuver_added':  return { label: 'Maneuver granted', color: 'text-purple-400' }
    case 'maneuver_removed':return { label: 'Maneuver removed', color: 'text-gray-500' }
    default:                return { label: kind,               color: 'text-gray-400' }
  }
}

function BattleEntry({ entry }: { entry: ArchiveEntry }) {
  const [open, setOpen] = useState(false)
  const data = entry.data as BattleData
  const players = data.participants?.filter(p => p.type === 'player') ?? []
  const monsters = data.participants?.filter(p => p.type === 'monster') ?? []

  return (
    <div className="border border-dark-border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full px-4 py-3 bg-dark-surface hover:bg-dark-card transition-colors text-left flex items-center gap-3"
      >
        <span className="text-lg">⚔</span>
        <div className="flex-1 min-w-0">
          <div className="font-display text-sm text-white">{entry.title}</div>
          <div className="text-xs font-body text-gray-500 mt-0.5">{entry.summary}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[11px] font-body text-gray-600">{formatDate(entry.createdAt)}</div>
        </div>
        <span className="text-gray-600 text-xs ml-1">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="border-t border-dark-border bg-dark-card px-4 py-4 space-y-4">
          <div className="text-xs font-body text-gray-500">Ended after <span className="text-gray-300">{data.round} round{data.round !== 1 ? 's' : ''}</span></div>

          {players.length > 0 && (
            <div>
              <div className="text-[11px] font-display uppercase tracking-widest text-gray-600 mb-2">Players &amp; Companions</div>
              <div className="space-y-1">
                {players.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-1.5 rounded bg-dark-surface">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${p.alive ? 'bg-green-500' : 'bg-crimson'}`} />
                    <span className="font-display text-sm text-white flex-1">{p.displayName}</span>
                    <span className="text-xs font-body text-gray-500">
                      {p.finalHp}/{p.maxHp} HP
                    </span>
                    {!p.alive && <span className="text-crimson-light text-[10px] font-display uppercase">Fallen</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {monsters.length > 0 && (
            <div>
              <div className="text-[11px] font-display uppercase tracking-widest text-gray-600 mb-2">Enemies</div>
              <div className="space-y-1">
                {monsters.map((m, i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-1.5 rounded bg-dark-surface">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${m.alive ? 'bg-yellow-500' : 'bg-gray-700'}`} />
                    <span className="font-display text-sm text-gray-300 flex-1">{m.displayName}</span>
                    {m.typeName && <span className="text-xs font-body text-gray-600">{m.typeName}</span>}
                    <span className="text-xs font-body text-gray-500">{m.finalHp}/{m.maxHp} HP</span>
                    {!m.alive && <span className="text-gray-600 text-[10px] font-display uppercase">Slain</span>}
                    {m.alive && <span className="text-yellow-500/70 text-[10px] font-display uppercase">Fled</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function DMEditEntry({ entry }: { entry: ArchiveEntry }) {
  const [open, setOpen] = useState(false)
  const data = entry.data as DMEditData

  return (
    <div className="border border-dark-border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full px-4 py-3 bg-dark-surface hover:bg-dark-card transition-colors text-left flex items-center gap-3"
      >
        <span className="text-lg">📜</span>
        <div className="flex-1 min-w-0">
          <div className="font-display text-sm text-white">{entry.title}</div>
          <div className="text-xs font-body text-gray-500 mt-0.5 truncate">{entry.summary}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[11px] font-body text-gray-600">{formatDate(entry.createdAt)}</div>
        </div>
        <span className="text-gray-600 text-xs ml-1">{open ? '▲' : '▼'}</span>
      </button>

      {open && data.changes && (
        <div className="border-t border-dark-border bg-dark-card px-4 py-4">
          <div className="text-[11px] font-display uppercase tracking-widest text-gray-600 mb-3">Changes</div>
          <div className="space-y-1.5">
            {data.changes.map((c, i) => {
              const { label, color } = kindLabel(c.kind)
              return (
                <div key={i} className="flex items-center gap-3 px-3 py-1.5 rounded bg-dark-surface">
                  <span className={`text-[11px] font-display uppercase tracking-wide ${color} shrink-0 w-28`}>{label}</span>
                  <span className="font-display text-sm text-white flex-1">{c.name}</span>
                  {c.detail && <span className="text-xs font-body text-gray-600">{c.detail}</span>}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default function CampaignArchive({ campaignId }: { campaignId: string }) {
  const [entries, setEntries] = useState<ArchiveEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'battle' | 'dm_edit'>('all')

  useEffect(() => {
    fetch(`/api/campaigns/${campaignId}/archive`, { credentials: 'include' })
      .then(r => r.json())
      .then((data: ArchiveEntry[]) => setEntries(data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [campaignId])

  const visible = entries.filter(e => filter === 'all' || e.type === filter)

  if (loading) return <div className="text-center py-16 text-gray-500 font-body">Loading…</div>

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-display text-gold text-lg">Campaign Archive</h2>
        <div className="flex gap-1">
          {(['all', 'battle', 'dm_edit'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded font-display text-xs transition-colors ${filter === f ? 'bg-dark-card border border-gold/60 text-gold' : 'border border-dark-border text-gray-500 hover:border-gray-500'}`}>
              {f === 'all' ? 'All' : f === 'battle' ? '⚔ Battles' : '📜 DM Grants'}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-600 font-body text-sm">No archive entries yet.</p>
          <p className="text-gray-700 font-body text-xs mt-1">Battles and DM grants will appear here automatically.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map(e => e.type === 'battle'
            ? <BattleEntry key={e.id} entry={e} />
            : <DMEditEntry key={e.id} entry={e} />
          )}
        </div>
      )}
    </div>
  )
}
