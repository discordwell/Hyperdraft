/**
 * PKMGameBoard: the Pokémon board on the client kit (PLAN §3.2, §3.3).
 *
 * Top to bottom, inside the first screen: the banner (whose move it is and what to do), the opponent's line, their
 * Active and Bench, the Stadium, your Active and Bench, the action bar, your line, your hand. The log of both seats
 * sits beside the board from 1024 px wide (below it under that), its last lines at rest.
 *
 * The board computes no legality: everything it lights, enables or disables comes from the offers the server sends
 * (`mode_state.actions`). A hand card lights and drags only to the targets its offers name; a refused submit shows
 * the engine's reason at the control (`useRefusal`). The bot's turn plays back from the log, a line about every
 * 400 ms (`ActionLog`'s `onStep`), lighting the card each line names and floating its number over it; the
 * floaters of the person's own lines come at once. Right-click or a held touch on a face opens the Inspector.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionLog, DisabledReason, Inspector, RefusalNote, TurnBanner, appendedCount, useInspector, useRefusal, type LogEntry, type SubmitAnswer } from '../draft';
import { PKMCard, isEnergy, isPokemon, pkmInspectorCard, rulesText, type FaceSize } from './PKMCard';
import { PKMPrizeCards } from './PKMPrizeCards';
import { PKMActionBar } from './PKMActionBar';
import { PKMChoiceModal } from './PKMChoiceModal';
import { PKMDiscardModal } from './PKMDiscardModal';
import { useHandCard } from '../../hooks/useHandCard';
import { useCardZone } from '../../hooks/useCardZone';
import { useCardZoneStore, type CardIntent } from '../../stores/cardZoneStore';
import { myChoice, pkmLog, pkmModeState, pkmSeats, type PKMOffer, type PKMRequest } from '../../hooks/usePokemonGame';
import type { CardData, GameState, PendingChoice } from '../../types';

const ENGINE = 'pokemon';
const ACCENT = '#fca5a5';
const BENCH_ZONE = 'pkm-bench-me';
const PLAY_ZONE = 'pkm-play-area';
const POKEMON_ZONE = (id: string) => `pkm-pokemon-${id}`;

/** The log's icon keys the kit does not have (PKM-6's lines and this board's end line). */
export const PKM_LOG_ICONS = {
  evolve: '🧬',
  energy: '🔋',
  retreat: '↩️',
  status: '🌀',
  coin: '🪙',
  prize: '🏆',
  end: '🏁',
} as const;

const STEP_LIGHT_MS = 600;
const FLOATER_MS = 900;

/** The banner's prompt for the person's open choice. */
export function choicePrompt(choice: PendingChoice): string {
  switch (choice.source_id) {
    case 'promote':
      return 'Choose your new Active';
    case 'opening_active':
      return 'Choose your Active';
    case 'opening_bench':
      return 'Choose your Bench';
    default:
      return 'Choose a target';
  }
}

const cardOf = (offer: PKMOffer): string | undefined =>
  (offer.payload.card_id as string | undefined) ?? (offer.payload.energy_id as string | undefined);
const targetOf = (offer: PKMOffer): string | undefined => offer.payload.target_id as string | undefined;

/** The floater a log line puts over its card: damage, a Checkup's damage, healing. */
function floaterText(entry: LogEntry): string | null {
  const n = entry.text.match(/(\d+)/)?.[1];
  if (!n) return null;
  if (entry.event_type === 'damage' || (entry.event_type === 'checkup' && /took/.test(entry.text))) return `-${n}`;
  if (entry.event_type === 'heal') return `+${n}`;
  return null;
}

export interface PKMGameBoardProps {
  gameState: GameState;
  playerId: string;
  /** Without these the board only shows the state (a spectator's or a replay's view). */
  send?: (request: PKMRequest) => Promise<SubmitAnswer>;
  submitChoice?: (choiceId: string, selected: string[]) => Promise<SubmitAnswer>;
  /** `SpectatorGameBody` and `ReplayView` (not this board's files) still pass the old board's props; the board
   *  reads none of them. They go when those two callers stop passing them. */
  [unread: string]: unknown;
}

export function PKMGameBoard({ gameState, playerId, send, submitChoice }: PKMGameBoardProps) {
  const seats = pkmSeats(gameState, playerId);
  const mode = pkmModeState(gameState);
  const actions = send ? mode.actions : [];
  const choice_cards = mode.choice_cards;
  const choice = submitChoice ? myChoice(gameState, playerId) : null;
  const over = !!gameState.is_game_over;
  const myTurn = !over && gameState.active_player === playerId;
  const hand = gameState.hand ?? [];
  const log = pkmLog(gameState);

  const refusal = useRefusal();
  const inspector = useInspector();
  const [energyChoice, setEnergyChoice] = useState<PKMOffer[] | null>(null);
  const [showDiscard, setShowDiscard] = useState(false);
  const [acting, setActing] = useState<Set<string>>(new Set());
  const [floaters, setFloaters] = useState<Record<string, { id: number; text: string }>>({});
  const floaterSeq = useRef(0);
  // While the end box shows, nothing behind it is live (React 18 has no `inert` prop).
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    rootRef.current?.toggleAttribute('inert', over);
  });
  const intent = useCardZoneStore((s) => s.activeIntent);
  const primed = useCardZoneStore((s) => s.primedCardId);
  const clearPrimed = useCardZoneStore((s) => s.clearAll);

  // A new state closes what the old one opened.
  useEffect(() => {
    setEnergyChoice(null);
    clearPrimed();
  }, [gameState, clearPrimed]);
  useEffect(() => () => clearPrimed(), [clearPrimed]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setEnergyChoice(null);
      clearPrimed();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [clearPrimed]);

  const submit = useCallback((request: PKMRequest) => {
    setEnergyChoice(null);
    clearPrimed();
    if (send) void refusal.submit(() => send(request)).catch(() => undefined);
  }, [send, refusal, clearPrimed]);

  /** One move: sent at once, or the Energy choice first when it is offered once per way to pay. */
  const choose = useCallback((offers: PKMOffer[]) => {
    const enabled = offers.filter((o) => !o.disabled_reason);
    if (enabled.length > 1 && enabled.every((o) => o.discard)) setEnergyChoice(enabled);
    else if (enabled.length >= 1) submit(enabled[0].request);
  }, [submit]);

  // --- The log's playback: light the cards a line names and float its number. -------------------
  const float = useCallback((entry: LogEntry) => {
    const text = floaterText(entry);
    const target = entry.card_ids?.[0];
    if (!text || !target) return;
    const id = ++floaterSeq.current;
    setFloaters((f) => ({ ...f, [target]: { id, text } }));
    setTimeout(() => setFloaters((f) => {
      if (f[target]?.id !== id) return f;
      const next = { ...f };
      delete next[target];
      return next;
    }), FLOATER_MS);
  }, []);

  const onStep = useCallback((entry: LogEntry) => {
    setActing(new Set(entry.card_ids ?? []));
    setTimeout(() => setActing(new Set()), STEP_LIGHT_MS);
    float(entry);
  }, [float]);

  // The person's own lines are not stepped: their floaters come with the state.
  const lastLog = useRef<LogEntry[] | null>(null);
  useEffect(() => {
    const previous = lastLog.current;
    lastLog.current = log;
    if (!previous) return;
    const added = appendedCount(previous, log);
    for (const entry of log.slice(log.length - added)) {
      if (!entry.player || entry.player === playerId) float(entry);
    }
  }, [log, playerId, float]);

  // --- Drop targets: each zone sends the offer that names its target. -------------------------
  const offerFor = useCallback((cardId: string, target?: string) =>
    actions.filter((o) => !o.disabled_reason && cardOf(o) === cardId && targetOf(o) === target), [actions]);

  const onPokemonDrop = useCallback((pokemonId: string) => (cardId: string) => {
    if (useCardZoneStore.getState().activeIntent === 'retreat') {
      choose(actions.filter((o) => o.type === 'PKM_RETREAT' && o.payload.bench_pokemon_id === pokemonId));
      return;
    }
    choose(offerFor(cardId, pokemonId));
  }, [actions, choose, offerFor]);

  const benchZone = useCardZone({ zoneId: BENCH_ZONE, engineId: ENGINE, onPlay: (cardId) => choose(offerFor(cardId)) });
  const playZone = useCardZone({ zoneId: PLAY_ZONE, engineId: ENGINE, onPlay: (cardId) => choose(offerFor(cardId)) });

  const primeRetreat = useCallback((benchIds: string[]) => {
    if (!seats.myActive) return;
    useCardZoneStore.getState().primeCard(seats.myActive.id, ENGINE, benchIds.map(POKEMON_ZONE), ACCENT, 'retreat');
  }, [seats.myActive]);

  if (!seats.me || !seats.opponent) return null;

  const prompt = choice
    ? choicePrompt(choice)
    : energyChoice
      ? 'Choose the Energy to discard'
      : intent === 'retreat'
        ? 'Choose a Benched Pokémon'
        : primed
          ? 'Choose a Pokémon'
          : null;
  const turn = over ? 'over' : myTurn || choice ? 'mine' : 'theirs';
  const face = (card: CardData, size: FaceSize, extra: { lit?: boolean; dim?: boolean; onClick?: () => void } = {}) => ({
    card,
    size,
    acting: acting.has(card.id),
    floater: floaters[card.id] ?? null,
    inspect: inspector.bind(pkmInspectorCard(card)),
    ...extra,
  });

  return (
    <div
      ref={rootRef}
      data-pkm-board=""
      aria-hidden={over ? 'true' : undefined}
      className="flex h-full min-h-0 flex-col gap-1 bg-gradient-to-b from-emerald-950 via-green-900 to-emerald-950 lg:flex-row"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <TurnBanner turn={turn} opponent={seats.opponent.name} prompt={prompt} className="bg-black/40" />

        <SeatLine player={seats.opponent} discard={seats.opponentDiscard.length} onDiscard={() => setShowDiscard(true)} />
        <div className="flex items-center justify-center gap-3 px-3 py-1">
          {seats.opponentActive ? <PKMCard {...face(seats.opponentActive, 'active')} /> : <EmptySpot />}
          <div className="flex gap-1">{seats.opponentBench.map((c) => <PKMCard key={c.id} {...face(c, 'bench')} />)}</div>
        </div>

        <StadiumLine
          stadium={gameState.stadium_card ?? null}
          zone={playZone}
          offers={actions.filter((o) => o.type === 'PKM_USE_STADIUM')}
          onUse={choose}
          faceProps={(c) => face(c, 'bench')}
        />

        <div className="flex items-center justify-center gap-3 px-3 py-1">
          {seats.myActive ? (
            <FieldPokemon card={seats.myActive} size="active" onPlay={onPokemonDrop(seats.myActive.id)} faceProps={face} />
          ) : (
            <EmptySpot />
          )}
          <div
            data-bench=""
            onClick={benchZone.onClick}
            onDragOver={benchZone.onDragOver}
            onDragLeave={benchZone.onDragLeave}
            onDrop={benchZone.onDrop}
            className={`flex min-h-24 min-w-20 gap-1 rounded-lg ${benchZone.isValid ? 'outline outline-2 outline-amber-400/70' : ''}`}
          >
            {seats.myBench.map((c) => <FieldPokemon key={c.id} card={c} size="bench" onPlay={onPokemonDrop(c.id)} faceProps={face} />)}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 px-3">
          <PKMActionBar
            active={seats.myActive}
            offers={actions}
            energyChoice={energyChoice}
            onChoose={choose}
            onSend={submit}
            onRetreatTargets={primeRetreat}
            onCancelEnergy={() => setEnergyChoice(null)}
          />
          <RefusalNote reason={refusal.reason} />
        </div>

        <SeatLine player={seats.me} discard={seats.myDiscard.length} onDiscard={() => setShowDiscard(true)} />
        <div data-hand="" className="flex flex-wrap justify-center gap-1 px-3 pb-2">
          {hand.map((card) => (
            <HandCard key={card.id} card={card} offers={actions.filter((o) => cardOf(o) === card.id)} faceProps={face} onChoose={choose} />
          ))}
        </div>
      </div>

      <ActionLog
        entries={log}
        viewer={playerId}
        onStep={onStep}
        icons={PKM_LOG_ICONS}
        className="max-h-48 rounded bg-gray-900/80 lg:max-h-none lg:w-60"
      />

      {choice && (
        <PKMChoiceModal
          choice={choice}
          cards={[
            ...(seats.myActive ? [seats.myActive] : []), ...seats.myBench,
            ...(seats.opponentActive ? [seats.opponentActive] : []), ...seats.opponentBench,
            ...hand, ...seats.myDiscard,
          ]}
          choiceCards={choice_cards}
          onSubmit={(id, selected) => submitChoice && void refusal.submit(() => submitChoice(id, selected)).catch(() => undefined)}
          inspect={(c) => inspector.bind(pkmInspectorCard(c))}
        />
      )}
      <PKMDiscardModal
        isOpen={showDiscard}
        onClose={() => setShowDiscard(false)}
        myGraveyard={seats.myDiscard}
        opponentGraveyard={seats.opponentDiscard}
        myName={seats.me.name}
        opponentName={seats.opponent.name}
      />
      <Inspector target={inspector.target} onClose={inspector.close} game="pokemon" />
    </div>
  );
}

type FaceProps = (card: CardData, size: FaceSize, extra?: { lit?: boolean; dim?: boolean; onClick?: () => void }) =>
  React.ComponentProps<typeof PKMCard>;

function EmptySpot() {
  return <div className="h-36 w-28 rounded-lg border-2 border-dashed border-green-700" aria-hidden="true" />;
}

/** A seat's line: name, deck and hand as icons with numbers, the discard pile, the Prizes left. */
function SeatLine({ player, discard, onDiscard }: { player: GameState['players'][string]; discard: number; onDiscard: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 bg-black/30 px-3 py-0.5 text-xs text-gray-300">
      <div className="flex items-center gap-3">
        <span className="font-semibold text-white">{player.name}</span>
        <span title="Cards in deck" className="tabular-nums">🂠 {player.library_size}</span>
        <span title="Cards in hand" className="tabular-nums">✋ {player.hand_size}</span>
        <button type="button" title="Discard pile" onClick={onDiscard} className="tabular-nums hover:text-white">🗑️ {discard}</button>
      </div>
      <PKMPrizeCards total={6} remaining={player.prizes_remaining ?? 0} compact />
    </div>
  );
}

/** The Stadium in play, its use, and the drop zone a Trainer is played onto. */
function StadiumLine({ stadium, zone, offers, onUse, faceProps }: {
  stadium: CardData | null;
  zone: ReturnType<typeof useCardZone>;
  offers: PKMOffer[];
  onUse: (offers: PKMOffer[]) => void;
  faceProps: (card: CardData) => React.ComponentProps<typeof PKMCard>;
}) {
  const usable = offers.some((o) => !o.disabled_reason);
  return (
    <div
      data-play-area=""
      onClick={zone.onClick}
      onDragOver={zone.onDragOver}
      onDragLeave={zone.onDragLeave}
      onDrop={zone.onDrop}
      className={`flex min-h-8 items-center justify-center gap-2 border-y border-green-800 bg-green-900/40 px-3 py-0.5 ${zone.isValid ? 'ring-2 ring-amber-400/70' : ''}`}
    >
      {stadium && <PKMCard {...faceProps(stadium)} />}
      {usable && (
        <button type="button" data-primary-action="" onClick={(e) => { e.stopPropagation(); onUse(offers); }}
          className="rounded bg-emerald-700 px-2 py-0.5 text-xs font-bold text-white hover:bg-emerald-600">
          Use
        </button>
      )}
    </div>
  );
}

/** One of your Pokémon in play: a drop target for the offers that name it. */
function FieldPokemon({ card, size, onPlay, faceProps }: {
  card: CardData;
  size: FaceSize;
  onPlay: (cardId: string) => void;
  faceProps: FaceProps;
}) {
  const zone = useCardZone({ zoneId: POKEMON_ZONE(card.id), engineId: ENGINE, onPlay });
  return (
    <PKMCard
      {...faceProps(card, size, { lit: zone.isValid, onClick: zone.isValid ? zone.onClick : undefined })}
      dropProps={{ onDragOver: zone.onDragOver, onDragLeave: zone.onDragLeave, onDrop: zone.onDrop }}
    />
  );
}

/** A hand card: lit and draggable only where its offers go; a click plays it or lights its targets. */
function HandCard({ card, offers, faceProps, onChoose }: {
  card: CardData;
  offers: PKMOffer[];
  faceProps: FaceProps;
  onChoose: (offers: PKMOffer[]) => void;
}) {
  const enabled = offers.filter((o) => !o.disabled_reason);
  const targets = [...new Set(enabled.map(targetOf).filter((t): t is string => !!t))];
  const basic = enabled.some((o) => o.type === 'PKM_PLAY_BASIC');
  const zones = targets.length ? targets.map(POKEMON_ZONE) : enabled.length ? [basic ? BENCH_ZONE : PLAY_ZONE] : [];
  const intent: CardIntent = isEnergy(card) ? 'attach' : isPokemon(card) && !basic ? 'evolve' : basic ? 'play' : 'activate';
  const hand = useHandCard({ cardId: card.id, cardName: card.name, engineId: ENGINE, accent: ACCENT, validZones: zones, intent, disabled: !enabled.length });
  const reason = enabled.length ? null : offers[0]?.disabled_reason ?? null;
  const onClick = enabled.length ? (targets.length ? hand.onClick : () => onChoose(enabled)) : undefined;
  return (
    <DisabledReason reason={reason} tip={rulesText(card) || null}>
      <PKMCard
        {...faceProps(card, 'hand', { lit: enabled.length > 0, dim: !enabled.length, onClick })}
        selected={hand.isPrimed}
        dragProps={{ draggable: hand.draggable, onDragStart: hand.onDragStart, onDragEnd: hand.onDragEnd }}
      />
    </DisabledReason>
  );
}
