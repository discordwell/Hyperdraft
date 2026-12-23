/** What the server's beats come to on the table: what each one leaves on the board, and which are worth a moment of their own. */
import type { Beat, Step, Who } from '../../types';
import { DEPTH_NAMES, sideOf, type Card, type DepthsBoard } from './board';
import type { How } from './scene/stage';

export type Happens = 'fire' | 'run' | 'strike' | 'guard' | 'hurt' | 'mend' | 'sunk' | 'found' | 'load' | 'mine' | 'light' | 'moves' | 'enter';

/** A beat of Depths: `from` and `to` are boats. The frame's own lines and lunges are not used: the water shows it. */
export interface DepthsBeat extends Beat {
  kind: Happens;
  from?: string;
  to?: string;
  n?: number;
  /** A guard fires back. */
  back?: boolean;
  /** A card strikes: how it looks, the boats it goes out from, everything it hits, and whose it is. */
  how?: How;
  sources?: string[];
  hits?: string[];
  whose?: Who;
}

/** What each card that does damage without a torpedo looks like. */
const BLOWS: Record<string, How> = {
  'Charge Pattern': 'charges', 'Hunter-Killer': 'charges', 'Heavy Torpedo': 'heavy', Hammerhead: 'heavy', 'Ditching Run': 'dive', 'Black Sea Doctrine': 'volley',
};

const QUIET = new Set(['enter', 'moves']);

export function beat(raw: Record<string, unknown>, board: DepthsBoard, step: Step<DepthsBoard>): DepthsBeat | null {
  const kind = raw.kind as Happens;
  const id = raw.target as string;
  const now: Card | undefined = board.cards[id];
  const then: Card | undefined = step.board.cards[id];
  const called = now?.name ?? then?.name ?? 'A boat';
  // What you did yourself is where you put it already; it only waits for its turn when more comes of it.
  if (step.by === 'you' && QUIET.has(kind) && !step.beats.some((b) => !QUIET.has(b.kind) && b.kind !== 'draw' && b.kind !== 'charge')) return null;
  /** The boat as the step leaves it, but as hurt as it is now. */
  const turnedUp = (): Record<string, unknown> => (then && typeof then.depth === 'number'
    ? { [id]: { ...then, damage: now?.damage ?? 0, ...(typeof then.hull === 'number' ? { left: then.hull - (now?.damage ?? 0) } : {}) } } : now ? { [id]: { ...now, seen: true } } : {});
  switch (kind) {
    case 'fire': {
      const from = raw.source as string;
      const seen = step.board.cards[from]?.seen;
      return { kind, from, to: id, set: { [`${from}.loaded`]: false, ...(seen ? { [`${from}.seen`]: true } : {}) } };
    }
    case 'strike': {
      const card = raw.card as string;
      const hits = raw.targets as string[];
      const sources = raw.sources as string[];
      const whose = sideOf(board, hits[0]) === 'you' ? 'foe' : 'you';
      const how = BLOWS[card] ?? 'pressure';
      const boats = board[whose].boats;
      return { kind, from: sources[0], to: hits[0], hits, sources, whose, how, says: step.kind === 'play' ? null : `${card} strikes`, ...(how === 'dive' ? { set: { [`${whose}.boats`]: boats.filter((b) => !sources.includes(b)) } } : {}) };
    }
    case 'run':
      return { kind, from: raw.source as string, to: id };
    case 'guard': {
      const by = raw.source as string;
      const me = board.cards[by];
      const later = step.board.cards[by];
      const back = step.beats.some((b) => b.kind === 'hurt' && b.target === id);
      return { kind, from: by, to: id, back, set: { [by]: { ...(later && typeof later.depth === 'number' ? { ...later, damage: me?.damage, left: (later.hull ?? 0) - (me?.damage ?? 0) } : me), seen: true } } };
    }
    case 'hurt':
    case 'mend': {
      if (!now) return null;
      const n = (raw.n as number) * (kind === 'hurt' ? 1 : -1);
      const set: Record<string, unknown> = { [`${id}.damage`]: (now.damage ?? 0) + n };
      if (typeof now.left === 'number') set[`${id}.left`] = Math.max(0, now.left - n);
      return { kind, to: id, n: Math.abs(n), good: kind === 'mend', set, says: `${called} ${kind === 'hurt' ? 'takes' : 'is mended by'} ${Math.abs(n)}${kind === 'hurt' ? ' damage' : ''}` };
    }
    case 'sunk': {
      if (step.beats.some((b) => b.kind === 'strike' && BLOWS[b.card as string] === 'dive' && (b.sources as string[]).includes(id))) return null; // it goes down in the enemy's side
      const side = board.you.boats.includes(id) ? 'you' : 'foe';
      const boats = board[side].boats;
      return { kind, to: id, ...(now?.flagship ? { lasts: 7 } : {}), says: `${(raw.card as string) ?? now?.name} sinks`, set: now?.flagship ? {} : { [`${side}.boats`]: boats.filter((b) => b !== id) } };
    }
    case 'found':
      return { kind, to: id, set: turnedUp(), says: `${then?.name ?? called} is found` };
    case 'load':
      return { kind, to: id, words: 'Loaded', targets: [id], says: `${called} is loaded again`, good: true, set: { [`${id}.loaded`]: true } };
    case 'mine':
      return { kind, to: raw.by as string, from: id };
    case 'light': {
      const cards = { ...board.cards };
      for (const [k, c] of Object.entries(step.board.cards)) {
        if (typeof c.depth === 'number' && cards[k]?.depth === c.depth && c.seen && !cards[k].seen) cards[k] = { ...c, damage: cards[k].damage, ...(typeof c.hull === 'number' ? { left: c.hull - (cards[k].damage ?? 0) } : {}) };
      }
      const to = `${step.board.light ? '' : 'the '}${DEPTH_NAMES[step.board.light]}`;
      return { kind, says: `The light ${step.board.light < board.light ? 'goes back up' : 'sinks'} to ${to}`, set: { light: step.board.light, light_sinks_in: step.board.light_sinks_in, depths: step.board.depths, cards } };
    }
    case 'moves': {
      if (!now) return null;
      const depth = raw.depth as number;
      return { kind, to: id, set: then?.depth === depth ? turnedUp() : { [`${id}.depth`]: depth } };
    }
    case 'enter': {
      if (!then || typeof then.depth !== 'number') return null;
      const side = step.board.you.boats.includes(id) ? 'you' : 'foe';
      const boats = board[side].boats;
      const says = id === step.source ? null : `${then.name} is launched`;
      return { kind, to: id, says, set: { [`${side}.boats`]: boats.includes(id) ? boats : [...boats, id], ...(side === 'you' ? { 'you.hand': board.you.hand.filter((c) => c !== id) } : {}), cards: { ...board.cards, [id]: { ...then, damage: 0, ...(typeof then.hull === 'number' ? { left: then.hull } : {}) } } } };
    }
    default:
      return null;
  }
}

const VERBS: Record<string, string> = { Launch: 'launches', Play: 'plays', Look: 'looks', End: 'ends', Let: 'lets' };
/** A step from its verb on, made of the table's own label. */
export function tell(step: Step<DepthsBoard>): string {
  const said = step.kind === 'fire' ? step.label.replace(/: \d+ damage .*?\)( unless it is guarded)?/, '') : step.label; // what came of it follows, line by line
  const boat = /^(?:Your |Their )?(.+?) (fires|dives|rises|guards)\b(.*)$/s.exec(said);
  if (boat && ['fire', 'dive', 'rise', 'guard'].includes(step.kind)) {
    const [, name, verb, rest] = boat;
    const who = name.replace(/^Contact/, 'contact');
    if (verb === 'guards') return `guards with ${who}${rest}`;
    return `${verb === 'rises' ? 'raises' : verb} ${who}${rest}`;
  }
  return said.replace(/^\w+/, (verb) => VERBS[verb] ?? verb);
}
