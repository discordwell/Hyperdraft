/**
 * PKMCard: one Pokémon card face, at rest at most 8 words (PLAN §3.2 rule 1).
 *
 * - A Pokémon shows its name, the HP it has left as a number, its type and its Weakness as icons, the Energy
 *   attached as pips, its status conditions and its Tool as icons. Its attacks are the action bar's.
 * - A Trainer shows its name and its kind (Item, Supporter, Stadium, Tool); an Energy its name and its pip.
 * - Every icon and number names itself in a tooltip and links to the glossary (`KeywordTip`); a click on one does
 *   not play the card. Hover shows the card's rules text in a tooltip; right-click or a held touch opens the kit's
 *   Inspector (`pkmInspectorCard`) with the full text and the current numbers. Pokémon cards carry no flavor.
 *
 * The root carries `data-card` (the word counter's face) and `data-card-id` (where a floater is drawn).
 */

import { memo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { KeywordTip, useTipCovered, type FaceHandlers, type InspectorCard } from '../draft';
import type { CardData } from '../../types';

export const TYPE_NAMES: Record<string, string> = {
  G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic', F: 'Fighting',
  D: 'Darkness', M: 'Metal', N: 'Dragon', C: 'Colorless',
};

const TYPE_ICONS: Record<string, string> = {
  G: '🍃', R: '🔥', W: '💧', L: '⚡', P: '🔮', F: '👊', D: '🌑', M: '⚙️', N: '🐉', C: '⭐',
};

export const TYPE_PIP: Record<string, string> = {
  G: 'bg-green-600', R: 'bg-red-600', W: 'bg-blue-500', L: 'bg-yellow-400', P: 'bg-purple-500',
  F: 'bg-orange-700', D: 'bg-gray-800', M: 'bg-gray-400', N: 'bg-amber-600', C: 'bg-gray-300',
};

const STATUS: Record<string, { icon: string; term: string; meaning: string }> = {
  burned: { icon: '♨️', term: 'Burned', meaning: 'Takes 20 damage at each Checkup, then flips a coin; heads ends it.' },
  poisoned: { icon: '☠️', term: 'Poisoned', meaning: 'Takes 10 damage at each Checkup.' },
  asleep: { icon: '💤', term: 'Asleep', meaning: 'Cannot attack or retreat; flips a coin at each Checkup to wake up.' },
  paralyzed: { icon: '🔒', term: 'Paralyzed', meaning: "Cannot attack or retreat until the end of its owner's next turn." },
  confused: { icon: '💫', term: 'Confused', meaning: 'Flips a coin to attack; tails puts 30 damage on itself.' },
};

const TRAINER_KINDS: [string, string][] = [
  ['SUPPORTER', 'Supporter'], ['ITEM', 'Item'], ['STADIUM', 'Stadium'], ['POKEMON_TOOL', 'Tool'],
];

/** A Trainer's kind, or null for a Pokémon or an Energy. */
export function trainerKind(card: CardData): string | null {
  if (card.types?.includes('POKEMON') || card.types?.includes('ENERGY')) return null;
  return TRAINER_KINDS.find(([type]) => card.types?.includes(type))?.[1] ?? null;
}

export const isPokemon = (card: CardData) => !!card.types?.includes('POKEMON');
export const isEnergy = (card: CardData) => !!card.types?.includes('ENERGY');

/** The HP a Pokémon has left: its printed HP less its damage. */
export function hpLeft(card: CardData): number {
  return Math.max(0, (card.hp ?? 0) - (card.damage_counters ?? 0) * 10);
}

/** The card's rules text, as the hover tooltip and the Inspector show it. */
export function rulesText(card: CardData): string {
  const lines: string[] = [];
  if (card.ability_name && card.ability_text) lines.push(`${card.ability_name}: ${card.ability_text}`);
  for (const attack of card.attacks ?? []) {
    const damage = attack.damage ? ` ${attack.damage}` : '';
    lines.push(attack.text ? `${attack.name}${damage}: ${attack.text}` : `${attack.name}${damage}`);
  }
  if (!isPokemon(card) && card.text) lines.push(card.text);
  return lines.join('\n');
}

const costOf = (cost: { type: string; count: number }[]) =>
  cost.map((c) => `${c.count} ${TYPE_NAMES[c.type] ?? c.type}`).join(', ');

/** The Inspector's view of a card: full text, attacks with their costs, and the current numbers. */
export function pkmInspectorCard(card: CardData): InspectorCard {
  const kind = trainerKind(card);
  const meta: { label: string; value: string }[] = [];
  const keywords: { term: string; reminder: string }[] = [];
  if (isPokemon(card)) {
    if (card.weakness_type) {
      const type = TYPE_NAMES[card.weakness_type] ?? card.weakness_type;
      meta.push({ label: 'Weakness', value: `${type} ×2` });
      keywords.push({ term: 'Weakness', reminder: `Takes double damage from ${type} attacks.` });
    }
    if (card.resistance_type) meta.push({ label: 'Resistance', value: `${TYPE_NAMES[card.resistance_type] ?? card.resistance_type} −30` });
    meta.push({ label: 'Retreat', value: String(card.retreat_cost ?? 0) });
    if (card.attached_energy?.length) meta.push({ label: 'Energy', value: card.attached_energy.map((t) => TYPE_NAMES[t] ?? t).join(', ') });
    if (card.damage_counters) meta.push({ label: 'Damage', value: String(card.damage_counters * 10) });
    if (card.attached_tool_name) meta.push({ label: 'Tool', value: card.attached_tool_name });
    for (const attack of card.attacks ?? []) {
      meta.push({ label: attack.name, value: `${costOf(attack.cost) || 'free'}${attack.damage ? ` · ${attack.damage}` : ''}` });
    }
    for (const status of card.status_conditions ?? []) {
      const s = STATUS[status];
      if (s) keywords.push({ term: s.term, reminder: s.meaning });
    }
    if ((card.prize_count ?? 1) > 1) keywords.push({ term: 'Pokémon ex', reminder: `Gives up ${card.prize_count} Prize cards when knocked out.` });
  }
  return {
    id: card.id,
    name: card.name,
    text: rulesText(card) || undefined,
    subtitle: isPokemon(card)
      ? [card.evolution_stage, card.pokemon_type ? TYPE_NAMES[card.pokemon_type] : null].filter(Boolean).join(' · ')
      : kind ?? (isEnergy(card) ? 'Energy' : undefined),
    stats: isPokemon(card) && card.hp ? `HP ${hpLeft(card)}/${card.hp}` : undefined,
    artUrl: card.image_url ?? null,
    engine: 'pokemon',
    meta,
    keywords,
  };
}

/** An icon or a number that names itself; a click on it does not reach the face. */
function Tip({ term, meaning, children }: { term: string; meaning: string; children: ReactNode }) {
  return (
    <span onClick={(e) => e.stopPropagation()} className="inline-flex">
      <KeywordTip game="pokemon" term={term} meaning={meaning} className="no-underline">
        {children}
      </KeywordTip>
    </span>
  );
}

function Pip({ type }: { type: string }) {
  const name = TYPE_NAMES[type] ?? type;
  return (
    <Tip term={`${name} Energy`} meaning={`A ${name} Energy attached to this Pokémon.`}>
      <span aria-label={`${name} Energy`} className={`inline-block h-2.5 w-2.5 rounded-full border border-white/50 ${TYPE_PIP[type] ?? TYPE_PIP.C}`} />
    </Tip>
  );
}

/** The Energy a Pokémon holds, as pips. */
export function EnergyPips({ types }: { types: readonly string[] }) {
  if (!types.length) return null;
  return (
    <span className="flex flex-wrap gap-0.5" data-energy={types.join('')}>
      {types.map((t, i) => <Pip key={i} type={t} />)}
    </span>
  );
}

export type FaceSize = 'active' | 'bench' | 'hand';

const SIZE: Record<FaceSize, string> = { active: 'w-28 h-36', bench: 'w-20 h-24', hand: 'w-20 h-28' };

export interface PKMCardProps {
  card: CardData;
  size?: FaceSize;
  /** An offered move can land here or start here. */
  lit?: boolean;
  /** The card a log line is about, while it plays back. */
  acting?: boolean;
  selected?: boolean;
  /** Nothing the person can do with it now. */
  dim?: boolean;
  /** A number that floats over the card ("-30", "+10", "KO"). */
  floater?: { id: number; text: string } | null;
  onClick?: () => void;
  inspect?: FaceHandlers;
  dragProps?: { draggable: boolean; onDragStart: (e: React.DragEvent) => void; onDragEnd: (e: React.DragEvent) => void };
  dropProps?: { onDragOver: (e: React.DragEvent) => void; onDragLeave: (e: React.DragEvent) => void; onDrop: (e: React.DragEvent) => void };
}

export const PKMCard = memo(function PKMCard({
  card, size = 'hand', lit = false, acting = false, selected = false, dim = false, floater = null,
  onClick, inspect, dragProps, dropProps,
}: PKMCardProps) {
  const [hover, setHover] = useState(false);
  // A DisabledReason around the face shows its reason and this text in one tooltip.
  const covered = useTipCovered();
  const text = rulesText(card);
  const kind = trainerKind(card);
  const pokemon = isPokemon(card);
  const type = card.pokemon_type || 'C';
  const ring = selected ? 'ring-2 ring-yellow-300' : acting ? 'ring-2 ring-sky-300' : lit ? 'ring-2 ring-amber-400' : '';
  const a11y = onClick
    ? {
        role: 'button' as const,
        tabIndex: 0,
        'aria-label': card.name,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        },
      }
    : {};

  return (
    <div
      data-card={card.id}
      data-card-id={card.id}
      data-lit={lit ? '' : undefined}
      {...a11y}
      {...dragProps}
      {...dropProps}
      {...inspect}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`relative flex shrink-0 select-none flex-col rounded-lg border-2 p-1 text-left transition-transform duration-150 ${SIZE[size]} ${
        pokemon ? (card.is_ex ? 'border-indigo-400 bg-gradient-to-b from-gray-800 to-indigo-950' : 'border-gray-600 bg-gradient-to-b from-gray-800 to-gray-900')
          : kind ? 'border-gray-500 bg-gradient-to-b from-gray-600 to-gray-700' : `border-gray-500 ${TYPE_PIP[card.pokemon_type ?? ''] ?? 'bg-gray-700'} bg-opacity-80`
      } ${ring} ${dim ? 'opacity-60' : ''} ${onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''}`}
    >
      {card.image_url && (
        <img src={card.image_url} alt="" aria-hidden="true" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full rounded-md object-cover opacity-40" />
      )}
      {pokemon ? (
        <>
          <div className="relative flex items-center justify-between gap-1 text-[11px] font-bold">
            <Tip term="HP" meaning={`Hit points left: ${hpLeft(card)} of ${card.hp ?? 0}.`}>
              <span data-hp={hpLeft(card)} className={`tabular-nums ${hpLeft(card) * 2 < (card.hp ?? 0) ? 'text-red-300' : 'text-green-300'}`}>{hpLeft(card)}</span>
            </Tip>
            <Tip term={TYPE_NAMES[type] ?? 'Type'} meaning={`A ${TYPE_NAMES[type] ?? 'Colorless'} Pokémon.`}>
              <span aria-label={`${TYPE_NAMES[type]} type`}>{TYPE_ICONS[type] ?? TYPE_ICONS.C}</span>
            </Tip>
          </div>
          <div className={`relative mt-0.5 font-bold leading-tight text-white ${size === 'active' ? 'text-sm' : 'text-[11px]'}`}>{card.name}</div>
          <div className="relative mt-auto flex flex-wrap items-center gap-1 text-[11px]">
            {card.weakness_type && (
              <Tip term="Weakness" meaning={`Takes double damage from ${TYPE_NAMES[card.weakness_type]} attacks.`}>
                <span aria-label="Weakness" className="text-red-200">{TYPE_ICONS[card.weakness_type]}×2</span>
              </Tip>
            )}
            {(card.status_conditions ?? []).map((s) =>
              STATUS[s] ? (
                <Tip key={s} term={STATUS[s].term} meaning={STATUS[s].meaning}>
                  <span data-status={s} aria-label={STATUS[s].term}>{STATUS[s].icon}</span>
                </Tip>
              ) : null,
            )}
            {card.attached_tool_name && (
              <Tip term="Pokémon Tool" meaning={`Holds ${card.attached_tool_name}.`}>
                <span aria-label="Tool">🔧</span>
              </Tip>
            )}
            {card.ability_name && (
              <Tip term="Ability" meaning={`${card.ability_name}: ${card.ability_text ?? ''}`}>
                <span aria-label="Ability">✦</span>
              </Tip>
            )}
          </div>
          <div className="relative mt-0.5"><EnergyPips types={card.attached_energy ?? []} /></div>
        </>
      ) : (
        <>
          <div className="relative text-[11px] font-bold leading-tight text-white">{card.name}</div>
          {kind && <div className="relative mt-auto text-[10px] uppercase tracking-wide text-gray-300">{kind}</div>}
          {!kind && card.pokemon_type && <div className="relative mt-auto"><Pip type={card.pokemon_type} /></div>}
        </>
      )}
      {hover && text && !covered && (
        <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-[70] mb-1 w-56 -translate-x-1/2 whitespace-pre-wrap rounded bg-gray-900 px-2 py-1 text-xs text-gray-100 shadow-lg ring-1 ring-gray-700">
          {text}
        </span>
      )}
      {floater && (
        <motion.span
          key={floater.id}
          aria-hidden="true"
          data-floater=""
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -28 }}
          transition={{ duration: 0.9 }}
          className="pointer-events-none absolute inset-x-0 top-1/3 z-[60] text-center text-lg font-black text-red-300 drop-shadow"
        >
          {floater.text}
        </motion.span>
      )}
    </div>
  );
});
