/**
 * HSHeroPortrait - A seat's hero: health and armor, the weapon at its side, its secrets, its class
 * and its hero power. Every number names itself on hover.
 *
 * The person's own hero attacks when the server offers it an attack (a weapon in hand): a click
 * starts the attack, a drag carries it to a target. Either hero is a target when the board lights it.
 * A control with no offer says why on hover, in the server's words.
 */

import { memo, type ReactNode } from 'react';
import type { CardData, PlayerData } from '../../types';
import { useCardZone } from '../../hooks/useCardZone';
import { useHandCard } from '../../hooks/useHandCard';
import { useCardPreviewBindings } from '../../hooks/useCardPreview';
import { DisabledReason } from '../draft';

const HS_ENGINE_ID = 'hearthstone';
const HS_ACCENT = '#fbbf24';

/** A card's hover panel and right-click pin, on whatever stands for it by the hero. */
function Previewed({ card, className, children, ...aria }: {
  card: CardData;
  className: string;
  children: ReactNode;
  role: 'group' | 'img';
  'aria-label': string;
}) {
  const preview = useCardPreviewBindings(card);
  return <div {...aria} {...preview} className={className}>{children}</div>;
}

const WEAPON_BOX = 'w-12 h-14 rounded-lg bg-gray-700 border-2 border-orange-500 flex flex-col items-center justify-center';

/** The seat's weapon: its card when it has one, or only the seat's numbers (Rogue's dagger has no card). */
function HSWeapon({ card, attack, durability }: { card: CardData | null; attack: number; durability: number }) {
  const numbers = (
    <>
      <span title="Weapon attack" className="text-orange-300 font-bold text-sm">{attack}</span>
      <div className="w-4 h-px bg-gray-500" />
      <span title="Weapon durability" className="text-gray-400 font-bold text-xs">{durability}</span>
    </>
  );
  return card ? (
    <Previewed card={card} role="group" aria-label={`Weapon: ${card.name}`} className={`${WEAPON_BOX} cursor-help`}>
      {numbers}
    </Previewed>
  ) : (
    <div role="group" aria-label="Weapon" className={WEAPON_BOX}>{numbers}</div>
  );
}

const SECRET_ICON = 'w-5 h-5 rotate-45 rounded-sm bg-purple-700 border border-purple-300 flex items-center justify-center';

/** One icon per secret: the viewer's own show their card on hover, anyone else's are only counted. */
function HSSecrets({ cards, count }: { cards: CardData[]; count: number }) {
  if (count <= 0) return null;
  const known = cards.slice(0, count);
  const label = count === 1 ? '1 secret' : `${count} secrets`;
  const mark = <span className="-rotate-45 text-white font-bold text-[10px]">?</span>;
  return (
    <div role="group" aria-label={label} title={label} className="flex flex-col gap-2 p-1">
      {known.map((card) => (
        <Previewed key={card.id} card={card} role="img" aria-label={card.name} className={`${SECRET_ICON} cursor-help`}>
          {mark}
        </Previewed>
      ))}
      {Array.from({ length: count - known.length }, (_, i) => (
        <div key={i} className={SECRET_ICON}>{mark}</div>
      ))}
    </div>
  );
}

interface HSHeroPortraitProps {
  player: PlayerData;
  isOpponent: boolean;
  /** The server offers the Hero Power now. */
  heroPowerOffered?: boolean;
  /** Why the Hero Power is not offered, in the server's words. */
  heroPowerReason?: string | null;
  isValidTarget: boolean;
  /** The targets the server offers this hero's attack: it is an attacker while there are any. */
  attackTargets?: string[];
  /** Why this hero cannot attack, in the server's words. */
  attackReason?: string | null;
  /** This hero is the attacker being aimed. */
  isSelected?: boolean;
  /** A refused move's reason, shown at the hero and at the Hero Power. */
  heroNote?: ReactNode;
  powerNote?: ReactNode;
  onHeroPowerClick?: () => void;
  onHeroClick?: () => void;
  heroDropZoneId?: string;
  /** Called with the source's id when a hand card or an attacker is dropped on this hero. */
  onHeroDrop?: (sourceCardId: string) => void;
  heroName?: string | null;
  heroClass?: string | null;
  /** The seat's weapon card on the battlefield, if it has one. */
  weaponCard?: CardData | null;
  /** The seat's secret cards the viewer may see: only the viewer's own. */
  secretCards?: CardData[];
  /** The seat's secret count from `mode_state`; null draws no secret icons. */
  secretCount?: number | null;
}

export const HSHeroPortrait = memo(function HSHeroPortrait({
  player,
  isOpponent,
  heroPowerOffered = false,
  heroPowerReason = null,
  isValidTarget,
  attackTargets = [],
  attackReason = null,
  isSelected = false,
  heroNote = null,
  powerNote = null,
  onHeroPowerClick,
  onHeroClick,
  heroDropZoneId,
  onHeroDrop,
  heroName = null,
  heroClass = null,
  weaponCard = null,
  secretCards = [],
  secretCount = null,
}: HSHeroPortraitProps) {
  // Hero portrait as drop target — migrated to shared useCardZone. The
  // upstream onHeroDrop receives just the source card id — PR A2 dropped
  // shell from the cardId fired by the new primitive.
  const zone = useCardZone({
    zoneId: heroDropZoneId || '__hs_hero_disabled__',
    engineId: HS_ENGINE_ID,
    onPlay: (cardId) => {
      if (!heroDropZoneId) return;
      if (onHeroDrop) {
        onHeroDrop(cardId);
      } else if (onHeroClick) {
        onHeroClick();
      }
    },
  });
  const dropProps = heroDropZoneId
    ? {
        onDragOver: zone.onDragOver,
        onDragEnter: zone.onDragOver,
        onDragLeave: zone.onDragLeave,
        onDrop: zone.onDrop,
      }
    : undefined;
  const isDropHovered = zone.isHovered;
  // Lit as a target: by the board's target step, or by the card being dragged or primed.
  const lit = isValidTarget || zone.isValid;

  // The hero as an attacker: dragged like a minion onto a target the server offers it.
  const attacker = useHandCard({
    cardId: player.hero_id ?? '__hs_hero__',
    cardName: player.name,
    engineId: HS_ENGINE_ID,
    accent: HS_ACCENT,
    validZones: attackTargets,
    intent: 'attack',
    disabled: attackTargets.length === 0 || !player.hero_id,
  });
  const canAttack = attackTargets.length > 0;

  const hpPercent = Math.max(0, (player.life / (player.max_life || 30)) * 100);

  // Accessibility props — only applied when the portrait is actually clickable
  const heroA11y = onHeroClick ? {
    role: 'button' as const,
    'aria-label': `${player.name} hero portrait`,
    tabIndex: 0,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onHeroClick(); }
    },
  } : {};

  return (
    <div className="flex items-center gap-3">
      {/* Weapon: a card, or a durability with no card (a 0-attack weapon still shows) */}
      {(weaponCard || (player.weapon_durability ?? 0) > 0) && (
        <HSWeapon
          card={weaponCard}
          attack={player.weapon_attack ?? 0}
          durability={player.weapon_durability ?? 0}
        />
      )}

      {/* Hero portrait */}
      <DisabledReason reason={canAttack ? null : attackReason} className="flex-col items-center">
        <div
          data-card-id={player.hero_id ?? undefined}
          onClick={onHeroClick}
          {...heroA11y}
          {...(heroDropZoneId ? dropProps : {})}
          draggable={attacker.draggable}
          onDragStart={attacker.onDragStart}
          onDragEnd={attacker.onDragEnd}
          className={`
            relative w-16 h-16 rounded-full
            bg-gradient-to-b from-gray-600 to-gray-800
            border-2 flex items-center justify-center
            ${lit ? 'border-red-500 ring-[3px] ring-red-500 ring-offset-1 ring-offset-gray-900 animate-pulse cursor-crosshair' : isDropHovered ? 'border-red-400 ring-2 ring-red-400 animate-pulse cursor-pointer' : isSelected ? 'border-amber-400 ring-[3px] ring-amber-400' : canAttack ? 'border-green-400 ring-2 ring-green-500 cursor-pointer' : 'border-gray-500'}
            ${isDropHovered ? 'shadow-lg shadow-red-500/50' : ''}
            ${attacker.isDragging ? 'opacity-50' : ''}
          `}
        >
          {/* HP text */}
          <span title="Health" className={`font-bold text-lg ${
            player.life <= 10 ? 'text-red-400' :
            player.life <= 20 ? 'text-yellow-400' :
            'text-white'
          }`}>
            {player.life}
          </span>

          {/* HP bar background */}
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-900 rounded-b-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                hpPercent > 50 ? 'bg-green-500' :
                hpPercent > 25 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>

          {/* Armor badge */}
          {(player.armor ?? 0) > 0 && (
            <div title="Armor" className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gray-500 border border-gray-300 flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">{player.armor}</span>
            </div>
          )}
        </div>
        {heroNote}
      </DisabledReason>

      {secretCount != null && <HSSecrets cards={secretCards} count={secretCount} />}

      {/* Player name, class (the hero's name on hover) and counts */}
      <div className="flex flex-col">
        <span className="text-white text-sm font-semibold">{player.name}</span>
        {heroClass && (
          <span title={heroName ?? undefined} className="text-xs text-amber-200">{heroClass}</span>
        )}
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>Deck: {player.library_size}</span>
          {isOpponent && <span>Hand: {player.hand_size}</span>}
        </div>
      </div>

      {/* Hero Power button (only for own hero, not opponent): its cost as the server sends it */}
      {!isOpponent && player.hero_power_name && (
        <DisabledReason reason={heroPowerOffered ? null : heroPowerReason} className="ml-auto flex-col items-center">
          <button
            type="button"
            // Call with no arguments: the click event is not a target.
            onClick={() => onHeroPowerClick?.()}
            disabled={!heroPowerOffered}
            className={`
              w-14 h-14 rounded-full
              flex flex-col items-center justify-center
              transition-all text-center
              ${heroPowerOffered
                ? 'bg-purple-700 border-2 border-purple-400 hover:bg-purple-600 cursor-pointer'
                : 'bg-gray-700 border-2 border-gray-600 opacity-50 cursor-not-allowed'
              }
              ${player.hero_power_used ? 'opacity-40' : ''}
            `}
            title={`${player.hero_power_name}: ${player.hero_power_text || ''} (Cost: ${player.hero_power_cost ?? ''})`}
          >
            <span className="text-[9px] text-white font-bold leading-tight">{player.hero_power_name}</span>
            <span title="Cost" className="text-[10px] text-blue-300 font-bold">{player.hero_power_cost}</span>
          </button>
          {powerNote}
        </DisabledReason>
      )}

      {/* The opponent's hero power: its cost at rest, its name and text on hover. Not a control. */}
      {isOpponent && player.hero_power_name && (
        <div
          role="img"
          aria-label={`Hero power: ${player.hero_power_name}`}
          title={`${player.hero_power_name} (hero power, costs ${player.hero_power_cost}): ${player.hero_power_text ?? ''}`.trim()}
          className={`ml-auto w-10 h-10 rounded-full bg-purple-900 border-2 border-purple-600 flex items-center justify-center cursor-help ${player.hero_power_used ? 'opacity-40' : ''}`}
        >
          <span className="text-blue-300 font-bold text-sm">{player.hero_power_cost}</span>
        </div>
      )}
    </div>
  );
});
