// The shell's tests' fixture game: the smallest game that uses every part of the engine's contract (game.ts `Engine`),
// with no engine of the harness behind it, so the shell's tests prove the shell and nothing else. A hero and one foe at
// a time; a hand of cards (Hit, Guard); a draw from a hidden pile (a step that shows something, so undo stops there);
// the foe's turn as a block; two fights and a reward between them; two named tunings.

import type { ActionKey, Block, Engine, Legal, Log, LogEntry, RunSetup, ShellState, Stepped } from "../../src/game.ts";
import { isBlock } from "../../src/game.ts";

export type Card = "hit" | "guard";
export type HandCard = { readonly uid: number; readonly card: Card };
export type Foe = { readonly hp: number; readonly maxHp: number; readonly block: number; readonly hits: number; readonly times: number };

export type TinyState = {
  readonly seed: number;
  readonly difficulty: "regular" | "hard";
  readonly variant: string | null;
  readonly page: "fight" | "reward" | "over";
  readonly hp: number;
  readonly maxHp: number;
  readonly block: number;
  readonly foe: Foe | null;
  readonly hand: readonly HandCard[];
  /** The draw pile, top first: hidden from the player. */
  readonly pile: readonly HandCard[];
  readonly fights: number;
  readonly result: "won" | "lost" | null;
};

export type TinyObs = Omit<TinyState, "pile" | "seed"> & { readonly pile: number };

export type TinyAction = { readonly t: "play"; readonly uid: number } | { readonly t: "draw" } | { readonly t: "end" } | { readonly t: "take"; readonly card: Card | null };

export type TinyEvent =
  | { readonly e: "played"; readonly uid: number; readonly card: Card }
  | { readonly e: "hit"; readonly who: "hero" | "foe"; readonly amount: number; readonly hp: number; readonly block: number }
  | { readonly e: "guard"; readonly who: "hero" | "foe"; readonly amount: number; readonly block: number }
  | { readonly e: "drew"; readonly uid: number; readonly card: Card }
  /** The hero's Block left after the foe's turn is gone. */
  | { readonly e: "unblock" }
  | { readonly e: "arrive"; readonly hp: number }
  | { readonly e: "defeat"; readonly who: "hero" | "foe" }
  | { readonly e: "page"; readonly page: TinyState["page"] }
  | { readonly e: "ended"; readonly result: "won" | "lost" };

/** The presented view: every number that animates. */
export type TinyView = { readonly hp: number; readonly block: number; readonly foeHp: number; readonly foeBlock: number; readonly hand: number };

export type TinyProfile = { readonly runs: number; readonly wins: number };

export const FIGHTS = 2;
const HAND = 3;

/** A deterministic shuffle of a starting deck by the seed. */
function deckOf(seed: number): HandCard[] {
  const cards: Card[] = ["hit", "hit", "hit", "guard", "guard", "hit", "guard", "hit", "hit", "guard", "hit", "hit"];
  let x = seed >>> 0 || 1;
  const out = cards.map((card, i) => ({ uid: i + 1, card }));
  for (let i = out.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    const j = x % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const foeFor = (fight: number, hard: boolean): Foe => ({ hp: 12 + fight * 6 + (hard ? 4 : 0), maxHp: 12 + fight * 6 + (hard ? 4 : 0), block: 0, hits: 3 + fight, times: fight === 0 ? 1 : 2 });

export function newRun(setup: RunSetup): TinyState {
  const deck = deckOf(setup.seed);
  return { seed: setup.seed, difficulty: setup.difficulty, variant: setup.variant, page: "fight", hp: 30, maxHp: 30, block: 0, foe: foeFor(0, setup.difficulty === "hard"), hand: deck.slice(0, HAND), pile: deck.slice(HAND), fights: 0, result: null };
}

export function observe(s: TinyState): TinyObs {
  const { seed: _, pile, ...rest } = s;
  return { ...rest, pile: pile.length };
}

const key = (s: string): ActionKey => s as ActionKey;

export function legal(o: TinyObs): Legal<TinyShape>[] {
  if (o.page === "fight") return [...o.hand.map((h) => ({ key: key(`play:${h.uid}`), action: { t: "play", uid: h.uid } as const })), ...(o.pile > 0 ? [{ key: key("draw"), action: { t: "draw" } as const }] : []), { key: key("end"), action: { t: "end" } as const }];
  if (o.page === "reward") return [...(["hit", "guard"] as const).map((card) => ({ key: key(`take:${card}`), action: { t: "take", card } as const })), { key: key("skip"), action: { t: "take", card: null } as const }];
  return [];
}

/** Damage after Block: what is blocked, and what lands. */
function hurt(hp: number, block: number, amount: number): { readonly hp: number; readonly block: number } {
  const blocked = Math.min(block, amount);
  return { hp: Math.max(0, hp - (amount - blocked)), block: block - blocked };
}

export function step(s: TinyState, k: ActionKey): Stepped<TinyShape> | { readonly ok: false; readonly reason: string } {
  const l = legal(observe(s)).find((x) => x.key === k);
  if (l === undefined) return { ok: false, reason: `not legal: ${k}` };
  const a = l.action;
  const log: LogEntry<TinyEvent>[] = [];
  let n: TinyState = s;
  if (a.t === "play") {
    const card = s.hand.find((h) => h.uid === a.uid)!;
    n = { ...n, hand: n.hand.filter((h) => h.uid !== a.uid), pile: [...n.pile, card] };
    const kids: LogEntry<TinyEvent>[] = [{ e: "played", uid: card.uid, card: card.card }];
    if (card.card === "guard") {
      n = { ...n, block: n.block + 5 };
      kids.push({ e: "guard", who: "hero", amount: 5, block: n.block });
    } else {
      const foe = n.foe!;
      const h = hurt(foe.hp, foe.block, 6);
      n = { ...n, foe: { ...foe, ...h } };
      kids.push({ e: "hit", who: "foe", amount: 6, ...h });
      if (h.hp === 0) {
        kids.push({ e: "defeat", who: "foe" });
        n = { ...n, page: "reward", foe: null, block: 0 };
        kids.push({ e: "page", page: "reward" });
      }
    }
    log.push({ block: "play", label: card.card, children: kids });
  } else if (a.t === "draw") {
    const [top, ...rest] = n.pile;
    n = { ...n, hand: [...n.hand, top!], pile: rest };
    log.push({ e: "drew", uid: top!.uid, card: top!.card });
  } else if (a.t === "end") {
    const foe = n.foe!;
    const kids: LogEntry<TinyEvent>[] = [];
    let hero = { hp: n.hp, block: n.block };
    for (let i = 0; i < foe.times && hero.hp > 0; i++) {
      hero = hurt(hero.hp, hero.block, foe.hits);
      kids.push({ e: "hit", who: "hero", amount: foe.hits, ...hero });
    }
    if (hero.block > 0) kids.push({ e: "unblock" });
    n = { ...n, hp: hero.hp, block: 0 };
    const turn: Block<TinyEvent> = { block: "foeTurn", label: "Foe", children: kids };
    log.push(turn);
    if (n.hp === 0) {
      n = { ...n, page: "over", result: "lost" };
      log.push({ e: "defeat", who: "hero" }, { e: "page", page: "over" }, { e: "ended", result: "lost" });
    }
  } else {
    const fights = n.fights + 1;
    const pile = a.card === null ? n.pile : [...n.pile, { uid: 100 + fights, card: a.card }];
    if (fights >= FIGHTS) {
      n = { ...n, fights, pile, page: "over", result: "won" };
      log.push({ e: "page", page: "over" }, { e: "ended", result: "won" });
    } else {
      const foe = foeFor(fights, n.difficulty === "hard");
      n = { ...n, fights, pile, page: "fight", foe };
      log.push({ e: "page", page: "fight" }, { e: "arrive", hp: foe.hp });
    }
  }
  return { ok: true, state: n, action: a, log };
}

export function present(s: TinyState): TinyView {
  return { hp: s.hp, block: s.block, foeHp: s.foe?.hp ?? 0, foeBlock: s.foe?.block ?? 0, hand: s.hand.length };
}

export function fold(v: TinyView, e: TinyEvent): TinyView {
  switch (e.e) {
    case "hit":
      return e.who === "hero" ? { ...v, hp: e.hp, block: e.block } : { ...v, foeHp: e.hp, foeBlock: e.block };
    case "guard":
      return e.who === "hero" ? { ...v, block: e.block } : { ...v, foeBlock: e.block };
    case "played":
      return { ...v, hand: v.hand - 1 };
    case "drew":
      return { ...v, hand: v.hand + 1 };
    case "unblock":
      return { ...v, block: 0 };
    case "arrive":
      return { ...v, foeHp: e.hp, foeBlock: 0 };
    case "defeat":
      return e.who === "foe" ? { ...v, foeHp: 0, foeBlock: 0, block: 0 } : v;
    default:
      return v;
  }
}

export function differ(a: TinyView, b: TinyView): string | null {
  const diff = (Object.keys(a) as (keyof TinyView)[]).filter((k) => a[k] !== b[k]);
  return diff.length === 0 ? null : diff.map((k) => `${k}: ${a[k]} against ${b[k]}`).join(", ");
}

function walk(log: Log<TinyEvent>): TinyEvent[] {
  return log.flatMap((x) => (isBlock(x) ? walk(x.children) : [x]));
}

export function narrate(log: Log<TinyEvent>): string[] {
  return walk(log).flatMap((e) => {
    switch (e.e) {
      case "played":
        return [`You play ${e.card === "hit" ? "Hit" : "Guard"}.`];
      case "hit":
        return [e.who === "foe" ? `The foe takes ${e.amount}.` : `You take ${e.amount}.`];
      case "drew":
        return ["You draw a card."];
      case "defeat":
        return [e.who === "foe" ? "The foe falls." : "You fall."];
      default:
        return [];
    }
  });
}

/** What a view holds before an action: a card picked up. */
export type TinyLocal = { readonly picked: number | null };
export type TinyMsg = { readonly t: "pick"; readonly uid: number } | { readonly t: "drop" };
/** What the views draw from: what a player may see, the numbers as presented, and the pick. */
export type TinyModel = { readonly obs: TinyObs | null; readonly shown: TinyObs | null; readonly view: TinyView | null; readonly legal: readonly Legal<TinyShape>[]; readonly picked: number | null; readonly shell: ShellState };

export type TinyShape = {
  readonly state: TinyState;
  readonly obs: TinyObs;
  readonly action: TinyAction;
  readonly event: TinyEvent;
  readonly view: TinyView;
  readonly profile: TinyProfile;
  readonly model: TinyModel;
  readonly local: TinyLocal;
  readonly msg: TinyMsg;
  /** The fixture's run layer is one page with no places. */
  readonly place: never;
};

export const VARIANTS = [
  { name: "base", title: "Base", isDefault: true },
  { name: "sharp", title: "Sharp", isDefault: false },
] as const;

export const engine: Engine<TinyShape> = {
  schema: 1,
  contentHash: (v) => (v === null || VARIANTS.some((x) => x.name === v) ? `tiny-1-${v ?? "base"}` : null),
  variants: VARIANTS,
  newRun: (setup) => newRun(setup),
  variantOf: (s) => s.variant,
  observe,
  legal,
  step,
  present,
  fold,
  differ,
  shown: (log) => log,
  name: (_o, k) => {
    if (k.startsWith("play:")) return `Play ${k.slice(5)}`;
    if (k.startsWith("take:")) return `Take ${k.slice(5)}`;
    return k === "end" ? "End turn" : k === "draw" ? "Draw" : k === "skip" ? "Skip" : k;
  },
  narrate: (log) => narrate(log),
  own: (a) => a.t === "play",
  undoable: (a, log) => a.t === "play" && !walk(log).some((e) => e.e === "page"),
  ended: (log) => walk(log).find((e): e is Extract<TinyEvent, { e: "ended" }> => e.e === "ended")?.result ?? null,
  closesChunk: (log) => walk(log).some((e) => e.e === "page"),
  seedIfOver: (s) => (s.page === "over" ? s.seed : null),
  profiles: {
    fresh: { runs: 0, wins: 0 },
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<TinyProfile>;
      return { runs: typeof r.runs === "number" ? r.runs : 0, wins: typeof r.wins === "number" ? r.wins : 0 };
    },
    started: (p) => ({ ...p, runs: p.runs + 1 }),
    afterRun: (p, _s, result) => (result === "won" ? { ...p, wins: p.wins + 1 } : p),
  },
};

const start = newRun({ seed: 1, difficulty: "regular", variant: null });
const weak = { ...start, foe: { ...start.foe!, hp: 6 }, hand: [{ uid: 1, card: "hit" }] } satisfies TinyState;
/** One Hit from the end of its first fight or of its last, or one turn from the hero's (the tests of how a fight ends: ends.ts). */
export const nearItsEnd = { fight: weak, won: { ...weak, fights: FIGHTS - 1 }, lost: { ...start, hp: 1 } } satisfies Record<string, TinyState>;
