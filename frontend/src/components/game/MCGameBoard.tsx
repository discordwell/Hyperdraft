import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CardData, GameState, PlayerData } from '../../types';
import { getMinecraftArtPaths } from '../../utils/cardArt';
import { useCardInspector } from '../../hooks/useCardInspector';
import { useHandCard } from '../../hooks/useHandCard';
import { useCardZone } from '../../hooks/useCardZone';
import { useCardZoneStore } from '../../stores/cardZoneStore';
import {
  isEnabled, playOffers, readMinecraftModeState, type MinecraftAttack, type MinecraftModeState, type MinecraftOffer,
} from '../../hooks/useMinecraftGame';
import ZoneHighlight from '../cards/ZoneHighlight';
import { RefusalNote } from '../draft/RefusalNote';

const MATERIALS = [
  ['wood', 'Wood'],
  ['stone', 'Stone'],
  ['iron', 'Iron'],
  ['redstone', 'Redstone'],
  ['diamond', 'Diamond'],
] as const;

const COLUMN_COUNT = 3;

// Shared card-zone primitive — engine constants. A grid card (structure or
// block) takes the empty cells of the viewer's 3x3 as its zones; every other
// card takes the three columns. The opponent's grid is never a zone.
const MC_ENGINE_ID = 'minecraft';
const MC_ACCENT = '#a3e635'; // grass / leaves green
const MC_COLUMN_ZONE_ME = (col: number) => `mc-column-${col}-me`;
const MC_CELL_ZONE_ME = (x: number, y: number) => `mc-cell-${x}-${y}-me`;
const MC_COLUMN_ZONES = [0, 1, 2].map(MC_COLUMN_ZONE_ME);

const isGridCard = (card: CardData) =>
  card.types.includes('MC_STRUCTURE') || card.types.includes('MC_BLOCK');

interface MCGameBoardProps {
  gameState: GameState;
  playerId: string;
  opponentId: string | null;
  myPlayer: PlayerData | null;
  opponentPlayer: PlayerData | null;
  myMobs: CardData[];
  opponentMobs: CardData[];
  isMyTurn: boolean;
  /** Why the engine refused the last move, shown next to End Turn; absent or null when it took it. */
  refusal?: string | null;
  canPlayCard: (card: CardData) => boolean;
  canUseMob: (card: CardData) => boolean;
  canBlockMob: (card: CardData) => boolean;
  /** Plays a hand card: a grid card on a cell, a card that names a target with that target. */
  onPlayCard: (cardId: string, cell?: { x: number; y: number }, targetId?: string) => void;
  onMineWorker: (workerId: string, biomeIndex: number) => void;
  onAvatarMine: (biomeIndex: number) => void;
  onAvatarExplore: (biomeIndex: number) => void;
  onAvatarAttack: (targetColumn: number) => void;
  /** Sends every picked attacker in one declaration, in pick order. */
  onAttack: (attacks: MinecraftAttack[]) => void;
  onDeclareBlockers: (blockers: { attacker_id: string; blocker_id: string }[]) => void;
  onEndTurn: () => void;
}

interface MCCombatPrompt {
  phase?: string;
  attacking_player?: string;
  defending_player?: string;
  attackers?: { attacker_id: string; target_id?: string }[];
  legal_blockers?: string[];
}

function Cost({ cost }: { cost?: Record<string, number> }) {
  const entries = Object.entries(cost || {}).filter(([, v]) => v > 0);
  if (!entries.length) return <span className="text-emerald-200">Free</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {entries.map(([k, v]) => <span key={k} className="rounded bg-black/30 px-1.5 py-0.5">{k[0].toUpperCase()}{v}</span>)}
    </span>
  );
}

/**
 * Minecraft card art slot. Renders the on-disk PNG at
 * `/api/card-art/minecraft/<slug>.png` (or the backend-supplied `image_url`)
 * underneath the existing CardTile chrome, falling back to a small voxel
 * glyph when art is missing — matches Minecraft's block idiom and never
 * leaves the slot empty.
 */
function MCCardArt({ card }: { card: CardData }) {
  const paths = useMemo(
     () => getMinecraftArtPaths(card.name, card.image_url ?? null),
     [card.name, card.image_url],
  );
  const [idx, setIdx] = useState(0);
  const [failed, setFailed] = useState(false);

  // Reset fallback state if the card identity (or its image_url) changes.
  useEffect(() => {
    setIdx(0);
    setFailed(false);
  }, [card.id, card.image_url]);

  if (!paths.length || failed) {
    // Voxel "block" mark — geometric, ink-coloured, matches MC's pixel idiom.
    return (
      <div
        data-testid="mc-card-art-fallback"
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center bg-slate-900/60"
      >
        <svg
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className="h-1/2 w-1/2 opacity-60"
          aria-hidden="true"
        >
          <rect x="2"  y="2" width="6" height="6" fill="#94a3b8" />
          <rect x="8"  y="2" width="6" height="6" fill="#64748b" />
          <rect x="2"  y="8" width="6" height="6" fill="#475569" />
          <rect x="8"  y="8" width="6" height="6" fill="#334155" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={paths[idx]}
      alt=""
      aria-hidden="true"
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover opacity-80"
      onError={() => {
        if (idx < paths.length - 1) {
          setIdx((prev) => prev + 1);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}

/** A card or avatar lit as the target of the card being played: its title, and the click that plays there. */
interface TargetMark {
  title: string;
  onClick: () => void;
}

function CardTile({
  card,
  attack,
  compact = false,
  selected = false,
  target,
  onClick,
}: {
  card: CardData;
  /** What this mob deals in combat now, attacking or blocking; shown in place of its power. */
  attack?: number;
  compact?: boolean;
  selected?: boolean;
  /** Set while this card may be the target of the card being played. */
  target?: TargetMark;
  onClick?: () => void;
}) {
  const isHostile = card.subtypes.includes('Hostile');
  const isStructure = card.types.includes('MC_STRUCTURE') || card.types.includes('MC_BLOCK');
  return (
    <button
      onClick={target?.onClick ?? onClick}
      title={target?.title}
      className={`relative w-full overflow-hidden text-left border-2 bg-slate-950/85 shadow-sm transition ${
        selected ? 'border-yellow-300' : isHostile ? 'border-red-700' : isStructure ? 'border-lime-700' : 'border-sky-700'
      } ${target ? 'ring-2 ring-lime-300' : ''} ${compact ? 'min-h-[58px] p-1.5' : 'min-h-[86px] p-2'} hover:border-white/70`}
    >
      <MCCardArt card={card} />
      {/* Darken the art so the existing white/amber chrome stays readable
          without changing colours or layout of the frame itself. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-black/55 to-black/80" />
      <div className="relative flex items-start justify-between gap-1">
        <div className="min-w-0 text-[12px] font-bold text-white leading-tight break-words">{card.name}</div>
        {(card.power !== null || card.toughness !== null) && (
          <div className="shrink-0 rounded bg-black px-1 text-[11px] font-bold text-amber-100">
            {attack !== undefined
              ? <span title={`Deals ${attack} in combat`}>{attack}</span>
              : card.power ?? '-'} / {card.toughness ?? '-'}
          </div>
        )}
      </div>
      {!compact && <div className="relative mt-1 max-h-8 overflow-hidden text-[10px] text-slate-300 leading-snug">{card.text}</div>}
      {card.damage > 0 && <div className="relative mt-1 text-[10px] text-red-300">Damage {card.damage}</div>}
    </button>
  );
}

const GLYPHS = {
  deck: 'M5 1h8v11H5z M3 3v11h8',
  hand: 'M1 5l6-2 2 10-6 2z M7 3l6 1-1 10-3-1',
  hit: 'M3 13L13 3 M2 9l5 5 M1 15l2-2',
  armor: 'M8 1l6 2v5c0 4-6 7-6 7s-6-3-6-7V3z',
} as const;

function Glyph({ name }: { name: keyof typeof GLYPHS }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth={1.5}>
      <path d={GLYPHS[name]} />
    </svg>
  );
}

function Stat({ glyph, title, children }: { glyph?: keyof typeof GLYPHS; title: string; children: ReactNode }) {
  return (
    <span title={title} className="inline-flex items-center gap-1 border border-slate-700 bg-black/30 px-1.5 py-0.5">
      {glyph && <Glyph name={glyph} />}
      {children}
    </span>
  );
}

/** The name of the card in a seat's gear slot, if one is equipped. */
function gearName(gameState: GameState, player: PlayerData | null, slot: 'weapon' | 'armor' | 'tool') {
  const id = player?.mc_avatar_gear?.[slot];
  return id ? gameState.battlefield.find((c) => c.id === id)?.name ?? null : null;
}

/** A seat's numbers under its name: deck, hand (opponent only), oil, avatar hit and armor. */
function SeatStats({
  gameState,
  player,
  modeState,
  showHand,
  className = '',
}: {
  gameState: GameState;
  player: PlayerData | null;
  modeState: MinecraftModeState;
  showHand: boolean;
  className?: string;
}) {
  if (!player) return null;
  const oil = modeState.oil[player.id] ?? 0;
  const avatar = modeState.avatar[player.id];
  const weapon = gearName(gameState, player, 'weapon');
  const armor = gearName(gameState, player, 'armor');
  return (
    <div className={`mt-1 flex flex-wrap gap-1 text-xs font-bold text-slate-200 ${className}`}>
      <Stat glyph="deck" title={`Deck: ${player.library_size} cards`}>{player.library_size}</Stat>
      {showHand && <Stat glyph="hand" title={`Hand: ${player.hand_size} cards`}>{player.hand_size}</Stat>}
      {oil > 0 && modeState.oil_to_lose !== null && (
        <Stat title={`Oil counters: ${oil}. At ${modeState.oil_to_lose} this seat loses`}>
          <span className="text-lime-300">Oil {oil}/{modeState.oil_to_lose}</span>
        </Stat>
      )}
      {avatar && (
        <Stat glyph="hit" title={`Avatar hit: ${avatar.attack}${weapon ? ` (${weapon})` : ' (no weapon)'}`}>
          {avatar.attack}
        </Stat>
      )}
      {avatar && armor && (
        <Stat glyph="armor" title={`Armor: takes ${avatar.armor} less damage (${armor})`}>{avatar.armor}</Stat>
      )}
    </div>
  );
}

const CELL_CLASS =
  'relative aspect-square border border-black/40 bg-[linear-gradient(135deg,#254d31_0_50%,#2f5938_50%)] p-1 text-left transition';

function CellContent({ card, target }: { card: CardData | null; target?: TargetMark }) {
  return card ? <CardTile card={card} compact target={target} /> : <div className="h-full border border-white/5 bg-black/10" />;
}

/**
 * The opponent's 3x3. Row 2 (the bottom row) is the front. A card on it is
 * clickable only while it may be the target of the card being played.
 */
function OpponentGrid({
  rows,
  targetFor,
}: {
  rows: (CardData | null)[][];
  targetFor: (id: string, name: string) => TargetMark | undefined;
}) {
  return (
    <div className="grid grid-cols-3 gap-1">
      {rows.map((row, y) => row.map((card, x) => (
        <div key={`${x}-${y}`} className={CELL_CLASS}>
          <CellContent card={card} target={card ? targetFor(card.id, card.name) : undefined} />
        </div>
      )))}
    </div>
  );
}

type PlayCard = (cardId: string, cell?: { x: number; y: number }, targetId?: string) => void;

/**
 * The viewer's 3x3, laid out as three column zones of three cell zones. A
 * grid card played on an empty cell is placed there; a mob, tool or action
 * dropped on a column starts its play (`onColumnPlay`), and the column is
 * not sent.
 */
function MyGrid({
  rows,
  armed,
  onPlayCard,
  onColumnPlay,
}: {
  rows: (CardData | null)[][];
  armed: CardData | null;
  onPlayCard: PlayCard;
  onColumnPlay: (cardId: string) => void;
}) {
  return (
    <section className="min-w-0">
      <div className="mb-1 flex items-center justify-between">
        <div className="text-xs font-bold uppercase tracking-wide text-stone-200">Your 3x3 Base</div>
        {armed && <div className="text-[11px] text-yellow-200">Place {armed.name}</div>}
      </div>
      <div className="grid grid-cols-3 gap-1">
        {[0, 1, 2].map((col) => (
          <MCColumnZone key={`col-${col}`} col={col} rows={rows} onPlayCard={onPlayCard} onColumnPlay={onColumnPlay} />
        ))}
      </div>
    </section>
  );
}

function MCColumnZone({
  col,
  rows,
  onPlayCard,
  onColumnPlay,
}: {
  col: number;
  rows: (CardData | null)[][];
  onPlayCard: PlayCard;
  onColumnPlay: (cardId: string) => void;
}) {
  const zone = useCardZone({
    zoneId: MC_COLUMN_ZONE_ME(col),
    engineId: MC_ENGINE_ID,
    onPlay: onColumnPlay,
  });
  return (
    <div
      className="relative flex flex-col gap-1"
      onClick={zone.onClick}
      onDragOver={zone.onDragOver}
      onDragLeave={zone.onDragLeave}
      onDrop={zone.onDrop}
      style={{ cursor: zone.isValid ? 'pointer' : 'default' }}
      aria-label={`Column ${col + 1} drop zone`}
    >
      <ZoneHighlight
        isValid={zone.isValid}
        isHovered={zone.isHovered}
        hasActiveCard={zone.hasActiveCard}
        activeAccent={zone.activeAccent}
      />
      {[0, 1, 2].map((y) => (
        <MCCellZone
          key={`${col}-${y}`}
          x={col}
          y={y}
          card={rows[y]?.[col] ?? null}
          columnLive={zone.isValid}
          onPlayCard={onPlayCard}
        />
      ))}
    </div>
  );
}

function MCCellZone({
  x,
  y,
  card,
  columnLive,
  onPlayCard,
}: {
  x: number;
  y: number;
  card: CardData | null;
  columnLive: boolean;
  onPlayCard: PlayCard;
}) {
  const zone = useCardZone({
    zoneId: MC_CELL_ZONE_ME(x, y),
    engineId: MC_ENGINE_ID,
    onPlay: (cardId) => onPlayCard(cardId, { x, y }),
  });
  // A cell takes the armed grid card only while it is empty. While a column
  // is live (a mob or action is armed) the cell stays enabled so the click
  // reaches the column around it.
  const live = !card && zone.isValid;
  return (
    <button
      type="button"
      onClick={live ? zone.onClick : undefined}
      onDragOver={live ? zone.onDragOver : undefined}
      onDragLeave={live ? zone.onDragLeave : undefined}
      onDrop={live ? zone.onDrop : undefined}
      disabled={!live && !columnLive}
      className={CELL_CLASS}
    >
      {live && (
        <ZoneHighlight isValid isHovered={zone.isHovered} hasActiveCard activeAccent={zone.activeAccent} />
      )}
      <CellContent card={card} />
    </button>
  );
}

/**
 * Single hand card slot. Wraps the existing CardTile in the shared
 * `useHandCard` primitive so the card can be clicked (prime) or dragged
 * onto its zones. The inspector modal still opens on click — both flows
 * are independent (matching Cats / Clankers).
 */
function MCHandCard({
  card,
  zones,
  selected,
  onInspect,
}: {
  card: CardData;
  /** Zones this card can be played on now; empty when it cannot be played. */
  zones: string[];
  selected: boolean;
  onInspect: () => void;
}) {
  const handCard = useHandCard({
    cardId: card.id,
    cardName: card.name,
    engineId: MC_ENGINE_ID,
    accent: MC_ACCENT,
    validZones: zones,
    disabled: zones.length === 0,
  });
  return (
    <div
      draggable={handCard.draggable}
      onDragStart={handCard.onDragStart}
      onDragEnd={handCard.onDragEnd}
      className="border border-slate-800 bg-black/20 p-1"
      style={{
        cursor: handCard.draggable ? 'grab' : 'pointer',
        transform: handCard.isPrimed ? 'translateY(-4px)' : undefined,
        filter: handCard.isPrimed ? `drop-shadow(0 0 8px ${MC_ACCENT})` : undefined,
        transition: 'transform 120ms ease, filter 120ms ease',
      }}
    >
      <CardTile
        card={card}
        selected={selected}
        onClick={() => {
          handCard.onClick();
          onInspect();
        }}
      />
      <div className="mt-1 text-[10px] text-slate-300"><Cost cost={card.mc_cost} /></div>
    </div>
  );
}

function BiomeRow({
  biomes,
  offers,
  workers,
  onAvatarMine,
  onAvatarExplore,
  onMineWorker,
}: {
  biomes: { name: string; yields: Record<string, number>; mined?: boolean; level?: number }[];
  /** The server's offers (`mode_state.legal`): each button is lit by an enabled offer for its biome. */
  offers: MinecraftOffer[];
  /** The Workers that can mine now, each with a label unique on the board. */
  workers: { card: CardData; label: string }[];
  onAvatarMine: (idx: number) => void;
  onAvatarExplore: (idx: number) => void;
  onMineWorker: (workerId: string, idx: number) => void;
}) {
  const [pickedId, setPickedId] = useState('');
  // A Worker that has tapped leaves `workers`, so the pick drops with it;
  // a lone ready Worker is picked without asking.
  const picked = workers.find((w) => w.card.id === pickedId) ?? (workers.length === 1 ? workers[0] : null);
  const offerAt = (idx: number, match: (o: MinecraftOffer) => boolean) => (
    offers.find((o) => o.request.biome_index === idx && match(o))
  );
  // A button is off without an enabled offer; a refused offer's reason shows on hover.
  const control = (offer: MinecraftOffer | undefined) => ({
    disabled: !offer || !isEnabled(offer),
    title: offer?.disabled_reason ?? undefined,
  });
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(94px,1fr))] gap-2">
      {biomes.map((b, idx) => {
        const avatar = offerAt(idx, (o) => o.kind === 'mine' && o.request.action_type === 'MC_AVATAR_ACTION');
        const worker = picked ? offerAt(idx, (o) => o.kind === 'mine' && o.request.source_id === picked.card.id) : undefined;
        const explore = offerAt(idx, (o) => o.kind === 'explore');
        return (
          <div key={`${b.name}-${idx}`} className={`border p-2 ${b.mined ? 'border-slate-700 bg-slate-900/70' : 'border-emerald-700 bg-emerald-950/50'}`}>
            <div className="text-sm font-bold text-emerald-100">{b.name}</div>
            <div className="mt-1 text-[11px] text-slate-300">
              {Object.entries(b.yields || {}).map(([k, v]) => `${k} ${v}`).join(' / ')}
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              <button {...control(avatar)} onClick={() => onAvatarMine(idx)} className="bg-emerald-700 px-2 py-1 text-[11px] font-bold text-white disabled:opacity-40">Avatar</button>
              <button {...control(worker)} onClick={() => picked && onMineWorker(picked.card.id, idx)} className="bg-sky-700 px-2 py-1 text-[11px] font-bold text-white disabled:opacity-40">Worker</button>
              <button {...control(explore)} onClick={() => onAvatarExplore(idx)} className="bg-violet-700 px-2 py-1 text-[11px] font-bold text-white disabled:opacity-40">Explore</button>
            </div>
          </div>
        );
      })}
      {workers.length > 0 && (
        <select value={picked?.card.id ?? ''} onChange={(e) => setPickedId(e.target.value)} className="col-span-full bg-slate-900 border border-slate-700 px-2 py-1 text-xs text-slate-100">
          {!picked && <option value="">Select worker</option>}
          {workers.map((w) => <option key={w.card.id} value={w.card.id}>{w.label}</option>)}
        </select>
      )}
    </div>
  );
}

export function MCGameBoard({
  gameState,
  playerId,
  opponentId,
  myPlayer,
  opponentPlayer,
  myMobs,
  opponentMobs,
  isMyTurn,
  refusal = null,
  canPlayCard,
  canUseMob,
  canBlockMob,
  onPlayCard,
  onMineWorker,
  onAvatarMine,
  onAvatarExplore,
  onAvatarAttack,
  onAttack,
  onDeclareBlockers,
  onEndTurn,
}: MCGameBoardProps) {
  const [blockAssignments, setBlockAssignments] = useState<Record<string, string>>({});
  // The mob waiting for a column, and the attackers picked so far, in order.
  const [attackingMobId, setAttackingMobId] = useState<string | null>(null);
  const [picks, setPicks] = useState<MinecraftAttack[]>([]);
  const [avatarTargeting, setAvatarTargeting] = useState(false);
  // The hand card waiting for its target to be picked on the board.
  const [targetingCardId, setTargetingCardId] = useState<string | null>(null);
  const [showOppBiomes, setShowOppBiomes] = useState(false);
  const inspector = useCardInspector();
  const primedCardId = useCardZoneStore((s) => s.primedCardId);
  const primeCard = useCardZoneStore((s) => s.primeCard);
  const unprime = useCardZoneStore((s) => s.unprime);

  const myGrid = gameState.minecraft_grid?.[playerId] || Array.from({ length: COLUMN_COUNT }, () => Array(COLUMN_COUNT).fill(null));
  const oppGrid = opponentId
    ? gameState.minecraft_grid?.[opponentId] || Array.from({ length: COLUMN_COUNT }, () => Array(COLUMN_COUNT).fill(null))
    : Array.from({ length: COLUMN_COUNT }, () => Array(COLUMN_COUNT).fill(null));
  const myBiomes = gameState.minecraft_biomes?.[playerId] || [];
  const oppBiomes = opponentId ? (gameState.minecraft_biomes?.[opponentId] || []) : [];
  const emptyCellZones = myGrid.flatMap((row, y) => row.flatMap((card, x) => (card ? [] : [MC_CELL_ZONE_ME(x, y)])));
  const modeState = useMemo(() => readMinecraftModeState(gameState), [gameState]);
  // A card's plays as the server offers them: each target and each cell it
  // may take now, or one refused play with the engine's reason.
  const enabledPlays = (card: CardData) => playOffers(modeState.legal, card.id).filter(isEnabled);
  const targetsOf = (card: CardData) => enabledPlays(card).flatMap((o) => o.request.targets?.[0] ?? []);
  const zonesFor = (card: CardData) => {
    if (!canPlayCard(card) || enabledPlays(card).length === 0) return [];
    if (!isGridCard(card)) return MC_COLUMN_ZONES;
    const cells = new Set(enabledPlays(card).map((o) => (o.request.cell ? MC_CELL_ZONE_ME(o.request.cell.x, o.request.cell.y) : '')));
    return emptyCellZones.filter((zone) => cells.has(zone));
  };
  // The grid card waiting for a cell: the primed hand card, when it is one.
  const armedGridCard = gameState.hand.find((c) => c.id === primedCardId && isGridCard(c)) ?? null;

  // Workers that can mine now. Workers that share a name are numbered by
  // their place among all of yours, so a label holds while another taps.
  const myWorkers = myMobs.filter((mob) => mob.subtypes.includes('Worker'));
  const readyWorkers = myWorkers
    .map((card) => {
      const namesakes = myWorkers.filter((w) => w.name === card.name);
      const label = namesakes.length > 1 ? `${card.name} ${namesakes.indexOf(card) + 1}` : card.name;
      return { card, label };
    })
    .filter(({ card }) => canUseMob(card));

  // Frontmost-per-column on opponent grid (what each column attack would hit).
  const columnFrontmost: (CardData | null)[] = useMemo(() => {
    const out: (CardData | null)[] = [];
    for (let col = 0; col < COLUMN_COUNT; col += 1) {
      let occupant: CardData | null = null;
      for (let y = COLUMN_COUNT - 1; y >= 0; y -= 1) {
        const cell = oppGrid[y]?.[col];
        if (cell) { occupant = cell as CardData; break; }
      }
      out.push(occupant);
    }
    return out;
  }, [oppGrid]);

  const myAvatar = modeState.avatar[playerId];
  // The avatar attacks a column; every column's offer is refused for one reason or none is.
  const avatarAttackOffer = modeState.legal.find((o) => o.kind === 'avatar_attack');

  // While a card waits for its target, each listed card or avatar the board
  // draws is lit; a click on one plays the card there.
  const targetingCard = gameState.hand.find((c) => c.id === targetingCardId) ?? null;
  const targetIds = new Set(targetingCard ? targetsOf(targetingCard) : []);
  const playAt = (targetId: string) => {
    if (!targetingCard) return;
    onPlayCard(targetingCard.id, undefined, targetId);
    setTargetingCardId(null);
  };
  const targetFor = (id: string, name: string): TargetMark | undefined => (
    targetIds.has(id) ? { title: `Target ${name}`, onClick: () => playAt(id) } : undefined
  );
  const opponentTarget = opponentId ? targetFor(opponentId, opponentPlayer?.name || 'Opponent') : undefined;

  useEffect(() => {
    if (!targetingCardId) return undefined;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setTargetingCardId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [targetingCardId]);

  const combatPrompt = (gameState.minecraft_combat || {}) as MCCombatPrompt;
  const pendingAttacks = combatPrompt.attackers || [];
  const isBlocking = combatPrompt.phase === 'declare_blockers' && combatPrompt.defending_player === playerId;
  const attackKey = pendingAttacks.map((a) => a.attacker_id).join('|');
  const attackingCards = useMemo(() => pendingAttacks
    .map((attack) => ({
      attack,
      card: gameState.battlefield.find((c) => c.id === attack.attacker_id) || null,
      target: attack.target_id === opponentId
        ? 'Avatar'
        : gameState.battlefield.find((c) => c.id === attack.target_id)?.name || 'Target',
    }))
    .filter((entry) => entry.card), [pendingAttacks, gameState.battlefield, opponentId]);
  // Exactly the server's list: a mob that blocked this turn is not on it.
  const blockableMobs = useMemo(() => {
    const legal = new Set(combatPrompt.legal_blockers || []);
    return myMobs.filter((mob) => canBlockMob(mob) && legal.has(mob.id));
  }, [combatPrompt.legal_blockers, myMobs, canBlockMob]);

  // A picked mob that can no longer attack (it mined, or left) drops out.
  const readyPicks = picks.filter((pick) => myMobs.some((mob) => mob.id === pick.attacker_id && canUseMob(mob)));

  // Picks belong to this turn.
  useEffect(() => {
    if (isMyTurn) return;
    setPicks([]);
    setAttackingMobId(null);
    setAvatarTargeting(false);
    setTargetingCardId(null);
  }, [isMyTurn]);

  // Per-attacker eligibility: aerial attackers can only be blocked by aerial / reach.
  const blockersForAttacker = (attackerCard: CardData | null) => {
    if (!attackerCard) return blockableMobs;
    const attackerKw = new Set((attackerCard.mc_keywords || []).map((k) => k.toLowerCase()));
    if (!attackerKw.has('aerial')) return blockableMobs;
    return blockableMobs.filter((mob) => {
      const kw = new Set((mob.mc_keywords || []).map((k) => k.toLowerCase()));
      return kw.has('aerial') || kw.has('reach');
    });
  };

  useEffect(() => {
    setBlockAssignments({});
  }, [isBlocking, attackKey]);

  const submitBlocks = (assignments: Record<string, string>) => {
    const blockers = Object.entries(assignments)
      .filter(([, blockerId]) => blockerId)
      .map(([attacker_id, blocker_id]) => ({ attacker_id, blocker_id }));
    onDeclareBlockers(blockers);
  };

  // Every play starts here: the inspector's Play and a drop on a column. A
  // grid card needs a cell, so it is armed and the next click on an empty
  // cell places it; a card that names a target waits for one on the board;
  // any other card plays at once, with no target.
  const startPlay = (card: CardData) => {
    // A card that waited for its target stops waiting: this play replaces it.
    setTargetingCardId(null);
    if (isGridCard(card)) {
      primeCard(card.id, MC_ENGINE_ID, zonesFor(card), MC_ACCENT);
      return;
    }
    unprime();
    if (targetsOf(card).length > 0) {
      setAttackingMobId(null);
      setAvatarTargeting(false);
      setTargetingCardId(card.id);
      return;
    }
    onPlayCard(card.id);
  };

  const startColumnPlay = (cardId: string) => {
    const card = gameState.hand.find((c) => c.id === cardId);
    if (card) startPlay(card);
  };

  // Format the MC mana-cost record as a compact "W2 S1" string for the modal.
  const formatMcCost = (cost?: Record<string, number>): string | undefined => {
    if (!cost) return undefined;
    const entries = Object.entries(cost).filter(([, v]) => v > 0);
    if (!entries.length) return 'Free';
    return entries.map(([k, v]) => `${k[0].toUpperCase()}${v}`).join(' ');
  };

  const handleHandClick = (card: CardData) => {
    // A second click on the card waiting for its target backs out.
    if (targetingCard?.id === card.id) {
      unprime();
      setTargetingCardId(null);
      return;
    }
    const playable = zonesFor(card).length > 0;
    const refused = playOffers(modeState.legal, card.id).find((o) => !isEnabled(o));
    const blockedReason = refused?.disabled_reason ?? 'Cannot play this card right now';
    const stats =
      card.power !== null || card.toughness !== null
        ? `${card.power ?? '-'} / ${card.toughness ?? '-'}`
        : undefined;
    const types = card.types.map((t) => t.replace(/^MC_/, '')).join(' · ');
    const subtypes = card.subtypes.length ? card.subtypes.join(' · ') : '';
    const subtitle = [types, subtypes].filter(Boolean).join(' — ');
    inspector.open(
      {
        id: card.id,
        name: card.name,
        text: card.text,
        cost: formatMcCost(card.mc_cost),
        stats,
        subtitle,
        engine: 'minecraft',
      },
      [
        {
          label: 'Play',
          variant: 'primary',
          disabled: !playable,
          disabledReason: !playable ? blockedReason : undefined,
          onClick: () => {
            startPlay(card);
          },
        },
      ],
    );
  };

  const handleColumnAttack = (column: number) => {
    if (avatarTargeting) {
      onAvatarAttack(column);
      setAvatarTargeting(false);
      return;
    }
    if (attackingMobId) {
      const id = attackingMobId;
      setPicks((prev) => (prev.some((p) => p.attacker_id === id)
        ? prev.map((p) => (p.attacker_id === id ? { ...p, target_column: column } : p))
        : [...prev, { attacker_id: id, target_column: column }]));
      setAttackingMobId(null);
    }
  };

  const sendPicks = () => {
    onAttack(readyPicks);
    setPicks([]);
  };

  const endTurn = () => {
    setPicks([]);
    setAttackingMobId(null);
    setTargetingCardId(null);
    onEndTurn();
  };

  const isTargeting = !!attackingMobId || avatarTargeting;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="grid min-h-screen grid-rows-[auto_1fr_auto] gap-3 p-3">
        <header className="grid grid-cols-1 items-center gap-3 border-b border-slate-800 pb-2 sm:grid-cols-[1fr_auto_1fr]">
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-500">Opponent</div>
            {opponentTarget ? (
              <button
                type="button"
                title={opponentTarget.title}
                onClick={opponentTarget.onClick}
                className="text-xl font-black text-red-200 ring-2 ring-lime-300"
              >
                {opponentPlayer?.name || 'Opponent'} {opponentPlayer?.life ?? 20} HP
              </button>
            ) : (
              <div className="text-xl font-black text-red-200">{opponentPlayer?.name || 'Opponent'} {opponentPlayer?.life ?? 20} HP</div>
            )}
            <SeatStats gameState={gameState} player={opponentPlayer} modeState={modeState} showHand />
          </div>
          <div className={`border px-5 py-2 text-center ${gameState.minecraft_day_phase === 'night' ? 'border-indigo-400 bg-indigo-950 text-indigo-100' : 'border-yellow-300 bg-yellow-900/40 text-yellow-100'}`}>
            <div className="text-xs uppercase tracking-widest">Cycle</div>
            <div className="text-2xl font-black">{(gameState.minecraft_day_phase || 'day').toUpperCase()}</div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wide text-slate-500">You</div>
            <div className="text-xl font-black text-emerald-200">{myPlayer?.name || 'Player'} {myPlayer?.life ?? 20} HP</div>
            <SeatStats gameState={gameState} player={myPlayer} modeState={modeState} showHand={false} className="justify-end" />
          </div>
        </header>

        <main className="grid grid-cols-1 gap-3 overflow-y-auto xl:grid-cols-[minmax(220px,300px)_minmax(360px,1fr)_minmax(220px,320px)] xl:overflow-hidden">
          <div className="space-y-3 overflow-y-auto">
            <section>
              <div className="mb-1 flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wide text-stone-200">Opponent Base</div>
                {(isTargeting || targetingCard) && (
                  <div className="text-[11px] text-yellow-200">{targetingCard ? 'Pick a target' : 'Pick a column'}</div>
                )}
              </div>
              {/* Column-attack targets sit above the grid so it's clear what each column hits. */}
              <div className="mb-2 grid grid-cols-3 gap-1">
                {columnFrontmost.map((occupant, col) => (
                  <button
                    key={`coltarget-${col}`}
                    disabled={!isTargeting}
                    onClick={() => handleColumnAttack(col)}
                    className={`border p-1.5 text-[11px] font-bold transition ${
                      isTargeting
                        ? 'border-yellow-400 bg-yellow-900/30 text-yellow-100 hover:bg-yellow-700/40'
                        : occupant ? 'border-red-700 bg-slate-900 text-red-200' : 'border-slate-700 bg-slate-900 text-emerald-200'
                    }`}
                  >
                    <div className="text-[9px] uppercase tracking-wide opacity-70">Col {col + 1}</div>
                    <div className="truncate">{occupant ? occupant.name : 'Avatar'}</div>
                  </button>
                ))}
              </div>
              <OpponentGrid rows={oppGrid} targetFor={targetFor} />
            </section>
            <section>
              <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-300">Opponent Mobs</div>
              <div className="grid grid-cols-2 gap-2">
                {opponentMobs.map((card) => (
                  <CardTile key={card.id} card={card} attack={modeState.attack[card.id]} target={targetFor(card.id, card.name)} />
                ))}
              </div>
            </section>
            <section>
              <div className="mb-1 flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wide text-slate-300">Opponent Biomes</div>
                <button
                  onClick={() => setShowOppBiomes((v) => !v)}
                  className="border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-300 hover:border-slate-500 hover:text-slate-100"
                >
                  {showOppBiomes ? 'Hide' : 'Reveal'}
                </button>
              </div>
              {showOppBiomes ? (
                <div className="grid grid-cols-[repeat(auto-fit,minmax(94px,1fr))] gap-2">
                  {oppBiomes.map((b, idx) => (
                    <div
                      key={`opp-${b.name}-${idx}`}
                      className={`border p-2 ${b.mined ? 'border-slate-700 bg-slate-900/70' : 'border-emerald-700 bg-emerald-950/50'}`}
                    >
                      <div className="flex items-baseline justify-between gap-1">
                        <div className="text-sm font-bold text-emerald-100">{b.name}</div>
                        {b.level ? <div className="text-[10px] text-slate-400">L{b.level}</div> : null}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-300">
                        {Object.entries(b.yields || {}).map(([k, v]) => `${k} ${v}`).join(' / ')}
                      </div>
                    </div>
                  ))}
                  {!oppBiomes.length && <div className="text-[11px] text-slate-500">No biome data.</div>}
                </div>
              ) : (
                <div className="border border-dashed border-slate-700 bg-black/20 px-2 py-3 text-center text-[11px] text-slate-500">
                  Hidden. Click Reveal to see exploration progress.
                </div>
              )}
            </section>
          </div>

          <div className="flex min-w-0 flex-col gap-3 overflow-hidden">
            {isBlocking && (
              <section className="border-2 border-orange-500 bg-orange-950/50 p-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wide text-orange-200">Declare Blocks</div>
                    <div className="text-sm text-orange-100">Choose blockers for the incoming attack, or take the hit.</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => submitBlocks(blockAssignments)}
                      className="bg-emerald-700 px-3 py-1.5 text-xs font-black text-white"
                    >
                      Submit Blocks
                    </button>
                    <button
                      onClick={() => submitBlocks({})}
                      className="bg-slate-800 px-3 py-1.5 text-xs font-black text-white"
                    >
                      Take Damage
                    </button>
                  </div>
                </div>
                <div className="grid gap-2">
                  {attackingCards.map(({ attack, card, target }) => {
                    const assignedElsewhere = new Set(
                      Object.entries(blockAssignments)
                        .filter(([attackerId]) => attackerId !== attack.attacker_id)
                        .map(([, blockerId]) => blockerId),
                    );
                    const eligible = blockersForAttacker(card);
                    const isAerial = (card?.mc_keywords || []).map((k) => k.toLowerCase()).includes('aerial');
                    return (
                      <div key={attack.attacker_id} className="grid gap-2 border border-orange-800 bg-black/25 p-2 sm:grid-cols-[1fr_1fr]">
                        {card && <CardTile card={card} attack={modeState.attack[card.id]} compact />}
                        <div className="grid content-center gap-1">
                          <div className="text-[11px] uppercase tracking-wide text-orange-200">
                            Targeting {target}{isAerial && <span className="ml-1 text-cyan-300">· Aerial</span>}
                          </div>
                          <select
                            value={blockAssignments[attack.attacker_id] || ''}
                            onChange={(e) => setBlockAssignments((prev) => ({ ...prev, [attack.attacker_id]: e.target.value }))}
                            className="border border-orange-800 bg-slate-950 px-2 py-1 text-xs text-slate-100"
                          >
                            <option value="">No block</option>
                            {eligible
                              .filter((mob) => !assignedElsewhere.has(mob.id) || blockAssignments[attack.attacker_id] === mob.id)
                              .map((mob) => {
                                const atk = modeState.attack[mob.id] ?? mob.power;
                                return (
                                  <option key={mob.id} value={mob.id} title={`Deals ${atk} back to the attacker it blocks, none to a Ranged one`}>
                                    {mob.name} ({atk}/{mob.toughness})
                                  </option>
                                );
                              })}
                          </select>
                          {isAerial && eligible.length === 0 && (
                            <div className="text-[10px] text-orange-300">No Aerial / Reach defender.</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {!blockableMobs.length && <div className="text-sm text-orange-100">No ready mobs can block.</div>}
                </div>
              </section>
            )}

            <section className="border border-slate-800 bg-slate-900/60 p-3">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wide text-slate-300">Materials</div>
                <div className="flex min-w-0 items-center gap-2">
                  <RefusalNote reason={refusal} className="min-w-0 text-right" />
                  {readyPicks.length > 0 && (
                    <button
                      onClick={sendPicks}
                      title={`Send ${readyPicks.length} attacker${readyPicks.length === 1 ? '' : 's'}`}
                      className="shrink-0 bg-orange-700 px-4 py-1.5 text-sm font-black text-white"
                    >
                      Attack {readyPicks.length}
                    </button>
                  )}
                  <button onClick={endTurn} disabled={!isMyTurn} className="shrink-0 bg-red-700 px-4 py-1.5 text-sm font-black text-white disabled:opacity-40">End Turn</button>
                </div>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(70px,1fr))] gap-2">
                {MATERIALS.map(([key, label]) => (
                  <div key={key} className="border border-slate-700 bg-black/30 p-2 text-center">
                    <div className="break-words text-[11px] text-slate-400">{label}</div>
                    <div className="text-xl font-black">{myPlayer?.mc_materials?.[key] || 0}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="border border-slate-800 bg-slate-900/60 p-3">
              <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-300">Biomes</div>
              <BiomeRow
                biomes={myBiomes}
                offers={modeState.legal}
                workers={readyWorkers}
                onAvatarMine={onAvatarMine}
                onAvatarExplore={onAvatarExplore}
                onMineWorker={onMineWorker}
              />
            </section>

            <section className="grid flex-1 grid-rows-2 gap-3 overflow-hidden">
              <div className="overflow-y-auto border border-slate-800 bg-slate-900/50 p-2">
                <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-300">Your Mobs</div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(112px,1fr))] gap-2">
                  {myMobs.map((card) => {
                    const targeting = attackingMobId === card.id;
                    const pick = readyPicks.find((p) => p.attacker_id === card.id);
                    const marked = targeting || !!pick;
                    return (
                      <div key={card.id} className={marked ? 'border border-yellow-400 p-0.5' : ''}>
                        <CardTile
                          card={card}
                          attack={modeState.attack[card.id]}
                          selected={marked}
                          target={targetFor(card.id, card.name)}
                        />
                        <button
                          disabled={!canUseMob(card)}
                          title={pick ? `Attacks column ${pick.target_column + 1}. Click to remove` : undefined}
                          onClick={() => {
                            setAvatarTargeting(false);
                            setTargetingCardId(null);
                            if (pick) {
                              setPicks((prev) => prev.filter((p) => p.attacker_id !== card.id));
                              return;
                            }
                            setAttackingMobId(targeting ? null : card.id);
                          }}
                          className={`mt-1 w-full px-2 py-1 text-[11px] font-bold text-white disabled:opacity-40 ${marked ? 'bg-yellow-600' : 'bg-orange-700'}`}
                        >
                          {targeting ? 'Cancel' : pick ? `Col ${pick.target_column + 1}` : 'Attack'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="overflow-y-auto border border-slate-800 bg-slate-900/50 p-2">
                <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-300">Hand</div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(118px,1fr))] gap-2">
                  {gameState.hand.map((card) => (
                    <MCHandCard
                      key={card.id}
                      card={card}
                      zones={zonesFor(card)}
                      selected={armedGridCard?.id === card.id || targetingCard?.id === card.id}
                      onInspect={() => handleHandClick(card)}
                    />
                  ))}
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-3 overflow-y-auto">
            <MyGrid rows={myGrid} armed={armedGridCard} onPlayCard={onPlayCard} onColumnPlay={startColumnPlay} />
            <section className="border border-slate-800 bg-slate-900/60 p-3">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-300">Avatar Gear</div>
              <div className="mt-2 grid gap-2 text-sm">
                {(['weapon', 'armor', 'tool'] as const).map((slot) => {
                  const name = gearName(gameState, myPlayer, slot);
                  return (
                    <div key={slot} className="flex justify-between gap-2 border border-slate-700 bg-black/30 px-2 py-1">
                      <span className="capitalize text-slate-400">{slot}</span>
                      <span className="flex items-center gap-2 font-bold text-slate-100">
                        {name || 'Empty'}
                        {slot === 'weapon' && myAvatar && (
                          <Stat glyph="hit" title={`Avatar hit: ${myAvatar.attack}${name ? ` (${name})` : ' (no weapon)'}`}>
                            {myAvatar.attack}
                          </Stat>
                        )}
                        {slot === 'armor' && name && myAvatar && (
                          <Stat glyph="armor" title={`Armor: takes ${myAvatar.armor} less damage (${name})`}>{myAvatar.armor}</Stat>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
              <button
                disabled={!avatarAttackOffer || !isEnabled(avatarAttackOffer)}
                title={avatarAttackOffer?.disabled_reason ?? undefined}
                onClick={() => {
                  setAttackingMobId(null);
                  setTargetingCardId(null);
                  setAvatarTargeting(!avatarTargeting);
                }}
                className={`mt-3 w-full px-3 py-2 text-sm font-black text-white disabled:opacity-40 ${avatarTargeting ? 'bg-yellow-600' : 'bg-cyan-700'}`}
              >
                {avatarTargeting ? 'Cancel Avatar Attack' : 'Avatar Attack'}
              </button>
            </section>
          </div>
        </main>

        <footer className="border-t border-slate-800 pt-2 text-xs text-slate-400">
          {isBlocking ? 'Choose blockers for the incoming attack.' : (isMyTurn ? 'Your turn: craft, mine, attack, then end turn.' : 'Waiting for opponent.')}
        </footer>
      </div>
    </div>
  );
}
