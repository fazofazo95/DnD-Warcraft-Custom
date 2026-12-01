import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function CampaignCreate() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [startingLevel, setStartingLevel] = useState(1)
  const [summary, setSummary] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const url = URL.createObjectURL(file)
    setImagePreview(url)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)

    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), startingLevel, summary: summary.trim(), imagePath: '' }),
      })
      if (!res.ok) { alert('Failed to create campaign.'); setSubmitting(false); return }

      const campaign = await res.json()

      if (imageFile) {
        const form = new FormData()
        form.append('image', imageFile)
        await fetch(`/api/campaigns/${campaign.id}/image`, { method: 'POST', body: form })
      }

      navigate(`/campaigns/${campaign.id}`)
    } catch {
      alert('Could not reach the server.')
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <div className="border-b border-dark-border bg-dark-surface px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate('/campaigns')}
            className="text-gray-400 hover:text-white transition-colors font-body text-sm"
          >
            ← Back
          </button>
          <h1 className="text-xl font-display text-gold">Create a Campaign</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Campaign Name */}
          <div>
            <label className="block text-sm font-display text-gold mb-2">Campaign Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. The Dark Below"
              className="w-full bg-dark-card border border-dark-border rounded px-4 py-3 text-white font-body
                         placeholder-gray-600 focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          {/* Starting Level */}
          <div>
            <label className="block text-sm font-display text-gold mb-2">
              Starting Level — <span className="text-white">{startingLevel}</span>
            </label>
            <input
              type="range"
              min={1}
              max={20}
              value={startingLevel}
              onChange={e => setStartingLevel(Number(e.target.value))}
              className="w-full accent-gold"
            />
            <div className="flex justify-between text-xs font-body text-gray-600 mt-1">
              <span>1</span>
              <span>20</span>
            </div>
          </div>

          {/* Summary */}
          <div>
            <label className="block text-sm font-display text-gold mb-2">Summary</label>
            <textarea
              value={summary}
              onChange={e => setSummary(e.target.value)}
              placeholder="Describe your campaign setting, tone, and goals…"
              rows={4}
              className="w-full bg-dark-card border border-dark-border rounded px-4 py-3 text-white font-body text-sm
                         placeholder-gray-600 focus:outline-none focus:border-gold transition-colors resize-none"
            />
          </div>

          {/* Campaign Image */}
          <div>
            <label className="block text-sm font-display text-gold mb-2">Campaign Image <span className="text-gray-500 font-body">(optional)</span></label>
            <div className="flex gap-4 items-start">
              {imagePreview ? (
                <div className="relative shrink-0">
                  <img src={imagePreview} alt="preview" className="w-24 h-24 object-cover rounded border border-dark-border" />
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(null) }}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-crimson rounded-full text-white text-xs flex items-center justify-center"
                  >×</button>
                </div>
              ) : (
                <div className="w-24 h-24 shrink-0 bg-dark-card border border-dashed border-dark-border rounded flex items-center justify-center text-gray-700 text-2xl">
                  🖼️
                </div>
              )}
              <div className="flex-1">
                <label className="cursor-pointer inline-block px-4 py-2 bg-dark-card border border-dark-border rounded text-sm font-display text-gray-300 hover:border-gold/40 transition-colors">
                  Choose Image
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
                <p className="text-gray-600 font-body text-xs mt-2">JPG, PNG, GIF, or WebP — max 5 MB</p>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={!name.trim() || submitting}
              className="px-6 py-3 bg-gold text-dark-bg font-display rounded hover:bg-gold-light transition-colors
                         disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? 'Creating…' : 'Create Campaign'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/campaigns')}
              className="px-6 py-3 border border-dark-border text-gray-400 font-display rounded hover:border-gray-500 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
