/** How the page speaks of Kindling: a step in the log, a card's words, what a choice is called. */
import type { About } from '../../module';
import type { Move, Step } from '../../types';
import { LIGHT_WORDS } from './signs';
import { valueAt } from '../../kit/compare';
import type { Card, KinBoard, Need } from './types';

export const TERMS: Readonly<Record<string, string>> = {
  feed: 'Burn a card from your hand, or a ghost from either side, at a creature: its lights stay in that creature.',
  grow: 'A creature that holds all the lights a shadow wants can step into it. Not in the turn it came, and once a turn.',
  haunt: 'What a ghost leaves for good with the creature that eats it.',
  asleep: 'It cannot attack or step back on its next turn.',
  held: 'It cannot step back on its next turn.',
  burns: 'It takes this much at the end of each of its own turns.',
  guard: 'It takes this much less from each attack until its next turn.',
};

const and = (xs: Need[]) => {
  const n = new Map<Need, number>();
  for (const x of xs) n.set(x, (n.get(x) ?? 0) + 1);
  const said = [...n].map(([x, k]) => (k === 1 ? LIGHT_WORDS[x] : x === 'any' ? `any ${k} lights` : `${k} ${LIGHT_WORDS[x]}`));
  return said.length > 1 ? `${said.slice(0, -1).join(', ')} and ${said[said.length - 1]}` : said[0] ?? '';
};

/** What a card does, each power and each attack on a line of its own. */
function apart(card: Card): string {
  let text = card.text;
  for (const p of card.powers ?? []) text = text.replace(p, `${p}\n`);
  for (const a of card.attacks ?? []) text = text.replace(`${a.name} (`, `\n${a.name} (`);
  return text.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
}

export function about(card: Card, _id: string, board: KinBoard): About {
  const lines: string[] = [];
  if (card.text) lines.push(apart(card));
  if (card.kind === 'creature') {
    const into = (card.can_become?.map((b) => b.form) ?? card.grows_into ?? []).map((f) => board.cards[f]).filter((f) => f?.needs);
    if (into.length) lines.push(`Grows into ${into.map((f) => `${f.name} with ${and(f.needs!)}`).join(', or into ')}.`);
    if (card.haunts?.length) lines.push(...card.haunts.map((h) => `${h.name}: ${h.text}`));
  }
  const kind = card.kind === 'creature' ? `A ${card.size} creature` : card.kind === 'ghost' ? 'A ghost' : card.kind === 'place' ? 'A place, for both sides' : 'A charm';
  const gives = card.lights ? '' : card.gives?.length ? `. Fed, it gives ${and(card.gives)}` : '';
  return { text: lines.join('\n'), line: `${kind}${gives}`, wiki: card.form ? `card-${card.form}` : undefined };
}

export const modeName = (move: Move, board: KinBoard) => {
  if (move.kind === 'attack') {
    const a = move.source ? board.cards[move.source]?.attacks?.[move.modes[0] ?? 0] : undefined;
    return a ? `${a.name}, ${a.damage ?? '?'} damage` : undefined;
  }
  return move.label.includes(': ') ? move.label.slice(move.label.indexOf(': ') + 2) : undefined;
};

const VERBS: Record<string, string> = { Lay: 'lays', Feed: 'feeds', Play: 'plays', Take: 'takes', Begin: 'begins', End: 'ends' };
export function tell(step: Step<KinBoard>, before: KinBoard): string {
  const name = (id: string | null) => (id ? before.cards[id]?.name ?? step.board.cards[id]?.name ?? 'a card' : 'a card');
  if (step.kind === 'end_turn') return 'ends the turn';
  if (step.kind === 'grow') {
    const form = step.placement?.replace(/^form_/, '') ?? '';
    return `turns ${name(step.source)} into ${step.board.cards[form]?.name ?? before.cards[form]?.name ?? step.board.cards[step.source ?? '']?.name}`;
  }
  if (step.kind === 'attack') {
    const on = step.targets[0];
    const was = on ? valueAt(before, `${on}.health`) : undefined;
    const now = on ? valueAt(step.board, `${on}.health`) : undefined;
    const blow = !on ? ' and puts out a candle' : typeof was === 'number' && typeof now === 'number' ? ` for ${Math.max(0, was - now)}` : ', which falls';
    return `attacks ${on ? `${name(on)} ` : ''}with ${name(step.source)}${blow}`;
  }
  if (step.kind === 'step' || step.kind === 'promote') return `brings ${name(step.source)} to the front`;
  if (step.kind === 'power') return `uses ${name(step.source)}: ${step.label.replace(/^[^:]*: /, '')}`;
  const [first, ...rest] = step.label.split(' ');
  return VERBS[first] ? `${VERBS[first]} ${rest.join(' ')}` : step.label;
}
