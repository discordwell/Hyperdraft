/**
 * Finance card faces: a board tile, a hand face, and what they share.
 *
 * A face at rest holds at most 8 words (PLAN §3.2 rule 1): the card's name; its
 * cost, numbers, type and keywords are icons and numbers, each named by a
 * tooltip. Rules text is never on a face: hover shows it (`title`), and a
 * right-click or long-press opens the kit's Inspector. Every face carries
 * `data-card` with the card's id, so the word gate counts it as a face.
 *
 * What a server field says is drawn from it: `finance_hand` (a hand card's
 * price and refusal), `finance_attackers` (why a Trader cannot attack),
 * `finance_combat` (the declared attack), `finance_abilities`.
 */

import { useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { CardData, GameState } from '../../types';
import type { FaceHandlers, InspectorCard } from '../../components/draft';
import { KeywordTip } from '../../components/draft';
import { getFinanceArtPaths } from '../../utils/cardArt';

// ---- What the server sends in mode_state -----------------------------------

/** A hand card's price after reductions and why it cannot be played now (null when it can). */
export interface FinanceHandEntry {
  cost: number;
  reason: string | null;
}

/** One activated ability of a permanent the viewer controls. */
export interface FinanceAbility {
  index: number;
  cost: string;
  text: string;
  targets: number;
  target_kind?: string;
}

/** This turn's attack: `declare_blockers` while the defender is asked to block, else `declared`. */
export interface FinanceCombat {
  phase: 'declare_blockers' | 'declared';
  attacking_player: string;
  defending_player: string;
  attackers: { attacker_id: string }[];
}

export type FinanceEndCause = 'bankruptcy' | 'monopoly_position' | 'fatigue' | 'conceded';

export interface FinanceEnd {
  winner: string | null;
  cause: FinanceEndCause | string | null;
}

/** The Finance fields of `mode_state` (src/server/modes/finance.py `client_fields`). */
export interface FinanceModeState {
  finance_hand?: Record<string, FinanceHandEntry>;
  finance_attackers?: Record<string, string | null>;
  finance_blockers?: Record<string, string | null>;
  finance_combat?: FinanceCombat;
  finance_attachments?: Record<string, string>;
  finance_abilities?: Record<string, FinanceAbility[]>;
  finance_end?: FinanceEnd;
}

export function financeModeState(gameState: GameState | null | undefined): FinanceModeState {
  return (gameState?.mode_state ?? {}) as FinanceModeState;
}

/** Why a hand card cannot be played, from `finance_hand`; a view the server prices nothing for says it plainly. */
export const CANNOT_PLAY = 'Cannot play right now';

// ---- Types, costs and keywords ---------------------------------------------

const TYPES: { type: string; glyph: string; label: string; border: string }[] = [
  { type: 'FIN_TRADER', glyph: '♟', label: 'Trader', border: 'border-sky-500' },
  { type: 'FIN_ASSET', glyph: '◈', label: 'Asset', border: 'border-amber-400' },
  { type: 'FIN_STRUCTURE', glyph: '▥', label: 'Structure', border: 'border-violet-400' },
  { type: 'FIN_DERIVATIVE', glyph: '◆', label: 'Derivative', border: 'border-teal-400' },
  { type: 'FIN_ORDER', glyph: '✦', label: 'Order', border: 'border-rose-500' },
  { type: 'FIN_STRATEGY', glyph: '♛', label: 'Strategy', border: 'border-orange-400' },
];

export function cardType(card: CardData) {
  return TYPES.find((t) => card.types.includes(t.type)) ?? { type: '', glyph: '▢', label: 'Card', border: 'border-slate-600' };
}

export function isTrader(card: CardData): boolean {
  return card.types.includes('FIN_TRADER');
}

/** The printed cost: what a view with no `finance_hand` (a spectator, a replay) shows. */
export function printedCost(card: CardData): number {
  return (card.mana_cost?.match(/\d+/g) ?? []).reduce((sum, n) => sum + Number(n), 0);
}

/** The type word and the subtypes that do not repeat it ("Asset — Activist"). */
export function cardTypeLine(card: CardData): string {
  const { label } = cardType(card);
  const typeWords = new Set([label.toLowerCase(), ...card.types.map((t) => t.replace(/^FIN_/, '').toLowerCase())]);
  const subtypes = (card.subtypes ?? []).filter((s) => !typeWords.has(s.toLowerCase()));
  return subtypes.length ? `${label} — ${subtypes.join(' ')}` : label;
}

/**
 * Each keyword's rule in a player's words, checked against the engine:
 * Alpha Strike `fina/rules.py` `alpha_strike_bonus`; Leverage `fina/dark_arbitrage.py`
 * `_add_leverage_etb` and `_make_leverage_power_query`, `engine/finance.py`
 * `_register_leverage_tick`; Arbitrage `fina/rules.py` `arbitrage`; Dark Pool
 * `engine/finance.py` `stage_dark_pool_order` and `_register_dark_pool_trigger`.
 */
export const KEYWORDS: Record<string, { glyph: string; meaning: string }> = {
  'Alpha Strike': { glyph: '⚡', meaning: '+3 power when it attacks alone.' },
  Leverage: { glyph: '⚖', meaning: 'Enters with N counters; each is +1 power and costs 1 Capital at your Market Close.' },
  Arbitrage: { glyph: '⇄', meaning: 'On entering, gain N Liquidity if you control more Traders than your opponent.' },
  'Dark Pool': { glyph: '◐', meaning: 'Staged face down; fires at the start of the next Trading Session.' },
};

export interface CardKeyword {
  term: string;
  n: number | null;
}

/** The keywords a card's text prints, each as its own sentence ("Leverage 3. Arbitrage 2. …"). */
export function keywordsOf(card: CardData): CardKeyword[] {
  const found: CardKeyword[] = [];
  for (const sentence of (card.text ?? '').split(/(?<=\.)\s+/)) {
    const m = sentence.match(/^(Alpha Strike|Dark Pool|Leverage|Arbitrage)(?: (\d+))?\.?(?:\s*\(.*\))?$/);
    if (m) found.push({ term: m[1], n: m[2] ? Number(m[2]) : null });
  }
  return found;
}

/** What the Inspector shows of a card: name, cost, current numbers, type line, rules text and each keyword's rule. */
export function inspectorCard(card: CardData, cost: number = printedCost(card)): InspectorCard {
  const n = isTrader(card) ? traderNumbers(card) : null;
  return {
    id: card.id,
    name: card.name,
    text: card.text || undefined,
    cost: `${cost} Liquidity`,
    stats: n ? `${n.power}/${n.defense}` : undefined,
    subtitle: cardTypeLine(card),
    keywords: keywordsOf(card).map((k) => ({
      term: k.n === null ? k.term : `${k.term} ${k.n}`,
      reminder: KEYWORDS[k.term].meaning.replace('N ', k.n === null ? '' : `${k.n} `),
    })),
  };
}

// ---- A Trader's numbers ----------------------------------------------------
//
// One form everywhere a Trader shows: Aggression, then the Defense it has left.
// Damage stays on a Trader across turns, so a damaged Trader's second number is
// below its Defense Rating, and is marked.

/** Aggression, the Defense left after damage, the Defense Rating, and whether it is damaged. */
export function traderNumbers(card: CardData) {
  const power = card.power ?? 0;
  const toughness = card.toughness ?? 0;
  const defense = Math.max(0, toughness - (card.damage ?? 0));
  return { power, defense, toughness, damaged: defense < toughness };
}

/** What the two numbers are, for a tooltip. */
export function traderNumbersTitle(card: CardData): string {
  const n = traderNumbers(card);
  return `Aggression ${n.power} · Defense ${n.defense}${n.damaged ? ` of ${n.toughness}` : ''}`;
}

/** The numbers as plain text, where no element can hold the mark (a select's option). */
export function traderNumbersText(card: CardData): string {
  const n = traderNumbers(card);
  return `${n.power}/${n.defense}`;
}

/** A Trader's numbers, `3/2`, the second marked when the Trader is damaged. */
export function TraderNumbers({ card, className }: { card: CardData; className?: string }) {
  const n = traderNumbers(card);
  return (
    <span className={className} title={traderNumbersTitle(card)}>
      {n.power}/
      {n.damaged ? (
        <span data-damaged="" className="text-rose-400 underline decoration-dotted">{n.defense}</span>
      ) : n.defense}
    </span>
  );
}

// ---- Small icons, each named -------------------------------------------------

/** A gold Liquidity pip, the cost's icon. */
export function LiquidityPip({ dim = false }: { dim?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 shrink-0"
      style={{
        background: dim ? '#4a3800' : '#ffd700',
        clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
      }}
    />
  );
}

/** A card's cost: a Liquidity pip and the number. */
export function CostChip({ cost, affordable = true }: { cost: number; affordable?: boolean }) {
  return (
    <span
      title={`Costs ${cost} Liquidity`}
      className={`inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] font-bold ${affordable ? 'text-amber-300' : 'text-amber-800'}`}
    >
      <LiquidityPip dim={!affordable} />
      {cost}
    </span>
  );
}

function TypeIcon({ card }: { card: CardData }) {
  const t = cardType(card);
  return (
    <span role="img" aria-label={t.label} title={cardTypeLine(card)} className="text-[11px] leading-none text-slate-300">
      {t.glyph}
    </span>
  );
}

/** The card's keywords as icons with numbers, each a KeywordTip; Leverage shows the counters it carries now. */
export function KeywordIcons({ card }: { card: CardData }) {
  const leverageNow = card.counters?.leverage;
  return (
    <>
      {keywordsOf(card).map((k) => {
        const n = k.term === 'Leverage' && typeof leverageNow === 'number' ? leverageNow : k.n;
        const term = k.n === null ? k.term : `${k.term} ${k.n}`;
        return (
          <KeywordTip
            key={k.term}
            game="finance"
            term={term}
            meaning={KEYWORDS[k.term].meaning.replace('N ', k.n === null ? '' : `${k.n} `)}
            className="text-[11px] font-bold leading-none text-amber-200 no-underline"
          >
            <span aria-label={term}>
              {KEYWORDS[k.term].glyph}
              {n ?? ''}
            </span>
          </KeywordTip>
        );
      })}
    </>
  );
}

/** A status a tile is in, as an icon with its name in a tooltip. */
function Status({ glyph, label, className }: { glyph: string; label: string; className: string }) {
  return (
    <span role="img" aria-label={label} title={label} className={`text-[11px] leading-none ${className}`}>
      {glyph}
    </span>
  );
}

// ---- Card art (real PNG with candlestick fallback) ---------------------------

/** A Tailwind position class: a caller that passes one places the art itself. */
const POSITIONED = /(^|\s)(static|fixed|absolute|relative|sticky)(\s|$)/;

/**
 * Card art. Tries the server's `image_url`, then the other subset folders; if
 * every URL fails, a flat candlestick in Finance's palette. A caller that lays
 * the art under text passes `absolute inset-0`.
 */
export function CardArt({ card, className }: { card: CardData; className?: string }) {
  const artPaths = useMemo(() => {
    const list: string[] = [];
    if (card.image_url) list.push(card.image_url);
    for (const p of getFinanceArtPaths(card.name, card.domain ?? null)) {
      if (!list.includes(p)) list.push(p);
    }
    return list;
  }, [card.image_url, card.name, card.domain]);

  const [idx, setIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const bearish = card.types?.some((t) => t === 'FIN_ORDER' || t === 'FIN_STRATEGY');
  const stick = bearish ? '#ef4444' : '#00ff88';
  const wick = bearish ? '#7a1a1a' : '#0d4a30';
  const position = POSITIONED.test(className ?? '') ? '' : 'relative';

  return (
    <div className={`${position} overflow-hidden ${className ?? ''}`} style={{ background: '#020810' }} aria-hidden="true">
      {!failed && artPaths.length > 0 && (
        <img
          src={artPaths[idx]}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover ${loaded ? 'opacity-60' : 'opacity-0'}`}
          onLoad={() => setLoaded(true)}
          onError={() => (idx < artPaths.length - 1 ? setIdx((i) => i + 1) : setFailed(true))}
        />
      )}
      {(failed || !loaded) && (
        <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full opacity-25" preserveAspectRatio="xMidYMid meet">
          <line x1="12" y1="2" x2="12" y2="6" stroke={wick} strokeWidth="0.8" />
          <line x1="12" y1="18" x2="12" y2="22" stroke={wick} strokeWidth="0.8" />
          <rect x="8" y="6" width="8" height="12" fill={stick} opacity="0.85" />
        </svg>
      )}
    </div>
  );
}

// ---- The Derivatives on a Trader -----------------------------------------------

/**
 * The Derivatives attached to a Trader, as badges on its tile: one per name, a
 * count for more than one copy. Hover names it; right-click opens its own card.
 */
function DerivativeBadges({ derivatives, bindFace }: { derivatives: CardData[]; bindFace?: (card: CardData) => FaceHandlers }) {
  const byName = new Map<string, CardData[]>();
  for (const d of derivatives) byName.set(d.name, [...(byName.get(d.name) ?? []), d]);
  return (
    <>
      {[...byName.entries()].map(([name, copies]) => {
        const face = bindFace?.(copies[0]);
        return (
          <span
            key={name}
            title={name}
            {...face}
            onContextMenu={face ? (e) => {
              e.stopPropagation();
              face.onContextMenu(e);
            } : undefined}
            className="inline-flex items-center border border-teal-500/70 bg-black/80 px-0.5 font-mono text-[10px] font-bold leading-none text-teal-300"
          >
            ◆{copies.length > 1 ? copies.length : ''}
          </span>
        );
      })}
    </>
  );
}

// ---- A board tile ----------------------------------------------------------------

export interface TileProps {
  card: CardData;
  isMe: boolean;
  /** The Derivatives attached to this Trader. */
  derivatives?: CardData[];
  selected?: boolean;
  /** It can be clicked: to attack with, to target, or as a choice's option. */
  selectable?: boolean;
  isAttacker?: boolean;
  /** Why it cannot attack now, shown on hover (from `finance_attackers`). */
  refusal?: string | null;
  onClick?: () => void;
  /** The Inspector's handlers: right-click and long-press. */
  bindFace?: (card: CardData) => FaceHandlers;
  /** Ability controls, drawn under the tile. */
  abilities?: ReactNode;
}

/** The text a tile shows on hover: why it cannot attack, else its rules text. */
function hoverText(card: CardData, refusal?: string | null): string | undefined {
  return refusal || card.text || undefined;
}

/**
 * A face that is pressed like a button but may hold a keyword's glossary link,
 * which a `<button>` may not: a `div` with the button role, focusable and
 * pressed by Enter or Space while it can be clicked.
 */
export function pressable(enabled: boolean, onClick?: () => void) {
  return {
    role: 'button' as const,
    tabIndex: enabled ? 0 : -1,
    'aria-disabled': !enabled || undefined,
    onClick: enabled ? onClick : undefined,
    onKeyDown: enabled && onClick
      ? (e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }
      : undefined,
  };
}

/** Keeps a click on a keyword's link from also pressing the face it sits on. */
function Apart({ children }: { children: ReactNode }) {
  return (
    <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="inline-flex items-center gap-1">
      {children}
    </span>
  );
}

/** A Trader on the Trading Floor, and a Trader option in a choice. Its name wraps rather than being cut. */
export function TraderTile({
  card,
  isMe,
  derivatives = [],
  selected = false,
  selectable = false,
  isAttacker = false,
  refusal,
  onClick,
  bindFace,
  abilities,
}: TileProps) {
  const sick = !!card.summoning_sickness;
  return (
    <div className="flex flex-col items-stretch gap-0.5" style={{ width: 112 }}>
      <div
        data-card={card.id}
        {...pressable(selectable || selected, onClick)}
        {...bindFace?.(card)}
        aria-pressed={selectable || selected ? selected : undefined}
        title={hoverText(card, refusal)}
        className={`relative h-[72px] overflow-hidden border-2 bg-[#050d1a] text-left transition
          ${selected ? 'border-yellow-300' : isMe ? 'border-sky-700' : 'border-rose-700'}
          ${selectable ? 'cursor-pointer hover:border-yellow-200' : 'cursor-default'}
          ${card.tapped ? 'opacity-60' : ''}`}
      >
        <CardArt card={card} className="absolute inset-0 h-full w-full" />
        <div className="relative flex h-full flex-col justify-between px-1.5 py-1">
          <div data-name="" className="line-clamp-3 break-words font-sans text-[11px] font-semibold leading-[1.1] text-slate-50 drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]">
            {card.name}
          </div>
          <div className="flex items-center gap-1">
            <TraderNumbers
              card={card}
              className="border border-amber-500/50 bg-black/80 px-1 font-mono text-[10px] font-bold leading-tight text-amber-200"
            />
            <Apart><KeywordIcons card={card} /></Apart>
            <span className="flex-1" />
            <DerivativeBadges derivatives={derivatives} bindFace={bindFace} />
            {isAttacker && <Status glyph="⚔" label="Attacking" className="text-yellow-300" />}
            {sick && <Status glyph="✳" label="Entered this turn" className="text-slate-300" />}
            {card.tapped && !isAttacker && <Status glyph="↻" label="Tapped" className="text-amber-300" />}
          </div>
        </div>
        {(card.damage ?? 0) > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-rose-500" style={{ width: `${Math.min(100, ((card.damage ?? 0) / (card.toughness || 1)) * 100)}%` }} />
        )}
      </div>
      {abilities}
    </div>
  );
}

/** An Asset, Structure or unattached Derivative on the Trading Floor. */
export function PermanentTile({ card, isMe, selected = false, selectable = false, onClick, bindFace, abilities }: TileProps) {
  return (
    <div className="flex flex-col items-stretch gap-0.5" style={{ width: 104 }}>
      <div
        data-card={card.id}
        {...(selectable || selected ? pressable(true, onClick) : {})}
        {...bindFace?.(card)}
        title={card.text || undefined}
        aria-pressed={selectable || selected ? selected : undefined}
        className={`relative h-[60px] overflow-hidden border bg-[#050d1a] text-left
          ${selected ? 'border-yellow-300' : cardType(card).border}
          ${selectable ? 'cursor-pointer hover:brightness-125' : ''}
          ${card.tapped ? 'opacity-60' : ''} ${!isMe ? 'opacity-90' : ''}`}
      >
        <CardArt card={card} className="absolute inset-0 h-full w-full" />
        <div className="relative flex h-full flex-col justify-between px-1.5 py-1">
          <div data-name="" className="line-clamp-3 break-words font-sans text-[11px] font-semibold leading-[1.1] text-slate-50 drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]">
            {card.name}
          </div>
          <div className="flex items-center gap-1">
            <TypeIcon card={card} />
            <Apart><KeywordIcons card={card} /></Apart>
            <span className="flex-1" />
            {card.tapped && <Status glyph="↻" label="Tapped" className="text-amber-300" />}
          </div>
        </div>
      </div>
      {abilities}
    </div>
  );
}

// ---- A hand face --------------------------------------------------------------------

/** A hand card's face: name, cost, type, printed numbers and keywords. Rules text is on hover and in the Inspector. */
export function HandFace({ card, cost = printedCost(card), affordable = true }: { card: CardData; cost?: number; affordable?: boolean }) {
  return (
    <div className="relative flex h-full flex-col gap-0.5 p-1.5">
      <CardArt card={card} className="absolute inset-0 h-full w-full" />
      <span data-name="" className="relative line-clamp-3 break-words font-sans text-[11px] font-semibold leading-[1.1] text-slate-50 drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]">{card.name}</span>
      <div className="relative mt-auto flex items-center gap-1">
        <CostChip cost={cost} affordable={affordable} />
        <TypeIcon card={card} />
        {isTrader(card) && (card.power != null || card.toughness != null) && (
          <TraderNumbers card={card} className="font-mono text-[10px] font-bold text-sky-200" />
        )}
        <Apart><KeywordIcons card={card} /></Apart>
      </div>
    </div>
  );
}
