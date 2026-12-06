import { useState, useMemo, useEffect } from 'react'
import type { Character, InventoryItem, CustomFeat, ExtraDamageEntry, CustomWeaponDef } from '../types/character'
import { ABILITY_NAMES, ABILITY_LABELS } from '../types/character'
import { ALL_SKILLS } from '../data/skills'
import { ARMORS, WEAPONS, SHIELD } from '../data/equipment'

const DAMAGE_DICE_OPTIONS = ['1d4', '1d6', '1d8', '1d10', '1d12', '2d6', '2d8', '2d10']
const DAMAGE_TYPE_OPTIONS = ['Slashing', 'Piercing', 'Bludgeoning', 'Fire', 'Cold', 'Lightning', 'Thunder', 'Poison', 'Acid', 'Necrotic', 'Radiant', 'Psychic', 'Force']
const WEAPON_CATEGORY_OPTIONS: { value: CustomWeaponDef['category']; label: string }[] = [
  { value: 'simple_melee', label: 'Simple Melee' },
  { value: 'simple_ranged', label: 'Simple Ranged' },
  { value: 'martial_melee', label: 'Martial Melee' },
  { value: 'martial_ranged', label: 'Martial Ranged' },
]
const WEAPON_TAG_OPTIONS = ['Finesse', 'Light', 'Heavy', 'Two-Handed', 'Versatile', 'Thrown', 'Loading', 'Reach', 'Ammunition']
const ABILITY_OPTIONS = ['str', 'dex', 'con', 'int', 'wis', 'cha']

const SAVING_THROW_ABBREVS: { key: string; label: string }[] = [
  { key: 'str', label: 'Strength' },
  { key: 'dex', label: 'Dexterity' },
  { key: 'con', label: 'Constitution' },
  { key: 'int', label: 'Intelligence' },
  { key: 'wis', label: 'Wisdom' },
  { key: 'cha', label: 'Charisma' },
]

type SpellInfo = {
  name: string; level: number; school: string
  description: string; castingTime: string; range: string; duration: string; concentration: boolean
}

type Tab = 'stats' | 'skills' | 'feats' | 'spells' | 'inventory' | 'maneuvers'

interface Props {
  character: Character
  spellMap: Record<string, SpellInfo>
  featDescriptions: Record<string, string>
  onClose: () => void
  onSaved: (updated: Character) => void
}

export default function DMEditPanel({ character, spellMap, featDescriptions, onClose, onSaved }: Props) {
  const [tab, setTab] = useState<Tab>('stats')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // ── Ability scores & combat ────────────────────────────────────────────────
  const [scores, setScores] = useState({
    str: character.str, dex: character.dex, con: character.con,
    int: character.int, wis: character.wis, cha: character.cha,
  })
  const [hp, setHp] = useState(character.hp)
  const [ac, setAc] = useState(character.ac)
  const [gold, setGold] = useState(character.gold)

  // ── Skills & saves ─────────────────────────────────────────────────────────
  const [skills, setSkills] = useState(new Set(character.skillProficiencies))
  const [saves, setSaves] = useState(new Set(character.savingThrowProficiencies))

  // ── Feats ──────────────────────────────────────────────────────────────────
  const [dmFeats, setDmFeats] = useState<string[]>([...(character.characterFeatures.dmFeats ?? [])])
  const [customFeats, setCustomFeats] = useState<CustomFeat[]>([...(character.characterFeatures.customFeats ?? [])])
  const [featSearch, setFeatSearch] = useState('')
  const [newCustomName, setNewCustomName] = useState('')
  const [newCustomDesc, setNewCustomDesc] = useState('')

  // ── Spells ─────────────────────────────────────────────────────────────────
  const [spellsKnown, setSpellsKnown] = useState<string[]>([...character.spellsKnown])
  const [freeSpells, setFreeSpells] = useState<string[]>([...(character.characterFeatures.freeSpells ?? [])])
  const [spellSearch, setSpellSearch] = useState('')

  // ── Maneuvers ──────────────────────────────────────────────────────────────
  const [maneuvers, setManeuvers] = useState<string[]>([...(character.characterFeatures.maneuvers ?? [])])
  const [superiorityDiceMax, setSuperiorityDiceMax] = useState(character.characterFeatures.superiorityDiceMax ?? 0)
  const [maneuverSearch, setManeuverSearch] = useState('')
  const [allManeuvers, setAllManeuvers] = useState<{ name: string; description: string }[]>([])

  // ── Inventory ──────────────────────────────────────────────────────────────
  const [inventory, setInventory] = useState<InventoryItem[]>([...character.inventory])
  const [invSearch, setInvSearch] = useState('')
  const [customItemName, setCustomItemName] = useState('')
  const [customItemType, setCustomItemType] = useState<InventoryItem['itemType']>('misc')
  const [customItemQty, setCustomItemQty] = useState(1)
  const [customItemDesc, setCustomItemDesc] = useState('')

  // ── Custom weapon builder ──────────────────────────────────────────────────
  const [cwName, setCwName] = useState('')
  const [cwDamageDice, setCwDamageDice] = useState('1d8')
  const [cwDamageType, setCwDamageType] = useState('Slashing')
  const [cwCategory, setCwCategory] = useState<CustomWeaponDef['category']>('martial_melee')
  const [cwTags, setCwTags] = useState<string[]>([])
  const [cwEnchant, setCwEnchant] = useState(0)
  const [cwExtras, setCwExtras] = useState<ExtraDamageEntry[]>([])

  // ── Derived lists ──────────────────────────────────────────────────────────
  const allSpells = useMemo(() => Object.entries(spellMap)
    .map(([id, s]) => ({ id, ...s }))
    .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name)),
    [spellMap]
  )

  const allFeatNames = useMemo(() => Object.keys(featDescriptions).sort(), [featDescriptions])

  useEffect(() => {
    fetch('/api/maneuvers').then(r => r.json()).then((ms: { id: string; name: string; description: string }[]) => {
      setAllManeuvers(ms ?? [])
    }).catch(() => {})
  }, [])

  // ── Save ───────────────────────────────────────────────────────────────────
  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/characters/${character.id}/dm-edit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          str: scores.str, dex: scores.dex, con: scores.con,
          int: scores.int, wis: scores.wis, cha: scores.cha,
          hp, ac, gold,
          skillProficiencies: [...skills],
          savingThrowProficiencies: [...saves],
          spellsKnown,
          freeSpells,
          dmFeats,
          customFeats,
          inventory,
          maneuvers,
          superiorityDiceMax,
        }),
      })
      if (!res.ok) {
        const text = await res.text()
        setError(text || 'Failed to save')
        return
      }
      const updated: Character = await res.json()
      onSaved(updated)
      onClose()
    } catch (e) {
      setError('Network error')
    } finally {
      setSaving(false)
    }
  }

  function genId() { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'stats', label: 'Stats' },
    { key: 'skills', label: 'Skills' },
    { key: 'feats', label: 'Feats' },
    { key: 'spells', label: 'Spells' },
    { key: 'inventory', label: 'Inventory' },
    { key: 'maneuvers', label: 'Maneuvers' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 overflow-y-auto py-6 px-4">
      <div className="w-full max-w-3xl bg-dark-surface border border-gold/40 rounded-xl shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
          <div>
            <h2 className="text-gold font-display text-lg">DM Edit Mode</h2>
            <p className="text-gray-500 font-body text-xs mt-0.5">
              {character.name}{character.lastName ? ` ${character.lastName}` : ''}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white font-body text-sm transition-colors">
            ✕ Cancel
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-dark-border">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-5 py-2.5 font-display text-sm transition-colors ${
                tab === t.key
                  ? 'text-gold border-b-2 border-gold -mb-px bg-dark-card/40'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">

          {/* ── STATS TAB ── */}
          {tab === 'stats' && (
            <>
              <Section title="Ability Scores">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {ABILITY_NAMES.map(ab => (
                    <div key={ab} className="flex flex-col items-center gap-1">
                      <label className="text-gray-500 font-display text-xs uppercase">{ABILITY_LABELS[ab].slice(0, 3)}</label>
                      <input
                        type="number" min={1} max={30}
                        value={scores[ab]}
                        onChange={e => setScores(p => ({ ...p, [ab]: Number(e.target.value) }))}
                        className="w-full text-center bg-dark-card border border-dark-border rounded px-2 py-2 text-white font-display text-lg focus:border-gold/60 focus:outline-none"
                      />
                      <span className="text-gray-600 font-body text-xs">
                        {modStr(scores[ab])}
                      </span>
                    </div>
                  ))}
                </div>
              </Section>

              <Section title="Combat">
                <div className="grid grid-cols-3 gap-4">
                  <LabeledInput label="HP" value={hp} min={1} max={999} onChange={setHp} />
                  <LabeledInput label="AC" value={ac} min={1} max={30} onChange={setAc} />
                  <LabeledInput label="Gold" value={gold} min={0} max={999999} onChange={setGold} />
                </div>
              </Section>
            </>
          )}

          {/* ── SKILLS TAB ── */}
          {tab === 'skills' && (
            <>
              <Section title="Saving Throw Proficiencies">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SAVING_THROW_ABBREVS.map(({ key, label }) => (
                    <ToggleRow
                      key={key}
                      label={label}
                      checked={saves.has(key)}
                      onChange={on => setSaves(p => { const n = new Set(p); on ? n.add(key) : n.delete(key); return n })}
                    />
                  ))}
                </div>
              </Section>

              <Section title="Skill Proficiencies">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ALL_SKILLS.map(skill => (
                    <ToggleRow
                      key={skill.name}
                      label={`${skill.name} (${skill.ability.toUpperCase().slice(0,3)})`}
                      checked={skills.has(skill.name)}
                      onChange={on => setSkills(p => { const n = new Set(p); on ? n.add(skill.name) : n.delete(skill.name); return n })}
                    />
                  ))}
                </div>
              </Section>
            </>
          )}

          {/* ── FEATS TAB ── */}
          {tab === 'feats' && (
            <>
              {/* Current DM feats */}
              {dmFeats.length > 0 && (
                <Section title="DM-Granted Feats">
                  <div className="space-y-2">
                    {dmFeats.map(name => (
                      <div key={name} className="flex items-start justify-between gap-3 bg-dark-card border border-dark-border rounded px-3 py-2">
                        <div>
                          <div className="text-sm font-display text-white">{name}</div>
                          {featDescriptions[name] && (
                            <div className="text-xs font-body text-gray-500 mt-0.5 line-clamp-2">{featDescriptions[name]}</div>
                          )}
                        </div>
                        <button
                          onClick={() => setDmFeats(p => p.filter(f => f !== name))}
                          className="text-red-500 hover:text-red-400 text-xs font-body shrink-0 mt-0.5"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* Current custom feats */}
              {customFeats.length > 0 && (
                <Section title="Custom Feats">
                  <div className="space-y-2">
                    {customFeats.map((cf, i) => (
                      <div key={i} className="flex items-start justify-between gap-3 bg-dark-card border border-gold/20 rounded px-3 py-2">
                        <div>
                          <div className="text-sm font-display text-gold">{cf.name}</div>
                          <div className="text-xs font-body text-gray-400 mt-0.5">{cf.description}</div>
                        </div>
                        <button
                          onClick={() => setCustomFeats(p => p.filter((_, j) => j !== i))}
                          className="text-red-500 hover:text-red-400 text-xs font-body shrink-0 mt-0.5"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {/* Add from list */}
              <Section title="Add Feat from List">
                <input
                  type="text" placeholder="Search feats…"
                  value={featSearch}
                  onChange={e => setFeatSearch(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm mb-3 focus:border-gold/60 focus:outline-none"
                />
                <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                  {allFeatNames
                    .filter(n => !dmFeats.includes(n) && n.toLowerCase().includes(featSearch.toLowerCase()))
                    .map(name => (
                      <button
                        key={name}
                        onClick={() => { setDmFeats(p => [...p, name]); setFeatSearch('') }}
                        className="w-full text-left px-3 py-2 rounded bg-dark-card border border-dark-border hover:border-gold/40 transition-colors"
                      >
                        <div className="text-sm font-display text-white">{name}</div>
                        {featDescriptions[name] && (
                          <div className="text-xs font-body text-gray-500 mt-0.5 line-clamp-1">{featDescriptions[name]}</div>
                        )}
                      </button>
                    ))
                  }
                </div>
              </Section>

              {/* Create custom feat */}
              <Section title="Create Custom Feat">
                <div className="space-y-3">
                  <input
                    type="text" placeholder="Feat name…"
                    value={newCustomName}
                    onChange={e => setNewCustomName(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                  />
                  <textarea
                    placeholder="Feat description…"
                    value={newCustomDesc}
                    onChange={e => setNewCustomDesc(e.target.value)}
                    rows={3}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none resize-none"
                  />
                  <button
                    disabled={!newCustomName.trim()}
                    onClick={() => {
                      setCustomFeats(p => [...p, { name: newCustomName.trim(), description: newCustomDesc.trim() }])
                      setNewCustomName('')
                      setNewCustomDesc('')
                    }}
                    className="px-4 py-2 bg-gold/20 border border-gold/40 text-gold font-display text-sm rounded hover:bg-gold/30 transition-colors disabled:opacity-40"
                  >
                    + Add Custom Feat
                  </button>
                </div>
              </Section>
            </>
          )}

          {/* ── SPELLS TAB ── */}
          {tab === 'spells' && (
            <>
              {spellsKnown.length > 0 && (
                <Section title="Known Spells">
                  <div className="space-y-1">
                    {spellsKnown.map(id => {
                      const sp = spellMap[id]
                      if (!sp) return null
                      const isFree = freeSpells.includes(id)
                      return (
                        <div key={id} className="flex items-center justify-between gap-3 bg-dark-card border border-dark-border rounded px-3 py-2">
                          <div className="flex-1 min-w-0">
                            <span className="text-sm font-display text-white">{sp.name}</span>
                            <span className="text-xs font-body text-gold/50 ml-2">
                              {sp.level === 0 ? 'Cantrip' : `Lv ${sp.level}`} · {sp.school}
                            </span>
                            {isFree && <span className="text-xs font-body text-green-400/80 ml-2">Free/LR</span>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isFree}
                                onChange={on => setFreeSpells(p =>
                                  on.target.checked ? [...p, id] : p.filter(s => s !== id)
                                )}
                                className="accent-gold"
                              />
                              <span className="text-xs font-body text-gray-500">Free/LR</span>
                            </label>
                            <button
                              onClick={() => {
                                setSpellsKnown(p => p.filter(s => s !== id))
                                setFreeSpells(p => p.filter(s => s !== id))
                              }}
                              className="text-red-500 hover:text-red-400 text-xs font-body"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </Section>
              )}

              <Section title="Add Spell">
                <input
                  type="text" placeholder="Search spells…"
                  value={spellSearch}
                  onChange={e => setSpellSearch(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm mb-3 focus:border-gold/60 focus:outline-none"
                />
                <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                  {allSpells
                    .filter(s =>
                      !spellsKnown.includes(s.id) &&
                      s.name.toLowerCase().includes(spellSearch.toLowerCase())
                    )
                    .map(s => (
                      <button
                        key={s.id}
                        onClick={() => { setSpellsKnown(p => [...p, s.id]); setSpellSearch('') }}
                        className="w-full text-left px-3 py-2 rounded bg-dark-card border border-dark-border hover:border-gold/40 transition-colors"
                      >
                        <span className="text-sm font-display text-white">{s.name}</span>
                        <span className="text-xs font-body text-gold/50 ml-2">
                          {s.level === 0 ? 'Cantrip' : `Lv ${s.level}`} · {s.school}
                        </span>
                      </button>
                    ))
                  }
                </div>
              </Section>
            </>
          )}

          {/* ── INVENTORY TAB ── */}
          {tab === 'inventory' && (
            <>
              <Section title="Current Inventory">
                {inventory.length === 0 ? (
                  <p className="text-gray-600 font-body text-sm">No items.</p>
                ) : (
                  <div className="space-y-1">
                    {inventory.map(item => (
                      <div key={item.id} className="flex items-center justify-between gap-3 bg-dark-card border border-dark-border rounded px-3 py-2">
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-display text-white">{item.name}</span>
                          <span className="text-xs font-body text-gray-500 ml-2">×{item.quantity}</span>
                          <span className="text-xs font-body text-gold/40 ml-2">{item.itemType}</span>
                          {item.description && (
                            <div className="text-xs font-body text-gray-600 mt-0.5 truncate">{item.description}</div>
                          )}
                        </div>
                        <button
                          onClick={() => setInventory(p => p.filter(i => i.id !== item.id))}
                          className="text-red-500 hover:text-red-400 text-xs font-body shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Section>

              {/* Add weapon */}
              <Section title="Add Weapon">
                <input
                  type="text" placeholder="Search weapons…"
                  value={invSearch}
                  onChange={e => setInvSearch(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm mb-3 focus:border-gold/60 focus:outline-none"
                />
                <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                  {WEAPONS
                    .filter(w => w.name.toLowerCase().includes(invSearch.toLowerCase()))
                    .map(w => (
                      <button
                        key={w.id}
                        onClick={() => {
                          setInventory(p => [...p, {
                            id: genId(), name: w.name, itemType: 'weapon',
                            refId: w.id, slotKey: w.category.includes('ranged') ? 'ranged' : 'melee', quantity: 1,
                          }])
                          setInvSearch('')
                        }}
                        className="w-full text-left px-3 py-2 rounded bg-dark-card border border-dark-border hover:border-gold/40 transition-colors"
                      >
                        <span className="text-sm font-display text-white">{w.name}</span>
                        <span className="text-xs font-body text-gold/50 ml-2">{w.damage} · {w.category.replace('_', ' ')}</span>
                      </button>
                    ))
                  }
                </div>
              </Section>

              {/* Add armor / shield */}
              <Section title="Add Armor / Shield">
                <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                  {ARMORS.map(a => (
                    <button
                      key={a.id}
                      onClick={() => setInventory(p => [...p, {
                        id: genId(), name: a.name, itemType: 'armor' as const,
                        refId: a.id, slotKey: 'chest' as const, quantity: 1,
                      }])}
                      className="w-full text-left px-3 py-2 rounded bg-dark-card border border-dark-border hover:border-gold/40 transition-colors"
                    >
                      <span className="text-sm font-display text-white">{a.name}</span>
                      <span className="text-xs font-body text-gold/50 ml-2">{a.category}</span>
                    </button>
                  ))}
                  <button
                    onClick={() => setInventory(p => [...p, {
                      id: genId(), name: SHIELD.name, itemType: 'shield' as const,
                      refId: SHIELD.id, slotKey: 'offhand' as const, quantity: 1,
                    }])}
                    className="w-full text-left px-3 py-2 rounded bg-dark-card border border-dark-border hover:border-gold/40 transition-colors"
                  >
                    <span className="text-sm font-display text-white">{SHIELD.name}</span>
                    <span className="text-xs font-body text-gold/50 ml-2">+2 AC</span>
                  </button>
                </div>
              </Section>

              {/* Add custom item */}
              <Section title="Add Custom Item">
                <div className="space-y-3">
                  <input
                    type="text" placeholder="Item name…"
                    value={customItemName}
                    onChange={e => setCustomItemName(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                  />
                  <div className="flex gap-3">
                    <select
                      value={customItemType}
                      onChange={e => setCustomItemType(e.target.value as InventoryItem['itemType'])}
                      className="flex-1 bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                    >
                      <option value="weapon">Weapon</option>
                      <option value="armor">Armor</option>
                      <option value="shield">Shield</option>
                      <option value="consumable">Consumable</option>
                      <option value="misc">Misc</option>
                    </select>
                    <input
                      type="number" min={1} max={99} placeholder="Qty"
                      value={customItemQty}
                      onChange={e => setCustomItemQty(Number(e.target.value))}
                      className="w-20 bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                    />
                  </div>
                  <input
                    type="text" placeholder="Description (optional)"
                    value={customItemDesc}
                    onChange={e => setCustomItemDesc(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                  />
                  <button
                    disabled={!customItemName.trim()}
                    onClick={() => {
                      setInventory(p => [...p, {
                        id: genId(), name: customItemName.trim(), itemType: customItemType,
                        quantity: customItemQty, description: customItemDesc.trim() || undefined,
                      }])
                      setCustomItemName(''); setCustomItemDesc(''); setCustomItemQty(1)
                    }}
                    className="px-4 py-2 bg-gold/20 border border-gold/40 text-gold font-display text-sm rounded hover:bg-gold/30 transition-colors disabled:opacity-40"
                  >
                    + Add Item
                  </button>
                </div>
              </Section>

              {/* Create custom weapon */}
              <Section title="Create Custom Weapon">
                <div className="space-y-3">
                  <input
                    type="text" placeholder="Weapon name…"
                    value={cwName}
                    onChange={e => setCwName(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Damage Dice</label>
                      <select value={cwDamageDice} onChange={e => setCwDamageDice(e.target.value)}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none">
                        {DAMAGE_DICE_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Damage Type</label>
                      <select value={cwDamageType} onChange={e => setCwDamageType(e.target.value)}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none">
                        {DAMAGE_TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Category</label>
                      <select value={cwCategory} onChange={e => setCwCategory(e.target.value as CustomWeaponDef['category'])}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none">
                        {WEAPON_CATEGORY_OPTIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Enchantment Bonus</label>
                      <select value={cwEnchant} onChange={e => setCwEnchant(Number(e.target.value))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none">
                        {[0,1,2,3,4,5].map(n => <option key={n} value={n}>{n === 0 ? 'None' : `+${n}`}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-500 font-body text-xs mb-2 block">Tags</label>
                    <div className="flex flex-wrap gap-2">
                      {WEAPON_TAG_OPTIONS.map(tag => (
                        <label key={tag} className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={cwTags.includes(tag)}
                            onChange={e => setCwTags(p => e.target.checked ? [...p, tag] : p.filter(t => t !== tag))}
                            className="accent-gold"
                          />
                          <span className="text-gray-300 font-body text-xs">{tag}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Extra damage entries */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-gray-500 font-body text-xs">Extra Damage</label>
                      <button
                        onClick={() => setCwExtras(p => [...p, { type: 'Fire' }])}
                        className="text-xs font-body text-gold hover:text-gold-light transition-colors"
                      >+ Add</button>
                    </div>
                    {cwExtras.length === 0 && (
                      <p className="text-gray-600 font-body text-xs italic">No extra damage.</p>
                    )}
                    {cwExtras.map((entry, i) => (
                      <div key={i} className="bg-dark-bg border border-dark-border rounded p-2 mb-2 space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-gray-600 font-body text-[10px] block mb-0.5">Dice (optional)</label>
                            <select
                              value={entry.dice ?? ''}
                              onChange={e => setCwExtras(p => p.map((x, j) => j === i ? { ...x, dice: e.target.value || undefined } : x))}
                              className="w-full bg-dark-card border border-dark-border rounded px-2 py-1 text-white font-body text-xs focus:border-gold/60 focus:outline-none"
                            >
                              <option value="">—</option>
                              {DAMAGE_DICE_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-gray-600 font-body text-[10px] block mb-0.5">Flat (optional)</label>
                            <input
                              type="number"
                              value={entry.flat ?? ''}
                              onChange={e => setCwExtras(p => p.map((x, j) => j === i ? { ...x, flat: e.target.value ? Number(e.target.value) : undefined } : x))}
                              className="w-full bg-dark-card border border-dark-border rounded px-2 py-1 text-white font-body text-xs focus:border-gold/60 focus:outline-none"
                              placeholder="0"
                            />
                          </div>
                          <div>
                            <label className="text-gray-600 font-body text-[10px] block mb-0.5">Type</label>
                            <select
                              value={entry.type}
                              onChange={e => setCwExtras(p => p.map((x, j) => j === i ? { ...x, type: e.target.value } : x))}
                              className="w-full bg-dark-card border border-dark-border rounded px-2 py-1 text-white font-body text-xs focus:border-gold/60 focus:outline-none"
                            >
                              {DAMAGE_TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex-1">
                            <label className="text-gray-600 font-body text-[10px] block mb-0.5">Scales with ability (optional)</label>
                            <select
                              value={entry.scaling ?? ''}
                              onChange={e => setCwExtras(p => p.map((x, j) => j === i ? { ...x, scaling: e.target.value || undefined } : x))}
                              className="w-full bg-dark-card border border-dark-border rounded px-2 py-1 text-white font-body text-xs focus:border-gold/60 focus:outline-none"
                            >
                              <option value="">None</option>
                              {ABILITY_OPTIONS.map(ab => <option key={ab} value={ab}>{ab.toUpperCase()}</option>)}
                            </select>
                          </div>
                          <button
                            onClick={() => setCwExtras(p => p.filter((_, j) => j !== i))}
                            className="text-red-500 hover:text-red-400 font-body text-xs mt-3"
                          >Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    disabled={!cwName.trim()}
                    onClick={() => {
                      const id = genId()
                      const def: CustomWeaponDef = {
                        damageDice: cwDamageDice,
                        damageType: cwDamageType,
                        category: cwCategory,
                        tags: cwTags,
                        enchantBonus: cwEnchant,
                        extraDamage: cwExtras,
                      }
                      const slotKey = cwCategory.includes('ranged') ? 'ranged' as const : 'melee' as const
                      setInventory(p => [...p, {
                        id, name: cwName.trim(), itemType: 'weapon' as const,
                        refId: id, slotKey, quantity: 1,
                        customWeapon: def,
                      }])
                      setCwName(''); setCwDamageDice('1d8'); setCwDamageType('Slashing')
                      setCwCategory('martial_melee'); setCwTags([]); setCwEnchant(0); setCwExtras([])
                    }}
                    className="w-full px-4 py-2 bg-gold/20 border border-gold/40 text-gold font-display text-sm rounded hover:bg-gold/30 transition-colors disabled:opacity-40"
                  >
                    + Create Weapon &amp; Add to Inventory
                  </button>
                </div>
              </Section>
            </>
          )}

          {tab === 'maneuvers' && (
            <>
              {/* Superiority Dice Max */}
              <Section title="Superiority Dice Max">
                <div className="flex items-center gap-3">
                  <label className="text-gray-400 font-body text-sm">Max dice:</label>
                  <input
                    type="number" min={0} max={12}
                    value={superiorityDiceMax}
                    onChange={e => setSuperiorityDiceMax(Number(e.target.value))}
                    className="w-20 bg-dark-card border border-dark-border rounded px-3 py-1.5 text-white font-display text-sm text-center focus:border-gold/60 focus:outline-none"
                  />
                  <span className="text-gray-600 font-body text-xs">(set to 0 if not Battle Master)</span>
                </div>
              </Section>

              {/* Known Maneuvers */}
              <Section title="Granted Maneuvers">
                {maneuvers.length === 0 && (
                  <p className="text-gray-600 font-body text-sm italic">No maneuvers granted.</p>
                )}
                <div className="space-y-1">
                  {maneuvers.map(m => (
                    <div key={m} className="flex items-center justify-between gap-2 px-3 py-2 bg-dark-card border border-dark-border rounded">
                      <span className="font-display text-sm text-white">{m}</span>
                      <button
                        onClick={() => setManeuvers(p => p.filter(x => x !== m))}
                        className="text-gray-600 hover:text-red-400 font-body text-xs transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </Section>

              {/* Add Maneuver */}
              <Section title="Add Maneuver">
                <input
                  type="text" placeholder="Search maneuvers…"
                  value={maneuverSearch}
                  onChange={e => setManeuverSearch(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm mb-3 focus:border-gold/60 focus:outline-none"
                />
                <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                  {allManeuvers
                    .filter(m => !maneuvers.includes(m.name) && m.name.toLowerCase().includes(maneuverSearch.toLowerCase()))
                    .map(m => (
                      <button
                        key={m.name}
                        onClick={() => { setManeuvers(p => [...p, m.name]); setManeuverSearch('') }}
                        className="w-full text-left px-3 py-2 rounded bg-dark-card border border-dark-border hover:border-gold/40 transition-colors"
                      >
                        <div className="font-display text-sm text-white">{m.name}</div>
                        <div className="text-xs font-body text-gray-500 mt-0.5 line-clamp-2">{m.description}</div>
                      </button>
                    ))
                  }
                </div>
              </Section>
            </>
          )}

        </div>

        {/* Footer */}
        <div className="border-t border-dark-border px-6 py-4 flex items-center justify-between gap-4">
          {error && <p className="text-red-400 font-body text-sm">{error}</p>}
          {!error && <div />}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 font-body text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-gold text-dark-bg font-display text-sm rounded hover:bg-gold-light transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function modStr(score: number) {
  const m = Math.floor((score - 10) / 2)
  return m >= 0 ? `+${m}` : `${m}`
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">{title}</h3>
      {children}
    </div>
  )
}

function LabeledInput({ label, value, min, max, onChange }: {
  label: string; value: number; min: number; max: number; onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-gray-500 font-display text-xs uppercase">{label}</label>
      <input
        type="number" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full text-center bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-display text-lg focus:border-gold/60 focus:outline-none"
      />
    </div>
  )
}

function ToggleRow({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (on: boolean) => void
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <input
        type="checkbox" checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="accent-gold w-4 h-4"
      />
      <span className={`font-body text-sm ${checked ? 'text-white' : 'text-gray-500'}`}>{label}</span>
    </label>
  )
}
