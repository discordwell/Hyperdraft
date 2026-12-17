/**
 * HSGameBoard - Main Hearthstone-style game board layout.
 *
 * Layout (top to bottom):
 * - Opponent hero portrait: weapon, secrets, class, hero power
 * - Opponent hand (face-down card backs)
 * - Opponent battlefield (minions only)
 * - Center divider (turn indicator, mana)
 * - Player battlefield (minions only)
 * - Player hand (face-up cards)
 * - Player hero portrait: weapon, secrets, class, hero power
 *
 * Every move is one the server offers (`moves`, from `mode_state.legal`), sent as the offer's own
 * request. A move is narrowed down to one offer the way a person plays Hearthstone: a minion's place
 * by where it is dropped (the right end from the inspector's Play), then a Choose One option in the
 * picker, then a target, by dropping onto it or clicking it in target mode. Only the targets the
 * offers name light. A control with no offer says why on hover, and a refused move shows the
 * server's reason at the control that sent it.
 */

import { useState, useCallback, useMemo, useEffect, useRef, type ReactNode } from 'react';
import { HSHeroPortrait } from './HSHeroPortrait';
import {
  isHSMinion, isHSSecret, optionsOf, readHSMoves, readHSSeat, targetsOf,
  type HSMoves, type HSOffer,
} from './HSModeState';
import { HSMinionCard } from './HSMinionCard';
import { HSHandCard } from './HSHandCard';
import { HSChooseOne } from './HSChooseOne';
import HSCardDetailPanel from './HSCardDetailPanel';
import type { GameState, CardData } from '../../types';
import { useCardZone } from '../../hooks/useCardZone';
import { useCardZoneStore } from '../../stores/cardZoneStore';
import ZoneHighlight from '../cards/ZoneHighlight';
import { useCardPreviewStore } from '../../hooks/useCardPreview';
import { useCardInspector, type InspectorAction } from '../../hooks/useCardInspector';
import { LegendaryEntranceOverlay } from './shared/LegendaryEntranceOverlay';
import { BattlefieldEventLayer } from './shared/DamageFloater';
import { useBattlefieldEvents } from '../../hooks/useBattlefieldEvents';
import { DisabledReason, RefusalNote, useRefusal, type SubmitAnswer } from '../draft';

const HS_ENGINE_ID = 'hearthstone';
const HS_BATTLEFIELD_ME = 'hs-battlefield-me';
const slotZone = (slot: number) => `hs-slot-${slot}`;
const NO_MOVES = readHSMoves(null);
// The keys a refusal note is placed by for the two controls that are not a card.
const HERO_POWER = 'hero_power';
const END_TURN = 'end_turn';

// Parse "{N}" mana cost into a number for the inspector cost chip.
function hsManaLabel(manaCost: string | null | undefined): string | undefined {
  if (!manaCost) return undefined;
  const match = manaCost.match(/\{(\d+)\}/);
  return match ? match[1] : manaCost;
}

// Stat line for HS hand cards: minions show power/toughness, weapons show
// attack/durability, spells / hero powers show nothing.
function hsStatsLabel(card: CardData): string | undefined {
  const isMinion = isHSMinion(card);
  const isWeapon = card.types.includes('WEAPON');
  if (isMinion && card.power != null && card.toughness != null) {
    return `${card.power}/${card.toughness}`;
  }
  if (isWeapon && card.power != null && card.toughness != null) {
    return `${card.power} atk · ${card.toughness} dur`;
  }
  return undefined;
}

// Subtitle: "Minion · Beast", "Weapon", "Spell", etc.
function hsSubtitle(card: CardData): string | undefined {
  const isMinion = isHSMinion(card);
  const isWeapon = card.types.includes('WEAPON');
  let label = 'Spell';
  if (isMinion) label = 'Minion';
  else if (isWeapon) label = 'Weapon';
  const subs = (card.subtypes || []).filter(Boolean);
  return subs.length > 0 ? `${label} · ${subs.join(' ')}` : label;
}

interface HSGameBoardProps {
  gameState: GameState;
  playerId: string;
  isMyTurn?: boolean;
  /** The viewer's moves. A board given none only shows (a spectator's, a replay's). */
  moves?: HSMoves;
  /** Sends an offer's request; answers the server's `{ ok, reason }`. */
  send?: (offer: HSOffer) => Promise<SubmitAnswer>;
  /**
   * Read by nothing. `SpectatorGameBody.tsx` and `ReplayView.tsx` (not the Hearthstone track's
   * files this wave) still pass these to a board that only shows; they go when those two files
   * stop passing them.
   */
  canPlayCard?: unknown;
  canAttuneCard?: unknown;
  canAttack?: unknown;
  canUseHeroPower?: unknown;
  getAttackableTargets?: unknown;
  onPlayCard?: unknown;
  onAttuneCard?: unknown;
  onAttack?: unknown;
  onHeroPower?: unknown;
  onEndTurn?: unknown;
}

/**
 * What the person is choosing for a move begun from `source` (a hand card, an attacker, the Hero
 * Power): a Choose One option among `offers`, or a target among them. `targetChosen` says the
 * offers were already narrowed to one target (a spell dropped onto a character).
 */
type Pick =
  | { step: 'idle' }
  | { step: 'option'; source: string; offers: HSOffer[]; targetChosen: boolean }
  | { step: 'target'; source: string; offers: HSOffer[] };

const IDLE: Pick = { step: 'idle' };

/** The next thing to ask for `offers`, or the one offer to send. */
function nextStep(source: string, offers: HSOffer[], targetChosen: boolean): Pick | HSOffer | null {
  if (offers.length === 0) return null;
  if (optionsOf(offers).length > 1) return { step: 'option', source, offers, targetChosen };
  if (!targetChosen && offers.some((o) => o.targetId !== null)) return { step: 'target', source, offers };
  return offers[0];
}

/** A gap between the person's minions: a drop or click there places the minion being played. */
function HSSlotGap({ slot, onPlace }: { slot: number; onPlace: (cardId: string, slot: number) => void }) {
  const zone = useCardZone({ zoneId: slotZone(slot), engineId: HS_ENGINE_ID, onPlay: (cardId) => onPlace(cardId, slot) });
  if (!zone.isValid) return null;
  return (
    <div
      data-slot={slot}
      aria-label={`Place ${slot + 1}`}
      onDragOver={zone.onDragOver}
      onDragEnter={zone.onDragOver}
      onDragLeave={zone.onDragLeave}
      onDrop={(e) => { e.stopPropagation(); zone.onDrop(e); }}
      onClick={(e) => { e.stopPropagation(); zone.onClick(); }}
      className={`self-stretch rounded transition-all ${zone.isHovered ? 'w-8 bg-amber-300/80' : 'w-3 bg-amber-400/40'}`}
    />
  );
}

/** A minion on either side: a drop target for a card or an attacker, an attacker when it has offers. */
function HSMinionSpot({
  card,
  mine,
  lit,
  selected,
  attackTargets,
  reason,
  note,
  variant,
  onDropOn,
  onClick,
}: {
  card: CardData;
  mine: boolean;
  lit: boolean;
  selected: boolean;
  attackTargets: string[];
  reason: string | null;
  note: ReactNode;
  variant?: string | null;
  onDropOn: (targetId: string, sourceId: string) => void;
  onClick: () => void;
}) {
  const zone = useCardZone({ zoneId: card.id, engineId: HS_ENGINE_ID, onPlay: (sourceId) => onDropOn(card.id, sourceId) });
  const storeDragging = useCardZoneStore((s) => s.dragCardId !== null);
  const isTarget = lit || zone.isValid;
  const spot = (
    <div
      data-hs-mine={mine ? '' : undefined}
      onDragOver={zone.onDragOver}
      onDragEnter={zone.onDragOver}
      onDragLeave={zone.onDragLeave}
      onDrop={(e) => {
        // A drop this minion takes is not also a drop on the row around it.
        if (zone.isValid) e.stopPropagation();
        zone.onDrop(e);
      }}
      className={`relative flex flex-col items-center transition-opacity duration-150 ${storeDragging && !zone.isValid ? 'opacity-60' : ''} ${zone.isHovered ? 'scale-110 z-10' : ''}`}
    >
      <HSMinionCard
        card={card}
        canAttack={attackTargets.length > 0}
        isSelected={selected}
        isValidTarget={isTarget}
        variant={variant}
        attackableTargets={attackTargets}
        onClick={onClick}
      />
      {note}
    </div>
  );
  return mine ? <DisabledReason reason={attackTargets.length > 0 ? null : reason}>{spot}</DisabledReason> : spot;
}

export function HSGameBoard({
  gameState,
  playerId,
  isMyTurn = false,
  moves = NO_MOVES,
  send,
}: HSGameBoardProps) {
  const [pick, setPickState] = useState<Pick>(IDLE);
  // The pick as of the last change, read by the click that started before it (see the root's onClick).
  const pickRef = useRef<Pick>(IDLE);
  const clickStart = useRef<Pick>(IDLE);
  const setPick = useCallback((next: Pick) => {
    pickRef.current = next;
    setPickState(next);
  }, []);
  const refusal = useRefusal();
  const [refusedAt, setRefusedAt] = useState<string | null>(null);

  // Wire damage/heal/death floaters
  useBattlefieldEvents(gameState, 'hs');

  // Drag-drop state, from the shared card-zone store.
  const storeDragging = useCardZoneStore((s) => s.dragCardId !== null);
  const clearZones = useCardZoneStore((s) => s.clearAll);

  // Shared card-inspector modal — opening a hand card surfaces the
  // Play / Attune actions through this primitive instead of firing the
  // play action on the first click.
  const inspector = useCardInspector();

  // Clear card preview state on unmount
  const clearPreview = useCardPreviewStore((s) => s.clearAll);
  useEffect(() => {
    return () => clearPreview();
  }, [clearPreview]);

  // A drag cancels a move being chosen by clicks.
  useEffect(() => {
    if (storeDragging && pickRef.current.step !== 'idle') setPick(IDLE);
  }, [storeDragging, setPick]);

  const opponentId = useMemo(() =>
    Object.keys(gameState.players).find(id => id !== playerId) || null,
    [gameState.players, playerId]
  );

  const myPlayer = gameState.players[playerId];
  const opponentPlayer = opponentId ? gameState.players[opponentId] : null;
  const isFrierenrift = gameState.variant === 'frierenrift';
  const variantResources = myPlayer?.variant_resources || {};

  const myMinions = useMemo(() =>
    gameState.battlefield.filter(c => c.controller === playerId && isHSMinion(c)),
    [gameState.battlefield, playerId]
  );

  const opponentMinions = useMemo(() =>
    gameState.battlefield.filter(c => c.controller !== playerId && isHSMinion(c)),
    [gameState.battlefield, playerId]
  );

  // What each portrait draws beside its hero: the seat's class, weapon card and secrets. The
  // battlefield holds only the viewer's own secrets; anyone else's are a count in mode_state.
  const heroSide = useCallback((seatId: string | null) => {
    const seat = readHSSeat(gameState, seatId);
    return {
      heroName: seat.heroName,
      heroClass: seat.heroClass,
      weaponCard: seat.weaponId ? gameState.battlefield.find(c => c.id === seat.weaponId) ?? null : null,
      secretCards: gameState.battlefield.filter(c => c.controller === seatId && isHSSecret(c)),
      secretCount: seat.secrets,
    };
  }, [gameState]);

  // --- Making a move ------------------------------------------------------------------------

  /** Narrow `offers` (all begun from `source`) by asking the next question, or send the one left. */
  const go = useCallback((source: string, offers: HSOffer[], targetChosen = false) => {
    const next = nextStep(source, offers, targetChosen);
    clearZones();
    if (next === null) {
      setPick(IDLE);
      return;
    }
    if (!('step' in next)) {
      setPick(IDLE);
      if (!send) return;
      setRefusedAt(source);
      void refusal.submit(() => send(next));
      return;
    }
    refusal.dismiss();
    setPick(next);
  }, [clearZones, send, refusal, setPick]);

  /** A hand card dropped on (or clicked onto) the person's board: a minion at `slot` (the right
   *  end when null), any other card with the offers that name no target. */
  const playOnBoard = useCallback((cardId: string, slot: number | null) => {
    const offers = moves.playOffers(cardId);
    if (!moves.hasPlaces(cardId)) {
      go(cardId, offers.filter((o) => o.targetId === null));
      return;
    }
    const place = slot ?? Math.max(...offers.map((o) => o.slot ?? 0));
    go(cardId, offers.filter((o) => o.slot === place));
  }, [moves, go]);

  /** A hand card or an attacker dropped onto a character. */
  const dropOn = useCallback((targetId: string, sourceId: string) => {
    const attacks = moves.attackOffers(sourceId);
    const offers = attacks.length > 0 ? attacks : moves.playOffers(sourceId);
    go(sourceId, offers.filter((o) => o.targetId === targetId), true);
  }, [moves, go]);

  /** A click on a minion or hero: the target being chosen, a primed card's target, or an attacker. */
  const clickCharacter = useCallback((id: string) => {
    const zones = useCardZoneStore.getState();
    if (zones.primedCardId && zones.engineId === HS_ENGINE_ID) {
      const primed = zones.primedCardId;
      zones.unprime();
      if (zones.validZoneIds.has(id)) {
        dropOn(id, primed);
        return;
      }
    }
    const current = pickRef.current;
    if (current.step === 'target') {
      const hit = current.offers.filter((o) => o.targetId === id);
      if (hit.length > 0) {
        go(current.source, hit, true);
        return;
      }
      if (current.source === id) {
        setPick(IDLE);
        return;
      }
    }
    const attacks = moves.attackOffers(id);
    if (attacks.length > 0) go(id, attacks);
  }, [moves, go, dropOn, setPick]);

  const chooseOption = useCallback((choice: number) => {
    const current = pickRef.current;
    if (current.step !== 'option') return;
    go(current.source, current.offers.filter((o) => o.choice === choice), current.targetChosen);
  }, [go]);

  /** The inspector's Play: a minion at the right end, then whatever its offers ask. */
  const playFromHand = useCallback((card: CardData) => {
    const offers = moves.playOffers(card.id);
    if (!moves.hasPlaces(card.id)) {
      go(card.id, offers);
      return;
    }
    const end = Math.max(...offers.map((o) => o.slot ?? 0));
    go(card.id, offers.filter((o) => o.slot === end));
  }, [moves, go]);

  const useHeroPower = useCallback(() => go(HERO_POWER, moves.heroPowerOffers()), [moves, go]);

  const cancel = useCallback(() => {
    setPick(IDLE);
    clearZones();
  }, [setPick, clearZones]);

  // Escape cancels the move being chosen.
  useEffect(() => {
    if (pick.step === 'idle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pick.step, cancel]);

  // The characters lit as targets of the move being chosen.
  const lit = useMemo(() => new Set(pick.step === 'target' ? targetsOf(pick.offers) : []), [pick]);
  const selected = pick.step === 'idle' ? null : pick.source;
  const noteAt = (id: string | null | undefined) =>
    id && refusedAt === id && refusal.reason ? <RefusalNote reason={refusal.reason} className="mt-1 text-center" /> : null;

  /** Where a hand card may be dropped: its places, or its targets (and the board, for a card whose
   *  offers name none). */
  const zonesFor = useCallback((cardId: string): string[] => {
    const offers = moves.playOffers(cardId);
    if (offers.length === 0) return [];
    if (moves.hasPlaces(cardId)) {
      const slots = [...new Set(offers.flatMap((o) => (o.slot === null ? [] : [o.slot])))];
      return [HS_BATTLEFIELD_ME, ...slots.map(slotZone)];
    }
    const targets = targetsOf(offers);
    return offers.some((o) => o.targetId === null) ? [HS_BATTLEFIELD_ME, ...targets] : targets;
  }, [moves]);

  // Inspector-aware click: opens the shared modal with a Play action (and an Attune action while
  // the server offers one). Drag-and-drop works beside it.
  const handleHandCardInspect = useCallback(
    (card: CardData) => {
      const playable = moves.playOffers(card.id).length > 0;
      const attune = moves.attuneOffer(card.id);
      // Drop variant-specific affinity tag from displayed text — the
      // inspector already shows the cost chip separately.
      const displayText = (card.text || '').replace(/\[AF:\d+\/\d+\/\d+\]\s*/i, '');
      const actions: InspectorAction[] = [
        {
          label: 'Play',
          variant: 'primary',
          disabled: !playable,
          disabledReason: playable ? undefined : moves.refusal(card.id) ?? undefined,
          onClick: () => {
            playFromHand(card);
          },
        },
      ];
      if (attune) {
        actions.push({
          label: 'Attune',
          variant: 'secondary',
          onClick: () => {
            go(card.id, [attune]);
          },
        });
      }
      const cost = moves.cost(card.id);
      inspector.open(
        {
          id: card.id,
          name: card.name,
          text: displayText,
          cost: cost === null ? hsManaLabel(card.mana_cost) : String(cost),
          subtitle: hsSubtitle(card),
          stats: hsStatsLabel(card),
          engine: 'minion',
        },
        actions,
      );
    },
    [inspector, moves, playFromHand, go],
  );

  // Drop target: the person's battlefield. A drop's place is the number of minions left of it.
  const rowRef = useRef<HTMLDivElement>(null);
  const dropX = useRef<number | null>(null);
  const slotAt = (x: number | null): number | null => {
    if (x === null || !rowRef.current) return null;
    const mine = Array.from(rowRef.current.querySelectorAll('[data-hs-mine]'));
    return mine.filter((el) => {
      const box = el.getBoundingClientRect();
      return box.left + box.width / 2 < x;
    }).length;
  };
  const battlefieldZone = useCardZone({
    zoneId: HS_BATTLEFIELD_ME,
    engineId: HS_ENGINE_ID,
    onPlay: (cardId) => playOnBoard(cardId, slotAt(dropX.current)),
  });
  const isBattlefieldDropTarget = battlefieldZone.isValid;
  const battlefieldDropProps = {
    onClick: () => {
      dropX.current = null;
      battlefieldZone.onClick();
    },
    onDragOver: battlefieldZone.onDragOver,
    onDragLeave: battlefieldZone.onDragLeave,
    onDrop: (e: React.DragEvent) => {
      dropX.current = e.clientX;
      battlefieldZone.onDrop(e);
      dropX.current = null;
    },
  };

  if (!myPlayer || !opponentPlayer) return null;

  const myHero = myPlayer.hero_id ?? null;
  const oppHero = opponentPlayer.hero_id ?? null;
  const powerId = myPlayer.hero_power_id ?? null;
  const endTurnOffer = moves.endTurnOffer();
  const pickedCard = pick.step === 'option' ? gameState.hand.find((c) => c.id === pick.source) : undefined;

  return (
    <div
      className="h-full flex flex-col bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 select-none"
      // A click that changed nothing about the move being chosen cancels it.
      onClickCapture={() => { clickStart.current = pickRef.current; }}
      onClick={() => {
        if (pickRef.current.step !== 'idle' && pickRef.current === clickStart.current) cancel();
      }}
    >
      {/* Card preview panel (hover / right-click to pin) */}
      <HSCardDetailPanel variant={gameState.variant} />

      {/* Overlays (fixed-position, do not affect layout) */}
      <LegendaryEntranceOverlay battlefieldCards={gameState.battlefield} />
      <BattlefieldEventLayer />

      {/* Opponent section */}
      <div className="px-4 py-2">
        <HSHeroPortrait
          {...heroSide(opponentId)}
          player={opponentPlayer}
          isOpponent={true}
          isValidTarget={oppHero !== null && lit.has(oppHero)}
          onHeroClick={() => oppHero && clickCharacter(oppHero)}
          heroDropZoneId={oppHero ?? undefined}
          onHeroDrop={(sourceId) => oppHero && dropOn(oppHero, sourceId)}
        />
      </div>

      {/* Opponent hand (face-down) */}
      <div className="flex justify-center gap-1 px-4 py-1">
        {Array.from({ length: opponentPlayer.hand_size }).map((_, i) => (
          <div key={i} className="w-8 h-11 rounded bg-gradient-to-b from-blue-800 to-blue-900 border border-blue-600" />
        ))}
      </div>

      {/* Opponent battlefield */}
      <div role="region" aria-label="Opponent's minions" className="flex-1 flex items-center justify-center gap-2 px-4 py-2 min-h-[120px]">
        {opponentMinions.length === 0 ? (
          <div className="text-gray-600 text-sm">No minions</div>
        ) : (
          opponentMinions.map(card => (
            <HSMinionSpot
              key={card.id}
              card={card}
              mine={false}
              lit={lit.has(card.id)}
              selected={false}
              attackTargets={[]}
              reason={null}
              note={null}
              variant={gameState.variant}
              onDropOn={dropOn}
              onClick={() => clickCharacter(card.id)}
            />
          ))
        )}
      </div>

      {/* Center divider */}
      <div className="flex items-center justify-center gap-4 px-4 py-2 border-y border-gray-700 bg-gray-800/50">
        {/* Turn indicator */}
        <div className={`text-sm font-bold ${isMyTurn ? 'text-green-400' : 'text-gray-500'}`}>
          {isMyTurn ? 'Your Turn' : "Opponent's Turn"}
        </div>

        {/* Mana display */}
        <div className="flex items-center gap-1">
          {Array.from({ length: myPlayer.mana_crystals || 0 }).map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border ${
                i < (myPlayer.mana_crystals_available || 0)
                  ? 'bg-blue-500 border-blue-300'
                  : 'bg-gray-700 border-gray-600'
              }`}
            />
          ))}
          <span className="text-blue-300 text-sm font-bold ml-1">
            {myPlayer.mana_crystals_available}/{myPlayer.mana_crystals}
          </span>
        </div>

        {isFrierenrift && (
          <div className="flex items-center gap-2">
            <div className="text-[11px] font-semibold text-cyan-300">
              Azure {variantResources.azure || 0}
            </div>
            <div className="text-[11px] font-semibold text-orange-300">
              Ember {variantResources.ember || 0}
            </div>
            <div className="text-[11px] font-semibold text-emerald-300">
              Verdant {variantResources.verdant || 0}
            </div>
            <div className="text-[11px] font-semibold text-yellow-300">
              Attune {variantResources.attunes_left || 0}
            </div>
          </div>
        )}

        {/* Turn number */}
        <div className="text-gray-500 text-xs">
          Turn {gameState.turn_number}
        </div>

        {/* End Turn button */}
        <div className="flex flex-col items-center">
          <button
            onClick={() => endTurnOffer && go(END_TURN, [endTurnOffer])}
            disabled={!endTurnOffer}
            className={`
              px-4 py-1.5 rounded-lg font-bold text-sm transition-all
              ${endTurnOffer
                ? 'bg-yellow-600 text-white hover:bg-yellow-500 shadow-lg'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            End Turn
          </button>
          {noteAt(END_TURN)}
        </div>
      </div>

      {/* Player battlefield */}
      <div
        ref={rowRef}
        role="region"
        aria-label="Your minions"
        className={`relative flex-1 flex items-center justify-center gap-2 px-4 py-2 min-h-[120px] transition-all duration-200 rounded-lg`}
        {...battlefieldDropProps}
      >
        <ZoneHighlight
          isValid={battlefieldZone.isValid}
          isHovered={battlefieldZone.isHovered}
          hasActiveCard={battlefieldZone.hasActiveCard}
          activeAccent={battlefieldZone.activeAccent}
        />
        {myMinions.length === 0 ? (
          <>
            <HSSlotGap slot={0} onPlace={playOnBoard} />
            <div className="text-gray-600 text-sm">{isBattlefieldDropTarget ? 'Drop to play' : 'No minions'}</div>
          </>
        ) : (
          <>
            <HSSlotGap slot={0} onPlace={playOnBoard} />
            {myMinions.map((card, i) => (
              <div key={card.id} className="flex items-center gap-2">
                <HSMinionSpot
                  card={card}
                  mine={true}
                  lit={lit.has(card.id)}
                  selected={selected === card.id}
                  attackTargets={moves.attackTargets(card.id)}
                  reason={moves.refusal(card.id)}
                  note={noteAt(card.id)}
                  variant={gameState.variant}
                  onDropOn={dropOn}
                  onClick={() => clickCharacter(card.id)}
                />
                <HSSlotGap slot={i + 1} onPlace={playOnBoard} />
              </div>
            ))}
          </>
        )}
      </div>

      {/* Player hand */}
      <div className="flex justify-center gap-2 px-4 py-2 overflow-x-auto">
        {gameState.hand.map(card => {
          const zones = zonesFor(card.id);
          const attune = moves.attuneOffer(card.id);
          return (
            <DisabledReason key={card.id} reason={zones.length > 0 ? null : moves.refusal(card.id)} className="flex-col items-center">
              <HSHandCard
                card={card}
                validZones={zones}
                cost={moves.cost(card.id)}
                variant={gameState.variant}
                onAttune={attune ? () => go(card.id, [attune]) : undefined}
                onClick={() => handleHandCardInspect(card)}
              />
              {noteAt(card.id)}
            </DisabledReason>
          );
        })}
        {gameState.hand.length === 0 && (
          <div className="text-gray-600 text-sm py-4">No cards in hand</div>
        )}
      </div>

      {/* Player hero section */}
      <div className="px-4 py-2 border-t border-gray-700">
        <HSHeroPortrait
          {...heroSide(playerId)}
          player={myPlayer}
          isOpponent={false}
          heroPowerOffered={moves.heroPowerOffers().length > 0}
          heroPowerReason={moves.refusal(powerId)}
          isValidTarget={myHero !== null && lit.has(myHero)}
          attackTargets={myHero ? moves.attackTargets(myHero) : []}
          attackReason={moves.refusal(myHero)}
          isSelected={myHero !== null && selected === myHero}
          heroNote={noteAt(myHero)}
          powerNote={noteAt(HERO_POWER)}
          onHeroClick={() => myHero && clickCharacter(myHero)}
          heroDropZoneId={myHero ?? undefined}
          onHeroDrop={(sourceId) => myHero && dropOn(myHero, sourceId)}
          onHeroPowerClick={useHeroPower}
        />
      </div>

      {/* Choose One: the card's own words for each option, only while choosing */}
      {pick.step === 'option' && (
        <HSChooseOne card={pickedCard?.name ?? ''} options={optionsOf(pick.offers)} onChoose={chooseOption} />
      )}

      {/* Target mode */}
      {pick.step === 'target' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-red-900/90 text-red-200 px-4 py-2 rounded-lg text-sm font-bold shadow-lg z-50">
          Choose a target · <kbd className="bg-red-800 px-1 rounded text-xs font-mono">Esc</kbd> to cancel
        </div>
      )}
    </div>
  );
}
