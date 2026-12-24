// The Man o' War in the water (board/parts.ts): which of the four a fish goes for, and what each will have left. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/parts.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent, LogEntry } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { OrderKind } from "../../mechanics/types.ts";
import { fallView } from "../../mechanics/fall/observe.ts";
import { Water } from "../../test/helpers/water.ts";
import { boardOf, strikesPart } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { homes, kinSize } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import type { PgState } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { DESK, modelOf } from "./told.ts";

const PHONE = (() => {
  const b = boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no phone");
  return b.box;
})();
type Sent = readonly [who: string, kind: OrderKind, at?: string];
const manOWar = new Water({ hunt: "boss-1d", floor: ["sperm-whale", "moray", "rockfish"], health: 55 });
const uid = (key: string): number => Number(manOWar.foe(`kin-${key}-1`));
const board = (...sent: readonly Sent[]) => planned(manOWar, ...sent.map(([who, kind, at]) => [who, kind, at === undefined ? undefined : uid(at)] as const));
function planned(water: Water, ...sent: readonly (readonly [who: string, kind: OrderKind, at?: number | undefined])[]) {
  const orders = sent.map(([who, kind, at]) => ({ follower: water.follower(who).id, kind, ...(at === undefined ? {} : { at }) }));
  const state: PgState = { inner: water.state, draft: { ...NO_DRAFT, orders }, spending: false };
  const m = modelOf(state);
  return { b: boardOf(m)!, m };
}
const left = (b: ReturnType<typeof board>["b"]): readonly (number | undefined)[] => [b.hunter!.body!.then?.toughness, ...b.kin.map((k) => k.then?.toughness)];

describe("the Man o' War's four", () => {
  it("are one health in parts, and each shows its own", () => {
    const { b } = board();
    expect([b.hunter!.hp, b.hunter!.body!.plate.toughness + b.kin.reduce((n, k) => n + k.plate.toughness, 0)]).toEqual([55, 55]);
    expect(left(b)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("a fish goes for the one it is sent at, and for the sail where it is sent at none", () => {
    const { b } = board(["moray", "s", "mouth"], ["rockfish", "s"]);
    const [mouth] = b.kin;
    expect(b.fish.map((f) => strikesPart(b, f)?.uid ?? null)).toEqual([null, mouth!.uid, null]);
    expect(left(b)).toEqual([b.hunter!.body!.plate.toughness - 2, 14 - 3, undefined, undefined]);
  });

  it("one that falls makes the strikes of the rest harder before the turn is ended", () => {
    const of = (b: ReturnType<typeof board>["b"]): Readonly<Record<string, readonly number[]>> => Object.fromEntries(b.lanes.map((l) => [String(l.ref), b.lanes.filter((x) => x.ref === l.ref).map((x) => x.amount)]));
    const [was, is] = [of(board().b), of(board(["sperm-whale", "s", "tentacle"], ["moray", "s", "tentacle"], ["rockfish", "s", "tentacle"]).b)];
    const sting = String(uid("tentacle"));
    expect(is[sting] ?? []).toEqual([]);
    for (const ref of Object.keys(was).filter((r) => r !== sting)) expect([ref, is[ref]]).toEqual([ref, was[ref]!.map((n) => n + 2)]);
  });

  it("in a turn that wins all four fall, the last one too", () => {
    const w = new Water({ hunt: "boss-1d", floor: ["sperm-whale^90", "moray^90", "rockfish^90", "krill^90"], health: 66 });
    const orders = (["", "mouth", "tentacle", "brood"] as const).map((k, i) => ({ follower: w.s.followers[i]!.id, kind: "s" as const, ...(k === "" ? {} : { at: Number(w.foe(`kin-${k}-1`)) }) }));
    const b = boardOf(modelOf({ inner: w.state, draft: { ...NO_DRAFT, orders }, spending: false }))!;
    expect([b.hunter!.dies, ...b.kin.map((k) => k.dies)]).toEqual([true, "end", "end", "end"]);
  });

  it.each([["desk", DESK], ["phone", PHONE]] as const)("hang apart from one another on a %s, inside the water", (_, screen) => {
    const { b, m } = board();
    const at = measureOf(layoutFor(m, screen)!.stage, screen === PHONE);
    const places = homes(b, at);
    const seen = b.kin.map((k) => ({ ...kinSize(k), ...places.get(k.uid)! }));
    for (const a of seen) expect([a.x - a.w / 2 >= 0, a.x + a.w / 2 <= at.W + 8, a.y - a.h / 2 >= -8]).toEqual([true, true, true]);
    for (const [i, a] of seen.entries()) for (const c of seen.slice(i + 1)) expect(Math.abs(a.x - c.x)).toBeGreaterThan(Math.min(a.w, c.w) * 0.6);
  });
});

describe("the Fire Body", () => {
  const fresh = new Water({ hunt: "boss-2d" });
  const mark = fallView(fresh.es, fresh.s).hunter!.own!.at!;
  /** 8 above half its health: a Krill leaves it whole, a Sperm Whale (9) does not. */
  function whole(): Water {
    const w = new Water({ hunt: "boss-2d", floor: ["sperm-whale", "krill"] });
    (w.es.enc.enemies[0]! as { hp: number }).hp = mark + 8;
    return w;
  }

  it("says before the turn is ended whether that breaks it, and what each half will have", () => {
    const w = whole();
    const said = (...who: readonly string[]) => { const h = planned(w, ...who.map((k) => [k, "s"] as const)).b.hunter!; return [h.hp, h.after, h.splits, h.own!.turns]; };
    expect([said("krill"), said("sperm-whale")]).toEqual([[mark + 8, mark + 7, null, false], [mark + 8, mark - 1, mark - 1, true]]);
  });

  // Regression (by finger, 2026-12-24): its new half was given its health and no event told it, so the page showed another fight than the game's own.
  it("breaks on the page as in the game: what the turn's events make of the view is the next state's own", () => {
    const w = whole();
    const orders = [{ follower: w.follower("sperm-whale").id, kind: "s" as const }];
    const before: PgState = { inner: w.state, draft: { ...NO_DRAFT, orders }, spending: false };
    const r = engine.step(before, KEY.endTurn({ orders, spend: [] }));
    if (!r.ok) throw new Error(r.reason);
    const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
    const events = flat(engine.shown(r.log, engine.observe(before), engine.observe(r.state)) as unknown as readonly LogEntry[]);
    expect(events.some((e) => e.e === "arrived")).toBe(true);
    expect(engine.differ(events.reduce((v, e) => engine.fold(v, e), engine.present(before)), engine.present(r.state))).toBeNull();
  });

  it.each([["desk", DESK], ["phone", PHONE]] as const)("broken, its halves are apart from one another on a %s, inside the water, and each shows its own", (_, screen) => {
    const w = whole().end([["sperm-whale", "s"]]);
    const back = w.es.enc.enemies.find((e) => Number(e.uid) !== Number(w.foe("hunter")))!;
    const { b, m } = planned(w, ["krill", "s", Number(back.uid)]);
    expect([b.hunter!.hp, b.hunter!.after, b.hunter!.body!.plate.toughness, ...b.kin.flatMap((k) => [k.plate.toughness, k.then?.toughness])]).toEqual([2 * mark - 2, 2 * mark - 3, mark - 1, mark - 1, mark - 2]);
    const at = measureOf(layoutFor(m, screen)!.stage, screen === PHONE);
    const places = homes(b, at);
    const [half] = b.kin.map((k) => ({ ...kinSize(k), ...places.get(k.uid)! }));
    expect([half!.x - half!.w / 2 >= 0, half!.x + half!.w / 2 <= at.W + 8, half!.y - half!.h / 2 >= -8, half!.y + half!.h / 2 <= at.H + 8]).toEqual([true, true, true, true]);
  });
});
