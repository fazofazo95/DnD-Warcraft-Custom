import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Campaign } from '../types/campaign'

export default function CampaignList() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/campaigns')
      .then(r => r.json())
      .then(data => { setCampaigns(data ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display text-gold">Campaigns</h1>
          <p className="text-gray-500 font-body text-sm mt-1">Create and manage your D&D Warcraft campaigns</p>
        </div>
        <button
          onClick={() => navigate('/campaigns/create')}
          className="px-4 py-2 bg-gold text-dark-bg font-display text-sm rounded hover:bg-gold-light transition-colors"
        >
          + Create Campaign
        </button>
      </div>

      {loading && (
        <div className="text-center py-16 text-gray-500 font-body">Loading campaigns…</div>
      )}

      {!loading && campaigns.length === 0 && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">🗺️</div>
          <p className="text-gray-400 font-display text-xl mb-2">No campaigns yet</p>
          <p className="text-gray-600 font-body text-sm mb-6">Create a campaign to organize your characters and share resources with your group.</p>
          <button
            onClick={() => navigate('/campaigns/create')}
            className="px-6 py-3 bg-gold text-dark-bg font-display rounded hover:bg-gold-light transition-colors"
          >
            Create Your First Campaign
          </button>
        </div>
      )}

      {!loading && campaigns.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map(campaign => (
            <CampaignCard key={campaign.id} campaign={campaign} onClick={() => navigate(`/campaigns/${campaign.id}`)} />
          ))}
        </div>
      )}
    </div>
  )
}

function CampaignCard({ campaign, onClick }: { campaign: Campaign; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-left bg-dark-card border border-dark-border rounded-lg overflow-hidden hover:border-gold/40 transition-all group"
    >
      {/* Image */}
      <div className="h-32 bg-dark-surface flex items-center justify-center overflow-hidden">
        {campaign.imagePath ? (
          <img
            src={campaign.imagePath}
            alt={campaign.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <span className="text-4xl opacity-30">🗺️</span>
        )}
      </div>

      {/* Content */}
      <div className="px-4 py-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-display text-white group-hover:text-gold transition-colors leading-tight">
            {campaign.name}
          </h3>
          <span className="shrink-0 text-xs font-display px-2 py-0.5 rounded bg-dark-surface border border-dark-border text-gray-400">
            Lv {campaign.startingLevel}
          </span>
        </div>
        {campaign.summary && (
          <p className="text-gray-500 font-body text-xs line-clamp-2 leading-relaxed">
            {campaign.summary}
          </p>
        )}
        <div className="mt-3 flex gap-3 text-xs font-body text-gray-600">
          {campaign.bannedFeats.length > 0 && (
            <span>{campaign.bannedFeats.length} feat restriction{campaign.bannedFeats.length !== 1 ? 's' : ''}</span>
          )}
          {campaign.bannedRaces.length > 0 && (
            <span>{campaign.bannedRaces.length} race restriction{campaign.bannedRaces.length !== 1 ? 's' : ''}</span>
          )}
        </div>
      </div>
    </button>
  )
}
