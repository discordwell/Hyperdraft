// The one adapter the screen checks read a fact file through, whatever its version (X5: the first game's own client
// writes version 1, a page drawn on the shell version 2). A version 1 page is read with that client's own verdicts
// (wordsProblems, handProblems), so its sentences are the ones the checks gave before there were two versions; a
// version 2 page with the shell walker's, which read the page contract (packages/shell/src/page.ts) and no game.

import type { Box, ControlFact as ControlFactV1, Hit, OverlayFact, Probe, TextRun } from "../../../packages/client/src/shared/facts.ts";
import { handProblems, wordsProblems as wordsV1 } from "../../../packages/client/src/shared/facts.ts";
import { reachCards, reachProblems, wordsProblems as wordsV2 } from "../../../packages/shell/gfx/facts.ts";
import { TARGETS } from "../../targets.ts";
import type { FrameFacts, FrameFactsV1, FrameFactsV2 } from "./facts.ts";

export type { Box, Hit, OverlayFact, TextRun };

/** A control as either walker read it; `labelCut` (its words cut inside it) is read only by the shell's walker. */
export type ControlFact = ControlFactV1 & { readonly labelCut?: boolean };

/** A card a pending choice must leave drawn and uncovered: the first game's hand, a shell page's cards in reach. */
export type ReachCard = {
  readonly uid: number;
  readonly name: string;
  /** How a sentence names it: "hand card" (version 1) or "card". */
  readonly noun: string;
  /** How it is drawn, or null when it is not drawn at all. */
  readonly drawn: { readonly rendered: boolean; readonly ghost: boolean; readonly edge: Probe; readonly coveredBy: readonly Hit[] } | null;
};

/** An intent chip: its glyph, the engine's number on it and how many times, and the words a sentence names them by. */
export type Chip = {
  readonly glyph: string | null;
  readonly n: number | null;
  readonly times: number | null;
  readonly text: string;
  /** "hit chip" and "hit", "hits" (version 1, where only a hit chip carries a number); "chip" and "number", "times". */
  readonly noun: string;
  readonly nWord: string;
  readonly timesWord: string;
};

export type Status = {
  readonly owner: string;
  /** How a sentence names its owner: "enemy 2" (version 1) or the figure's id. */
  readonly ownerName: string;
  readonly status: string;
  readonly shown: number | null;
  /**
   * How the chip says its count is drawn (a shell page's `data-status-count`): "none", a state on or off, its glyph
   * alone; "adds", a hit's bonus; null, its count (the first game's client says nothing else).
   */
  readonly count: "none" | "adds" | null;
  readonly box: Box;
  /** The boxes its owner is drawn in, which it must stand under; null when the facts do not place its owner. */
  readonly under: readonly Box[] | null;
};

/** What a screen check reads of one page. */
export type Screen = {
  readonly version: 1 | 2;
  readonly window: { readonly w: number; readonly h: number };
  /** The fight's page at rest: nothing pressed anywhere laid over it. */
  readonly fight: boolean;
  /** A panel or a drawer laid over the page: what it covers is covered on purpose. */
  readonly over: boolean;
  /** The pending choice, or null. */
  readonly pending: string | null;
  /** The cards a pending choice must leave drawn and uncovered, in reach whatever the moment. */
  readonly reach: readonly ReachCard[];
  /** The reach verdict's sentences: a card not drawn, or covered at its edge, during a choice in a fight at rest. */
  readonly reachProblems: readonly string[];
  /** Whether an overlay's `covers` entry names a card in reach. */
  coversCard(entry: string): boolean;
  readonly controls: readonly ControlFact[];
  readonly text: readonly TextRun[];
  readonly overlays: readonly OverlayFact[];
  readonly intents: readonly { readonly of: string; readonly chips: readonly Chip[] }[];
  readonly statuses: readonly Status[];
  /** The word counter's sentences for the page: over its budget, a block of words, a turn number. */
  readonly words: readonly string[];
};

/** The fight's words at rest, the owner's count (targets.ts). */
export function fightBudget(): number {
  const v = TARGETS["screen.words-at-rest-fight"].value;
  if (typeof v !== "number") throw new Error("targets.ts screen.words-at-rest-fight has no number");
  return v;
}

export const isV2 = (f: FrameFacts): f is FrameFactsV2 => f.version === 2;

function fromV1(f: FrameFactsV1): Screen {
  const reach = f.engine.hand.map((card): ReachCard => {
    const fact = f.hand.find((x) => x.uid === card.uid);
    return { uid: card.uid, name: card.name, noun: "hand card", drawn: fact === undefined ? null : { rendered: fact.rendered, ghost: fact.ghost, edge: fact.edge, coveredBy: fact.coveredBy } };
  });
  const enemyBoxes = (uid: string): Box[] => f.controls.filter((c) => c.attrs["enemy-uid"] === uid).map((c) => c.box);
  return {
    version: 1,
    window: f.page.window,
    fight: f.engine.view === "encounter" && f.page.screen === "encounter" && f.page.over === null,
    over: f.page.over !== null,
    pending: f.engine.pending,
    reach,
    reachProblems: handProblems(f),
    coversCard: (entry) => entry.startsWith("hand:"),
    controls: f.controls,
    text: f.text,
    overlays: f.overlays,
    intents: f.intents.map((i) => ({ of: i.of, chips: i.chips.map((c) => ({ glyph: c.sym, n: c.hit, times: c.hit === null ? null : c.hits, text: c.text, noun: "hit chip", nWord: "hit", timesWord: "hits" })) })),
    statuses: f.statuses.map((s) => {
      const enemy = /^\d+$/.test(s.owner);
      return { owner: s.owner, ownerName: enemy ? `enemy ${s.owner}` : s.owner, status: s.status, shown: s.shown, count: null, box: s.box, under: enemy ? enemyBoxes(s.owner) : null };
    }),
    words: wordsV1(f),
  };
}

function fromV2(f: FrameFactsV2): Screen {
  const fight = f.page.kind === "fight" && f.page.over === null;
  const reach = reachCards(f).map((c): ReachCard => ({ uid: c.uid, name: c.name, noun: "card", drawn: { rendered: c.rendered, ghost: c.ghost, edge: c.edge, coveredBy: c.coveredBy } }));
  const inReach = new Set(reach.map((c) => `card:${c.uid}`));
  return {
    version: 2,
    window: f.page.window,
    fight,
    over: f.page.over !== null,
    pending: f.page.pending,
    reach,
    reachProblems: reachProblems(f),
    coversCard: (entry) => inReach.has(entry),
    controls: f.controls,
    text: f.text,
    overlays: f.overlays,
    intents: f.intents.map((i) => ({ of: i.of, chips: i.chips.map((c) => ({ glyph: c.glyph, n: c.n, times: c.times, text: c.text, noun: "chip", nWord: "number", timesWord: "times" })) })),
    statuses: f.statuses.map((s) => ({ owner: s.owner, ownerName: s.owner, status: s.status, shown: s.shown, count: s.count ?? null, box: s.box, under: f.plates.filter((p) => p.of === s.owner).map((p) => p.box) })),
    words: wordsV2(f, fightBudget()),
  };
}

const read = new WeakMap<FrameFacts, Screen>();

/** A fact file of either version as the checks read it. */
export function screenOf(f: FrameFacts): Screen {
  let s = read.get(f);
  if (s === undefined) {
    s = isV2(f) ? fromV2(f) : fromV1(f);
    read.set(f, s);
  }
  return s;
}
