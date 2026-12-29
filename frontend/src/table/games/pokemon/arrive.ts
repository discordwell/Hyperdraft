/** What has come to the court from one board to the next, and when it is set down there: `Lands.tsx` draws it and `sound.ts` lets it be heard. */
import type { Step } from '../../types';
import type { Card, PkBeat, PokemonBoard, Type } from './types';

export const BEAD_MS = 270;
/** One that slides there by itself; what is played from a hand says when it is down (`t-lands`, always sooner). */
export const DOWN_MS = 300;
/** An Item or a Supporter is over the court by then, and does what it does; then it goes to the discard pile. */
export const USED_MS = 170;
/** When the last Prize card turns its face up (`pk-last-up`): the paper flies, and the people cry out. Theirs has stood there for a moment by then, and the light goes out (`pk-last-night`). */
export const TURNED_MS = 590;
/** From the last blow to the page of the end: the card that won stands in the light for so long. */
export const ENDS_MS = 1000;
/** What it brings begins so much later than it would. */
export const THEN_MS = 230;
/** So many cards at once are dealt; the frame lets one after another leave the deck, so far apart. */
export const DEALT = 3;
export const DEAL_EVERY_MS = 85;

/** `off`: the Pokémon it lay on before. */
export interface Came { id: string; type: Type; on: string; from: 'hand' | 'discard' | 'deck' | 'mon'; off?: string }

const standing = (b: PokemonBoard) => [b.you, b.foe].flatMap((s) => [s.active, ...s.bench]).filter((id): id is string => !!id);

/** Energy that lies on a Pokémon now and lay elsewhere before. What a Pokémon brings along when it comes is not told by itself. */
export function energyCame(was: PokemonBoard, now: PokemonBoard): Came[] {
  const stood = standing(was), lay = new Map(stood.flatMap((id) => (was.cards[id]?.energy ?? []).map((e) => [e.id, id] as const)));
  return standing(now).filter((on) => stood.includes(on)).flatMap((on) => (now.cards[on]?.energy ?? []).filter((e) => lay.get(e.id) !== on).map((e): Came => {
    const side = now.cards[on].side ?? 'you', off = lay.get(e.id);
    if (off) return { id: e.id, type: e.type, on, from: 'mon', off };
    const from = was[side].hand.includes(e.id) || now[side].hand_size < was[side].hand_size ? 'hand' : was[side].discard.includes(e.id) ? 'discard' : 'deck';
    return { id: e.id, type: e.type, on, from };
  }));
}

/** Pokémon that stand there now and did not before. */
function monCame(was: PokemonBoard, now: PokemonBoard): string[] {
  const had = new Set(standing(was));
  return standing(now).filter((id) => !had.has(id));
}

const STAGES = ['Basic', 'Stage 1', 'Stage 2'];
const stage = (c: Card | undefined) => STAGES.indexOf(c?.stage ?? 'Basic');
/** Pokémon that have become another. */
export const evolved = (was: PokemonBoard, now: PokemonBoard): string[] =>
  standing(now).filter((id) => was.cards[id]?.place && was.cards[id].name !== now.cards[id].name && stage(now.cards[id]) > stage(was.cards[id]));

/**
 * How a Pokémon evolves (`Evolve.tsx`), in ms at the common pace: its card comes and is taken in, both are light, the new one stands there
 * large, and goes home. Its Hit Points climb when it is back. What a deck is built for has more of it.
 */
export interface Growth { comes: number; glows: number; stands: number; home: number }
const GROWS: Growth = { comes: 230, glows: 370, stands: 310, home: 230 }, GROWS_LAST: Growth = { comes: 230, glows: 640, stands: 500, home: 260 };
export const COMMON_MS = 1300;
export const growthOf = (card: Card | undefined): Growth => (stage(card) === 2 ? GROWS_LAST : GROWS);
/** Two that evolve at once: one after the other. */
export const GROWS_APART = 190;
/** Its Ability is used as it comes (Infernal Reign): seen at the one that has it, once it is back in its place. */
export const usedAsItCame = (step: Pick<Step, 'kind' | 'beats'>): PkBeat | null =>
  (step.kind === 'evolve' ? (step.beats as unknown as PkBeat[]).find((b) => b.kind === 'strike') ?? null : null);
const USED_FOR = 330; // what it brings comes out of it while it still burns
/** So long nothing else begins: the new one has been seen, and is on its way home. `whole`: it is home, and lies there (your turn is called after that). */
export function growsFor(was: PokemonBoard, now: PokemonBoard, step: Pick<Step, 'kind' | 'beats'>, whole = false): number {
  return Math.max(0, ...evolved(was, now).map((id, i) => {
    const { comes, glows, stands, home } = growthOf(now.cards[id]);
    return i * GROWS_APART + comes + glows + stands + (usedAsItCame(step) ? home + USED_FOR : whole ? home : 0);
  }));
}

/** What comes down on the court: Pokémon that are new there, and one that steps up from the Bench. */
export const comesDown = (was: PokemonBoard, now: PokemonBoard): string[] => [
  ...monCame(was, now),
  ...([[was.you, now.you], [was.foe, now.foe]] as const).flatMap(([a, b]) => (b.active && a.active !== b.active && a.bench.includes(b.active) ? [b.active] : [])),
];

/** Tools that hang on a Pokémon now and did not before; what a Pokémon brings along is not told by itself. */
export const TOOL_MS = 340;
export function toolsCame(was: PokemonBoard, now: PokemonBoard): { id: string; art: string; on: string }[] {
  const stood = standing(was), hung = new Set(stood.flatMap((id) => was.cards[id]?.tool?.id ?? []));
  return standing(now).flatMap((on) => { const tool = now.cards[on]?.tool; return tool && stood.includes(on) && !hung.has(tool.id) ? [{ id: tool.id, art: tool.art, on }] : []; });
}

/** The match begins: the Prize cards are laid out, and who lay face down turns over where it lies. */
export const turnsUp = (was: PokemonBoard | undefined, now: PokemonBoard): boolean => was?.phase === 'setup' && now.phase !== 'setup';
export const PRIZE_EVERY_MS = 55, TURNS_UP_MS = 360;
const BEGUN_MS = 6 * PRIZE_EVERY_MS + 200 + TURNS_UP_MS + 160;
/** What is there to see of that comes before your first card and the call of the turn. */
export const begunFor = (was: PokemonBoard, now: PokemonBoard): number => (turnsUp(was, now) ? BEGUN_MS : 0);

/** Out of what a Pokémon comes that nobody was seen to play: a pile, or the other side's hand. */
export function cameOutOf(id: string, was: PokemonBoard, now: PokemonBoard): string | null {
  if (!monCame(was, now).includes(id) || turnsUp(was, now)) return null;
  const who = now.cards[id].side ?? 'you';
  return who === 'foe' && now.foe.hand_size < was.foe.hand_size ? 'pk:hand:foe' : was[who].discard.includes(id) ? `zone:${who}.discard` : `zone:${who}.deck`;
}

/** What a step of theirs laid down is seen to lie there before they go on, in ms at the common pace: two Dreepy had an eighth of a second between them
 * (2026-12-29). And the number of their blow has gone from your Pokémon before you draw. */
const SEEN_MS = 170, NEXT_MS = 90, FELT_MS = 260;
export function seenFor(was: PokemonBoard, now: PokemonBoard, step: Pick<Step, 'by' | 'kind' | 'beats' | 'source'>, next: Pick<Step, 'kind'> | undefined): number {
  if (step.by !== 'foe') return 0;
  const came = comesDown(was, now), known = came.length === 1 && came[0] === step.source; // it was held up, and one knows who comes
  return Math.max(came.length && DOWN_MS + (came.length - 1) * NEXT_MS + (known ? 0 : SEEN_MS), next?.kind === 'turn' && (step.beats as unknown as PkBeat[]).some((b) => b.kind === 'damage' && b.n) ? FELT_MS : 0);
}

/** Your cards that were not in your hand before, and where they come from. The frame deals what is drawn; the others have a way of their own. */
export function handCame(was: PokemonBoard, now: PokemonBoard, step: Pick<Step, 'beats'> | null): { id: string; from: 'deck' | 'discard' | 'prizes' }[] {
  const prize = !!(step?.beats as unknown as PkBeat[] | undefined)?.some((b) => b.kind === 'prize' && b.seat === 'you');
  return now.you.hand.filter((id) => !was.you.hand.includes(id)).map((id) => ({ id, from: was.you.discard.includes(id) ? 'discard' : prize ? 'prizes' : 'deck' }));
}

/** Who attacks without harm (it evolves others, it searches): no beat tells of it, so it is shown as the move settles. */
export const usesPower = (was: PokemonBoard, step: Pick<Step, 'beats' | 'kind' | 'by'>): string | null =>
  (step.kind === 'attack' && !step.beats.length && (step.by === 'you' || step.by === 'foe') ? was[step.by].active : null);

type Used = 'Item' | 'Supporter' | null;
/** What you play is an Item or a Supporter: it does its work and is used up. */
export function uses(was: PokemonBoard, step: Pick<Step, 'source' | 'by'>): Used {
  const kind = step.by === 'you' && step.source && was.you.hand.includes(step.source) ? was.cards[step.source]?.kind : undefined;
  return kind === 'Item' || kind === 'Supporter' ? kind : null;
}
/** ... and lies on your discard pile now. */
export const usedUp = (was: PokemonBoard, now: PokemonBoard, step: Pick<Step, 'source' | 'by'>): Used => (step.source && now.you.discard.includes(step.source) ? uses(was, step) : null);
