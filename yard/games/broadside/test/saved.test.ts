// The run as the shell holds it: what the page plays and what is saved are one run, and a run that an earlier build
// saved is opened where it stands or refused whole (packages/shell/src/game.ts `openEnvelope`).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import { openEnvelope } from "../../../packages/shell/src/game.ts";
import { memoryStore, readSlot } from "../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../packages/shell/src/session/session.ts";
import { fight, run } from "../content/run.ts";
import { captain } from "../play/grid/players/captain.mjs";
import type { Run } from "../play/run/road.mjs";
import type { Shape } from "../client/engine.ts";
import { engine } from "../client/engine.ts";

const old = JSON.parse(readFileSync(new URL("./saved-before-guns.json", import.meta.url), "utf8")) as readonly Run[];
const game = { id: "broadside", ns: "broadside" as never, engine };
const now = expectOf(game);
const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Keys by lot from a run's start until `done`, in the rules alone. */
function played(done: (s: Run) => boolean, seed = 7): { readonly state: Run; readonly keys: readonly string[] } {
  let state = run.start(seed, "hard");
  let n = seed;
  const keys: string[] = [];
  for (let i = 0; i < 4000 && !done(state); i++) {
    const legal = run.legal(state).filter((k) => !(k as { again?: boolean }).again); // a ship that was sent this turn is not sent anew
    n = (Math.imul(n, 1103515245) + 12345) >>> 0;
    const key = legal.find((k) => k.key === "sail")?.key ?? legal[(n >>> 8) % legal.length]!.key;
    keys.push(key);
    state = run.step(state, key).state;
  }
  if (!done(state)) throw new Error("the run never came there");
  return { state, keys };
}
const inFight = played((s) => s.place === "fight" && (s.fight as { turn?: number }).turn !== 1 && s.fight !== null).state;

type Match = { readonly captain: object; readonly waits: number; readonly him: { readonly deck: readonly string[] } };
/** A run as its first match begins: the map leads there, and the short fights before it are won by whoever plays by lot. */
function met(): Run {
  for (let seed = 1; seed < 200; seed++) {
    const { state } = played((s) => s.end !== null || (s.place === "fight" && (s.fight as Partial<Match>).captain !== undefined), seed);
    if (state.end === null) return state;
  }
  throw new Error("no run came to a captain");
}

const left = (state: Run): string => JSON.stringify({ v: 2, game: "broadside", schema: engine.schema, contentHash: "an-earlier-build", variant: null, state, profile: null, kept: null, rec: null, undo: null });

describe("the session's run", () => {
  it("is the run the page plays, key for key, and stands in the slot after every one", () => {
    const { keys } = played((s) => s.log.length > 0);
    const store = memoryStore();
    const s = Session.newRun<Shape>(game, { seed: 7, difficulty: "hard", variant: null }, { mode: "run", store, profile: engine.profiles.fresh });
    let page = run.start(7, "hard");
    for (const key of keys) {
      expect(s.act(key).ok, key).toBe(true);
      page = run.step(page, key).state;
      const o = readSlot<Shape>(store, now);
      expect(o.kind === "ok" && copy(o.envelope.state)).toEqual(copy(page));
    }
  });
  it("takes back an order of a turn, and none once the turn has ended", () => {
    const s = Session.fixture<Shape>(game, inFight, engine.profiles.fresh);
    const order = engine.legal(inFight).find((l) => { const r = engine.step(inFight, l.key); return r.ok && engine.undoable(r.action, r.log, inFight); })!;
    s.act(order.key);
    expect(s.undo()).toBe(true);
    expect(s.obs()).toEqual(inFight);
    s.act("end");
    expect(s.undoDepth()).toBe(0);
  });
  it("leaves the ship that was lost to the next run, and one that was saved before that has none", () => {
    const { state, keys } = played((s) => s.end === "lost");
    const store = memoryStore();
    const s = Session.newRun<Shape>(game, { seed: 7, difficulty: "hard", variant: null }, { mode: "run", store, profile: engine.profiles.parse(null) });
    expect(s.obs().lost).toBeUndefined();
    for (const key of keys) expect(s.act(key).ok, key).toBe(true);
    const kept = readSlot<Shape>(store, now);
    const profile = engine.profiles.parse(kept.kind === "ok" ? copy(kept.envelope.profile) : null);
    expect(profile.lost).toEqual({ deck: state.deck, parts: state.parts });
    const next = Session.newRun<Shape>(game, { seed: 8, difficulty: "hard", variant: null }, { mode: "run", store, profile });
    expect(next.obs().lost?.parts).toEqual(state.parts);
    expect(next.obs().lost?.deck.length).toBeGreaterThan(0);
    expect(engine.profiles.parse({ lost: { deck: 3 } })).toEqual({ lost: null });
  });
  it("refuses a key that is not legal", () => {
    expect(engine.step(inFight, "nothing" as ActionKey).ok).toBe(false);
  });
});

describe("a match that is over", () => {
  it("is played back from the saved run as it was, turn by turn", () => {
    const stood: unknown[] = [];
    const { keys } = played((s) => s.log.length > 0);
    let state = run.start(7, "hard");
    for (const key of keys) {
      if (state.fight !== null) stood.push(copy(state.fight));
      state = run.step(state, key).state;
    }
    const { match } = (copy(state) as Run).log[0]!;
    const back = run.replay(match!);
    expect(back.length).toBe(match!.keys.length + 1);
    expect(back.slice(0, -1).map((b) => copy(b.state))).toEqual(stood);
  });
  it("is not there for a run that was saved in a fight before matches were kept, and that run goes on", () => {
    const { match: _, ...old } = inFight;
    const o = openEnvelope<Shape>(left(old as Run), now);
    expect(o.kind).toBe("ok");
    expect(run.step(old as Run, "end").state.place).toBeDefined();
  });
});

describe("a match against a captain", () => {
  /** What the page does after every turn: he thinks from what he may know, and all his orders are one key. */
  const his = (s: Run): string => `his:${captain(fight.veiled(fight.turned(s.fight!))).join(";")}`;
  const step = (s: Run, key: string): Run => { const r = engine.step(s, key as ActionKey); if (!r.ok) throw new Error(`${key}: ${r.reason}`); return r.state; };
  const waits = (s: Run): boolean => (s.fight as Match).waits === 1;
  const began = met();

  it("is the same one when the run is opened again, before he has ordered, after it, and in the middle of a turn", () => {
    let page = began;
    let turns = 0;
    for (; turns < 3 && page.place === "fight"; turns++) {
      expect(waits(page)).toBe(true);
      const key = his(page);
      const opened = openEnvelope<Shape>(left(page), now);
      expect(opened.kind).toBe("ok");
      if (opened.kind !== "ok") return;
      expect(his(opened.envelope.state), "he orders the same again").toBe(key);
      page = step(page, key);
      let again = step(opened.envelope.state, key);
      const mine = engine.legal(page).find((l) => l.action.kind === "card");
      for (const k of [...(mine === undefined ? [] : [mine.key]), "end"]) {
        const o = openEnvelope<Shape>(left(again), now);
        expect(o.kind).toBe("ok");
        if (o.kind !== "ok") return;
        page = step(page, k);
        again = step(o.envelope.state, k);
        expect(copy(again)).toEqual(copy(page));
      }
    }
    expect(turns).toBeGreaterThan(1);
  });
  it("keeps his orders among the keys, so that it is played back without him, and Undo stops at them", () => {
    let s = began;
    const stood = [copy(s.fight)];
    for (let i = 0; i < 2; i++) for (const k of [his(s), "end"]) { s = step(s, k); stood.push(copy(s.fight)); }
    expect(s.match!.keys.filter((k) => k.startsWith("his:")).length).toBe(2);
    expect(run.replay(copy(s.match!)).map((b) => copy(b.state))).toEqual(stood);
    const r = engine.step(began, his(began) as ActionKey);
    expect(r.ok && engine.undoable(r.action, r.log, began)).toBe(false);
  });
  it("is recorded as away, neither won nor lost, when he gets away", () => {
    let s: Run = { ...began, hull: began.of, fight: { ...began.fight, turn: 40, lights: began.of } as Run["fight"] };
    for (const key of [his(s), "end"]) {
      const r = engine.step(s, key as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      if (r.state.log.length > s.log.length) {
        expect(r.state.log.at(-1)!.away).toBe(1);
        expect(engine.marks!(r.log, s, r.state)).toMatchObject([{ t: "fought", result: "away" }]);
        return;
      }
      s = r.state;
    }
    throw new Error("he did not get away");
  });
  it("is refused when his deck holds what this build has not", () => {
    const f = began.fight as Match;
    const gone = { ...began, fight: { ...f, him: { ...f.him, deck: ["gone", ...f.him.deck] } } };
    expect(openEnvelope<Shape>(left(gone as unknown as Run), now).kind).toBe("stale");
  });
});

describe("a run an earlier build saved", () => {
  it("is opened where it stands, in the middle of a fight", () => {
    const o = openEnvelope<Shape>(left(inFight), now);
    expect(o.kind).toBe("ok");
    if (o.kind === "ok") expect(copy(o.envelope.state)).toEqual(copy(inFight));
  });
  it("is refused when its deck, its parts or its fight hold what this build has not", () => {
    const card = inFight.deck[0]!;
    for (const gone of [{ ...inFight, deck: ["gone", ...inFight.deck] }, { ...inFight, parts: ["gone"] }, { ...inFight, chart: { ...inFight.chart, end: "gone" } }, { ...inFight, fight: JSON.parse(JSON.stringify(inFight.fight).replaceAll(`"${card}"`, '"gone"')) }]) expect(openEnvelope<Shape>(left(gone as Run), now).kind).toBe("stale");
  });
  // The owner, 2026-12-23: "successive damage to the front should strip armor". A run saved before that has no plates gone.
  it("goes on in the middle of a match with every plate on both bows, and loses them from then on", () => {
    type Bow = { readonly me: { readonly armor: { readonly bow: { readonly armor: number } } }; readonly him: { readonly armor: { readonly bow: { readonly armor: number } } } };
    const bows = (s: Run) => { const v = fight.see(s.fight!) as unknown as Bow; return [v.me.armor.bow.armor, v.him.armor.bow.armor]; };
    const before = (s: Run): Run => { const { worn: _, him, ...f } = copy(s.fight) as unknown as Record<string, unknown>; const { worn: __, ...h } = him as Record<string, unknown>; return { ...copy(s), fight: { ...f, him: h } as unknown as Run["fight"] }; };
    let fewest = 9;
    for (let seed = 1; seed < 40 && fewest > 3; seed++) {
      let is = played((s) => s.end !== null || (s.place === "fight" && (s.fight as Partial<Match>).captain !== undefined), seed).state;
      if (is.end !== null) continue;
      // A torpedo of hers lies right before his bow, so that a plate goes in the first turn whatever else the rules of today let happen.
      const at = is.fight as unknown as { him: { x: number; y: number; face: number }; torps: unknown[] }, [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][at.him.face] as [number, number];
      is = { ...is, fight: { ...copy(is.fight), torps: [...copy(at.torps), { id: 9999, kind: "torpedo", x: at.him.x + dx * 5, y: at.him.y + dy * 5, face: (at.him.face + 2) % 4, mine: 1, card: "torpedo", n: 4, run: 3, turns: 0, hull: 1 }] } as unknown as Run["fight"] };
      const o = openEnvelope<Shape>(left(before(is)), now);
      expect(o.kind).toBe("ok");
      if (o.kind !== "ok") return;
      let was = o.envelope.state;
      expect(bows(was)).toEqual(bows(is));
      for (let turn = 0; turn < 10 && is.place === "fight"; turn++) {
        const his = `his:${captain(fight.veiled(fight.turned(is.fight!))).join(";")}`;
        for (const key of [his, "end"]) [is, was] = [run.step(is, key).state, run.step(was, key).state];
        if (is.place !== "fight") break;
        expect(bows(was), `seed ${seed}, turn ${turn}`).toEqual(bows(is));
        fewest = Math.min(fewest, ...bows(was));
      }
    }
    expect(fewest, "no plate ever went").toBeLessThan(4);
  });
  // 2026-12-23: a gun that has fired stays in its bay, empty, and a match saved before that rule was refused whole. These three were
  // written by the build of 05:48 that day: at a stop, before a captain has ordered, and in the middle of a turn with a gun in a bay.
  it.each(old.map((s, i) => [["at a stop", "before he has ordered", "in the middle of a turn"][i]!, s] as const))("of an older make goes on where it stood: %s", (_, saved) => {
    const o = openEnvelope<Shape>(left(copy(saved)), now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    let s = o.envelope.state;
    expect([s.place, s.at, s.hull, s.deck]).toEqual([saved.place, saved.at, saved.hull, saved.deck]);
    for (let turn = 0; turn < 3 && s.place === "fight"; turn++) {
      const keys = (s.fight as unknown as Match).waits === 1 ? [`his:${captain(fight.veiled(fight.turned(s.fight!))).join(";")}`, "end"] : ["end"];
      for (const key of keys) { const r = engine.step(s, key as ActionKey); if (!r.ok) throw new Error(`${key}: ${r.reason}`); s = r.state; }
    }
    expect(engine.legal(s).length).toBeGreaterThan(0);
  });
  it("is refused when it is over", () => {
    expect(engine.migrateSave!({ ...inFight, place: "end", end: "lost", fight: null }, "a", "b")).toBeNull();
  });
});
