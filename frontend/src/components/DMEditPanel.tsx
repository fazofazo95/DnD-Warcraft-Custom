import { useState, useMemo, useEffect } from 'react'
import type { Character, InventoryItem, CustomFeat, CustomSpell, ExtraDamageEntry, CustomWeaponDef, CustomArmorDef, CustomSlotItemDef, PrimalCompanion } from '../types/character'
import { ABILITY_NAMES, ABILITY_LABELS, modNum } from '../types/character'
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

type Tab = 'stats' | 'skills' | 'feats' | 'spells' | 'inventory' | 'maneuvers' | 'companion'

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
  const [customSpells, setCustomSpells] = useState<CustomSpell[]>([...(character.characterFeatures.customSpells ?? [])])
  const BLANK_CUSTOM_SPELL: Omit<CustomSpell, 'id'> = { name: '', level: 0, school: '', castingTime: '1 action', range: '30 ft.', duration: 'Instantaneous', concentration: false, description: '' }
  const [newSpell, setNewSpell] = useState<Omit<CustomSpell, 'id'>>({ ...BLANK_CUSTOM_SPELL })

  // ── Maneuvers ──────────────────────────────────────────────────────────────
  const [maneuvers, setManeuvers] = useState<string[]>([...(character.characterFeatures.maneuvers ?? [])])
  const [superiorityDiceMax, setSuperiorityDiceMax] = useState(character.characterFeatures.superiorityDiceMax ?? 0)
  const [maneuverSearch, setManeuverSearch] = useState('')
  const [allManeuvers, setAllManeuvers] = useState<{ name: string; description: string }[]>([])

  // ── Primal Companion ───────────────────────────────────────────────────────
  const [companion, setCompanion] = useState<PrimalCompanion | null>(character.characterFeatures.primalCompanion ?? null)
  const [companionBeastType, setCompanionBeastType] = useState<'land' | 'sea' | 'sky'>(character.characterFeatures.primalCompanion?.beastType ?? 'land')
  const [companionName, setCompanionName] = useState(character.characterFeatures.primalCompanion?.name ?? '')
  const [companionAnimalType, setCompanionAnimalType] = useState(character.characterFeatures.primalCompanion?.animalType ?? '')

  // ── Inventory ──────────────────────────────────────────────────────────────
  const [inventory, setInventory] = useState<InventoryItem[]>([...character.inventory])
  const [invSearch, setInvSearch] = useState('')
  const [customItemName, setCustomItemName] = useState('')
  const [customItemType, setCustomItemType] = useState<InventoryItem['itemType']>('misc')
  const [customItemQty, setCustomItemQty] = useState(1)
  const [customItemDesc, setCustomItemDesc] = useState('')

  // ── Custom weapon builder ──────────────────────────────────────────────────
  const [cwName, setCwName] = useState('')
  const [cwDescription, setCwDescription] = useState('')
  const [cwDamageDice, setCwDamageDice] = useState('1d8')
  const [cwDamageType, setCwDamageType] = useState('Slashing')
  const [cwCategory, setCwCategory] = useState<CustomWeaponDef['category']>('martial_melee')
  const [cwTags, setCwTags] = useState<string[]>([])
  const [cwEnchant, setCwEnchant] = useState(0)
  const [cwExtras, setCwExtras] = useState<ExtraDamageEntry[]>([])

  // ── Custom armor builder ───────────────────────────────────────────────────
  const [caName, setCaName] = useState('')
  const [caDescription, setCaDescription] = useState('')
  const [caBaseAC, setCaBaseAC] = useState(14)
  const [caCategory, setCaCategory] = useState<CustomArmorDef['category']>('medium')
  const [caExtraAC, setCaExtraAC] = useState(0)
  const [caSaveBonuses, setCaSaveBonuses] = useState<Record<string, number>>({})
  const [caSkillBonuses, setCaSkillBonuses] = useState<Record<string, number>>({})
  const [caStatBonuses, setCaStatBonuses] = useState<Record<string, number>>({})

  // ── Custom slot item builder ───────────────────────────────────────────────
  const [csiName, setCsiName] = useState('')
  const [csiDescription, setCsiDescription] = useState('')
  const [csiSlotKey, setCsiSlotKey] = useState<'head' | 'gauntlets' | 'boots' | 'neck' | 'ring1' | 'ring2'>('head')
  const [csiArmorType, setCsiArmorType] = useState<'light' | 'medium' | 'heavy' | ''>('')
  const [csiAcBonus, setCsiAcBonus] = useState(0)
  const [csiAtkBonus, setCsiAtkBonus] = useState(0)
  const [csiDmgBonus, setCsiDmgBonus] = useState(0)
  const [csiSpellAtkBonus, setCsiSpellAtkBonus] = useState(0)
  const [csiSpellDcBonus, setCsiSpellDcBonus] = useState(0)
  const [csiSaveBonuses, setCsiSaveBonuses] = useState<Record<string, number>>({})
  const [csiSkillBonuses, setCsiSkillBonuses] = useState<Record<string, number>>({})
  const [csiStatBonuses, setCsiStatBonuses] = useState<Record<string, number>>({})
  const [csiSetStats, setCsiSetStats] = useState<Record<string, number>>({})
  const [csiSpellSlots, setCsiSpellSlots] = useState<Record<string, number>>({})

  // ── Item library ──────────────────────────────────────────────────────────
  const [libraryItems, setLibraryItems] = useState<InventoryItem[]>([])
  const [librarySearch, setLibrarySearch] = useState('')
  const [librarySlotFilter, setLibrarySlotFilter] = useState<string>('all')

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

  useEffect(() => {
    fetch('/api/item-library', { credentials: 'include' })
      .then(r => r.json())
      .then((entries: { id: string; name: string; slotKey: string; itemData: InventoryItem }[]) => {
        setLibraryItems(entries?.map(e => e.itemData) ?? [])
      })
      .catch(() => {})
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
          customSpells,
          updatePrimalCompanion: true,
          primalCompanion: companion,
        }),
      })
      if (!res.ok) {
        const text = await res.text()
        setError(text || 'Failed to save')
        return
      }
      const updated: Character = await res.json()

      // Archive: log any meaningful changes to the campaign archive
      if (character.campaignId) {
        logDMEditToArchive(character, updated, spellMap)
      }

      onSaved(updated)
      onClose()
    } catch (e) {
      setError('Network error')
    } finally {
      setSaving(false)
    }
  }

  function logDMEditToArchive(before: Character, after: Character, spells: Record<string, { name: string; level: number }>) {
    type Change = { kind: string; name: string; detail?: string }
    const changes: Change[] = []

    // Spells
    const beforeSpells = new Set(before.spellsKnown ?? [])
    const afterSpells = new Set(after.spellsKnown ?? [])
    for (const id of afterSpells) {
      if (!beforeSpells.has(id)) changes.push({ kind: 'spell_added', name: spells[id]?.name ?? id, detail: spells[id]?.level != null ? `Level ${spells[id].level}` : undefined })
    }
    for (const id of beforeSpells) {
      if (!afterSpells.has(id)) changes.push({ kind: 'spell_removed', name: spells[id]?.name ?? id })
    }

    // DM feats
    const beforeFeats = new Set(before.characterFeatures?.dmFeats ?? [])
    const afterFeats = new Set(after.characterFeatures?.dmFeats ?? [])
    for (const f of afterFeats) { if (!beforeFeats.has(f)) changes.push({ kind: 'feat_added', name: f }) }
    for (const f of beforeFeats) { if (!afterFeats.has(f)) changes.push({ kind: 'feat_removed', name: f }) }

    // Custom feats (keyed by name since CustomFeat has no id)
    const beforeCFNames = new Set((before.characterFeatures?.customFeats ?? []).map(f => f.name))
    const afterCFNames = new Set((after.characterFeatures?.customFeats ?? []).map(f => f.name))
    for (const f of after.characterFeatures?.customFeats ?? []) {
      if (!beforeCFNames.has(f.name)) changes.push({ kind: 'feat_added', name: f.name, detail: 'custom' })
    }
    for (const f of before.characterFeatures?.customFeats ?? []) {
      if (!afterCFNames.has(f.name)) changes.push({ kind: 'feat_removed', name: f.name })
    }

    // Inventory
    const beforeInvIds = new Set((before.inventory ?? []).map((i: { id: string }) => i.id))
    const afterInvIds = new Set((after.inventory ?? []).map((i: { id: string }) => i.id))
    for (const item of (after.inventory ?? []) as { id: string; name: string; itemType?: string }[]) {
      if (!beforeInvIds.has(item.id)) changes.push({ kind: 'item_added', name: item.name, detail: item.itemType })
    }
    for (const item of (before.inventory ?? []) as { id: string; name: string }[]) {
      if (!afterInvIds.has(item.id)) changes.push({ kind: 'item_removed', name: item.name })
    }

    // Maneuvers
    const beforeMan = new Set(before.characterFeatures?.maneuvers ?? [])
    const afterMan = new Set(after.characterFeatures?.maneuvers ?? [])
    for (const m of afterMan) { if (!beforeMan.has(m)) changes.push({ kind: 'maneuver_added', name: m as string }) }
    for (const m of beforeMan) { if (!afterMan.has(m)) changes.push({ kind: 'maneuver_removed', name: m as string }) }

    // Custom spells
    const beforeCSIds = new Set((before.characterFeatures?.customSpells ?? []).map(cs => cs.id))
    const afterCSIds = new Set((after.characterFeatures?.customSpells ?? []).map(cs => cs.id))
    for (const cs of (after.characterFeatures?.customSpells ?? [])) {
      if (!beforeCSIds.has(cs.id)) changes.push({ kind: 'spell_added', name: cs.name, detail: cs.level === 0 ? 'Cantrip (Custom)' : `Level ${cs.level} (Custom)` })
    }
    for (const cs of (before.characterFeatures?.customSpells ?? [])) {
      if (!afterCSIds.has(cs.id)) changes.push({ kind: 'spell_removed', name: cs.name })
    }

    if (changes.length === 0) return

    const charName = `${before.name}${before.lastName ? ' ' + before.lastName : ''}`
    const summary = changes.map(c => {
      const verb = c.kind.endsWith('_added') ? '+' : '−'
      return `${verb} ${c.name}${c.detail ? ` (${c.detail})` : ''}`
    }).join(', ')

    fetch(`/api/campaigns/${before.campaignId}/archive`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'dm_edit',
        title: `DM Grant — ${charName}`,
        summary,
        data: { characterName: charName, changes },
      }),
    }).catch(() => {})
  }

  function genId() { return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }

  async function saveToLibrary(item: InventoryItem) {
    try {
      await fetch('/api/item-library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: item.id, name: item.name, slotKey: item.slotKey ?? '', itemData: item }),
      })
      setLibraryItems(prev => {
        const without = prev.filter(i => i.id !== item.id)
        return [...without, item]
      })
    } catch {}
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'stats', label: 'Stats' },
    { key: 'skills', label: 'Skills' },
    { key: 'feats', label: 'Feats' },
    { key: 'spells', label: 'Spells' },
    { key: 'inventory', label: 'Inventory' },
    { key: 'maneuvers', label: 'Maneuvers' },
    { key: 'companion', label: companion ? '🐾 Companion' : 'Companion' },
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

              {/* Custom Spells */}
              {customSpells.length > 0 && (
                <Section title="Custom Spells (Granted)">
                  <div className="space-y-1">
                    {customSpells.map(cs => (
                      <div key={cs.id} className="flex items-center justify-between gap-3 bg-dark-card border border-purple-900/40 rounded px-3 py-2">
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-display text-white">{cs.name}</span>
                          <span className="text-xs font-body text-purple-400/70 ml-2">
                            {cs.level === 0 ? 'Cantrip' : `Lv ${cs.level}`}{cs.school ? ` · ${cs.school}` : ''}
                          </span>
                          <span className="text-xs font-body text-purple-500/60 ml-2">Custom</span>
                        </div>
                        <button
                          onClick={() => setCustomSpells(p => p.filter(x => x.id !== cs.id))}
                          className="text-red-500 hover:text-red-400 text-xs font-body shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              <Section title="Create Custom Spell">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <label className="block text-xs font-body text-gray-500 mb-1">Spell Name *</label>
                      <input
                        type="text" placeholder="e.g. Arcane Surge"
                        value={newSpell.name}
                        onChange={e => setNewSpell(p => ({ ...p, name: e.target.value }))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-body text-gray-500 mb-1">Level</label>
                      <select
                        value={newSpell.level}
                        onChange={e => setNewSpell(p => ({ ...p, level: Number(e.target.value) }))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      >
                        <option value={0}>Cantrip</option>
                        {[1,2,3,4,5,6,7,8,9].map(l => <option key={l} value={l}>Level {l}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-body text-gray-500 mb-1">School</label>
                      <input
                        type="text" placeholder="e.g. Evocation"
                        value={newSpell.school}
                        onChange={e => setNewSpell(p => ({ ...p, school: e.target.value }))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-body text-gray-500 mb-1">Casting Time</label>
                      <input
                        type="text" placeholder="1 action"
                        value={newSpell.castingTime}
                        onChange={e => setNewSpell(p => ({ ...p, castingTime: e.target.value }))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-body text-gray-500 mb-1">Range</label>
                      <input
                        type="text" placeholder="30 ft."
                        value={newSpell.range}
                        onChange={e => setNewSpell(p => ({ ...p, range: e.target.value }))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-body text-gray-500 mb-1">Duration</label>
                      <input
                        type="text" placeholder="Instantaneous"
                        value={newSpell.duration}
                        onChange={e => setNewSpell(p => ({ ...p, duration: e.target.value }))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="checkbox"
                        id="custom-spell-conc"
                        checked={newSpell.concentration}
                        onChange={e => setNewSpell(p => ({ ...p, concentration: e.target.checked }))}
                        className="accent-gold"
                      />
                      <label htmlFor="custom-spell-conc" className="text-xs font-body text-gray-400 cursor-pointer">Concentration</label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-body text-gray-500 mb-1">Description</label>
                    <textarea
                      rows={4}
                      placeholder="Describe what the spell does…"
                      value={newSpell.description}
                      onChange={e => setNewSpell(p => ({ ...p, description: e.target.value }))}
                      className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none resize-none"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (!newSpell.name.trim()) return
                      const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
                      setCustomSpells(p => [...p, { id, ...newSpell }])
                      setNewSpell({ ...BLANK_CUSTOM_SPELL })
                    }}
                    className="w-full px-3 py-2 rounded bg-purple-900/40 border border-purple-700/50 text-purple-300 font-body text-sm hover:bg-purple-800/40 transition-colors disabled:opacity-40"
                    disabled={!newSpell.name.trim()}
                  >
                    + Add Custom Spell
                  </button>
                </div>
              </Section>
            </>
          )}

          {/* ── INVENTORY TAB ── */}
          {tab === 'inventory' && (
            <>
              {/* Give Item from Library */}
              <Section title="Give Item from Library">
                <div className="flex gap-2 mb-3">
                  <input
                    type="text" placeholder="Search items…"
                    value={librarySearch}
                    onChange={e => setLibrarySearch(e.target.value)}
                    className="flex-1 bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                  />
                  <select
                    value={librarySlotFilter}
                    onChange={e => setLibrarySlotFilter(e.target.value)}
                    className="bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                  >
                    <option value="all">All slots</option>
                    <option value="melee">Melee</option>
                    <option value="ranged">Ranged</option>
                    <option value="offhand">Offhand</option>
                    <option value="chest">Chest</option>
                    <option value="head">Head</option>
                    <option value="gauntlets">Gauntlets</option>
                    <option value="boots">Boots</option>
                    <option value="neck">Neck</option>
                    <option value="ring1">Ring 1</option>
                    <option value="ring2">Ring 2</option>
                  </select>
                </div>
                {libraryItems.length === 0 ? (
                  <p className="text-gray-600 font-body text-sm italic">No items in library yet. Items you create below are automatically added.</p>
                ) : (
                  <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                    {libraryItems
                      .filter(item => {
                        const matchSearch = item.name.toLowerCase().includes(librarySearch.toLowerCase())
                        const matchSlot = librarySlotFilter === 'all' || item.slotKey === librarySlotFilter
                        return matchSearch && matchSlot
                      })
                      .map(libItem => {
                        const alreadyHas = inventory.some(i => i.id === libItem.id)
                        const subLabel = libItem.customWeapon
                          ? `${libItem.customWeapon.damageDice} ${libItem.customWeapon.damageType}${libItem.customWeapon.enchantBonus > 0 ? ` +${libItem.customWeapon.enchantBonus}` : ''}`
                          : libItem.customArmor
                          ? `${libItem.customArmor.category} · AC ${libItem.customArmor.baseAC}`
                          : libItem.customSlotItem
                          ? `${libItem.slotKey ?? ''}${libItem.customSlotItem.acBonus ? ` · AC +${libItem.customSlotItem.acBonus}` : ''}`
                          : libItem.itemType
                        return (
                          <div key={libItem.id} className="flex items-center justify-between gap-3 px-3 py-2 bg-dark-card border border-dark-border rounded">
                            <div className="min-w-0">
                              <div className="text-sm font-display text-white">{libItem.name}</div>
                              <div className="text-xs font-body text-gray-500 mt-0.5">{subLabel}</div>
                            </div>
                            <button
                              disabled={alreadyHas}
                              onClick={() => {
                                const newItem: InventoryItem = { ...libItem, id: genId(), quantity: 1 }
                                setInventory(p => [...p, newItem])
                              }}
                              className="shrink-0 px-3 py-1 bg-gold/20 border border-gold/40 text-gold font-display text-xs rounded hover:bg-gold/30 transition-colors disabled:opacity-30"
                            >
                              {alreadyHas ? 'In Inventory' : '+ Give'}
                            </button>
                          </div>
                        )
                      })
                    }
                  </div>
                )}
              </Section>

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
                  <textarea
                    placeholder="Special abilities / extra text (optional) — shown on hover in character sheet…"
                    value={cwDescription}
                    onChange={e => setCwDescription(e.target.value)}
                    rows={2}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none resize-none"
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
                      const newItem: InventoryItem = {
                        id, name: cwName.trim(), itemType: 'weapon' as const,
                        refId: id, slotKey, quantity: 1,
                        customWeapon: def,
                        description: cwDescription.trim() || undefined,
                      }
                      setInventory(p => [...p, newItem])
                      saveToLibrary(newItem)
                      setCwName(''); setCwDescription(''); setCwDamageDice('1d8'); setCwDamageType('Slashing')
                      setCwCategory('martial_melee'); setCwTags([]); setCwEnchant(0); setCwExtras([])
                    }}
                    className="w-full px-4 py-2 bg-gold/20 border border-gold/40 text-gold font-display text-sm rounded hover:bg-gold/30 transition-colors disabled:opacity-40"
                  >
                    + Create Weapon &amp; Add to Inventory
                  </button>
                </div>
              </Section>

              {/* Create custom armor */}
              <Section title="Create Custom Armor (Chest)">
                <div className="space-y-3">
                  <input
                    type="text" placeholder="Armor name…"
                    value={caName}
                    onChange={e => setCaName(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                  />
                  <textarea
                    placeholder="Special abilities / extra text (optional) — shown on hover…"
                    value={caDescription}
                    onChange={e => setCaDescription(e.target.value)}
                    rows={2}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none resize-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Base AC</label>
                      <input
                        type="number" min={1} max={25}
                        value={caBaseAC}
                        onChange={e => setCaBaseAC(Number(e.target.value))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Armor Type (DEX cap)</label>
                      <select value={caCategory} onChange={e => setCaCategory(e.target.value as CustomArmorDef['category'])}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none">
                        <option value="clothing">Clothing (full DEX)</option>
                        <option value="light">Light (full DEX)</option>
                        <option value="medium">Medium (DEX max +2)</option>
                        <option value="heavy">Heavy (no DEX)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-gray-500 font-body text-xs mb-1 block">Extra AC (flat bonus, applied last)</label>
                    <input
                      type="number" min={0} max={10}
                      value={caExtraAC}
                      onChange={e => setCaExtraAC(Number(e.target.value))}
                      className="w-24 bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                    />
                  </div>
                  <BonusRecordEditor label="Saving Throw Bonuses" keys={['str','dex','con','int','wis','cha']} keyLabels={ABILITY_LABELS_SHORT} value={caSaveBonuses} onChange={setCaSaveBonuses} />
                  <BonusRecordEditor label="Skill Check Bonuses" keys={ALL_SKILLS.map(s => s.name)} value={caSkillBonuses} onChange={setCaSkillBonuses} />
                  <BonusRecordEditor label="Stat Bonuses" keys={['str','dex','con','int','wis','cha']} keyLabels={ABILITY_LABELS_SHORT} value={caStatBonuses} onChange={setCaStatBonuses} />
                  <button
                    disabled={!caName.trim()}
                    onClick={() => {
                      const id = genId()
                      const def: CustomArmorDef = {
                        baseAC: caBaseAC, category: caCategory, extraAC: caExtraAC,
                        saveBonuses: caSaveBonuses, skillBonuses: caSkillBonuses, statBonuses: caStatBonuses,
                      }
                      const newItem: InventoryItem = {
                        id, name: caName.trim(), itemType: 'armor' as const,
                        refId: id, slotKey: 'chest' as const, quantity: 1,
                        customArmor: def, description: caDescription.trim() || undefined,
                      }
                      setInventory(p => [...p, newItem])
                      saveToLibrary(newItem)
                      setCaName(''); setCaDescription(''); setCaBaseAC(14); setCaCategory('medium')
                      setCaExtraAC(0); setCaSaveBonuses({}); setCaSkillBonuses({}); setCaStatBonuses({})
                    }}
                    className="w-full px-4 py-2 bg-gold/20 border border-gold/40 text-gold font-display text-sm rounded hover:bg-gold/30 transition-colors disabled:opacity-40"
                  >
                    + Create Armor &amp; Add to Inventory
                  </button>
                </div>
              </Section>

              {/* Create custom slot item */}
              <Section title="Create Custom Slot Item (Head / Gauntlets / Boots / Neck / Ring)">
                <div className="space-y-3">
                  <input
                    type="text" placeholder="Item name…"
                    value={csiName}
                    onChange={e => setCsiName(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                  />
                  <textarea
                    placeholder="Special abilities / extra text (optional) — shown on hover…"
                    value={csiDescription}
                    onChange={e => setCsiDescription(e.target.value)}
                    rows={2}
                    className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none resize-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Slot</label>
                      <select value={csiSlotKey} onChange={e => setCsiSlotKey(e.target.value as typeof csiSlotKey)}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none">
                        <option value="head">Head</option>
                        <option value="gauntlets">Gauntlets</option>
                        <option value="boots">Boots</option>
                        <option value="neck">Neck</option>
                        <option value="ring1">Ring 1</option>
                        <option value="ring2">Ring 2</option>
                      </select>
                    </div>
                    {['head','gauntlets','boots'].includes(csiSlotKey) && (
                      <div>
                        <label className="text-gray-500 font-body text-xs mb-1 block">Armor Type</label>
                        <select value={csiArmorType} onChange={e => setCsiArmorType(e.target.value as typeof csiArmorType)}
                          className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none">
                          <option value="">None</option>
                          <option value="light">Light</option>
                          <option value="medium">Medium</option>
                          <option value="heavy">Heavy</option>
                        </select>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">AC Bonus</label>
                      <input type="number" value={csiAcBonus} onChange={e => setCsiAcBonus(Number(e.target.value))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none" />
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Atk Bonus</label>
                      <input type="number" value={csiAtkBonus} onChange={e => setCsiAtkBonus(Number(e.target.value))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none" />
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Dmg Bonus</label>
                      <input type="number" value={csiDmgBonus} onChange={e => setCsiDmgBonus(Number(e.target.value))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none" />
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Spell Atk</label>
                      <input type="number" value={csiSpellAtkBonus} onChange={e => setCsiSpellAtkBonus(Number(e.target.value))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none" />
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Spell DC Bonus</label>
                      <input type="number" value={csiSpellDcBonus} onChange={e => setCsiSpellDcBonus(Number(e.target.value))}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none" />
                    </div>
                  </div>
                  <BonusRecordEditor label="Saving Throw Bonuses" keys={['str','dex','con','int','wis','cha']} keyLabels={ABILITY_LABELS_SHORT} value={csiSaveBonuses} onChange={setCsiSaveBonuses} />
                  <BonusRecordEditor label="Skill Check Bonuses" keys={ALL_SKILLS.map(s => s.name)} value={csiSkillBonuses} onChange={setCsiSkillBonuses} />
                  <BonusRecordEditor label="Stat Bonuses" keys={['str','dex','con','int','wis','cha']} keyLabels={ABILITY_LABELS_SHORT} value={csiStatBonuses} onChange={setCsiStatBonuses} />
                  <BonusRecordEditor label="Set Stat to Value" keys={['str','dex','con','int','wis','cha']} keyLabels={ABILITY_LABELS_SHORT} value={csiSetStats} onChange={setCsiSetStats} zeroMeansOff />
                  <SpellSlotsEditor value={csiSpellSlots} onChange={setCsiSpellSlots} />
                  <button
                    disabled={!csiName.trim()}
                    onClick={() => {
                      const id = genId()
                      const def: CustomSlotItemDef = {
                        acBonus: csiAcBonus,
                        armorType: csiArmorType || undefined,
                        saveBonuses: csiSaveBonuses, skillBonuses: csiSkillBonuses,
                        atkBonus: csiAtkBonus, dmgBonus: csiDmgBonus,
                        statBonuses: csiStatBonuses, setStats: csiSetStats,
                        spellSlots: csiSpellSlots, spellAtkBonus: csiSpellAtkBonus, spellDcBonus: csiSpellDcBonus,
                      }
                      const newItem: InventoryItem = {
                        id, name: csiName.trim(), itemType: 'misc' as const,
                        refId: id, slotKey: csiSlotKey, quantity: 1,
                        customSlotItem: def, description: csiDescription.trim() || undefined,
                      }
                      setInventory(p => [...p, newItem])
                      saveToLibrary(newItem)
                      setCsiName(''); setCsiDescription(''); setCsiSlotKey('head'); setCsiArmorType('')
                      setCsiAcBonus(0); setCsiAtkBonus(0); setCsiDmgBonus(0); setCsiSpellAtkBonus(0); setCsiSpellDcBonus(0)
                      setCsiSaveBonuses({}); setCsiSkillBonuses({}); setCsiStatBonuses({}); setCsiSetStats({}); setCsiSpellSlots({})
                    }}
                    className="w-full px-4 py-2 bg-gold/20 border border-gold/40 text-gold font-display text-sm rounded hover:bg-gold/30 transition-colors disabled:opacity-40"
                  >
                    + Create Item &amp; Add to Inventory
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

          {/* ── COMPANION TAB ── */}
          {tab === 'companion' && (
            <>
              {companion ? (
                <>
                  <Section title="Current Companion">
                    <div className="bg-dark-card border border-green-700/40 rounded px-4 py-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-display text-white text-sm">{companion.name}</span>
                          <span className="text-xs font-body text-gray-400 ml-2">({companion.animalType})</span>
                          <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-display uppercase ${
                            companion.beastType === 'land' ? 'bg-green-900/40 text-green-300 border border-green-700/40' :
                            companion.beastType === 'sea' ? 'bg-blue-900/40 text-blue-300 border border-blue-700/40' :
                            'bg-sky-900/40 text-sky-300 border border-sky-700/40'
                          }`}>
                            Beast of the {companion.beastType.charAt(0).toUpperCase() + companion.beastType.slice(1)}
                          </span>
                        </div>
                        <button
                          onClick={() => setCompanion(null)}
                          className="text-red-500 hover:text-red-400 font-body text-xs"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="text-xs font-body text-gray-500 mt-1">
                        HP: {companion.currentHp} / {primalCompanionMaxHP(companion.beastType, character.level, modNum(scores.wis))}
                        &nbsp;·&nbsp; AC: {13 + character.proficiencyBonus}
                        &nbsp;·&nbsp; Atk: +{character.proficiencyBonus + modNum(scores.wis)} (Spell Atk)
                      </div>
                    </div>
                  </Section>

                  <Section title="Edit Companion">
                    <div className="space-y-3">
                      <div>
                        <label className="text-gray-500 font-body text-xs mb-1 block">Beast Type</label>
                        <div className="flex gap-2">
                          {(['land', 'sea', 'sky'] as const).map(bt => (
                            <button
                              key={bt}
                              onClick={() => {
                                setCompanionBeastType(bt)
                                setCompanion(c => c ? { ...c, beastType: bt } : c)
                              }}
                              className={`flex-1 py-2 rounded font-display text-sm transition-colors border ${
                                companion.beastType === bt
                                  ? 'bg-gold/20 border-gold/60 text-gold'
                                  : 'bg-dark-card border-dark-border text-gray-400 hover:border-gold/30'
                              }`}
                            >
                              {bt === 'land' ? 'Land' : bt === 'sea' ? 'Sea' : 'Sky'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-gray-500 font-body text-xs mb-1 block">Companion Name</label>
                        <input
                          type="text" placeholder="e.g. Rex, Luna, Mist…"
                          value={companion.name}
                          onChange={e => setCompanion(c => c ? { ...c, name: e.target.value } : c)}
                          className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-gray-500 font-body text-xs mb-1 block">Animal Type</label>
                        <input
                          type="text" placeholder={
                            companion.beastType === 'land' ? 'e.g. Wolf, Giant Boar, Black Bear…' :
                            companion.beastType === 'sea' ? 'e.g. Reef Shark, Giant Sea Horse, Octopus…' :
                            'e.g. Giant Eagle, Hawk, Giant Owl…'
                          }
                          value={companion.animalType}
                          onChange={e => setCompanion(c => c ? { ...c, animalType: e.target.value } : c)}
                          className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                        />
                      </div>
                    </div>
                  </Section>
                </>
              ) : (
                <Section title="Grant Primal Companion">
                  <p className="text-gray-500 font-body text-sm mb-4">
                    Grant a Primal Companion to this character (Beast Master Ranger feature, 2024 PHB).
                    The companion's stats scale with the character's level, Proficiency Bonus, and Wisdom.
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Beast Type</label>
                      <div className="flex gap-2">
                        {(['land', 'sea', 'sky'] as const).map(bt => (
                          <button
                            key={bt}
                            onClick={() => setCompanionBeastType(bt)}
                            className={`flex-1 py-2 rounded font-display text-sm transition-colors border ${
                              companionBeastType === bt
                                ? 'bg-gold/20 border-gold/60 text-gold'
                                : 'bg-dark-card border-dark-border text-gray-400 hover:border-gold/30'
                            }`}
                          >
                            {bt === 'land' ? 'Land' : bt === 'sea' ? 'Sea' : 'Sky'}
                          </button>
                        ))}
                      </div>
                      <p className="text-gray-600 font-body text-xs mt-1">
                        {companionBeastType === 'land' && 'Medium Beast — 40 ft. walk/climb. Charge + Maul attack.'}
                        {companionBeastType === 'sea' && 'Medium Beast — 5 ft. walk, 60 ft. swim. Amphibious. Binding Strike (Grapple).'}
                        {companionBeastType === 'sky' && 'Small Beast — 10 ft. walk, 60 ft. fly. Flyby (no OA). Shred attack.'}
                      </p>
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Companion Name</label>
                      <input
                        type="text" placeholder="e.g. Rex, Luna, Mist…"
                        value={companionName}
                        onChange={e => setCompanionName(e.target.value)}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 font-body text-xs mb-1 block">Animal Type</label>
                      <input
                        type="text" placeholder={
                          companionBeastType === 'land' ? 'e.g. Wolf, Giant Boar, Black Bear…' :
                          companionBeastType === 'sea' ? 'e.g. Reef Shark, Giant Sea Horse, Octopus…' :
                          'e.g. Giant Eagle, Hawk, Giant Owl…'
                        }
                        value={companionAnimalType}
                        onChange={e => setCompanionAnimalType(e.target.value)}
                        className="w-full bg-dark-card border border-dark-border rounded px-3 py-2 text-white font-body text-sm focus:border-gold/60 focus:outline-none"
                      />
                    </div>
                    <div className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-xs font-body text-gray-500 space-y-0.5">
                      <div>HP: <span className="text-gold">{primalCompanionMaxHP(companionBeastType, character.level, modNum(scores.wis))}</span> ({companionBeastType === 'sky' ? '4' : '5'} × Lv{character.level} + WIS {modNum(scores.wis) >= 0 ? `+${modNum(scores.wis)}` : modNum(scores.wis)})</div>
                      <div>AC: <span className="text-gold">{13 + character.proficiencyBonus}</span> (13 + PB +{character.proficiencyBonus})</div>
                      <div>Spell Attack: <span className="text-gold">+{character.proficiencyBonus + modNum(scores.wis)}</span> (PB + WIS mod)</div>
                      <div>Spell Save DC: <span className="text-gold">{8 + character.proficiencyBonus + modNum(scores.wis)}</span></div>
                    </div>
                    <button
                      disabled={!companionName.trim() || !companionAnimalType.trim()}
                      onClick={() => {
                        const wisMod = modNum(scores.wis)
                        const maxHp = primalCompanionMaxHP(companionBeastType, character.level, wisMod)
                        setCompanion({
                          beastType: companionBeastType,
                          name: companionName.trim(),
                          animalType: companionAnimalType.trim(),
                          currentHp: maxHp,
                        })
                      }}
                      className="w-full px-4 py-2 bg-gold/20 border border-gold/40 text-gold font-display text-sm rounded hover:bg-gold/30 transition-colors disabled:opacity-40"
                    >
                      + Grant Primal Companion
                    </button>
                  </div>
                </Section>
              )}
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

const ABILITY_LABELS_SHORT: Record<string, string> = {
  str: 'STR', dex: 'DEX', con: 'CON', int: 'INT', wis: 'WIS', cha: 'CHA',
}

function BonusRecordEditor({ label, keys, keyLabels, value, onChange, zeroMeansOff }: {
  label: string
  keys: string[]
  keyLabels?: Record<string, string>
  value: Record<string, number>
  onChange: (v: Record<string, number>) => void
  zeroMeansOff?: boolean
}) {
  const active = keys.filter(k => value[k] !== undefined)
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-gray-500 font-body text-xs">{label}</label>
        <select
          value=""
          onChange={e => {
            if (!e.target.value) return
            onChange({ ...value, [e.target.value]: zeroMeansOff ? 10 : 1 })
          }}
          className="text-xs font-body bg-dark-card border border-dark-border rounded px-2 py-1 text-gray-300 focus:border-gold/60 focus:outline-none"
        >
          <option value="">+ Add…</option>
          {keys.filter(k => value[k] === undefined).map(k => (
            <option key={k} value={k}>{keyLabels?.[k] ?? k}</option>
          ))}
        </select>
      </div>
      {active.length === 0 && <p className="text-gray-700 font-body text-xs italic">None.</p>}
      <div className="flex flex-wrap gap-2">
        {active.map(k => (
          <div key={k} className="flex items-center gap-1 bg-dark-bg border border-dark-border rounded px-2 py-1">
            <span className="text-gray-400 font-body text-xs">{keyLabels?.[k] ?? k}</span>
            <input
              type="number"
              value={value[k]}
              onChange={e => onChange({ ...value, [k]: Number(e.target.value) })}
              className="w-14 bg-transparent text-white font-body text-xs text-center focus:outline-none"
            />
            <button
              onClick={() => { const n = { ...value }; delete n[k]; onChange(n) }}
              className="text-gray-600 hover:text-red-400 font-body text-xs"
            >×</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function SpellSlotsEditor({ value, onChange }: {
  value: Record<string, number>
  onChange: (v: Record<string, number>) => void
}) {
  const levels = ['1','2','3','4','5','6','7','8','9']
  const active = levels.filter(l => value[l] !== undefined)
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-gray-500 font-body text-xs">Extra Spell Slots by Level</label>
        <select
          value=""
          onChange={e => {
            if (!e.target.value) return
            onChange({ ...value, [e.target.value]: 1 })
          }}
          className="text-xs font-body bg-dark-card border border-dark-border rounded px-2 py-1 text-gray-300 focus:border-gold/60 focus:outline-none"
        >
          <option value="">+ Add level…</option>
          {levels.filter(l => value[l] === undefined).map(l => (
            <option key={l} value={l}>Level {l}</option>
          ))}
        </select>
      </div>
      {active.length === 0 && <p className="text-gray-700 font-body text-xs italic">None.</p>}
      <div className="flex flex-wrap gap-2">
        {active.map(l => (
          <div key={l} className="flex items-center gap-1 bg-dark-bg border border-dark-border rounded px-2 py-1">
            <span className="text-gray-400 font-body text-xs">Lv{l}</span>
            <input
              type="number" min={1} max={9}
              value={value[l]}
              onChange={e => onChange({ ...value, [l]: Number(e.target.value) })}
              className="w-10 bg-transparent text-white font-body text-xs text-center focus:outline-none"
            />
            <span className="text-gray-600 font-body text-[10px]">slots</span>
            <button
              onClick={() => { const n = { ...value }; delete n[l]; onChange(n) }}
              className="text-gray-600 hover:text-red-400 font-body text-xs"
            >×</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function modStr(score: number) {
  const m = Math.floor((score - 10) / 2)
  return m >= 0 ? `+${m}` : `${m}`
}

function primalCompanionMaxHP(beastType: string, level: number, wisMod: number): number {
  const hp = beastType === 'sky' ? 4 * level + wisMod : 5 * level + wisMod
  return Math.max(1, hp)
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
