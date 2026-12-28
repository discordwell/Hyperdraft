// What an answer to the dark water does, as it is seen and heard before the chart comes: what is given goes first, then
// what is got comes to where it lives. One reading of the answer for all three who tell it: beats.tsx keeps the page
// standing by its times, deeds.tsx draws its parts and audio/cues.ts sounds them. Pure.

import type { CardView, GameEvent } from "../../../../packages/core/src/index.ts";
import { cardKey } from "../../content/cards.ts";
import type { MothObs } from "../engine.tsx";
import type { LineView } from "./view.ts";

export type PartKind = "health" | "most" | "gold" | "light" | "burn" | "soot" | "card" | "relic" | "better" | "sail" | "ahead";
export type Part = {
  readonly kind: PartKind;
  /** The mark the answer's own line has. */
  readonly icon: LineView["icon"];
  /** How much, below 0 what is given. */
  readonly n: number;
  /** It goes from the player: before anything comes. */
  readonly gives: boolean;
  /** When it gets there, in ms at the plain speed: the number changes, the water closes, the sound lands. */
  readonly at: number;
  /** The cards it is about. */
  readonly cards: readonly CardView[];
  readonly relic: string | null;
};
/** `ends`: when the chart may come. */
export type Deed = { readonly choice: string; readonly answer: string; readonly parts: readonly Part[]; readonly ends: number };

/** In ms at the plain speed: what is given is up and gone, what is got after it is there, the first thing got where nothing was given, the next of either, and a breath before the chart. */
const TIMES = { given: 380, got: 380, first: 440, nextGiven: 200, nextGot: 170, rest: 170 } as const;
/** Each light after the first lands this much later, each a note higher. */
export const LIGHT_MS = 110;
/** Cards made better are held up to be read before they go into the deck. */
const READ_MS = 260;

const KINDS: Readonly<Record<LineView["icon"], PartKind>> = { health: "health", most: "most", gold: "gold", lantern: "light", dark: "light", burn: "burn", soot: "soot", card: "card", relic: "relic", better: "better", sail: "sail", later: "ahead", bleeding: "ahead", flame: "ahead", wings: "ahead" };
const SOOT = cardKey("soot");

type Seen = Pick<MothObs, "run" | "road">;

/** What the step from `before` to `after` did, where it answered what stands in the dark water; null for any other, and for sailing on. */
export function deedOf(before: Seen | null | undefined, after: Seen | null | undefined): Deed | null {
  const choice = before?.road.choice, given = after?.road.given;
  if (choice == null || given == null || given.stop !== choice.stop || after!.road.choice !== null) return null;
  const answer = choice.answers.find(a => a.id === given.answer);
  if (answer === undefined) return null;
  const was = new Map(before!.run.deck.map(c => [c.uid, c])), is = new Set(after!.run.deck.map(c => c.uid));
  const got = after!.run.deck.filter(c => !was.has(c.uid));
  const cards: Partial<Record<PartKind, readonly CardView[]>> = {
    burn: before!.run.deck.filter(c => !is.has(c.uid)), soot: got.filter(c => c.card === SOOT), card: got.filter(c => c.card !== SOOT),
    better: after!.run.deck.filter(c => (was.get(c.uid)?.tier ?? c.tier) < c.tier),
  };
  const much = (kind: PartKind, line: LineView): number => (kind === "health" ? after!.run.hp - before!.run.hp : kind === "most" ? after!.run.maxHp - before!.run.maxHp : line.n ?? 0);
  const all = answer.lines.flatMap(line => {
    const kind = KINDS[line.icon];
    // Nothing was left to find.
    if (kind === "relic" && line.relic === undefined) return [];
    return [{ kind, icon: line.icon, n: much(kind, line), gives: line.cost || kind === "burn", cards: cards[kind] ?? [], relic: line.relic?.relic ?? null }];
  });
  const parts: Part[] = [];
  let at = 0, ends = 0;
  for (const part of [...all.filter(p => p.gives), ...all.filter(p => !p.gives)]) {
    const last = parts.at(-1);
    at += last === undefined ? (part.gives ? TIMES.given : TIMES.first) : last.gives !== part.gives ? TIMES.got : part.gives ? TIMES.nextGiven : TIMES.nextGot;
    if (part.kind === "better") at += READ_MS;
    parts.push({ ...part, at });
    ends = Math.max(ends, at + (part.kind === "light" ? Math.max(0, part.n - 1) * LIGHT_MS : 0) + TIMES.rest);
  }
  return parts.length === 0 ? null : { choice: choice.id, answer: answer.id, parts, ends };
}

/** The part an event of the answer's step belongs to. */
export function partOf(deed: Deed, e: GameEvent): Part | null {
  const of = (...kinds: readonly PartKind[]) => deed.parts.find(p => kinds.includes(p.kind)) ?? null;
  switch (e.e) {
    case "hp": return of("health", "most");
    case "gold": return deed.parts.find(p => p.kind === "gold" && p.n < 0 === e.delta < 0) ?? null;
    case "cardGained": return of(e.def === SOOT ? "soot" : "card");
    case "cardRemoved": return of("burn");
    case "cardUpgraded": return of("better");
    case "relic": return of("relic");
    default: return null;
  }
}

/** When each of the step's events is told, and at last when the page may go: never earlier than the one before it. */
export function timesOf(deed: Deed, events: readonly GameEvent[]): readonly number[] {
  let t = 0;
  return [...events.map(e => (t = Math.max(t, partOf(deed, e)?.at ?? 0))), Math.max(t, deed.ends)];
}
