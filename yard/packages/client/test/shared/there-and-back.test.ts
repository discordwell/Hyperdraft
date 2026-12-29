// UNDO, there and back. The owner, 2026-12-26: "honestly being able to undo all the way back to the beginning is kinda degen; IMO for
// easy mode it should be "when you started the fight."" and 2026-12-24: "It should also let you undo shopping decisions and
// choices when you haven't moved on yet". Whole runs in which he goes back, now a step and now all there is, opens the page again,
// and comes again the same way: every page stands as it stood, and the run goes on from it. On Hard what has shown him something stands.

import { expect, it } from "vitest";
import type { ActNo, CardUid, Difficulty, GameState } from "@yard/core";
import { callerNow, caseDef, isAsking, newRun, observe, reveals, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { assembleLog, replayRunLog, stateHash } from "@yard/protocol";
import { greedyPolicy, rand, randomPolicy } from "@yard/sim";
import { eventsOf } from "../../src/shared/preview/preview.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { RunLogBox } from "../../src/shared/session/runlog.ts";
import type { Envelope } from "../../src/shared/session/save.ts";
import { SAVE_KEY, memoryStore, readSave } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { isUndoable } from "../../src/shared/session/undo.ts";
import { testStore } from "./store-runs.ts";

/** One run. What he did in it, how far he once went back, and how many cases he won. `asks`: he uses the telephone too, which leaves little for the shop. */
function walk(n: number, difficulty: Difficulty, steps: number, asks = difficulty === "regular") {
  const store = memoryStore();
  const box = new RunLogBox({ storage: store, url: null, transport: null, commit: "test0001", enabled: true, now: () => 0, randomId: () => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}` });
  const saved = (): Envelope => { const l = readSave(store, noir); if (l.kind !== "ok") throw new Error("no save"); return l.envelope; };
  let s = Session.newRun(noir, { seed: n, difficulty }, { mode: "run", store, profile: NEW_CLIENT_PROFILE, runlog: box });
  let state: GameState = newRun(noir, { seed: seed(n), difficulty, profile: NEW_CLIENT_PROFILE });
  /** All of the run there is to see and to save, but the record, its story (kept.test.ts), how many steps go back, and the day that led into a case. */
  const seen = (): string => {
    const { rec: _, tale: _tale, was: _was, eve: _eve, back: _back, ...rest } = JSON.parse(store.getItem(SAVE_KEY)!) as Envelope;
    return JSON.stringify([s.obs(), s.told(), rest]);
  };
  const r = rand(n * 17 + 3), did = new Set<string>();
  /** Every page he can go back to, the state it shows and the step taken on it. */
  let way: { readonly page: string; readonly state: GameState; readonly key: string }[] = [];
  let page = seen(), far = 0, cases = 0;
  /** All of the way back of a page opened again, which comes a piece at a time. */
  const recall = () => { s.recall(); expect(s.undoDepth()).toBe(way.length); };
  /** Where a page is: the day, and whether in its case. */
  const where = (x: GameState): string => `${x.run.act}/${x.run.day}/${x.screen.screen === "encounter"}`;
  for (let i = 0; i < steps; i++) {
    const over = s.obs().screen.view === "over";
    if (over || r.chance(0.03)) {
      const now = saved(), { back: _, tale: _tale, was: _was, ...old } = now;
      // A save on Regular from before 2026-12-26 does not say how many go back.
      s = Session.resume(noir, difficulty === "regular" && (over || r.chance(0.5)) ? old : now, store, box);
      expect(seen()).toBe(page);
      s.recall(5);
      if (r.chance(0.5)) recall();
    }
    if (way.length > 0 && (over || r.chance(difficulty === "hard" ? 0.3 : 0.03))) {
      recall();
      const again = way.slice(over ? 0 : -(1 + Math.floor(r.next() * way.length)));
      far = Math.max(far, again.length);
      for (const was of [...again].reverse()) {
        // It is said as a player says it, with no key of the engine's.
        expect(s.undoTakes()).not.toMatch(/[:_][a-z]|#/);
        expect(s.undo()).not.toBe(false);
        expect(seen()).toBe(was.page);
      }
      if (over || r.chance(0.5)) {
        for (const x of again) { expect(seen()).toBe(x.page); expect(s.act(x.key).ok).toBe(true); }
        expect(seen()).toBe(page);
      } else {
        ({ state, page } = again[0]!);
        way = way.slice(0, -again.length);
      }
    }
    if (over) break;
    const { legal: all, screen } = s.obs(), legal = asks ? all : all.filter((l) => !isAsking(l.action)), fights = screen.view === "encounter", { key } = fights ? greedyPolicy(r, legal, state, noir) : randomPolicy(r, legal);
    const c = s.act(key), next = c.ok ? step(noir, state, c.action) : null;
    if (!c.ok || next === null || !next.ok) throw new Error(`${key} refused`);
    // What he does at another stop leaves the last one behind him.
    if (difficulty === "regular" && way.length > 0 && where(state) !== where(way.at(-1)!.state)) way = [];
    way.push({ page, state, key });
    ({ state } = next);
    page = seen();
    const depth = s.undoDepth(), { t } = c.action;
    did.add(isAsking(c.action) ? "ask" : t);
    if (difficulty === "hard") {
      if (fights && depth > 0) expect([...eventsOf(c.replay.events)].filter(({ e }) => reveals(e)), key).toEqual([]);
      // Everything bought, taken out or left goes back, and the way out to a case does not.
      if (["buyCard", "removeCard", "leaveFence", "offDuty"].includes(t)) expect(depth, t).toBeGreaterThan(0);
      // Nor does a call: the cards it laid out were not to be known.
      if (t === "follow" || isAsking(c.action)) expect(depth, key).toBe(0);
    } else {
      // The day after may bring a case of its own, and he is in that at once.
      const now = s.obs().screen, won = fights && c.runEnded !== "lost" && !(now.view === "encounter" && now.case.id === screen.case.id);
      if (won) cases++;
      expect(depth, t).toBe(won || t === "follow" ? 0 : way.length);
      if (depth === 0) expect(s.stands()).toBe(now.view === "encounter" ? "case" : "won");
    }
    way = depth === 0 ? [] : way.slice(-depth);
  }
  const replayed = replayRunLog(noir, assembleLog(s.recordLines()!), { commit: "test0001" });
  expect(replayed.ok && stateHash(replayed.state)).toBe(stateHash(state));
  return { did, far, cases, over: s.obs().screen.view === "over" };
}

it("goes over anything on Regular since the case began or he came between two, the blow he lost the run by too, and the same comes again", () => {
  // The first run that is lost after three cases won and goes back further than twenty, whatever the game deals.
  let whole = false;
  for (let n = 36; n < 46 && !whole; n++) { const { over, far, cases } = walk(n, "regular", 2000); whole = over && far > 20 && cases > 2; }
  expect(whole).toBe(true);
});

it("takes back on Hard what showed him nothing, all he does in a shop with it, and no more", () => {
  const asked = ["buyCard", "removeCard", "leaveFence", "offDuty", "follow", "play"], did = new Set<string>();
  for (let n = 3; n < 12 && !asked.every((t) => did.has(t)); n++) for (const t of walk(n, "hard", 400).did) did.add(t);
  for (let n = 3; n < 9 && !did.has("ask"); n++) for (const t of walk(n, "hard", 100, true).did) did.add(t);
  expect([...did]).toEqual(expect.arrayContaining([...asked, "ask"]));
});

// Regression (a player, 2026-12-24): Big Sal's blow hangs on a hidden roll, and with his lead on the map no answer to a caller could
// be taken back on Hard, though it showed nothing new.
it("takes an answer to a caller back on Hard with any hard case's lead on the map as it does without one", () => {
  const start = newRun(noir, { seed: seed(1), difficulty: "hard", profile: NEW_CLIENT_PROFILE }), { deal } = start.run, seen = new Set<boolean>();
  const act: ActNo = 1, hard = Object.values(noir.content.leads).filter((l) => l.act === act && l.target.kind === "case" && caseDef(noir.content, l.target.case).tier === "elite").filter((l, i) => i < 2 || String(l.id).includes("big_sal"));
  const morning = (who: string, lead: string | null): GameState | null => {
    const run = { ...start.run, deal: { ...deal!, places: { ...deal!.places, [act]: { ...deal!.places[act], callers: [who] } } }, gold: 300, leads: lead === null ? [] : [{ lead, lastDay: 11, soured: false }] } as unknown as GameState["run"];
    const day = [2, 3, 4, 5, 6, 7, 8].find((d) => callerNow(noir, { ...run, day: d })?.id === who);
    return day === undefined ? null : { ...start, screen: { screen: "board" }, run: { ...run, day } };
  };
  const goBack = (s: GameState) => observe(noir, s).legal.filter((l) => l.action.t === "mech").map((l) => { const x = step(noir, s, l.action); return x.ok && isUndoable(noir, s, l.action, x.state, x.events); });
  for (const { id: who } of noir.content.callers!.list) {
    const alone = morning(who, null);
    if (alone === null) continue;
    const as = goBack(alone);
    as.forEach((x) => seen.add(x));
    for (const { id } of hard) expect(goBack(morning(who, id)!), `${who}, with ${id}`).toEqual(as);
  }
  // Some of them have shown him what nobody could know, and stand.
  expect(seen).toEqual(new Set([true, false]));
});

// Regression (a first player on a phone, 2026-12-24): with a card lying in a spend slot UNDO took back the act before it, and
// the card stayed where it lay. What was done last goes back first, and laying a card is something he did.
it("takes a card laid in a spend slot back out of it, and what was done last goes back first", () => {
  const { store } = testStore();
  store.load(Session.newRun(noir, { seed: 1, difficulty: "regular" }, { mode: "run", store: null, profile: NEW_CLIENT_PROFILE }));
  while (store.getSnapshot().screen !== "encounter") { store.press(store.getSnapshot().obs!.legal[0]!.key); store.timeline.finish(); }
  const at = () => { const { staging, obs } = store.getSnapshot(); return { lies: [...staging.spend], obs }; };
  const lay = () => store.stage([...store.spendable()].at(-1)! as CardUid);
  const play = () => { store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play" && l.action.card !== at().lies[0])!.key); store.timeline.finish(); };
  const depth = store.getSnapshot().undoDepth;
  for (const order of [[lay], [play, lay], [lay, play]]) {
    const pages = order.map((act) => { const was = at(); act(); return was; });
    for (const was of pages.reverse()) { expect(store.undo()).toBe(true); expect(at()).toEqual(was); }
  }
  expect(store.getSnapshot().undoDepth).toBe(depth);
});

// Regression (a player by hand, 2026-12-27): the page was opened again in the middle of a turn, and the cards he had laid for a step
// were back in his hand.
it("a page opened again has the cards in the spend slots that lay there, and UNDO takes them out as before", () => {
  const storage = memoryStore(), { store } = testStore(noir, storage);
  store.newRun("regular", { seed: 1 });
  while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
  while (store.getSnapshot().screen !== "encounter") { store.press(store.getSnapshot().obs!.legal[0]!.key); store.timeline.finish(); }
  store.press(store.getSnapshot().obs!.legal.find((l) => l.action.t === "play")!.key);
  store.timeline.finish();
  for (const uid of [...store.spendable()].slice(0, 2)) store.stage(uid as CardUid);
  const lay = store.getSnapshot().staging;
  expect(lay.spend).toHaveLength(2);
  const later = testStore(noir, storage).store;
  expect(later.continueRun()).toBe(true);
  expect(later.getSnapshot().staging).toEqual(lay);
  expect([later.undo(), later.getSnapshot().staging.spend]).toEqual([true, lay.spend.slice(0, 1)]);
  // The turn after has nothing of it.
  later.press(later.endTurnKey()!);
  const third = testStore(noir, storage).store;
  third.continueRun();
  expect(third.getSnapshot().staging.spend).toEqual([]);
});

it("stands as it stood wherever he goes back to on Regular, in the middle of what is being told too", () => {
  tells(5);
});

function tells(n: number): void {
  const { store, clock } = testStore();
  store.setSettings({ speed: "normal" });
  store.newRun("regular", { seed: n });
  while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
  const quiet = () => {
    for (let i = 0; i < 300 && (i < 4 || store.getSnapshot().busy); i++) clock.advance(250);
    for (let i = 0; i < 40 && store.getSnapshot().seam !== null; i++) store.getSnapshot().cutscene !== null ? store.advanceCutscene() : store.advanceSeam();
    clock.advance(1000);
  };
  const stands = () => (({ screen, shown, obs, view, room, receipt, journal }) => ({ screen, shown, obs, view, room, receipt, journal: [...journal] }))(store.getSnapshot());
  const r = rand(n);
  let way: { readonly key: string; readonly page: ReturnType<typeof stands> }[] = [];
  quiet();
  for (let i = 0; i < 90 && store.getSnapshot().screen !== "room9"; i++) {
    const { legal } = store.getSnapshot().obs!, { key } = legal[Math.floor(r.next() * legal.length)]!;
    way.push({ key, page: stands() });
    expect(store.press(key)).toBeNull();
    // What he left behind him goes back no more.
    way = way.slice(way.length - store.getSnapshot().undoDepth);
    if (way.length > 0 && r.chance(0.15)) {
      // Before it is told to its end, or after.
      if (r.chance(0.5)) quiet(); else clock.advance(300);
      const to = Math.floor(r.next() * way.length), was = way[to]!;
      if (r.chance(0.5)) while (way.length > to) { expect(store.undo()).toBe(true); expect(stands()).toEqual(way.pop()!.page); }
      else {
        store.goTo(to);
        expect(stands()).toEqual(was.page);
        way = way.slice(0, to);
      }
    }
    quiet();
  }
  expect([store.errors, store.timeline.errors]).toEqual([[], []]);
}
