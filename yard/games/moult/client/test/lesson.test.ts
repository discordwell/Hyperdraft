// The tutorial's words are true of the rules, in every order of every step, and leaving it leaves the run as it was.

import { expect, it } from "vitest";
import type { GameState, Observation } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { storageKey } from "../../../../packages/shell/src/game.ts";
import client from "../index.tsx";
import type { Lesson } from "../lesson/engine.ts";
import { lessonOf, startOf } from "../lesson/engine.ts";
import type { Ends } from "../lesson/steps.ts";
import { STEPS, isEnd } from "../lesson/steps.ts";
import type { Page } from "../lesson/way.ts";
import { goTo } from "../lesson/way.ts";
import { encounterOf } from "../table.tsx";
import { clock, openStore } from "./page.tsx";

const { engine } = client;
type Seen = { readonly state: GameState; readonly o: Observation; readonly lesson: Lesson };
type Way = { readonly keys: readonly string[]; readonly seen: readonly Seen[]; readonly end: Ends };
/** The step from its start to every end there is. */
function waysOf(n: number): readonly Way[] {
  const out: Way[] = [], see = (state: GameState): Seen => { const o = engine.observe(state); return { state, o, lesson: lessonOf(o)! }; };
  const walk = (seen: readonly Seen[], keys: readonly string[]): void => {
    const { state, o, lesson: { now } } = seen.at(-1)!;
    if (isEnd(now)) return void out.push({ keys, seen, end: now });
    const legal = engine.legal(o);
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
const enc = (s: Seen) => encounterOf(s.o)!, foe = (s: Seen): number => enc(s).enemies[0]!.hp, might = (s: Seen): number => enc(s).statuses["grit" as never] ?? 0;
const lost = ({ seen }: Way): number => seen[0]!.o.run.hp - seen.at(-1)!.o.run.hp, struck = ({ seen }: Way): number => foe(seen[0]!) - foe(seen.at(-1)!);
const all = STEPS.map((s, i) => waysOf(i + 1)), right = (n: number) => all[n - 1]!.filter((w) => w.end.ends === "right"), wrong = (n: number) => all[n - 1]!.filter((w) => w.end.ends === "wrong");
const said = (s: Seen): readonly number[] => [...s.lesson.now.says.matchAll(/\d+/g)].map((m) => Number(m[0]));

// "Moult now." stood there after she had moulted (2026-12-23).
it("each step can be got right and wrong, asks for nothing that cannot be done, and hurts her only where it went wrong", () => {
  const can = (s: Seen, what: string): boolean => what === "look" || s.o.legal.some(({ action: a }) => (what === "moult" ? a.t === "mech" : what === "end" ? a.t === "endTurn" : a.t === "play" && enc(s).hand.some((c) => c.uid === a.card && (c.card as string) === what)));
  for (const [i, ways] of all.entries()) {
    expect([right(i + 1).length > 0, wrong(i + 1).length > 0], `step ${i + 1}`).toEqual([true, true]);
    for (const w of ways) for (const s of w.seen) if (!isEnd(s.lesson.now)) expect(s.lesson.now.does.filter((x) => !can(s, x)), `${w.keys.join()}: ${s.lesson.now.says}`).toEqual([]);
    // The fifth is of a foe that smells a moult: she takes its blow and knew it.
    if (i + 1 !== 5) for (const w of right(i + 1)) expect(lost(w), `step ${i + 1}: ${w.keys.join()}`).toBe(0);
  }
});

it("the numbers in its words are those of the fight", () => {
  for (const w of right(2)) {
    const [start, climbed, cut] = w.seen as [Seen, Seen, Seen], shell = enc(start).block;
    expect([said(start), said(climbed), said(cut)]).toEqual([[shell], [might(climbed), might(climbed)], [shell / might(climbed), 1]]);
    for (const x of wrong(2)) expect(said(x.seen.at(-1)!)).toEqual([struck(x), struck(w)]);
  }
  // The Shell she keeps on is worth twice as much a turn later.
  const [early, late] = [wrong(3).filter((w) => enc(w.seen.at(-1)!).turn === 1), right(3)].map((ways) => ways.map((w) => ({ says: said(w.seen.at(-1)!), might: might(w.seen.at(-1)!) }))) as [{ says: readonly number[]; might: number }[], { says: readonly number[]; might: number }[]];
  for (const e of early) expect([e.says[0], late.some((l) => l.might === e.says[1])]).toEqual([e.might, true]);
  for (const l of late) expect([l.says[0], early.some((e) => e.might === l.says[1])]).toEqual([l.might, true]);
  for (const w of right(4)) expect([said(w.seen.at(-1)!).reduce((a, b) => a + b, 0), said(w.seen.at(-1)!)[1]]).toEqual([struck(w), might(w.seen[0]!)]);
  // Stopped, it lies on its back and loses a turn.
  for (const w of all[5]!) expect(enc(w.seen.at(-1)!).incoming.total === 0).toBe(w.end.ends === "right");
});

it("it does not come by itself, and left at any step the run is the one it was", () => {
  const saved = (store: Page): string | null => store.deviceStore()!.getItem(storageKey(client.ns, "save"));
  for (const n of STEPS.keys()) {
    const store = openStore() as unknown as Page;
    store.newRun("regular", { seed: 3 });
    store.closeIntro();
    // The title offers it (the owner, 2026-12-24).
    expect([store.inTutorial(), lessonOf(store.obs() as Observation)]).toEqual([null, null]);
    const before = saved(store), seen = JSON.stringify(store.obs());
    store.openTutorial();
    goTo(store, n + 1);
    for (const key of right(n + 1)[0]!.keys) {
      clock.advance(5000);
      clock.advance(5000);
      expect(store.send({ kind: "act", key: key as ActionKey })).toBe(null);
    }
    expect(isEnd(lessonOf(store.obs() as Observation)!.now)).toBe(true);
    store.leaveTutorial();
    expect([store.inTutorial(), saved(store) === before, JSON.stringify(store.obs()) === seen, store.past.last]).toEqual([null, true, true, []]);
  }
});
