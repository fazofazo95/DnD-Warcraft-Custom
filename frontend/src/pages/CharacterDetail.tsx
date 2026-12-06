import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { Character, InventoryItem } from '../types/character'
import DMEditPanel from '../components/DMEditPanel'
import { ABILITY_NAMES, ABILITY_LABELS, modifier, modNum } from '../types/character'
import { useAuth } from '../contexts/AuthContext'
import { CLASSES } from '../data/classes'
import { ALL_SKILLS, SAVING_THROW_INFO } from '../data/skills'
import {
  emptySlots, initialSlotsFromCreation, getItemForSlot, getOptionsForSlot,
  itemStatLine, calculateACFromSlots, acBreakdownLines, acFeatBonus, SLOT_LABELS, ARMORS, WEAPONS,
  getArmorProfLabel, getWeaponProfLabel, canUseShield, isTwoHandedWeapon,
  WEAPON_TAG_DESCRIPTIONS,
  type EquipmentSlots, type SlotKey, type AnyItem, type BreakdownLine, type WeaponTag, type WeaponOption,
} from '../data/equipment'
import {
  formatClassLevels, MASTERY_WEAPONS,
  CLASS_LEVEL_FEATURES, SUBCLASS_LEVEL_FEATURES, SUBCLASS_REPLACED_FEATURES, getSpellSlotInfo,
} from '../data/levelFeatures'
import type { LevelFeatureDef } from '../data/levelFeatures'
import type { CharacterFeatures } from '../types/character'
import { getCombatStats, superiorityDiceInfo } from '../data/combatStats'
import { PREPARES_SPELLS } from '../data/classes'

const SLOT_ORDER: SlotKey[] = [
  'head', 'chest', 'gauntlets', 'boots', 'neck', 'ring1', 'ring2', 'melee', 'offhand', 'ranged',
]

function deriveSlots(c: Character): EquipmentSlots {
  const stored = c.equipmentSlots
  if (stored && Object.values(stored).some(v => v !== '')) {
    return { ...emptySlots(), ...stored }
  }
  return initialSlotsFromCreation(c.armorType, c.weapon, c.hasShield)
}

// ── Shared tooltip hook (works on hover AND tap) ──────────────────────────────

function useTooltip() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const touchRef = useRef(false)

  useEffect(() => {
    if (!open) return
    function onOutside(e: MouseEvent | TouchEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('touchstart', onOutside)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('touchstart', onOutside)
    }
  }, [open])

  const handlers = {
    onTouchStart: () => { touchRef.current = true; setOpen(o => !o) },
    onMouseEnter: () => { if (!touchRef.current) setOpen(true) },
    onMouseLeave: () => { if (!touchRef.current) setOpen(false) },
  }

  return { open, ref, handlers }
}

// ── Stat tooltip (numeric breakdown + optional description) ──────────────────

function StatTooltip({ children, lines, total, title, description, alignLeft }: {
  children: React.ReactNode
  lines: BreakdownLine[]
  total: string | number
  title: string
  description?: string
  alignLeft?: boolean
}) {
  const { open, ref, handlers } = useTooltip()

  return (
    <div ref={ref} className="relative cursor-help" {...handlers}>
      {children}
      {open && (
        <div className={`absolute bottom-full mb-2 z-50 ${alignLeft ? 'left-0' : 'left-1/2 -translate-x-1/2'}`}>
          <div className="bg-dark-surface border border-gold/40 rounded shadow-2xl px-3 py-2.5 font-body min-w-[220px] max-w-[280px]">
            <div className="text-gold font-display text-xs mb-2 pb-1.5 border-b border-dark-border">{title}</div>
            <div className="space-y-1">
              {lines.map((line, i) => (
                <div key={i} className="flex justify-between gap-6 text-xs">
                  <span className="text-gray-400">
                    {line.label}
                    {line.note && <span className="text-gray-600 ml-1 text-[10px]">({line.note})</span>}
                  </span>
                  <span className="text-gold font-display">{line.value}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-dark-border mt-2 pt-1.5 flex justify-between gap-6 text-xs">
              <span className="text-white font-display">Total</span>
              <span className="text-white font-display font-bold">{total}</span>
            </div>
            {description && (
              <p className="text-gray-500 text-[11px] leading-relaxed mt-2 pt-2 border-t border-dark-border">
                {description}
              </p>
            )}
          </div>
          <div className={`absolute top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gold/40 ${alignLeft ? 'left-4' : 'left-1/2 -translate-x-1/2'}`} />
        </div>
      )}
    </div>
  )
}

// ── Skill tooltip (description only, no numbers) ──────────────────────────────

function SkillTooltip({ children, name, description }: {
  children: React.ReactNode
  name: string
  description: string
}) {
  const { open, ref, handlers } = useTooltip()

  return (
    <div ref={ref} className="relative cursor-help" {...handlers}>
      {children}
      {open && (
        <div className="absolute bottom-full left-0 mb-2 z-50">
          <div className="bg-dark-surface border border-gold/40 rounded shadow-2xl px-3 py-2.5 font-body w-64">
            <div className="text-gold font-display text-xs mb-1.5 pb-1 border-b border-dark-border">{name}</div>
            <p className="text-gray-300 text-xs leading-relaxed">{description}</p>
          </div>
          <div className="absolute left-4 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gold/40" />
        </div>
      )}
    </div>
  )
}

// ── Feat tooltip (text) ───────────────────────────────────────────────────────

function FeatTooltip({ name, description }: { name: string; description: string }) {
  const { open, ref, handlers } = useTooltip()

  return (
    <div ref={ref} className="relative inline-block cursor-help" {...handlers}>
      <span className={`font-body text-sm border-b border-dotted transition-colors ${open ? 'text-white border-gold/60' : 'text-gray-200 border-gray-600'}`}>
        {name}
      </span>
      {open && description && (
        <div className="absolute bottom-full left-0 mb-2 z-50">
          <div className="bg-dark-surface border border-gold/40 rounded shadow-2xl px-3 py-2.5 font-body w-72">
            <div className="text-gold font-display text-xs mb-1.5 pb-1 border-b border-dark-border">{name}</div>
            <p className="text-gray-300 text-xs leading-relaxed">{description}</p>
          </div>
          <div className="absolute left-4 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gold/40" />
        </div>
      )}
    </div>
  )
}

const SPELL_LEVEL_ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th']

type SpellEntry = {
  name: string; level: number; school: string
  description: string; castingTime: string; range: string; duration: string; concentration: boolean
}

function SpellTooltip({ spell, isFree }: { spell: SpellEntry; isFree?: boolean }) {
  const { open, ref, handlers } = useTooltip()
  return (
    <div ref={ref} {...handlers} className="relative">
      <div className={`bg-dark-card border rounded px-3 py-2 cursor-help transition-colors ${open ? 'border-gold/60' : 'border-dark-border hover:border-gold/40'}`}>
        <div className="text-xs font-display text-white leading-tight">{spell.name}</div>
        <div className="text-[10px] font-body text-gold/60 mt-0.5">
          {spell.level === 0 ? 'Cantrip' : `${SPELL_LEVEL_ORDINALS[spell.level - 1]} Level`} · {spell.school}
          {spell.concentration && ' · Conc.'}
        </div>
        {isFree && (
          <div className="text-[10px] font-body text-green-400/80 mt-0.5">Free cast / Long Rest</div>
        )}
      </div>
      {open && (
        <div className="absolute bottom-full left-0 mb-2 z-50 w-72">
          <div className="bg-dark-surface border border-gold/40 rounded shadow-2xl px-3 py-3 font-body">
            <div className="text-gold font-display text-xs mb-1 pb-1 border-b border-dark-border">{spell.name}</div>
            <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[10px] text-gray-500 mb-2">
              <span>{spell.level === 0 ? 'Cantrip' : `${SPELL_LEVEL_ORDINALS[spell.level - 1]} Level`} · {spell.school}</span>
              <span>{spell.castingTime}</span>
              <span>Range: {spell.range}</span>
              <span>Duration: {spell.duration}</span>
              {spell.concentration && <span className="text-gold/50">Concentration</span>}
            </div>
            <p className="text-gray-300 text-xs leading-relaxed">{spell.description}</p>
          </div>
          <div className="absolute left-4 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gold/40" />
        </div>
      )}
    </div>
  )
}

function skipFeatureDisplay(name: string): boolean {
  const lname = name.toLowerCase()
  return lname === 'spellcasting' || lname === 'pact magic' || lname.startsWith('spellbook')
}

function resolveChoiceValue(
  feature: LevelFeatureDef,
  cls: string,
  charFeatures: CharacterFeatures,
): string | null {
  if (!feature.isChoice) return null

  // Features with explicit options (Divine Order, Primal Order, Pact Boon, etc.)
  if (feature.options) {
    return charFeatures.featureChoices?.[`${cls}:${feature.name}`] ?? null
  }

  const lname = feature.name.toLowerCase()
  if (lname.includes('fighting style')) {
    return charFeatures.fightingStyles?.[cls] ?? null
  }
  if (lname.includes('weapon mastery')) {
    const ms = charFeatures.weaponMasteries ?? []
    if (!ms.length) return null
    return ms.map(wid => {
      const def = MASTERY_WEAPONS.find(m => m.id === wid)
      return def ? `${def.name} (${def.mastery})` : wid
    }).join(', ')
  }
  if (lname.includes('invocation')) {
    const inv = charFeatures.invocations ?? []
    return inv.length > 0 ? inv.join(', ') : null
  }
  const sub = charFeatures.subclasses?.[cls]
  if (sub) return sub
  return null
}

// ── Slot card ─────────────────────────────────────────────────────────────────

const TAG_COLORS_DETAIL: Record<WeaponTag, string> = {
  'Two-Handed': 'bg-red-900/30 text-red-300 border-red-700/40',
  'Versatile':  'bg-teal-900/30 text-teal-300 border-teal-700/40',
  'Finesse':    'bg-purple-900/30 text-purple-300 border-purple-700/40',
  'Light':      'bg-sky-900/30 text-sky-300 border-sky-700/40',
  'Heavy':      'bg-orange-900/30 text-orange-300 border-orange-700/40',
  'Thrown':     'bg-yellow-900/30 text-yellow-300 border-yellow-700/40',
  'Loading':    'bg-gray-800 text-gray-400 border-gray-600/40',
  'Reach':      'bg-indigo-900/30 text-indigo-300 border-indigo-700/40',
  'Ammunition': 'bg-gray-800 text-gray-400 border-gray-600/40',
}

function WeaponTagBadge({ tag }: { tag: WeaponTag }) {
  const [show, setShow] = useState(false)
  return (
    <span className="relative inline-block" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <span className={`inline-block px-1 py-0.5 rounded border text-[9px] font-display cursor-default ${TAG_COLORS_DETAIL[tag]}`}>
        {tag}
      </span>
      {show && (
        <span className="absolute bottom-full left-0 mb-1 z-50 w-48 bg-dark-bg border border-gold/30 rounded px-2 py-1.5 text-xs font-body text-gray-300 leading-relaxed shadow-xl pointer-events-none">
          <span className="font-display text-gold block mb-0.5">{tag}</span>
          {WEAPON_TAG_DESCRIPTIONS[tag]}
        </span>
      )}
    </span>
  )
}

function SlotCard({ slotKey, itemId, meleeItemId, className, featureChoices, feats, editing, onEdit, onSelect, onClear, inventory }: {
  slotKey: SlotKey
  itemId: string
  meleeItemId?: string
  className: string
  featureChoices?: Record<string, string>
  feats?: string[]
  editing: boolean
  onEdit: () => void
  onSelect: (id: string) => void
  onClear: () => void
  inventory?: InventoryItem[]
}) {
  const item = getItemForSlot(slotKey, itemId, inventory)
  let options = getOptionsForSlot(slotKey, className, featureChoices, feats, inventory)

  // Block shield if a two-handed weapon is in the melee slot
  if (slotKey === 'offhand' && meleeItemId) {
    const meleeWeapon = getItemForSlot('melee', meleeItemId, inventory)
    if (meleeWeapon && 'tags' in meleeWeapon && isTwoHandedWeapon(meleeWeapon as WeaponOption)) {
      options = []
    }
  }

  const hasOptions = options.length > 0
  const shieldBlockedByTwoHanded = slotKey === 'offhand' && meleeItemId
    ? (() => {
        const w = getItemForSlot('melee', meleeItemId, inventory)
        return w && 'tags' in w ? isTwoHandedWeapon(w as WeaponOption) : false
      })()
    : false

  return (
    <div className={`border rounded bg-dark-card transition-colors ${editing ? 'border-gold/60' : 'border-dark-border'}`}>
      <div className="px-3 py-2 border-b border-dark-border flex items-center justify-between">
        <span className="text-gray-500 font-display text-xs uppercase tracking-wide">{SLOT_LABELS[slotKey]}</span>
        {hasOptions && (
          <button onClick={onEdit} className="text-xs text-gray-600 hover:text-gold transition-colors font-body">
            {editing ? 'cancel' : 'change'}
          </button>
        )}
      </div>
      {shieldBlockedByTwoHanded && !editing ? (
        <div className="px-3 py-2.5">
          <div className="text-xs font-body text-gray-600 italic">Cannot equip shield with a Two-Handed weapon.</div>
        </div>
      ) : editing ? (
        <div className="p-2 space-y-1">
          <button onClick={onClear} className="w-full text-left px-2 py-1.5 rounded text-xs font-body text-gray-500 hover:bg-dark-surface hover:text-amber-300 transition-colors">
            Unequip → Inventory
          </button>
          {options.map(opt => {
            const weaponOpt = (slotKey === 'melee' || slotKey === 'ranged') ? (opt as WeaponOption) : null
            return (
              <button key={opt.id} onClick={() => onSelect(opt.id)} className="w-full text-left px-2 py-1.5 rounded text-xs font-body text-gray-300 hover:bg-dark-surface hover:text-white transition-colors">
                <span className="font-medium">{opt.name}</span>
                <span className="text-gray-500 ml-2">{itemStatLine(slotKey, opt)}</span>
                {weaponOpt && weaponOpt.tags.length > 0 && (
                  <span className="ml-2 inline-flex flex-wrap gap-0.5" onClick={e => e.stopPropagation()}>
                    {weaponOpt.tags.map(tag => <WeaponTagBadge key={tag} tag={tag} />)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      ) : item ? (
        <div className="px-3 py-2.5">
          <div className="text-sm font-display text-white">{item.name}</div>
          <div className="text-xs font-body text-gold mt-0.5">{itemStatLine(slotKey, item)}</div>
          {(slotKey === 'melee' || slotKey === 'ranged') && 'tags' in item && (item as WeaponOption).tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {(item as WeaponOption).tags.map(tag => <WeaponTagBadge key={tag} tag={tag} />)}
            </div>
          )}
          {'description' in item && (
            <div className="text-xs font-body text-gray-500 mt-1 leading-relaxed">
              {(item as AnyItem & { description: string }).description}
            </div>
          )}
        </div>
      ) : (
        <div className="px-3 py-2.5">
          <div className="text-xs font-body text-gray-600 italic">
            {hasOptions ? '— Empty —' : shieldBlockedByTwoHanded ? 'Cannot equip shield with a Two-Handed weapon.' : '— No items available —'}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CharacterDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [character, setCharacter] = useState<Character | null>(null)
  const [loading, setLoading] = useState(true)
  const [slots, setSlots] = useState<EquipmentSlots>(emptySlots())
  const [editingSlot, setEditingSlot] = useState<SlotKey | null>(null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [featDescriptions, setFeatDescriptions] = useState<Record<string, string>>({})
  const [spellMap, setSpellMap] = useState<Record<string, {
    name: string; level: number; school: string
    description: string; castingTime: string; range: string; duration: string; concentration: boolean
  }>>({})
  const [showLevelUpPopup, setShowLevelUpPopup] = useState(false)
  const [raceMap, setRaceMap] = useState<Record<string, { size: string; speed: number; darkvision?: number; description: string; faction: string; traits: { name: string; description: string }[]; lineages?: { name: string; description: string }[] }>>({})
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [gold, setGold] = useState(0)
  const [selectedInvId, setSelectedInvId] = useState<string | null>(null)
  const [dmEditOpen, setDmEditOpen] = useState(false)
  const [grantingLevel, setGrantingLevel] = useState(false)
  const [resting, setResting] = useState(false)
  const [prepareSpellsOpen, setPrepareSpellsOpen] = useState(false)
  const [prepareSelected, setPrepareSelected] = useState<string[]>([])
  const [prepareSaving, setPrepareSaving] = useState(false)
  const [maneuverDescriptions, setManeuverDescriptions] = useState<Record<string, string>>({})

  async function load() {
    setLoading(true)
    try {
      const [charRes, featsRes, spellsRes, racesRes, maneuversRes] = await Promise.all([
        fetch(`/api/characters/${id}`, { credentials: 'include' }),
        fetch('/api/feats'),
        fetch('/api/spells'),
        fetch('/api/races'),
        fetch('/api/maneuvers'),
      ])
      if (!charRes.ok) { navigate('/characters'); return }
      const data: Character = await charRes.json()
      setCharacter(data)
      setSlots(deriveSlots(data))
      setInventory(data.inventory ?? [])
      setGold(data.gold ?? 0)
      if (featsRes.ok) {
        const feats: { name: string; description: string }[] = await featsRes.json()
        const map: Record<string, string> = {}
        for (const f of feats) map[f.name] = f.description
        setFeatDescriptions(map)
      }
      if (spellsRes.ok) {
        const sp: {
          id: string; name: string; level: number; school: string
          description: string; castingTime: string; range: string; duration: string; concentration: boolean
        }[] = await spellsRes.json()
        const sm: typeof spellMap = {}
        for (const s of sp) sm[s.id] = { name: s.name, level: s.level, school: s.school, description: s.description, castingTime: s.castingTime, range: s.range, duration: s.duration, concentration: s.concentration }
        setSpellMap(sm)
      }
      if (racesRes.ok) {
        const raceList: { name: string; size: string; speed: number; darkvision?: number; description: string; faction: string; traits: { name: string; description: string }[]; lineages?: { name: string; description: string }[] }[] = await racesRes.json()
        const rm: typeof raceMap = {}
        for (const r of raceList) rm[r.name] = r
        setRaceMap(rm)
      }
      if (maneuversRes.ok) {
        const ms: { id: string; name: string; description: string }[] = await maneuversRes.json()
        const mm: Record<string, string> = {}
        for (const m of ms) mm[m.name] = m.description
        setManeuverDescriptions(mm)
      }
    } catch {
      navigate('/characters')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  useEffect(() => {
    if (!showLevelUpPopup) return
    function close(e: MouseEvent) {
      const target = e.target as Element
      if (!target.closest('[data-levelup-popup]')) setShowLevelUpPopup(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [showLevelUpPopup])

  function genInvId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  }

  function slotItemToInventory(slotKey: SlotKey, itemId: string): InventoryItem | null {
    if (!itemId) return null
    if (slotKey === 'chest') {
      const armor = ARMORS.find(a => a.id === itemId)
      if (!armor) return null
      return { id: genInvId(), name: armor.name, itemType: 'armor', refId: itemId, slotKey: 'chest', quantity: 1 }
    }
    if (slotKey === 'offhand' && itemId === 'shield') {
      return { id: genInvId(), name: 'Shield', itemType: 'shield', refId: 'shield', slotKey: 'offhand', quantity: 1 }
    }
    if (slotKey === 'melee' || slotKey === 'ranged') {
      const weapon = WEAPONS.find(w => w.id === itemId)
      if (weapon) return { id: genInvId(), name: weapon.name, itemType: 'weapon', refId: itemId, slotKey, quantity: 1 }
      // Check if it's a custom weapon already in inventory — return as-is (re-add it)
      const customInv = inventory.find(i => i.id === itemId && i.customWeapon)
      if (customInv) return { ...customInv, id: genInvId() }
      return null
    }
    return null
  }

  function handleSelect(slotKey: SlotKey, itemId: string) {
    setSlots(prev => {
      const next = { ...prev, [slotKey]: itemId }
      if (slotKey === 'melee') {
        const resolved = WEAPONS.find(x => x.id === itemId) ?? (inventory.find(i => i.id === itemId && i.customWeapon) ? { tags: inventory.find(i => i.id === itemId)!.customWeapon!.tags } as WeaponOption : undefined)
        const w = resolved
        if (w && isTwoHandedWeapon(w as WeaponOption) && prev.offhand) {
          // Shield force-unequipped → move to inventory
          const shieldInv = slotItemToInventory('offhand', prev.offhand)
          if (shieldInv) setInventory(inv => [...inv, shieldInv])
          next.offhand = ''
        }
      }
      return next
    })
    setEditingSlot(null)
    setDirty(true)
  }

  function handleUnequip(slotKey: SlotKey) {
    setSlots(prev => {
      const itemId = prev[slotKey]
      if (itemId) {
        const invItem = slotItemToInventory(slotKey, itemId)
        if (invItem) setInventory(inv => [...inv, invItem])
      }
      return { ...prev, [slotKey]: '' }
    })
    setEditingSlot(null)
    setDirty(true)
  }

  function handleEquipFromInventory(invItem: InventoryItem) {
    if (!invItem.slotKey) return
    // For custom weapons, equip using the item's own id; for standard items use refId
    const slotId = invItem.customWeapon ? invItem.id : invItem.refId
    if (!slotId) return
    const slotKey = invItem.slotKey as SlotKey
    setSlots(prev => {
      const newSlots = { ...prev, [slotKey]: slotId }
      // If a two-handed weapon, also clear shield and send to inventory
      if (invItem.itemType === 'weapon') {
        const w = invItem.customWeapon ? { tags: invItem.customWeapon.tags } : WEAPONS.find(x => x.id === invItem.refId)
        if (w && w.tags.includes('Two-Handed') && prev.offhand) {
          const shieldInv = slotItemToInventory('offhand', prev.offhand)
          if (shieldInv) setInventory(inv => inv
            .filter(i => i.id !== invItem.id)
            .concat(shieldInv)
          )
          newSlots.offhand = ''
          return newSlots
        }
      }
      // Move old slot item to inventory (in the same setState batch via functional update)
      const oldItemId = prev[slotKey]
      if (oldItemId) {
        const displaced = slotItemToInventory(slotKey, oldItemId)
        setInventory(inv => inv.filter(i => i.id !== invItem.id).concat(displaced ? [displaced] : []))
      } else {
        setInventory(inv => inv.filter(i => i.id !== invItem.id))
      }
      return newSlots
    })
    setSelectedInvId(null)
    setDirty(true)
  }

  async function doRest(type: 'long' | 'short') {
    if (!character) return
    setResting(true)
    try {
      const res = await fetch(`/api/characters/${id}/${type}-rest`, {
        method: 'POST', credentials: 'include',
      })
      if (res.ok) {
        const updated: Character = await res.json()
        setCharacter(updated)
        setInventory(updated.inventory ?? [])
        setGold(updated.gold ?? 0)
      }
    } finally {
      setResting(false)
    }
  }

  async function submitPreparedSpells() {
    if (!character) return
    setPrepareSaving(true)
    try {
      const res = await fetch(`/api/characters/${id}/prepare-spells`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ preparedSpells: prepareSelected }),
      })
      if (res.ok) {
        const updated: Character = await res.json()
        setCharacter(updated)
        setPrepareSpellsOpen(false)
      }
    } finally {
      setPrepareSaving(false)
    }
  }

  async function toggleGrantLevelUp() {
    if (!character) return
    setGrantingLevel(true)
    try {
      const next = !character.levelUpGranted
      await fetch(`/api/characters/${id}/grant-levelup`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ granted: next }),
      })
      setCharacter(prev => prev ? { ...prev, levelUpGranted: next } : prev)
    } finally {
      setGrantingLevel(false)
    }
  }

  async function saveEquipment() {
    if (!character) return
    setSaving(true)
    const scores = { str: character.str, dex: character.dex, con: character.con, int: character.int, wis: character.wis, cha: character.cha }
    const ac = calculateACFromSlots(slots, scores, character.class, character.characterFeatures.fightingStyles, [character.feat, character.feat2].filter(Boolean))
    try {
      await fetch(`/api/characters/${id}/equipment`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ equipmentSlots: slots, ac, inventory, gold }),
      })
      setCharacter(prev => prev ? { ...prev, ac, equipmentSlots: slots, inventory, gold } : prev)
      setDirty(false)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center">
      <p className="text-gray-500 font-body">Loading...</p>
    </div>
  )
  if (!character) return null

  const scores = { str: character.str, dex: character.dex, con: character.con, int: character.int, wis: character.wis, cha: character.cha }
  const allFeats = [character.feat, character.feat2, ...(character.characterFeatures.levelFeats ?? []), ...(character.characterFeatures.dmFeats ?? [])].filter(Boolean)
  const liveAC = calculateACFromSlots(slots, scores, character.class, character.characterFeatures.fightingStyles, allFeats)
  const acLines = acBreakdownLines(slots, scores, character.class, character.characterFeatures.fightingStyles, allFeats)

  const classData = CLASSES.find(c => c.name === character.class)
  const hitDie = classData?.hitDie ?? 8
  const conMod = modNum(scores.con)
  const hpLines: BreakdownLine[] = [
    { label: `d${hitDie} max (Lv 1)`, value: `${hitDie}` },
    { label: `CON mod (${scores.con})`, value: conMod >= 0 ? `+${conMod}` : `${conMod}` },
  ]

  const classLevelLines: BreakdownLine[] = Object.entries(character.classLevels ?? { [character.class]: character.level })
    .map(([cls, lv]) => ({ label: cls, value: `Lv ${lv}` }))

  function savingThrowVal(ab: keyof typeof scores): number {
    const mod = modNum(scores[ab])
    const proficient = character!.savingThrowProficiencies?.includes(ab)
    return mod + (proficient ? character!.proficiencyBonus : 0)
  }

  const canEdit = !!character.dmCanEdit || user?.id === character.userId
  const combatStats = getCombatStats(character, slots, inventory)
  const isBattleMaster = Object.values(character.characterFeatures?.subclasses ?? {}).includes('Battle Master')
  const sdInfo = isBattleMaster ? superiorityDiceInfo(character.level) : null
  const sdRemaining = character.characterFeatures?.superiorityDiceRemaining ?? 0
  const sdMax = character.characterFeatures?.superiorityDiceMax ?? (sdInfo?.count ?? 0)

  const profSet = new Set(character.skillProficiencies ?? [])
  const chestArmor = ARMORS.find(a => a.id === slots.chest)
  const armorName = chestArmor ? chestArmor.name : 'Unarmored'

  const characterFeats = [character.feat, character.feat2].filter(Boolean)

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <div className="border-b border-dark-border bg-dark-surface px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display text-white">
              {character.name}{character.lastName ? ` ${character.lastName}` : ''}
            </h1>
            <p className="text-gold font-body text-sm mt-0.5">
              {formatClassLevels(character.classLevels ?? { [character.class]: character.level })}
              {' (Lv '}{character.level}{') · '}
              {character.species}{character.lineage ? ` (${character.lineage})` : ''}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {character.dmCanEdit && (
              <>
                <button
                  onClick={toggleGrantLevelUp}
                  disabled={grantingLevel}
                  className={`px-4 py-2 rounded font-display text-sm transition-colors disabled:opacity-50 ${
                    character.levelUpGranted
                      ? 'bg-green-900/40 border border-green-600/50 text-green-400 hover:bg-green-900/60'
                      : 'bg-dark-card border border-dark-border text-gray-400 hover:border-gold/40 hover:text-gold'
                  }`}
                >
                  {character.levelUpGranted ? '✓ Level Up Granted' : 'Grant Level Up'}
                </button>
                <button
                  onClick={() => setDmEditOpen(true)}
                  className="px-4 py-2 bg-dark-card border border-gold/40 text-gold rounded font-display text-sm hover:border-gold hover:bg-dark-surface transition-colors"
                >
                  ✏ Edit Mode
                </button>
              </>
            )}
            {canEdit && (
              <>
                <button
                  onClick={() => doRest('short')}
                  disabled={resting}
                  className="px-4 py-2 bg-dark-card border border-dark-border text-sky-300 rounded font-display text-sm hover:border-sky-500/50 hover:bg-dark-surface transition-colors disabled:opacity-50"
                >
                  {resting ? '…' : 'Short Rest'}
                </button>
                <button
                  onClick={() => doRest('long')}
                  disabled={resting}
                  className="px-4 py-2 bg-dark-card border border-dark-border text-indigo-300 rounded font-display text-sm hover:border-indigo-500/50 hover:bg-dark-surface transition-colors disabled:opacity-50"
                >
                  {resting ? '…' : 'Long Rest'}
                </button>
              </>
            )}
            {canEdit && character.levelUpGranted && <div className="relative" data-levelup-popup>
              <button
                onClick={() => setShowLevelUpPopup(p => !p)}
                className="px-4 py-2 bg-gold/90 text-dark-bg rounded font-display text-sm hover:bg-gold transition-colors"
              >
                Level Up ↑
              </button>
              {showLevelUpPopup && character && (
                <div className="absolute right-0 top-full mt-2 z-50 w-56 bg-dark-surface border border-gold/40 rounded shadow-2xl py-2">
                  <div className="px-3 pb-1 mb-1 border-b border-dark-border">
                    <span className="text-gray-500 font-display text-xs uppercase tracking-wide">Level up class</span>
                  </div>
                  {Object.entries(character.classLevels ?? { [character.class]: character.level }).map(([cls, lv]) => (
                    <button
                      key={cls}
                      onClick={() => { setShowLevelUpPopup(false); navigate(`/characters/${id}/levelup?class=${encodeURIComponent(cls)}`) }}
                      className="w-full text-left px-3 py-2 hover:bg-dark-card transition-colors flex justify-between items-center"
                    >
                      <span className="font-display text-sm text-white">{cls}</span>
                      <span className="text-xs text-gold font-body">Lv {lv} → {lv + 1}</span>
                    </button>
                  ))}
                  <div className="border-t border-dark-border mt-1 pt-1">
                    <button
                      onClick={() => { setShowLevelUpPopup(false); navigate(`/characters/${id}/levelup`) }}
                      className="w-full text-left px-3 py-2 hover:bg-dark-card transition-colors"
                    >
                      <span className="font-body text-xs text-gray-400">+ Multiclass into new class</span>
                    </button>
                  </div>
                </div>
              )}
            </div>}
            <button onClick={() => navigate('/characters')} className="text-gray-400 hover:text-white font-body text-sm transition-colors">
              ← All Characters
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Core stats */}
        <div className="flex flex-wrap gap-3">
          <StatTooltip title="Armor Class" lines={acLines} total={liveAC}>
            <div className="bg-dark-card border border-dark-border rounded px-5 py-3 text-center min-w-[72px] hover:border-gold/40 transition-colors">
              <div className="text-gray-500 font-display text-xs mb-0.5">AC</div>
              <div className="text-white font-display text-2xl">{liveAC}</div>
              <div className="text-gray-600 font-body text-[10px] mt-0.5">{armorName}</div>
            </div>
          </StatTooltip>

          <StatTooltip title="Hit Points" lines={hpLines} total={character.hp}>
            <div className="bg-dark-card border border-dark-border rounded px-5 py-3 text-center min-w-[72px] hover:border-gold/40 transition-colors">
              <div className="text-gray-500 font-display text-xs mb-0.5">HP</div>
              <div className="text-white font-display text-2xl">{character.hp}</div>
              <div className="text-gray-600 font-body text-[10px] mt-0.5">d{hitDie} + CON</div>
            </div>
          </StatTooltip>

          <div className="bg-dark-card border border-dark-border rounded px-5 py-3 text-center min-w-[72px]">
            <div className="text-gray-500 font-display text-xs mb-0.5">Prof.</div>
            <div className="text-white font-display text-2xl">+{character.proficiencyBonus}</div>
          </div>

          <StatTooltip title="Class Level" lines={classLevelLines} total={`Level ${character.level}`}>
            <div className="bg-dark-card border border-dark-border rounded px-5 py-3 text-center min-w-[72px] hover:border-gold/40 transition-colors">
              <div className="text-gray-500 font-display text-xs mb-0.5">Level</div>
              <div className="text-white font-display text-2xl">{character.level}</div>
              <div className="text-gray-600 font-body text-[10px] mt-0.5">
                {formatClassLevels(character.classLevels ?? { [character.class]: character.level })}
              </div>
            </div>
          </StatTooltip>
        </div>

        {/* Prepare Spells banner */}
        {character.characterFeatures.needsPrepareSpells && PREPARES_SPELLS.has(character.class) && (
          <div className="flex items-center justify-between bg-amber-900/20 border border-amber-600/40 rounded px-4 py-3">
            <div>
              <span className="text-amber-400 font-display text-sm">Spell Preparation Required</span>
              <p className="text-amber-200/60 font-body text-xs mt-0.5">Long rest complete — select which spells to prepare.</p>
            </div>
            <button
              onClick={() => { setPrepareSelected(character.characterFeatures.preparedSpells ?? []); setPrepareSpellsOpen(true) }}
              className="px-4 py-2 bg-amber-800/40 border border-amber-500/50 text-amber-300 rounded font-display text-sm hover:bg-amber-800/60 transition-colors"
            >
              Prepare Spells
            </button>
          </div>
        )}

        {/* Combat Stats */}
        {(combatStats.weapons.length > 0 || combatStats.spellAttack) && (
          <div>
            <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">Combat</h2>
            <div className="bg-dark-card border border-dark-border rounded divide-y divide-dark-border">
              {combatStats.weapons.map((line, i) => (
                <div key={i} className="px-4 py-2.5 flex items-start gap-4 flex-wrap">
                  <span className="font-display text-sm text-white min-w-[120px]">{line.label}</span>
                  <div className="flex gap-6 flex-wrap text-xs font-body">
                    <div>
                      <span className="text-gray-500 mr-1">Attack</span>
                      <span className="text-gold font-display">{line.attack}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 mr-1">Damage</span>
                      <span className="text-crimson-light font-display">{line.damage}</span>
                    </div>
                    {line.note && (
                      <span className="text-gray-600 italic">{line.note}</span>
                    )}
                  </div>
                </div>
              ))}
              {combatStats.spellAttack && (() => {
                const spellAbilityKey = combatStats.spellAbility?.toLowerCase() as keyof typeof scores | undefined
                const spellMod = spellAbilityKey ? modNum(scores[spellAbilityKey]) : 0
                const prof = character.proficiencyBonus
                return (
                  <div className="px-4 py-2.5 flex items-start gap-4 flex-wrap">
                    <span className="font-display text-sm text-white min-w-[120px]">Spell</span>
                    <div className="flex gap-6 flex-wrap text-xs font-body">
                      <div>
                        <span className="text-gray-500 mr-1">Attack</span>
                        <span className="text-gold font-display">1d20 {combatStats.spellAttack}</span>
                        <span className="text-gray-600 ml-1">(Prof {prof >= 0 ? `+${prof}` : prof} + {combatStats.spellAbility} {spellMod >= 0 ? `+${spellMod}` : spellMod})</span>
                      </div>
                      <div>
                        <span className="text-gray-500 mr-1">Save DC</span>
                        <span className="text-purple-300 font-display">{combatStats.spellSaveDC}</span>
                        <span className="text-gray-600 ml-1">(8 + {prof} + {spellMod >= 0 ? spellMod : spellMod} {combatStats.spellAbility})</span>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
          </div>
        )}

        {/* Battle Master — Superiority Dice */}
        {isBattleMaster && sdInfo && (
          <div>
            <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">Battle Master</h2>
            <div className="bg-dark-card border border-dark-border rounded p-4 space-y-3">
              <div className="flex items-center gap-4">
                <div>
                  <div className="text-gray-500 font-display text-xs uppercase tracking-wide mb-1">Superiority Dice</div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">
                      {Array.from({ length: sdMax }, (_, i) => (
                        <span key={i} className={`text-lg leading-none ${i < sdRemaining ? 'text-gold' : 'text-gray-700'}`}>●</span>
                      ))}
                    </div>
                    <span className="text-gray-400 font-display text-sm">{sdRemaining}/{sdMax} d{sdInfo.dieSize}</span>
                  </div>
                  <div className="text-gray-600 font-body text-xs mt-1">Recharge on Short or Long Rest</div>
                </div>
              </div>
              {(character.characterFeatures.maneuvers ?? []).length > 0 && (
                <div>
                  <div className="text-gray-500 font-display text-xs uppercase tracking-wide mb-2">Maneuvers Known</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(character.characterFeatures.maneuvers ?? []).map(m => (
                      <div key={m} className="group relative">
                        <span className="px-2 py-0.5 bg-dark-surface border border-dark-border rounded text-xs font-display text-gray-300 cursor-help hover:border-gold/40 transition-colors">
                          {m}
                        </span>
                        {maneuverDescriptions[m] && (
                          <div className="absolute bottom-full mb-1.5 left-0 z-50 w-64 bg-dark-surface border border-gold/40 rounded shadow-2xl px-3 py-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
                            <div className="text-gold font-display text-xs mb-1">{m}</div>
                            <p className="text-xs font-body text-gray-400 leading-relaxed">{maneuverDescriptions[m]}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main layout: stats + skills left, equipment right */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Left column */}
          <div className="space-y-6">

            {/* Ability scores */}
            <div>
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">Ability Scores</h2>
              <div className="grid grid-cols-6 gap-2">
                {ABILITY_NAMES.map(ab => (
                  <div key={ab} className="text-center bg-dark-card border border-dark-border rounded py-2">
                    <div className="text-gray-500 font-display text-xs">{ab.toUpperCase()}</div>
                    <div className="text-white text-lg font-display">{scores[ab]}</div>
                    <div className="text-gold text-xs font-body">{modifier(scores[ab])}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Saving throws */}
            <div>
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">Saving Throws</h2>
              <div className="grid grid-cols-3 gap-1.5">
                {ABILITY_NAMES.map(ab => {
                  const proficient = character.savingThrowProficiencies?.includes(ab)
                  const val = savingThrowVal(ab)
                  const abilityMod = modNum(scores[ab])
                  const info = SAVING_THROW_INFO[ab]
                  const saveLines: BreakdownLine[] = [
                    { label: `${ABILITY_LABELS[ab]} mod (${scores[ab]})`, value: abilityMod >= 0 ? `+${abilityMod}` : `${abilityMod}` },
                    ...(proficient ? [{ label: 'Proficiency bonus', value: `+${character.proficiencyBonus}` }] : []),
                  ]
                  return (
                    <StatTooltip
                      key={ab}
                      title={`${info.label} Save`}
                      lines={saveLines}
                      total={val >= 0 ? `+${val}` : `${val}`}
                      description={info.description}
                      alignLeft
                    >
                      <div className={`text-center rounded py-2 border cursor-help transition-colors ${proficient ? 'bg-gold/10 border-gold/40 hover:border-gold/70' : 'bg-dark-card border-dark-border hover:border-gray-600'}`}>
                        <div className={`font-display text-xs ${proficient ? 'text-gold' : 'text-gray-500'}`}>
                          {ABILITY_LABELS[ab].slice(0, 3).toUpperCase()}
                        </div>
                        <div className={`font-display text-sm ${proficient ? 'text-gold' : 'text-gray-300'}`}>
                          {val >= 0 ? `+${val}` : val}
                        </div>
                        {proficient && <div className="text-gold text-xs">●</div>}
                      </div>
                    </StatTooltip>
                  )
                })}
              </div>
            </div>

            {/* All 18 skills */}
            <div>
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">Skills</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                {ALL_SKILLS.map(skill => {
                  const proficient = profSet.has(skill.name)
                  const abilityMod = modNum(scores[skill.ability])
                  const bonus = abilityMod + (proficient ? character.proficiencyBonus : 0)
                  const bonusStr = bonus >= 0 ? `+${bonus}` : `${bonus}`

                  return (
                    <SkillTooltip key={skill.name} name={skill.name} description={skill.description}>
                      <div className={`flex items-center gap-1.5 py-1 px-1.5 rounded ${proficient ? 'bg-gold/5' : ''}`}>
                        <span className={`text-[10px] leading-none ${proficient ? 'text-gold' : 'text-gray-700'}`}>●</span>
                        <span className={`flex-1 text-xs font-body truncate ${proficient ? 'text-gray-200' : 'text-gray-500'}`}>
                          {skill.name}
                        </span>
                        <span className="text-gray-600 font-display text-[10px] uppercase">{skill.ability}</span>
                        <span className={`text-xs font-display w-6 text-right ${proficient ? 'text-gold' : 'text-gray-500'}`}>
                          {bonusStr}
                        </span>
                      </div>
                    </SkillTooltip>
                  )
                })}
              </div>
            </div>

            {/* Feats */}
            {characterFeats.length > 0 && (
              <div>
                <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">
                  Origin Feat{characterFeats.length > 1 ? 's' : ''}
                </h2>
                <div className="space-y-2">
                  {characterFeats.map(feat => (
                    <div key={feat} className="flex items-start gap-2">
                      <span className="text-gold text-xs mt-0.5">◆</span>
                      <FeatTooltip
                        name={feat}
                        description={featDescriptions[feat] ?? ''}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Background story */}
            {character.backgroundStory && (
              <div>
                <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-2">Background</h2>
                <p className="text-gray-300 font-body text-sm leading-relaxed whitespace-pre-line bg-dark-card border border-dark-border rounded px-4 py-3">
                  {character.backgroundStory}
                </p>
              </div>
            )}
          </div>

          {/* Right column — Equipment */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest">Equipment</h2>
              {dirty && canEdit && (
                <button
                  onClick={saveEquipment}
                  disabled={saving}
                  className="px-4 py-1.5 bg-gold/90 text-dark-bg rounded font-display text-xs hover:bg-gold transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              )}
            </div>

            <div className="space-y-2">
              {SLOT_ORDER.map(slotKey => (
                <SlotCard
                  key={slotKey}
                  slotKey={slotKey}
                  itemId={slots[slotKey]}
                  meleeItemId={slots.melee}
                  className={character.class}
                  featureChoices={character.characterFeatures?.featureChoices ?? {}}
                  feats={[character.feat, character.feat2].filter(Boolean)}
                  editing={canEdit && editingSlot === slotKey}
                  onEdit={() => canEdit && setEditingSlot(editingSlot === slotKey ? null : slotKey)}
                  onSelect={(itemId) => handleSelect(slotKey, itemId)}
                  onClear={() => handleUnequip(slotKey)}
                  inventory={inventory}
                />
              ))}
            </div>

            {dirty && canEdit && (
              <p className="text-xs text-gold/70 font-body mt-3">Unsaved changes — AC showing as {liveAC}</p>
            )}
          </div>
        </div>

        {/* Inventory */}
        <div>
          <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">Inventory</h2>
          <div className="bg-dark-card border border-dark-border rounded divide-y divide-dark-border">
            {inventory.length === 0 && (
              <div className="px-4 py-3 text-xs font-body text-gray-600 italic">No items in inventory.</div>
            )}
            {inventory.map(item => {
              const isSelected = selectedInvId === item.id
              const isEquipable = !!item.slotKey && (!!item.refId || !!item.customWeapon)
              const weaponData = item.itemType === 'weapon' && item.refId && !item.customWeapon ? WEAPONS.find(w => w.id === item.refId) : null
              const customWeaponData = item.customWeapon ?? null
              const armorData = item.itemType === 'armor' && item.refId ? ARMORS.find(a => a.id === item.refId) : null
              const typeColors: Record<string, string> = {
                weapon:     'bg-crimson/20 text-crimson-light border-crimson/30',
                armor:      'bg-amber-900/30 text-amber-300 border-amber-600/30',
                shield:     'bg-sky-900/30 text-sky-300 border-sky-600/30',
                consumable: 'bg-green-900/30 text-green-300 border-green-600/30',
                misc:       'bg-gray-800 text-gray-400 border-gray-600/30',
              }
              return (
                <div
                  key={item.id}
                  className={`px-4 py-2.5 cursor-pointer transition-colors ${isSelected ? 'bg-dark-surface' : 'hover:bg-dark-surface/50'}`}
                  onClick={() => setSelectedInvId(isSelected ? null : item.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm text-white">{item.name}</span>
                        {item.quantity > 1 && (
                          <span className="text-xs font-body text-gold/70 bg-gold/10 border border-gold/20 px-1.5 py-0.5 rounded">×{item.quantity}</span>
                        )}
                      </div>
                      {weaponData && (
                        <div className="text-xs font-body text-gray-400 mt-0.5">{weaponData.damage}</div>
                      )}
                      {customWeaponData && (
                        <div className="text-xs font-body text-gray-400 mt-0.5">
                          {customWeaponData.damageDice} {customWeaponData.damageType}
                          {customWeaponData.enchantBonus > 0 && <span className="text-gold ml-1">+{customWeaponData.enchantBonus}</span>}
                          <span className="text-purple-400 ml-1">{customWeaponData.category.replace('_', ' ')}</span>
                        </div>
                      )}
                      {armorData && (
                        <div className="text-xs font-body text-gray-400 mt-0.5">{armorData.baseAC !== undefined ? (armorData.category === 'heavy' ? `AC ${armorData.baseAC} (no DEX)` : `AC ${armorData.baseAC} + DEX`) : ''}</div>
                      )}
                      {item.description && (
                        <div className="text-xs font-body text-gray-500 mt-0.5 leading-relaxed">{item.description}</div>
                      )}
                      {weaponData && weaponData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1" onClick={e => e.stopPropagation()}>
                          {weaponData.tags.map(tag => <WeaponTagBadge key={tag} tag={tag} />)}
                        </div>
                      )}
                      {customWeaponData && customWeaponData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1" onClick={e => e.stopPropagation()}>
                          {customWeaponData.tags.map(tag => <WeaponTagBadge key={tag} tag={tag as WeaponTag} />)}
                        </div>
                      )}
                    </div>
                    <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded border font-display ${typeColors[item.itemType] ?? typeColors.misc}`}>
                      {item.itemType === 'weapon' ? 'Weapon' : item.itemType === 'armor' ? 'Armor' : item.itemType === 'shield' ? 'Shield' : item.itemType === 'consumable' ? 'Consumable' : 'Misc'}
                    </span>
                  </div>
                  {isSelected && isEquipable && canEdit && (
                    <div className="mt-2" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => handleEquipFromInventory(item)}
                        className="px-3 py-1 bg-gold/90 text-dark-bg rounded font-display text-xs hover:bg-gold transition-colors"
                      >
                        Equip{slots[item.slotKey!] ? ' (swap)' : ''}
                      </button>
                      {slots[item.slotKey!] && (() => {
                        const cur = getItemForSlot(item.slotKey! as SlotKey, slots[item.slotKey!], inventory)
                        return cur ? <span className="ml-2 text-xs font-body text-gray-500">replaces {cur.name}</span> : null
                      })()}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Gold */}
          <div className="mt-3 flex items-center justify-between bg-dark-card border border-dark-border rounded px-4 py-2.5">
            <span className="text-gray-400 font-display text-xs uppercase tracking-widest">Gold</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                value={gold}
                readOnly={!character.dmCanEdit}
                onChange={e => {
                  if (!character.dmCanEdit) return
                  setGold(Math.max(0, parseInt(e.target.value) || 0))
                  setDirty(true)
                }}
                className={`w-20 bg-dark-bg border rounded px-2 py-1 text-gold font-display text-sm text-right transition-colors ${
                  character.dmCanEdit
                    ? 'border-dark-border focus:outline-none focus:border-gold/60'
                    : 'border-transparent cursor-default select-none'
                }`}
              />
              <span className="text-gold font-display text-sm">◆</span>
            </div>
          </div>
        </div>

        {/* Physical */}
        {(character.heightCm > 0 || character.hairColor) && (
          <div>
            <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-2">Physical</h2>
            <div className="flex flex-wrap gap-4 font-body text-sm text-gray-300">
              {character.heightCm > 0 && <span>{character.heightCm} cm</span>}
              {character.weightKg > 0 && <span>{character.weightKg} kg</span>}
              {character.age > 0 && <span>Age {character.age}</span>}
              {character.hairColor && <span>Hair: {character.hairColor}</span>}
              {character.eyeColor && <span>Eyes: {character.eyeColor}</span>}
              {character.skinColor && <span>Skin: {character.skinColor}</span>}
            </div>
          </div>
        )}

        {/* Racial Traits */}
        {(() => {
          const raceData = raceMap[character.species]
          if (!raceData) return null
          return (
            <div>
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">
                Racial Traits — {character.species}
              </h2>
              <div className="bg-dark-card border border-dark-border rounded">
                <div className="px-4 py-2 border-b border-dark-border flex items-center gap-4 flex-wrap text-xs font-body text-gray-500">
                  <span>Size: <span className="text-gray-300">{raceData.size}</span></span>
                  <span>Speed: <span className="text-gray-300">{raceData.speed} ft</span></span>
                  {raceData.faction && <span>Faction: <span className="text-gray-300">{raceData.faction}</span></span>}
                  {character.lineage && (
                    <span>Lineage: <span className="text-gray-300">{character.lineage}</span></span>
                  )}
                </div>
                {raceData.description && (
                  <p className="px-4 pt-3 pb-0 text-xs font-body text-gray-500 italic leading-relaxed">{raceData.description}</p>
                )}
                <div className="p-3 space-y-2">
                  {raceData.traits.map(trait => (
                    <div key={trait.name} className="flex gap-2">
                      <span className="text-gold/50 text-xs mt-0.5 shrink-0">◆</span>
                      <div className="min-w-0">
                        <div className="text-sm font-display text-white leading-tight">{trait.name}</div>
                        <p className="text-xs font-body text-gray-500 mt-0.5 leading-relaxed">{trait.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {raceData.lineages && raceData.lineages.length > 0 && character.lineage && (
                  <div className="border-t border-dark-border px-4 pb-3 pt-2">
                    <p className="text-gray-500 font-display text-[10px] uppercase tracking-wider mb-1">Lineage: {character.lineage}</p>
                    {raceData.lineages.filter(l => l.name === character.lineage).map(l => (
                      <p key={l.name} className="text-xs font-body text-gray-400 leading-relaxed">{l.description}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })()}

        {/* Proficiencies */}
        {(() => {
          const fc = character.characterFeatures?.featureChoices ?? {}
          const feats = [character.feat, character.feat2].filter(Boolean)
          const armorLabel = getArmorProfLabel(character.class, fc, feats)
          const weaponLabel = getWeaponProfLabel(character.class, fc, feats)
          const hasShieldProf = canUseShield(character.class)
          return (
            <div>
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">Proficiencies</h2>
              <div className="bg-dark-card border border-dark-border rounded p-4 space-y-2 font-body text-sm">
                <div className="flex gap-2">
                  <span className="text-gray-500 w-20 shrink-0">Armor</span>
                  <span className="text-gray-200">{armorLabel}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-gray-500 w-20 shrink-0">Weapons</span>
                  <span className="text-gray-200">{weaponLabel}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-gray-500 w-20 shrink-0">Shield</span>
                  <span className={hasShieldProf ? 'text-gray-200' : 'text-gray-600'}>{hasShieldProf ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>
          )
        })()}

        {/* Class Features — all features gained per level */}
        {(() => {
          const charFeat = character.characterFeatures ?? { fightingStyles: {}, subclasses: {}, invocations: [], weaponMasteries: [], levelFeats: [] }
          const classLevels = character.classLevels ?? { [character.class]: character.level }
          return (
            <div className="space-y-3">
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest">Class Features</h2>
              {Object.entries(classLevels).map(([cls, clsLevel]) => {
                const featuresByLevel = CLASS_LEVEL_FEATURES[cls]
                if (!featuresByLevel) return null
                return (
                  <div key={cls} className="bg-dark-card border border-dark-border rounded">
                    <div className="px-4 py-2 border-b border-dark-border flex items-center justify-between">
                      <span className="font-display text-sm text-gold">{cls}</span>
                      <span className="text-xs text-gray-500 font-body">Level {clsLevel}</span>
                    </div>
                    <div className="p-3 space-y-4">
                      {Array.from({ length: clsLevel }, (_, i) => i + 1).map(lvl => {
                        const features = featuresByLevel[lvl]
                        if (!features) return null
                        const visible = features.filter(f => !skipFeatureDisplay(f.name))
                        if (!visible.length) return null
                        return (
                          <div key={lvl}>
                            <div className="text-gray-600 font-display text-[10px] uppercase tracking-wider mb-2 pb-1 border-b border-dark-border/50">
                              Level {lvl}
                            </div>
                            <div className="space-y-2">
                              {visible.map((feat, fi) => {
                                const resolved = resolveChoiceValue(feat, cls, charFeat)

                                const isEbonBlade = cls === 'Paladin' && charFeat.subclasses?.['Paladin'] === 'Oath of the Ebon Blade'
                                const replacedFeatures = SUBCLASS_REPLACED_FEATURES[cls]?.[charFeat.subclasses?.[cls] ?? ''] ?? []

                                // Hide features replaced by the DK subclass
                                if (isEbonBlade && replacedFeatures.includes(feat.name)) return null

                                // Death Knight: replace Lay on Hands display with Death Coil
                                const chaMod = Math.floor((character.cha - 10) / 2)
                                const deathCoilDice = Math.max(1, 1 + chaMod)
                                const displayName = isEbonBlade && feat.name === 'Lay on Hands' ? 'Death Coil' : feat.name
                                const displayDesc = isEbonBlade && feat.name === 'Lay on Hands'
                                  ? `Replaces Lay on Hands. Your creature type becomes Undead. Pool of ${deathCoilDice} d8${deathCoilDice !== 1 ? 's' : ''} (1 + CHA modifier, min 1). Bonus Action: target a creature within 60 ft and force a CON save, expending up to your CHA modifier dice (min 1). Failed save = Necrotic damage equal to roll total; success = half. If the target is Undead, you may restore HP equal to the roll total instead. Pool recharges on Long Rest.`
                                  : feat.description

                                return (
                                  <div key={fi} className="flex gap-2">
                                    <span className="text-gold/50 text-xs mt-0.5 shrink-0">◆</span>
                                    <div className="min-w-0">
                                      <div className="text-sm font-display text-white leading-tight">
                                        {displayName}
                                        {isEbonBlade && feat.name === 'Lay on Hands' && (
                                          <span className="text-gray-600 font-body font-normal ml-1 text-xs">(replaces Lay on Hands)</span>
                                        )}
                                        {resolved && (
                                          <span className="text-gold font-body font-normal ml-1 text-xs">
                                            · {resolved}
                                          </span>
                                        )}
                                      </div>
                                      {!feat.isChoice && (
                                        <p className="text-xs font-body text-gray-500 mt-0.5 leading-relaxed">
                                          {displayDesc}
                                        </p>
                                      )}
                                      {feat.isChoice && !resolved && feat.name !== 'Ability Score Improvement' && (
                                        <p className="text-xs font-body text-gray-600 mt-0.5 italic">Not yet chosen</p>
                                      )}
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )
                      })}
                      {/* Subclass features (e.g. Death Knight) grouped by unlock level */}
                      {(() => {
                        const subclass = charFeat.subclasses?.[cls]
                        if (!subclass) return null
                        const subclassFeaturesByLevel = SUBCLASS_LEVEL_FEATURES[cls]?.[subclass]
                        if (!subclassFeaturesByLevel) return null
                        const unlockedLevels = Object.keys(subclassFeaturesByLevel)
                          .map(Number).filter(lv => lv <= clsLevel).sort((a, b) => a - b)
                        if (unlockedLevels.length === 0) return null
                        return (
                          <>
                            {unlockedLevels.map(lv => (
                              <div key={`sub-${lv}`}>
                                <div className="text-gray-600 font-display text-[10px] uppercase tracking-wider mb-2 pb-1 border-b border-dark-border/50">
                                  {subclass} — Level {lv}
                                </div>
                                <div className="space-y-2">
                                  {subclassFeaturesByLevel[lv].map((sf, si) => (
                                    <div key={si} className="flex gap-2">
                                      <span className="text-gold/50 text-xs mt-0.5 shrink-0">◆</span>
                                      <div className="min-w-0">
                                        <div className="text-sm font-display text-white leading-tight">{sf.name}</div>
                                        <p className="text-xs font-body text-gray-500 mt-0.5 leading-relaxed">{sf.description}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </>
                        )
                      })()}

                      {/* Level feats gained through ASI choices */}
                      {charFeat.levelFeats && charFeat.levelFeats.length > 0 && clsLevel >= 4 && (
                        <div>
                          <div className="text-gray-600 font-display text-[10px] uppercase tracking-wider mb-2 pb-1 border-b border-dark-border/50">
                            Feats Chosen
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {charFeat.levelFeats.map(f => (
                              <FeatTooltip key={f} name={f} description={featDescriptions[f] ?? ''} />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })()}

        {/* DM-granted feats */}
        {((character.characterFeatures.dmFeats?.length ?? 0) > 0 || (character.characterFeatures.customFeats?.length ?? 0) > 0) && (
          <div>
            <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">DM Grants</h2>
            <div className="flex flex-wrap gap-2">
              {(character.characterFeatures.dmFeats ?? []).map(f => (
                <FeatTooltip key={f} name={f} description={featDescriptions[f] ?? ''} />
              ))}
              {(character.characterFeatures.customFeats ?? []).map((cf, i) => (
                <FeatTooltip key={i} name={cf.name} description={cf.description} />
              ))}
            </div>
          </div>
        )}

        {/* Spell Slots */}
        {(() => {
          const classLevels = character.classLevels ?? { [character.class]: character.level }
          const slotInfo = getSpellSlotInfo(classLevels)
          const hasSlots = slotInfo.combined.some(s => s > 0) || slotInfo.warlockSlotCount > 0
          if (!hasSlots) return null
          return (
            <div>
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">
                Spell Slots
              </h2>
              <div className="bg-dark-card border border-dark-border rounded p-4">
                <div className="space-y-2">
                  {slotInfo.combined.map((count, i) => {
                    if (count === 0) return null
                    const ordinal = SPELL_LEVEL_ORDINALS[i]
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className="text-gray-400 font-display text-xs w-16 shrink-0">{ordinal} Level</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: count }, (_, j) => (
                            <span key={j} className="text-gold text-base leading-none">●</span>
                          ))}
                        </div>
                        <span className="text-gray-600 font-body text-xs">{count} slot{count !== 1 ? 's' : ''} · Long Rest</span>
                      </div>
                    )
                  })}
                  {slotInfo.warlockSlotCount > 0 && (
                    <div className={`flex items-center gap-3 ${slotInfo.combined.some(s => s > 0) ? 'mt-2 pt-2 border-t border-dark-border' : ''}`}>
                      <span className="text-gray-400 font-display text-xs w-16 shrink-0">Pact Magic</span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: slotInfo.warlockSlotCount }, (_, j) => (
                          <span key={j} className="text-purple-400 text-base leading-none">●</span>
                        ))}
                      </div>
                      <span className="text-gray-600 font-body text-xs">
                        {slotInfo.warlockSlotCount} × {SPELL_LEVEL_ORDINALS[slotInfo.warlockSlotLevel - 1]} level · Short Rest
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })()}

        {/* Spells Known — grouped by level */}
        {character.spellsKnown && character.spellsKnown.length > 0 && (() => {
          const freeSet = new Set(character.characterFeatures?.freeSpells ?? [])
          const groups: Record<number, { sid: string; spell: SpellEntry }[]> = {}
          for (const sid of character.spellsKnown) {
            const sp = spellMap[sid]
            if (!sp) continue
            if (!groups[sp.level]) groups[sp.level] = []
            groups[sp.level].push({ sid, spell: sp })
          }
          const levels = Object.keys(groups).map(Number).sort((a, b) => a - b)
          if (levels.length === 0) return null
          return (
            <div>
              <h2 className="text-gray-400 font-display text-xs uppercase tracking-widest mb-3">
                Spells Known ({character.spellsKnown.length})
              </h2>
              <div className="space-y-4">
                {levels.map(lv => (
                  <div key={lv}>
                    <h3 className="text-gray-500 font-display text-[10px] uppercase tracking-wider mb-2">
                      {lv === 0 ? 'Cantrips' : `${SPELL_LEVEL_ORDINALS[lv - 1]} Level`}
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                      {groups[lv].map(({ sid, spell: sp }) => (
                        <SpellTooltip
                          key={sp.name}
                          spell={sp}
                          isFree={freeSet.has(sid)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })()}
      </div>

      {dmEditOpen && character && (
        <DMEditPanel
          character={character}
          spellMap={spellMap}
          featDescriptions={featDescriptions}
          onClose={() => setDmEditOpen(false)}
          onSaved={updated => {
            setCharacter(updated)
            setInventory(updated.inventory ?? [])
            setGold(updated.gold ?? 0)
          }}
        />
      )}

      {/* Prepare Spells modal */}
      {prepareSpellsOpen && character && (() => {
        const nonCantrips = (character.spellsKnown ?? []).filter(sid => {
          const sp = spellMap[sid]
          return sp && sp.level > 0
        })
        const groups: Record<number, string[]> = {}
        for (const sid of nonCantrips) {
          const sp = spellMap[sid]
          if (!sp) continue
          if (!groups[sp.level]) groups[sp.level] = []
          groups[sp.level].push(sid)
        }
        const spellLevels = Object.keys(groups).map(Number).sort((a, b) => a - b)
        return (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setPrepareSpellsOpen(false)}>
            <div className="bg-dark-surface border border-dark-border rounded-lg shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="px-5 py-4 border-b border-dark-border flex items-center justify-between">
                <div>
                  <h2 className="font-display text-white">Prepare Spells</h2>
                  <p className="text-gray-500 font-body text-xs mt-0.5">{character.name} · {character.class} — select spells to prepare</p>
                </div>
                <button onClick={() => setPrepareSpellsOpen(false)} className="text-gray-500 hover:text-white text-xl leading-none">×</button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {nonCantrips.length === 0 && (
                  <p className="text-gray-500 font-body text-sm text-center py-4">No non-cantrip spells known. Add spells via DM Edit first.</p>
                )}
                {spellLevels.map(lv => (
                  <div key={lv}>
                    <div className="text-gray-500 font-display text-[10px] uppercase tracking-wider mb-2">
                      {SPELL_LEVEL_ORDINALS[lv - 1]} Level
                    </div>
                    <div className="space-y-1">
                      {groups[lv].map(sid => {
                        const sp = spellMap[sid]
                        if (!sp) return null
                        const checked = prepareSelected.includes(sid)
                        return (
                          <div key={sid} className="relative group">
                            <label className={`flex items-start gap-3 px-3 py-2 rounded cursor-pointer transition-colors ${checked ? 'bg-gold/10 border border-gold/30' : 'border border-transparent hover:bg-dark-card'}`}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={e => {
                                  setPrepareSelected(prev =>
                                    e.target.checked ? [...prev, sid] : prev.filter(x => x !== sid)
                                  )
                                }}
                                className="mt-0.5 accent-gold"
                              />
                              <div className="min-w-0">
                                <div className="font-display text-sm text-white">{sp.name}</div>
                                <div className="text-xs font-body text-gray-500">{sp.school} · {sp.castingTime} · {sp.range}</div>
                              </div>
                            </label>
                            <div className="pointer-events-none absolute left-full top-0 ml-2 z-50 w-72 bg-dark-surface border border-gold/40 rounded shadow-2xl px-3 py-2.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="text-gold font-display text-xs mb-1">{sp.name}</div>
                              <div className="text-[10px] font-body text-gray-400 mb-1.5">
                                {SPELL_LEVEL_ORDINALS[sp.level - 1]}-level {sp.school}
                                {sp.concentration ? ' · Concentration' : ''}
                                {sp.duration ? ` · ${sp.duration}` : ''}
                              </div>
                              <p className="text-[11px] font-body text-gray-300 leading-relaxed">{sp.description}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-5 py-3 border-t border-dark-border flex items-center justify-between">
                <span className="text-gray-500 font-body text-xs">{prepareSelected.length} spell{prepareSelected.length !== 1 ? 's' : ''} selected</span>
                <div className="flex gap-2">
                  <button onClick={() => setPrepareSpellsOpen(false)} className="px-4 py-1.5 bg-dark-card border border-dark-border text-gray-400 rounded font-display text-sm hover:text-white transition-colors">
                    Cancel
                  </button>
                  <button
                    onClick={submitPreparedSpells}
                    disabled={prepareSaving}
                    className="px-4 py-1.5 bg-gold/90 text-dark-bg rounded font-display text-sm hover:bg-gold transition-colors disabled:opacity-50"
                  >
                    {prepareSaving ? 'Saving…' : 'Confirm Preparation'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
