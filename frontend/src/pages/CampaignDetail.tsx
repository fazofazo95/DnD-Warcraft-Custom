import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Campaign, CampaignFile, CampaignJoinRequest } from '../types/campaign'
import type { Character } from '../types/character'
import { useAuth } from '../contexts/AuthContext'
import CampaignBattle from '../components/CampaignBattle'
import CampaignArchive from '../components/CampaignArchive'

type Tab = 'characters' | 'files' | 'restrictions' | 'notifications' | 'battle' | 'archive'

interface SSEEvent {
  type: 'join_request' | 'join_approved' | 'join_rejected'
  payload: { id?: string; userId: string; username?: string }
}

interface FeatData { id: string; name: string; category: string }
interface RaceInfo { name: string }

export default function CampaignDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [characters, setCharacters] = useState<Character[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('characters')
  const [deleting, setDeleting] = useState(false)

  // Restrictions state
  const [feats, setFeats] = useState<FeatData[]>([])
  const [races, setRaces] = useState<RaceInfo[]>([])
  const [bannedFeats, setBannedFeats] = useState<string[]>([])
  const [bannedRaces, setBannedRaces] = useState<string[]>([])
  const [restrictionsFeatSearch, setRestrictionsFeatSearch] = useState('')
  const [restrictionsRaceSearch, setRestrictionsRaceSearch] = useState('')
  const [savingRestrictions, setSavingRestrictions] = useState(false)
  const [restrictionsSaved, setRestrictionsSaved] = useState(false)

  const [campaignResting, setCampaignResting] = useState(false)

  // File upload (documents)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  // Image upload
  const imageInputRef = useRef<HTMLInputElement>(null)

  // Picture gallery upload modal
  const picInputRef = useRef<HTMLInputElement>(null)
  const [picModalOpen, setPicModalOpen] = useState(false)
  const [picFile, setPicFile] = useState<File | null>(null)
  const [picHidden, setPicHidden] = useState(true)
  const [picUploading, setPicUploading] = useState(false)
  const [selectedPicId, setSelectedPicId] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    Promise.all([
      fetch(`/api/campaigns/${id}`, { credentials: 'include' }).then(r => r.json()),
      fetch(`/api/campaigns/${id}/characters`, { credentials: 'include' }).then(r => r.json()),
    ]).then(([camp, chars]) => {
      setCampaign(camp)
      setBannedFeats(camp.bannedFeats ?? [])
      setBannedRaces(camp.bannedRaces ?? [])
      setCharacters(chars ?? [])
      setLoading(false)
    }).catch(() => setLoading(false))

    fetch('/api/feats').then(r => r.json()).then((data: FeatData[]) => setFeats((data ?? []).filter(f => f.category === 'Origin')))
    fetch('/api/races').then(r => r.json()).then((data: RaceInfo[]) => setRaces(data ?? []))
  }, [id])

  // Live SSE subscription for join request events
  useEffect(() => {
    if (!id) return
    const es = new EventSource(`/api/campaigns/${id}/events`)
    es.addEventListener('campaign', (e: MessageEvent) => {
      const event: SSEEvent = JSON.parse(e.data)
      setCampaign(prev => {
        if (!prev) return prev
        if (event.type === 'join_request') {
          const newReq: CampaignJoinRequest = {
            id: event.payload.id ?? crypto.randomUUID(),
            userId: event.payload.userId,
            username: event.payload.username ?? '',
            status: 'pending',
          }
          return { ...prev, joinRequests: [newReq, ...(prev.joinRequests ?? [])] }
        }
        if (event.type === 'join_approved') {
          return {
            ...prev,
            joinRequests: (prev.joinRequests ?? []).map(r =>
              r.userId === event.payload.userId ? { ...r, status: 'approved' as const } : r
            ),
            members: prev.members.some(m => m.userId === event.payload.userId)
              ? prev.members
              : [...prev.members, { userId: event.payload.userId, username: event.payload.username ?? '' }],
            isMember: prev.isMember || event.payload.userId === user?.id,
          }
        }
        if (event.type === 'join_rejected') {
          return {
            ...prev,
            joinRequests: (prev.joinRequests ?? []).map(r =>
              r.userId === event.payload.userId ? { ...r, status: 'rejected' as const } : r
            ),
          }
        }
        return prev
      })
    })
    return () => es.close()
  }, [id, user?.id])

  async function doCampaignRest(type: 'long' | 'short') {
    if (!id) return
    setCampaignResting(true)
    try {
      await fetch(`/api/campaigns/${id}/${type}-rest`, { method: 'POST', credentials: 'include' })
    } finally {
      setCampaignResting(false)
    }
  }

  async function handleApproveJoin(userId: string) {
    await fetch(`/api/campaigns/${id}/approve/${userId}`, { method: 'POST', credentials: 'include' })
    setCampaign(c => {
      if (!c) return c
      const req = c.joinRequests?.find(r => r.userId === userId)
      const username = req?.username ?? ''
      return {
        ...c,
        joinRequests: (c.joinRequests ?? []).map(r => r.userId === userId ? { ...r, status: 'approved' as const } : r),
        members: [...c.members, { userId, username }],
      }
    })
  }

  async function handleRejectJoin(userId: string) {
    await fetch(`/api/campaigns/${id}/reject/${userId}`, { method: 'POST', credentials: 'include' })
    setCampaign(c => c ? {
      ...c,
      joinRequests: (c.joinRequests ?? []).map(r => r.userId === userId ? { ...r, status: 'rejected' as const } : r),
    } : c)
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !campaign) return
    const form = new FormData()
    form.append('image', file)
    const res = await fetch(`/api/campaigns/${id}/image`, { method: 'POST', credentials: 'include', body: form })
    if (res.ok) {
      const data = await res.json()
      setCampaign(c => c ? { ...c, imagePath: data.imagePath } : c)
    }
    e.target.value = ''
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const form = new FormData()
    form.append('file', file)
    const res = await fetch(`/api/campaigns/${id}/files`, { method: 'POST', credentials: 'include', body: form })
    if (res.ok) {
      const newFile: CampaignFile = await res.json()
      setCampaign(c => c ? { ...c, files: [newFile, ...(c.files ?? [])] } : c)
    } else {
      alert('Upload failed. Supported types: images, PDF, DOC, DOCX, TXT, MD (max 10 MB).')
    }
    setUploading(false)
    e.target.value = ''
  }

  async function handleDeleteFile(fileId: string) {
    await fetch(`/api/campaigns/${id}/files/${fileId}`, { method: 'DELETE', credentials: 'include' })
    setCampaign(c => c ? { ...c, files: c.files.filter(f => f.id !== fileId) } : c)
    if (selectedPicId === fileId) setSelectedPicId(null)
  }

  async function handleToggleVisibility(fileId: string, currentHidden: boolean) {
    await fetch(`/api/campaigns/${id}/files/${fileId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ hidden: !currentHidden }),
    })
    setCampaign(c => c ? {
      ...c,
      files: c.files.map(f => f.id === fileId ? { ...f, isHidden: !currentHidden } : f),
    } : c)
  }

  async function submitPicUpload() {
    if (!picFile || !id) return
    setPicUploading(true)
    const form = new FormData()
    form.append('file', picFile)
    form.append('hidden', picHidden ? 'true' : 'false')
    const res = await fetch(`/api/campaigns/${id}/files`, { method: 'POST', credentials: 'include', body: form })
    if (res.ok) {
      const newFile: CampaignFile = await res.json()
      setCampaign(c => c ? { ...c, files: [newFile, ...(c.files ?? [])] } : c)
    } else {
      alert('Upload failed. Supported types: jpg, png, gif, webp (max 10 MB).')
    }
    setPicUploading(false)
    setPicModalOpen(false)
    setPicFile(null)
    setPicHidden(true)
  }

  async function handleSaveRestrictions() {
    setSavingRestrictions(true)
    await fetch(`/api/campaigns/${id}/restrictions`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bannedFeats, bannedRaces }),
    })
    setSavingRestrictions(false)
    setRestrictionsSaved(true)
    setTimeout(() => setRestrictionsSaved(false), 2000)
    setCampaign(c => c ? { ...c, bannedFeats, bannedRaces } : c)
  }

  async function handleDeleteCampaign() {
    if (!window.confirm(`Delete campaign "${campaign?.name}"? This cannot be undone.`)) return
    setDeleting(true)
    await fetch(`/api/campaigns/${id}`, { method: 'DELETE', credentials: 'include' })
    navigate('/campaigns')
  }

  if (loading) {
    return <div className="text-center py-16 text-gray-500 font-body">Loading…</div>
  }
  if (!campaign) {
    return <div className="text-center py-16 text-gray-400 font-body">Campaign not found.</div>
  }

  const filteredFeats = feats.filter(f =>
    !restrictionsFeatSearch || f.name.toLowerCase().includes(restrictionsFeatSearch.toLowerCase())
  )
  const filteredRaces = races.filter(r =>
    !restrictionsRaceSearch || r.name.toLowerCase().includes(restrictionsRaceSearch.toLowerCase())
  )

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Campaign Header */}
      <div className="bg-dark-card border border-dark-border rounded-lg overflow-hidden mb-6">
        <div className="flex flex-col sm:flex-row">
          {/* Image */}
          <div className="relative sm:w-48 sm:shrink-0 h-40 sm:h-auto bg-dark-surface flex items-center justify-center overflow-hidden group">
            {campaign.imagePath ? (
              <img src={campaign.imagePath} alt={campaign.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-5xl opacity-20">🗺️</span>
            )}
            <button
              onClick={() => imageInputRef.current?.click()}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-display"
            >
              Change Image
            </button>
            <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>

          {/* Info */}
          <div className="flex-1 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-display text-gold">{campaign.name}</h1>
                  <span className="text-xs font-display px-2 py-1 rounded bg-dark-surface border border-dark-border text-gray-400">
                    Starting Level {campaign.startingLevel}
                  </span>
                </div>
                {campaign.summary && (
                  <p className="text-gray-400 font-body text-sm mt-2 leading-relaxed max-w-xl">{campaign.summary}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {(campaign.isCreator || user?.role === 'admin') && (
                  <>
                    <button
                      onClick={() => doCampaignRest('short')}
                      disabled={campaignResting}
                      className="shrink-0 px-3 py-1.5 border border-sky-600/40 text-sky-300/80 font-display text-xs rounded hover:border-sky-500 hover:text-sky-300 transition-colors disabled:opacity-50"
                      title="Apply Short Rest to all characters"
                    >
                      Short Rest (All)
                    </button>
                    <button
                      onClick={() => doCampaignRest('long')}
                      disabled={campaignResting}
                      className="shrink-0 px-3 py-1.5 border border-indigo-600/40 text-indigo-300/80 font-display text-xs rounded hover:border-indigo-500 hover:text-indigo-300 transition-colors disabled:opacity-50"
                      title="Apply Long Rest to all characters"
                    >
                      Long Rest (All)
                    </button>
                  </>
                )}
                <button
                  onClick={handleDeleteCampaign}
                  disabled={deleting}
                  className="shrink-0 px-3 py-1.5 border border-crimson/40 text-crimson-light/60 font-display text-xs rounded hover:border-crimson hover:text-crimson-light transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
            <div className="mt-3 flex gap-4 text-xs font-body text-gray-600">
              <span>{characters.length} character{characters.length !== 1 ? 's' : ''}</span>
              <span>{campaign.files?.length ?? 0} file{(campaign.files?.length ?? 0) !== 1 ? 's' : ''}</span>
              {campaign.bannedFeats.length > 0 && <span>{campaign.bannedFeats.length} feat restriction{campaign.bannedFeats.length !== 1 ? 's' : ''}</span>}
              {campaign.bannedRaces.length > 0 && <span>{campaign.bannedRaces.length} race restriction{campaign.bannedRaces.length !== 1 ? 's' : ''}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 mb-6 border-b border-dark-border">
        {(['characters', 'files', 'restrictions'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 font-display text-sm capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'border-gold text-gold'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            {t}
          </button>
        ))}
        {(campaign.isCreator || user?.role === 'admin') && (
          <>
            <button
              onClick={() => setTab('battle')}
              className={`px-4 py-2.5 font-display text-sm transition-colors border-b-2 -mb-px ${
                tab === 'battle'
                  ? 'border-crimson text-crimson-light'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              ⚔ Battle
            </button>
            <button
              onClick={() => setTab('archive')}
              className={`px-4 py-2.5 font-display text-sm transition-colors border-b-2 -mb-px ${
                tab === 'archive'
                  ? 'border-gold text-gold'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              Archive
            </button>
            <button
              onClick={() => setTab('notifications')}
              className={`px-4 py-2.5 font-display text-sm transition-colors border-b-2 -mb-px flex items-center gap-1.5 ${
                tab === 'notifications'
                  ? 'border-gold text-gold'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              Notifications
              {(campaign.joinRequests ?? []).filter(r => r.status === 'pending').length > 0 && (
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gold text-dark-bg font-display text-[10px]">
                  {(campaign.joinRequests ?? []).filter(r => r.status === 'pending').length}
                </span>
              )}
            </button>
          </>
        )}
      </div>

      {/* Characters tab */}
      {tab === 'characters' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-500 font-body text-sm">Characters created for this campaign.</p>
            <button
              onClick={() => navigate(`/create?campaign=${id}`)}
              className="px-4 py-2 bg-gold text-dark-bg font-display text-sm rounded hover:bg-gold-light transition-colors"
            >
              + Add Character
            </button>
          </div>

          {characters.length === 0 ? (
            <div className="text-center py-12 text-gray-600 font-body">
              No characters yet. Click "Add Character" to create one for this campaign.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {characters.map(c => (
                <button
                  key={c.id}
                  onClick={() => navigate(`/characters/${c.id}`)}
                  className="text-left bg-dark-card border border-dark-border rounded-lg px-4 py-4 hover:border-gold/40 transition-all group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display text-white group-hover:text-gold transition-colors">
                        {c.name} {c.lastName}
                      </div>
                      <div className="text-xs font-body text-gray-500 mt-0.5">{c.species} {c.class}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-gold font-display text-lg">{c.ac}</div>
                      <div className="text-gray-600 font-body text-xs">AC</div>
                    </div>
                  </div>
                  <div className="mt-2 flex gap-3 text-xs font-body text-gray-600">
                    <span>Level {c.level}</span>
                    <span>{c.hp} HP</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Files tab */}
      {tab === 'files' && (
        <div className="space-y-8">
          {/* ── Pictures section ───────────────────────────────────────── */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-gold text-sm">Pictures</h3>
                <p className="text-gray-500 font-body text-xs mt-0.5">Maps, art, and reference images. Toggle Hidden/Seen to control player visibility.</p>
              </div>
              {(campaign.isCreator || user?.role === 'admin') && (
                <button
                  onClick={() => { setPicFile(null); setPicHidden(true); setPicModalOpen(true) }}
                  className="px-4 py-2 bg-gold text-dark-bg font-display text-sm rounded hover:bg-gold-light transition-colors"
                >
                  + Upload Picture
                </button>
              )}
            </div>

            {(() => {
              const pics = (campaign.files ?? []).filter(f => f.fileType === 'image')
              if (pics.length === 0) return (
                <div className="text-center py-8 text-gray-600 font-body text-sm border border-dashed border-dark-border rounded-lg">
                  No pictures uploaded yet.
                </div>
              )
              return (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {pics.map(pic => {
                    const isSelected = selectedPicId === pic.id
                    const isCreator = campaign.isCreator || user?.role === 'admin'
                    return (
                      <div
                        key={pic.id}
                        className={`relative group rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                          isSelected ? 'border-gold' : 'border-dark-border hover:border-gold/40'
                        }`}
                        onClick={() => setSelectedPicId(isSelected ? null : pic.id)}
                      >
                        <div className="aspect-square bg-dark-card">
                          <img
                            src={pic.filePath}
                            alt={pic.filename}
                            className={`w-full h-full object-cover transition-opacity ${pic.isHidden ? 'opacity-50' : 'opacity-100'}`}
                          />
                        </div>
                        {/* Visibility badge */}
                        <div className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-display ${
                          pic.isHidden
                            ? 'bg-black/70 text-gray-400 border border-gray-600/40'
                            : 'bg-black/70 text-green-400 border border-green-600/40'
                        }`}>
                          {pic.isHidden ? 'Hidden' : 'Seen'}
                        </div>
                        {/* Hover filename */}
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white text-[10px] font-body truncate">{pic.filename}</p>
                        </div>
                        {/* Selected controls overlay */}
                        {isSelected && isCreator && (
                          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 p-2">
                            <button
                              onClick={e => { e.stopPropagation(); handleToggleVisibility(pic.id, pic.isHidden) }}
                              className={`w-full px-3 py-1.5 rounded font-display text-xs transition-colors ${
                                pic.isHidden
                                  ? 'bg-green-800/60 border border-green-500/60 text-green-300 hover:bg-green-800'
                                  : 'bg-gray-800/60 border border-gray-500/60 text-gray-300 hover:bg-gray-800'
                              }`}
                            >
                              {pic.isHidden ? '👁 Make Seen' : '🙈 Make Hidden'}
                            </button>
                            <a
                              href={pic.filePath}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={e => e.stopPropagation()}
                              className="w-full px-3 py-1.5 rounded font-display text-xs text-center bg-dark-card/80 border border-dark-border text-gray-300 hover:text-white transition-colors"
                            >
                              Open Full Size
                            </a>
                            <button
                              onClick={e => { e.stopPropagation(); handleDeleteFile(pic.id) }}
                              className="w-full px-3 py-1.5 rounded font-display text-xs bg-crimson/20 border border-crimson/40 text-crimson-light hover:bg-crimson/40 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                        {/* Non-creator: just open */}
                        {isSelected && !isCreator && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <a
                              href={pic.filePath}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={e => e.stopPropagation()}
                              className="px-4 py-2 rounded font-display text-xs bg-dark-surface border border-dark-border text-gray-200 hover:text-white transition-colors"
                            >
                              Open Full Size
                            </a>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })()}
          </div>

          {/* ── Documents section ───────────────────────────────────────── */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-gold text-sm">Documents</h3>
                <p className="text-gray-500 font-body text-xs mt-0.5">PDFs, text files, and other references.</p>
              </div>
              {(campaign.isCreator || user?.role === 'admin') && (
                <>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="px-4 py-2 bg-dark-card border border-dark-border text-gray-300 font-display text-sm rounded hover:border-gold/40 hover:text-gold transition-colors disabled:opacity-50"
                  >
                    {uploading ? 'Uploading…' : '+ Upload Document'}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt,.md"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </>
              )}
            </div>

            {(() => {
              const docs = (campaign.files ?? []).filter(f => f.fileType !== 'image')
              if (docs.length === 0) return (
                <div className="text-center py-8 text-gray-600 font-body text-sm border border-dashed border-dark-border rounded-lg">
                  No documents uploaded yet.
                </div>
              )
              return (
                <div className="space-y-2">
                  {docs.map(file => (
                    <FileRow key={file.id} file={file} onDelete={() => handleDeleteFile(file.id)} />
                  ))}
                </div>
              )
            })()}
          </div>

          {/* ── Picture upload modal ─────────────────────────────────────── */}
          {picModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setPicModalOpen(false)}>
              <div className="bg-dark-surface border border-dark-border rounded-lg shadow-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <div className="px-5 py-4 border-b border-dark-border flex items-center justify-between">
                  <h2 className="font-display text-white">Upload Picture</h2>
                  <button onClick={() => setPicModalOpen(false)} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
                </div>
                <div className="p-5 space-y-4">
                  {/* File picker */}
                  <div>
                    <label className="block text-gray-400 font-display text-xs uppercase tracking-wide mb-2">Image File</label>
                    <div
                      className="border-2 border-dashed border-dark-border rounded-lg p-6 text-center cursor-pointer hover:border-gold/40 transition-colors"
                      onClick={() => picInputRef.current?.click()}
                    >
                      {picFile ? (
                        <div>
                          <p className="text-white font-display text-sm truncate">{picFile.name}</p>
                          <p className="text-gray-500 font-body text-xs mt-0.5">{(picFile.size / 1024).toFixed(0)} KB — click to change</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-gray-500 font-body text-sm">Click to select an image</p>
                          <p className="text-gray-700 font-body text-xs mt-1">JPG, PNG, GIF, WebP · max 10 MB</p>
                        </div>
                      )}
                    </div>
                    <input
                      ref={picInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.gif,.webp"
                      className="hidden"
                      onChange={e => { const f = e.target.files?.[0]; if (f) setPicFile(f); e.target.value = '' }}
                    />
                  </div>

                  {/* Hidden / Seen toggle */}
                  <div>
                    <label className="block text-gray-400 font-display text-xs uppercase tracking-wide mb-2">Visibility</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPicHidden(true)}
                        className={`flex-1 py-2 rounded border font-display text-sm transition-colors ${
                          picHidden
                            ? 'border-gray-500 bg-gray-800/60 text-gray-200'
                            : 'border-dark-border text-gray-500 hover:border-gray-500'
                        }`}
                      >
                        🙈 Hidden
                      </button>
                      <button
                        onClick={() => setPicHidden(false)}
                        className={`flex-1 py-2 rounded border font-display text-sm transition-colors ${
                          !picHidden
                            ? 'border-green-500 bg-green-900/40 text-green-300'
                            : 'border-dark-border text-gray-500 hover:border-green-600/40'
                        }`}
                      >
                        👁 Seen
                      </button>
                    </div>
                    <p className="text-gray-600 font-body text-xs mt-1.5">
                      {picHidden ? 'Only you (the DM) can see Hidden pictures.' : 'Seen pictures are visible to all players in the campaign.'}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-dark-border flex gap-2 justify-end">
                  <button onClick={() => setPicModalOpen(false)} className="px-4 py-1.5 bg-dark-card border border-dark-border text-gray-400 rounded font-display text-sm hover:text-white transition-colors">
                    Cancel
                  </button>
                  <button
                    disabled={!picFile || picUploading}
                    onClick={submitPicUpload}
                    className="px-4 py-1.5 bg-gold text-dark-bg rounded font-display text-sm hover:bg-gold-light transition-colors disabled:opacity-50"
                  >
                    {picUploading ? 'Uploading…' : 'Upload'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Battle tab */}
      {tab === 'battle' && id && (
        <CampaignBattle campaignId={id} characters={characters} />
      )}

      {/* Archive tab — creator only */}
      {tab === 'archive' && id && (campaign.isCreator || user?.role === 'admin') && (
        <CampaignArchive campaignId={id} />
      )}

      {/* Restrictions tab */}
      {tab === 'restrictions' && (
        <div className="space-y-6">
          <p className="text-gray-500 font-body text-sm">
            Banned feats and races will be hidden during character creation for this campaign.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Banned Feats */}
            <div>
              <h3 className="font-display text-gold text-sm mb-3">Banned Origin Feats</h3>
              <input
                type="text"
                value={restrictionsFeatSearch}
                onChange={e => setRestrictionsFeatSearch(e.target.value)}
                placeholder="Search feats…"
                className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                           placeholder-gray-600 focus:outline-none focus:border-gold transition-colors mb-2"
              />
              <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
                {filteredFeats.map(f => {
                  const banned = bannedFeats.includes(f.name)
                  return (
                    <button
                      key={f.name}
                      onClick={() => setBannedFeats(prev => banned ? prev.filter(x => x !== f.name) : [...prev, f.name])}
                      className={`w-full text-left px-3 py-2 rounded border text-sm font-display transition-all ${
                        banned
                          ? 'border-crimson/50 bg-crimson/10 text-crimson-light'
                          : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                      }`}
                    >
                      {banned && <span className="mr-1.5 text-xs">✗</span>}
                      {f.name}
                    </button>
                  )
                })}
              </div>
              {bannedFeats.length > 0 && (
                <p className="text-xs font-body text-gray-500 mt-2">{bannedFeats.length} feat{bannedFeats.length !== 1 ? 's' : ''} banned</p>
              )}
            </div>

            {/* Banned Races */}
            <div>
              <h3 className="font-display text-gold text-sm mb-3">Banned Races</h3>
              <input
                type="text"
                value={restrictionsRaceSearch}
                onChange={e => setRestrictionsRaceSearch(e.target.value)}
                placeholder="Search races…"
                className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                           placeholder-gray-600 focus:outline-none focus:border-gold transition-colors mb-2"
              />
              <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
                {filteredRaces.map(r => {
                  const banned = bannedRaces.includes(r.name)
                  return (
                    <button
                      key={r.name}
                      onClick={() => setBannedRaces(prev => banned ? prev.filter(x => x !== r.name) : [...prev, r.name])}
                      className={`w-full text-left px-3 py-2 rounded border text-sm font-display transition-all ${
                        banned
                          ? 'border-crimson/50 bg-crimson/10 text-crimson-light'
                          : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/40'
                      }`}
                    >
                      {banned && <span className="mr-1.5 text-xs">✗</span>}
                      {r.name}
                    </button>
                  )
                })}
              </div>
              {bannedRaces.length > 0 && (
                <p className="text-xs font-body text-gray-500 mt-2">{bannedRaces.length} race{bannedRaces.length !== 1 ? 's' : ''} banned</p>
              )}
            </div>
          </div>

          <button
            onClick={handleSaveRestrictions}
            disabled={savingRestrictions}
            className={`px-6 py-2.5 font-display text-sm rounded transition-colors ${
              restrictionsSaved
                ? 'bg-green-700/40 border border-green-600/40 text-green-400'
                : 'bg-gold text-dark-bg hover:bg-gold-light disabled:opacity-50'
            }`}
          >
            {restrictionsSaved ? 'Saved!' : savingRestrictions ? 'Saving…' : 'Save Restrictions'}
          </button>
        </div>
      )}

      {/* Notifications tab — creator/admin only */}
      {tab === 'notifications' && (campaign.isCreator || user?.role === 'admin') && (
        <div className="space-y-4">
          <p className="text-gray-500 font-body text-sm">
            Players who have asked to join this campaign. Approve or reject their requests.
          </p>

          {(campaign.joinRequests ?? []).length === 0 && (
            <div className="text-center py-12 text-gray-600 font-body">No join requests yet.</div>
          )}

          {(campaign.joinRequests ?? []).map(req => (
            <div
              key={req.id}
              className={`flex items-center justify-between gap-4 rounded border px-4 py-3 ${
                req.status === 'pending'
                  ? 'border-gold/30 bg-gold/5'
                  : req.status === 'approved'
                    ? 'border-green-700/30 bg-green-900/10'
                    : 'border-dark-border bg-dark-card opacity-60'
              }`}
            >
              <div>
                <span className="font-display text-sm text-white">{req.username}</span>
                <span className="ml-2 text-xs font-body text-gray-500">
                  {req.status === 'pending' ? 'has asked to join' : req.status === 'approved' ? 'has joined' : 'was rejected'}
                </span>
                {req.createdAt && (
                  <span className="ml-2 text-xs text-gray-600 font-body">
                    {new Date(req.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              {req.status === 'pending' && (
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleApproveJoin(req.userId)}
                    className="px-3 py-1.5 bg-green-700/30 border border-green-600/40 text-green-400 font-display text-xs rounded hover:bg-green-700/50 transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleRejectJoin(req.userId)}
                    className="px-3 py-1.5 bg-red-900/20 border border-red-700/40 text-red-400 font-display text-xs rounded hover:bg-red-900/40 transition-colors"
                  >
                    Reject
                  </button>
                </div>
              )}

              {req.status === 'approved' && (
                <span className="text-xs font-display text-green-400 shrink-0">Joined</span>
              )}
              {req.status === 'rejected' && (
                <span className="text-xs font-display text-gray-500 shrink-0">Rejected</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function FileRow({ file, onDelete }: { file: CampaignFile; onDelete: () => void }) {
  const icon = file.fileType === 'image' ? '🖼️' : file.fileType === 'pdf' ? '📑' : '📄'

  return (
    <div className="flex items-center gap-3 bg-dark-card border border-dark-border rounded px-4 py-3">
      <span className="text-xl shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <a
          href={file.filePath}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-body text-gray-300 hover:text-gold transition-colors truncate block"
        >
          {file.filename}
        </a>
        <span className="text-xs text-gray-600 font-body capitalize">{file.fileType}</span>
      </div>
      <button
        onClick={onDelete}
        className="shrink-0 text-gray-600 hover:text-crimson-light transition-colors text-sm font-body"
      >
        Remove
      </button>
    </div>
  )
}
