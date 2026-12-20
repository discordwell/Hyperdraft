// The bench's engine (a fixture, first written by the X5 check on a scratch game): the chassis under a bench. In a
// fight there is no pool to spend: a card is placed on a bench of three slots (one of cost 2 takes two), a card is
// taken back, and FIRE plays the bench left to right, then the turn ends. Everything else is the chassis's own action.

import type { Action, EventBlock, GameEvent, GameState, Observation, Profile, View } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, contentHash, foldEvents, gameForRun, legalAction, newRun, observe, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, variantsOf } from "../../../../packages/core/src/index.ts";
import { actionNames, coreMarks, coreOpening, narrate } from "../../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Legal, Log, LogEntry, ShellState, Variant } from "../../../../packages/shell/src/game.ts";
import type { Cell, Dug } from "../../../../harness/scaffold/client/engine.tsx";
import { game } from "../../../../harness/scaffold/content/index.ts";

export const SLOTS = 3;
/** A bench: each slot the uid of the card standing in it (a wide card's uid in both its slots), or null. */
export type Bench = readonly (number | null)[];
export const EMPTY: Bench = [null, null, null];

/** A card's width on the bench: its cost, 1 or 2. */
export const widthOf = (cost: number | null): 1 | 2 => ((cost ?? 1) >= 2 ? 2 : 1);

export type BenchEvent = GameEvent | { readonly e: "benched"; readonly bench: Bench; readonly card: number; readonly from: string; readonly to: string };
export type BenchAction = { readonly t: "place"; readonly card: number; readonly slot: number } | { readonly t: "lift"; readonly slot: number } | { readonly t: "fire" } | { readonly t: "inner"; readonly action: Action };
export type BenchState = { readonly inner: GameState; readonly bench: Bench };
export type BenchObs = { readonly inner: Observation; readonly bench: Bench; readonly legal: readonly Legal<Shape>[] };
export type BenchView = { readonly inner: View; readonly bench: Bench };

/** `removing`: the shop's deck shown to pick a card to take out (fence.tsx), opened by a press and closed by BACK. */
export type Local = { readonly dug: readonly Dug[]; readonly rest: { readonly heal: number } | null; readonly removing: boolean };
export type Msg = { readonly t: "rested"; readonly heal: number } | { readonly t: "removing"; readonly open: boolean };
export type Model = {
  readonly obs: BenchObs | null;
  readonly shown: BenchObs | null;
  readonly view: BenchView | null;
  readonly legal: readonly Legal<Shape>[];
  readonly dug: readonly Dug[];
  readonly rest: { readonly heal: number } | null;
  readonly removing: boolean;
  readonly shell: ShellState;
};
export type Shape = {
  readonly state: BenchState;
  readonly obs: BenchObs;
  readonly action: BenchAction;
  readonly event: BenchEvent;
  readonly view: BenchView;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  /** The run layer is the template's dig grid. */
  readonly place: Cell;
};

const played = (s: GameState) => gameForRun(game, s.run);
const inFight = (o: Observation) => o.screen.view === "encounter" && o.screen.pending === null;

function legalOf(s: BenchState): Legal<Shape>[] {
  const o = observe(played(s.inner), s.inner);
  const inner = (): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as string as ActionKey, action: { t: "inner", action: l.action } }));
  if (!inFight(o) || o.screen.view !== "encounter") return inner();
  const out: Legal<Shape>[] = [];
  const on = new Set(s.bench.filter((x): x is number => x !== null));
  for (const h of o.screen.hand) {
    if (on.has(h.uid) || !o.legal.some((l) => l.action.t === "play" && l.action.card === h.uid)) continue;
    const w = widthOf(h.cost);
    for (let i = 0; i + w <= SLOTS; i++) if (s.bench.slice(i, i + w).every((x) => x === null)) out.push({ key: `place:${h.uid}:${i}` as ActionKey, action: { t: "place", card: h.uid, slot: i } });
  }
  s.bench.forEach((u, i) => {
    if (u !== null && s.bench[i - 1] !== u) out.push({ key: `lift:${i}` as ActionKey, action: { t: "lift", slot: i } });
  });
  out.push({ key: "fire" as ActionKey, action: { t: "fire" } });
  return out;
}

const benched = (bench: Bench, card: number, from: string, to: string): EventBlock => ({ block: "bench", label: "", children: [{ e: "benched", bench, card, from, to } as unknown as GameEvent] }) as unknown as EventBlock;

function fire(s: BenchState): { readonly state: BenchState; readonly log: EventBlock[] } {
  let inner = s.inner;
  let bench = [...s.bench];
  const log: EventBlock[] = [];
  for (let i = 0; i < SLOTS; i++) {
    const uid = bench[i];
    if (uid === null || uid === undefined) continue;
    const o = observe(played(inner), inner);
    if (o.screen.view !== "encounter") break;
    const enemies = o.screen.enemies.map((e) => e.uid);
    const plays = o.legal.filter((l) => l.action.t === "play" && l.action.card === uid);
    const a = plays.find((l) => l.action.t === "play" && (l.action.target === null || l.action.target === enemies[0]))?.action ?? plays[0]?.action;
    bench = bench.map((x) => (x === uid ? null : x));
    log.push(benched([...bench], uid, `bench:${i}`, "discard"));
    if (a === undefined) continue;
    const r = step(played(inner), inner, a);
    if (!r.ok) continue;
    inner = r.state;
    log.push(...r.events);
    if (!inFight(observe(played(inner), inner))) break;
  }
  // Cards the fire did not reach (the fight ended, or the chassis waits on a choice) leave the bench by events too, so the
  // presented bench ends where the state does.
  for (const uid of new Set(bench.filter((x): x is number => x !== null))) {
    const at = bench.indexOf(uid);
    bench = bench.map((x) => (x === uid ? null : x));
    log.push(benched([...bench], uid, `bench:${at}`, "hand"));
  }
  const o = observe(played(inner), inner);
  if (inFight(o)) {
    const end = o.legal.find((l) => l.action.t === "endTurn" && l.action.payload === "");
    if (end !== undefined) {
      const r = step(played(inner), inner, end.action);
      if (r.ok) {
        inner = r.state;
        log.push(...r.events);
      }
    }
  }
  return { state: { inner, bench: EMPTY }, log };
}

const innerBlocks = (log: Log<BenchEvent>): EventBlock[] => (log as unknown as EventBlock[]).filter((b) => b.block !== ("bench" as never));
function walk(entries: readonly LogEntry<BenchEvent>[], test: (e: BenchEvent) => boolean): boolean {
  for (const x of entries) if ("children" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

export const engine: Engine<Shape> = {
  schema: SCHEMA * 100 + 1,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  variants: VARIANTS,
  newRun: (setup, profile) => ({ inner: newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }), bench: EMPTY }),
  variantOf: (s) => s.inner.run.tuning ?? null,
  observe: (s) => ({ inner: observe(played(s.inner), s.inner), bench: s.bench, legal: legalOf(s) }),
  legal: (o) => o.legal,
  step: (s, key) => {
    const l = legalOf(s).find((x) => x.key === key);
    if (l === undefined) return { ok: false, reason: "That is no longer possible." };
    const a = l.action;
    if (a.t === "place") {
      const w = widthOf(observe(played(s.inner), s.inner).screen.view === "encounter" ? ((observe(played(s.inner), s.inner).screen as { hand: readonly { uid: number; cost: number }[] }).hand.find((h) => h.uid === a.card)?.cost ?? 1) : 1);
      const bench = s.bench.map((x, i) => (i >= a.slot && i < a.slot + w ? a.card : x));
      return { ok: true, state: { inner: s.inner, bench }, action: a, log: [benched(bench, a.card, "hand", `bench:${a.slot}`)] as never };
    }
    if (a.t === "lift") {
      const uid = s.bench[a.slot]!;
      const bench = s.bench.map((x) => (x === uid ? null : x));
      return { ok: true, state: { inner: s.inner, bench }, action: a, log: [benched(bench, uid, `bench:${a.slot}`, "hand")] as never };
    }
    if (a.t === "fire") {
      const r = fire(s);
      return { ok: true, state: r.state, action: a, log: r.log as never };
    }
    const la = legalAction(played(s.inner), s.inner, key as string);
    if (la === null) return { ok: false, reason: "That is no longer possible." };
    const r = step(played(s.inner), s.inner, la.action);
    if (!r.ok) return { ok: false, reason: "That is no longer possible." };
    return { ok: true, state: { inner: r.state, bench: r.state.screen.screen === "encounter" ? s.bench : EMPTY }, action: a, log: r.events as never };
  },
  present: (s) => ({ inner: playerView(s.inner), bench: s.bench }),
  fold: (v, e) => (e.e === "benched" ? { ...v, bench: (e as { bench: Bench }).bench } : { ...v, inner: foldEvents(v.inner, [{ block: "play", label: "", children: [e as GameEvent] }], statusTableOf(game)) }),
  differ: (a, b) => {
    const keys = (Object.keys(a.inner) as (keyof View)[]).filter((k) => JSON.stringify(a.inner[k]) !== JSON.stringify(b.inner[k]));
    if (JSON.stringify(a.bench) !== JSON.stringify(b.bench)) keys.push("bench" as never);
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) =>
    (log as unknown as EventBlock[]).flatMap((b) => (b.block === ("bench" as never) ? [b] : (playerEvents([b], before.inner, after.inner) as unknown as EventBlock[]))) as never,
  name: (o, key) => {
    if (key.startsWith("place:")) return "Bench a card";
    if (key.startsWith("lift:")) return "Take it back";
    if (key === "fire") return "Fire";
    return actionNames(o.inner).find((n) => (n.legal.key as string) === key)?.name ?? key;
  },
  narrate: (log, before, after) => narrate(innerBlocks(log), before.inner, after.inner, { turns: "rule" }),
  own: (a) => a.t === "place" || a.t === "lift" || (a.t === "inner" && ["scryPlace", "chooseCard", "doneChoosing"].includes(a.action.t)),
  undoable: (a) => a.t === "place" || a.t === "lift",
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(log, (e) => {
      if (e.e === "runEnded") out = (e as { result: "won" | "lost" }).result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(log, (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  // The chassis's events say each fight and play; FIRE's plays are the chassis's play blocks, the bench's own are skipped.
  marks: (log, before) => coreMarks(game, log as unknown as EventBlock[], before.inner),
  opening: (first) => coreOpening(first.inner),
  seedIfOver: (s) => (s.inner.screen.screen === "over" ? s.inner.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [] };
    },
    started: (p, s) => (p.coldOpensSeen.includes(s.inner.run.coldOpen) ? p : { ...p, coldOpensSeen: [...p.coldOpensSeen, s.inner.run.coldOpen] }),
    afterRun: (p, s) => profileAfterRun(p, s.inner),
  },
  // The pack is the chassis under the bench: a player of the pack reads `inner`. A turn it plays in a fight is made by
  // placing each card it plays where it fits, left to right, and FIRE; FIRE aims at targets of its own.
  pack: {
    state: (s) => s.inner,
    route: (s, keys) => {
      const o = observe(played(s.inner), s.inner);
      if (!inFight(o) || o.screen.view !== "encounter") return keys as ActionKey[];
      const hand = o.screen.hand;
      let bench = s.bench;
      const out: ActionKey[] = [];
      for (const k of keys) {
        const uid = Number(/^play:(\d+)/.exec(k)?.[1] ?? Number.NaN);
        const card = hand.find((h) => h.uid === uid);
        if (card === undefined || bench.includes(uid) || !o.legal.some((l) => l.action.t === "play" && l.action.card === uid)) continue;
        const w = widthOf(card.cost);
        const at = bench.findIndex((_, i) => i + w <= SLOTS && bench.slice(i, i + w).every((x) => x === null));
        if (at < 0) continue;
        bench = bench.map((x, i) => (i >= at && i < at + w ? uid : x));
        out.push(`place:${uid}:${at}` as ActionKey);
      }
      return [...out, "fire" as ActionKey];
    },
  },
};
