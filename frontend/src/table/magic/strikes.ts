/** How a creature strikes: how its body goes, and what it leaves on what it hits. Read from what it is, so a new card has one too. */
import type { Beat, Step } from '../types';
import type { Clock } from './clock';
import type { Card, Item, MagicBoard } from './shape';
import { fallen, goneOf, hitsOf } from './tells';

export type Way = 'run' | 'swoop' | 'pounce' | 'ram' | 'dash' | 'slide' | 'throw';
export type Mark = 'blade' | 'cross' | 'claws' | 'jaws' | 'fire' | 'spark' | 'smash' | 'arrow' | 'fangs' | 'thorns' | 'wave' | 'light' | 'goo' | 'sting' | 'chill' | 'gears';
/** What a spell or an ability does where it is aimed. */
export type Does = 'burn' | 'kill' | 'stop' | 'back' | 'grow' | 'hold' | 'seize';

/** The first that fits the type line; the sharper word stands before the broader one. */
const KINDS: [RegExp, Way, Mark][] = [
  [/Dragon|Drake|Phoenix|Efreet/, 'swoop', 'fire'], [/Angel/, 'swoop', 'light'], [/Vampire/, 'dash', 'fangs'], [/Ninja/, 'dash', 'cross'],
  [/Archer|Ranger/, 'throw', 'arrow'], [/Construct|Golem|Myr|Gnome|Juggernaut|Thopter|Artificer/, 'ram', 'gears'],
  [/Hydra|Dinosaur|Crocodile|Kavu|Shark|Lizard|Salamander|Fish/, 'pounce', 'jaws'], [/Snake|Naga/, 'slide', 'jaws'], [/Jellyfish|Insect|Spider|Rat|Faerie/, 'pounce', 'sting'],
  [/Ooze|Mutant|Frog/, 'slide', 'goo'], [/Specter|Spirit|Horror|Illusion|Dauthi|Shade/, 'swoop', 'chill'], [/Bird|Cat|Fox|Wolf|Bear|Beast|Troll|Sphinx/, 'pounce', 'claws'],
  [/Devil|Shaman(?=.*(Goblin|Human|Lizard))|(Goblin|Human|Lizard).*Shaman/, 'throw', 'fire'], [/Wizard/, 'throw', 'spark'], [/Merfolk|Crab/, 'slide', 'wave'],
  [/Druid|Plant|Elf.*(Shaman|Scout)|Wall|Treefolk/, 'throw', 'thorns'], [/Cleric|Unicorn|Monk/, 'run', 'light'], [/Zombie|Skeleton|Minion/, 'run', 'claws'],
  [/Giant|Elemental|Avatar|Goblin|Elk|Minotaur|Berserker|Centaur/, 'ram', 'smash'], [/Knight|Soldier|Warrior|Rogue|Pirate|Kor|Noble|Scout/, 'run', 'blade'],
];

export function strikeOf(card: Card | undefined): { way: Way; mark: Mark } {
  const [, way, mark] = KINDS.find(([kind]) => kind.test(card?.line.split('—')[1] ?? '')) ?? [null, 'run', 'smash'];
  return { way: way !== 'throw' && card?.keywords?.includes('flying') ? 'swoop' : way as Way, mark: mark as Mark };
}

const RUN_UP = 320; // px: one that stands close still takes a run at it
/** The way there and back, by the clock of its blow. `x`, `y` lead to where it stands against what it hits. */
export const goes = (way: Way, x: number, y: number, clock: Clock, room: Room = FREE): Keyframe[] => waits(clock, framesOf(way, x, y, clock, room));
/** So far it may go from where it stands and is still whole on the table: to the left and up as numbers below nothing. */
export interface Room { left: number; right: number; up: number; down: number }
const FREE: Room = { left: -Infinity, right: Infinity, up: -Infinity, down: Infinity };
const within = (n: number, least: number, most: number): number => Math.max(Math.min(least, 0), Math.min(Math.max(most, 0), n));
/** The last of a match is soon drawn back, and then held there. */
export const waits = ({ last, wind, over }: Clock, [still, back, ...on]: Keyframe[]): Keyframe[] => (
  last ? [still, { ...back, offset: (wind * 0.55) / over, easing: 'linear' }, back, ...on] : [still, back, ...on]);

function framesOf(way: Way, x: number, y: number, { wind, lands, felt, over, last }: Clock, room: Room): Keyframe[] {
  const lean = x === 0 ? 1 : Math.sign(x), far = Math.hypot(x, y) || 1, part = (k: number) => (k < 0 ? k * Math.max(1, RUN_UP / far) * (last ? 1.8 : 1) : k);
  const at = (ms: number, k: number, { turn = 0, grow = 1, up = 0 } = {}, more: Keyframe = {}): Keyframe => ({ offset: ms / over, transform: `translate(${within(x * part(k), room.left, room.right)}px, ${within(y * part(k) - up, room.up, room.down)}px) rotate(${turn * lean}deg) scale(${grow})`, easing: 'ease-in-out', ...more });
  const between = (p: number) => wind + (lands - wind) * p, still = at(0, 0, {}, { easing: 'ease-out' }), home = at(over, 0);
  /** There, and held. */
  const hits = (k: number, pose: { turn?: number; grow?: number }) => [at(lands, k, pose), at(felt, k, pose, { easing: 'ease-out' })];
  const IN = { easing: 'cubic-bezier(.6,0,1,.6)' };
  switch (way) {
    case 'swoop': return [still, at(wind, -0.1, { turn: -8, grow: 1.12, up: 58 }, IN), ...hits(1, { turn: 9, grow: 1.05 }), at((felt + over) / 2, 0.5, { turn: -5, grow: 1.1, up: 56 }), home];
    case 'pounce': return [still, at(wind, -0.06, { grow: 0.88 }), at(between(0.5), 0.5, { turn: 7, grow: 1.18, up: 64 }, { easing: 'ease-in' }), ...hits(1, { turn: -4, grow: 1.05 }), home];
    case 'ram': return [still, at(wind, -0.18, { turn: -4, grow: 0.96 }, IN), ...hits(1.05, { turn: 3, grow: 1.12 }), home];
    case 'dash': return [still, at(wind, -0.17, { turn: -11, grow: 0.9 }, { easing: 'cubic-bezier(.9,0,1,.35)' }), ...hits(1, { turn: 12, grow: 1.09 }), at(felt + (over - felt) * 0.45, 0.62, { turn: -6 }), home]; // it crouches, and is there at once: never out of sight
    case 'slide': return [still, at(wind, -0.08, { turn: -10 }), at(between(0.45), 0.5, { turn: 12 }, { easing: 'ease-in' }), ...hits(1, { turn: -7, grow: 1.06 }), at((felt + over) / 2, 0.5, { turn: 7 }), home];
    case 'throw': return [still, at(wind, -0.07, { turn: -7, grow: 1.03 }, { easing: 'ease-out' }), at(between(0.3), 0.13, { turn: 9, grow: 1.13 }), at(felt, 0.06, { turn: 3, grow: 1.04 }), home];
    default: return [still, at(wind, -0.12, { turn: -6, grow: 0.97 }, IN), ...hits(1, { turn: 7, grow: 1.08 }), home];
  }
}

export type Hit = [from: string, to: string, amount: number];

/** Whether a blow ended the match (and not a spell, or an empty library): in its step a life goes to nothing. */
export const byBlow = (steps: readonly Step<MagicBoard>[]): boolean => steps.some(({ beats, board }, i) => (['you', 'foe'] as const).some((who) =>
  board[who].life <= 0 && (steps[i - 1]?.board[who].life ?? 1) > 0 && beats.some((b) => b.kind === 'blow' && (b.blows as Hit[]).some(([, to]) => to === board[who].id))));

/** Whom it is aimed at leaves the table and comes back at once, as new: it is the same one to the table, which would show nothing of it. */
export const blinks = (item: Item | undefined, card: Card | undefined): boolean => !!item?.targets.length && /\bexile\b.*\bthen return (it|that card|those cards)\b/is.test(`${item.text}\n${card?.text ?? ''}`.replace(/\([^)]*\)/g, ''));
const SEIZES = /\bgain control of\b|\byou control enchanted\b/i;
const GONE = 0.38; // of a beat: until it has gone, once it is reached
const PULLED = 0.8; // of a beat: until whoever is seized is half over the table

const LIES = 0.4; // of a beat: who fell in the last blow is down before everybody goes home

/** The blows of one lane as the frame shows them: what they leave of whom they hit stands on the board from then on. */
export function blowOf(raw: Record<string, unknown>, board: MagicBoard, step?: Step<MagicBoard>): Beat | null {
  // It goes to what it is aimed at (`Blows`), and as it gets there the board changes: yours at once, theirs is followed with the eye.
  if (raw.kind === 'falls') {
    // Magic's own says itself what lay there and whom this part of it strikes. What ends the match has the time its banner needs.
    if (raw.item) {
      const ends = !!step && Math.min(step.board.you.life, step.board.foe.life) <= 0;
      return { ...(raw as Beat), targets: [], strikes: raw.targets, lasts: ends ? 1.9 : (raw.item as Item).by === 'you' ? 0.9 : 1.05 };
    }
    const top = board.stack[0], card = board.cards[top?.card ?? ''], there = top?.by === 'you' ? 0.8 : 1.05, lasts = there + (blinks(top, card) ? GONE : top && doesOf(top, card) === 'seize' ? PULLED : 0);
    return { ...(raw as Beat), targets: [], lasts, there: there / lasts };
  }
  if (raw.kind === 'part') return { ...(raw as Beat), lasts: 0.01 }; // the next thing a spell does begins with it: how long the one before has is said by `leaves`
  if (raw.kind === 'comes') return { ...(raw as Beat), glance: step?.by === 'you' }; // one you have just picked yourself needs no reading
  if (raw.kind !== 'blow') return raw as Beat;
  // Once a life is gone the match is decided: of the blows that would still fall only one at the other life is shown. A second attacker, in one beat with a pair that fought, had broken the
  // same life twice, and the light came back on for it (2026-12-29).
  const over = board.you.life <= 0 || board.foe.life <= 0, set: Record<string, number> = {}, hits = (raw.blows as Hit[]).filter(([, to]) => !over || [board.you, board.foe].some((side) => side.id === to && side.life > 0));
  if (!hits.length) return null;
  const name = (id: string) => (id === board.you.id ? 'you' : id === board.foe.id ? 'them' : board.cards[id]?.name ?? '?');
  for (const [, to, n] of hits) {
    const who = (['you', 'foe'] as const).find((w) => board[w].id === to);
    const loyalty = board.cards[to]?.loyalty;
    const [path, was, sign] = who ? [`${who}.life`, board[who].life, -1] : typeof loyalty === 'number' ? [`${to}.loyalty`, loyalty, -1] : [`${to}.damage`, board.cards[to]?.damage ?? 0, 1];
    if (who || board.cards[to]) set[path] = (set[path] ?? was) + sign * n;
  }
  // Who falls of it; and with the last of the fight whoever falls though nobody struck them.
  const hit = (b: Partial<Beat>) => ((b as { blows?: Hit[] }).blows ?? []).map(([, to]) => to), all = step?.beats ?? [], ends = all[all.length - 1] === raw;
  const dead = step ? fallen(board, step.board).filter((id) => (hits.some(([, to]) => to === id) || (ends && !all.some((b) => hit(b).includes(id))))) : [];
  // Who is struck more than once falls by the last of it. (The draft's rules say it themselves.)
  const later = all.slice(all.findIndex((b) => b === raw) + 1), falls = (raw.falls as string[] | undefined) ?? dead.filter((id) => !later.some((b) => hit(b).includes(id)));
  // Long enough to draw back, to be there for a moment, and to see what comes of it. What falls on the person has more time already (`pace.ts`).
  const mine = hits.some(([, to]) => to === board.you.id || board.you.creatures.includes(to));
  // No line from the frame: the creature goes there itself.
  // The last of a match has all the time it wants.
  const last = (['you', 'foe'] as const).some((w) => (set[`${w}.life`] ?? 1) <= 0);
  return { ...(raw as Beat), blows: hits, targets: [], last, lasts: last ? (set['you.life'] <= 0 ? 3.6 : 3.7 /* a second after it has broken it is said: at 5 one waited for two (2026-12-29) */) : (mine || board.active === 'you' ? 1.3 : 1.8) + (falls.length && ends ? LIES : 0), says: `${hitsOf(hits, name)}${dead.length ? `. ${goneOf(dead, board, step!.board)}` : ''}`, set, falls };
}

/** What is done, without what it costs, when it comes, and the words in brackets that only explain. */
const done = (text: string) => text.replace(/\([^)]*\)/g, '').replace(/^([^\n.,]* — )?(When|Whenever|At)\b[^,\n]*,/gm, '').replace(/^[^\n:."]*: /gm, '');

/** What comes to stay and is aimed at nobody does only this now, as it arrives; the rest of its words is for later turns. */
const arrives = (text: string) => (text.match(/^(?:(?:When|As) [^\n,]*\benters\b[^\n,]*,(?! if\b)|I(?:, I+)* — )[^\n]*/gm) ?? []).join('\n');

/** What it does where it is aimed, read from its words. */
export function doesOf(item: Item, card: Card | undefined): Does | null {
  const all = item.text || card?.text || '', text = done(item.kind === 'spell' && !item.targets.length && /Creature|Artifact|Enchantment|Planeswalker/.test(card?.line ?? '') ? arrives(all) : all);
  if (/\bdamage\b|\bfights?\b|^\d+ and \d+$/i.test(text)) return 'burn';
  if (SEIZES.test(text)) return 'seize';
  if (/counter target/i.test(text)) return 'stop';
  if (/exile.*return (it|that card|those cards|them)/is.test(text)) return 'back';
  if (/destroy|exile (?!a nonland)|exile$|[-−][\dX]+\/[-−][\dX]+|sacrifices/i.test(text)) return 'kill';
  if (/owner(s'|'s) (hand|library)/i.test(text)) return 'back';
  if (/\+\d+\/\+\d+|gets? \+|earthbend|double the power|counters? on target|scavenge|mentor|(double|first) strike|indestructible/i.test(text)) return 'grow';
  return /\btap\b|can't (attack|block|be blocked)/i.test(text) ? 'hold' : null;
}
