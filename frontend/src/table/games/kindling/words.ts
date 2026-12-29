/** How the page speaks of Kindling: a step in the log, a card's words, what a choice is called. */
import type { About } from '../../module';
import type { Beat, Move, Step } from '../../types';
import { slug } from '../../kit/Inspect';
import { toReader } from '../../kit/sides';
import { signOf } from './signs';
import { MARKS, type Card, type KinBoard, type Need, type Told } from './types';

/** Said at the question who comes to the front as well: cards speak of it, and nothing on the table told what it costs (2026-12-27). */
export const STEP = 'Once a turn the one in front changes places with one from the bench. A grown one leaves its newest light behind by that, a vast one two.';
export const TERMS: Readonly<Record<string, string>> = {
  feed: 'Burn a card from your hand, or a ghost from either side, at a creature: its lights stay in that creature.',
  grow: 'A creature that holds all the lights a shadow wants can step into it. Not in the turn it came, and once a turn.',
  candle: 'Each side begins with six. When one of its creatures falls, a small one puts out 1, a grown one 2, a vast one 3. A side with none left has lost.',
  ghost: 'What is left on the table of a creature that fell. Either side may feed it to one of its own instead of a card.',
  'step back': STEP, 'steps back': STEP,
  haunt: 'What a ghost leaves for good with the creature it is fed to.',
  asleep: 'It cannot attack, step back or use a power on its next turn, unless it grows.',
  held: 'It cannot step back on its next turn.',
  burns: 'It takes this much at the end of its own turn, and one less each turn after that, until it leaves the front.',
  guard: 'It takes this much less from each attack until its next turn.',
  light: 'What a fed card leaves in a creature: a sign in one of its cups. Forms and attacks ask for them.', lights: 'What fed cards leave in a creature: the signs in its cups. Forms and attacks ask for them.',
};

/** "2 ember, 1 of any", which `signs` draws. */
const lit = (xs: Need[]) => [...new Set(xs)].map((x) => `${xs.filter((y) => y === x).length} ${x === 'any' ? 'of any' : x}`).join(', ');

/** What a card does, each power and each attack on a line of its own; one of theirs in the words of who reads it from here. */
function apart(card: Card): string {
  if (card.across) return toReader(card)!;
  let text = card.text;
  for (const p of card.powers ?? []) text = text.replace(p, `${p}\n`);
  for (const a of card.attacks ?? []) text = text.replace(`${a.name} (`, `\n${a.name} (`);
  return text.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
}

export function about(card: Card, _id: string, board: KinBoard): About {
  const lines: string[] = MARKS.flatMap((m) => (card.marks?.[m] ? [`${signOf(m)} ${card.marks[m]}`] : []));
  if (card.text && (card.kind === 'ghost' || (card.gives?.length ?? 0) < 2)) lines.push(apart(card)); // a crystal is told by its lights
  if (card.kind === 'creature') {
    const into = (card.can_become?.map((b) => b.form) ?? card.grows_into ?? []).map((f) => board.cards[f]).filter((f) => f?.needs);
    if (into.length) lines.push(`Grows into ${into.map((f) => `${f.name} with ${lit(f.needs!)}`).join(', or into ')}.`);
    if (card.haunts?.length) lines.push(...card.haunts.map((h) => `${h.name}: ${h.text}`));
  }
  const kind = card.kind === 'creature' ? `A ${card.size} creature` : card.kind === 'ghost' ? 'A ghost' : card.kind === 'place' ? 'A place, for both sides' : (card.gives?.length ?? 0) > 1 ? 'A crystal' : 'A charm'; // as the wiki calls it
  if (!card.lights && card.gives?.length && card.kind !== 'ghost') lines.push(`Fed, it gives ${lit(card.gives)}.`);
  // One on the table that is used is told by the power it uses, and not with its whole page, for a second and a half over your candles (2026-12-29).
  const uses = card.lights && !card.came_this_turn ? /Once a turn: [^.]*\./.exec(toReader(card) ?? '')?.[0] : undefined;
  return { text: lines.join('\n'), ...(uses && { announced: uses }), line: kind, wiki: `card-src-cards-kindling-cards-${slug(card.kind === 'ghost' ? card.name.replace(/^Ghost of /, '') : card.name)}` };
}

const until = (told: Told[]): Told[] => { const next = told.findIndex((b) => b.kind === 'turn'); return next < 0 ? told : told.slice(0, next); }; // what hurts or heals as the next turn begins is no part of the blow
/** Whom an attack struck, whoever it was sent at first, and what it took of each. With nobody hurt it is still told at whom it went. */
function struck(step: Step<KinBoard>): Map<string, number> {
  const on = step.placement ? undefined : step.targets[0], took = new Map(on ? [[on, 0]] : []);
  if (step.kind === 'attack') for (const b of until(step.beats as unknown as Told[])) if (b.kind === 'hurt' && b.id && b.by === step.source) took.set(b.id, (took.get(b.id) ?? 0) + (b.n ?? 0));
  return took;
}
/** "Rattle, Sip and Munch"; of two alike the second is another one. */
function together(names: string[]): string {
  const all = names.map((n, i) => (names.indexOf(n) < i ? `another ${n}` : n)), last = all.pop();
  return all.length ? `${all.join(', ')} and ${last}` : last ?? '';
}

/** What else a move did, for the log: a short sentence for each thing the move's own line does not say, and null for all others. `came`: how many cards were drawn. */
export function inside(b: Told & { came?: number }, step: Step<KinBoard>, board: KinBoard): Pick<Beat, 'says' | 'by'> {
  const name = (id: string | undefined) => (board.cards[id ?? ''] ?? step.board.cards[id ?? ''])?.name ?? 'It', it = name(b.id), n = b.n ?? 0;
  const haunt = (board.cards[b.id ?? ''] ?? step.board.cards[b.id ?? ''])?.haunt?.name;
  const whose = b.who === 'you' ? 'your' : 'their', move = step.kind, on = step.placement ? undefined : step.targets[0], told = move === 'attack' && !!b.id && struck(step).has(b.id); // in the attack's own line
  const sideNow = () => (['you', 'foe'] as const).find((w) => board[w].front === b.id || board[w].bench.includes(b.id ?? ''));
  const said: Record<string, () => string | null | false> = {
    hurt: () => !(told && b.by === step.source) && `${it} takes ${n} damage`,
    heal: () => `${it} heals ${n}`,
    fall: () => !told && `${it} falls`,
    candles: () => (move !== 'attack' || !!on) && `${n === 1 ? 'One' : n} of ${whose} candles ${n === 1 ? 'goes' : 'go'} out`,
    relight: () => `One of ${whose} candles burns again`,
    grow: () => move !== 'grow' && `${it} grows into ${name(b.form)}`,
    shrink: () => `${it} goes back to ${step.board.cards[b.id ?? '']?.name.replace(/^Ghost of /, '') ?? name(b.form)}`, // no board has the smaller form as a card: it is what stands there afterwards, or has fallen there
    front: () => !/^(open|lay|step|promote|alone)$/.test(move) && `${it} comes to the front`,
    light: () => `${it} gains ${lit(b.lights ?? [])}`,
    unlight: () => `${it} loses ${lit(b.lights ?? [])}`,
    dye: () => move !== 'play' && !!b.light && `The newest light of ${it} becomes ${lit([b.light])}`,
    feed: () => move !== 'feed' && `${name(b.to)} is fed ${it}`,
    eat: () => [!/^(feed|power)$/.test(move) && `is fed the ${it.replace(/^G/, 'g')}`, haunt && `has ${haunt} now`].filter(Boolean).join(' and ').replace(/^(?=.)/, `${name(b.to)} `),
    gone: () => `The ${it.replace(/^G/, 'g')} goes out for good`,
    back: () => `${it.replace(/^Ghost of /, '')} comes back to life`,
    swallow: () => `${name(b.by)} swallows ${it}`,
    sleep: () => (sideNow() === step.by ? `${it} sleeps for the rest of this turn` : `${it} falls asleep until its next turn is over`),
    hold: () => `${it} is held`,
    burn: () => `${it} burns for ${n}`,
    guard: () => `Attacks do ${n} less damage to ${it}`,
    rage: () => `${it} does ${n} more damage this turn`,
  };
  if (b.kind === 'draw') return { says: `draws ${b.came === 1 ? 'a card' : `${b.came} cards`}${b.gave ? ` through ${name(b.gave)}` : b.lost ? ` for losing ${name(b.lost).replace(/^Ghost of /, '')}` : ''}`, by: b.who };
  // Nothing was to be taken, and nothing said so (a new player, 2026-12-29).
  if (b.kind === 'none') return { says: `finds no creature in the top ${n === 1 ? 'card' : `${n} cards`} of ${b.who === 'you' ? 'your' : 'their'} deck`, by: b.who };
  return { says: said[b.kind]?.() || null };
}

/** The form a move turns a creature into: a move's id ends with it. */
export const formOf = (move: Move): string | undefined => (move.kind === 'play' && move.modes.length ? move.id.split(':').pop() : undefined);

const VERBS: Record<string, string> = { Lay: 'lays', Feed: 'feeds', Play: 'plays', Take: 'takes', Begin: 'begins', End: 'ends' };
export function tell(step: Step<KinBoard>, before: KinBoard): string {
  const name = (id: string | null) => (id ? before.cards[id]?.name ?? step.board.cards[id]?.name ?? 'a card' : 'a card');
  // A move is worded for the side that makes it: "their" is whoever it plays against, and in a move of the foe's that is the reader.
  const said = step.label.replace(/ \(copy \d+\)/g, '').replace(/\(((?:\d+ )?(?:ember|rain|leaf|sun|moon)(?:(?:, | and )(?:\d+ )?(?:ember|rain|leaf|sun|moon))*)\)/g, (_, all: string) => `(${all.split(/, | and /).map((l) => (/^\d/.test(l) ? l : `1 ${l}`)).join(', ')})`); // drawn, all of them or none
  const label = step.by === 'foe' ? said.replace(/\btheir\b/g, 'your') : said;
  if (step.kind === 'end_turn') return 'ends the turn';
  if (step.kind === 'grow') {
    const form = step.placement?.replace(/^form_/, '') ?? '';
    return `${before.cards[step.source ?? '']?.asleep ? 'wakes' : 'turns'} ${name(step.source)}${before.cards[step.source ?? '']?.asleep ? ' and turns it' : ''} into ${step.board.cards[form]?.name ?? before.cards[form]?.name ?? step.board.cards[step.source ?? '']?.name}`;
  }
  if (step.kind === 'attack') {
    const on = step.placement ? null : step.targets[0];
    if (!on) return `attacks the empty front with ${name(step.source)} and puts out a candle`;
    const took = struck(step), fallen = new Set(until(step.beats as unknown as Told[]).flatMap((b) => (b.kind === 'fall' && b.id ? [b.id] : [])));
    const names = (ids: string[]) => together(ids.map(name)), fell = [...took.keys()].filter((id) => fallen.has(id)), stand = [...took.keys()].filter((id) => !fallen.has(id));
    const by = `with ${name(step.source)}`, blows = [...new Set(stand.map((id) => took.get(id)!))].map((n) => [n, names(stand.filter((id) => took.get(id) === n))] as const);
    if (fell.length) return `brings down ${names(fell)}${blows.length ? ` and deals ${blows.map(([n, whom]) => `${n} to ${whom}`).join(' and ')}` : ''} ${by}`;
    return blows.length === 1 ? `attacks ${blows[0][1]} ${by} for ${blows[0][0]}` : `attacks ${blows.map(([n, whom]) => `${whom} for ${n}`).join(' and ')} ${by}`;
  }
  if (step.kind === 'step' || step.kind === 'promote' || (step.kind === 'alone' && step.placement)) return `brings ${name(step.source)} to the front`;
  if (step.kind === 'power') return `uses ${label}`;
  if (step.kind === 'alone' && step.by === 'you') return `takes ${name(step.source)}, the only one there was to take`;
  const [first, ...rest] = label.split(' '); // also of a card that was the only one to take, and came by itself
  return `${VERBS[first] ?? first.toLowerCase()} ${rest.join(' ')}`; // it follows a side's name
}
