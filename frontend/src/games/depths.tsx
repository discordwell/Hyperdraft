/**
 * Depths — submarine-fleet engine.
 *
 * Two exports:
 *   1. `depths` — deckbuilder GameModule entry (registered in registry.ts)
 *   2. `DepthsGameBoard` — the in-match board frame, mirroring MCGameBoard
 *      in layout density and styling vocabulary but laid out around the
 *      5-band Depth Ladder (SURFACE / PERISCOPE / MID / DEEP / CRUSH)
 *      instead of the 3x3 build grid.
 *
 * Visual language:
 *   - Dark abyss palette, slate-950 base. Each depth band is a horizontal
 *     row tinted from pale blue at SURFACE down to near-black at CRUSH.
 *   - Cyan/teal sonar pings. Red/orange torpedo accents. Detection state
 *     drops Vessel opacity to ~40% with a dashed cyan ghost border when
 *     undetected; solid steel border when detected.
 *   - The Flagship sits permanently in its owner's PERISCOPE row with a
 *     gold-chrome outline and a horizontal hull bar (since it doubles as
 *     life total).
 *   - Resource counters show TC (torpedo) and SC (sonar) as `5/7` style
 *     pill counters in distinct red and cyan.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CardData, GameLogEntry, GameState, PlayerData } from '../types';
import type { GameModule } from './types';
import type { DeckStats } from '../types/deckbuilder';
import { defaultFormatType } from './types';
import { StackedBar } from './StackedBar';
import { getDepthsArtPaths } from '../utils/cardArt';
import { useCardInspector, type InspectableCard } from '../hooks/useCardInspector';
import { useHandCard } from '../hooks/useHandCard';
import { useCardZone } from '../hooks/useCardZone';
import { usePendingChoice } from '../hooks/usePendingChoice';
import { useCardZoneStore } from '../stores/cardZoneStore';
import ZoneHighlight from '../components/cards/ZoneHighlight';
import { ChoiceModal } from '../components/actions/ChoiceModal';
import { ActionLog, DisabledReason, RefusalNote, TurnBanner, type LogEntry } from '../components/draft';

// Shared card-zone primitive — engine constants.
// Drop zones are seat-scoped per depth band ('-me' suffix) so only the
// viewer's friendly bands ever appear in any hand card's validZones.
const DEPTHS_ENGINE_ID = 'depths';
const DEPTHS_ACCENT = '#22d3ee'; // sonar cyan
const DEPTHS_BAND_ZONE = (band: string, seat: 'me' | 'them') =>
  `depths-band-${band.toLowerCase()}-${seat}`;

// -- Depth ladder ----------------------------------------------------------

export type DepthBand = 'SURFACE' | 'PERISCOPE' | 'MID' | 'DEEP' | 'CRUSH';

const DEPTH_BANDS: DepthBand[] = ['SURFACE', 'PERISCOPE', 'MID', 'DEEP', 'CRUSH'];

// Top-down tint palette: surface is sun-lit, crush is the abyss.
const BAND_BG: Record<DepthBand, string> = {
  SURFACE: 'linear-gradient(180deg,#1e3a5f 0%, #16334f 100%)',
  PERISCOPE: 'linear-gradient(180deg,#152d49 0%, #102339 100%)',
  MID: 'linear-gradient(180deg,#0e1f33 0%, #0a172a 100%)',
  DEEP: 'linear-gradient(180deg,#08111f 0%, #050b15 100%)',
  CRUSH: 'linear-gradient(180deg,#03070d 0%, #000204 100%)',
};

// Per-band sonar-ping accent (used for the row label and band markers).
const BAND_ACCENT: Record<DepthBand, string> = {
  SURFACE: '#7dd3fc',    // sky-300
  PERISCOPE: '#22d3ee',  // cyan-400
  MID: '#06b6d4',        // cyan-500
  DEEP: '#0891b2',       // cyan-600
  CRUSH: '#155e75',      // cyan-800
};

// Detection cost-difficulty hint shown on each band header.
const DETECT_DIFFICULTY: Record<DepthBand, number> = {
  SURFACE: 0,
  PERISCOPE: 1,
  MID: 1,
  DEEP: 2,
  CRUSH: 3,
};

const MINE_TYPES = new Set(['DEPTHS_MINE']);

function isMine(c: CardData) {
  return c.types.some((t) => MINE_TYPES.has(t));
}

function bandOf(c: CardData): DepthBand {
  const raw = (c.depth_band || 'PERISCOPE').toString().toUpperCase();
  return (DEPTH_BANDS as string[]).includes(raw) ? (raw as DepthBand) : 'PERISCOPE';
}

function isVesselCard(c: CardData) {
  return c.types.includes('DEPTHS_VESSEL');
}

function isFlagshipCard(c: CardData) {
  return !!c.is_flagship || c.subtypes.includes('Flagship');
}

function isDoctrine(c: CardData) {
  return c.types.some((t) => t === 'ENCHANTMENT' || t === 'DEPTHS_DOCTRINE');
}

// -- What the server says each card costs and can do ----------------------
// `depths_cost` and `mode_state.depths_cards` carry keys game.ts does not
// type, so they are read through these.

/** Torpedo, Sonar, a part either pool pays, and the pool an X draws on. */
export interface DepthsCost {
  tc?: number;
  sc?: number;
  either?: number;
  x?: string;
}

/** Whose Vessel a card may target, whether a Flagship may be one, and how many. */
interface DepthsTarget {
  side: 'own' | 'opp' | 'any';
  flagship: boolean;
  count: number;
}

interface DepthsAbility {
  index: number;
  cost: DepthsCost;
  text: string;
  targets: number;
  used: boolean;
}

type DepthsPlay = 'deploy' | 'mine' | 'cast' | 'attach';

interface DepthsCardInfo {
  play?: DepthsPlay | null;
  default_band?: DepthBand | null;
  // A hand Vessel's price at each band: its printed cost, plus 1 Sonar a band below its own.
  band_costs?: Partial<Record<DepthBand, DepthsCost>>;
  target?: DepthsTarget | null;
  attached_to?: string;
  charges?: number | null;
  abilities?: DepthsAbility[];
}

function readDepthsCards(state: GameState): Record<string, DepthsCardInfo> {
  const modeState = (state.mode_state ?? {}) as { depths_cards?: Record<string, DepthsCardInfo> };
  return modeState.depths_cards ?? {};
}

export function costOf(card: CardData): DepthsCost {
  return (card.depths_cost ?? {}) as DepthsCost;
}

/** A cost as its chips read: "2T", "1S", "1T/S", "XT". */
function costParts(cost: DepthsCost): string[] {
  const parts: string[] = [];
  if (cost.tc) parts.push(`${cost.tc}T`);
  if (cost.sc) parts.push(`${cost.sc}S`);
  if (cost.either) parts.push(`${cost.either}T/S`);
  if (cost.x) parts.push(cost.x === 'either' ? 'XT/S' : `X${cost.x}`);
  return parts;
}

function formatDepthsCost(cost: DepthsCost): string {
  return costParts(cost).join(' ') || '0';
}

/**
 * Why `cost` cannot be paid from `tc` and `sc` with X at `x`, in the engine's
 * words ("Needs 2T, you have 1T"), or null when it can. An either part draws on
 * what the two pools have left; X adds to the pool its cost names
 * (`DepthsChargeSystem.shortfall`).
 */
export function chargeShortfall(cost: DepthsCost, tc: number, sc: number, x = 0): string | null {
  const t = (cost.tc ?? 0) + (cost.x === 'T' ? x : 0);
  const s = (cost.sc ?? 0) + (cost.x === 'S' ? x : 0);
  const either = (cost.either ?? 0) + (cost.x === 'either' ? x : 0);
  if (tc >= t && sc >= s && tc - t + sc - s >= either) return null;
  const needs = [t ? `${t}T` : '', s ? `${s}S` : '', either ? `${either} T or S` : ''].filter(Boolean);
  const pools = t && !s && !either ? `${tc}T` : s && !t && !either ? `${sc}S` : `${tc}T ${sc}S`;
  return `Needs ${needs.join(' ')}, you have ${pools}`;
}

/** The most X the pools pay for `cost` (0 when not even X = 1 can be paid). */
export function maxX(cost: DepthsCost, tc: number, sc: number): number {
  let x = 0;
  while (x < tc + sc && chargeShortfall(cost, tc, sc, x + 1) === null) x += 1;
  return x;
}

/** An ability's text without the cost it starts with ("{2T}: gain 1 SC" → "gain 1 SC"). */
function abilityText(text: string): string {
  return text.replace(/^\{[^}]*\}:\s*/, '');
}

function typeLine(card: CardData): string {
  const types = card.types
    .map((t) => {
      if (t === 'INSTANT') return 'Action';
      if (t === 'ENCHANTMENT' || t === 'DEPTHS_DOCTRINE') return 'Doctrine';
      if (t.startsWith('DEPTHS_')) {
        const tail = t.slice('DEPTHS_'.length);
        return tail.charAt(0) + tail.slice(1).toLowerCase();
      }
      return t.charAt(0) + t.slice(1).toLowerCase();
    })
    .join(' · ');
  const subtypes = card.subtypes.length ? card.subtypes.join(' · ') : '';
  const band = card.depth_band ? `Band: ${card.depth_band}` : '';
  return [types, subtypes, band].filter(Boolean).join(' — ');
}

// -- Card art ------------------------------------------------------------

/**
 * Sonar-themed fallback glyphs. Each variant matches a card category so the
 * empty art slot still reads as a Depths card and not a generic placeholder.
 *
 * Vessels: submarine silhouette.
 * Mines: pressure-gauge diamond.
 * Doctrines: sonar ping.
 * Actions / unknown: stylised wave.
 */
const DEPTHS_FALLBACK_GLYPH: Record<string, string> = {
  vessel: '⌖',     // crosshair / sub silhouette read
  flagship: '★',
  mine: '◇',
  doctrine: '⌬',   // sonar ping
  action: '∿',
  unknown: '∿',
};

type DepthsArtVariant = keyof typeof DEPTHS_FALLBACK_GLYPH;

function DepthsArt({
  cardName,
  imageUrl,
  variant = 'unknown',
  className,
}: {
  cardName: string;
  imageUrl?: string | null;
  variant?: DepthsArtVariant;
  className?: string;
}) {
  const paths = useMemo(() => {
    const out: string[] = [];
    if (imageUrl) out.push(imageUrl);
    out.push(...getDepthsArtPaths(cardName));
    return [...new Set(out)];
  }, [cardName, imageUrl]);

  const [idx, setIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Reset attempt counters when the card name changes (re-render on swap).
  useEffect(() => {
    setIdx(0);
    setLoaded(false);
    setFailed(false);
  }, [cardName, imageUrl]);

  const onError = () => {
    if (idx < paths.length - 1) {
      setIdx((i) => i + 1);
    } else {
      setFailed(true);
    }
  };

  const glyph = DEPTHS_FALLBACK_GLYPH[variant] || DEPTHS_FALLBACK_GLYPH.unknown;

  if (failed || paths.length === 0) {
    return (
      <div
        aria-hidden
        className={`flex items-center justify-center bg-gradient-to-b from-cyan-950/40 to-slate-950/80 text-cyan-500/60 ${className ?? ''}`}
      >
        <span className="text-lg leading-none">{glyph}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-gradient-to-b from-cyan-950/40 to-slate-950/80 ${className ?? ''}`}>
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center text-cyan-700/60">
          <span className="text-lg leading-none opacity-40 animate-pulse">{glyph}</span>
        </div>
      )}
      <img
        src={paths[idx]}
        alt={cardName}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={onError}
        className={`h-full w-full object-cover object-center ${loaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-150`}
      />
    </div>
  );
}

function variantForCard(card: CardData, isFlagship: boolean): DepthsArtVariant {
  if (isFlagship) return 'flagship';
  if (card.types.some((t) => t === 'DEPTHS_MINE')) return 'mine';
  if (card.types.some((t) => t === 'ENCHANTMENT' || t === 'DEPTHS_DOCTRINE')) return 'doctrine';
  if (
    card.types.some(
      (t) =>
        t === 'DEPTHS_VESSEL' ||
        t === 'CREATURE' ||
        t === 'DEPTHS_CREW' ||
        t === 'DEPTHS_WEAPON',
    )
  ) {
    return 'vessel';
  }
  if (card.types.some((t) => t === 'INSTANT' || t === 'SORCERY')) return 'action';
  return 'unknown';
}

// -- Words a player says --------------------------------------------------

/** The engine's phases by the names the game gives them. */
const PHASE_WORDS: Record<string, string> = {
  BEGINNING: 'Dive',
  PRECOMBAT_MAIN: 'Maneuver',
  COMBAT: 'Engagement',
  POSTCOMBAT_MAIN: 'Regroup',
  ENDING: 'Surface',
};

export function phaseWord(phase: string | null | undefined): string | null {
  return phase ? PHASE_WORDS[phase] ?? null : null;
}

/** Glyphs for the server's Depths log icon keys beyond the kit's (src/server/modes/depths_mode.py). */
export const DEPTHS_LOG_ICONS: Readonly<Record<string, string>> = {
  dive: '⤓',
  surface: '⤒',
  mine: '◇',
  detect: '◉',
  charge: '⚡',
  end: '⚑',
};

/**
 * The log as the viewer reads it. The server names every seat; the viewer's own
 * seat reads "You" and its cards "your" ("Human's Flagship" → "your Flagship").
 */
export function personalLog(entries: readonly GameLogEntry[], myName: string | null | undefined): LogEntry[] {
  if (!myName) return entries as LogEntry[];
  const possessive = `${myName}'s `;
  return entries.map((entry) => {
    let text = entry.text.split(possessive).join('your ');
    if (text.startsWith('your ')) text = `Your ${text.slice('your '.length)}`;
    if (text.startsWith(`${myName} `)) text = `You ${text.slice(myName.length + 1)}`;
    return text === entry.text ? entry : { ...entry, text };
  });
}

/** Each keyword the server sends, by the name its rules text gives it, and its icon. */
const KEYWORDS: Record<string, { name: string; glyph: string }> = {
  silent_running: { name: 'Silent Running', glyph: '◌' },
  bottom_crawler: { name: 'Bottom-crawler', glyph: '⌇' },
  homing: { name: 'Homing', glyph: '➶' },
  crush_dive: { name: 'Crush-Dive', glyph: '⇊' },
  reach: { name: 'Reach', glyph: '⇕' },
};

function keywordOf(key: string): { name: string; glyph: string } {
  const name = key.split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  return KEYWORDS[key] ?? { name, glyph: '✦' };
}

/** A card's keywords as icons, each with a tooltip that names it. */
function KeywordIcons({ card }: { card: CardData }) {
  const keys = card.keywords ?? [];
  if (keys.length === 0) return null;
  return (
    <>
      {keys.map((key) => {
        const { name, glyph } = keywordOf(key);
        return (
          <span key={key} role="img" aria-label={name} title={name} className="text-cyan-300">
            {glyph}
          </span>
        );
      })}
    </>
  );
}

const TYPE_NAMES: Record<DepthsArtVariant, string> = {
  vessel: 'Vessel',
  flagship: 'Flagship',
  mine: 'Mine',
  doctrine: 'Doctrine',
  action: 'Action',
  unknown: 'Card',
};

function TypeIcon({ card }: { card: CardData }) {
  const variant = variantForCard(card, isFlagshipCard(card));
  const name = card.types.includes('DEPTHS_CREW') ? 'Crew' : card.types.includes('DEPTHS_WEAPON') ? 'Weapon' : TYPE_NAMES[variant];
  return (
    <span role="img" aria-label={name} title={name} className="text-slate-400">
      {DEPTHS_FALLBACK_GLYPH[variant]}
    </span>
  );
}

// -- Tiny presentational atoms --------------------------------------------

function ChargePill({
  label,
  pool,
  current,
  max,
  fg,
  bg,
}: {
  label: string;
  // The pool's name, for the tooltip: "Torpedo", "Sonar".
  pool: string;
  current: number;
  // This turn's cap (``tc_max`` / ``sc_max``); a card's gain can pass it.
  max?: number;
  fg: string;
  bg: string;
}) {
  return (
    <div
      className="flex items-center gap-1 border px-1.5 py-0.5 text-[11px] font-bold"
      style={{ borderColor: fg, color: fg, background: bg }}
      title={max === undefined ? `${pool} ${current}` : `${pool} ${current} · Dive refills to ${max}`}
    >
      <span>{label}</span>
      <span className="text-sm">{current}</span>
      {max !== undefined && <span className="opacity-60">/ {max}</span>}
    </div>
  );
}

/** A number with an icon, named by its tooltip. */
function Count({ glyph, value, name }: { glyph: string; value: ReactNode; name: string }) {
  return (
    <span title={name} className="flex items-center gap-0.5 tabular-nums">
      <span aria-hidden>{glyph}</span>
      {value}
    </span>
  );
}

function HullBar({ damage, hull, compact = false }: { damage: number; hull: number; compact?: boolean }) {
  const pct = hull > 0 ? Math.max(0, Math.min(100, ((hull - damage) / hull) * 100)) : 0;
  const tone = pct > 60 ? '#22c55e' : pct > 30 ? '#facc15' : '#ef4444';
  return (
    <div className={`w-full border border-slate-700 bg-black/40 ${compact ? 'h-1' : 'h-1.5'}`}>
      <div className="h-full" style={{ width: `${pct}%`, background: tone }} />
    </div>
  );
}

function costChipClass(part: string): string {
  if (part.endsWith('T/S')) return 'border-amber-500/60 bg-amber-950/60 text-amber-200';
  if (part.endsWith('T')) return 'border-red-500/60 bg-red-950/60 text-red-200';
  return 'border-cyan-500/60 bg-cyan-950/60 text-cyan-200';
}

const POOL_NAMES: Record<string, string> = { T: 'Torpedo', S: 'Sonar', 'T/S': 'Torpedo or Sonar' };

/** A cost chip's tooltip: "2 Torpedo", "X Sonar". */
function chipName(part: string): string {
  const pool = part.endsWith('T/S') ? 'T/S' : part.slice(-1);
  return `${part.slice(0, part.length - pool.length)} ${POOL_NAMES[pool] ?? pool}`;
}

function Cost({ cost }: { cost: DepthsCost }) {
  const parts = costParts(cost);
  if (parts.length === 0) return <span className="text-slate-400" title="Free">0</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {parts.map((part) => (
        <span key={part} title={chipName(part)} className={`rounded-sm border px-1 py-px ${costChipClass(part)}`}>
          {part}
        </span>
      ))}
    </span>
  );
}

// -- Vessel / Mine tile ---------------------------------------------------

// A right-click opens the inspector instead of the browser's menu.
function inspectOnRightClick(onInspect?: () => void) {
  return onInspect
    ? (e: React.MouseEvent) => {
        e.preventDefault();
        onInspect();
      }
    : undefined;
}

function VesselTile({
  card,
  ownerIsMe,
  selected = false,
  selectable = false,
  aimed = false,
  lit = false,
  isFlagship = false,
  onClick,
  onInspect,
}: {
  card: CardData;
  ownerIsMe: boolean;
  selected?: boolean;
  selectable?: boolean;
  // A legal pick for the card or ability being aimed.
  aimed?: boolean;
  // The card acting in the log line being replayed.
  lit?: boolean;
  isFlagship?: boolean;
  onClick?: () => void;
  onInspect?: () => void;
}) {
  const detected = !!card.detected;
  const tapped = card.tapped || card.mc_exhausted;
  // Detection rule: opponent's undetected vessels render ghosted with a
  // dashed cyan outline. Own vessels are always solid (you always know
  // where your own subs are).
  const ghosted = !ownerIsMe && !detected && !isFlagship;

  const flagshipFrame = isFlagship
    ? 'border-amber-300 shadow-[0_0_0_2px_rgba(251,191,36,0.25)]'
    : '';
  const baseBorder = ghosted
    ? 'border-cyan-500/40 border-dashed'
    : ownerIsMe
      ? 'border-sky-700'
      : 'border-red-700';
  const selectedFrame = selected ? 'border-yellow-300' : '';
  const opacity = ghosted ? 'opacity-60' : tapped ? 'opacity-70' : '';
  const litFrame = lit ? 'ring-2 ring-amber-300' : '';

  const hull = card.hull ?? card.toughness ?? 0;
  const power = card.power ?? 0;
  const damage = card.damage ?? 0;

  const Tag = onClick ? 'button' : 'div';
  // Not `disabled`: a disabled button takes no right-click, and every tile inspects.
  const aimedFrame = aimed ? 'border-amber-300 shadow-[0_0_0_2px_rgba(252,211,77,0.45)]' : '';

  // A Flagship's number is its hull left (it never fires); a Vessel's, its power and hull left.
  const left = Math.max(0, hull - damage);
  const numbers = isFlagship ? `${left}/${hull}` : `${power}/${left}`;
  const numbersName = isFlagship ? `Flagship hull ${left} of ${hull}` : `Power ${power}, hull ${left} of ${hull}`;

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      // A tile's own click is not a click on its band, which plays a primed hand card there.
      onClick={onClick && selectable ? (e: React.MouseEvent) => { e.stopPropagation(); onClick(); } : undefined}
      onContextMenu={inspectOnRightClick(onInspect)}
      aria-disabled={onClick ? !selectable : undefined}
      data-card={card.id}
      data-aimed={aimed || undefined}
      data-lit={lit || undefined}
      className={`group relative w-full text-left border-2 bg-slate-950/90 px-1 py-0.5 transition shadow-[inset_0_0_18px_rgba(8,47,73,0.6)] ${baseBorder} ${flagshipFrame} ${aimedFrame} ${selectedFrame} ${litFrame} ${opacity} ${selectable ? 'hover:border-cyan-200 cursor-pointer' : ''}`}
      title={`${card.name} — ${bandOf(card)}${detected ? ' · detected' : ''}`}
    >
      <div className="flex items-start gap-1">
        <DepthsArt
          cardName={card.name}
          imageUrl={card.image_url}
          variant={variantForCard(card, isFlagship)}
          className={`h-8 w-8 shrink-0 border border-cyan-900/50 ${ghosted ? 'blur-[1px] saturate-50' : ''}`}
        />
        <div className="min-w-0 flex-1">
          <div className="line-clamp-2 text-[11px] font-bold leading-tight text-slate-100">
            {isFlagship && <span className="mr-0.5 text-amber-300" title="Flagship">{'★'}</span>}
            {card.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[10px] leading-none">
            <span
              className="shrink-0 rounded-sm border border-amber-500/40 bg-black/70 px-1 font-bold text-amber-200"
              title={numbersName}
            >
              {numbers}
            </span>
            {hull > 0 && (
              <div className="flex-1">
                <HullBar damage={damage} hull={hull} compact={!isFlagship} />
              </div>
            )}
            <KeywordIcons card={card} />
            {tapped && <span role="img" aria-label="Fired" title="Fired" className="text-amber-400">⦿</span>}
            {!ownerIsMe && !isFlagship && (detected ? (
              <span role="img" aria-label="Detected" title="Detected" className="text-rose-300">◉</span>
            ) : (
              <span role="img" aria-label="Undetected" title="Undetected" className="text-cyan-400/80">≈</span>
            ))}
          </div>
        </div>
      </div>
    </Tag>
  );
}

function MineTile({ card, ownerIsMe, onInspect }: { card: CardData; ownerIsMe: boolean; onInspect?: () => void }) {
  return (
    <div
      onContextMenu={inspectOnRightClick(onInspect)}
      data-card={card.id}
      className={`flex h-6 items-center gap-1 border px-1 text-[10px] font-bold ${
        ownerIsMe
          ? 'border-amber-700/70 bg-amber-950/40 text-amber-200'
          : 'border-rose-700/70 bg-rose-950/40 text-rose-200'
      }`}
      title={`${card.name} (Mine @ ${bandOf(card)})`}
    >
      <DepthsArt
        cardName={card.name}
        imageUrl={card.image_url}
        variant="mine"
        className="h-4 w-4 shrink-0 border border-amber-700/50"
      />
      <span className="truncate">{card.name}</span>
    </div>
  );
}

// -- Depth ladder row -----------------------------------------------------

/** What deploying the active hand Vessel at a band costs, and why it cannot be paid. */
interface BandPrice {
  cost: DepthsCost;
  shortfall: string | null;
}

function DepthRow({
  band,
  myVessels,
  oppVessels,
  myMines,
  oppMines,
  myFlagship,
  oppFlagship,
  price,
  renderVessel,
  onInspect,
  onDropCard,
}: {
  band: DepthBand;
  myVessels: CardData[];
  oppVessels: CardData[];
  myMines: CardData[];
  oppMines: CardData[];
  myFlagship: CardData | null;
  oppFlagship: CardData | null;
  // While a hand Vessel is primed or dragged: its price here.
  price: BandPrice | null;
  // A Vessel's tile and what hangs under it; the board decides what a click does.
  renderVessel: (card: CardData, ownerIsMe: boolean, isFlagship: boolean) => ReactNode;
  onInspect: (card: CardData) => void;
  onDropCard?: (cardId: string, band: DepthBand) => void;
}) {
  const accent = BAND_ACCENT[band];
  const showOppFlagship = oppFlagship && bandOf(oppFlagship) === band;
  const showMyFlagship = myFlagship && bandOf(myFlagship) === band;

  // Friendly half of this band is a drop zone for hand cards. The
  // engine handles the actual play resolution (vessel vs. mine) — we just
  // forward cardId + band via onDropCard.
  const zone = useCardZone({
    zoneId: DEPTHS_BAND_ZONE(band, 'me'),
    engineId: DEPTHS_ENGINE_ID,
    onPlay: (cardId) => {
      if (onDropCard) onDropCard(cardId, band);
    },
  });

  const bandName = band.charAt(0) + band.slice(1).toLowerCase();
  return (
    <div
      className="relative grid grid-cols-[4.5rem_1fr] gap-1.5 border-y border-cyan-900/30"
      style={{ background: BAND_BG[band] }}
      onClick={zone.onClick}
      onDragOver={zone.onDragOver}
      onDragLeave={zone.onDragLeave}
      onDrop={zone.onDrop}
    >
      <ZoneHighlight
        isValid={zone.isValid}
        isHovered={zone.isHovered}
        hasActiveCard={zone.hasActiveCard}
        activeAccent={zone.activeAccent}
      />
      <div
        className="flex flex-col items-start justify-center px-1.5"
        style={{ borderRight: `1px solid ${accent}33` }}
        title={`${bandName}: detecting a Vessel here costs ${1 + DETECT_DIFFICULTY[band]} Sonar`}
      >
        <div className="text-[10px] uppercase tracking-[0.14em]" style={{ color: accent }}>
          {band}
        </div>
      </div>
      <div className="flex flex-col gap-0.5 py-0.5 pr-1">
        {/* Opponent half (top of band) */}
        <div className="grid min-h-[1.25rem] grid-cols-[1fr_auto] items-center gap-1.5">
          <div className="flex flex-wrap gap-1">
            {showOppFlagship && (
              <div className="w-[10.5rem]">
                {renderVessel(oppFlagship!, false, true)}
              </div>
            )}
            {oppVessels.map((v) => (
              <div key={v.id} className="w-[9.5rem]">
                {renderVessel(v, false, false)}
              </div>
            ))}
          </div>
          {oppMines.length > 0 && (
            <div className="flex flex-col items-end gap-0.5">
              {oppMines.map((m) => <MineTile key={m.id} card={m} ownerIsMe={false} onInspect={() => onInspect(m)} />)}
            </div>
          )}
        </div>
        {/* Mirror line — subtle waterline divider */}
        <div className="h-px bg-cyan-500/10" />
        {/* Own half (bottom of band) */}
        <div className="grid min-h-[1.25rem] grid-cols-[1fr_auto] items-center gap-1.5">
          <div className="flex flex-wrap gap-1">
            {showMyFlagship && (
              <div className="w-[10.5rem]">
                {renderVessel(myFlagship!, true, true)}
              </div>
            )}
            {myVessels.map((v) => (
              <div key={v.id} className="w-[9.5rem]">
                {renderVessel(v, true, false)}
              </div>
            ))}
          </div>
          {(price || myMines.length > 0) && (
            <div className="flex flex-col items-end gap-0.5">
              {price && (
                <div
                  data-band-price={band}
                  title={price.shortfall ?? `Deploy here for ${formatDepthsCost(price.cost)}`}
                  className={`flex items-center gap-1 text-[10px] font-bold ${price.shortfall ? 'opacity-70' : ''}`}
                >
                  {price.shortfall && <span role="img" aria-label="Can't pay" className="text-rose-400">⚠</span>}
                  <Cost cost={price.cost} />
                </div>
              )}
              {myMines.map((m) => <MineTile key={m.id} card={m} ownerIsMe onInspect={() => onInspect(m)} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// -- Combat prompt --------------------------------------------------------

// One attacker at a defence prompt, as the server's combat context sends it.
interface DepthsIncomingAttack {
  attacker_id: string;
  target_id?: string;
  firing_band?: string;
  power?: number;
  detected?: boolean;
  // False when no detection can reach it (Iron Discipline); a missing key is true (DEP-8 adds it).
  detectable?: boolean;
  // Sonar to detect it now; 0 once detected.
  cost?: number;
  // Your Vessels that can intercept it (at the detection prompt: once detected).
  interceptors?: string[];
}

interface DepthsCombatPrompt {
  phase?: string;
  attacking_player?: string;
  defending_player?: string;
  attackers?: DepthsIncomingAttack[];
  legal_interceptors?: string[];
}

// A staged attacker in your volley; Fire sends the whole list.
interface StagedAttack {
  attacker_id: string;
  target_id: string;
  firing_band: DepthBand;
}

// A Vessel fires from its own band or any band above it. With no band
// chosen it fires from the target's band when that is at or above its own.
function defaultFiringBand(vessel: CardData, target: CardData | null): DepthBand {
  const own = bandOf(vessel);
  if (!target) return own;
  const theirs = bandOf(target);
  return DEPTH_BANDS.indexOf(theirs) <= DEPTH_BANDS.indexOf(own) ? theirs : own;
}

// -- A seat's numbers ------------------------------------------------------

function SeatInfo({
  player,
  flagship,
  handSize,
  wreckage,
  mine,
}: {
  player: PlayerData | null;
  flagship: CardData | null;
  handSize: number;
  wreckage: number;
  mine: boolean;
}) {
  const hull = flagship?.hull ?? flagship?.toughness ?? 25;
  const left = flagship ? Math.max(0, hull - (flagship.damage ?? 0)) : 0;
  const tone = mine ? { name: 'text-emerald-200', t: ['#fb923c', '#451a07'], s: ['#22d3ee', '#082f3f'] }
    : { name: 'text-rose-200', t: ['#fb7185', '#3f0c14'], s: ['#67e8f9', '#082f3f'] };
  return (
    <div className={`flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] ${mine ? 'justify-end' : ''}`}>
      <span className={`truncate text-sm font-black ${tone.name}`}>{player?.name || (mine ? 'Player' : 'Opponent')}</span>
      <Count glyph="⛨" value={`${left}/${hull}`} name={`Flagship hull ${left} of ${hull}`} />
      <ChargePill label="T" pool="Torpedo" current={player?.tc ?? 0} max={player?.tc_max} fg={tone.t[0]} bg={tone.t[1]} />
      <ChargePill label="S" pool="Sonar" current={player?.sc ?? 0} max={player?.sc_max} fg={tone.s[0]} bg={tone.s[1]} />
      <span className="flex items-center gap-1.5 text-slate-400">
        <Count glyph="✋" value={handSize} name={`Hand ${handSize}`} />
        <Count glyph="▤" value={player?.library_size ?? 0} name={`Library ${player?.library_size ?? 0}`} />
        <Count glyph="⚓" value={wreckage} name={`Wreckage ${wreckage}`} />
      </span>
    </div>
  );
}

// -- Game board frame -----------------------------------------------------

export interface DepthsGameBoardProps {
  gameState: GameState;
  playerId: string;
  opponentId: string | null;
  myPlayer: PlayerData | null;
  opponentPlayer: PlayerData | null;
  myFlagship: CardData | null;
  opponentFlagship: CardData | null;
  myVessels: CardData[];
  opponentVessels: CardData[];
  myMines: CardData[];
  opponentMines: CardData[];
  isMyTurn: boolean;
  canPlayCard: (card: CardData) => boolean;
  canUseVessel: (card: CardData) => boolean;
  // `targets` rows hold one id each: an Action's targets or a Crew's or Weapon's Vessel.
  // `xValue` is the X chosen for a card whose cost has one.
  onPlayCard: (cardId: string, depthBand?: DepthBand, targets?: string[][], xValue?: number) => void;
  onDive: (vesselId: string) => void;
  onSurface: (vesselId: string) => void;
  onLayMine: (cardId: string, depthBand: DepthBand) => void;
  onDeclareAttackers: (
    attackers: { attacker_id: string; target_id?: string; firing_band?: string }[],
  ) => void;
  onDetect: (targets: string[]) => void;
  onDeclareInterceptors: (
    interceptors: { attacker_id: string; interceptor_id: string }[],
  ) => void;
  onActivateAbility: (sourceId: string, abilityIndex?: number, targets?: string[][]) => void;
  onEndTurn: () => void;
  /** The engine's reason for the last refused move, shown beside the hand. */
  refusal?: string | null;
}

// A card or ability waiting for its targets: the tiles `legal` accepts are
// highlighted, and a click on one picks it. The `count`th pick sends.
interface Aim {
  name: string;
  // A host for a Crew or Weapon, or a target.
  kind: 'host' | 'target';
  // The hand card being played, if a card and not an ability.
  cardId?: string;
  legal: (card: CardData) => boolean;
  count: number;
  picked: string[];
  send: (targets: string[][]) => void;
}

// A card whose cost has an X, waiting for the person to choose it.
interface XAsk {
  card: CardData;
  value: number;
  max: number;
  send: (x: number) => void;
}

// How long a replayed log line keeps its cards lit: the kit's step.
const LIT_MS = 400;

export function DepthsGameBoard({
  gameState,
  playerId,
  myPlayer,
  opponentPlayer,
  myFlagship,
  opponentFlagship,
  myVessels,
  opponentVessels,
  myMines,
  opponentMines,
  isMyTurn,
  canPlayCard,
  canUseVessel,
  onPlayCard,
  onDive,
  onSurface,
  onLayMine,
  onDeclareAttackers,
  onDetect,
  onDeclareInterceptors,
  onActivateAbility,
  onEndTurn,
  refusal = null,
}: DepthsGameBoardProps) {
  const [selectedAttackerId, setSelectedAttackerId] = useState<string | null>(null);
  const [pendingMineCardId, setPendingMineCardId] = useState<string | null>(null);
  const [aim, setAim] = useState<Aim | null>(null);
  const [xAsk, setXAsk] = useState<XAsk | null>(null);
  const [volley, setVolley] = useState<StagedAttack[]>([]);
  const [pendingDetections, setPendingDetections] = useState<string[]>([]);
  const [interceptorAssignments, setInterceptorAssignments] = useState<Record<string, string>>({});
  const [lit, setLit] = useState<readonly string[]>([]);
  const litTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inspector = useCardInspector();
  const {
    pendingChoice,
    handleChoiceSubmit,
    isLoading: isSubmittingChoice,
  } = usePendingChoice();
  // The hand card being primed or dragged, whose price each band shows.
  const activeCardId = useCardZoneStore((s) => (s.engineId === DEPTHS_ENGINE_ID ? s.dragCardId ?? s.primedCardId : null));

  // Your attack is staged in Maneuver and sent once, as this turn's attack.
  const inManeuver = isMyTurn && gameState.depths_phase === 'PRECOMBAT_MAIN';
  useEffect(() => {
    setVolley([]);
  }, [inManeuver, gameState.turn_number]);

  // An aim or an X outlives neither your turn nor a phase.
  useEffect(() => {
    setAim(null);
    setXAsk(null);
  }, [isMyTurn, gameState.depths_phase, gameState.turn_number]);

  useEffect(() => {
    if (!aim && !xAsk) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAim(null);
        setXAsk(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aim, xAsk]);

  useEffect(() => () => {
    if (litTimer.current) clearTimeout(litTimer.current);
  }, []);

  // The log of both seats; while the other seat's lines replay, each lights its cards.
  const logEntries = useMemo(
    () => personalLog(gameState.game_log ?? [], myPlayer?.name),
    [gameState.game_log, myPlayer?.name],
  );
  const lightUp = useCallback((entry: LogEntry) => {
    if (litTimer.current) clearTimeout(litTimer.current);
    setLit(entry.card_ids ?? []);
    litTimer.current = setTimeout(() => setLit([]), LIT_MS);
  }, []);

  // The defence prompts: the server sets the combat context while one is open.
  const combatPrompt = (gameState.depths_combat || {}) as DepthsCombatPrompt;
  const pendingAttacks = combatPrompt.attackers || [];
  const isInterceptor = combatPrompt.phase === 'declare_interceptors' && combatPrompt.defending_player === playerId;
  const isDetectionWindow = combatPrompt.phase === 'detection_resolution' && combatPrompt.defending_player === playerId;
  const attackKey = pendingAttacks.map((a) => a.attacker_id).join('|');

  useEffect(() => {
    setInterceptorAssignments({});
    if (!isDetectionWindow) setPendingDetections([]);
  }, [isInterceptor, isDetectionWindow, attackKey]);

  // Group vessels + mines by band for fast row rendering.
  const myByBand = useMemo(() => groupByBand(myVessels, myFlagship), [myVessels, myFlagship]);
  const oppByBand = useMemo(() => groupByBand(opponentVessels, opponentFlagship), [opponentVessels, opponentFlagship]);
  const myMinesByBand = useMemo(() => groupMinesByBand(myMines), [myMines]);
  const oppMinesByBand = useMemo(() => groupMinesByBand(opponentMines), [opponentMines]);

  const cardsLookup = useMemo(() => {
    const map = new Map<string, CardData>();
    for (const c of gameState.battlefield) map.set(c.id, c);
    return map;
  }, [gameState.battlefield]);

  const cardsInfo = useMemo(() => readDepthsCards(gameState), [gameState]);

  // Each host's attachments, from the server's `attached_to`.
  const attachmentsByHost = useMemo(() => {
    const map = new Map<string, CardData[]>();
    for (const c of gameState.battlefield) {
      const host = cardsInfo[c.id]?.attached_to;
      if (host) map.set(host, [...(map.get(host) ?? []), c]);
    }
    return map;
  }, [gameState.battlefield, cardsInfo]);

  // Doctrines in play, yours first.
  const doctrines = useMemo(
    () => gameState.battlefield
      .filter(isDoctrine)
      .sort((a, b) => Number(b.controller === playerId) - Number(a.controller === playerId)),
    [gameState.battlefield, playerId],
  );

  const tc = myPlayer?.tc ?? 0;
  const sc = myPlayer?.sc ?? 0;

  // The inspector: name, cost, type line, current numbers and rules text.
  const describeCard = (card: CardData, onBoard: boolean): InspectableCard => {
    const info = cardsInfo[card.id];
    const hull = card.hull ?? card.toughness;
    const meta: { label: string; value: string }[] = [];
    if (onBoard && (card.damage ?? 0) > 0) meta.push({ label: 'Damage', value: String(card.damage) });
    const host = info?.attached_to ? cardsLookup.get(info.attached_to) : undefined;
    if (host) meta.push({ label: 'On', value: host.name });
    if (info?.charges != null) meta.push({ label: 'Charges', value: String(info.charges) });
    return {
      id: card.id,
      name: card.name,
      text: card.text,
      cost: formatDepthsCost(costOf(card)),
      stats: card.power != null || hull != null ? `${card.power ?? 0} / ${hull ?? 0}` : undefined,
      subtitle: typeLine(card),
      engine: 'depths',
      meta: meta.length > 0 ? meta : undefined,
    };
  };

  const inspectTile = (card: CardData) => inspector.open(describeCard(card, true), []);

  // Aiming ------------------------------------------------------------------
  const startAim = (next: Omit<Aim, 'picked'>) => {
    setPendingMineCardId(null);
    setXAsk(null);
    setAim({ ...next, picked: [] });
  };

  const sendAim = (current: Aim, picked: string[]) => {
    current.send(picked.map((id) => [id]));
    setAim(null);
  };

  const pickAim = (card: CardData) => {
    if (!aim || !aim.legal(card)) return;
    const picked = aim.picked.includes(card.id)
      ? aim.picked.filter((id) => id !== card.id)
      : [...aim.picked, card.id];
    if (picked.length >= aim.count) sendAim(aim, picked);
    else setAim({ ...aim, picked });
  };

  // Hand interactions --------------------------------------------------------
  const playOf = (card: CardData): DepthsPlay =>
    cardsInfo[card.id]?.play ?? (isMine(card) ? 'mine' : 'deploy');

  // Cast an Action or Doctrine: with its X when its cost has one, at its targets when it takes some.
  const cast = (card: CardData, x?: number) => {
    const target = cardsInfo[card.id]?.target;
    const send = (targets?: string[][]) => {
      if (x === undefined) {
        if (targets) onPlayCard(card.id, undefined, targets);
        else onPlayCard(card.id);
      } else {
        onPlayCard(card.id, undefined, targets, x);
      }
    };
    if (!target) {
      send();
      return;
    }
    startAim({
      name: card.name,
      kind: 'target',
      cardId: card.id,
      legal: (c) => isVesselCard(c)
        && (target.side === 'any' || (target.side === 'own') === (c.controller === playerId))
        && (target.flagship || !isFlagshipCard(c)),
      count: Math.max(1, target.count),
      send: (targets) => send(targets),
    });
  };

  // Play, once the person confirms it in the inspector, by how the server says the card plays.
  const resolveHandPlay = (card: CardData) => {
    setSelectedAttackerId(null);
    switch (playOf(card)) {
      case 'mine':
        // The band buttons over the ladder commit it.
        setAim(null);
        setXAsk(null);
        setPendingMineCardId(pendingMineCardId === card.id ? null : card.id);
        return;
      case 'cast': {
        const cost = costOf(card);
        if (cost.x) {
          setAim(null);
          setPendingMineCardId(null);
          setXAsk({ card, value: 1, max: Math.max(1, maxX(cost, tc, sc)), send: (x) => cast(card, x) });
          return;
        }
        cast(card);
        return;
      }
      case 'attach':
        startAim({
          name: card.name,
          kind: 'host',
          cardId: card.id,
          legal: (c) => isVesselCard(c) && c.controller === playerId && !isFlagshipCard(c),
          count: 1,
          send: (targets) => onPlayCard(card.id, undefined, targets),
        });
        return;
      default:
        // A Vessel deploys at its own band; a drag onto a band picks another.
        onPlayCard(card.id);
    }
  };

  const handleHandClick = (card: CardData) => {
    const playable = canPlayCard(card);
    const cost = costOf(card);
    const reason = !isMyTurn ? 'Not your turn' : chargeShortfall(cost, tc, sc, cost.x ? 1 : 0);
    inspector.open(describeCard(card, false), [
      {
        label: playOf(card) === 'mine' ? 'Play (pick band)' : 'Play',
        variant: 'primary',
        disabled: !playable,
        disabledReason: !playable ? reason ?? undefined : undefined,
        onClick: () => {
          resolveHandPlay(card);
        },
      },
    ]);
  };

  // The active hand Vessel's price at a band, from the server's `band_costs`.
  const activeBandCosts = activeCardId ? cardsInfo[activeCardId]?.band_costs : undefined;
  const bandPrice = (band: DepthBand): BandPrice | null => {
    const cost = activeBandCosts?.[band];
    return cost ? { cost, shortfall: chargeShortfall(cost, tc, sc) } : null;
  };

  // Abilities ----------------------------------------------------------------
  const abilityReason = (ability: DepthsAbility): string | null => {
    if (!isMyTurn) return 'Not your turn';
    if (ability.used) return 'Already used';
    return chargeShortfall(ability.cost, tc, sc);
  };

  const activate = (source: CardData, ability: DepthsAbility) => {
    if (ability.targets > 0) {
      startAim({
        name: source.name,
        kind: 'target',
        legal: isVesselCard,
        count: ability.targets,
        send: (targets) => onActivateAbility(source.id, ability.index, targets),
      });
      return;
    }
    onActivateAbility(source.id, ability.index);
  };

  const renderAbilities = (source: CardData) => {
    const abilities = cardsInfo[source.id]?.abilities ?? [];
    if (abilities.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-1">
        {abilities.map((ability) => {
          const reason = abilityReason(ability);
          return (
            <DisabledReason key={ability.index} reason={reason}>
              <button
                type="button"
                onClick={() => activate(source, ability)}
                disabled={!!reason}
                title={reason ?? undefined}
                className="flex items-center gap-1 border border-violet-700 bg-violet-950/60 px-2 py-1 text-[11px] font-bold text-violet-100 hover:border-violet-300 disabled:opacity-40"
              >
                <Cost cost={ability.cost} />
                <span>{abilityText(ability.text)}</span>
              </button>
            </DisabledReason>
          );
        })}
      </div>
    );
  };

  // Combat interactions -----------------------------------------------------
  // Any of your Vessels can be selected on your turn, to dive, surface or
  // use an ability; only one that can fire stages an attack.
  const canSelect = (card: CardData) => isMyTurn && card.controller === playerId && !isFlagshipCard(card);

  const handleClickMyVessel = (card: CardData) => {
    if (!canSelect(card) && selectedAttackerId !== card.id) return;
    if (selectedAttackerId === card.id) {
      setSelectedAttackerId(null);
      return;
    }
    setSelectedAttackerId(card.id);
  };

  const selected = selectedAttackerId ? cardsLookup.get(selectedAttackerId) : undefined;
  // The selected Vessel can fire now: a click on an enemy Vessel or Flagship stages its attack.
  const canFire = inManeuver && !!selected && canUseVessel(selected);

  // A click on a target stages the selected Vessel's attack on it.
  const stageAttack = (target: CardData) => {
    if (!canFire || !selected) return;
    const staged: StagedAttack = {
      attacker_id: selected.id,
      target_id: target.id,
      firing_band: defaultFiringBand(selected, target),
    };
    setVolley((prev) => [...prev.filter((a) => a.attacker_id !== selected.id), staged]);
    setSelectedAttackerId(null);
  };

  const renderAttachments = (host: CardData) => {
    const attachments = attachmentsByHost.get(host.id) ?? [];
    if (attachments.length === 0) return null;
    return (
      <div className="mt-0.5 flex flex-wrap gap-0.5">
        {attachments.map((a) => {
          const charges = cardsInfo[a.id]?.charges;
          return (
            <span
              key={a.id}
              data-card={a.id}
              onContextMenu={inspectOnRightClick(() => inspectTile(a))}
              title={a.name}
              className="flex max-w-full items-center gap-1 border border-slate-700 bg-slate-900/80 px-1 text-[9px] text-slate-200"
            >
              <span className="truncate">{a.name}</span>
              {charges != null && <span className="font-bold text-amber-200">{charges}</span>}
            </span>
          );
        })}
      </div>
    );
  };

  // A Vessel's tile: while aiming, a click picks a legal target; otherwise it
  // selects your Vessel or stages the selected one's attack on theirs.
  const renderVessel = (card: CardData, ownerIsMe: boolean, isFlagship: boolean) => {
    const aimed = !!aim && aim.legal(card);
    let onClick: (() => void) | undefined;
    let selectable = false;
    if (aim) {
      onClick = () => pickAim(card);
      selectable = aimed;
    } else if (!ownerIsMe) {
      onClick = () => stageAttack(card);
      selectable = canFire;
    } else if (!isFlagship) {
      onClick = () => handleClickMyVessel(card);
      selectable = canSelect(card);
    }
    return (
      <>
        <VesselTile
          card={card}
          ownerIsMe={ownerIsMe}
          isFlagship={isFlagship}
          aimed={aimed}
          lit={lit.includes(card.id)}
          selectable={selectable}
          selected={selectedAttackerId === card.id || !!aim?.picked.includes(card.id)}
          onClick={onClick}
          onInspect={() => inspectTile(card)}
        />
        {renderAttachments(card)}
      </>
    );
  };

  const setVolleyBand = (attackerId: string, band: DepthBand) => {
    setVolley((prev) => prev.map((a) => (a.attacker_id === attackerId ? { ...a, firing_band: band } : a)));
  };

  const fireVolley = () => {
    if (volley.length === 0) return;
    onDeclareAttackers(volley.map((a) => ({ ...a })));
    setVolley([]);
  };

  // Detection: each attacker's price comes from the server's context.
  const sonarCommitted = pendingAttacks
    .filter((a) => pendingDetections.includes(a.attacker_id))
    .reduce((sum, a) => sum + (a.cost ?? 0), 0);
  const toggleDetection = (attack: DepthsIncomingAttack) => {
    setPendingDetections((prev) => (
      prev.includes(attack.attacker_id)
        ? prev.filter((id) => id !== attack.attacker_id)
        : [...prev, attack.attacker_id]
    ));
  };
  const submitDetections = (ids: string[]) => {
    onDetect(ids);
    setPendingDetections([]);
  };

  // Interceptor declaration
  const submitInterceptors = (assignments: Record<string, string>) => {
    const interceptors = Object.entries(assignments)
      .filter(([, blockerId]) => blockerId)
      .map(([attacker_id, interceptor_id]) => ({ attacker_id, interceptor_id }));
    onDeclareInterceptors(interceptors);
  };

  // Mine placement: picks a band, then dispatches.
  const handleMineBandPick = (band: DepthBand) => {
    if (!pendingMineCardId) return;
    onLayMine(pendingMineCardId, band);
    setPendingMineCardId(null);
  };

  // Whose turn and what to do now: the pending decision wins over the turn.
  const myChoice = pendingChoice && pendingChoice.player === playerId ? pendingChoice : null;
  const phase = phaseWord(gameState.depths_phase);
  let prompt: string | null = null;
  if (myChoice?.choice_type === 'discard') prompt = `Discard ${myChoice.min_choices}`;
  else if (myChoice?.choice_type === 'modal') prompt = myChoice.prompt;
  else if (isDetectionWindow) prompt = 'Detect?';
  else if (isInterceptor) prompt = 'Intercept?';
  else if (xAsk) prompt = 'Choose X';
  else if (aim) prompt = aim.kind === 'host' ? 'Pick a host' : 'Pick a target';
  else if (pendingMineCardId) prompt = 'Pick a band';
  else if (canFire) prompt = 'Pick a target';
  else if (isMyTurn && phase) prompt = `Your turn · ${phase}`;
  const turn = gameState.is_game_over ? 'over' : isMyTurn ? 'mine' : 'theirs';
  const handSize = (pid: string | null | undefined, player: PlayerData | null) =>
    pid === playerId ? gameState.hand.length : player?.hand_size ?? 0;
  const wreckage = (pid: string | null | undefined) => (pid ? (gameState.graveyard?.[pid] || []).length : 0);

  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5 bg-[#03070d] p-2 text-slate-100 selection:bg-cyan-700/40">
      {/* === Both seats and whose turn it is === */}
      <header className="grid grid-cols-1 items-center gap-x-3 gap-y-1 border-b border-cyan-900/40 pb-1.5 md:grid-cols-[1fr_auto_1fr]">
        <SeatInfo
          player={opponentPlayer}
          flagship={opponentFlagship}
          handSize={handSize(opponentPlayer?.id, opponentPlayer)}
          wreckage={wreckage(opponentPlayer?.id)}
          mine={false}
        />
        <div className="flex items-center justify-center gap-2">
          <Count glyph="⏱" value={gameState.turn_number} name={`Turn ${gameState.turn_number}`} />
          <TurnBanner turn={turn} opponent={opponentPlayer?.name || 'Opponent'} prompt={prompt} className="max-w-[18rem]" />
          <DisabledReason reason={isMyTurn ? null : 'Not your turn'}>
            <button
              type="button"
              data-primary-action
              onClick={onEndTurn}
              disabled={!isMyTurn}
              className="border border-rose-700 bg-rose-900/60 px-3 py-1 text-[11px] font-black text-rose-100 hover:border-rose-300 disabled:opacity-40"
            >
              End turn
            </button>
          </DisabledReason>
        </div>
        <SeatInfo
          player={myPlayer}
          flagship={myFlagship}
          handSize={gameState.hand.length}
          wreckage={wreckage(playerId)}
          mine
        />
      </header>

      {/* === The ladder, and beside it what you have selected and the log === */}
      <main className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto md:grid-cols-[minmax(0,1fr)_15rem] md:overflow-hidden">
        <div className="flex min-w-0 flex-col gap-2 md:overflow-y-auto">
          {(isInterceptor || isDetectionWindow) && (
            <section className="border-2 border-rose-500 bg-rose-950/40 p-2">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wide text-rose-200">
                  {isDetectionWindow ? 'Detection Window' : 'Declare Interceptors'}
                </div>
                {isDetectionWindow ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => submitDetections(pendingDetections)}
                      disabled={pendingDetections.length === 0}
                      className="bg-cyan-700 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white disabled:opacity-40"
                    >
                      Detect ({sonarCommitted}S)
                    </button>
                    <button
                      onClick={() => submitDetections([])}
                      className="bg-slate-800 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white"
                    >
                      Detect none
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => submitInterceptors(interceptorAssignments)}
                      className="bg-emerald-700 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white"
                    >
                      Confirm Intercept
                    </button>
                    <button
                      onClick={() => submitInterceptors({})}
                      className="bg-slate-800 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white"
                    >
                      Take Hit
                    </button>
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                {pendingAttacks.map((attack) => {
                  const card = cardsLookup.get(attack.attacker_id);
                  const name = card?.name ?? attack.attacker_id;
                  const target = cardsLookup.get(attack.target_id || '')?.name || 'Target';
                  const line = `${attack.power ?? card?.power ?? 0} pow @ ${attack.firing_band ?? (card ? bandOf(card) : '')} → ${target}`;
                  if (isDetectionWindow) {
                    const cost = attack.cost ?? 0;
                    const chosen = pendingDetections.includes(attack.attacker_id);
                    const affordable = chosen || sonarCommitted + cost <= sc;
                    let answer: ReactNode;
                    if (attack.detected) {
                      answer = <span className="text-rose-300">detected</span>;
                    } else if (attack.detectable === false) {
                      answer = (
                        <span role="img" aria-label="Can't be detected" title="Can't be detected" className="text-slate-400">
                          ⊘
                        </span>
                      );
                    } else {
                      answer = (
                        <label className={`flex items-center gap-1 ${affordable ? 'text-cyan-200' : 'text-slate-500'}`}>
                          <input
                            type="checkbox"
                            checked={chosen}
                            disabled={!affordable}
                            onChange={() => toggleDetection(attack)}
                            aria-label={`Detect ${name}`}
                          />
                          {cost}S
                        </label>
                      );
                    }
                    return (
                      <div key={attack.attacker_id} className="grid grid-cols-[1fr_auto] items-center gap-2 border border-rose-800 bg-black/30 p-2 text-[11px]">
                        <div>
                          <div className="font-bold text-rose-100">{name}</div>
                          <div className="text-rose-300/80">{line}</div>
                        </div>
                        {answer}
                      </div>
                    );
                  }
                  if (!attack.detected) {
                    return (
                      <div key={attack.attacker_id} className="border border-rose-800 bg-black/30 p-2 text-[11px] text-rose-200">
                        <span className="font-bold">{name}</span> · undetected
                      </div>
                    );
                  }
                  const assignedElsewhere = new Set(
                    Object.entries(interceptorAssignments)
                      .filter(([attackerId]) => attackerId !== attack.attacker_id)
                      .map(([, vid]) => vid),
                  );
                  const choices = (attack.interceptors || [])
                    .map((id) => cardsLookup.get(id))
                    .filter((v): v is CardData => !!v)
                    .filter((v) => !assignedElsewhere.has(v.id) || interceptorAssignments[attack.attacker_id] === v.id);
                  return (
                    <div key={attack.attacker_id} className="grid gap-2 border border-rose-800 bg-black/30 p-2 sm:grid-cols-[1fr_1fr]">
                      <div className="text-[11px]">
                        <div className="font-bold text-rose-100">{name}</div>
                        <div className="text-rose-300/80">{line}</div>
                      </div>
                      <select
                        aria-label={`Interceptor for ${name}`}
                        value={interceptorAssignments[attack.attacker_id] || ''}
                        onChange={(e) => setInterceptorAssignments((prev) => ({
                          ...prev,
                          [attack.attacker_id]: e.target.value,
                        }))}
                        className="border border-rose-800 bg-slate-950 px-2 py-1 text-xs text-slate-100"
                      >
                        <option value="">No intercept</option>
                        {choices.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} ({v.power ?? 0}/{v.hull ?? v.toughness ?? 0}) @ {bandOf(v)}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* The Depth Ladder itself */}
          <section className="border border-cyan-900/50 bg-black/40 shadow-[inset_0_0_60px_rgba(8,47,73,0.5)]">
            {(aim || pendingMineCardId) && (
              <div className="flex items-center justify-end gap-1.5 border-b border-cyan-900/30 bg-cyan-950/40 px-2 py-1">
                {aim && (
                  <>
                    <span className="text-[10px] uppercase tracking-wide text-amber-300">{aim.name}</span>
                    {aim.count > 1 && (
                      <button
                        onClick={() => sendAim(aim, aim.picked)}
                        disabled={aim.picked.length === 0}
                        className="border border-amber-700 bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200 hover:border-amber-300 disabled:opacity-40"
                      >
                        Confirm ({aim.picked.length})
                      </button>
                    )}
                    <button
                      onClick={() => setAim(null)}
                      className="ml-1 border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] uppercase text-slate-400"
                    >
                      Cancel
                    </button>
                  </>
                )}
                {pendingMineCardId && (
                  <>
                    <span className="text-[10px] uppercase tracking-wide text-amber-300">Lay Mine</span>
                    {DEPTH_BANDS.map((b) => (
                      <button
                        key={b}
                        onClick={() => handleMineBandPick(b)}
                        className="border border-amber-700 bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200 hover:border-amber-300"
                      >
                        {b.slice(0, 4)}
                      </button>
                    ))}
                    <button
                      onClick={() => setPendingMineCardId(null)}
                      className="ml-1 border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] uppercase text-slate-400"
                    >
                      x
                    </button>
                  </>
                )}
              </div>
            )}
            <div>
              {DEPTH_BANDS.map((band) => (
                <DepthRow
                  key={band}
                  band={band}
                  myVessels={myByBand[band] || []}
                  oppVessels={oppByBand[band] || []}
                  myMines={myMinesByBand[band] || []}
                  oppMines={oppMinesByBand[band] || []}
                  myFlagship={myFlagship}
                  oppFlagship={opponentFlagship}
                  price={bandPrice(band)}
                  renderVessel={renderVessel}
                  onInspect={inspectTile}
                  onDropCard={(cardId, targetBand) => {
                    const card = gameState.hand.find((c) => c.id === cardId);
                    if (!card) return;
                    const play = playOf(card);
                    if (play === 'mine') onLayMine(card.id, targetBand);
                    else if (play === 'deploy') onPlayCard(card.id, targetBand);
                  }}
                />
              ))}
            </div>
          </section>
        </div>

        {/* Beside the ladder: the volley, the selected Vessel, the Doctrines and the log */}
        <aside className="flex min-h-0 flex-col gap-2 md:overflow-y-auto">
          {inManeuver && volley.length > 0 && (
            <section className="border border-orange-800/60 bg-slate-950/70 p-2" aria-label="Volley">
              <div className="space-y-1">
                {volley.map((attack) => {
                  const vessel = cardsLookup.get(attack.attacker_id);
                  const target = cardsLookup.get(attack.target_id);
                  const reach = vessel ? DEPTH_BANDS.slice(0, DEPTH_BANDS.indexOf(bandOf(vessel)) + 1) : DEPTH_BANDS;
                  return (
                    <div key={attack.attacker_id} className="grid grid-cols-[1fr_auto] items-center gap-1 border border-orange-900/60 bg-black/40 px-2 py-1 text-[11px]">
                      <span className="truncate text-orange-100">
                        {vessel?.name ?? attack.attacker_id} {'→'} {target?.name ?? attack.target_id}
                      </span>
                      <select
                        aria-label={`Firing band for ${vessel?.name ?? attack.attacker_id}`}
                        value={attack.firing_band}
                        onChange={(e) => setVolleyBand(attack.attacker_id, e.target.value as DepthBand)}
                        className="border border-orange-900 bg-slate-950 px-1 py-0.5 text-[10px] uppercase text-orange-200"
                      >
                        {reach.map((band) => (
                          <option key={band} value={band}>{band}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  data-primary-action
                  onClick={fireVolley}
                  className="flex-1 border border-orange-400 bg-orange-700 px-2 py-1 text-[11px] font-black uppercase tracking-wider text-white hover:bg-orange-600"
                >
                  Fire ({volley.length})
                </button>
                <button
                  onClick={() => setVolley([])}
                  className="border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-300"
                >
                  Clear
                </button>
              </div>
            </section>
          )}

          {selected && (
            <section aria-label="Selected Vessel" className="space-y-1.5 border border-slate-800 bg-slate-950/70 p-2">
              <div className="flex items-center gap-2">
                <DepthsArt
                  cardName={selected.name}
                  imageUrl={selected.image_url}
                  variant={variantForCard(selected, !!selected.is_flagship)}
                  className="h-10 w-10 shrink-0 border border-cyan-900/50"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-100">{selected.name}</div>
                  <div className="text-[11px] text-slate-400" title={`Power ${selected.power ?? 0}, hull ${selected.hull ?? selected.toughness ?? 0}`}>
                    {selected.power ?? 0}/{selected.hull ?? selected.toughness ?? 0}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={() => onDive(selected.id)}
                  disabled={!isMyTurn || bandOf(selected) === 'CRUSH'}
                  className="border border-cyan-800 bg-cyan-950/60 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-cyan-200 hover:border-cyan-300 disabled:opacity-40"
                >
                  {'↓'} Dive (1S)
                </button>
                <button
                  onClick={() => onSurface(selected.id)}
                  disabled={!isMyTurn || bandOf(selected) === 'SURFACE'}
                  className="border border-sky-800 bg-sky-950/60 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-200 hover:border-sky-300 disabled:opacity-40"
                >
                  {'↑'} Surface
                </button>
              </div>
              {selected.controller === playerId && renderAbilities(selected)}
            </section>
          )}

          {doctrines.length > 0 && (
            <section aria-label="Doctrines" className="space-y-2 border border-slate-800 bg-slate-950/70 p-2 text-[11px] text-slate-400">
              {doctrines.map((d) => (
                <div key={d.id} className="space-y-1">
                  <div
                    data-card={d.id}
                    onContextMenu={inspectOnRightClick(() => inspectTile(d))}
                    title={d.text}
                    className={`font-bold ${d.controller === playerId ? 'text-emerald-200' : 'text-rose-200'}`}
                  >
                    {d.name}
                  </div>
                  {d.controller === playerId && renderAbilities(d)}
                </div>
              ))}
            </section>
          )}

          <ActionLog
            entries={logEntries}
            viewer={playerId}
            icons={DEPTHS_LOG_ICONS}
            onStep={lightUp}
            className="min-h-[7rem] flex-1 border border-slate-800 bg-slate-950/70"
          />
        </aside>
      </main>

      {/* === The hand, with the reason a move was refused and the X being chosen === */}
      <footer className="border-t border-cyan-900/40 bg-slate-950/80 pt-1.5">
        {(refusal || xAsk) && (
          <div className="flex flex-wrap items-center gap-3 px-1 pb-1.5">
            {xAsk && (
              <div className="flex items-center gap-1.5 text-[11px]" aria-label={`X for ${xAsk.card.name}`}>
                <span className="font-bold text-amber-200">X</span>
                <button
                  type="button"
                  aria-label="Less"
                  onClick={() => setXAsk({ ...xAsk, value: Math.max(1, xAsk.value - 1) })}
                  disabled={xAsk.value <= 1}
                  className="border border-slate-700 bg-slate-900 px-2 disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-5 text-center font-bold tabular-nums" title={`X ${xAsk.value}`}>{xAsk.value}</span>
                <button
                  type="button"
                  aria-label="More"
                  onClick={() => setXAsk({ ...xAsk, value: Math.min(xAsk.max, xAsk.value + 1) })}
                  disabled={xAsk.value >= xAsk.max}
                  className="border border-slate-700 bg-slate-900 px-2 disabled:opacity-40"
                >
                  +
                </button>
                <button
                  type="button"
                  data-primary-action
                  onClick={() => {
                    const chosen = xAsk;
                    setXAsk(null);
                    chosen.send(chosen.value);
                  }}
                  className="border border-amber-600 bg-amber-900/60 px-2 py-0.5 font-bold text-amber-100"
                >
                  Play
                </button>
                <button
                  type="button"
                  onClick={() => setXAsk(null)}
                  className="border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-400"
                >
                  Cancel
                </button>
              </div>
            )}
            <RefusalNote reason={refusal} />
          </div>
        )}
        <div className="flex gap-2 overflow-x-auto px-1 pb-1">
          {gameState.hand.map((card) => (
            <DepthsHandCard
              key={card.id}
              card={card}
              playable={canPlayCard(card)}
              dropsOnBand={playOf(card) === 'deploy' || playOf(card) === 'mine'}
              pending={pendingMineCardId === card.id || aim?.cardId === card.id || xAsk?.card.id === card.id}
              onInspect={() => handleHandClick(card)}
            />
          ))}
        </div>
      </footer>
      {(myChoice?.choice_type === 'discard' || myChoice?.choice_type === 'modal') && (
        <ChoiceModal
          pendingChoice={myChoice}
          battlefield={[]}
          hand={[]}
          graveyard={{}}
          players={gameState.players}
          onSubmit={handleChoiceSubmit}
          isLoading={isSubmittingChoice}
        />
      )}
    </div>
  );
}

/**
 * Hand-card tile wired to the shared card-zone primitive. Drag onto any of
 * the five friendly depth bands (or click-prime + click a band) to play.
 * Click on the tile itself opens the inspector — both flows are independent
 * (matches Cats / Clankers).
 *
 * The face holds the name, the cost chips, the type and keyword icons and the
 * numbers; the rules text shows on hover and in the inspector.
 *
 * `validZones`: a playable Vessel or Mine may go to any of the five friendly
 * band zones (the engine prices and checks the band); other cards are played
 * from the inspector, so no band takes them.
 */
function DepthsHandCard({
  card,
  playable,
  dropsOnBand,
  pending,
  onInspect,
}: {
  card: CardData;
  playable: boolean;
  dropsOnBand: boolean;
  pending: boolean;
  onInspect: () => void;
}) {
  const validZones = playable && dropsOnBand
    ? DEPTH_BANDS.map((b) => DEPTHS_BAND_ZONE(b, 'me'))
    : [];
  const handCard = useHandCard({
    cardId: card.id,
    cardName: card.name,
    engineId: DEPTHS_ENGINE_ID,
    accent: DEPTHS_ACCENT,
    validZones,
    disabled: !playable,
  });
  const hasStats = card.power !== null || card.toughness !== null;
  return (
    <button
      type="button"
      data-card={card.id}
      draggable={handCard.draggable}
      onDragStart={handCard.onDragStart}
      onDragEnd={handCard.onDragEnd}
      onClick={() => {
        handCard.onClick();
        onInspect();
      }}
      className={`w-[8.5rem] shrink-0 border bg-slate-950/80 p-1 text-left transition ${
        pending
          ? 'border-amber-300'
          : playable
            ? 'border-cyan-700 hover:border-cyan-300'
            : 'border-slate-800 opacity-50'
      }`}
      style={{
        cursor: handCard.draggable ? 'grab' : 'pointer',
        transform: handCard.isPrimed ? 'translateY(-4px)' : undefined,
        filter: handCard.isPrimed ? `drop-shadow(0 0 8px ${DEPTHS_ACCENT})` : undefined,
        transition: 'transform 120ms ease, filter 120ms ease, border-color 120ms ease',
      }}
      title={card.text}
    >
      <div className="flex items-start gap-1">
        <DepthsArt
          cardName={card.name}
          imageUrl={card.image_url}
          variant={variantForCard(card, false)}
          className="h-8 w-8 shrink-0 border border-cyan-900/50"
        />
        <div className="line-clamp-2 min-w-0 text-[11px] font-bold leading-tight text-slate-100">{card.name}</div>
      </div>
      <div className="mt-1 flex items-center justify-between gap-1 text-[10px]">
        <Cost cost={costOf(card)} />
        <span className="flex items-center gap-1">
          <TypeIcon card={card} />
          <KeywordIcons card={card} />
          {hasStats && (
            <span
              className="rounded-sm border border-amber-500/40 bg-black/70 px-1 font-bold text-amber-200"
              title={`Power ${card.power ?? 0}, hull ${card.hull ?? card.toughness ?? 0}`}
            >
              {card.power ?? 0}/{card.hull ?? card.toughness ?? 0}
            </span>
          )}
        </span>
      </div>
    </button>
  );
}

// -- Helpers --------------------------------------------------------------

function groupByBand(vessels: CardData[], flagship: CardData | null) {
  const out: Record<DepthBand, CardData[]> = {
    SURFACE: [], PERISCOPE: [], MID: [], DEEP: [], CRUSH: [],
  };
  for (const v of vessels) {
    if (flagship && v.id === flagship.id) continue;
    out[bandOf(v)].push(v);
  }
  return out;
}

function groupMinesByBand(mines: CardData[]) {
  const out: Record<DepthBand, CardData[]> = {
    SURFACE: [], PERISCOPE: [], MID: [], DEEP: [], CRUSH: [],
  };
  for (const m of mines) out[bandOf(m)].push(m);
  return out;
}

// =========================================================================
// Deckbuilder GameModule export — registered in `registry.ts`.
// =========================================================================

const VESSEL_FILTERS = [
  'DEPTHS_VESSEL',
  'DEPTHS_CREW',
  'DEPTHS_WEAPON',
  'DEPTHS_MINE',
  'INSTANT',     // re-skinned as Action
  'ENCHANTMENT', // re-skinned as Doctrine
] as const;

const ARCHETYPE_COLORS: Record<string, string> = {
  Submarine: '#0891b2',
  Destroyer: '#9ca3af',
  Carrier: '#f59e0b',
  Drone: '#a78bfa',
  Flagship: '#fbbf24',
};

function DepthsStatsExtras({ stats }: { stats: DeckStats }) {
  const dist = (stats.extras?.fleet_distribution as Record<string, number>) || {};
  const keys = Object.keys(ARCHETYPE_COLORS);
  const ordered = [
    ...keys.filter((k) => dist[k]),
    ...Object.keys(dist).filter((k) => !keys.includes(k)),
  ];
  return (
    <StackedBar
      title="Fleet composition"
      segments={ordered.map((k) => ({
        key: k,
        label: k,
        value: dist[k] || 0,
        color: ARCHETYPE_COLORS[k] || '#475569',
      }))}
    />
  );
}

function depthsFormatType(t: string): string {
  // INSTANT → Action, ENCHANTMENT → Doctrine; otherwise strip DEPTHS_ prefix.
  if (t === 'INSTANT') return 'Action';
  if (t === 'ENCHANTMENT') return 'Doctrine';
  if (t.startsWith('DEPTHS_')) {
    const tail = t.slice('DEPTHS_'.length);
    return tail.charAt(0) + tail.slice(1).toLowerCase();
  }
  return defaultFormatType(t);
}

export const depths: GameModule = {
  id: 'depths',
  label: 'Depths: Submarine Fleet',
  showColors: false,
  costLabel: 'Charges',
  typeFilters: VESSEL_FILTERS,
  formatType: depthsFormatType,
  tiles: (stats) => {
    if (!stats) return [];
    const ex = (stats.extras ?? {}) as Record<string, number>;
    return [
      { label: 'Vessels', value: ex.vessel_count ?? 0 },
      { label: 'Mines', value: ex.mine_count ?? 0 },
      { label: 'Doctrine', value: ex.doctrine_count ?? 0 },
    ];
  },
  StatsExtras: DepthsStatsExtras,
};

export default depths;
