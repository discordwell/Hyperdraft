// The run as the shell holds it: what the page plays and what is saved are one run, Undo gives back what was there, and a run that an
// earlier build saved is opened where it stands or refused whole (packages/shell/src/game.ts `openEnvelope`).

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import { openEnvelope } from "../../../packages/shell/src/game.ts";
import { memoryStore, readSlot } from "../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../packages/shell/src/session/session.ts";
import { fight, run } from "../content/run.ts";
import { captain } from "../play/grid/players/captain.mjs";
import type { Run } from "../play/run/road.mjs";
import type { Shape } from "../client/engine.ts";
import { engine } from "../client/engine.ts";

const game = { id: "broadside", ns: "broadside" as never, engine };
const now = expectOf(game);
const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const dice = (n: number) => (of: number): number => ((n = (Math.imul(n, 1103515245) + 12345) >>> 0) >>> 8) % of;
const waits = (s: Run): boolean => s.place === "fight" && (s.fight as { waits?: number }).waits === 1;
/** What the page does where he is to order: he thinks from what he may know, and all his orders are one key. */
const his = (s: Run): string => `his:${captain(fight.veiled(fight.turned(s.fight!))).join(";")}`;
/** Some key that is legal: on wherever one can go, and a ship that was sent this turn is not sent anew. */
function some(s: Run, die: (of: number) => number): string {
  if (waits(s)) return his(s);
  const legal = run.legal(s).filter((k) => !(k as { again?: boolean }).again);
  return (legal.find((k) => k.key === "sail") ?? legal[die(legal.length)]!).key;
}
const begins = (difficulty: "hard" | "regular", store = memoryStore()): Session<Shape> =>
  Session.newRun<Shape>(game, { seed: 7, difficulty, variant: null }, { mode: "run", store, profile: engine.profiles.fresh });
const left = (state: unknown): string => JSON.stringify({ v: 2, game: "broadside", schema: engine.schema, contentHash: "an-earlier-build", variant: null, state, profile: null, kept: null, rec: null, undo: null });
/** This run, saved by an earlier build and opened by this one, or null where it is refused. */
const opened = (state: unknown): Run | null => { const o = openEnvelope<Shape>(left(state), now); return o.kind === "ok" ? o.envelope.state : null; };

// Promises of 23 December: the same keys are the same run, and one that is opened again is that run: its board, what he has ordered
// and what she has. A page read again in a match had lost the look back over it.
it("a run is the same whether the page plays it, the shell keeps it or it is opened again, and its matches are played back as they were", () => {
  const store = memoryStore();
  let s = begins("hard", store);
  let page = run.start(7, "hard", null, []);
  const die = dice(7);
  let stood: unknown[] = [];
  let matches = 0;
  for (let i = 0; i < 400 && page.end === null && matches < 1; i++) {
    const key = some(page, die);
    const was = copy(page);
    if (i === 0) expect(s.act("nothing" as ActionKey)).toMatchObject({ ok: false, reason: expect.any(String) });
    if (page.fight !== null) stood.push(copy(page.fight));
    page = run.step(page, key).state;
    expect(copy(was), `${key} has changed what it was given`).toEqual(copy(s.obs()));
    expect(s.act(key as ActionKey).ok, key).toBe(true);
    const kept = readSlot<Shape>(store, now);
    if (kept.kind !== "ok") throw new Error(kept.kind);
    if (i % 5 === 0) s = Session.resume<Shape>(game, copy(kept.envelope), { store });
    expect(copy(s.obs())).toEqual(copy(page));
    if (page.fight !== null || stood.length === 0) continue;
    expect(run.replay(copy(page.log.at(-1)!.match!)).slice(0, -1).map((b) => copy(b.state))).toEqual(stood);
    if (stood.some((f) => (f as { captain?: object }).captain)) matches++;
    stood = [];
  }
  expect(matches).toBe(1);
});

// "It should also let you undo shopping decisions and choices when you haven't moved on yet" (the owner, 2026-12-24).
it("Undo at a stop takes back every choice, the latest first, until she goes", () => {
  const tried = new Set<string>();
  for (let seed = 1; seed < 5; seed++) {
    const die = dice(seed);
    let state = run.start(seed, "hard");
    for (let stops = 0; stops < 30 && state.end === null; stops++) {
      if (state.place === "fight") state = (run as unknown as { stands(s: Run, fight: object, done: boolean): Run }).stands(state, { ...state.fight, lights: 3, over: "won" }, true); // hurt, so that there is something to mend
      if (state.end !== null) break;
      const s = Session.fixture<Shape>(game, state, engine.profiles.fresh);
      const stood: Run[] = [];
      for (let i = 0; i < 6; i++) {
        const wants = engine.legal(s.obs()).filter((l) => l.action.kind === "want" && !l.key.startsWith("plates")); // one run of the slider is one press
        if (wants.length === 0) break;
        const { key } = wants[die(wants.length)]!;
        stood.push(copy(s.obs()));
        expect(s.act(key).ok, key).toBe(true);
        tried.add(key.split(":")[0]!);
      }
      state = s.obs();
      for (const was of stood.reverse()) {
        expect(s.undo()).toBe(true);
        expect(copy(s.obs())).toEqual(was);
      }
      expect(s.undo()).toBe(false);
      for (let i = 0; i < 40 && state.place === "stop" && !run.legal(state).some((k) => k.key === "sail"); i++) state = run.step(state, some(state, die)).state;
      const goes = Session.fixture<Shape>(game, state, engine.profiles.fresh);
      expect(goes.act("sail" as ActionKey).ok).toBe(true);
      expect(goes.undoDepth()).toBe(0);
      state = goes.obs();
    }
  }
  expect(tried.size).toBeGreaterThan(12);
});

// "for easy mode it should be "when you started the fight."" (the owner, 2026-12-26.)
it("Undo on Regular leads out of a lost run, over its turns, to where the fight began", () => {
  const s = begins("regular");
  let stood: string[] = [];
  const die = dice(7);
  for (let was = "", is = s.obs(); is.end === null; was = is.place, is = s.obs()) {
    if (is.place === "fight" && was !== "fight") stood = [];
    stood.push(JSON.stringify(is));
    expect(s.act(some(is, die) as ActionKey).ok).toBe(true);
  }
  expect([s.obs().end, s.undoDepth()]).toEqual(["lost", stood.length]);
  while (s.undo()) expect(JSON.stringify(s.obs())).toBe(stood[s.undoDepth()]);
  expect(JSON.stringify(s.obs())).toBe(stood[0]);
});
it("Undo on Regular leads from the stop after a match back into it, and once she has sailed on nothing does", () => {
  const met = engine.starts!["carrier"]!(7);
  const beaten = { ...met.fight, him: { ...(met.fight as unknown as { him: object }).him, lights: 0 } };
  const o = openEnvelope<Shape>(left({ ...met, hard: "regular", fight: beaten }), now);
  if (o.kind !== "ok") throw new Error(o.kind);
  const s = Session.resume<Shape>(game, { ...o.envelope, run: { difficulty: "regular", fought: true } }, { store: memoryStore() });
  const began = JSON.stringify(s.obs());
  if (waits(s.obs())) s.act("his" as ActionKey);
  s.act("end" as ActionKey);
  expect([s.obs().act, s.obs().place]).toEqual([1, "stop"]);
  const after = s.copy();
  while (s.undo());
  expect(JSON.stringify(s.obs())).toBe(began);
  const die = dice(7);
  while (after.obs().place === "stop") expect(after.act(some(after.obs(), die) as ActionKey).ok).toBe(true);
  expect(after.undoDepth()).toBe(0);
});

// 23 December 2026: a gun that has fired stays in its bay, empty, and a match saved before that rule was refused whole. These three were
// written by the build of 05:48 that day: at a stop, before a captain has ordered, and in the middle of a turn with a gun in a bay.
it("a run of an earlier build goes on where it stood", () => {
  for (const saved of JSON.parse(readFileSync(new URL("./saved-before-guns.json", import.meta.url), "utf8")) as readonly Run[]) {
    let s = opened(saved)!;
    expect(s, `at a ${saved.place}`).not.toBeNull();
    expect([s.place, s.at, s.hull, s.deck]).toEqual([saved.place, saved.at, saved.hull, saved.deck]);
    const die = dice(1);
    for (let i = 0; i < 12 && s.end === null; i++) s = run.step(s, some(s, die)).state;
    expect(s.end !== null || run.legal(s).length > 0).toBe(true);
  }
});
it("a run with something in it that this build has not is refused whole, and so is one that is over with such a thing in it", () => {
  const die = dice(7);
  let s = run.start(7, "hard");
  while (!waits(s)) s = run.step(s, some(s, die)).state;
  expect(opened(s)).not.toBeNull();
  const gone = JSON.parse(JSON.stringify(s.fight).replaceAll(`"${s.deck[0]!}"`, '"gone"')) as object;
  for (const [what, bad] of Object.entries({ deck: { ...s, deck: ["gone", ...s.deck] }, parts: { ...s, parts: ["gone"] }, fight: { ...s, fight: gone }, over: { ...s, deck: ["gone", ...s.deck], place: "end", end: "lost", fight: null } })) expect(opened(bad), what).toBeNull();
});

// Regression (a player by hand, 28 December 2026): three minutes after a run was lost a release came, and its last page was gone, with the button that keeps it.
it("a run that has ended is there still after a release", () => {
  const die = dice(3);
  let s = run.start(3, "hard", null, []);
  for (let i = 0; i < 2_000 && s.end === null; i++) s = run.step(s, some(s, die)).state;
  expect(s.end).not.toBeNull();
  expect(opened(s)).toMatchObject({ end: s.end, deck: s.deck });
});
