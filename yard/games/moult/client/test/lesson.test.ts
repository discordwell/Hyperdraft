// The lesson's words are true of the rules: every order of every step is played to its end.

import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { storageKey } from "../../../../packages/shell/src/game.ts";
import { NO_PAST } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Tried } from "../engine.tsx";
import { engine as plain } from "../engine.tsx";
import client from "../index.tsx";
import type { Lesson } from "../lesson/engine.ts";
import { LOOK, comingAs, lessonOf, readies, startOf, withLesson } from "../lesson/engine.ts";
import type { Ends } from "../lesson/steps.ts";
import { STEPS, isEnd } from "../lesson/steps.ts";
import type { Page } from "../lesson/way.ts";
import { begin, comes, isDue, isNext, leave } from "../lesson/way.ts";

const engine = withLesson(plain);
/** All that is seen: what End turn costs her, and how she wakes, is counted when it is asked. */
const told = (o: unknown) => ({ ...(o as Tried), ends: (o as Tried).ends?.(null), wakes: (o as Tried).wakes?.(), after: null });
type Seen = { readonly state: GameState; readonly o: Observation; readonly lesson: Lesson };
type Way = { readonly keys: readonly string[]; readonly seen: readonly Seen[]; readonly end: Ends };

function see(state: GameState): Seen {
  const o = engine.observe(state), lesson = lessonOf(o);
  if (lesson === null) throw new Error("the step is no lesson");
  return { state, o, lesson };
}
/** The step from its start to every end there is. */
function waysOf(n: number): readonly Way[] {
  const out: Way[] = [];
  const walk = (seen: readonly Seen[], keys: readonly string[]): void => {
    const { state, o, lesson: { now } } = seen.at(-1)!, legal = engine.legal(o);
    if (isEnd(now)) {
      expect(legal).toEqual([]);
      return void out.push({ keys, seen, end: now });
    }
    expect(legal.length, `step ${n} stands still after ${keys.join(", ")}`).toBeGreaterThan(0);
    for (const { key } of legal) {
      const r = engine.step(state, key);
      if (!r.ok) throw new Error(`${key}: ${r.reason}`);
      walk([...seen, see(r.state)], [...keys, key]);
    }
  };
  walk([see(engine.starts![startOf(n)]!(1))], []);
  return out;
}
const enc = (s: Seen) => {
  if (s.o.screen.view !== "encounter") throw new Error("no fight");
  return s.o.screen;
};
const shell = (s: Seen): number => enc(s).block;
const foe = (s: Seen): number => enc(s).enemies[0]!.hp;
const shows = (s: Seen): string => enc(s).enemies[0]!.intent!.text;
const might = (s: Seen): number => (s.state.screen.screen === "encounter" ? s.state.screen.enc.player.statuses.grit : 0);

const lost = (w: Way): number => w.seen[0]!.o.run.hp - w.seen.at(-1)!.o.run.hp;
const climbs = (w: Way): number => w.keys.findIndex((k) => k.startsWith("mech:"));

const all = STEPS.map((s, i) => ({ n: i + 1, name: s.name, ways: waysOf(i + 1) }));
const right = (n: number): readonly Way[] => all[n - 1]!.ways.filter((w) => w.end.ends === "right");
const wrong = (n: number): readonly Way[] => all[n - 1]!.ways.filter((w) => w.end.ends === "wrong");

describe("the lesson", () => {
  it.each(all)("$n, $name: has a right end, costs nothing on the way there and lets the foe live", ({ n, ways }) => {
    expect(right(n).length).toBeGreaterThan(0);
    for (const w of ways) expect(foe(w.seen.at(-1)!)).toBeGreaterThan(0);
    if (n !== 5) for (const w of right(n)) expect(w.seen.at(-1)!.o.run.hp).toBe(w.seen[0]!.o.run.hp);
  });

  // "Moult now." stood there after she had moulted, 2026-12-23.
  it.each(all)("$n, $name: asks for nothing that cannot be done", ({ ways }) => {
    const can = (s: Seen, what: string): boolean => what === "look" || s.o.legal.some(({ action: a }) => (what === "moult" ? a.t === "mech" : what === "end" ? a.t === "endTurn" : a.t === "play" && enc(s).hand.some((c) => c.uid === a.card && (c.card as string) === what)));
    for (const w of ways) for (const s of w.seen) if (!isEnd(s.lesson.now)) expect(s.lesson.now.does.filter((x) => !can(s, x)), `${w.keys.join(", ")}: ${s.lesson.now.says}`).toEqual([]);
  });

  it.each(all)("$n, $name: can be got wrong, and a blow that lands is never the right end of a step that asks for Shell", ({ n, ways }) => {
    expect(wrong(n).length).toBeGreaterThan(0);
    if (n !== 5) for (const w of ways) if (lost(w) > 0) expect(w.end.ends).toBe("wrong");
  });

  it("1: the Plate and what she wore take the whole blow, and some of it stays", () => {
    for (const w of right(1)) {
      expect(shows(w.seen[0]!)).toContain("14 damage");
      expect(shell(w.seen[0]!)).toBeLessThan(14);
      expect(shell(w.seen.at(-1)!)).toBeGreaterThan(0);
    }
  });

  it.each([1, 6])("%i: what comes through is told by its cause: out of her shell, or too little Shell", (n) => {
    for (const w of wrong(n)) {
      expect(lost(w)).toBeGreaterThan(0);
      expect(w.end.says).toBe(climbs(w) >= 0 ? "You had climbed out of your shell." : "Some of it came through.");
    }
  });

  it("2: 30 is all her shell holds, comes to 6 Might at 5 Shell each, and the Cut hits 6 harder", () => {
    for (const w of right(2)) {
      const [start, climbed, cut] = w.seen as [Seen, Seen, Seen];
      expect([shell(start), (enc(start).mech!["moult"] as unknown as { readonly holds: number }).holds]).toEqual([30, 30]);
      expect([might(start), might(climbed), shell(climbed)]).toEqual([0, 6, 0]);
      expect(foe(climbed) - foe(cut)).toBe(6 + 6);
      expect(shows(climbed)).toContain("does nothing");
    }
    for (const w of wrong(2)) expect(foe(w.seen[0]!) - foe(w.seen.at(-1)!)).toBe(6);
  });

  it("3: nothing strikes this turn, moult or not, and it strikes next turn", () => {
    for (const w of all[2]!.ways) for (const s of w.seen) expect(enc(s).incoming.total > 0).toBe(enc(s).turn > 1);
  });

  it("3: the Shell she kept on makes twice the Might it would have made the turn before", () => {
    const early = wrong(3).filter((w) => enc(w.seen.at(-1)!).turn === 1);
    for (const w of early) expect(w.end.says).toBe(`${might(w.seen.at(-1)!)} Might. Next turn the same Shell makes ${2 * might(w.seen.at(-1)!)}.`);
    for (const w of right(3)) {
      const kept = shell(w.seen.find((s) => enc(s).turn === 2)!);
      expect(might(w.seen.at(-1)!)).toBe(Math.floor((2 * kept) / 5));
      expect(w.end.says).toBe(`${might(w.seen.at(-1)!)} Might. A turn ago the same Shell gave ${Math.floor(kept / 5)}.`);
      expect(early.map((e) => might(e.seen.at(-1)!) * 2)).toContain(might(w.seen.at(-1)!));
    }
  });

  it("3: what went wrong on the second turn is what is said", () => {
    for (const w of wrong(3)) {
      const end = w.seen.at(-1)!;
      if (enc(end).turn === 1) continue;
      expect(w.end.says).toBe(climbs(w) < 0 ? "You left the Might in your shell." : "You stood there Soft, with no Plate on.");
      expect(lost(w) > 0).toBe(climbs(w) >= 0);
    }
  });

  it("4: Push It Over does the 20 in the empty shell and 4 for her Might", () => {
    for (const w of right(4)) {
      const [start, after] = w.seen as [Seen, Seen];
      expect((enc(start).mech!["moult"] as unknown as { readonly cast: number }).cast).toBe(20);
      expect([might(start), foe(start) - foe(after)]).toEqual([4, 24]);
    }
    for (const w of wrong(4)) expect([foe(w.seen[0]!) - foe(w.seen.at(-1)!), lost(w)]).toEqual([0, 0]);
  });

  it("5: it turns on her for a moult and not for a Cut, and what was shown is what comes", () => {
    for (const w of right(5)) {
      const start = w.seen[0]!, end = w.seen.at(-1)!, said = (start.o as unknown as { readonly climb: ReturnType<typeof enc> }).climb.incoming.afterBlock;
      expect(said).toBe(14);
      expect(start.o.run.hp - end.o.run.hp).toBe(climbs(w) >= 0 ? said : 0);
    }
    for (const w of wrong(5)) expect([w.keys.includes(LOOK), lost(w)]).toEqual([false, 14]);
  });

  it("6: only both Plates stop the charge, and then it lies on its back", () => {
    for (const w of right(6)) expect(shows(w.seen.at(-1)!)).toContain("On its back");
    for (const w of wrong(6)) expect(shows(w.seen.at(-1)!)).not.toContain("On its back");
    expect(right(6).every((w) => w.keys.filter((k) => k.startsWith("play:")).length === 2)).toBe(true);
  });

  it("refuses what is not open, and says why on the card", () => {
    const s = see(engine.starts![startOf(2)]!(1));
    const end = plain.legal(s.o).find((l) => l.action.t === "endTurn")!.key;
    expect([plain.step(s.state, end).ok, engine.step(s.state, end).ok]).toEqual([true, false]);
    const ended = wrong(3).find((w) => w.end.says.startsWith("4 Might"))!.seen.at(-1)!;
    expect(enc(ended).hand.find((c) => c.name === "Plate")!.why).toBe("Not in this step.");
  });

  // The press that closes the opening held the page a tenth of a second for this (2026-12-23).
  it("is worked out before it is asked for, once, and is the same step", () => {
    let seen = 0;
    const own = withLesson({ ...plain, observe: (state) => { seen++; return plain.observe(state); } }), open = (): GameState => own.starts![startOf(1)]!(1);
    for (const does of readies(own, startOf(1))) does();
    const coming = comingAs(own, startOf(1));
    expect(seen).toBe(1);
    const state = open(), o = own.observe(state);
    expect([coming?.obs, coming?.view, coming?.legal]).toEqual([o, own.present(state), own.legal(o)]);
    expect(seen).toBe(1);
    expect(told(o)).toEqual(told(see(engine.starts![startOf(1)]!(1)).o));
    expect(open()).not.toBe(state);
  });

  it("changes nothing outside its own steps", () => {
    const state = plain.newRun({ seed: 9, difficulty: "regular", variant: null }, plain.profiles.fresh);
    expect(told(engine.observe(state))).toEqual(told(plain.observe(state)));
    expect(engine.legal(engine.observe(state))).toEqual(plain.legal(plain.observe(state)));
  });
});

describe("the way to the lesson and back", () => {
  /** A browser with this in its store, its player just past the opening of a new run. */
  const clock = new ManualClock();
  function begun(past: readonly unknown[] = []): Page {
    const storage = memoryStore();
    if (past.length > 0) storage.setItem(storageKey(client.ns, "past"), JSON.stringify({ ...NO_PAST, last: past }));
    const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer }) as unknown as Page;
    store.newRun("regular", { seed: 3 });
    expect([isNext(store), isDue(store)], "over the opening").toEqual([past.length === 0, false]);
    store.closeIntro();
    return store;
  }
  const saved = (store: Page): unknown => (JSON.parse(store.deviceStore()!.getItem(storageKey(client.ns, "save"))!) as { readonly state: unknown }).state;

  it("comes once, and never to anybody who has a run behind them", () => {
    const store = begun();
    expect(isDue(store)).toBe(true);
    comes(store);
    leave(store);
    expect([store.sessionMode(), isDue(store)]).toEqual(["run", false]);
    store.newRun("regular", { seed: 4 });
    store.closeIntro();
    expect(isDue(store)).toBe(false);
    expect(isDue(begun([{ won: false, difficulty: "regular", at: null, where: null, by: null }]))).toBe(false);
  });

  it.each([1, 2, 3, 4, 5, 6])("left at step %i, the run is the one it was", (n) => {
    const store = begun(), before = saved(store), seen = told(store.obs());
    comes(store);
    store.send({ kind: "start", name: startOf(n) });
    for (const key of right(n)[0]!.keys) {
      // The foe's turn plays out, and the page takes a moment more before it takes a press.
      clock.advance(5000);
      clock.advance(5000);
      expect(store.send({ kind: "act", key: key as ActionKey })).toBe(null);
    }
    expect(isEnd(lessonOf(store.obs() as Observation)!.now)).toBe(true);
    expect(saved(store)).toEqual(before);
    leave(store);
    expect(saved(store)).toEqual(before);
    expect(told(store.obs())).toEqual(seen);
    expect(store.past.last).toEqual([]);
  });

  it("goes back to the title when it was begun there", () => {
    const store = begun();
    store.send({ kind: "title" });
    begin(store);
    leave(store);
    expect(store.sessionMode()).toBe(null);
  });
});
