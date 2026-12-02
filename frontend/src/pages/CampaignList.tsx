import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Campaign } from '../types/campaign'
import { useAuth } from '../contexts/AuthContext'

export default function CampaignList() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState<string | null>(null)
  const navigate = useNavigate()
  const { user } = useAuth()

  function load() {
    fetch('/api/campaigns', { credentials: 'include' })
      .then(r => r.json())
      .then(data => { setCampaigns(data ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(load, [])

  async function handleRequestJoin(campaignId: string, e: React.MouseEvent) {
    e.stopPropagation()
    setRequesting(campaignId)
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/request-join`, {
        method: 'POST',
        credentials: 'include',
      })
      if (res.ok || res.status === 409) {
        // Optimistic update — flip hasRequested without full reload
        setCampaigns(prev => prev.map(c =>
          c.id === campaignId ? { ...c, hasRequested: true } : c
        ))
      }
    } finally {
      setRequesting(null)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display text-gold">Campaigns</h1>
          <p className="text-gray-500 font-body text-sm mt-1">
            {user?.role === 'admin' ? 'All campaigns' : 'Your campaigns and others you can join'}
          </p>
        </div>
        <button
          onClick={() => navigate('/campaigns/create')}
          className="px-4 py-2 bg-gold text-dark-bg font-display text-sm rounded hover:bg-gold-light transition-colors"
        >
          + Create Campaign
        </button>
      </div>

      {loading && <div className="text-center py-16 text-gray-500 font-body">Loading campaigns…</div>}

      {!loading && campaigns.length === 0 && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">🗺️</div>
          <p className="text-gray-400 font-display text-xl mb-2">No campaigns yet</p>
          <p className="text-gray-600 font-body text-sm mb-6">Create a campaign to get started.</p>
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
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              requesting={requesting === campaign.id}
              onClick={() => {
                if (campaign.isMember || campaign.isCreator || user?.role === 'admin') {
                  navigate(`/campaigns/${campaign.id}`)
                }
              }}
              onRequestJoin={e => handleRequestJoin(campaign.id, e)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function CampaignCard({
  campaign, onClick, onRequestJoin, requesting,
}: {
  campaign: Campaign
  onClick: () => void
  onRequestJoin: (e: React.MouseEvent) => void
  requesting: boolean
}) {
  const canEnter = campaign.isMember || campaign.isCreator

  return (
    <div
      onClick={canEnter ? onClick : undefined}
      className={`text-left bg-dark-card border border-dark-border rounded-lg overflow-hidden transition-all group ${
        canEnter ? 'hover:border-gold/40 cursor-pointer' : 'cursor-default opacity-90'
      }`}
    >
      {/* Image */}
      <div className="h-32 bg-dark-surface flex items-center justify-center overflow-hidden">
        {campaign.imagePath ? (
          <img
            src={campaign.imagePath}
            alt={campaign.name}
            className={`w-full h-full object-cover transition-transform duration-300 ${canEnter ? 'group-hover:scale-105' : ''}`}
          />
        ) : (
          <span className="text-4xl opacity-30">🗺️</span>
        )}
      </div>

      {/* Content */}
      <div className="px-4 py-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className={`font-display text-white leading-tight ${canEnter ? 'group-hover:text-gold transition-colors' : ''}`}>
            {campaign.name}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-xs font-display px-2 py-0.5 rounded bg-dark-surface border border-dark-border text-gray-400">
              Lv {campaign.startingLevel}
            </span>
            {campaign.isCreator && (
              <span className="text-xs font-display px-2 py-0.5 rounded bg-gold/20 text-gold border border-gold/30">
                Creator
              </span>
            )}
            {!campaign.isCreator && campaign.isMember && (
              <span className="text-xs font-display px-2 py-0.5 rounded bg-green-900/30 text-green-400 border border-green-700/40">
                Member
              </span>
            )}
          </div>
        </div>

        {campaign.summary && (
          <p className="text-gray-500 font-body text-xs line-clamp-2 leading-relaxed mb-2">
            {campaign.summary}
          </p>
        )}

        <div className="flex items-center justify-between mt-2">
          <div className="text-xs font-body text-gray-600">
            {campaign.members.length} member{campaign.members.length !== 1 ? 's' : ''}
          </div>

          {/* Join request button */}
          {!campaign.isMember && !campaign.isCreator && (
            campaign.hasRequested ? (
              <span className="text-xs font-body text-gold/60 italic">Request pending…</span>
            ) : (
              <button
                onClick={onRequestJoin}
                disabled={requesting}
                className="text-xs font-display px-3 py-1 rounded bg-gold/10 border border-gold/30 text-gold hover:bg-gold/20 transition-colors disabled:opacity-50"
              >
                {requesting ? 'Requesting…' : 'Ask to Join'}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  )
}
