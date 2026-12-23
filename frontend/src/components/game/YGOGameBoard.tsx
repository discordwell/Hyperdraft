/**
 * YGOGameBoard Component
 *
 * Yu-Gi-Oh! duel field with Dark + Gold theming, animations,
 * fan hand layout, card detail panel, turn banner, attack UX,
 * and drag-and-drop for summoning, setting, activating, and attacking.
 */

import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { YGOCard } from './YGOCard';
import { YGOActionBar } from './YGOActionBar';
import YGOCardDetailPanel from './YGOCardDetailPanel';
import YGOTurnBanner from './YGOTurnBanner';
import YGOBanishedModal from './YGOBanishedModal';
import { YGOPickBar } from './YGOPickBar';
import { useHandCard } from '../../hooks/useHandCard';
import { useCardZone } from '../../hooks/useCardZone';
import { useCardZoneStore, type CardIntent } from '../../stores/cardZoneStore';
import { useDropChoiceStore } from '../../stores/dropChoiceStore';
import ZoneHighlight from '../cards/ZoneHighlight';
import { cardSummon, handStagger, modalBackdrop, modalContent, gameOverOverlay } from '../../utils/ygoAnimations';
// DragItem type retired in PR A2 — handlers receive plain string card ids.

// YGO engine constants for the shared card-zone primitive. Monster zones
// and spell/trap zones each have 5 slots per side; field spell is a single
// shared slot. Attack flows (PR 4.2): own face-up ATK monsters become drag
// sources via useHandCard (semantically a "draggable card" primitive,
// regardless of origin zone); opponent monsters + the two direct-attack
// regions register as useCardZone drop targets.
const YGO_ENGINE_ID = 'yugioh';
const YGO_ACCENT = '#c4b5fd'; // duelist violet — distinguishes from MTG arcane
const YGO_MZONE = (i: number) => `ygo-mzone-${i}`;
const YGO_STZONE = (i: number) => `ygo-stzone-${i}`;
const YGO_FIELD_SPELL = 'ygo-field-spell';
const YGO_ATTACK_TARGET = (id: string) => `ygo-attack-target-${id}`;
const YGO_DIRECT_ATTACK = 'ygo-direct-attack';
const YGO_DIRECT_ATTACK_BAR = 'ygo-direct-attack-bar';

function ygoIntent(isMonster: boolean, isSpell: boolean, isTrap: boolean): CardIntent {
  if (isMonster) return 'summon';
  if (isSpell) return 'activate';
  if (isTrap) return 'set';
  return 'play';
}
import { useCardPreviewStore, useCardPreviewBindings } from '../../hooks/useCardPreview';
import { useCardInspector } from '../../hooks/useCardInspector';
import CardPreviewWrapper from './shared/CardPreviewWrapper';
import { LegendaryEntranceOverlay } from './shared/LegendaryEntranceOverlay';
import { BattlefieldEventLayer } from './shared/DamageFloater';
import { useBattlefieldEvents } from '../../hooks/useBattlefieldEvents';
import type { CardData, PlayerData, GameState } from '../../types';
import { DRAFT } from '../../routes';

/** One declaration of a card: what it takes, how many, and the ids it takes now. */
interface YgoTargetPick {
  what: string;
  count: number;
  ids: string[];
}

/** A card the server names in an activation's options, as the viewer may see it. */
interface YgoOptionCard {
  id: string;
  name: string;
}

/** What each of the viewer's cards asks them to pick (`mode_state.ygo_cards`, `modes/ygo.py`). */
type YgoCards = Record<string, { tributes?: number; targets?: YgoTargetPick[]; options?: YgoOptionCard[][]; effect?: boolean }>;

const PHASE_LABELS: Record<string, string> = {
  DRAW: 'Draw',
  STANDBY: 'Standby',
  MAIN1: 'Main 1',
  BATTLE_START: 'Battle',
  BATTLE_STEP: 'Battle',
  DAMAGE_STEP: 'Damage',
  DAMAGE_CALC: 'Damage',
  BATTLE_END: 'Battle End',
  MAIN2: 'Main 2',
  END: 'End',
};

const PHASE_DISPLAY = ['DRAW', 'STANDBY', 'MAIN1', 'BATTLE_STEP', 'MAIN2', 'END'];

function isInBattlePhase(phase: string): boolean {
  return ['BATTLE_START', 'BATTLE_STEP', 'DAMAGE_STEP', 'DAMAGE_CALC', 'BATTLE_END'].includes(phase);
}

// ======================================================================
// Pick mode: a move waiting on the person's picks
// ======================================================================

/** One group of picks: how many, among which ids, and the line that asks for them. */
interface PickStep {
  count: number;
  ids: string[];
  prompt: string;
}

/**
 * The one move the board is waiting to send. `cards`: its steps in order (a
 * Tribute Summon's tributes, or each target declaration), the picks made so
 * far, lit cards clicked one by one. `options`: an activation's choices, one
 * button each; a click sends that choice.
 */
type PickMode =
  | { kind: 'cards'; steps: PickStep[]; picked: string[]; send: (picks: string[]) => void }
  | { kind: 'options'; prompt: string; options: YgoOptionCard[][]; send: (picks: string[]) => void };

/** Words as the plan counts them: tokens that hold a letter. */
function wordCount(line: string): number {
  return line.split(/\s+/).filter((token) => /[a-zA-Z]/.test(token)).length;
}

const MAX_PROMPT_WORDS = 8;

function tributeStep(count: number, ids: string[]): PickStep {
  return { count, ids, prompt: `Pick ${count} monster${count > 1 ? 's' : ''} to tribute.` };
}

function targetStep(target: YgoTargetPick): PickStep {
  const ask = target.count === 1 ? 'Pick a target' : `Pick ${target.count} targets`;
  const full = `${ask}: ${target.what}`;
  return { count: target.count, ids: target.ids, prompt: wordCount(full) <= MAX_PROMPT_WORDS ? full : `${ask}.` };
}

function optionsPrompt(cardName: string): string {
  const full = `Pick one for ${cardName}.`;
  return wordCount(full) <= MAX_PROMPT_WORDS ? full : 'Pick one.';
}

/** The step the next pick belongs to, or null once every pick is made. */
function currentStep(mode: Extract<PickMode, { kind: 'cards' }>): PickStep | null {
  let before = 0;
  for (const step of mode.steps) {
    if (mode.picked.length < before + step.count) return step;
    before += step.count;
  }
  return null;
}

// ======================================================================
// Wrapper: Draggable hand card
// ======================================================================

interface YGODraggableHandCardProps {
  card: CardData;
  index: number;
  total: number;
  isMyTurn: boolean;
  selectedHandCard: string | null;
  myMonsterZones: (CardData | null)[];
  mySpellTrapZones: (CardData | null)[];
  onClick: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

function YGODraggableHandCard({
  card,
  index,
  total,
  isMyTurn,
  selectedHandCard,
  myMonsterZones,
  mySpellTrapZones,
  onClick,
  onHoverStart,
  onHoverEnd,
}: YGODraggableHandCardProps) {
  const isMonster = card.types?.includes('YGO_MONSTER') ?? false;
  const isSpell = card.types?.includes('YGO_SPELL') ?? false;
  const isTrap = card.types?.includes('YGO_TRAP') ?? false;
  const isFieldSpell = isSpell && card.ygo_spell_type === 'Field';

  const intent: CardIntent = ygoIntent(isMonster, isSpell, isTrap);

  // Valid zones depend on card type. Monsters land in empty m-zones,
  // spells/traps land in empty st-zones, field spells go to the field
  // spell slot (or any free st-zone). Engine validates server-side.
  const validZones = useMemo(() => {
    const zones: string[] = [];
    if (isMonster) {
      myMonsterZones.forEach((slot, i) => {
        if (!slot) zones.push(YGO_MZONE(i));
      });
    } else if (isFieldSpell) {
      zones.push(YGO_FIELD_SPELL);
      mySpellTrapZones.forEach((slot, i) => {
        if (!slot) zones.push(YGO_STZONE(i));
      });
    } else if (isSpell || isTrap) {
      mySpellTrapZones.forEach((slot, i) => {
        if (!slot) zones.push(YGO_STZONE(i));
      });
    }
    return zones;
  }, [isMonster, isSpell, isTrap, isFieldSpell, myMonsterZones, mySpellTrapZones]);

  const handCard = useHandCard({
    cardId: card.id,
    cardName: card.name,
    engineId: YGO_ENGINE_ID,
    accent: YGO_ACCENT,
    validZones: !isMyTurn ? [] : validZones,
    intent,
    disabled: !isMyTurn,
  });
  const isBeingDragged = handCard.isDragging;
  const dragProps = {
    draggable: handCard.draggable,
    onDragStart: handCard.onDragStart,
    onDragEnd: handCard.onDragEnd,
  };

  // Preview bindings: right-click / long-press to pin the hand card preview.
  const previewProps = useCardPreviewBindings(card, { disabled: isBeingDragged });

  // Fan layout
  const fan = useMemo(() => {
    if (total <= 1) return { rotate: 0, y: 0 };
    const center = (total - 1) / 2;
    const offset = index - center;
    const maxRotate = Math.min(total * 2, 15);
    const rotate = (offset / center) * maxRotate;
    const y = Math.abs(offset) * Math.min(total, 6);
    return { rotate, y };
  }, [index, total]);

  return (
    <motion.div
      key={card.id}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, rotate: fan.rotate, y: fan.y }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      style={{
        marginLeft: index === 0 ? 0 : -8,
        zIndex: selectedHandCard === card.id ? 30 : index,
      }}
      whileHover={{ y: -20, scale: 1.1, zIndex: 20, rotate: 0 }}
    >
      <span
        {...previewProps}
        className="inline-block"
        style={
          handCard.isPrimed
            ? { transform: 'translateY(-8px)', filter: `drop-shadow(0 0 10px ${YGO_ACCENT})`, transition: 'transform 120ms ease, filter 120ms ease' }
            : undefined
        }
      >
        <YGOCard
          card={card}
          size="sm"
          onClick={() => { handCard.onClick(); onClick(); }}
          selected={selectedHandCard === card.id}
          animate={false}
          onHoverStart={onHoverStart}
          onHoverEnd={onHoverEnd}
          dragProps={dragProps}
          isBeingDragged={isBeingDragged}
        />
      </span>
    </motion.div>
  );
}

// ======================================================================
// Wrapper: Monster zone slot (drop target + optional drag source for attacks)
// ======================================================================

interface YGOMonsterZoneSlotProps {
  index: number;
  card: CardData | null;
  isMine: boolean;
  isMyTurn: boolean;
  inBattlePhase: boolean;
  attackMode: string | null;
  /** A pick mode is on and this slot's card is one of its picks. */
  lit: boolean;
  selectedFieldCard: string | null;
  oppMonsterZones: (CardData | null)[];
  onFieldCardClick: (card: CardData, isMine: boolean) => void;
  onHoverStart: (card: CardData) => void;
  onHoverEnd: () => void;
  onMonsterDrop: (sourceCardId: string, slotIndex: number) => void;
  onAttackDrop: (attackerId: string, targetId: string) => void;
}

function YGOMonsterZoneSlot({
  index,
  card,
  isMine,
  isMyTurn,
  inBattlePhase,
  attackMode,
  lit,
  selectedFieldCard,
  oppMonsterZones,
  onFieldCardClick,
  onHoverStart,
  onHoverEnd,
  onMonsterDrop,
  onAttackDrop,
}: YGOMonsterZoneSlotProps) {
  // Drop target: my empty monster zone accepts monster hand cards.
  // Migrated to shared card-zone primitive. PR A2 dropped the DragItem
  // synthesis — onMonsterDrop now receives the source card id directly.
  const ownZone = useCardZone({
    zoneId: YGO_MZONE(index),
    engineId: YGO_ENGINE_ID,
    onPlay: (cardId) => {
      if (!isMine || !isMyTurn) return;
      onMonsterDrop(cardId, index);
    },
  });
  // onDragEnter aliased to onDragOver: legacy DropPropsType requires it,
  // but the shared primitive uses onDragOver for both enter + over.
  const dropProps = !isMine || !isMyTurn
    ? undefined
    : {
        onClick: ownZone.onClick,
        onDragOver: ownZone.onDragOver,
        onDragEnter: ownZone.onDragOver,
        onDragLeave: ownZone.onDragLeave,
        onDrop: ownZone.onDrop,
      };
  const isValidTarget = ownZone.isValid;
  const isHovered = ownZone.isHovered;

  // Attack drop target — opponent monster slot with a card present becomes
  // a drop zone for the active player's attack-drag. Migrated to shared
  // useCardZone. zoneId = `ygo-attack-target-<opponent-card-id>` so it
  // never collides with the own-side `ygo-mzone-<i>` namespace. Drag
  // handlers only: a click on the card is the card's own (attack mode).
  const attackZone = useCardZone({
    zoneId: card ? YGO_ATTACK_TARGET(card.id) : `ygo-attack-target-empty-${index}`,
    engineId: YGO_ENGINE_ID,
    onPlay: (attackerId) => {
      if (isMine || !card) return;
      onAttackDrop(attackerId, card.id);
    },
  });
  const attackDropProps = isMine || !card
    ? undefined
    : {
        onDragOver: attackZone.onDragOver,
        onDragEnter: attackZone.onDragOver,
        onDragLeave: attackZone.onDragLeave,
        onDrop: attackZone.onDrop,
      };
  const isAttackTarget = attackZone.isValid;
  const isAttackHovered = attackZone.isHovered;

  // Drag SOURCE: own face-up ATK monsters during battle phase. Field
  // card as source (vs. hand card) — useHandCard is the engine-agnostic
  // draggable-card primitive; the "Hand" in the name is historical.
  const canAttackDrag = !!(isMine && isMyTurn && inBattlePhase && card && !card.face_down &&
    card.ygo_position !== 'face_up_def' && card.ygo_position !== 'face_down_def');

  const attackValidZones = useMemo(() => {
    if (!canAttackDrag) return [];
    const zones: string[] = [];
    oppMonsterZones.forEach((c) => {
      if (c) zones.push(YGO_ATTACK_TARGET(c.id));
    });
    zones.push(YGO_DIRECT_ATTACK);
    zones.push(YGO_DIRECT_ATTACK_BAR);
    return zones;
  }, [canAttackDrag, oppMonsterZones]);

  const attackHandCard = useHandCard({
    cardId: card?.id ?? `__no_attack_${index}`,
    cardName: card?.name ?? '',
    engineId: YGO_ENGINE_ID,
    accent: YGO_ACCENT,
    validZones: attackValidZones,
    intent: 'attack',
    disabled: !canAttackDrag,
  });
  const isAttackDragged = attackHandCard.isDragging;
  const attackDragProps = {
    draggable: attackHandCard.draggable,
    onDragStart: attackHandCard.onDragStart,
    onDragEnd: attackHandCard.onDragEnd,
  };

  // An opponent's monster is an attack drop target. An occupied slot of
  // mine is no drop target: a click on its card selects that card, and
  // never plays the hand card still primed (play note break 8).
  const activeDropProps = !isMine && card ? attackDropProps : undefined;
  const activeIsTarget = !isMine && card ? isAttackTarget : isMine && !card && isValidTarget;
  const activeIsHovered = !isMine && card ? isAttackHovered : isMine && !card && isHovered;

  return (
    <div
      className={`
        relative
        w-[76px] h-[96px] border border-dashed rounded-lg flex items-center justify-center
        border-ygo-gold-dim/30
        ${!card ? 'bg-ygo-dark/40' : ''}
        ${attackMode && !isMine && card ? 'border-red-500/50 bg-red-950/20' : ''}
        ${activeIsHovered && !card ? 'border-ygo-gold bg-ygo-gold/10' : ''}
        ${activeIsTarget && !card ? 'border-ygo-gold/50 bg-ygo-gold/5' : ''}
        transition-colors duration-200
      `}
      style={{ boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.3)' }}
      data-pick={lit ? 'lit' : undefined}
      {...(!card && isMine && dropProps ? dropProps : {})}
    >
      {!card && isMine && (
        <ZoneHighlight
          isValid={ownZone.isValid}
          isHovered={ownZone.isHovered}
          hasActiveCard={ownZone.hasActiveCard}
          activeAccent={ownZone.activeAccent}
        />
      )}
      <AnimatePresence mode="popLayout">
        {card && (
          <motion.div
            key={card.id}
            variants={cardSummon}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <CardPreviewWrapper
              card={card}
              disabled={isAttackDragged || !!card.face_down}
            >
              <YGOCard
                card={card}
                size="sm"
                onClick={() => onFieldCardClick(card, isMine)}
                selected={isMine && selectedFieldCard === card.id}
                isTarget={lit || (attackMode !== null && !isMine)}
                isDefensePosition={card.ygo_position === 'face_up_def' || card.ygo_position === 'face_down_def'}
                onHoverStart={() => !card.face_down && onHoverStart(card)}
                onHoverEnd={onHoverEnd}
                dragProps={canAttackDrag ? attackDragProps : undefined}
                isBeingDragged={isAttackDragged}
                dropProps={activeDropProps}
                isDropTarget={activeIsTarget}
                isDropHovered={activeIsHovered}
              />
            </CardPreviewWrapper>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ======================================================================
// Wrapper: Spell/Trap zone slot (drop target)
// ======================================================================

interface YGOSpellTrapZoneSlotProps {
  index: number;
  card: CardData | null;
  isMine: boolean;
  isMyTurn: boolean;
  attackMode: string | null;
  /** A pick mode is on and this slot's card is one of its picks. */
  lit: boolean;
  selectedFieldCard: string | null;
  onFieldCardClick: (card: CardData, isMine: boolean) => void;
  onHoverStart: (card: CardData) => void;
  onHoverEnd: () => void;
  onSpellTrapDrop: (sourceCardId: string, slotIndex: number) => void;
}

function YGOSpellTrapZoneSlot({
  index,
  card,
  isMine,
  isMyTurn,
  attackMode,
  lit,
  selectedFieldCard,
  onFieldCardClick,
  onHoverStart,
  onHoverEnd,
  onSpellTrapDrop,
}: YGOSpellTrapZoneSlotProps) {
  const zone = useCardZone({
    zoneId: YGO_STZONE(index),
    engineId: YGO_ENGINE_ID,
    onPlay: (cardId) => {
      if (!isMine || !isMyTurn) return;
      onSpellTrapDrop(cardId, index);
    },
  });
  const dropProps = !isMine || !isMyTurn
    ? undefined
    : {
        onClick: zone.onClick,
        onDragOver: zone.onDragOver,
        onDragLeave: zone.onDragLeave,
        onDrop: zone.onDrop,
      };
  const isValidTarget = zone.isValid;
  const isHovered = zone.isHovered;

  return (
    <div
      className={`
        relative
        w-[76px] h-[96px] border border-dashed rounded-lg flex items-center justify-center
        border-teal-800/30
        ${!card ? 'bg-ygo-dark/40' : ''}
        ${attackMode && !isMine && card ? 'border-red-500/50 bg-red-950/20' : ''}
        ${isHovered && !card ? 'border-ygo-gold bg-ygo-gold/10' : ''}
        ${isValidTarget && !card ? 'border-ygo-gold/50 bg-ygo-gold/5' : ''}
        transition-colors duration-200
      `}
      style={{ boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.3)' }}
      data-pick={lit ? 'lit' : undefined}
      {...(!card && isMine && dropProps ? dropProps : {})}
    >
      {!card && isMine && (
        <ZoneHighlight
          isValid={zone.isValid}
          isHovered={zone.isHovered}
          hasActiveCard={zone.hasActiveCard}
          activeAccent={zone.activeAccent}
        />
      )}
      <AnimatePresence mode="popLayout">
        {card && (
          <motion.div
            key={card.id}
            variants={cardSummon}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <CardPreviewWrapper card={card} disabled={!!card.face_down}>
              <YGOCard
                card={card}
                size="sm"
                onClick={() => onFieldCardClick(card, isMine)}
                selected={isMine && selectedFieldCard === card.id}
                isTarget={lit || (attackMode !== null && !isMine)}
                isDefensePosition={card.ygo_position === 'face_up_def' || card.ygo_position === 'face_down_def'}
                onHoverStart={() => !card.face_down && onHoverStart(card)}
                onHoverEnd={onHoverEnd}
              />
            </CardPreviewWrapper>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ======================================================================
// Wrapper: Field Spell zone (drop target)
// ======================================================================

interface YGOFieldSpellZoneProps {
  card: CardData | null;
  isMine: boolean;
  isMyTurn: boolean;
  /** A pick mode is on and this zone's card is one of its picks. */
  lit: boolean;
  onFieldSpellDrop: (cardId: string) => void;
  onCardClick: (card: CardData) => void;
  onHoverStart: (card: CardData) => void;
  onHoverEnd: () => void;
}

function YGOFieldSpellZone({
  card,
  isMine,
  isMyTurn,
  lit,
  onFieldSpellDrop,
  onCardClick,
  onHoverStart,
  onHoverEnd,
}: YGOFieldSpellZoneProps) {
  const zone = useCardZone({
    zoneId: isMine ? YGO_FIELD_SPELL : `${YGO_FIELD_SPELL}-opp`,
    engineId: YGO_ENGINE_ID,
    onPlay: (cardId) => {
      if (!isMine || !isMyTurn) return;
      onFieldSpellDrop(cardId);
    },
  });
  const dropProps = !isMine || !isMyTurn
    ? undefined
    : {
        onClick: zone.onClick,
        onDragOver: zone.onDragOver,
        onDragLeave: zone.onDragLeave,
        onDrop: zone.onDrop,
      };
  const isValidTarget = zone.isValid;
  const isHovered = zone.isHovered;

  if (card) {
    return (
      <div data-pick={lit ? 'lit' : undefined}>
        <YGOCard card={card} size="sm" onClick={() => onCardClick(card)} animate={false}
          isTarget={lit}
          onHoverStart={() => !card.face_down && onHoverStart(card)}
          onHoverEnd={onHoverEnd}
        />
      </div>
    );
  }

  return (
    <div
      className={`
        relative
        w-16 h-[88px] border border-dashed rounded-lg opacity-30
        ${isHovered ? 'border-ygo-gold opacity-100 bg-ygo-gold/10' : ''}
        ${isValidTarget ? 'border-green-800/60 opacity-60 bg-green-900/10' : 'border-green-800/20'}
        transition-all duration-200
      `}
      {...(isMine && dropProps ? dropProps : {})}
    >
      {isMine && (
        <ZoneHighlight
          isValid={zone.isValid}
          isHovered={zone.isHovered}
          hasActiveCard={zone.hasActiveCard}
          activeAccent={zone.activeAccent}
        />
      )}
    </div>
  );
}

// ======================================================================
// Wrapper: Direct attack drop zone
// ======================================================================

interface YGODirectAttackZoneProps {
  attackMode: string | null;
  inBattlePhase: boolean;
  onDirectAttackClick: () => void;
  onDirectAttackDrop: (attackerId: string) => void;
}

function YGODirectAttackZone({
  attackMode,
  inBattlePhase,
  onDirectAttackClick,
  onDirectAttackDrop,
}: YGODirectAttackZoneProps) {
  const zone = useCardZone({
    zoneId: YGO_DIRECT_ATTACK,
    engineId: YGO_ENGINE_ID,
    onPlay: (attackerId) => {
      if (!inBattlePhase) return;
      onDirectAttackDrop(attackerId);
    },
  });
  const dropProps = {
    onDragOver: zone.onDragOver,
    onDragEnter: zone.onDragOver,
    onDragLeave: zone.onDragLeave,
    onDrop: zone.onDrop,
  };
  const isValidTarget = zone.isValid;
  const isHovered = zone.isHovered;

  return (
    <div {...dropProps}>
      {(attackMode || isValidTarget) && (
        <button
          onClick={onDirectAttackClick}
          className={`px-3 py-1 text-white text-xs font-bold rounded transition-colors ${
            isHovered
              ? 'bg-red-500 shadow-lg shadow-red-500/40'
              : isValidTarget
                ? 'bg-red-700 hover:bg-red-600 animate-pulse ring-1 ring-red-400/50'
                : 'bg-red-700 hover:bg-red-600 animate-pulse'
          }`}
        >
          Direct Attack
        </button>
      )}
    </div>
  );
}

// ======================================================================
// Wrapper: Opponent info bar with direct attack drop zone
// ======================================================================

interface YGOOpponentInfoBarProps {
  opponentPlayer: PlayerData | null;
  oppLPDelta: number | null;
  oppGraveyard: CardData[];
  oppBanished: CardData[];
  inBattlePhase: boolean;
  onDirectAttackDrop: (attackerId: string) => void;
  onShowGraveyard: () => void;
  onShowBanished: () => void;
}

function YGOOpponentInfoBar({
  opponentPlayer,
  oppLPDelta,
  oppGraveyard,
  oppBanished,
  inBattlePhase,
  onDirectAttackDrop,
  onShowGraveyard,
  onShowBanished,
}: YGOOpponentInfoBarProps) {
  const zone = useCardZone({
    zoneId: YGO_DIRECT_ATTACK_BAR,
    engineId: YGO_ENGINE_ID,
    onPlay: (attackerId) => {
      if (!inBattlePhase) return;
      onDirectAttackDrop(attackerId);
    },
  });
  const dropProps = {
    onDragOver: zone.onDragOver,
    onDragEnter: zone.onDragOver,
    onDragLeave: zone.onDragLeave,
    onDrop: zone.onDrop,
  };
  const isValidTarget = zone.isValid;
  const isHovered = zone.isHovered;

  return (
    <div
      className={`
        flex items-center justify-between px-4 py-2 bg-ygo-dark/80 backdrop-blur-sm border-b border-ygo-gold-dim/20
        ${isHovered ? 'bg-red-950/50 border-red-500/50' : ''}
        ${isValidTarget && !isHovered ? 'border-red-500/20' : ''}
        transition-colors duration-200
      `}
      {...dropProps}
    >
      <div className="flex items-center gap-3">
        <span className="text-sm text-ygo-gold-dim font-medium">{opponentPlayer?.name || 'Opponent'}</span>
        <LPDisplay lp={opponentPlayer?.lp ?? 8000} delta={oppLPDelta} isPlayer={false} />
      </div>
      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span>Hand: {opponentPlayer?.hand_size ?? 0}</span>
        <span>Deck: {opponentPlayer?.library_size ?? 0}</span>
        <button onClick={onShowGraveyard} className="text-gray-400 hover:text-ygo-gold transition-colors">
          GY: {oppGraveyard.length}
        </button>
        {(oppBanished?.length || 0) > 0 && (
          <button onClick={onShowBanished} className="text-gray-500 hover:text-gray-300 transition-colors">
            Ban: {oppBanished.length}
          </button>
        )}
      </div>
    </div>
  );
}

// ======================================================================
// LP display (static sub-component)
// ======================================================================

function LPDisplay({ lp, delta, isPlayer }: { lp: number; delta: number | null; isPlayer: boolean }) {
  return (
    <div className="relative">
      <span className={`text-lg font-bold ${isPlayer ? 'text-ygo-gold-bright' : 'text-ygo-gold'} ${delta !== null ? 'animate-ygo-lp-flash' : ''}`}>
        LP {lp}
      </span>
      <AnimatePresence>
        {delta !== null && (
          <motion.span
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -20 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className={`absolute -top-4 left-1/2 -translate-x-1/2 text-sm font-bold whitespace-nowrap ${
              delta < 0 ? 'text-red-400' : 'text-green-400'
            }`}
          >
            {delta > 0 ? '+' : ''}{delta}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

// ======================================================================
// Main component
// ======================================================================

interface YGOGameBoardProps {
  gameState: GameState;
  playerId: string;
  isMyTurn: boolean;
  myPlayer: PlayerData | null;
  opponentPlayer: PlayerData | null;
  myMonsterZones: (CardData | null)[];
  oppMonsterZones: (CardData | null)[];
  mySpellTrapZones: (CardData | null)[];
  oppSpellTrapZones: (CardData | null)[];
  myFieldSpell: CardData | null;
  oppFieldSpell: CardData | null;
  hand: CardData[];
  myGraveyard: CardData[];
  oppGraveyard: CardData[];
  myBanished?: CardData[];
  oppBanished?: CardData[];
  /** What each of the viewer's cards asks them to pick (`mode_state.ygo_cards`). */
  ygoCards?: YgoCards;
  ygoPhase: string;
  onNormalSummon: (cardId: string, tributes?: string[]) => void;
  onSetMonster: (cardId: string, tributes?: string[]) => void;
  onFlipSummon: (cardId: string) => void;
  onChangePosition: (cardId: string) => void;
  onActivateCard: (cardId: string, picks?: string[]) => void;
  onSetSpellTrap: (cardId: string) => void;
  onDeclareAttack: (attackerId: string, targetId: string) => void;
  onDirectAttack: (attackerId: string) => void;
  onEndPhase: () => void;
  onEndTurn: () => void;
}

const NO_PICKS: YgoCards = {};

export function YGOGameBoard({
  gameState,
  playerId,
  isMyTurn,
  myPlayer,
  opponentPlayer,
  myMonsterZones,
  oppMonsterZones,
  mySpellTrapZones,
  oppSpellTrapZones,
  myFieldSpell,
  oppFieldSpell,
  hand,
  myGraveyard,
  oppGraveyard,
  myBanished = [],
  oppBanished = [],
  ygoCards = NO_PICKS,
  ygoPhase,
  onNormalSummon,
  onSetMonster,
  onFlipSummon,
  onChangePosition,
  onActivateCard,
  onSetSpellTrap,
  onDeclareAttack,
  onDirectAttack,
  onEndPhase,
  onEndTurn,
}: YGOGameBoardProps) {
  const [selectedHandCard, setSelectedHandCard] = useState<string | null>(null);
  const [selectedFieldCard, setSelectedFieldCard] = useState<string | null>(null);
  const [attackMode, setAttackMode] = useState<string | null>(null);
  const [showGraveyard, setShowGraveyard] = useState<'mine' | 'opp' | null>(null);
  const [showBanished, setShowBanished] = useState<'mine' | 'opp' | null>(null);
  const [pickMode, setPickMode] = useState<PickMode | null>(null);
  // Card preview (hover + pin) routes through a shared store so the detail
  // panel and other modes stay consistent. `setHoveredCard` wraps the store
  // action so existing zero-arg callers (framer-motion's `onHoverStart` /
  // `onHoverEnd` signatures) still type-check — bare calls clear the hover.
  const previewSetHover = useCardPreviewStore((s) => s.setHover);
  const clearCardPreview = useCardPreviewStore((s) => s.clearAll);
  const setHoveredCard = useCallback(
    (card?: CardData | null) => previewSetHover(card ?? null),
    [previewSetHover],
  );
  useEffect(() => {
    return () => clearCardPreview();
  }, [clearCardPreview]);
  const [showTurnBanner, setShowTurnBanner] = useState(false);
  const [graveyardFilter, setGraveyardFilter] = useState<'all' | 'monster' | 'spell' | 'trap'>('all');

  // Drop choice popup — migrated to shared dropChoiceStore (PR 1). The
  // <DropChoicePopup /> is mounted once at App root and listens for
  // open() calls from any engine. YGO uses it for Normal Summon vs Set
  // (monster zones) and Activate vs Set (spell zones). The bespoke
  // YGODropChoicePopup component was deleted in PR 4.1.
  const openDropChoice = useDropChoiceStore((s) => s.open);

  // LP tracking for flash effects
  const prevMyLP = useRef(myPlayer?.lp ?? 8000);
  const prevOppLP = useRef(opponentPlayer?.lp ?? 8000);
  const [myLPDelta, setMyLPDelta] = useState<number | null>(null);
  const [oppLPDelta, setOppLPDelta] = useState<number | null>(null);

  const inBattlePhase = isInBattlePhase(ygoPhase);

  // Wire death floaters (YGO has no per-card HP in state, so only death events fire)
  useBattlefieldEvents(gameState, 'ygo');

  // Shared "click to inspect, then act" modal — additive to drag+drop / hover.
  const inspector = useCardInspector();

  // Clear selection, attack mode, pick mode and the primed hand card.
  // Hoisted above the click handlers so the inspector's action callbacks can
  // call it without a TDZ error.
  const unprime = useCardZoneStore((s) => s.unprime);
  const clearSelections = useCallback(() => {
    setSelectedHandCard(null);
    setSelectedFieldCard(null);
    setAttackMode(null);
    setPickMode(null);
    unprime();
  }, [unprime]);

  // Attack only in the Battle Phase: leaving it ends attack mode.
  useEffect(() => {
    if (!inBattlePhase) setAttackMode(null);
  }, [inBattlePhase]);

  // Escape leaves a pick mode; nothing is sent.
  useEffect(() => {
    if (!pickMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickMode(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pickMode]);

  // Every card the board shows, by id: a lit pick off the field is named from here.
  const cardsById = useMemo(() => {
    const byId = new Map<string, CardData>();
    for (const list of [hand, myGraveyard, oppGraveyard, myBanished, oppBanished,
      myMonsterZones, oppMonsterZones, mySpellTrapZones, oppSpellTrapZones, [myFieldSpell, oppFieldSpell]]) {
      for (const card of list) if (card) byId.set(card.id, card);
    }
    return byId;
  }, [hand, myGraveyard, oppGraveyard, myBanished, oppBanished, myMonsterZones, oppMonsterZones,
    mySpellTrapZones, oppSpellTrapZones, myFieldSpell, oppFieldSpell]);

  // A move that asks for cards: its pick mode, or the move itself when the
  // server lists fewer cards than it needs (the engine then says why).
  const startCardPicks = useCallback((steps: PickStep[], send: (picks: string[]) => void) => {
    clearSelections();
    if (steps.some((step) => step.ids.length < step.count)) {
      send([]);
      return;
    }
    setPickMode({ kind: 'cards', steps, picked: [], send });
  }, [clearSelections]);

  // Normal Summon or Set a hand monster: a Level 5 or higher one asks for its
  // tributes among my monsters, Lava Golem for the opponent's by its targets.
  const beginSummon = useCallback((cardId: string, set: boolean) => {
    const picks = ygoCards[cardId];
    const send = (tributes: string[]) => (set ? onSetMonster : onNormalSummon)(cardId, tributes);
    const tributes = picks?.tributes ?? 0;
    if (picks?.targets?.length) {
      startCardPicks(picks.targets.map(targetStep), send);
    } else if (tributes > 0) {
      const mine = myMonsterZones.filter((c): c is CardData => c !== null).map((c) => c.id);
      startCardPicks([tributeStep(tributes, mine)], send);
    } else {
      clearSelections();
      send([]);
    }
  }, [ygoCards, onSetMonster, onNormalSummon, startCardPicks, myMonsterZones, clearSelections]);

  // Activate a Spell, a Trap or a monster's effect: its options, else its
  // targets, else at once.
  const beginActivate = useCallback((card: CardData) => {
    const picks = ygoCards[card.id];
    const send = (chosen: string[]) => onActivateCard(card.id, chosen);
    if (picks?.options?.length) {
      clearSelections();
      setPickMode({ kind: 'options', prompt: optionsPrompt(card.name), options: picks.options, send });
    } else if (picks?.targets?.length) {
      startCardPicks(picks.targets.map(targetStep), send);
    } else {
      clearSelections();
      send([]);
    }
  }, [ygoCards, onActivateCard, clearSelections, startCardPicks]);

  const pickStep = pickMode?.kind === 'cards' ? currentStep(pickMode) : null;
  const litIds = useMemo(() => {
    if (pickMode?.kind !== 'cards' || !pickStep) return new Set<string>();
    return new Set(pickStep.ids.filter((id) => !pickMode.picked.includes(id)));
  }, [pickMode, pickStep]);

  // A click on a lit card adds it; the last pick sends the move.
  const pickCard = useCallback((id: string) => {
    if (pickMode?.kind !== 'cards' || !litIds.has(id)) return;
    const picked = [...pickMode.picked, id];
    const total = pickMode.steps.reduce((sum, step) => sum + step.count, 0);
    if (picked.length >= total) {
      setPickMode(null);
      pickMode.send(picked);
    } else {
      setPickMode({ ...pickMode, picked });
    }
  }, [pickMode, litIds]);

  // Turn banner trigger
  const prevTurn = useRef(gameState.turn_number);
  useEffect(() => {
    if (gameState.turn_number !== prevTurn.current) {
      prevTurn.current = gameState.turn_number;
      setShowTurnBanner(true);
    }
  }, [gameState.turn_number]);

  // LP change detection
  useEffect(() => {
    const myLP = myPlayer?.lp ?? 8000;
    const oppLP = opponentPlayer?.lp ?? 8000;
    const timers: ReturnType<typeof setTimeout>[] = [];

    if (myLP !== prevMyLP.current) {
      const delta = myLP - prevMyLP.current;
      setMyLPDelta(delta);
      prevMyLP.current = myLP;
      timers.push(setTimeout(() => setMyLPDelta(null), 1500));
    }
    if (oppLP !== prevOppLP.current) {
      const delta = oppLP - prevOppLP.current;
      setOppLPDelta(delta);
      prevOppLP.current = oppLP;
      timers.push(setTimeout(() => setOppLPDelta(null), 1500));
    }

    return () => timers.forEach(clearTimeout);
  }, [myPlayer?.lp, opponentPlayer?.lp]);

  const handleHandCardClick = useCallback((card: CardData) => {
    // Mirror the prior selection behavior so the action-bar buttons /
    // drag affordances stay in sync, then open the shared inspector with
    // a context-appropriate action list. The inspector is additive: when
    // it's dismissed, the action-bar buttons remain available for users
    // who prefer that flow.
    if (!isMyTurn) return;
    const wasSelected = selectedHandCard === card.id;
    setSelectedHandCard(wasSelected ? null : card.id);
    setSelectedFieldCard(null);
    setAttackMode(null);
    setPickMode(null);

    const isMonsterCard = card.types?.includes('YGO_MONSTER') ?? false;
    const isSpellCard = card.types?.includes('YGO_SPELL') ?? false;
    const isTrapCard = card.types?.includes('YGO_TRAP') ?? false;

    // Build inspector card descriptor.
    let cost: string | undefined;
    let stats: string | undefined;
    let subtitle: string | undefined;
    let engineKind: 'monster' | 'spell_trap' = isMonsterCard ? 'monster' : 'spell_trap';
    if (isMonsterCard) {
      if (typeof card.level === 'number') cost = `Lv ${card.level}`;
      else if (typeof card.rank === 'number') cost = `Rank ${card.rank}`;
      else if (typeof card.link_rating === 'number') cost = `Link ${card.link_rating}`;
      const atk = card.atk ?? card.power;
      const def = card.def_val ?? card.toughness;
      const atkStr = atk != null ? `ATK ${atk}` : '';
      const defStr = def != null ? `DEF ${def}` : '';
      stats = [atkStr, defStr].filter(Boolean).join(' / ') || undefined;
      const typeBits = [card.attribute, card.ygo_monster_type].filter(Boolean).join(' · ');
      subtitle = typeBits || 'Monster';
    } else if (isSpellCard) {
      engineKind = 'spell_trap';
      subtitle = card.ygo_spell_type ? `${card.ygo_spell_type} Spell` : 'Spell';
    } else if (isTrapCard) {
      engineKind = 'spell_trap';
      subtitle = card.ygo_trap_type ? `${card.ygo_trap_type} Trap` : 'Trap';
    }

    // Build action list. A summon or an activation that asks for picks
    // starts the board's pick mode; any other sends at once.
    const actions = [] as Parameters<typeof inspector.open>[1];

    if (isMonsterCard) {
      actions!.push({
        label: 'Normal Summon',
        variant: 'primary',
        onClick: () => beginSummon(card.id, false),
      });
      actions!.push({
        label: 'Set',
        variant: 'secondary',
        onClick: () => beginSummon(card.id, true),
      });
    } else if (isSpellCard) {
      actions!.push({
        label: 'Activate',
        variant: 'primary',
        onClick: () => beginActivate(card),
      });
      actions!.push({
        label: 'Set',
        variant: 'secondary',
        onClick: () => {
          onSetSpellTrap(card.id);
          clearSelections();
        },
      });
    } else if (isTrapCard) {
      actions!.push({
        label: 'Set',
        variant: 'primary',
        onClick: () => {
          onSetSpellTrap(card.id);
          clearSelections();
        },
      });
    }

    inspector.open(
      {
        id: card.id,
        name: card.name,
        text: card.text,
        cost,
        stats,
        subtitle,
        engine: engineKind,
      },
      actions,
    );
  }, [
    isMyTurn,
    selectedHandCard,
    inspector,
    beginSummon,
    beginActivate,
    onSetSpellTrap,
    clearSelections,
  ]);

  const handleFieldCardClick = useCallback((card: CardData, isMine: boolean) => {
    if (pickMode) {
      pickCard(card.id);
      return;
    }
    if (attackMode && !isMine && card.id) {
      onDeclareAttack(attackMode, card.id);
      setAttackMode(null);
      return;
    }
    if (!isMine || !isMyTurn) return;
    // Selecting a field card puts down the hand card (play note break 8).
    unprime();
    setSelectedFieldCard(prev => prev === card.id ? null : card.id);
    setSelectedHandCard(null);
    setAttackMode(null);
  }, [isMyTurn, attackMode, onDeclareAttack, pickMode, pickCard, unprime]);

  const handleDirectAttackClick = useCallback(() => {
    if (attackMode) {
      onDirectAttack(attackMode);
      setAttackMode(null);
    }
  }, [attackMode, onDirectAttack]);

  // --- Drag-and-drop handlers ---

  const handleMonsterZoneDrop = useCallback((cardId: string, _slotIndex: number) => {
    const card = gameState.hand.find((c) => c.id === cardId);
    const cardName = card?.name || 'Monster';
    // Normal Summon vs Set — shared DropChoicePopup (mounted at App root).
    openDropChoice(
      { id: cardId, name: cardName, subtitle: 'Monster' },
      [
        { label: 'Normal Summon', variant: 'primary', onClick: () => beginSummon(cardId, false) },
        { label: 'Set', variant: 'secondary', onClick: () => beginSummon(cardId, true) },
      ],
    );
  }, [gameState.hand, beginSummon, openDropChoice]);

  const handleSpellTrapZoneDrop = useCallback((cardId: string, _slotIndex: number) => {
    const card = gameState.hand.find((c) => c.id === cardId);
    const cardName = card?.name || 'Card';
    const isTrapCard = card?.types?.includes('YGO_TRAP');

    if (isTrapCard) {
      onSetSpellTrap(cardId);
      clearSelections();
      return;
    }
    // Spell: Activate vs Set via shared DropChoicePopup.
    openDropChoice(
      { id: cardId, name: cardName, subtitle: 'Spell' },
      [
        { label: 'Activate', variant: 'primary', onClick: () => card && beginActivate(card) },
        {
          label: 'Set',
          variant: 'secondary',
          onClick: () => { onSetSpellTrap(cardId); clearSelections(); },
        },
      ],
    );
  }, [gameState.hand, beginActivate, onSetSpellTrap, clearSelections, openDropChoice]);

  const handleFieldSpellDrop = useCallback((cardId: string) => {
    const card = gameState.hand.find((c) => c.id === cardId);
    if (card) beginActivate(card);
  }, [gameState.hand, beginActivate]);

  const handleAttackDrop = useCallback((attackerId: string, targetId: string) => {
    onDeclareAttack(attackerId, targetId);
  }, [onDeclareAttack]);

  const handleDirectAttackDrop = useCallback((attackerId: string) => {
    onDirectAttack(attackerId);
  }, [onDirectAttack]);

  // Computed hand card state
  const selectedHandCardData = hand.find(c => c.id === selectedHandCard);
  const isMonster = selectedHandCardData?.types?.includes('YGO_MONSTER') ?? false;
  const isSpell = selectedHandCardData?.types?.includes('YGO_SPELL') ?? false;
  const isTrap = selectedHandCardData?.types?.includes('YGO_TRAP') ?? false;

  // Computed field card state
  const selectedFieldCardData = (() => {
    if (!selectedFieldCard) return null;
    for (const card of myMonsterZones) {
      if (card?.id === selectedFieldCard) return card;
    }
    for (const card of mySpellTrapZones) {
      if (card?.id === selectedFieldCard) return card;
    }
    return null;
  })();

  const isFieldMonster = selectedFieldCardData?.types?.includes('YGO_MONSTER') ?? false;
  const isFaceDown = selectedFieldCardData?.face_down ?? false;
  const isDefPos = selectedFieldCardData?.ygo_position === 'face_up_def' || selectedFieldCardData?.ygo_position === 'face_down_def';
  // A set Spell or Trap of mine can be activated; a face-up monster of mine
  // whose effect the engine would take offers it, by the card's name.
  const isSetSpellTrap = !!selectedFieldCardData && !isFieldMonster && isFaceDown;
  const effectName = selectedFieldCardData && isFieldMonster && !isFaceDown && ygoCards[selectedFieldCardData.id]?.effect
    ? selectedFieldCardData.name
    : null;

  // The pick bar names the lit picks the field does not show (a Graveyard,
  // the banished cards) and an activation's options.
  const fieldIds = new Set(
    [...myMonsterZones, ...oppMonsterZones, ...mySpellTrapZones, ...oppSpellTrapZones, myFieldSpell, oppFieldSpell]
      .filter((c): c is CardData => c !== null)
      .map((c) => c.id),
  );
  const offFieldPicks = [...litIds]
    .filter((id) => !fieldIds.has(id))
    .map((id) => ({ id, name: cardsById.get(id)?.name ?? 'Card' }));

  // Graveyard filtering
  const filterGY = (cards: CardData[]) => {
    if (graveyardFilter === 'all') return cards;
    if (graveyardFilter === 'monster') return cards.filter(c => c.types?.includes('YGO_MONSTER'));
    if (graveyardFilter === 'spell') return cards.filter(c => c.types?.includes('YGO_SPELL'));
    return cards.filter(c => c.types?.includes('YGO_TRAP'));
  };

  return (
    <div className="h-full flex flex-col overflow-hidden" data-testid="ygo-board"
      style={{
        background: 'linear-gradient(to bottom, #0a0e1a 0%, #0f1425 50%, #0a0e1a 100%)',
      }}
    >
      {/* Turn Banner */}
      <YGOTurnBanner
        isMyTurn={isMyTurn}
        visible={showTurnBanner}
        onDismiss={() => setShowTurnBanner(false)}
      />

      {/* Card Detail Panel (reads from shared preview store) */}
      <YGOCardDetailPanel />

      {/* Overlays (fixed-position) */}
      <LegendaryEntranceOverlay
        battlefieldCards={[
          ...myMonsterZones.filter((c): c is CardData => c !== null),
          ...oppMonsterZones.filter((c): c is CardData => c !== null),
        ]}
      />
      <BattlefieldEventLayer />

      {/* Opponent info bar (also a direct attack drop zone) */}
      <YGOOpponentInfoBar
        opponentPlayer={opponentPlayer}
        oppLPDelta={oppLPDelta}
        oppGraveyard={oppGraveyard}
        oppBanished={oppBanished}
        inBattlePhase={inBattlePhase}
        onDirectAttackDrop={handleDirectAttackDrop}
        onShowGraveyard={() => setShowGraveyard('opp')}
        onShowBanished={() => setShowBanished('opp')}
      />

      {/* Main Field */}
      <div className="flex-1 flex flex-col justify-center items-center gap-1 py-1 relative min-h-0">
        {/* Subtle center radial glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(212,168,67,0.03) 0%, transparent 60%)' }}
        />

        {/* Opponent back row (spell/trap) */}
        <div className="flex items-center gap-3">
          <YGOFieldSpellZone
            card={oppFieldSpell}
            isMine={false}
            isMyTurn={isMyTurn}
            lit={!!oppFieldSpell && litIds.has(oppFieldSpell.id)}
            onFieldSpellDrop={handleFieldSpellDrop}
            onCardClick={(card) => handleFieldCardClick(card, false)}
            onHoverStart={setHoveredCard}
            onHoverEnd={() => setHoveredCard(null)}
          />
          <div className="flex gap-2 justify-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <YGOSpellTrapZoneSlot
                key={i}
                index={i}
                card={oppSpellTrapZones[i] || null}
                isMine={false}
                isMyTurn={isMyTurn}
                attackMode={attackMode}
                lit={litIds.has(oppSpellTrapZones[i]?.id ?? '')}
                selectedFieldCard={selectedFieldCard}
                onFieldCardClick={handleFieldCardClick}
                onHoverStart={setHoveredCard}
                onHoverEnd={() => setHoveredCard(null)}
                onSpellTrapDrop={handleSpellTrapZoneDrop}
              />
            ))}
          </div>
        </div>

        {/* Opponent monster row */}
        <div className="flex items-center gap-3">
          <div className="w-16" />
          <div className="flex gap-2 justify-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <YGOMonsterZoneSlot
                key={i}
                index={i}
                card={oppMonsterZones[i] || null}
                isMine={false}
                isMyTurn={isMyTurn}
                inBattlePhase={inBattlePhase}
                attackMode={attackMode}
                lit={litIds.has(oppMonsterZones[i]?.id ?? '')}
                selectedFieldCard={selectedFieldCard}
                oppMonsterZones={oppMonsterZones}
                onFieldCardClick={handleFieldCardClick}
                onHoverStart={setHoveredCard}
                onHoverEnd={() => setHoveredCard(null)}
                onMonsterDrop={handleMonsterZoneDrop}
                onAttackDrop={handleAttackDrop}
              />
            ))}
          </div>
        </div>

        {/* Gold center divider + Phase indicator */}
        <div className="flex items-center gap-4 py-1 w-full max-w-2xl px-4">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-ygo-gold-dim/40 to-transparent" />
          <div className="flex gap-1">
            {PHASE_DISPLAY.map(phase => {
              const isActive = ygoPhase === phase || (phase === 'BATTLE_STEP' && inBattlePhase);
              return (
                <div
                  key={phase}
                  className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                    isActive
                      ? 'bg-ygo-gold text-ygo-dark shadow-md shadow-ygo-gold/30'
                      : 'bg-ygo-dark/80 text-gray-600 border border-ygo-gold-dim/15'
                  }`}
                >
                  {PHASE_LABELS[phase] || phase}
                </div>
              );
            })}
          </div>
          <YGODirectAttackZone
            attackMode={attackMode}
            inBattlePhase={inBattlePhase}
            onDirectAttackClick={handleDirectAttackClick}
            onDirectAttackDrop={handleDirectAttackDrop}
          />
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-ygo-gold-dim/40 to-transparent" />
        </div>

        {/* My monster row */}
        <div className="flex items-center gap-3">
          <div className="w-16" />
          <div className="flex gap-2 justify-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <YGOMonsterZoneSlot
                key={i}
                index={i}
                card={myMonsterZones[i] || null}
                isMine={true}
                isMyTurn={isMyTurn}
                inBattlePhase={inBattlePhase}
                attackMode={attackMode}
                lit={litIds.has(myMonsterZones[i]?.id ?? '')}
                selectedFieldCard={selectedFieldCard}
                oppMonsterZones={oppMonsterZones}
                onFieldCardClick={handleFieldCardClick}
                onHoverStart={setHoveredCard}
                onHoverEnd={() => setHoveredCard(null)}
                onMonsterDrop={handleMonsterZoneDrop}
                onAttackDrop={handleAttackDrop}
              />
            ))}
          </div>
        </div>

        {/* My back row (spell/trap) */}
        <div className="flex items-center gap-3">
          <YGOFieldSpellZone
            card={myFieldSpell}
            isMine={true}
            isMyTurn={isMyTurn}
            lit={!!myFieldSpell && litIds.has(myFieldSpell.id)}
            onFieldSpellDrop={handleFieldSpellDrop}
            onCardClick={(card) => handleFieldCardClick(card, true)}
            onHoverStart={setHoveredCard}
            onHoverEnd={() => setHoveredCard(null)}
          />
          <div className="flex gap-2 justify-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <YGOSpellTrapZoneSlot
                key={i}
                index={i}
                card={mySpellTrapZones[i] || null}
                isMine={true}
                isMyTurn={isMyTurn}
                attackMode={attackMode}
                lit={litIds.has(mySpellTrapZones[i]?.id ?? '')}
                selectedFieldCard={selectedFieldCard}
                onFieldCardClick={handleFieldCardClick}
                onHoverStart={setHoveredCard}
                onHoverEnd={() => setHoveredCard(null)}
                onSpellTrapDrop={handleSpellTrapZoneDrop}
              />
            ))}
          </div>
        </div>
      </div>

      {/* My info bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-ygo-dark/80 backdrop-blur-sm border-t border-ygo-gold-dim/20">
        <div className="flex items-center gap-3">
          <span className="text-sm text-ygo-gold font-medium">{myPlayer?.name || 'You'}</span>
          <LPDisplay lp={myPlayer?.lp ?? 8000} delta={myLPDelta} isPlayer={true} />
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>Deck: {myPlayer?.library_size ?? 0}</span>
          <button onClick={() => setShowGraveyard('mine')} className="text-gray-400 hover:text-ygo-gold transition-colors">
            GY: {myGraveyard.length}
          </button>
          {myBanished.length > 0 && (
            <button onClick={() => setShowBanished('mine')} className="text-gray-500 hover:text-gray-300 transition-colors">
              Ban: {myBanished.length}
            </button>
          )}
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors ${
            isMyTurn ? 'bg-ygo-gold/90 text-ygo-dark' : 'bg-gray-800 text-gray-500'
          }`}>
            {isMyTurn ? 'YOUR TURN' : 'WAITING'}
          </span>
        </div>
      </div>

      {/* Hand with fan layout */}
      <div className="bg-ygo-dark/60 backdrop-blur-sm border-t border-ygo-gold-dim/15 px-4 py-3">
        <motion.div
          variants={handStagger}
          initial={false}
          animate="animate"
          className="flex justify-center items-end"
          style={{ minHeight: '100px' }}
        >
          <AnimatePresence mode="popLayout">
            {hand.map((card, index) => (
              <YGODraggableHandCard
                key={card.id}
                card={card}
                index={index}
                total={hand.length}
                isMyTurn={isMyTurn}
                selectedHandCard={selectedHandCard}
                myMonsterZones={myMonsterZones}
                mySpellTrapZones={mySpellTrapZones}
                onClick={() => handleHandCardClick(card)}
                onHoverStart={() => setHoveredCard(card)}
                onHoverEnd={() => setHoveredCard(null)}
              />
            ))}
          </AnimatePresence>
          {hand.length === 0 && (
            <div className="text-gray-600 text-sm py-8">No cards in hand</div>
          )}
        </motion.div>
      </div>

      {/* Pick bar while a move waits on picks; the action bar otherwise */}
      {pickMode ? (
        <YGOPickBar
          prompt={pickMode.kind === 'options' ? pickMode.prompt : pickStep?.prompt ?? ''}
          cards={offFieldPicks}
          options={pickMode.kind === 'options'
            ? pickMode.options.map((option) => ({
              label: option.map((card) => card.name).join(' + '),
              picks: option.map((card) => card.id),
            }))
            : []}
          onPickCard={pickCard}
          onPickOption={(picks) => { setPickMode(null); pickMode.send(picks); }}
          onCancel={() => setPickMode(null)}
        />
      ) : (
        <YGOActionBar
          isMyTurn={isMyTurn}
          inBattlePhase={inBattlePhase}
          selectedHandCard={selectedHandCard}
          isMonster={isMonster}
          isSpell={isSpell}
          isTrap={isTrap}
          selectedFieldCard={selectedFieldCard}
          isFieldMonster={isFieldMonster}
          isFaceDown={isFaceDown}
          isDefPos={isDefPos ?? false}
          isSetSpellTrap={isSetSpellTrap}
          effectName={effectName}
          attackMode={attackMode}
          onNormalSummon={() => beginSummon(selectedHandCard!, false)}
          onSetMonster={() => beginSummon(selectedHandCard!, true)}
          onFlipSummon={() => { onFlipSummon(selectedFieldCard!); clearSelections(); }}
          onChangePosition={() => { onChangePosition(selectedFieldCard!); clearSelections(); }}
          onActivateCard={() => selectedHandCardData && beginActivate(selectedHandCardData)}
          onActivateField={() => selectedFieldCardData && beginActivate(selectedFieldCardData)}
          onSetSpellTrap={() => { onSetSpellTrap(selectedHandCard!); clearSelections(); }}
          onAttack={() => { setAttackMode(selectedFieldCard); setSelectedFieldCard(null); }}
          onCancelAttack={() => setAttackMode(null)}
          onEndPhase={() => { onEndPhase(); clearSelections(); }}
          onEndTurn={() => { onEndTurn(); clearSelections(); }}
        />
      )}

      {/* Drop Choice Popup — replaced by shared <DropChoicePopup />
          (PR 4.1) which is mounted once at App root and driven from
          dropChoiceStore via openDropChoice() above. */}

      {/* Game over overlay */}
      <AnimatePresence>
        {gameState.is_game_over && (
          <motion.div
            variants={{ initial: { opacity: 0 }, animate: { opacity: 1 } }}
            initial="initial"
            animate="animate"
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
          >
            <motion.div
              variants={gameOverOverlay}
              initial="initial"
              animate="animate"
              className="bg-ygo-dark border-2 border-ygo-gold rounded-2xl p-10 text-center shadow-2xl shadow-ygo-gold/20"
            >
              <h2 className={`text-4xl font-bold mb-3 tracking-wide ${
                gameState.winner === playerId
                  ? 'text-ygo-gold-bright drop-shadow-[0_0_15px_rgba(212,168,67,0.6)]'
                  : 'text-gray-400'
              }`}>
                {gameState.winner === playerId ? 'VICTORY!' : 'DEFEAT'}
              </h2>
              <p className="text-gray-400 mb-6 text-sm">
                {gameState.winner === playerId
                  ? 'You won the duel!'
                  : 'You lost the duel.'}
              </p>
              <button
                onClick={() => window.location.href = DRAFT}
                className="px-8 py-2.5 bg-ygo-gold hover:bg-ygo-gold-bright text-ygo-dark font-bold rounded-lg transition-colors"
              >
                Return to Menu
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Graveyard modal */}
      <AnimatePresence>
        {showGraveyard && (
          <motion.div
            variants={modalBackdrop}
            initial="initial" animate="animate" exit="exit"
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-40"
            onClick={() => setShowGraveyard(null)}
          >
            <motion.div
              variants={modalContent}
              initial="initial" animate="animate" exit="exit"
              className="bg-ygo-dark/95 border border-ygo-gold-dim/30 rounded-xl p-6 max-w-lg max-h-[80vh] overflow-y-auto shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-ygo-gold mb-3">
                {showGraveyard === 'mine' ? 'Your Graveyard' : "Opponent's Graveyard"}
              </h3>

              {/* Filter tabs */}
              <div className="flex gap-1.5 mb-4">
                {(['all', 'monster', 'spell', 'trap'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setGraveyardFilter(f)}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase transition-colors ${
                      graveyardFilter === f
                        ? f === 'monster' ? 'bg-ygo-gold/80 text-ygo-dark'
                        : f === 'spell' ? 'bg-teal-700 text-white'
                        : f === 'trap' ? 'bg-pink-700 text-white'
                        : 'bg-gray-600 text-white'
                        : 'bg-gray-800 text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {filterGY(showGraveyard === 'mine' ? myGraveyard : oppGraveyard).map((card, i) => (
                  <YGOCard key={`${card.id}-${i}`} card={card} size="md" animate={false}
                    onHoverStart={() => setHoveredCard(card)}
                    onHoverEnd={() => setHoveredCard(null)}
                  />
                ))}
                {filterGY(showGraveyard === 'mine' ? myGraveyard : oppGraveyard).length === 0 && (
                  <p className="text-gray-600 text-sm">No cards</p>
                )}
              </div>

              <button
                onClick={() => setShowGraveyard(null)}
                className="mt-4 px-4 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Banished modal */}
      <YGOBanishedModal
        isOpen={showBanished !== null}
        onClose={() => setShowBanished(null)}
        myBanished={myBanished}
        oppBanished={oppBanished}
        tab={showBanished || 'mine'}
        onTabChange={(t) => setShowBanished(t)}
      />
    </div>
  );
}
