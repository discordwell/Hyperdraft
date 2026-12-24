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
import { undone } from "../play/run/undo.mjs";
import type { Shape } from "../client/engine.ts";
import { engine } from "../client/engine.ts";
import { PAGES } from "../wiki/pages.ts";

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
function met(goes: (s: Run) => boolean = () => true): Run {
  for (let seed = 1; seed < 200; seed++) {
    const { state } = played((s) => s.end !== null || (s.place === "fight" && (s.fight as Partial<Match>).captain !== undefined), seed);
    if (state.end === null && goes(state)) return state;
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
    // It is kept through every run that is won after it, and his page says so (a player's question, 24 December 2026).
    const won = engine.profiles.afterRun(profile, { ...state, deck: ["gun"], parts: [] } as Run, "won");
    expect(won.lost).toEqual(profile.lost);
    expect(PAGES.find((p) => p.id === "w:match.otherLost")?.text).toContain("the last ship you lost, however long ago that was");
  });
  it("refuses a key that is not legal", () => {
    expect(engine.step(inFight, "nothing" as ActionKey).ok).toBe(false);
  });
});

// "It should also let you undo shopping decisions and choices when you haven't moved on yet" (the owner, 2026-12-24).
describe("Undo at a stop", () => {
  const open = (state: Run): Session<Shape> => Session.fixture<Shape>(game, state, engine.profiles.fresh);
  it("takes back every kind of choice, the latest first, and says what; only Go and a further look into a wreck stand", () => {
    const every = ["after", "build", "buy", "card", "clear", "crew", "further", "keep", "leave", "mend", "next", "none", "not", "part", "pick", "place", "plates", "refit", "strike", "strip"];
    const tried = new Set<string>();
    const stood = new Set<string>();
    for (let seed = 1; seed < 40 && (tried.size < every.length || stood.size < 2); seed++) {
      let state = run.start(seed, "hard");
      let n = seed;
      const die = (of: number): number => ((n = (Math.imul(n, 1103515245) + 12345) >>> 0) >>> 8) % of;
      for (let stops = 0; stops < 60 && state.end === null; ) {
        if (state.place === "fight") {
          state = (run as unknown as { stands(s: Run, fight: object, done: boolean): Run }).stands(state, { ...state.fight, lights: 3, over: "won" }, true); // hurt, so that there is something to mend
          state = { ...state, wrecked: ["corvette"] } as Run;
          continue;
        }
        stops++;
        const s = open(state);
        const states: Run[] = [];
        const keys: string[] = [];
        for (let i = 0; i < 7; i++) {
          const wants = engine.legal(s.obs()).filter((l) => l.action.kind === "want");
          if (wants.length === 0) break;
          const { key } = wants[die(wants.length)]!;
          states.push(copy(s.obs()));
          keys.push(key);
          expect(s.act(key).ok, key).toBe(true);
          tried.add(key.split(":")[0]!);
        }
        state = s.obs();
        while (keys.length > 0) {
          expect(s.undoName(), keys.at(-1)).toMatch(/^(next: |then: )?[A-Z][^:_]*$/);
          keys.splice(-undone(keys).steps);
          expect(s.undo()).toBe(true);
          expect(copy(s.obs())).toEqual(states[keys.length]);
        }
        expect(s.undo()).toBe(false);
        // on from here, as it was with all of it: by the first way there is, and by a look where one was asked for
        const goes = open(state);
        for (let i = 0; i < 40 && goes.obs().place === "stop" && goes.obs().at === state.at && goes.obs().act === state.act; i++) {
          const legal = engine.legal(goes.obs());
          const go = legal.find((l) => l.action.kind === "go") ?? legal[die(legal.length)]!;
          expect(goes.act(go.key).ok).toBe(true);
          if (go.action.kind !== "go") continue;
          expect(goes.undoDepth(), go.key).toBe(0);
          stood.add(go.key);
        }
        state = goes.obs();
      }
    }
    expect([...tried].sort()).toEqual(every);
    expect([...stood].sort()).toEqual(["look", "sail"]);
  });
  it("is one press for one run of the slider, and holds when the run is opened again", () => {
    const store = memoryStore();
    const s = Session.newRun<Shape>(game, { seed: 7, difficulty: "regular", variant: null }, { mode: "run", store, profile: engine.profiles.fresh });
    expect(undone(["buy:a", "plates:3", "plates:less", "plates:more"])).toEqual({ steps: 3, named: 1 });
    const began = copy(s.obs());
    s.act("card:0");
    const { key } = engine.legal(s.obs()).find((l) => l.key.startsWith("next:"))!;
    const chosen = copy(s.obs());
    s.act(key);
    const kept = readSlot<Shape>(store, now);
    if (kept.kind !== "ok") throw new Error(kept.kind);
    const again = Session.resume<Shape>(game, copy(kept.envelope), { store });
    expect(again.undo()).toBe(true);
    expect(copy(again.obs())).toEqual(chosen);
    expect(again.undo()).toBe(true);
    expect(copy(again.obs())).toEqual(began);
  });
});

// "I would like undo to be *much* more generous in regular mode, basically all the way up to the last act boss!" (the
// owner, 2026-12-24.) How far back it goes is the shell's (packages/shell/src/session/way.ts); what it asks of this game is here.
describe("Undo on Regular", () => {
  it("leads out of a lost run, over its turns, its fights and its stops to where it began, and the run goes on from there", () => {
    const s = Session.newRun<Shape>(game, { seed: 7, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: engine.profiles.fresh });
    const stood: string[] = [];
    let n = 7;
    while (s.obs().end === null) {
      stood.push(JSON.stringify(s.obs()));
      const legal = run.legal(s.obs()).filter((k) => !(k as { again?: boolean }).again);
      n = (Math.imul(n, 1103515245) + 12345) >>> 0;
      expect(s.act((legal.find((k) => k.key === "sail") ?? legal[(n >>> 8) % legal.length]!).key).ok).toBe(true);
    }
    expect(s.obs().end).toBe("lost");
    expect(s.undo()).toBe(true);
    expect(s.act("end").ok).toBe(true); // the turn that lost her, played again
    expect(s.obs().end).toBe("lost");
    const places = new Set<string>();
    while (s.undo()) {
      expect(JSON.stringify(s.obs())).toBe(stood[s.undoDepth()]);
      places.add(`${s.obs().place} ${s.obs().at}`);
    }
    expect(JSON.stringify(s.obs())).toBe(stood[0]);
    expect(places.size).toBeGreaterThan(2);
  });
  it("goes no further back than the captain at the end of an act", () => {
    const met = engine.starts!["carrier"]!(7);
    const f = met.fight as unknown as { readonly him: object };
    const envelope = openEnvelope<Shape>(left({ ...met, hard: "regular", fight: { ...f, him: { ...f.him, lights: 0 } } } as unknown as Run), now);
    if (envelope.kind !== "ok") throw new Error(envelope.kind);
    const s = Session.resume<Shape>(game, { ...envelope.envelope, run: { difficulty: "regular", fought: true } }, { store: memoryStore() });
    if (run.legal(s.obs())[0]!.key === "his") s.act("his");
    expect(s.act("end").ok).toBe(true);
    expect([s.obs().act, s.obs().place]).toEqual([1, "stop"]);
    expect(s.undoDepth()).toBe(0);
    const begun = copy(s.obs());
    s.act(engine.legal(s.obs())[0]!.key);
    expect(s.undo()).toBe(true);
    expect(copy(s.obs())).toEqual(begun);
    expect(s.undo()).toBe(false);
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
    const turn = (s: Run): Run => step(step(s, his(s)), "end");
    const long = met((s) => { const one = turn(s); return one.match !== null && turn(one).match !== null; }); // some captains sink within two turns whoever gives no order
    let s = long;
    const stood = [copy(s.fight)];
    for (let i = 0; i < 2; i++) for (const k of [his(s), "end"]) { s = step(s, k); stood.push(copy(s.fight)); }
    expect(s.match!.keys.filter((k) => k.startsWith("his:")).length).toBe(2);
    expect(run.replay(copy(s.match!)).map((b) => copy(b.state))).toEqual(stood);
    const r = engine.step(long, his(long) as ActionKey);
    expect(r.ok && engine.undoable(r.action, r.log, long)).toBe(false);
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
  // Until 23 December 2026 a Frigate or a Destroyer that was lost was lost for good, and a Foundry built it again.
  it("with a ship that was lost for good keeps it, and a Foundry still builds it", () => {
    const o = openEnvelope<Shape>(left({ ...copy(old[0]!), wrecked: ["frigate"] } as Run), now);
    expect(o.kind === "ok" && (o.envelope.state as unknown as { wrecked: string[] }).wrecked).toEqual(["frigate"]);
  });
  it("is refused when it is over", () => {
    expect(engine.migrateSave!({ ...inFight, place: "end", end: "lost", fight: null }, "a", "b")).toBeNull();
  });
});
