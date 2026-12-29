/**
 * What the signs of a Pokémon say, in the words of the cards. A plate on the Active's card says under the pointer or a held finger: what the attack does to whom, from what to what, what it lacks, and how its number came to be.
 */
import { TERMS } from './terms';
import type { Who } from '../../types';
import type { Card, PokemonBoard, Strike, Type } from './types';

/** "2 Fire Energy", "1 Fire Energy and 1 of any kind". */
function lacking(missing: readonly Type[]): string {
  const many = (type: Type) => missing.filter((t) => t === type).length;
  const named = [...new Set(missing)].filter((t) => t !== 'Colorless').map((t) => `${many(t)} ${t} Energy`), any = many('Colorless');
  if (!named.length) return `${any} Energy more, of any kind`;
  return `${named.join(' and ')} more${any ? `, and ${any} of any kind` : ''}`;
}

/** From what to what, never torn apart at the end of a line. */
const hp = (n: number, then?: number) => (then === undefined ? `${n}\u00a0HP` : `${n}\u00a0→\u00a0${then}\u00a0HP`);
const upTo = (least: number, most: number) => (least === most ? `${most}` : least ? `${least} to ${most}` : `Up to ${most}`);

/** To whom it does what. */
function harm(a: Strike, at: Card | undefined, whose: Who): string {
  const now = a.now ?? 0, most = Math.max(now, a.now_most ?? now), left = at?.hp_left ?? at?.hp ?? 0;
  if (!at) return most ? `${upTo(now, most)} damage.` : '';
  if (a.anywhere && most) return `${upTo(now, most)} damage to any one of ${whose === 'you' ? 'their' : 'your'} Pokémon.`;
  const ends = (told: string) => (!a.knocks_out ? `${told}: ${hp(left, a.leaves ?? left)}.` : `${told}, which has ${hp(left)}: ${most === now ? 'Knocked Out' : 'it can be Knocked Out'}.`);
  if (a.counters && !most) return ends(`${a.counters / 10} damage counters on ${at.name}`);
  if (a.nothing) return `0 damage: ${a.nothing}.`;
  if (!most) return '';
  if (most > now) return a.knocks_out ? ends(`${upTo(now, most)} damage to ${at.name}`) : `${upTo(now, most)} damage to ${at.name}, which has ${hp(left)}.`;
  return ends(a.attacks_twice ? `${now} damage, and ${now} again, to ${at.name}` : `${now} damage to ${at.name}`);
}

/** Why the number is another than the one that is printed. */
function made(a: Strike, by: Card, at: Card | undefined): string {
  const why = a.weakness ? `${at?.name} is weak to ${by.type}` : '', of = a.made_of;
  if (!of) return why && `Doubled: ${why}.`;
  const sum = [`${of.from}`, ...of.adds.map(({ name, n }) => `${n} (${name})`)].join(' + '), so = [of.doubled && 'doubled', of.resisted && `${of.resisted} less`].filter(Boolean).join(', ');
  if (so) return `${sum}, ${so}: ${of.resisted ? `${at?.name} resists ${by.type}` : why}.`;
  return of.adds.length ? `${sum}.` : '';
}

const printed = (a: Strike) => (a.counters ? '' : a.text); // seven damage counters are said already

export function strikeSays(a: Strike, by: Card, at: Card | undefined, whose: Who): string {
  const lacks = a.paid === false && Array.isArray(a.missing) && a.missing.length ? `Needs ${lacking(a.missing)}.` : '', not = a.cannot ? `${a.cannot}.` : '';
  const does = harm(a, at, whose), first = [not, lacks, does && (lacks ? `Then ${does[0].toLowerCase()}${does.slice(1)}` : not ? `Otherwise ${does[0].toLowerCase()}${does.slice(1)}` : does)].filter(Boolean).join(' ');
  const tails = by.hurts_itself_on_tails && does ? `${by.name} is Confused.` : ''; // the word says the rest
  return [first, made(a, by, at), tails, printed(a)].filter(Boolean).join('\n');
}

/** An Ability: why it cannot be used, and what is printed. */
export function abilitySays(by: Card, whyNot: string | null | undefined): string {
  const why = by.ability_silenced ? `${by.silenced_by ?? 'Another Pokémon'} takes this Ability away` : whyNot ?? (by.ability_used ? 'Used this turn' : '');
  return [why && `${why}.`, by.ability?.text].filter(Boolean).join('\n');
}

const listed = (all: readonly string[]) => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`);

/** A Tool by its name, and whether it does anything where it lies. */
export const toolSays = ({ name, text, idle }: NonNullable<Card['tool']>): string => `${name}: ${text}${idle ? `\n${idle}: it does nothing here.` : ''}`;

/** What another card has laid on it until a turn is over: the words of the server's board, the name of its sign, and what it says. */
export const MARKS: Readonly<Record<string, { name: string; says: string }>> = {
  "Can't attack": { name: "Can't attack", says: "It can't attack" },
  "Can't retreat": { name: "Can't retreat", says: "It can't retreat" },
  'Attacks and retreat cost 1 more': { name: '1 Energy more', says: 'Its attacks and its retreat each cost 1 Energy more' },
};
export const markSays = (note: string, card: Card, board: PokemonBoard): string => `${MARKS[note]?.says ?? note} ${board.whose_turn === card.side && (note !== "Can't attack" || card.attacks?.some((a) => a.cannot)) ? 'this turn' : 'in its next turn'}.`; // it had just attacked, and "this turn" was over for it (2026-12-29)

export const worthSays = (prizes: number): string => `When it is Knocked Out, the other side takes ${prizes} Prize cards.`;

/** What a Pokémon has on it now: its Energy, its Tool, and what holds it back. */
export function onIt(card: Card, board: PokemonBoard): string {
  if (!card.place) return '';
  const energy = (card.energy ?? []).map((e) => e.type), kinds = [...new Set(energy)].map((t) => `${energy.filter((o) => o === t).length} ${t} Energy`);
  return [
    kinds.length && `On it: ${listed(kinds)}.`,
    card.tool && toolSays(card.tool),
    card.conditions?.length && `It is ${listed(card.conditions)}.`,
    ...(card.notes ?? []).map((n) => markSays(n, card, board)),
    card.ability_silenced ? `${card.silenced_by ?? 'Another Pokémon'} takes its Ability away.` : card.ability_used && 'Its Ability is used this turn.',
  ].filter(Boolean).join('\n');
}

export const conditionSays = (name: string): string => TERMS[name] ?? '';

const BEADS: Record<Type, string> = { Colorless: 'any', Fire: 'fire', Water: 'water', Grass: 'grass', Lightning: 'bolt', Psychic: 'mind', Darkness: 'dark', Fighting: 'fist', Metal: 'metal', Dragon: 'dragon' };
/** The Energy that an attack needs, in the signs of `manual.tsx`: that also tells it from an Ability, as on the card. */
const price = (a: Strike): string => a.cost.map((type) => `{${BEADS[type]}}`).join('');

/** What a card does, for who reads it: every attack with its damage, and a Pokémon in play with the Hit Points it has left. */
export function cardSays(card: Card): { line: string; text: string } {
  const isMon = card.kind === 'Pokémon', prizes = card.prizes ?? 1;
  const life = card.hp && (card.hp_left !== undefined && card.hp_left !== card.hp ? `${card.hp_left} of ${card.hp} HP` : `${card.hp} HP`);
  return {
    line: [card.stage, isMon ? card.type : card.kind, isMon && life].filter(Boolean).join(' · '),
    text: [
      card.ability && `{power:${card.ability.name}} ${card.ability.text}`,
      ...(card.attacks ?? []).map((a) => [a, a.printed ?? a.damage] as const).map(([a, n]) => `${price(a)} ${a.name}${n ? ` ${n}` : ''}${a.text ? `: ${a.text}` : '.'}`), // only one in play has both: `damage` is then what it does now
      !isMon && card.text,
      prizes > 1 && worthSays(prizes),
      [card.weakness && `Weak to ${card.weakness}.`, card.resistance && `Resists ${card.resistance}.`, isMon && (card.retreat ? `Retreats for ${card.retreat} Energy.` : 'Retreats for nothing.')].filter(Boolean).join(' '),
    ].filter(Boolean).join('\n'),
  };
}
