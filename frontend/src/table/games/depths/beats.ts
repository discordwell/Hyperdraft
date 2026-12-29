/** What the server's beats come to on the table: what each one leaves on the board, and which are worth a moment of their own. */
import type { Beat, Step, Who } from '../../types';
import { DEPTH_NAMES, sideOf, type Card, type DepthsBoard } from './board-state';
import type { Blow, How, Into } from './scene/stage';

export type Happens = 'turns' | 'goes' | 'fire' | 'run' | 'strike' | 'guard' | 'hurt' | 'mend' | 'sunk' | 'found' | 'load' | 'mine' | 'light' | 'moves' | 'enter';

/** A beat of Depths: `from` and `to` are boats. The frame's own lines and lunges are not used: the water shows it. */
export interface DepthsBeat extends Beat {
  kind: Happens;
  from?: string;
  to?: string;
  n?: number;
  /** The card that goes to `to`, or to somewhere else on the table, before it does anything. */
  card?: string;
  into?: Into;
  /** The name of the card that strikes. */
  strikes?: string;
  /** A card strikes: how it looks, the boats it goes out from, everything it hits, and whose it is. */
  how?: How;
  sources?: string[];
  hits?: string[];
  whose?: Who;
  /** What the one that is on its way does when it gets there, to each it hits. */
  blows?: Record<string, Blow>;
  /** A guard's own torpedo leaves now, so that it is there when its number falls. */
  answer?: { by: string; at: string; blow: Blow };
  /** Who might step in, for all that the one who fires knows. */
  stirs?: string[];
  /** Where an order is laid. */
  depth?: number;
  /** An order after which nobody can guard: it is seen at every boat of theirs. */
  unguards?: boolean;
  /** Theirs, out of their hand, and nobody has seen what it is: the card goes into the water with its back up. */
  unseen?: boolean;
}

type Raw = Record<string, unknown>;
/** What the next number that falls on this boat will be, seen from this beat. */
function blowOn(step: Step<DepthsBoard>, from: Raw, id: string, was: number | undefined): Blow {
  const rest = step.beats.slice(step.beats.indexOf(from as unknown as Beat) + 1) as unknown as Raw[];
  const hurt = rest.find((b) => b.kind === 'hurt' && b.target === id);
  return { n: Number(hurt?.n ?? 0), sinks: rest.some((b) => b.kind === 'sunk' && b.target === id), was };
}
/** The shot back of a guard goes out with the last thing seen before the shooter is hurt by it. */
function answerAt(step: Step<DepthsBoard>, raw: Raw, board: DepthsBoard): DepthsBeat['answer'] {
  const all = step.beats as unknown as Raw[];
  const guard = all.find((b) => b.kind === 'guard');
  if (!guard) return undefined;
  const at = guard.target as string;
  const hurt = all.findIndex((b, i) => i > all.indexOf(guard) && b.kind === 'hurt' && b.target === at);
  const before = all.slice(0, Math.max(0, hurt)).reverse().find((b) => b.kind === 'guard' || b.kind === 'hurt' || b.kind === 'sunk');
  return before === raw ? { by: guard.source as string, at, blow: blowOn(step, raw, at, board.cards[at]?.left) } : undefined;
}

/** What each card that does damage without a torpedo looks like. */
const BLOWS: Record<string, How> = {
  'Charge Pattern': 'charges', 'Hunter-Killer': 'charges', 'Heavy Torpedo': 'heavy', Hammerhead: 'heavy', 'Ditching Run': 'dive', 'Magnetic Mine': 'dive', 'Black Sea Doctrine': 'volley',
};

/** Barrels that a ship throws have the whole sea to cross; so long they are on their way, against the other beats. */
const THROWN = { you: 1.1, foe: 1.35 };
/** A card strikes the same boat again at once (a dive done twice, the second of two ships that throw): after the first blow the next is
 * on its way soon, and does not take as long. */
const [SOON, AGAIN] = [0.42, 0.78];
const thrown = (strike: Raw): boolean => BLOWS[strike.card as string] === 'charges' && (strike.sources as string[]).length > 0;
function twice(all: Raw[], first: number): boolean {
  const [one, hurt, two] = [all[first], all[first + 1], all[first + 2]];
  return one?.kind === 'strike' && hurt?.kind === 'hurt' && two?.kind === 'strike' && one.card === two.card && (one.targets as string[])[0] === (two.targets as string[])[0]
    && (thrown(two) || (one.sources as string[])[0] === (two.sources as string[])[0]);
}

const QUIET = new Set(['enter', 'moves']);

/** What goes out from the bow, and not from somewhere in the boat. */
const FROM_THE_BOW = new Set(['Periscope Sweep', 'Heavy Torpedo']);
/** What comes down over all the boats of its side, and goes into none. */
const OVER_ALL = 'Whisper Below';
/** What moves the light goes to the sun, also when the light itself does not move by it: after Nightfall in the first rounds only the count of rounds was another, and the
 * card had gone into the Flagship (2026-12-29). */
const LIGHT = new Set(['Nightfall', 'Dawn Sortie']);
/** Where a card does its work: in the boat of its own side that it is for, else in the Flagship, who passes it on. */
function goesTo(step: Step<DepthsBoard>, board: DepthsBoard, by: Who, raw: Raw): { to: string; into: Into } {
  const { flagship, boats } = board[by], has = (kind: string) => step.beats.some((b) => b.kind === kind);
  // What falls out of the sky goes up there, over whom it is for: it went into one's own Flagship and burst there, and she looked hit (2026-12-29).
  const falls = (step.beats as unknown as Raw[]).find((b) => b.kind === 'strike' && BLOWS[b.card as string] === 'charges' && !(b.sources as string[]).length);
  if (falls) return { to: (falls.targets as string[]).find((id) => !board.cards[id]?.flagship) ?? (falls.targets as string[])[0], into: 'sky' };
  const own = step.targets.find((id) => boats.includes(id));
  if (own) return { to: own, into: 'hull' };
  if (raw.card === 'Cold Layer') return { to: flagship, into: 'layer' };
  return { to: flagship, into: step.board[by].standing.includes(raw.source as string) ? 'orders' : has('light') || LIGHT.has(raw.card as string) ? 'sun' : raw.card === 'Star Shell' ? 'sky' : has('charge') ? 'rack' : raw.card === OVER_ALL ? 'over' : FROM_THE_BOW.has(raw.card as string) ? 'bow' : 'hull' };
}
/** For so long a card is on its way, against the other beats. */
const GOES = { you: 0.68, foe: 0.75 };

/** Where somebody might step in, for all you know, your shot takes as long as if they had been asked: so its time never tells that nobody could.
 * As long as they mostly think, and then the way it runs when they have answered. */
const THINKS = 1.42;
/** About a shot that does 1 they think no longer than this (`SMALL` in src/ai/depths/bot.py): nobody waits between one Drone and the next. */
const GLIMPSE = 0.85;
/** Whether the shot that `from` fires, or the one under way, does no more than 1 where it goes. */
const little = (board: DepthsBoard, from?: string, to?: string): boolean => (board.shot?.damage ?? (from && to ? board.cards[from]?.aims?.[to]?.damage : undefined) ?? 2) <= 1;
/** Whether somebody was asked about the shot that runs home now, or might have been for all that the one who fires knows. */
const asked = (board: DepthsBoard, run: Raw): boolean => board.shot !== null || !!board.cards[run.source as string]?.stirs;
const HOME = 1.01;
/** What the one that has stepped in takes is seen for so long, while its own shot runs back. */
const RUNS_BACK = 1.65;
type Shot = Pick<Step<DepthsBoard>, 'by' | 'kind' | 'source' | 'targets' | 'beats' | 'board'>;
/** An aircraft's shot that goes home and does nothing more: of those there are many in a turn, and each does little. */
const buzzes = ({ kind, source, beats, board }: Shot): boolean => kind === 'fire' && !!board.cards[source!]?.keys?.includes('Aircraft')
  && beats.some((b) => b.kind === 'run') && beats.every((b) => /^(fire|run|hurt|charge)$/.test(b.kind));
/** One aircraft fires after another at the same boat: she is off before the last torpedo has struck, and the numbers go down one by one. */
export const swarms = (step: Shot, last: Shot): boolean => step.by === last.by && buzzes(step) && buzzes(last) && step.targets[0] === last.targets[0];
/** Of a shot that is not the first of its turn so much is left, and of the first so much of its blow: half a second from one hit to the next. */
const SWARM: Partial<Record<Happens, number>> = { fire: 0.3, run: 0.75, hurt: 0.25 };
const FIRST: typeof SWARM = { hurt: 0.4 };
/** Their answer goes on with your shot, which is on its way already, and one aircraft with the other: nothing waits before it. */
export const goesOn = (step: Shot, last: Shot): boolean | undefined => (last.kind === 'fire' && /^(let|guard|alone)$/.test(step.kind)) || swarms(step, last) || undefined;

/** A boat that is lost goes down through two depths before anything else begins: from the end of the beat that tells of it on (`FALLS` in scene/stage.ts). */
const DROWNS = 0.62;
export function leaves(step: Pick<Step<DepthsBoard>, 'beats'>, before: DepthsBoard): number {
  const last = step.beats.map((b) => b.kind === 'sunk' && !before.cards[(b as unknown as Raw).target as string]?.flagship).lastIndexOf(true);
  return last < 0 ? 0 : Math.max(0, DROWNS - 0.25 * (step.beats.length - 1 - last));
}

/** What comes of the end of a turn is told by name, and not as "You end the turn": five of 25 were gone and nothing said by what (2026-12-29). */
function whatStrikes(raw: Raw, step: Step<DepthsBoard>): string | null {
  const all = step.beats as unknown as Raw[], last = all.slice(0, all.indexOf(raw) + 1).reverse().find((b) => b.kind === 'mine' || b.kind === 'strike');
  return !last ? null : last.kind === 'mine' || last.card === 'Magnetic Mine' ? 'Magnetic Mine goes off' : `${last.card as string} strikes`;
}

/** One order that strikes again and again (Dive Order with three boats under Crush-Depth Doctrine: six waves in eleven seconds, 2026-12-29) is told in full once, and from then on quicker. */
const [MANY, QUICKER] = [2, 0.5];
/** One of a row is quicker than the one before: the fifth shot of a turn took as long as the first (2026-12-29). It follows from how many were fired and from nothing else, so it
 * tells nothing of who could step in. */
const FASTER = [1, 0.86, 0.76, 0.68, 0.62], SHOTS = /^(fire|let|guard|alone)$/, OF_A_SHOT = new Set<Happens>(['fire', 'run', 'guard', 'hurt']);
function sooner(step: Step<DepthsBoard>, board: DepthsBoard, one: DepthsBeat): number | null {
  if (!SHOTS.test(step.kind) || !OF_A_SHOT.has(one.kind)) return null;
  const nth = board[board.active].shots - (step.kind === 'fire' ? 0 : 1);
  return nth > 0 ? (one.lasts ?? 1) * FASTER[Math.min(nth, FASTER.length - 1)] : null;
}
export function beat(raw: Raw, board: DepthsBoard, step: Step<DepthsBoard>): DepthsBeat | null {
  const made = beatOf(raw, board, step), tells = made && step.kind === 'end' ? whatStrikes(raw, step) : null;
  const one = made && tells ? { ...made, tells } : made;
  const quick = one && sooner(step, board, one);
  const answer = one && answerAt(step, raw, board);
  const strikes = (step.beats as unknown as Raw[]).flatMap((b, i) => (b.kind === 'strike' ? [i] : []));
  if (one && strikes.length > MANY && step.beats.indexOf(raw as unknown as Beat) >= strikes[1] && !one.shows) return { ...one, lasts: (one.lasts ?? 1) * QUICKER };
  if (one && step.by && buzzes(step) && !one.stirs?.length && !board.cards[step.source!]?.stirs) {
    const lasts = (board[step.by].shots > 0 ? SWARM : FIRST)[one.kind];
    if (lasts) return { ...one, lasts };
  }
  return answer || quick ? { ...one!, ...(answer ? { answer } : {}), ...(quick ? { lasts: quick } : {}) } : one;
}

/** Her painting, in a match that was kept before her card came with the news. */
const MINE = 'card/depths/submarine_fleet/sonar_buoy.png';

/** With the Flagship the match is over: while she goes down the light goes to the bottom, and every shape is seen for what it is. */
const lastLight = ({ board: { light, light_sinks_in, depths } }: Step<DepthsBoard>, { you, foe, cards }: DepthsBoard, turnsUp: (boat: string) => Record<string, unknown>): Record<string, unknown> => (
  { light, light_sinks_in, depths, cards: Object.assign({ ...cards }, ...[...you.boats, ...foe.boats].map(turnsUp)) });

/** Those that were found and do something then: what comes of it is told with their card. */
const SURPRISES = new WeakSet<Raw>();
function beatOf(raw: Raw, board: DepthsBoard, step: Step<DepthsBoard>): DepthsBeat | null {
  const kind = raw.kind as Happens;
  const id = raw.target as string;
  const now: Card | undefined = board.cards[id];
  const then: Card | undefined = step.board.cards[id];
  const called = now?.name ?? then?.name ?? 'A boat';
  const all = step.beats as unknown as Raw[], nth = all.indexOf(raw), shown = nth > 0 && SURPRISES.has(all[nth - 1]) ? { shows: all[nth - 1].target as string } : null;
  // What you did yourself is where you put it already; it only waits for its turn when more comes of it.
  if (step.by === 'you' && QUIET.has(kind) && !step.beats.some((b) => !QUIET.has(b.kind) && b.kind !== 'draw' && b.kind !== 'charge')) return null;
  /** The boat as the step leaves it, but as hurt as it is now. */
  const turnsUp = (boat: string): Record<string, unknown> => {
    const [is, was] = [step.board.cards[boat], board.cards[boat]];
    const there = is && typeof is.depth === 'number', damage = was?.damage ?? 0;
    if (!there && !was) return {};
    // One that is gone when the step is over (a Rubber Decoy) is seen for what it was, too: her card lies among the wrecks then.
    return { [boat]: { ...(there ? is : { ...was, ...is, depth: was!.depth, waits: false, seen: true }), damage, ...(typeof is?.hull === 'number' ? { left: is.hull - damage } : {}) } };
  };
  if (raw.kind === 'play') {
    const card = raw.source as string, by = step.by, is = step.board.cards[card];
    if (!by || !is) return null;
    const side = board[by], { to, into } = goesTo(step, board, by, raw), [torpedoes, sonar] = is.price ?? [0, 0];
    return { kind: 'goes', card, to, into, ...(raw.card === 'Saturation Strike' ? { unguards: true } : {}), ...(into === 'layer' ? { depth: is.at ?? 0 } : {}), says: null, targets: [to], acts: by === 'you', down: true, lasts: GOES[by], set: { // it is paid for as it leaves the hand
      [`${by}.torpedoes`]: Math.max(0, side.torpedoes - torpedoes), [`${by}.sonar`]: Math.max(0, side.sonar - sonar),
      ...(by === 'you' ? { 'you.hand': side.hand.filter((id) => id !== card) } : { 'foe.hand_size': side.hand_size - 1 }),
      ...(into === 'orders' || into === 'layer' ? { cards: { ...board.cards, [card]: is }, [`${by}.standing`]: [...side.standing, card] } : {}),
    } };
  }
  switch (kind) {
    case 'fire': {
      const from = raw.source as string;
      const found = !!step.board.cards[from]?.seen && !board.cards[from]?.seen; // it gives itself away: from here on it is the boat it is
      const stirs = Object.keys(board.cards[from]?.aims?.[id]?.guards ?? {});
      const runs = stirs.length > 0 && step.beats.some((b) => b.kind === 'run');
      return { kind, from, to: id, stirs, ...(!stirs.length ? {} : little(board, from, id) ? { lasts: runs ? GLIMPSE : SWARM.fire } : runs ? { lasts: THINKS } : {}), set: { ...(found ? turnsUp(from) : {}), [`${from}.loaded`]: false, ...(runs ? { [`${from}.stirs`]: true } : {}) } };
    }
    case 'strike': {
      const card = raw.card as string;
      const hits = raw.targets as string[];
      const sources = raw.sources as string[];
      const whose = sideOf(board, hits[0]) === 'you' ? 'foe' : 'you';
      const how = BLOWS[card] ?? 'pressure';
      const boats = board[whose].boats;
      return { kind, from: sources[0], to: hits[0], strikes: card, hits, sources, whose, how, blows: Object.fromEntries(hits.map((hit) => [hit, blowOn(step, raw, hit, board.cards[hit]?.left)])), says: step.kind === 'play' ? null : `${card} strikes`, ...(how === 'volley' ? { lasts: 1 + 0.14 * (sources.length - 1) } : { lasts: (thrown(raw) ? THROWN[whose] : 1) * (twice(all, nth - 2) ? AGAIN : 1) }), ...(how === 'dive' ? { set: { [`${whose}.boats`]: boats.filter((b) => !sources.includes(b)) } } : {}) }; // of a volley one after another strikes, and the hull falls with the last
    }
    case 'run':
      return { kind, from: raw.source as string, to: id, blows: { [id]: blowOn(step, raw, id, now?.left) }, ...(asked(board, raw) && little(board, raw.source as string, id) ? { lasts: SWARM.run } : board.cards[raw.source as string]?.stirs ? { lasts: HOME } : {}) };
    case 'guard': {
      const by = raw.source as string;
      const me = board.cards[by];
      const later = step.board.cards[by];
      const comes = later && typeof later.depth === 'number' ? { ...later, damage: me?.damage, left: (later.hull ?? 0) - (me?.damage ?? 0) } : me;
      return { kind, from: by, to: id, blows: { [by]: blowOn(step, raw, by, comes?.left) }, set: { [by]: { ...comes, seen: true } } };
    }
    case 'hurt':
    case 'mend': {
      if (!now) return null;
      const n = (raw.n as number) * (kind === 'hurt' ? 1 : -1);
      const set: Record<string, unknown> = { [`${id}.damage`]: (now.damage ?? 0) + n };
      if (typeof now.left === 'number') set[`${id}.left`] = Math.max(0, now.left - n);
      const back = step.by === 'foe' && step.beats.some((b) => b.kind === 'guard' && b.source === id);
      const ran = all.find((b) => b.kind === 'run'), from = ran?.source as string | undefined; // it was asked about, and did 1
      const passes = ran?.target === id && asked(board, ran) && little(board, from, id) && all.every((b) => /^(fire|run|hurt|charge)$/.test(b.kind as string));
      return { kind, to: id, n: Math.abs(n), good: kind === 'mend', set, ...(passes ? { lasts: SWARM.hurt } : back ? { lasts: RUNS_BACK } : twice(all, nth - 1) ? { lasts: SOON } : {}), says: `${called} ${kind === 'hurt' ? 'takes' : 'is mended by'} ${Math.abs(n)}${kind === 'hurt' ? ' damage' : ''}` };
    }
    case 'sunk': {
      if (step.beats.some((b) => b.kind === 'strike' && BLOWS[b.card as string] === 'dive' && (b.sources as string[]).includes(id))) return null; // it goes down in the enemy's side
      const side = board.you.boats.includes(id) ? 'you' : 'foe';
      const boats = board[side].boats;
      return { kind, to: id, ...(now?.flagship ? { lasts: 7 } : {}), ...shown, says: `${(raw.card as string) ?? now?.name} sinks`, set: now?.flagship ? lastLight(step, board, turnsUp) : { [`${side}.boats`]: boats.filter((b) => b !== id) } };
    }
    case 'found': // where being found does something, her card is held up with its words: a Rubber Decoy took 2 Sonar and was gone, and nothing said why (2026-12-27)
      if (raw.does && now?.kind === 'dark') SURPRISES.add(raw); // with what comes of it, when the echo is back: with the wave her card stood there before she was found (2026-12-29)
      return { kind, to: id, set: turnsUp(id), says: `${then?.name ?? called} is found` };
    case 'load':
      return { kind, to: id, words: 'Loaded', targets: [id], says: `${called} is loaded again`, good: true, set: { [`${id}.loaded`]: true } };
    case 'mine':
      return { kind, to: raw.by as string, from: id, says: 'Magnetic Mine goes off', ...(now?.name === 'Magnetic Mine' ? {} : { shows: id }), lasts: 0.8, set: { [id]: { ...now, art: MINE, ...(raw.printed as object | undefined), name: 'Magnetic Mine', kind: 'mine', seen: true, known: true } } }; // she tears loose, whoever has seen her before; the blow is the strike that follows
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
      const all = step.beats.filter((b) => b.kind === 'moves'), last = all[all.length - 1] === (raw as unknown as Beat);
      return { kind, to: id, ...(all.length > 1 ? { lasts: last ? UNDER : TOGETHER } : {}), set: then?.depth === depth ? turnsUp(id) : { [`${id}.depth`]: depth } };
    }
    case 'enter': {
      if (!then || typeof then.depth !== 'number') return null;
      const side = step.board.you.boats.includes(id) ? 'you' : 'foe';
      const boats = board[side].boats;
      const says = id === step.source ? null : `${then.name} is launched`;
      const falls = id === step.source && then.kind !== 'dark'; // its card was held up: it goes into the water from there
      const unseen = id === step.source && side === 'foe' && then.kind === 'dark', [torpedoes, sonar] = then.paid ?? [0, 0];
      return { kind, to: id, says, ...(falls ? { down: true, lasts: 1.5 } : unseen ? { unseen, lasts: 1.2 } : {}), set: { ...(unseen ? { 'foe.hand_size': board.foe.hand_size - 1, 'foe.torpedoes': Math.max(0, board.foe.torpedoes - torpedoes), 'foe.sonar': Math.max(0, board.foe.sonar - sonar) } : {}), [`${side}.boats`]: boats.includes(id) ? boats : [...boats, id], ...(side === 'you' ? { 'you.hand': board.you.hand.filter((c) => c !== id) } : {}), cards: { ...board.cards, [id]: { ...then, damage: 0, ...(typeof then.hull === 'number' ? { left: then.hull } : {}) } } } };
    }
    case 'draw' as Happens: // what a boat that was found gives them; and with your card your turn begins: what they end with is over by then, and what your turn brings comes after its sign (2026-12-29)
      return shown ? { kind: 'turns', says: null, ...shown } : step.kind !== 'end' || step.by !== 'foe' || raw.who !== 'you' || step.beats.every((b) => /^(draw|charge)$/.test(b.kind)) ? null
        : { kind: 'turns', says: null, calls: true, lasts: board.round < 3 ? 2.6 : 1.7, set: { active: 'you' } };
    default:
      return null;
  }
}

/** Boats that one order sends down follow each other like this; what comes of it begins when the last is well on her way. */
const TOGETHER = 0.22;
const UNDER = 1.6;

/** A shot back that does nothing is not told: "fires back for 0, which sinks it" stood there about a Crash Boat, which sinks because it has fired (2026-12-29). */
const NOTHING = 'nothing';
const VERBS: Record<string, string> = { Launch: 'launches', Play: 'plays', Look: 'looks', End: 'ends', Let: 'lets' };
/** The label's marks for two of the same card are for who plays by the list of moves. On the water no boat bears them: "Echo Repeater 4" was read as its
 * hull (2026-12-28). A shape in the dark is a dark boat: its number stands nowhere on the water (X6, 2026-12-28). */
const unmarked = (label: string) => label.replace(/ \(copy \d+\)/, '').replace(/^Contact \d+/, 'A dark boat').replace(/\bcontact \d+/g, 'a dark boat').replace(/(\b(?:[Yy]our|[Tt]heir) [A-Z][^:;,(→\d]*?) \d+\b(?! →)/g, '$1');
/** A step from its verb on, made of the table's own label. */
export function tell(step: Step<DepthsBoard>, before: DepthsBoard): string {
  const label = unmarked(step.label), said = step.kind === 'fire' ? label.replace(/: \d+ damage .*?\)( unless it is guarded)?/, '') : label; // what came of it follows, line by line
  const boat = /^(?:Your |Their )?(.+?) (fires|dives|rises|guards)\b(.*)$/s.exec(said);
  if (boat && ['fire', 'dive', 'rise', 'guard', 'alone'].includes(step.kind)) {
    const [, name, verb, rest] = boat;
    if (step.kind === 'alone' && step.by === 'you' && verb === 'guards') { // you were not asked, and here is why. Of theirs it would tell what their shapes cannot do
      const [, n, sinks] = /back for (\d+) damage(?: \(.*?(, sinks)?\))?/.exec(rest) ?? [];
      return `· Nothing saves your ${name}${Number(n) ? `: it fires back for ${n}${sinks ? `, which sinks ${before.cards[before.shot?.from ?? '']?.name ?? 'the other'}` : ''}` : ''}`;
    }
    const who = name.replace(/^A dark/, 'a dark');
    if (verb === 'guards') { // what each has left is seen on the boats
      return `guards with ${who}${rest.replace(/(takes|back for) (\d+) damage(?: \(.*?(, sinks)?\))?/g, (_, how: string, n: string, sinks?: string) => how !== 'takes' && n === '0' ? NOTHING : `${how} ${n}${!sinks ? '' : how === 'takes' ? ' and sinks' : ', which sinks it'}`).replace(` and fires ${NOTHING}`, '')}`;
    }
    return `${verb === 'rises' ? 'raises' : verb} ${who}${rest}`;
  }
  return said.replace(/^\w+/, (verb) => VERBS[verb] ?? verb);
}
