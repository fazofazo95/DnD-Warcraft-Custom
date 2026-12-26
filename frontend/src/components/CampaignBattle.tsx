import { useEffect, useState } from 'react'
import type { Character } from '../types/character'
import type { Battle, BattleParticipant, Creature, CreatureAttack } from '../types/battle'
import { CLASSES } from '../data/classes'

interface Props {
  campaignId: string
  characters: Character[]
}

interface SetupPlayer {
  id: string
  displayName: string
  characterId: string
  isCompanion: boolean
  ownerName: string
  hp: number
  maxHp: number
  ac: number
  saves: Record<string, number>
}

interface PendingMonster {
  tempId: string
  displayName: string
  initiative: string
  name: string
  maxHp: number
  ac: number
  str: number; dex: number; con: number; int: number; wis: number; cha: number
  cr: string; typeName: string
  creatureId?: string
  speed?: string
  saveBonuses?: Record<string, number>
  attacks?: CreatureAttack[]
  features?: string
}

interface CreatureForm {
  name: string; maxHp: string; ac: string
  str: string; dex: string; con: string; int: string; wis: string; cha: string
  cr: string; typeName: string; speed: string
}

interface TurnSlot {
  type: 'player-group' | 'monster'
  participants: BattleParticipant[]
  firstIndex: number
}

const BLANK_FORM: CreatureForm = {
  name: '', maxHp: '10', ac: '10',
  str: '10', dex: '10', con: '10', int: '10', wis: '10', cha: '10',
  cr: '1', typeName: 'Beast', speed: '30 ft.',
}

const COMPANION_BASE_SCORES: Record<string, { str: number; dex: number; con: number; int: number; wis: number; cha: number }> = {
  land: { str: 14, dex: 14, con: 15, int: 8, wis: 14, cha: 11 },
  sea:  { str: 14, dex: 14, con: 15, int: 8, wis: 14, cha: 11 },
  sky:  { str: 6,  dex: 16, con: 13, int: 8, wis: 14, cha: 11 },
}

function mod(score: number) { return Math.floor((score - 10) / 2) }
function computeMaxHp(c: Character): number {
  const rawConMod = Math.floor((c.con - 10) / 2)
  const hitDie = CLASSES.find(cls => cls.name === c.class)?.hitDie ?? 8
  const perLevelHp = Math.max(1, Math.floor(hitDie / 2) + 1 + rawConMod)
  const formulaMaxHp = hitDie + rawConMod + perLevelHp * (c.level - 1)
  return Math.max(formulaMaxHp, c.hp)
}
function signStr(n: number) { return n >= 0 ? `+${n}` : `${n}` }
function companionMaxHP(beastType: string, level: number, wisMod: number) {
  return Math.max(1, (beastType === 'sky' ? 4 : 5) * level + wisMod)
}

function computeCharacterSaves(c: Character): Record<string, number> {
  const pb = c.proficiencyBonus
  const profs = c.savingThrowProficiencies
  return {
    str: mod(c.str) + (profs.includes('str') ? pb : 0),
    dex: mod(c.dex) + (profs.includes('dex') ? pb : 0),
    con: mod(c.con) + (profs.includes('con') ? pb : 0),
    int: mod(c.int) + (profs.includes('int') ? pb : 0),
    wis: mod(c.wis) + (profs.includes('wis') ? pb : 0),
    cha: mod(c.cha) + (profs.includes('cha') ? pb : 0),
  }
}

function creatureSaves(cr: { str: number; dex: number; con: number; int: number; wis: number; cha: number }, saveBonuses?: Record<string, number>): Record<string, number> {
  const base = { str: mod(cr.str), dex: mod(cr.dex), con: mod(cr.con), int: mod(cr.int), wis: mod(cr.wis), cha: mod(cr.cha) }
  if (!saveBonuses) return base
  return {
    str: saveBonuses['str'] ?? base.str,
    dex: saveBonuses['dex'] ?? base.dex,
    con: saveBonuses['con'] ?? base.con,
    int: saveBonuses['int'] ?? base.int,
    wis: saveBonuses['wis'] ?? base.wis,
    cha: saveBonuses['cha'] ?? base.cha,
  }
}

function buildTurnSlots(sorted: BattleParticipant[]): TurnSlot[] {
  const slots: TurnSlot[] = []
  let i = 0
  while (i < sorted.length) {
    const p = sorted[i]
    if (p.participantType === 'player') {
      const group: BattleParticipant[] = [p]
      let j = i + 1
      while (j < sorted.length && sorted[j].participantType === 'player') {
        group.push(sorted[j])
        j++
      }
      slots.push({ type: 'player-group', participants: group, firstIndex: i })
      i = j
    } else {
      slots.push({ type: 'monster', participants: [p], firstIndex: i })
      i++
    }
  }
  return slots
}

// ── Shared sub-components ────────────────────────────────────────────────────

function SavesRow({ saves }: { saves: Record<string, number> }) {
  return (
    <div className="flex gap-2 flex-wrap mt-0.5">
      {(['str', 'dex', 'con', 'int', 'wis', 'cha'] as const).map(k => (
        <span key={k} className="text-[11px] font-body text-gray-500">
          <span className="text-gray-600 uppercase">{k}</span>
          <span className={saves[k] >= 0 ? 'text-gray-400' : 'text-crimson-light/70'}> {signStr(saves[k])}</span>
        </span>
      ))}
    </div>
  )
}

function HpBar({ current, max }: { current: number; max: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(1, current / max)) : 0
  const color = pct > 0.5 ? 'bg-green-600' : pct > 0.25 ? 'bg-yellow-500' : 'bg-crimson'
  return (
    <div className="w-full h-1.5 bg-dark-bg rounded-full overflow-hidden">
      <div className={`h-full ${color} transition-all`} style={{ width: `${pct * 100}%` }} />
    </div>
  )
}

// ── EntityPicker ─────────────────────────────────────────────────────────────

interface EntityPickerProps {
  creatures: Creature[]
  onAdd: (m: PendingMonster) => void
  onCreatureCreated?: (c: Creature) => void
}

function EntityPicker({ creatures, onAdd, onCreatureCreated }: EntityPickerProps) {
  const [mode, setMode] = useState<'library' | 'custom'>('library')
  const [libTab, setLibTab] = useState<'standard' | 'boss'>('standard')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Creature | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [initiative, setInitiative] = useState('')
  const [form, setForm] = useState<CreatureForm>(BLANK_FORM)
  const [formIsBoss, setFormIsBoss] = useState(false)
  const [customDisplayName, setCustomDisplayName] = useState('')
  const [customInitiative, setCustomInitiative] = useState('')
  const [saving, setSaving] = useState(false)

  const standardCreatures = creatures.filter(c => !c.isBoss)
  const bossCreatures = creatures.filter(c => c.isBoss)
  const libCreatures = libTab === 'standard' ? standardCreatures : bossCreatures
  const filtered = libCreatures.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()))

  function addFromLibrary() {
    if (!selected) return
    onAdd({
      tempId: crypto.randomUUID(),
      displayName: displayName.trim() || selected.name,
      initiative,
      name: selected.name,
      maxHp: selected.maxHp, ac: selected.ac,
      str: selected.str, dex: selected.dex, con: selected.con,
      int: selected.int, wis: selected.wis, cha: selected.cha,
      cr: selected.cr, typeName: selected.typeName,
      creatureId: selected.id,
      speed: selected.speed,
      saveBonuses: selected.saveBonuses,
      attacks: selected.attacks,
      features: selected.features,
    })
    setSelected(null); setDisplayName(''); setInitiative(''); setSearch('')
  }

  async function addCustom() {
    if (!form.name.trim() || saving) return
    setSaving(true)
    const creature: Creature = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      maxHp: parseInt(form.maxHp) || 10, ac: parseInt(form.ac) || 10,
      str: parseInt(form.str) || 10, dex: parseInt(form.dex) || 10,
      con: parseInt(form.con) || 10, int: parseInt(form.int) || 10,
      wis: parseInt(form.wis) || 10, cha: parseInt(form.cha) || 10,
      cr: form.cr, typeName: form.typeName,
      speed: form.speed || '30 ft.',
      isBoss: formIsBoss,
    }
    try {
      const res = await fetch('/api/creatures', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creature),
      })
      const saved: Creature = await res.json()
      onCreatureCreated?.(saved)
      onAdd({
        tempId: crypto.randomUUID(),
        displayName: customDisplayName.trim() || creature.name,
        initiative: customInitiative,
        name: creature.name,
        maxHp: creature.maxHp, ac: creature.ac,
        str: creature.str, dex: creature.dex, con: creature.con,
        int: creature.int, wis: creature.wis, cha: creature.cha,
        cr: creature.cr, typeName: creature.typeName,
        creatureId: saved.id,
        speed: creature.speed,
      })
      setForm(BLANK_FORM); setFormIsBoss(false); setCustomDisplayName(''); setCustomInitiative(''); setMode('library')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 space-y-4 bg-dark-surface border-t border-dark-border">
      <div className="flex gap-2">
        <button onClick={() => setMode('library')} className={`px-3 py-1.5 rounded font-display text-xs transition-colors ${mode === 'library' ? 'bg-dark-card border border-gold/60 text-gold' : 'border border-dark-border text-gray-500 hover:border-gray-500'}`}>Library</button>
        <button onClick={() => setMode('custom')} className={`px-3 py-1.5 rounded font-display text-xs transition-colors ${mode === 'custom' ? 'bg-dark-card border border-gold/60 text-gold' : 'border border-dark-border text-gray-500 hover:border-gray-500'}`}>+ Create Custom</button>
      </div>

      {mode === 'library' ? (
        <div className="space-y-3">
          {/* Standard / Boss sub-tabs */}
          <div className="flex gap-1 border-b border-dark-border pb-2">
            <button onClick={() => { setLibTab('standard'); setSelected(null); setSearch('') }}
              className={`px-3 py-1 rounded font-display text-xs transition-colors ${libTab === 'standard' ? 'bg-dark-card border border-dark-border text-gray-200' : 'text-gray-600 hover:text-gray-400'}`}>
              Standard ({standardCreatures.length})
            </button>
            <button onClick={() => { setLibTab('boss'); setSelected(null); setSearch('') }}
              className={`px-3 py-1 rounded font-display text-xs transition-colors ${libTab === 'boss' ? 'bg-dark-card border border-crimson/50 text-crimson-light' : 'text-gray-600 hover:text-gray-400'}`}>
              Bosses ({bossCreatures.length})
            </button>
          </div>
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setSelected(null) }} placeholder="Search creatures…"
            className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2 text-white font-body text-sm placeholder-gray-600 focus:outline-none focus:border-gold" />
          {!selected && filtered.length > 0 && (
            <div className="max-h-48 overflow-y-auto space-y-1">
              {filtered.map(c => (
                <button key={c.id} onClick={() => { setSelected(c); setDisplayName(c.name); setSearch(c.name) }}
                  className={`w-full text-left px-3 py-2 rounded border bg-dark-card text-sm font-body text-gray-300 hover:text-white transition-colors ${c.isBoss ? 'border-crimson/30 hover:border-crimson/60' : 'border-dark-border hover:border-gold/40'}`}>
                  <span className="font-display">{c.name}</span>
                  {c.isBoss && <span className="ml-1.5 text-crimson-light/60 text-[10px] font-display uppercase">boss</span>}
                  <span className="ml-2 text-gray-600 text-xs">{c.typeName} CR {c.cr} · HP {c.maxHp} · AC {c.ac}</span>
                  {c.speed && <span className="ml-2 text-gray-600 text-xs">· {c.speed}</span>}
                </button>
              ))}
            </div>
          )}
          {libCreatures.length === 0 && !selected && (
            <p className="text-gray-600 font-body text-xs">No {libTab === 'boss' ? 'bosses' : 'standard enemies'} in library yet.</p>
          )}
          {selected && (
            <div className={`border rounded p-3 space-y-3 ${selected.isBoss ? 'bg-dark-card border-crimson/40' : 'bg-dark-card border-gold/30'}`}>
              <div className={`text-sm font-display ${selected.isBoss ? 'text-crimson-light' : 'text-gold'}`}>
                {selected.name}
                {selected.isBoss && <span className="ml-2 text-[10px] uppercase tracking-wide text-crimson-light/60">BOSS</span>}
              </div>
              {selected.attacks && selected.attacks.length > 0 && (
                <div className="text-[11px] font-body text-gray-500 space-y-0.5">
                  {selected.attacks.map((a, i) => (
                    <div key={i}><span className="text-gray-400">{a.name}</span> <span className="text-gold/70">+{a.toHit}</span> <span className="text-gray-500">{a.damage} {a.damageType}</span></div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-500 font-body text-xs mb-1">Display Name</label>
                  <input type="text" value={displayName} onChange={e => setDisplayName(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm focus:outline-none focus:border-gold" placeholder="e.g. Orc #1" />
                </div>
                <div>
                  <label className="block text-gray-500 font-body text-xs mb-1">Initiative</label>
                  <input type="number" value={initiative} onChange={e => setInitiative(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm text-center focus:outline-none focus:border-gold" placeholder="0" />
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={addFromLibrary} className="px-4 py-1.5 bg-gold text-dark-bg font-display text-xs rounded hover:bg-gold-light transition-colors">Add to Battle</button>
                <button onClick={() => { setSelected(null); setSearch('') }} className="px-4 py-1.5 border border-dark-border text-gray-500 font-display text-xs rounded hover:text-gray-300 transition-colors">Cancel</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <label className="block text-gray-500 font-body text-xs mb-1">Creature Type Name *</label>
              <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm focus:outline-none focus:border-gold" placeholder="e.g. Orc Warrior" />
            </div>
            <div>
              <label className="block text-gray-500 font-body text-xs mb-1">Max HP</label>
              <input type="number" value={form.maxHp} onChange={e => setForm(f => ({ ...f, maxHp: e.target.value }))}
                className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm text-center focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-gray-500 font-body text-xs mb-1">AC</label>
              <input type="number" value={form.ac} onChange={e => setForm(f => ({ ...f, ac: e.target.value }))}
                className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm text-center focus:outline-none focus:border-gold" />
            </div>
          </div>
          <div>
            <label className="block text-gray-500 font-body text-xs mb-1">Ability Scores</label>
            <div className="grid grid-cols-6 gap-1">
              {(['str', 'dex', 'con', 'int', 'wis', 'cha'] as const).map(ab => (
                <div key={ab} className="text-center">
                  <div className="text-gray-600 font-body text-[10px] uppercase mb-0.5">{ab}</div>
                  <input type="number" value={form[ab]} onChange={e => setForm(f => ({ ...f, [ab]: e.target.value }))}
                    className="w-full bg-dark-bg border border-dark-border rounded px-1 py-1 text-white font-body text-xs text-center focus:outline-none focus:border-gold" />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-gray-500 font-body text-xs mb-1">CR</label>
              <input type="text" value={form.cr} onChange={e => setForm(f => ({ ...f, cr: e.target.value }))}
                className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm focus:outline-none focus:border-gold" placeholder="1" />
            </div>
            <div>
              <label className="block text-gray-500 font-body text-xs mb-1">Type</label>
              <input type="text" value={form.typeName} onChange={e => setForm(f => ({ ...f, typeName: e.target.value }))}
                className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm focus:outline-none focus:border-gold" placeholder="Beast" />
            </div>
            <div>
              <label className="block text-gray-500 font-body text-xs mb-1">Speed</label>
              <input type="text" value={form.speed} onChange={e => setForm(f => ({ ...f, speed: e.target.value }))}
                className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm focus:outline-none focus:border-gold" placeholder="30 ft." />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={formIsBoss} onChange={e => setFormIsBoss(e.target.checked)}
              className="w-3.5 h-3.5 accent-crimson" />
            <span className="text-gray-400 font-body text-xs">Mark as Boss</span>
          </label>
          <div className="border-t border-dark-border pt-3 grid grid-cols-2 gap-2">
            <div>
              <label className="block text-gray-500 font-body text-xs mb-1">Display Name (this instance)</label>
              <input type="text" value={customDisplayName} onChange={e => setCustomDisplayName(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm focus:outline-none focus:border-gold" placeholder="Orc #1" />
            </div>
            <div>
              <label className="block text-gray-500 font-body text-xs mb-1">Initiative</label>
              <input type="number" value={customInitiative} onChange={e => setCustomInitiative(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm text-center focus:outline-none focus:border-gold" placeholder="0" />
            </div>
          </div>
          <button onClick={addCustom} disabled={!form.name.trim() || saving}
            className="px-4 py-1.5 bg-gold text-dark-bg font-display text-xs rounded hover:bg-gold-light transition-colors disabled:opacity-50">
            {saving ? 'Saving…' : 'Add & Save to Library'}
          </button>
        </div>
      )}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function CampaignBattle({ campaignId, characters }: Props) {
  const [battle, setBattle] = useState<Battle | null>(null)
  const [loading, setLoading] = useState(true)
  const [inSetup, setInSetup] = useState(false)
  const [creatures, setCreatures] = useState<Creature[]>([])

  // Setup state
  const [allSetupPlayers, setAllSetupPlayers] = useState<SetupPlayer[]>([])
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<Set<string>>(new Set())
  const [playerInitiatives, setPlayerInitiatives] = useState<Record<string, string>>({})
  const [pendingMonsters, setPendingMonsters] = useState<PendingMonster[]>([])
  const [addEntityOpen, setAddEntityOpen] = useState(false)
  const [addPlayerOpen, setAddPlayerOpen] = useState(false)
  const [starting, setStarting] = useState(false)

  // Active combat state
  const [hpInputs, setHpInputs] = useState<Record<string, { red: string; green: string }>>({})
  const [updatingHp, setUpdatingHp] = useState<string | null>(null)
  const [ending, setEnding] = useState(false)
  const [nextTurning, setNextTurning] = useState(false)
  const [reinfOpen, setReinfOpen] = useState(false)
  const [addingReinf, setAddingReinf] = useState(false)

  useEffect(() => {
    loadBattle()
    fetch('/api/creatures', { credentials: 'include' })
      .then(r => r.json())
      .then((data: Creature[]) => setCreatures(data ?? []))
      .catch(() => {})
  }, [campaignId])

  async function loadBattle() {
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/battles/active`, { credentials: 'include' })
      const data = await res.json()
      setBattle(data)
    } catch {
      setBattle(null)
    } finally {
      setLoading(false)
    }
  }

  async function beginSetup() {
    // Fetch fresh character data so HP reflects any changes from the last battle
    let freshChars: Character[] = characters
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/characters`, { credentials: 'include' })
      const data = await res.json()
      if (Array.isArray(data)) freshChars = data
    } catch { /* fall back to prop */ }

    const players: SetupPlayer[] = []
    const inits: Record<string, string> = {}

    for (const c of freshChars) {
      const fullName = `${c.name}${c.lastName ? ' ' + c.lastName : ''}`
      players.push({
        id: c.id,
        displayName: fullName,
        characterId: c.id,
        isCompanion: false,
        ownerName: '',
        hp: c.hp,
        maxHp: computeMaxHp(c),
        ac: c.ac,
        saves: computeCharacterSaves(c),
      })
      inits[c.id] = ''

      const comp = c.characterFeatures?.primalCompanion
      if (comp) {
        const compId = `${c.id}_companion`
        const wisMod = mod(c.wis)
        const scores = COMPANION_BASE_SCORES[comp.beastType] ?? COMPANION_BASE_SCORES.land
        const compMaxHp = companionMaxHP(comp.beastType, c.level, wisMod)
        players.push({
          id: compId,
          displayName: comp.name || comp.animalType,
          characterId: '',
          isCompanion: true,
          ownerName: fullName,
          hp: comp.currentHp,
          maxHp: compMaxHp,
          ac: 13 + c.proficiencyBonus,
          saves: {
            str: mod(scores.str),
            dex: mod(scores.dex) + c.proficiencyBonus,
            con: mod(scores.con) + c.proficiencyBonus,
            int: mod(scores.int),
            wis: mod(scores.wis) + c.proficiencyBonus,
            cha: mod(scores.cha),
          },
        })
        inits[compId] = ''
      }
    }

    setAllSetupPlayers(players)
    setSelectedPlayerIds(new Set(players.map(p => p.id)))
    setPlayerInitiatives(inits)
    setPendingMonsters([])
    setAddEntityOpen(false)
    setAddPlayerOpen(false)
    setInSetup(true)
  }

  async function handleStartCombat() {
    if (starting) return
    setStarting(true)
    const participants: BattleParticipant[] = []

    for (const sp of allSetupPlayers.filter(p => selectedPlayerIds.has(p.id))) {
      const init = parseInt(playerInitiatives[sp.id] ?? '0') || 0
      participants.push({
        id: crypto.randomUUID(),
        name: sp.displayName,
        displayName: sp.displayName,
        participantType: 'player',
        characterId: sp.characterId || undefined,
        initiative: init,
        currentHp: sp.hp,
        maxHp: sp.maxHp,
        ac: sp.ac,
        saves: sp.saves,
        isAlive: sp.hp > 0,
      })
    }

    for (const m of pendingMonsters) {
      participants.push({
        id: crypto.randomUUID(),
        name: m.name,
        displayName: m.displayName,
        participantType: 'monster',
        initiative: parseInt(m.initiative) || 0,
        currentHp: m.maxHp,
        maxHp: m.maxHp,
        ac: m.ac,
        saves: creatureSaves(m, m.saveBonuses),
        isAlive: true,
        typeName: m.typeName,
        speed: m.speed,
        attacks: m.attacks,
        features: m.features,
      })
    }

    participants.sort((a, b) => b.initiative - a.initiative)

    try {
      const res = await fetch(`/api/campaigns/${campaignId}/battles`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participants, state: 'active', round: 1, activeIndex: 0 }),
      })
      const data: Battle = await res.json()
      setBattle(data)
      setInSetup(false)
      setHpInputs({})
    } catch {
      alert('Failed to start battle.')
    } finally {
      setStarting(false)
    }
  }

  async function handleUpdateHP(participantId: string) {
    if (!battle) return
    setUpdatingHp(participantId)
    const p = battle.participants.find(x => x.id === participantId)
    if (!p) { setUpdatingHp(null); return }

    const dmg = parseInt(hpInputs[participantId]?.red || '0') || 0
    const heal = parseInt(hpInputs[participantId]?.green || '0') || 0
    const newHp = Math.max(0, Math.min(p.maxHp, p.currentHp - dmg + heal))

    try {
      const res = await fetch(`/api/battles/${battle.id}/hp`, {
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantId, newHp }),
      })
      const data: Battle = await res.json()
      setBattle(data)
      setHpInputs(prev => ({ ...prev, [participantId]: { red: '', green: '' } }))
    } catch {
      alert('Failed to update HP.')
    } finally {
      setUpdatingHp(null)
    }
  }

  async function handleNextTurn() {
    if (!battle || nextTurning) return
    setNextTurning(true)
    const sorted = [...battle.participants].sort((a, b) => b.initiative - a.initiative)
    const slots = buildTurnSlots(sorted)
    const curSlotIdx = slots.findIndex(s => s.firstIndex === battle.activeIndex)
    const nextSlotIdx = (curSlotIdx + 1) % slots.length
    const nextSlot = slots[nextSlotIdx]
    const newRound = nextSlotIdx === 0 ? battle.round + 1 : battle.round

    try {
      const res = await fetch(`/api/battles/${battle.id}`, {
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...battle, activeIndex: nextSlot.firstIndex, round: newRound }),
      })
      setBattle(await res.json())
    } catch {
      alert('Failed to advance turn.')
    } finally {
      setNextTurning(false)
    }
  }

  async function handleEndBattle() {
    if (!battle || ending) return
    if (!window.confirm('End this battle?')) return
    setEnding(true)
    try {
      await fetch(`/api/battles/${battle.id}`, { method: 'DELETE', credentials: 'include' })
      setBattle(null)
    } catch {
      alert('Failed to end battle.')
    } finally {
      setEnding(false)
    }
  }

  async function handleAddReinforcement(m: PendingMonster) {
    if (!battle || addingReinf) return
    setAddingReinf(true)

    const sorted = [...battle.participants].sort((a, b) => b.initiative - a.initiative)
    const currentActivePId = sorted[battle.activeIndex]?.id

    const newParticipant: BattleParticipant = {
      id: crypto.randomUUID(),
      name: m.name,
      displayName: m.displayName,
      participantType: 'monster',
      initiative: parseInt(m.initiative) || 0,
      currentHp: m.maxHp,
      maxHp: m.maxHp,
      ac: m.ac,
      saves: creatureSaves(m, m.saveBonuses),
      isAlive: true,
      typeName: m.typeName,
      speed: m.speed,
      attacks: m.attacks,
      features: m.features,
    }

    const newParticipants = [...battle.participants, newParticipant]
    const newSorted = [...newParticipants].sort((a, b) => b.initiative - a.initiative)

    let newActiveIndex = battle.activeIndex
    if (currentActivePId) {
      const idx = newSorted.findIndex(p => p.id === currentActivePId)
      if (idx !== -1) newActiveIndex = idx
    }

    try {
      const res = await fetch(`/api/battles/${battle.id}`, {
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...battle, participants: newParticipants, activeIndex: newActiveIndex }),
      })
      setBattle(await res.json())
      setReinfOpen(false)
    } catch {
      alert('Failed to add reinforcement.')
    } finally {
      setAddingReinf(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading) {
    return <div className="text-center py-16 text-gray-500 font-body">Loading…</div>
  }

  if (!battle && !inSetup) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-gray-500 font-body text-sm">No active battle for this campaign.</p>
        <button onClick={beginSetup}
          className="px-8 py-3 bg-crimson/80 border border-crimson text-white font-display text-sm rounded hover:bg-crimson transition-colors">
          ⚔ Start Battle
        </button>
      </div>
    )
  }

  // ── Setup ──────────────────────────────────────────────────────────────────
  if (inSetup) {
    const removedPlayers = allSetupPlayers.filter(p => !selectedPlayerIds.has(p.id))

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-gold text-lg">Battle Setup</h2>
          <button onClick={() => setInSetup(false)} className="text-gray-500 font-body text-sm hover:text-gray-300 transition-colors">Cancel</button>
        </div>

        {/* Players */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-sm text-gray-300">Players &amp; Companions — Set Initiative</h3>
            {removedPlayers.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setAddPlayerOpen(o => !o)}
                  className="text-xs font-display text-gold border border-gold/40 px-3 py-1 rounded hover:border-gold transition-colors"
                >
                  + Add Player
                </button>
                {addPlayerOpen && (
                  <div className="absolute right-0 top-full mt-1 z-10 bg-dark-surface border border-dark-border rounded shadow-xl min-w-[200px]">
                    {removedPlayers.map(p => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelectedPlayerIds(prev => new Set([...prev, p.id]))
                          if (removedPlayers.length === 1) setAddPlayerOpen(false)
                        }}
                        className="w-full text-left px-4 py-2.5 font-display text-sm text-gray-300 hover:bg-dark-card hover:text-white transition-colors"
                      >
                        {p.displayName}
                        {p.isCompanion && <span className="ml-1.5 text-gray-600 text-xs font-body">companion</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {selectedPlayerIds.size === 0 ? (
            <p className="text-gray-600 font-body text-sm text-center py-4 border border-dashed border-dark-border rounded">
              All players removed. Use "+ Add Player" to include them.
            </p>
          ) : (
            <div className="space-y-2">
              {allSetupPlayers.filter(p => selectedPlayerIds.has(p.id)).map(sp => (
                <div key={sp.id} className={`flex items-center gap-3 bg-dark-card border rounded px-4 py-3 ${sp.isCompanion ? 'border-indigo-900/40' : 'border-dark-border'}`}>
                  <div className="flex-1 min-w-0">
                    <span className="font-display text-sm text-white">{sp.displayName}</span>
                    {sp.isCompanion && (
                      <span className="ml-2 text-xs font-body text-indigo-400/70">companion of {sp.ownerName}</span>
                    )}
                    <div className="text-xs font-body text-gray-600 mt-0.5">HP {sp.hp}/{sp.maxHp} · AC {sp.ac}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-gray-500 font-body text-xs">Init</span>
                    <input
                      type="number"
                      value={playerInitiatives[sp.id] ?? ''}
                      onChange={e => setPlayerInitiatives(prev => ({ ...prev, [sp.id]: e.target.value }))}
                      className="w-14 bg-dark-bg border border-dark-border rounded px-2 py-1.5 text-white font-body text-sm text-center focus:outline-none focus:border-gold"
                      placeholder="0"
                    />
                    <button
                      onClick={() => setSelectedPlayerIds(prev => { const s = new Set(prev); s.delete(sp.id); return s })}
                      className="text-gray-600 hover:text-crimson-light transition-colors text-lg font-body leading-none"
                      title="Remove from battle"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending monsters */}
        {pendingMonsters.length > 0 && (
          <div>
            <h3 className="font-display text-sm text-gray-300 mb-3">Added Monsters</h3>
            <div className="space-y-2">
              {pendingMonsters.map(m => (
                <div key={m.tempId} className="flex items-center gap-3 bg-dark-card border border-crimson/20 rounded px-4 py-2.5">
                  <div className="flex-1">
                    <span className="font-display text-sm text-white">{m.displayName}</span>
                    <span className="ml-2 text-xs font-body text-gray-500">{m.typeName} · HP {m.maxHp} · AC {m.ac}</span>
                  </div>
                  <span className="text-xs text-gray-500 font-body shrink-0">Init {parseInt(m.initiative) || 0}</span>
                  <button
                    onClick={() => setPendingMonsters(prev => prev.filter(x => x.tempId !== m.tempId))}
                    className="text-gray-600 hover:text-crimson-light transition-colors text-lg font-body leading-none shrink-0"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Entity panel */}
        <div className="border border-dark-border rounded-lg overflow-hidden">
          <button
            onClick={() => setAddEntityOpen(o => !o)}
            className="w-full flex items-center justify-between px-4 py-3 bg-dark-card hover:bg-dark-surface transition-colors"
          >
            <span className="font-display text-sm text-gray-300">+ Add Monster</span>
            <span className="text-gray-500 text-xs">{addEntityOpen ? '▲' : '▼'}</span>
          </button>
          {addEntityOpen && (
            <EntityPicker
              creatures={creatures}
              onAdd={m => setPendingMonsters(prev => [...prev, m])}
              onCreatureCreated={c => setCreatures(prev => {
                const exists = prev.find(x => x.id === c.id)
                return exists ? prev.map(x => x.id === c.id ? c : x) : [...prev, c]
              })}
            />
          )}
        </div>

        <div className="pt-2">
          <button onClick={handleStartCombat} disabled={starting}
            className="px-6 py-2.5 bg-crimson/80 border border-crimson text-white font-display text-sm rounded hover:bg-crimson transition-colors disabled:opacity-50">
            {starting ? 'Starting…' : '⚔ Start Combat'}
          </button>
        </div>
      </div>
    )
  }

  // ── Active combat ──────────────────────────────────────────────────────────
  if (battle && battle.state === 'active') {
    const sorted = [...battle.participants].sort((a, b) => b.initiative - a.initiative)
    const slots = buildTurnSlots(sorted)
    const activeSlotIdx = slots.findIndex(s => s.firstIndex === battle.activeIndex)

    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-display text-gold text-lg">Active Combat</h2>
            <p className="text-gray-500 font-body text-sm">Round {battle.round}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={handleNextTurn} disabled={nextTurning}
              className="px-4 py-2 bg-dark-card border border-gold/60 text-gold font-display text-sm rounded hover:border-gold transition-colors disabled:opacity-50">
              {nextTurning ? '…' : 'Next Turn →'}
            </button>
            <button
              onClick={() => setReinfOpen(o => !o)}
              className={`px-4 py-2 font-display text-sm rounded border transition-colors ${reinfOpen ? 'border-gold/60 text-gold bg-dark-card' : 'border-dark-border text-gray-400 hover:border-gold/40 hover:text-gold'}`}
            >
              + Reinforcements
            </button>
            <button onClick={handleEndBattle} disabled={ending}
              className="px-4 py-2 border border-crimson/40 text-crimson-light/60 font-display text-sm rounded hover:border-crimson hover:text-crimson-light transition-colors disabled:opacity-50">
              End Battle
            </button>
          </div>
        </div>

        {/* Reinforcements panel */}
        {reinfOpen && (
          <div className="border border-gold/30 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 bg-dark-surface flex items-center justify-between">
              <span className="font-display text-sm text-gold">Reinforcements</span>
              {addingReinf && <span className="text-gray-500 font-body text-xs">Adding…</span>}
            </div>
            <EntityPicker
              creatures={creatures}
              onAdd={handleAddReinforcement}
              onCreatureCreated={c => setCreatures(prev => {
                const exists = prev.find(x => x.id === c.id)
                return exists ? prev.map(x => x.id === c.id ? c : x) : [...prev, c]
              })}
            />
          </div>
        )}

        {/* Turn slots */}
        <div className="space-y-3">
          {slots.map((slot, slotIdx) => {
            const isActive = slotIdx === activeSlotIdx
            if (slot.type === 'player-group') {
              return (
                <div key={`slot-${slot.firstIndex}`}
                  className={`rounded-lg border-2 overflow-hidden transition-all ${isActive ? 'border-blue-500/70 shadow-[0_0_12px_rgba(59,130,246,0.2)]' : 'border-dark-border'}`}>
                  <div className={`px-4 py-2 flex items-center gap-2 ${isActive ? 'bg-blue-900/20' : 'bg-dark-surface'}`}>
                    <span className={`text-xs font-display uppercase tracking-wide ${isActive ? 'text-blue-400' : 'text-gray-500'}`}>
                      {isActive ? '▶ Players\' Turn' : 'Players'}
                    </span>
                    <span className="text-gray-600 text-xs font-body">Init {slot.participants[0]?.initiative}</span>
                  </div>
                  <div className="divide-y divide-dark-border">
                    {slot.participants.map(p => (
                      <ParticipantRow key={p.id} participant={p}
                        hpInput={hpInputs[p.id] ?? { red: '', green: '' }}
                        updating={updatingHp === p.id}
                        onInputChange={(field, val) => setHpInputs(prev => ({ ...prev, [p.id]: { ...(prev[p.id] ?? { red: '', green: '' }), [field]: val } }))}
                        onUpdate={() => handleUpdateHP(p.id)}
                      />
                    ))}
                  </div>
                </div>
              )
            }
            const p = slot.participants[0]
            return (
              <div key={`slot-${slot.firstIndex}`}
                className={`rounded-lg border-2 transition-all ${isActive ? 'border-crimson/70 shadow-[0_0_12px_rgba(185,28,28,0.2)]' : 'border-dark-border'} ${!p.isAlive ? 'opacity-50' : ''}`}>
                <div className={`px-4 py-2 flex items-center gap-2 flex-wrap rounded-t-[6px] ${isActive ? 'bg-crimson/10' : 'bg-dark-surface'}`}>
                  <div className="relative group/name">
                    <span className={`text-xs font-display uppercase tracking-wide cursor-default ${isActive ? 'text-crimson-light' : 'text-gray-500'} ${p.features ? 'underline decoration-dotted decoration-gray-600' : ''}`}>
                      {isActive ? '▶ ' : ''}{p.name}
                    </span>
                    {p.features && (
                      <div className="absolute left-0 top-full mt-1 z-50 hidden group-hover/name:block w-[560px] max-h-[480px] overflow-y-auto bg-dark-bg border border-dark-border rounded-lg shadow-2xl p-5">
                        <pre className="text-xs font-body text-gray-300 whitespace-pre-wrap leading-relaxed">{p.features}</pre>
                      </div>
                    )}
                  </div>
                  {p.typeName && <span className="text-gray-500 text-xs font-body">{p.typeName}</span>}
                  {p.speed && <span className="text-gray-600 text-xs font-body">· {p.speed}</span>}
                  <span className="ml-auto text-gray-600 text-xs font-body">Init {p.initiative}</span>
                  {!p.isAlive && <span className="text-crimson-light text-xs font-display">DEAD</span>}
                </div>
                <div className="rounded-b-[6px] overflow-hidden">
                  <ParticipantRow participant={p}
                    hpInput={hpInputs[p.id] ?? { red: '', green: '' }}
                    updating={updatingHp === p.id}
                    onInputChange={(field, val) => setHpInputs(prev => ({ ...prev, [p.id]: { ...(prev[p.id] ?? { red: '', green: '' }), [field]: val } }))}
                    onUpdate={() => handleUpdateHP(p.id)}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex justify-center pt-2">
          <button onClick={handleNextTurn} disabled={nextTurning}
            className="px-8 py-2.5 bg-dark-card border border-gold/40 text-gold font-display text-sm rounded hover:border-gold hover:bg-dark-surface transition-colors disabled:opacity-50">
            {nextTurning ? '…' : 'Next Turn →'}
          </button>
        </div>
      </div>
    )
  }

  return <div className="text-center py-16 text-gray-500 font-body">Battle ended.</div>
}

// ── ParticipantRow ────────────────────────────────────────────────────────────

interface ParticipantRowProps {
  participant: BattleParticipant
  hpInput: { red: string; green: string }
  updating: boolean
  onInputChange: (field: 'red' | 'green', val: string) => void
  onUpdate: () => void
}

function ParticipantRow({ participant: p, hpInput, updating, onInputChange, onUpdate }: ParticipantRowProps) {
  const hpPct = p.maxHp > 0 ? p.currentHp / p.maxHp : 0
  const hpColor = hpPct > 0.5 ? 'text-green-400' : hpPct > 0.25 ? 'text-yellow-400' : 'text-crimson-light'

  return (
    <div className="px-4 py-3 bg-dark-card">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <div className="font-display text-sm text-white min-w-[120px]">
          {p.displayName}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`font-display text-sm ${hpColor}`}>{p.currentHp}</span>
          <span className="text-gray-600 text-xs font-body">/ {p.maxHp} HP</span>
          <div className="w-20"><HpBar current={p.currentHp} max={p.maxHp} /></div>
        </div>
        <div className="shrink-0">
          <span className="text-gold font-display text-sm">{p.ac}</span>
          <span className="text-gray-600 text-xs font-body ml-1">AC</span>
        </div>
        <div className="flex items-center gap-1.5 ml-auto shrink-0">
          <input type="number" min="0" value={hpInput.red} onChange={e => onInputChange('red', e.target.value)} placeholder="DMG"
            className="w-16 bg-crimson/10 border border-crimson/40 rounded px-2 py-1 text-crimson-light font-body text-xs text-center focus:outline-none focus:border-crimson placeholder-crimson/40" />
          <input type="number" min="0" value={hpInput.green} onChange={e => onInputChange('green', e.target.value)} placeholder="HEAL"
            className="w-16 bg-green-900/20 border border-green-700/40 rounded px-2 py-1 text-green-400 font-body text-xs text-center focus:outline-none focus:border-green-600 placeholder-green-900" />
          <button onClick={onUpdate} disabled={updating || (!hpInput.red && !hpInput.green)}
            className="px-3 py-1 bg-dark-surface border border-dark-border text-gray-300 font-display text-xs rounded hover:border-gold/40 hover:text-gold transition-colors disabled:opacity-40">
            {updating ? '…' : 'Update'}
          </button>
        </div>
      </div>
      <SavesRow saves={p.saves} />
      {p.participantType === 'monster' && p.attacks && p.attacks.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5">
          {p.attacks.map((a, i) => (
            <span key={i} className="text-[11px] font-body text-gray-500">
              <span className="text-gray-400">{a.name}</span>
              <span className="text-gold/70 ml-1">+{a.toHit}</span>
              <span className="text-gray-500 ml-1">{a.damage}</span>
              <span className="text-gray-600 ml-0.5">{a.damageType}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
