import { useEffect, useState } from 'react'

interface FeatData {
  id: string
  name: string
  category: string
  prerequisite: string
  description: string
  source: string
}

interface Props {
  selected: string
  onSelect: (name: string) => void
}

export default function StepOriginFeat({ selected, onSelect }: Props) {
  const [feats, setFeats] = useState<FeatData[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/feats')
      .then(r => r.json())
      .then((data: FeatData[]) => {
        setFeats((data ?? []).filter(f => f.category === 'Origin'))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = search
    ? feats.filter(f => f.name.toLowerCase().includes(search.toLowerCase()) || f.description.toLowerCase().includes(search.toLowerCase()))
    : feats

  const selectedFeat = feats.find(f => f.name === selected)

  if (loading) {
    return <p className="text-gray-500 font-body text-center py-20">Loading feats…</p>
  }

  return (
    <div>
      <h2 className="text-3xl font-display text-gold mb-2 text-center">Choose Your Origin Feat</h2>
      <p className="text-gray-400 font-body text-lg mb-6 text-center">
        Origin Feats represent your character's innate gifts or early training.
      </p>

      <div className="flex gap-4">
        {/* Left: feat list */}
        <div className="flex flex-col gap-1 flex-shrink-0 w-52">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search feats…"
            className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm
                       placeholder-gray-600 focus:outline-none focus:border-gold transition-colors mb-1"
          />
          <div className="overflow-y-auto max-h-96 flex flex-col gap-1">
            {filtered.map(f => (
              <button
                key={f.name}
                onClick={() => onSelect(f.name)}
                className={`px-3 py-2.5 rounded border text-sm font-display text-left transition-all
                  ${selected === f.name
                    ? 'border-gold bg-gold/10 text-gold'
                    : 'border-dark-border bg-dark-card text-gray-300 hover:border-gold/50 hover:text-white'
                  }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Right: feat description */}
        <div className="flex-1 bg-dark-card border border-dark-border rounded p-5 min-h-64">
          {selectedFeat ? (
            <>
              <h3 className="text-xl font-display text-gold mb-1">{selectedFeat.name}</h3>
              {selectedFeat.prerequisite && (
                <p className="text-gray-500 font-body text-xs mb-2 italic">Prerequisite: {selectedFeat.prerequisite}</p>
              )}
              <div className="border-t border-dark-border my-3" />
              <p className="text-gray-300 font-body text-sm leading-relaxed whitespace-pre-line">
                {selectedFeat.description}
              </p>
              <p className="text-gray-600 font-body text-xs mt-4">{selectedFeat.source}</p>
            </>
          ) : (
            <p className="text-gray-600 font-body italic">Select a feat to read its description.</p>
          )}
        </div>
      </div>
    </div>
  )
}
