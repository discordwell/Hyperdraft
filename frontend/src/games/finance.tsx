/**
 * Finance TCG — deckbuilder module + in-match game board.
 *
 * Two exports:
 *   1. `finance` — deckbuilder GameModule entry registered in registry.ts
 *   2. `FinanceGameBoard` — the in-match board
 *
 * The board is drawn from what the server sends (src/server/modes/finance.py
 * `client_fields`): a hand card's price and why it cannot be played
 * (`finance_hand`), which Traders can attack (`finance_attackers`), the
 * declared attack (`finance_combat`), who can block (`finance_blockers`) and
 * each permanent's abilities (`finance_abilities`). It is built on the client
 * kit (components/draft): the TurnBanner says whose turn it is and what the
 * game waits for, the ActionLog replays the bot's turn from the engine's
 * events, and a right-click or long-press opens the Inspector. Card faces hold
 * a name, numbers and icons; rules text is on hover and in the Inspector.
 *
 * The hand and the primary button (Attack, Skip combat, End turn) are on the
 * first screen at 1024×768 and 1440×900: one column of floors and hand, with
 * the log beside it from 1024 px wide.
 */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CardData, GameState, PlayerData } from '../types';
import type { GameModule } from './types';
import type { DeckStats } from '../types/deckbuilder';
import { defaultFormatType } from './types';
import { StackedBar } from './StackedBar';
import { FinanceResponseWindow } from './finance/ResponseWindow';
import {
  CANNOT_PLAY,
  CostChip,
  HandFace,
  LiquidityPip,
  PermanentTile,
  TraderNumbers,
  TraderTile,
  financeModeState,
  inspectorCard,
  isTrader,
  pressable,
  printedCost,
  traderNumbersTitle,
  traderNumbersText,
  type FinanceAbility,
} from './finance/faces';
import { ActionLog, Inspector, TurnBanner, useInspector, type FaceHandlers, type TurnState } from '../components/draft';
import { useFinanceSounds } from '../hooks/useFinanceSounds';
import { useCardInspector } from '../hooks/useCardInspector';
import { useHandCard } from '../hooks/useHandCard';
import { useCardZone } from '../hooks/useCardZone';
import ZoneHighlight from '../components/cards/ZoneHighlight';

// One drop zone covers your Trading Floor: every card type is played by the
// same request, and the engine routes it.
const FIN_ENGINE_ID = 'finance';
const FIN_ACCENT = '#34d399';
const FIN_PORTFOLIO_ZONE_ME = 'finance-portfolio-me';

/** Finance's phases in a player's words, for the header's breadcrumb. */
const PHASE_LABELS: Record<string, string> = {
  PRE_MARKET: 'Pre-Market',
  RESEARCH: 'Research',
  TRADING_SESSION: 'Trading Session',
  SETTLEMENT: 'Settlement',
  MARKET_CLOSE: 'Market Close',
};

export function phaseLabel(phase: string | null | undefined): string {
  return (phase && PHASE_LABELS[phase]) || '';
}

/** Finance's log icons over the kit's: a Trader is liquidated, Capital is gained. */
export const FINANCE_LOG_ICONS = { death: '📉', heal: '💰' } as const;

// ---- A seat's numbers ---------------------------------------------------------

/** Capital Reserve: a segmented bar and the number, named on hover. */
function Capital({ life, maxLife }: { life: number; maxLife: number }) {
  const pct = maxLife > 0 ? Math.max(0, Math.min(100, (life / maxLife) * 100)) : 0;
  const color = pct > 50 ? '#00ff88' : pct > 25 ? '#ffd700' : '#ff3355';
  const filled = Math.round((pct / 100) * 10);
  return (
    <span className="inline-flex items-center gap-1.5" title={`Capital Reserve ${life} of ${maxLife}`}>
      <span className="flex h-2.5 w-24 gap-px" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} className="h-full flex-1" style={{ background: i < filled ? color : '#0a100a' }} />
        ))}
      </span>
      <span className="font-mono text-base font-black tabular-nums" style={{ color }}>{life}</span>
    </span>
  );
}

/** One seat's line: name (the opponent's), Capital, Liquidity, hand and deck sizes, a staged Dark Pool Order. */
function SeatBar({
  player,
  name,
  liquidity,
  liquidityMax,
  handSize,
  stagedDarkPool,
  onTarget,
}: {
  player: PlayerData | null;
  name?: string;
  liquidity: number;
  liquidityMax: number;
  handSize: number;
  stagedDarkPool: boolean;
  /** While an ability looks for "Trader or opponent": this seat can be chosen. */
  onTarget?: () => void;
}) {
  const life = player?.life ?? 30;
  const maxLife = (player as unknown as { max_life?: number } | null)?.max_life ?? 30;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 font-mono text-xs text-slate-300">
      {name && <span className="font-bold text-slate-100">{name}</span>}
      {onTarget ? (
        <button
          type="button"
          onClick={onTarget}
          title="Choose this firm's Capital Reserve"
          className="rounded ring-2 ring-yellow-300"
        >
          <Capital life={life} maxLife={maxLife} />
        </button>
      ) : (
        <Capital life={life} maxLife={maxLife} />
      )}
      <span className="inline-flex items-center gap-1" title={`Liquidity ${liquidity} of ${liquidityMax}`}>
        <LiquidityPip />
        <span className="tabular-nums text-amber-300">{liquidity}/{liquidityMax}</span>
      </span>
      <span title={`${handSize} cards in hand`}>🂠 {handSize}</span>
      <span title={`${player?.library_size ?? 0} cards in the deck`}>▤ {player?.library_size ?? 0}</span>
      {stagedDarkPool && (
        <span role="img" aria-label="Dark Pool Order staged" title="A Dark Pool Order is staged face down" className="text-violet-300">
          ◐
        </span>
      )}
    </div>
  );
}

// ---- Abilities ------------------------------------------------------------------

/** An ability's cost as icons: Liquidity pips and the tap arrow. */
function abilityCost(cost: string) {
  const mana = (cost.match(/\{(\d+)\}/g) ?? []).reduce((sum, m) => sum + Number(m.slice(1, -1)), 0);
  const taps = /\{T\}|\btap\b/i.test(cost);
  return { mana, taps };
}

/** One control per activated ability of a permanent you control: its cost as icons, its text on hover. */
function AbilityControls({
  abilities,
  enabled,
  onUse,
}: {
  abilities: FinanceAbility[];
  enabled: boolean;
  onUse: (ability: FinanceAbility) => void;
}) {
  return (
    <div className="flex gap-0.5">
      {abilities.map((ability) => {
        const { mana, taps } = abilityCost(ability.cost);
        return (
          <button
            key={ability.index}
            type="button"
            disabled={!enabled}
            onClick={() => onUse(ability)}
            title={`${ability.cost}: ${ability.text}`}
            aria-label={`Activate: ${ability.text}`}
            className="flex flex-1 items-center justify-center gap-1 border border-emerald-700 bg-emerald-950/60 py-0.5 font-mono text-[10px] text-emerald-200 hover:bg-emerald-900 disabled:opacity-40"
          >
            <span aria-hidden="true">⚙</span>
            {mana > 0 && <CostChip cost={mana} />}
            {taps && <span aria-hidden="true">↻</span>}
          </button>
        );
      })}
    </div>
  );
}

// ---- Blocks -----------------------------------------------------------------------

interface BlockerAssignment {
  attacker_id: string;
  blocker_id: string;
}

/** The block prompt: each attacker and a choice of your Traders the server says can block it. */
function BlockerPanel({
  attackers,
  blockers,
  onConfirm,
  cardsById,
}: {
  attackers: { attacker_id: string }[];
  blockers: CardData[];
  onConfirm: (blocks: BlockerAssignment[]) => void;
  cardsById: Map<string, CardData>;
}) {
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const submit = () =>
    onConfirm(
      Object.entries(assignments)
        .filter(([, bid]) => bid)
        .map(([aid, bid]) => ({ attacker_id: aid, blocker_id: bid })),
    );

  return (
    <div data-testid="finance-blocks" className="border-2 border-rose-500 bg-rose-950/40 p-2">
      <div className="grid gap-1">
        {attackers.map((atk) => {
          const card = cardsById.get(atk.attacker_id);
          if (!card) return null;
          const usedElsewhere = new Set(
            Object.entries(assignments).filter(([aid]) => aid !== atk.attacker_id).map(([, bid]) => bid),
          );
          const eligible = blockers.filter((t) => !usedElsewhere.has(t.id) || assignments[atk.attacker_id] === t.id);
          return (
            <div key={atk.attacker_id} className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-bold text-rose-100">{card.name}</span>
              <TraderNumbers card={card} className="font-mono text-rose-300" />
              <span aria-hidden="true">⚔</span>
              <select
                aria-label={`Block ${card.name}`}
                value={assignments[atk.attacker_id] || ''}
                onChange={(e) => setAssignments((prev) => ({ ...prev, [atk.attacker_id]: e.target.value }))}
                className="border border-rose-800 bg-slate-950 px-1 py-0.5 font-mono text-xs text-slate-100"
              >
                <option value="">—</option>
                {eligible.map((t) => (
                  <option key={t.id} value={t.id} title={traderNumbersTitle(t)}>
                    {t.name} {traderNumbersText(t)}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          data-primary-action=""
          onClick={submit}
          className="border border-emerald-500 bg-emerald-800 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-600"
        >
          Block
        </button>
        <button
          type="button"
          data-primary-action=""
          onClick={() => onConfirm([])}
          className="border border-slate-600 bg-slate-800 px-3 py-1 text-xs font-bold text-slate-200"
        >
          No blocks
        </button>
      </div>
    </div>
  );
}

// ---- The hand -----------------------------------------------------------------------

/** A hand card: its face, drag to the floor or click to open the play box; hover says why it cannot be played. */
function HandCard({
  card,
  cost,
  refusal,
  onClick,
  bindFace,
}: {
  card: CardData;
  cost: number;
  /** Why it cannot be played now (from `finance_hand`), null when it can. */
  refusal: string | null;
  onClick: () => void;
  bindFace: (card: CardData) => FaceHandlers;
}) {
  const playable = refusal === null;
  const handCard = useHandCard({
    cardId: card.id,
    cardName: card.name,
    engineId: FIN_ENGINE_ID,
    accent: FIN_ACCENT,
    validZones: playable ? [FIN_PORTFOLIO_ZONE_ME] : [],
    disabled: !playable,
  });
  const affordable = !refusal?.startsWith('Need ');
  return (
    <div
      data-card={card.id}
      {...pressable(true, () => {
        handCard.onClick();
        onClick();
      })}
      {...bindFace(card)}
      draggable={handCard.draggable}
      onDragStart={handCard.onDragStart}
      onDragEnd={handCard.onDragEnd}
      title={refusal ?? card.text ?? undefined}
      className={`relative h-[80px] w-[108px] shrink-0 overflow-hidden border-2 bg-[#050d1a] text-left transition
        ${playable ? 'border-emerald-600 hover:brightness-125' : 'border-slate-800 opacity-60'}`}
      style={{
        cursor: handCard.draggable ? 'grab' : 'pointer',
        transform: handCard.isPrimed ? 'translateY(-4px)' : undefined,
      }}
    >
      <HandFace card={card} cost={cost} affordable={affordable} />
    </div>
  );
}

// ---- A seat's floor -------------------------------------------------------------------

function FloorRow({
  isMe,
  traders,
  others,
  derivativesByHost,
  attackerIds,
  selectableIds,
  refusals,
  targetable,
  onClickTrader,
  onClickOther,
  bindFace,
  abilityControls,
  onPlayDroppedCard,
}: {
  isMe: boolean;
  traders: CardData[];
  /** Assets, Structures and Derivatives waiting on the desk. */
  others: CardData[];
  derivativesByHost: Map<string, CardData[]>;
  attackerIds: string[];
  selectableIds: Set<string>;
  refusals: Record<string, string | null>;
  /** Cards an ability is looking for a target among. */
  targetable: Set<string>;
  onClickTrader?: (card: CardData) => void;
  onClickOther?: (card: CardData) => void;
  bindFace: (card: CardData) => FaceHandlers;
  abilityControls: (card: CardData) => ReactNode;
  onPlayDroppedCard?: (cardId: string) => void;
}) {
  // The hook is called on both rows (rules of hooks); only yours is a drop target.
  const zone = useCardZone({
    zoneId: FIN_PORTFOLIO_ZONE_ME,
    engineId: FIN_ENGINE_ID,
    onPlay: (cardId) => onPlayDroppedCard?.(cardId),
  });
  const dropProps = isMe
    ? { onClick: zone.onClick, onDragOver: zone.onDragOver, onDragLeave: zone.onDragLeave, onDrop: zone.onDrop }
    : {};
  return (
    <div
      data-floor={isMe ? 'mine' : 'theirs'}
      className="relative min-h-[76px] border border-slate-800 bg-[#07101e]/80 p-1.5"
      style={{ borderLeft: isMe ? '3px solid #0ea5e9' : '3px solid #ef4444' }}
      {...dropProps}
    >
      {isMe && (
        <ZoneHighlight
          isValid={zone.isValid}
          isHovered={zone.isHovered}
          hasActiveCard={zone.hasActiveCard}
          activeAccent={zone.activeAccent}
        />
      )}
      <div className="flex flex-wrap gap-1.5">
        {traders.map((c) => {
          const marked = attackerIds.includes(c.id);
          const target = targetable.has(c.id);
          const clickable = target || selectableIds.has(c.id) || (isMe && marked && !!onClickTrader);
          return (
            <TraderTile
              key={c.id}
              card={c}
              isMe={isMe}
              derivatives={derivativesByHost.get(c.id)}
              selected={isMe && marked && !target}
              selectable={clickable}
              isAttacker={marked}
              refusal={refusals[c.id]}
              onClick={clickable ? () => onClickTrader?.(c) : undefined}
              bindFace={bindFace}
              abilities={abilityControls(c)}
            />
          );
        })}
        {others.map((c) => (
          <PermanentTile
            key={c.id}
            card={c}
            isMe={isMe}
            selectable={targetable.has(c.id)}
            onClick={targetable.has(c.id) ? () => onClickOther?.(c) : undefined}
            bindFace={bindFace}
            abilities={abilityControls(c)}
          />
        ))}
      </div>
    </div>
  );
}

// ---- Game board props / component -------------------------------------------------

export interface FinanceGameBoardProps {
  gameState: GameState;
  playerId: string;
  opponentId: string | null;
  myPlayer: PlayerData | null;
  opponentPlayer: PlayerData | null;
  myTraders: CardData[];
  myAssets: CardData[];
  myStructures: CardData[];
  myHand: CardData[];
  myDerivDesk: string[];
  oppTraders: CardData[];
  oppAssets: CardData[];
  currentPhase: string;
  myLiquidity: number;
  myLiquidityMax: number;
  darkPoolActive: boolean;
  isMyTurn: boolean;
  /** For a view the server sends no `finance_hand` (a spectator, a replay). */
  canPlayCard: (card: CardData) => boolean;
  /** For a view the server sends no `finance_attackers`. */
  canAttack: (card: CardData) => boolean;
  /** For a view the server sends no `finance_blockers`. */
  canBlock: (card: CardData) => boolean;
  onPlayCard: (cardId: string) => void;
  /** Sends the whole attack; a returned promise settles once the server has answered. */
  onDeclareAttackers: (attackers: { attacker_id: string }[]) => void | Promise<unknown>;
  onDeclareBlockers: (blockers: BlockerAssignment[]) => void;
  onActivateAbility: (sourceId: string, abilityIndex: number, targets?: string[]) => void;
  onEndTurn: () => void;
  onPlayResponse?: (cardId: string, targetStackCardId: string) => void;
  onPassResponse?: () => void;
  /** Drawn at the end of the banner's row: the view's connection dot and settings. */
  toolbar?: ReactNode;
}

/** An ability waiting for its target: the next click on a fitting card (or seat) sends it. */
interface Targeting {
  sourceId: string;
  index: number;
  kind: string;
}

export function FinanceGameBoard({
  gameState,
  playerId,
  opponentId,
  myPlayer,
  opponentPlayer,
  myTraders,
  myAssets,
  myStructures,
  myHand,
  myDerivDesk,
  oppTraders,
  oppAssets,
  currentPhase,
  myLiquidity,
  myLiquidityMax,
  isMyTurn,
  canPlayCard,
  canAttack,
  canBlock,
  onPlayCard,
  onDeclareAttackers,
  onDeclareBlockers,
  onActivateAbility,
  onEndTurn,
  onPlayResponse,
  onPassResponse,
  toolbar,
}: FinanceGameBoardProps) {
  useFinanceSounds(gameState, playerId);
  const modeState = financeModeState(gameState);
  const inspector = useInspector();
  const playBox = useCardInspector();

  const cardsById = useMemo(() => new Map(gameState.battlefield.map((c) => [c.id, c])), [gameState.battlefield]);

  // ---- What the game waits for ----
  const combat = modeState.finance_combat;
  const inTradingSession = currentPhase === 'TRADING_SESSION';
  const blockStep = combat?.phase === 'declare_blockers' && combat.defending_player === playerId;
  const responding = gameState.finance_pending_response?.prompted_player_id === playerId;
  const myChoice = gameState.pending_choice?.player === playerId ? gameState.pending_choice : null;
  const myDecision = isMyTurn && !blockStep && !responding && !myChoice
    && (inTradingSession || currentPhase === 'SETTLEMENT');

  // ---- An ability looking for its target ----
  // A target is chosen only while the person decides; anything else the game asks drops it.
  const [chosenAbility, setTargeting] = useState<Targeting | null>(null);
  const targeting = myDecision ? chosenAbility : null;
  useEffect(() => {
    if (!myDecision) setTargeting(null);
  }, [myDecision]);
  useEffect(() => {
    if (!targeting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTargeting(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [targeting]);
  const targetsTraders = !!targeting && /trader/.test(targeting.kind);
  const targetable = useMemo(
    () => new Set(targetsTraders ? [...myTraders, ...oppTraders].map((c) => c.id) : []),
    [targetsTraders, myTraders, oppTraders],
  );
  const target = (id: string) => {
    if (!targeting) return;
    onActivateAbility(targeting.sourceId, targeting.index, [id]);
    setTargeting(null);
  };
  const useAbility = (sourceId: string, ability: FinanceAbility) => {
    if (ability.targets > 0) setTargeting({ sourceId, index: ability.index, kind: ability.target_kind ?? 'trader' });
    else onActivateAbility(sourceId, ability.index);
  };
  const abilityControls = (card: CardData) => {
    const abilities = card.controller === playerId ? modeState.finance_abilities?.[card.id] : undefined;
    return abilities?.length ? (
      <AbilityControls abilities={abilities} enabled={myDecision && !targeting} onUse={(a) => useAbility(card.id, a)} />
    ) : null;
  };

  // ---- The attack: the server's declaration, and the one in flight ----
  const attacker = combat?.attacking_player;
  const declared = inTradingSession && combat ? combat.attackers.map((a) => a.attacker_id) : [];
  const [sending, setSending] = useState<{ from: string; ids: string[] } | null>(null);
  const serverKey = JSON.stringify([gameState.turn_number, attacker === playerId ? declared : []]);
  const myAttack = sending && sending.from === serverKey ? sending.ids : attacker === playerId ? declared : [];
  const declareAttack = (ids: string[]) => {
    setSending({ from: serverKey, ids });
    Promise.resolve(onDeclareAttackers(ids.map((id) => ({ attacker_id: id })))).finally(() =>
      setSending((s) => (s && s.ids === ids ? null : s)),
    );
  };
  const attackRefusals = modeState.finance_attackers;
  const canAttackNow = (c: CardData) => (attackRefusals ? attackRefusals[c.id] === null : canAttack(c));
  const selectableMine = new Set(myDecision && inTradingSession && !targeting ? myTraders.filter(canAttackNow).map((c) => c.id) : []);
  const onClickMyTrader = (card: CardData) => {
    if (targeting) return target(card.id);
    declareAttack(myAttack.includes(card.id) ? myAttack.filter((id) => id !== card.id) : [...myAttack, card.id]);
  };

  // ---- Attached Derivatives, and those waiting on a desk ----
  const derivativesByHost = useMemo(() => {
    const m = new Map<string, CardData[]>();
    for (const [derivId, hostId] of Object.entries(modeState.finance_attachments ?? {})) {
      const deriv = cardsById.get(derivId);
      if (deriv) m.set(hostId, [...(m.get(hostId) ?? []), deriv]);
    }
    return m;
  }, [modeState.finance_attachments, cardsById]);
  const deskOf = (pid: string | null) => {
    const ids = (gameState.finance_turn_data?.[`finance_deriv_desk_${pid}`] as string[] | undefined) ?? (pid === playerId ? myDerivDesk : []);
    return ids.map((id) => cardsById.get(id)).filter((c): c is CardData => !!c);
  };
  const structuresOf = (pid: string | null) =>
    gameState.battlefield.filter((c) => c.controller === pid && c.types.includes('FIN_STRUCTURE'));

  // ---- A hand card's price and refusal ----
  const priced = modeState.finance_hand;
  const costOf = (card: CardData) => priced?.[card.id]?.cost ?? printedCost(card);
  const refusalOf = (card: CardData): string | null => {
    const entry = priced?.[card.id];
    if (entry) return entry.reason;
    return canPlayCard(card) ? null : CANNOT_PLAY;
  };
  const bindFace = (card: CardData) => inspector.bind(inspectorCard(card, card.controller === playerId ? costOf(card) : printedCost(card)));
  const openPlayBox = (card: CardData) => {
    const refusal = refusalOf(card);
    playBox.open(
      {
        id: card.id,
        name: card.name,
        text: card.text ?? undefined,
        cost: `${costOf(card)} Liquidity`,
        stats: isTrader(card) ? traderNumbersText(card) : undefined,
        engine: 'finance',
      },
      [{
        label: 'Play',
        variant: 'primary',
        disabled: refusal !== null,
        disabledReason: refusal ?? undefined,
        onClick: () => onPlayCard(card.id),
      }],
    );
  };

  // ---- Blocks ----
  const blockRefusals = modeState.finance_blockers;
  const blockers = myTraders.filter((c) => (blockRefusals ? blockRefusals[c.id] === null : canBlock(c) && !c.tapped));

  // ---- The banner and the primary button ----
  const turn: TurnState = gameState.is_game_over ? 'over' : isMyTurn ? 'mine' : 'theirs';
  const prompt = myChoice ? myChoice.prompt || 'Choose' : blockStep ? 'Block?' : responding ? 'Respond?' : targeting ? 'Choose a target' : null;
  const primary = !myDecision || targeting
    ? null
    : inTradingSession ? (myAttack.length > 0 ? 'Attack' : 'Skip combat') : 'End turn';
  const opponentName = opponentPlayer?.name || 'Opponent';
  const stagedBy = gameState.finance_dark_pool ? (gameState.finance_dark_pool === 'staged' ? opponentId : playerId) : null;

  return (
    <div className="min-h-full font-mono text-slate-100" style={{ background: '#03080f' }}>
      <FinanceResponseWindow
        gameState={gameState}
        playerId={playerId}
        myHand={myHand}
        hand={priced}
        onPlayResponse={onPlayResponse || (() => {})}
        onPassResponse={onPassResponse || (() => {})}
      />

      <div className="grid gap-2 p-2 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <TurnBanner turn={turn} opponent={opponentName} prompt={prompt} className="flex-1 text-left" />
            {primary && (
              <button
                type="button"
                data-primary-action=""
                onClick={onEndTurn}
                className="border border-emerald-400 bg-emerald-900/60 px-4 py-1 text-sm font-bold text-emerald-100 hover:bg-emerald-700"
              >
                {primary}
              </button>
            )}
            {targeting && (
              <button
                type="button"
                data-primary-action=""
                onClick={() => setTargeting(null)}
                aria-label="Cancel the target"
                title="Cancel (Escape)"
                className="border border-slate-600 px-2 py-1 text-sm text-slate-300"
              >
                ✕
              </button>
            )}
            {toolbar}
          </div>

          {blockStep && combat && (
            <BlockerPanel attackers={combat.attackers} blockers={blockers} onConfirm={onDeclareBlockers} cardsById={cardsById} />
          )}

          <SeatBar
            player={opponentPlayer}
            name={opponentName}
            liquidity={opponentPlayer?.mana_crystals_available ?? 0}
            liquidityMax={opponentPlayer?.mana_crystals ?? 0}
            handSize={opponentPlayer?.hand_size ?? 0}
            stagedDarkPool={!!stagedBy && stagedBy === opponentId}
            onTarget={targeting?.kind === 'trader_or_player' && opponentId ? () => target(opponentId) : undefined}
          />
          <FloorRow
            isMe={false}
            traders={oppTraders}
            others={[...oppAssets, ...structuresOf(opponentId), ...deskOf(opponentId)]}
            derivativesByHost={derivativesByHost}
            attackerIds={attacker && attacker !== playerId ? declared : []}
            selectableIds={new Set()}
            refusals={{}}
            targetable={targetable}
            onClickTrader={(c) => target(c.id)}
            bindFace={bindFace}
            abilityControls={abilityControls}
          />
          <FloorRow
            isMe
            traders={myTraders}
            others={[...myAssets, ...myStructures, ...deskOf(playerId)]}
            derivativesByHost={derivativesByHost}
            attackerIds={myAttack}
            selectableIds={selectableMine}
            refusals={myDecision && inTradingSession ? attackRefusals ?? {} : {}}
            targetable={targetable}
            onClickTrader={onClickMyTrader}
            bindFace={bindFace}
            abilityControls={abilityControls}
            onPlayDroppedCard={onPlayCard}
          />
          <SeatBar
            player={myPlayer}
            liquidity={myLiquidity}
            liquidityMax={Math.max(myLiquidityMax, 0)}
            handSize={myHand.length}
            stagedDarkPool={!!stagedBy && stagedBy === playerId}
          />
          <div data-hand="" className="flex flex-wrap gap-1.5">
            {myHand.map((card) => (
              <HandCard
                key={card.id}
                card={card}
                cost={costOf(card)}
                refusal={refusalOf(card)}
                onClick={() => openPlayBox(card)}
                bindFace={bindFace}
              />
            ))}
          </div>
        </div>

        <ActionLog
          entries={gameState.game_log ?? []}
          viewer={playerId}
          icons={FINANCE_LOG_ICONS}
          className="max-h-60 border border-slate-800 bg-[#020810] lg:max-h-none"
        />
      </div>

      <Inspector target={inspector.target} onClose={inspector.close} game="finance" />
    </div>
  );
}

// =========================================================================
// Deckbuilder GameModule export — registered in `registry.ts`.
// =========================================================================

const CARD_TYPE_FILTERS = [
  'FIN_TRADER',
  'FIN_ORDER',
  'FIN_STRATEGY',
  'FIN_ASSET',
  'FIN_DERIVATIVE',
  'FIN_STRUCTURE',
] as const;

const TYPE_COLORS: Record<string, string> = {
  Trader: '#0ea5e9',
  Order: '#ef4444',
  Strategy: '#f97316',
  Asset: '#fbbf24',
  Derivative: '#2dd4bf',
  Structure: '#a78bfa',
};

function FinanceStatsExtras({ stats }: { stats: DeckStats }) {
  const dist = (stats.extras?.type_distribution as Record<string, number>) || {};
  const keys = Object.keys(TYPE_COLORS);
  const ordered = [
    ...keys.filter((k) => dist[k]),
    ...Object.keys(dist).filter((k) => !keys.includes(k)),
  ];
  return (
    <StackedBar
      title="Card type breakdown"
      segments={ordered.map((k) => ({
        key: k,
        label: k,
        value: dist[k] || 0,
        color: TYPE_COLORS[k] || '#475569',
      }))}
    />
  );
}

function financeFormatType(t: string): string {
  if (t.startsWith('FIN_')) {
    const tail = t.slice('FIN_'.length);
    return tail.charAt(0) + tail.slice(1).toLowerCase();
  }
  return defaultFormatType(t);
}

export const finance: GameModule = {
  id: 'finance',
  label: 'Finance TCG',
  showColors: false,
  costLabel: 'Liquidity',
  typeFilters: CARD_TYPE_FILTERS,
  formatType: financeFormatType,
  tiles: (stats) => {
    if (!stats) return [];
    const ex = (stats.extras ?? {}) as Record<string, number>;
    return [
      { label: 'Traders', value: ex.trader_count ?? 0 },
      { label: 'Assets', value: ex.asset_count ?? 0 },
      { label: 'Orders', value: ex.order_count ?? 0 },
    ];
  },
  StatsExtras: FinanceStatsExtras,
};

export default finance;
