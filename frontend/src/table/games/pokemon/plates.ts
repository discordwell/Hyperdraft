/** What a plate on the Active's card says under the pointer or a held finger: what the attack does to whom, from what to what, what it lacks, and how its number came to be. */
import type { Who } from '../../types';
import type { Card, Strike, Type } from './types';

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
