import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Campaign, CampaignFile } from '../types/campaign'
import type { Character } from '../types/character'

type Tab = 'characters' | 'files' | 'restrictions'

interface FeatData { id: string; name: string; category: string }
interface RaceInfo { name: string }

export default function CampaignDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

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

  // File upload
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  // Image upload
  const imageInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!id) return
    Promise.all([
      fetch(`/api/campaigns/${id}`).then(r => r.json()),
      fetch(`/api/campaigns/${id}/characters`).then(r => r.json()),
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

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !campaign) return
    const form = new FormData()
    form.append('image', file)
    const res = await fetch(`/api/campaigns/${id}/image`, { method: 'POST', body: form })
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
    const res = await fetch(`/api/campaigns/${id}/files`, { method: 'POST', body: form })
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
    await fetch(`/api/campaigns/${id}/files/${fileId}`, { method: 'DELETE' })
    setCampaign(c => c ? { ...c, files: c.files.filter(f => f.id !== fileId) } : c)
  }

  async function handleSaveRestrictions() {
    setSavingRestrictions(true)
    await fetch(`/api/campaigns/${id}/restrictions`, {
      method: 'PUT',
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
    await fetch(`/api/campaigns/${id}`, { method: 'DELETE' })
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
              <button
                onClick={handleDeleteCampaign}
                disabled={deleting}
                className="shrink-0 px-3 py-1.5 border border-crimson/40 text-crimson-light/60 font-display text-xs rounded hover:border-crimson hover:text-crimson-light transition-colors"
              >
                Delete
              </button>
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
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-500 font-body text-sm">Share maps, lore docs, and reference images with your players.</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 bg-gold text-dark-bg font-display text-sm rounded hover:bg-gold-light transition-colors disabled:opacity-50"
            >
              {uploading ? 'Uploading…' : '+ Upload File'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {(!campaign.files || campaign.files.length === 0) ? (
            <div className="text-center py-12 text-gray-600 font-body">
              No files uploaded yet. Share maps, lore, or reference docs with your players.
            </div>
          ) : (
            <div className="space-y-2">
              {campaign.files.map(file => (
                <FileRow key={file.id} file={file} onDelete={() => handleDeleteFile(file.id)} />
              ))}
            </div>
          )}
        </div>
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
