/** How the page speaks of Kindling: a step in the log, a card's words, what a choice is called. */
import type { About } from '../../module';
import type { Move, Step } from '../../types';
import { slug } from '../../kit/Inspect';
import { signOf } from './signs';
import { MARKS, type Card, type KinBoard, type Need, type Told } from './types';

export const TERMS: Readonly<Record<string, string>> = {
  feed: 'Burn a card from your hand, or a ghost from either side, at a creature: its lights stay in that creature.',
  grow: 'A creature that holds all the lights a shadow wants can step into it. Not in the turn it came, and once a turn.',
  candle: 'Each side begins with six. When a creature falls, one, two or three of its side’s go out: the larger it was, the more. A side with none left has lost.',
  haunt: 'What a ghost leaves for good with the creature that eats it.',
  asleep: 'It cannot attack, step back or use a power on its next turn, unless it grows.',
  held: 'It cannot step back on its next turn.',
  burns: 'It takes this much at the end of each of its own turns.',
  guard: 'It takes this much less from each attack until its next turn.',
};

/** "2 ember, 1 of any", which `signs` draws. */
const lit = (xs: Need[]) => [...new Set(xs)].map((x) => `${xs.filter((y) => y === x).length} ${x === 'any' ? 'of any' : x}`).join(', ');

/** What a card does, each power and each attack on a line of its own. */
function apart(card: Card): string {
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
  const kind = card.kind === 'creature' ? `A ${card.size} creature` : card.kind === 'ghost' ? 'A ghost' : card.kind === 'place' ? 'A place, for both sides' : 'A charm';
  if (!card.lights && card.gives?.length && card.kind !== 'ghost') lines.push(`Fed, it gives ${lit(card.gives)}.`);
  return { text: lines.join('\n'), line: kind, wiki: `card-src-cards-kindling-cards-${slug(card.kind === 'ghost' ? card.name.replace(/^Ghost of /, '') : card.name)}` };
}

/** The form a move turns a creature into: a move's id ends with it. */
export const formOf = (move: Move): string | undefined => (move.kind === 'play' && move.modes.length ? move.id.split(':').pop() : undefined);

const VERBS: Record<string, string> = { Lay: 'lays', Feed: 'feeds', Play: 'plays', Take: 'takes', Begin: 'begins', End: 'ends' };
export function tell(step: Step<KinBoard>, before: KinBoard): string {
  const name = (id: string | null) => (id ? before.cards[id]?.name ?? step.board.cards[id]?.name ?? 'a card' : 'a card');
  // A move is worded for the side that makes it: "their" is whoever it plays against.
  const said = step.label.replace(/ \(copy \d+\)/g, '');
  const label = step.by === 'foe' ? said.replace(/\btheir (ghost of )?/g, (_, ghost) => (ghost ? 'an enemy ghost of ' : 'the enemy ')) : said;
  if (step.kind === 'end_turn') return 'ends the turn';
  if (step.kind === 'grow') {
    const form = step.placement?.replace(/^form_/, '') ?? '';
    return `turns ${name(step.source)} into ${step.board.cards[form]?.name ?? before.cards[form]?.name ?? step.board.cards[step.source ?? '']?.name}`;
  }
  if (step.kind === 'attack') {
    const on = step.placement ? null : step.targets[0];
    if (!on) return `attacks the empty front with ${name(step.source)} and puts out a candle`;
    const told = step.beats as unknown as Told[];
    if (told.some((b) => b.kind === 'fall' && b.id === on)) return `brings down ${name(on)} with ${name(step.source)}`;
    const until = told.findIndex((b) => b.kind === 'turn'); // what heals as the next turn begins is no part of the blow
    const blow = told.slice(0, until < 0 ? undefined : until).reduce((n, b) => n + (b.kind === 'hurt' && b.id === on ? b.n ?? 0 : 0), 0);
    return `attacks ${name(on)} with ${name(step.source)} for ${blow}`;
  }
  if (step.kind === 'step' || step.kind === 'promote') return `brings ${name(step.source)} to the front`;
  if (step.kind === 'power') return `uses ${label}`;
  const [first, ...rest] = label.split(' ');
  return `${VERBS[first] ?? first.toLowerCase()} ${rest.join(' ')}`; // it follows a side's name
}
