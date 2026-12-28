// How a step is told: what happens once is heard once and as it is seen, one after another where one comes of the other, and the page he leaves stays whole till it goes
// (KEPT.md B12 to B14, R11, R31, R39, R42, R43).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/replay.test.tsx

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Action, bossesOf, caseSlots, foldEvents, type GameEvent, type GameState, NEW_PROFILE, newRun, playerEvents, playerView, seed, statusTableOf } from "../../../../packages/core/src/index.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Beat, Block, GameShape, Log, MotionLevel, Replayer, ReplayerDeps } from "../../../../packages/shell/src/game.ts";
import { createReplayer, type Laid, layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { readMs } from "../../../../packages/shell/src/stage/timing.ts";
import { TIP_PRESS_MS } from "../../../../packages/shell/src/ui/hold.ts";
import { act } from "../../../../packages/shell/test/acted.ts";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { type Knot, mounted } from "../../../../packages/shell/test/mounted.ts";
import { fallenIn } from "../../art/fallen.ts";
import { PACK_BOSSES, soundOf } from "../../audio/cues.ts";
import { game } from "../../content/index.ts";
import { CORNERED, COUNTED } from "../../content/keys.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { foeFight, type FoeFight, lineOf, playIn, press } from "../../test/helpers/foe-fight.ts";
import { BOSSES_LATER, gameOf } from "../acts.ts";
import { cues } from "../beats.tsx";
import { bossOf } from "../../mechanics/cage/last-fight.ts";
import { CageBars, useStanding } from "../door.tsx";
import { DRESS } from "../dress.tsx";
import { counted, engine } from "../engine.tsx";
import { cageNow } from "../fight.tsx";
import { Films } from "../filming.tsx";
import client from "../index.tsx";
import { LAST_DOOR } from "../last-door.ts";
import { OPENS } from "../last-opens.ts";
import { awaited, nameOver } from "../quiet.ts";
import { PhoneSheet } from "../phone/parts.tsx";
import { openRaised } from "../raised.tsx";
import { wonModel } from "../room-behind.tsx";
import { type BeastEvent, type BeastObs, type BeastState, type CageTold, HERO, type Model, RUTH_FIGURE, type Shape, thingFigure } from "../shape.tsx";
import { CHASE, FALLS, staying } from "../skin/acts.ts";
import type { Brush, Pen } from "../skin/brush.ts";
import { FLEES, POUNCE, POUNCES } from "../skin/foe-acts.ts";
import { ROOM_ACTS, ruthAt, ruthWorks, SITS_FROM } from "../skin/room-acts.ts";
import { toldAfter } from "../slice.tsx";
import { lastShut, sceneOf, sceneWith } from "../table.tsx";
import { route } from "../views.tsx";
import { boxAt, type Form, inPage, local, pageOf, storeAt, tagged, words } from "./page.tsx";
import { finger, mouse, stand } from "./stand.tsx";

/** A pen that draws nowhere: any call of it, or of what it makes, is taken. A painting is made in an effect, which markup never runs, so here it is made as its page is drawn. */
const nowhere: unknown = new Proxy(function () {}, { get: (_, name) => (name === Symbol.toPrimitive ? () => 0 : nowhere), apply: () => nowhere, construct: () => nowhere as object, set: () => true });
vi.mock("../skin/painted.tsx", async () => {
  const { brush, DEEP_CELLS } = await vi.importActual<typeof import("../skin/brush.ts")>("../skin/brush.ts");
  return { Painted: (p: { readonly draw: (b: Brush, pen: Pen) => void }) => (p.draw(brush(nowhere as Pen, DEEP_CELLS), nowhere as Pen), null) };
});
beforeEach(() => void vi.stubGlobal("Path2D", nowhere));

const DESK = [1728, 934] as const, PHONE = [844, 390] as const;
const sized = ([w, h]: readonly [number, number]) => boxAt(h < 500 ? "phone" : "desk", { w, h });

// ---- a step's log, as the shell's own replay lays it out at Normal speed, with figures that reach each other where they stand ------------------------

type Laids = readonly Laid<Shape>[];
type Kids = (BeastEvent | Block<BeastEvent>)[];
const seenBy = (s: GameState): BeastObs => counted(s as BeastState) as BeastObs;
function layOut(s: GameState, shown: Log<BeastEvent>, level: MotionLevel = "light", before: BeastObs = seenBy(s), after: BeastObs = before): Laids {
  return layoutReplay<Shape>(engine.present(s as BeastState), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal").cues;
}
function step(s: GameState, key: string, level: MotionLevel = "light", before: BeastObs = seenBy(s)): { readonly state: GameState; readonly after: BeastObs; readonly laid: Laids; readonly events: readonly BeastEvent[] } {
  const r = engine.step(s as BeastState, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = seenBy(r.state), shown = engine.shown(r.log, before, after) as Log<BeastEvent>;
  const flat = (xs: readonly (BeastEvent | Block<BeastEvent>)[]): BeastEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children as Kids) : [x]));
  return { state: r.state, after, laid: layOut(s, shown, level, before, after), events: flat(shown as Kids) };
}
/** A card of the hand played, at a thing of the row or at nobody. */
const plays = (f: FoeFight, i: number, on: number | null = null) => step(f.s, `play:${f.hand[i]}${on === null ? "" : `:e${f.things[on]}`}`);

const all = <K extends Beat["beat"]>(laid: Laids, kind: K) => laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === kind ? [{ b: b as Extract<Beat, { readonly beat: K }>, c, at: c.at + ((b as { after?: number }).after ?? 0) }] : [])));
const heard = (laid: Laids, of: RegExp) => all(laid, "sound").filter((x) => of.test(x.b.sound));
const eventOf = (c: Laid<Shape>): BeastEvent | null => (c.cue.t === "event" ? c.cue.event : null);
const isCage = (e: BeastEvent | null, ev: string): boolean => e?.e === "mech" && e.by === "cage" && e.ev === ev;
const cageCue = (laid: Laids, ev: string): Laid<Shape> => {
  const c = laid.find((x) => isCage(eventOf(x), ev));
  if (c === undefined) throw new Error(`no ${ev} in the log`);
  return c;
};

// For what no first hand reaches, a log in the shape the pack's own steps make.
const block = (kind: string, ...children: Kids): Block<BeastEvent> => ({ block: kind, label: "", children });
const cage = (ev: string, n: number, foe?: number): BeastEvent => ({ e: "mech", by: "cage", ev, n, ...(foe === undefined ? {} : { about: { foe: foe as never } }) });
const hp = (uid: number, n: number, after: number, cause: string): BeastEvent => ({ e: "hp", unit: { unit: "enemy", uid: uid as never }, delta: -n, after, cause }) as BeastEvent;
const comes = (def: string, enemy: number): BeastEvent => ({ e: "arrived", enemy, def, hp: 10, cast: null, from: null }) as unknown as BeastEvent;

describe("a scare", () => {
  /** SCP-2006 is far off its nerve and the weak one in front of it breaks at a second Surprise!. */
  const f = foeFight(["security", "moth", "moth"], ["surprise", "surprise"], { bars: 20 });

  it("lands on the one it is for, and a moment later its noise on everybody, the near ones first; and it is heard once", () => {
    const { laid } = plays(f, 0, 0), hits = all(laid, "hit"), [blow, ...noise] = hits, row = f.things.map(thingFigure);
    expect([blow!.b.who, noise.map((x) => x.b.who).toSorted()]).toEqual([row[0], row.toSorted()]);
    // Regression (2026-12-23): one Surprise! was heard to land twice, on the blow and again on its noise.
    expect(heard(laid, /^fright\.land$/).map((x) => x.c)).toEqual([blow!.c]);
    expect([new Set(noise.map((x) => x.c)).size, noise[0]!.c.at > blow!.c.at, noise.some((x) => x.b.by !== null)]).toEqual([1, true, false]);
    // It passes along the row from the one he has just scared, whom he stands at.
    expect(noise.find((x) => x.b.after === 0)!.b.who).toBe(row[0]);
    const after = noise.map((x) => x.b.after!).toSorted((a, b) => a - b);
    for (const [i, ms] of after.slice(1).entries()) expect([ms - after[i]! >= 40, ms - after[i]! <= 80]).toEqual([true, true]);
  });

  it("that breaks a thing is told whole before it runs into the cage; its panic is heard once, on the blow", () => {
    const weak = foeFight([{ key: "moth", fright: lineOf(f, 1).nerve - 1 }, "security"], ["surprise"], { bars: 20 }), { laid, after } = plays(weak, 0, 0), ran = cageCue(laid, "ran"), who = thingFigure(weak.things[0]!);
    expect(after.turn!.cage.things.find((x) => x.uid === weak.things[0])!.inCage).toBe(true);
    // Regression (2026-12-23): its panic was heard on the blow and again on the card's own noise.
    expect(heard(laid, /^fright\.panic$/).map((x) => x.at)).toEqual([all(laid, "hit")[0]!.c.at]);
    for (const c of [...all(laid, "hit"), ...all(laid, "attack")].map((x) => x.c)) expect([c.seq < ran.seq, c.at <= ran.at]).toEqual([true, true]);
    // He waited by it for that, and runs home behind it.
    expect(all(laid, "attack")[0]!.c.beats).toContainEqual(expect.objectContaining({ who: HERO, pose: staying("beast_surprise") }));
    expect(ran.beats.filter((b) => b.beat === "pose")).toMatchObject([{ who: HERO, pose: CHASE }, { who, pose: FLEES }]);
  });

  // Regression (2026-12-22): what the Doorman let in ran on to the stage and was struck white for "-198", the nerve that had gone while it waited at the gate.
  it("is seen on a thing that waited at the gate only from what lands on it after it came in", () => {
    const moth = foeFight(["moth"]), [a] = moth.things as [number];
    const laid = layOut(moth.s, [block("enemyAct", cage("arrived", 1, a), hp(a, 3, 5, "damage")), block("play", hp(a, 2, 3, "bleeding"))]);
    expect(all(laid, "hit").map((x) => [x.b.who, x.b.amount])).toEqual([[thingFigure(a), 2]]);
  });

  // Over real runs played at random, each step: all of every Fright pops, once, on its thing; every thing caged or felled falls once; every held door hits him for its price.
  it("pops once, whoever falls falls once, and a held door hits him for its price, over random runs", () => {
    const wrong: string[] = [], seen = new Set<string>();
    for (let n = 1; n <= 12; n++) {
      let r = n * 7919, s: GameState = newRun(game, { seed: seed(n), difficulty: n % 2 === 0 ? "hard" : "regular", profile: NEW_PROFILE }), now = seenBy(s);
      const pick = <T,>(xs: readonly T[]): T => xs[(r = (r * 48271) % 2147483647) % xs.length]!;
      for (let k = 0; k < 30 && s.screen.screen === "encounter"; k++) {
        const legal = engine.legal(now), cards = legal.filter((l) => l.action.t === "play"), ends = legal.filter((l) => l.action.t !== "play"), { key } = cards.length > 0 && pick([0, 1, 1, 1]) > 0 ? pick(cards) : pick(ends);
        const { state, after, laid, events } = step(s, key, "light", now), told = new Map<string, number>(), popped = new Map<string, number>(), add = (to: Map<string, number>, who: string, much: number) => to.set(who, (to.get(who) ?? 0) + much);
        for (const e of events) {
          if (e.e === "mech" && e.by === "cage") seen.add(e.ev);
          if (e.e === "hp" && e.cause === "bleeding" && e.unit.unit === "enemy" && e.delta < 0) add(told, thingFigure(e.unit.uid), -e.delta);
          if (isCage(e, "panicked")) add(told, thingFigure((e as { about: { foe: number } }).about.foe), (e as { n: number }).n);
          if (isCage(e, "held") && all(laid.filter((x) => eventOf(x) === e), "hit")[0]?.b.amount !== (e as { n: number }).n) wrong.push(`seed ${n}, ${key}: a door held for ${(e as { n: number }).n}`);
        }
        for (const { b, c } of all(laid, "hit")) if (eventOf(c)?.e !== "hit" && b.who !== HERO) add(popped, b.who, b.amount);
        if (JSON.stringify([...told].sort()) !== JSON.stringify([...popped].sort())) wrong.push(`seed ${n}, ${key}: Fright told ${JSON.stringify([...told])}, popped ${JSON.stringify([...popped])}`);
        const fell = events.filter((e) => e.e === "defeated").length;
        if (all(laid, "defeat").length !== fell) wrong.push(`seed ${n}, ${key}: ${fell} fell, ${all(laid, "defeat").length} defeat beats`);
        [s, now] = [state, after];
      }
    }
    expect(wrong).toEqual([]);
    expect(["ran", "panicked", "shut", "burst", "held", "calmed"].filter((ev) => !seen.has(ev))).toEqual([]);
  });
});

describe("a door that shuts", () => {
  const caught = ["moth", "moth"].map((key) => ({ key, in: true as const }));

  // Regressions (2026-12-22): the things behind it went down one after another, 400 ms apart, as the bars its cell takes are told between; and the slam was heard as he set off for the door,
  // 0.3 s before it hit.
  it.each([["", 0], [", Scaffolding's bars told between", 3]])("takes all it caught at once, on its slam, and that is heard once%s", (_, scaffold) => {
    const { laid } = step(foeFight([...caught, "guard"], [], { bars: 60, before: (_es, c) => void (c.powers.scaffold = scaffold) }).s, "endTurn:press"), falls = all(laid, "defeat"), shut = cageCue(laid, "shut");
    expect([laid.some((c) => isCage(eventOf(c), "barsUp")), falls.length, new Set(falls.map((x) => x.c)).size, falls[0]!.c.at > shut.at]).toEqual([scaffold > 0, 2, 1, true]);
    expect(heard(laid, /^door\.(shut|boss)/).map((x) => x.c)).toEqual([falls[0]!.c]);
  });

  // Regression (2026-12-17): at motion off the last cell held nothing, and the page cut to the reward as the door shut.
  it("holds the fight's last cell before the cut, at motion off too, one that A Hundred Days shuts as well", () => {
    const f = foeFight([{ key: "grey", in: true }], ["hundred_days"], { bars: 200 });
    for (const [level, least] of [["light", 500], ["off", readMs(1)]] as const) for (const key of [`play:${f.hand[0]}`, "endTurn:press"]) {
      const { laid } = step(f.s, key, level), falls = all(laid, "defeat");
      expect([falls.length, falls[0]!.b.weight, all([falls[0]!.c], "hold").some((x) => x.b.ms >= least)], `${key}, ${level}`).toEqual([1, "boss", true]);
      // He shuts no door by striking.
      expect(all(laid, "pose").filter((x) => x.b.pose === "attack")).toEqual([]);
      if (level === "light") expect(heard(laid, /^door\.(shut|boss)/), key).toHaveLength(1);
    }
  });
});

describe("the last room", () => {
  const f = foeFight(["bear", "moth"]);

  // Regression (2026-12-23): Ruth was there in the same moment as the script's first line. BRIEF 5.168: she comes in, asks him, and only then gets on the terminal.
  it("has Ruth come in and stop before she speaks, and sit down once he has told her to", () => {
    const laid = layOut(f.s, [block("endTurn", comes(BOSSES_LATER.enemies.terminal, 9), cage("script", 2), cage("terminalWakes", 1))]), [came] = all(laid, "arrive"), [sits] = all(laid, "pose"), speaks = cageCue(laid, "script");
    expect([came!.b.who, speaks.at >= came!.c.at + ROOM_ACTS.comesIn.ms]).toEqual([RUTH_FIGURE, true]);
    expect([sits!.b.who, sits!.b.pose, sits!.c.at > speaks.at]).toEqual([RUTH_FIGURE, "sitsDown", true]);
    // She ends where the talk has her stand, and at the keys.
    const place = ({ x, y, size }: ReturnType<typeof ruthAt>) => [x, y, size], sat = ruthAt(SITS_FROM + ROOM_ACTS.sitsDown.ms);
    expect([place(ruthAt(ROOM_ACTS.comesIn.ms)), place(sat), sat.does]).toEqual([place(ruthAt("talks")), place(ruthWorks(0, 0)), "types"]);
  });

  // BRIEF 5.168: the second fight begins in the game, the camera on the number and then on him; and a press goes on from each part.
  it("opens SCP-3125's second fight on its field and then on him, and a press goes on from both", () => {
    const laid = layOut(f.s, [block("encounterStart", cage("fieldUp", 2), cage("beastMode", 1))]), parts = ["fieldUp", "beastMode"].map((ev) => cageCue(laid, ev));
    expect(parts[1]!.at).toBeGreaterThanOrEqual(parts[0]!.at + OPENS.field.turns);
    expect(parts.map((c) => all([c], "hold").map((x) => x.b.press))).toEqual([["over"], ["over"]]);
  });

  it("stamps no count and no Cornered, and sounds none, as its script comes to its close, on whose turn nothing hits", () => {
    const uid = f.things[0]!, mark = (key: string, n: number) => ({ e: "status", unit: { unit: "enemy", uid }, status: key, delta: n, after: n }) as unknown as BeastEvent;
    const opens = (turn: number) => layOut(f.s, [block("turnStart", { e: "turnStarted", turn: 9 } as BeastEvent, mark(COUNTED, 5), mark(CORNERED, 2), cage("script", turn))]);
    expect([7, 8].map((turn) => all(opens(turn), "status").length)).toEqual([2, 0]);
    // A status has a sound of its own, which another stands in for.
    expect(opens(8).filter((c) => eventOf(c)?.e === "status").map((c) => all([c], "sound").map((x) => x.b))).toEqual([0, 1].map(() => [expect.objectContaining({ gain: -80, instead: true })]));
  });
});

// Regression (2026-12-24): SCP-3199 came in with nothing heard, since its eggs come in by the same event and are silent; and SCP-682 came out of the Doorman's line as quietly as a chair.
it("has every boss heard as it comes in, by a sound of its own before the common one, and an egg only as it is laid", () => {
  const { s } = foeFight(["bear"]), sounds = (def: string, ...before: BeastEvent[]): readonly string[] => {
    const came = comes(def, 20), own = all(layOut(s, [block("endTurn", ...before, came)]), "sound").map((x) => x.b), said = soundOf(came as GameEvent);
    return [...(said === null || own.some((b) => b.instead === true) ? [] : [said]), ...own.map((b) => b.sound)];
  };
  const walkIn = [...PACK_BOSSES].filter((boss) => sounds(boss).includes("thing.arrive.boss"));
  for (const boss of PACK_BOSSES) expect(sounds(boss).length, boss).toBeGreaterThan(0);
  for (const def of ["beast_a2_scp_3199", "beast_a3_scp_682"]) expect(sounds(def), def).toContain("thing.arrive.boss");
  // As asked, 2026-12-24; the Doorman's later forms and SCP-3125 have their own ways in.
  expect(walkIn.map((boss) => sounds(boss).slice(1))).toEqual(walkIn.map(() => ["thing.arrive.boss"]));
  expect(new Set(walkIn.map((boss) => sounds(boss)[0])).size).toBe(walkIn.length);
  expect(sounds("beast_a2_scp_3199", { e: "mech", by: "cage", ev: "sign", n: 1, about: { foe: 1, own: { foe: 1, kind: "lays", on: { thing: 1 } } } } as unknown as BeastEvent)).not.toContain("thing.arrive.boss");
});

describe("what the things do", () => {
  // Regression (2026-12-23): at the blow that ended the run he stood there grinning at 0 health for a second, and then the page came.
  it("lays him out by the blow that ends his run, once it has landed and before the page comes, and by no other", () => {
    for (const health of [1, 60]) {
      const { laid, after } = step(foeFight(["bear"], [], { hp: health }).s, "endTurn:press", "lively"), blow = all(laid, "hit").findLast((x) => x.b.who === HERO)!, falls = all(laid, "pose").filter((x) => x.b.pose === FALLS), cut = all(laid, "cut")[0];
      expect([after.screen.view, falls.map((x) => [x.b.who, x.at > blow.c.at, x.at < cut!.c.at])]).toEqual(health === 1 ? ["over", [[HERO, true, true]]] : ["encounter", []]);
    }
  });

  // As asked, 2026-12-24: "a bit easy because they all politely waited their turn / they should all attack at once".
  it("every loose limb of SCP-3125 leaps at him in the same moment, and they land on him one close behind the other", () => {
    const f = foeFight([{ key: "spider", in: true }, "spider", "spider", "spider"], ["duck"], { bars: 60, hp: 200 }), loose = f.things.slice(1).map(thingFigure), { laid } = step(f.s, "endTurn:press");
    const leaps = all(laid, "pose").filter((x) => x.b.pose === POUNCES), lands = all(laid, "hit").filter((x) => x.b.who === HERO && !x.b.blocked).map((x) => x.c.at);
    // The one in the cage has no part in it, and nobody attacks in a moment of its own.
    expect([new Set(leaps.map((x) => x.c)).size, leaps.map((x) => x.b.who).toSorted()]).toEqual([1, loose.toSorted()]);
    // Who strikes first is the first of them from the left: the stage gives a blow to the newest attack that still owes one.
    expect(all(laid, "attack").map((x) => [x.b.who, x.c])).toEqual(loose.toReversed().map((who) => [who, leaps[0]!.c]));
    expect([all([leaps[0]!.c], "sound").length, lands.length, lands[0]! - leaps[0]!.c.at >= POUNCE.flies]).toEqual([3, 3, true]);
    expect([lands[1]! - lands[0]!, lands[2]! - lands[1]!]).toEqual([POUNCE.next, POUNCE.next]);
  });

  // Regression (2026-12-25): SCP-096 slid over the floor to him and back in its seat.
  it("SCP-096 stays where it sits to sob, and runs at him once a card was aimed at it", () => {
    const f = foeFight(["scp_096"], ["surprise", "duck"], { hp: 60 }), swings = (g: FoeFight) => all(step(g.s, "endTurn:press").laid, "attack").flatMap((x) => (x.b.who === thingFigure(f.things[0]!) ? [x.b.swing] : []));
    // On turn one it hits nobody, unless he aims at it.
    expect([swings(press(f).after), swings(playIn(f, 0, 0))]).toEqual([["sweep"], ["blow"]]);
  });

  // Regression (2026-12-24): a second bang was heard half a second after its flash with nothing to see, and those behind it were thrown back later still.
  it("SCP-7598 goes off once: one bang, and everybody it reaches is hit in that moment", () => {
    const { laid } = step(foeFight(["penguin", "monitor", "monitor"]).s, "endTurn:press"), hits = all(laid, "hit"), his = hits.find((x) => x.b.who === HERO)!.at;
    expect([heard(laid, /^fry\.whoomp$/).length, hits.length > 2, hits.every((x) => x.b.who === HERO || (x.at >= his && x.at < his + 120))]).toEqual([1, true, true]);
  });

  // Regression (2026-12-24): the scream was heard 0.9 s after the scare, over a whole animal already on its way to the cage.
  it("SCP-4743 pops and screams as it breaks, before it is on its way, and only where it breaks", () => {
    const f = foeFight([{ key: "balloons", fright: 6 }, "monitor"], ["surprise", "pay_you_to_get_in"], { bars: 20 });
    const poses = (i: number) => all(plays(f, i, 0).laid, "pose").filter((x) => x.b.who === thingFigure(f.things[0]!)).map((x) => [x.b.pose, heard([x.c], /^fry\.scream$/).length]);
    expect([poses(0), poses(1)]).toEqual([[["pops", 1]], [["flees", 0]]]);
  });
});

// ---- the page while a step is told --------------------------------------------------------------------------------------------------------------------

// Regressions (2026-12-23): as he went into a fight, the fight's actions stood over the plan as buttons, eleven reading PLAY; and with every action taken off such a page the Rest room had no
// bay left to paint, so MAKE THREE CARDS BETTER threw and the whole page was gone.
describe("the page he leaves", () => {
  /** A step in the middle of its telling, for good: the page has not come to its cut. */
  function telling<G extends GameShape>(deps: ReplayerDeps<G>): Replayer<G> {
    let tells = false;
    return { ...fakeReplayer(deps), play: () => void (tells = true), busy: () => tells };
  }
  const kindOf = (o: BeastObs, a: Action): string => `${o.screen.view === "reward" ? o.screen.choice.choice : o.screen.view === "study" ? (o.screen.does ?? "upgrade") : o.screen.view}: ${a.t === "offDuty" ? a.what : a.t}`;
  /** Every kind of step off a page between fights, in runs that shut each fight's things in as they stand and choose at random: the first state it is taken from. */
  const KINDS = ["board: travel", "board: rest", "board: study", "upgrade: upgrade", "upgrade: finishStudy", "remove: removeCard", "remove: finishStudy", "card: takeCard", "card: skipCard", "card: mech", "fence: buyCard", "fence: buyRelic", "fence: removeCard", "fence: leaveFence", ...["prizeRelic", "eliteRelic", "bossRelic"].flatMap((page) => [`${page}: takeRelic`, `${page}: leaveRelic`])];
  const STEPS = ((): ReadonlyMap<string, { readonly state: GameState; readonly key: ActionKey }> => {
    const found = new Map<string, { readonly state: GameState; readonly key: ActionKey }>();
    for (let n = 1; n <= 8 && KINDS.some((k) => !found.has(k)); n++) {
      let x = n * 7919, s: BeastState = engine.newRun({ seed: n * 1009 + 17, difficulty: "regular", variant: null }, engine.profiles.fresh);
      for (let i = 0; i < 400 && s.screen.screen !== "over" && KINDS.some((k) => !found.has(k)); i++) {
        if (s.screen.screen === "encounter") {
          s = edit(s, (es, c) => { es.run.hp = es.run.maxHp; c.bars = 200; for (const e of es.enc.enemies) putIn(es, c, e.uid); }, gameOf(s)) as BeastState;
          s = step(s, "endTurn:press").state as BeastState;
          continue;
        }
        const o = seenBy(s), { legal } = o;
        // The painted scene he is asked on has buttons of its own.
        if (o.run.onward === undefined) for (const l of legal) if (!found.has(kindOf(o, l.action))) found.set(kindOf(o, l.action), { state: s, key: l.key as unknown as ActionKey });
        const r = engine.step(s, legal[(x = (x * 48271) % 2147483647) % legal.length]!.key as unknown as ActionKey);
        if (!r.ok) throw new Error(`seed ${n}: refused`);
        s = r.state;
      }
    }
    return found;
  })();

  it("is left by every kind of step there is off a page between fights", () => {
    expect([...STEPS.keys()]).toEqual(expect.arrayContaining(KINDS));
  });

  it.each([...STEPS])("keeps its own controls and is drawn whole, %s", (_, { state, key }) => {
    const at = (replayer: typeof telling): Store<Shape> => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer });
      store.loadFixture(state as BeastState);
      return store;
    };
    const store = at(telling), sizes = [DESK, PHONE], controls = () => sizes.map((size) => [...pageOf(store, "desk", sized(size)).matchAll(/<button[^>]* data-action-key="([^"]*)"/g)].map((m) => m[1]!)), here = store.getSnapshot().model as Model, stood = controls();
    expect(stood.every((x) => x.length > 0)).toBe(true);
    expect(store.press(key)).toBeNull();
    const next = store.getSnapshot();
    expect(next.shown, "the page he leaves still stands").toBe(here.obs);
    expect(controls(), "it keeps its own controls and has none of the next page's").toEqual(stood);
    // Regression (2026-12-23): GO ON stood over the Rest room for the 0.3 s his sleep was told, and nobody could press it.
    const over = (s: Store<Shape>): string | null => client.views.over(s.getSnapshot().model as Model)?.name ?? null, after = at(fakeReplayer);
    expect(after.press(key)).toBeNull();
    after.settleNow();
    expect([null, over(after)]).toContain(over(store));
    // Whatever it is given to offer, the page he leaves is drawn.
    const to = route(here), View = (to.view === "service" ? client.views.services[to.service] : client.views[to.view]) as Parameters<typeof createElement>[0];
    for (const legal of [[], here.legal, next.legal]) for (const size of sizes) expect(inPage(store, sized(size), createElement(View, { model: { ...(next.model as Model), shown: here.obs, legal }, send: () => {}, box: sized(size) } as never)).length).toBeGreaterThan(500);
  });
});

// Regression (2026-12-25): where the cell the snake opened was the only one, the cage stood there with all its bars up again until the next turn, and the row was laid for one more, so the snake
// was half as large for a second and a half.
it("a cell opened again leaves the cage empty and the snake as large as it was, from the moment it has opened the only one", () => {
  const f = foeFight(["snake", { key: "brass", in: true }], [], { bars: 6 }), { after, events } = press(f), now = engine.observe(after.s as BeastState), shown = engine.observe(f.s as BeastState), base = storeAt(after.s).getSnapshot().model, box = boxAt("desk", { w: 1728, h: 934 });
  let told: CageTold | null = null, view = playerView(f.s), out = false;
  const tall = new Set<number>(), bars = new Set<number>(), flat = (xs: readonly unknown[]): GameEvent[] => xs.flatMap((x) => ("children" in (x as object) ? flat((x as { children: readonly unknown[] }).children) : [x as GameEvent]));
  for (const event of flat(playerEvents(events, shown as never, now as never))) {
    told = toldAfter(told, { cue: { t: "event", event: event as BeastEvent, within: [] } as never });
    view = foldEvents(view, [{ block: "turn", label: "", children: [event] } as never], statusTableOf(f.game));
    const m = { ...base, obs: now, shown, view, told } as unknown as Model;
    tall.add(Math.round(sceneWith(DRESS)(m, box)!.figures.find((g) => g.id === thingFigure(f.things[0]!))!.height));
    out ||= event.e === "arrived";
    if (out) bars.add(cageNow(m)!.bars);
  }
  expect([out, tall.size, [...bars]]).toEqual([true, 1, [0]]);
});

// Regressions (2026-12-24): the sign of the one that struck stayed over an empty floor, and "-5 HEALTH" stood under END TURN into his next hand.
it.each([["desk", DESK], ["phone", PHONE]] as const)("a turn's price stands under END TURN until the first blow lands, and not after; and the sign goes with the one who hits: %s", (form: Form, [w, h]) => {
  const box = boxAt(form, { w, h }), clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer }), model = (): Model => store.getSnapshot().model as unknown as Model;
  store.setSettings({ speed: "normal" });
  store.loadFixture(foeFight(["security", "security"], [], { hp: 60 }).s as BeastState);
  store.settleNow();
  const priced = (page: string): boolean => /HEALTH</.test(page), seen = { before: 0, struck: 0, signs: 0 };
  expect(priced(pageOf(store, form, box))).toBe(true);
  expect(store.send({ kind: "act", key: "endTurn:press" as never })).toBeNull();
  for (let t = 0; t < 150 && model().shown !== null; t++) {
    const page = pageOf(store, form, box), struck = (model().told?.struck?.length ?? 0) > 0, by = model().told?.strikes;
    expect(priced(page), `${t * 100} ms in`).toBe(!struck);
    if (by !== undefined) {
      seen.signs++;
      expect(page.slice(page.indexOf(`data-steps-with="${by}"`)), "its sign").toMatch(new RegExp(`^data-steps-with="${by}"[^>]*>[^]{0,40}<div role="group" data-intent-of="${by}"`));
    }
    seen[struck ? "struck" : "before"]++;
    clock.advance(100);
  }
  expect(Math.min(seen.before, seen.struck, seen.signs)).toBeGreaterThan(2);
});

// As asked, 2026-12-24: SCP-1471 is only there while he films. His camera goes off and on again, once, over the shut cage.
describe("the moment SCP-1471 falls", () => {
  const FRAME = 40;
  type Seen = { readonly t: number; readonly dark: boolean; readonly corners: boolean; readonly there: boolean; readonly still: boolean; readonly rest: string };
  /** The win over it, shut in alone, a picture each `FRAME`, with a press at each of `presses` pictures in the dark. */
  async function won(box: ReturnType<typeof boxAt>, presses = 0) {
    const f = foeFight([{ key: "scp_1471", in: true }], ["put_up_bars"], { bars: 200 }), id = thingFigure(f.things[0]!), clock = new ManualClock(), began = clock.now(), heardAt = new Map<string, number>(), seen: Seen[] = [];
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer }), within = (what: ReturnType<typeof createElement>) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, what);
    store.loadFixture(f.s as BeastState);
    store.replayer.subscribe((d) => (d.beats ?? []).forEach((b) => b.beat === "sound" && b.sound.startsWith("film.") && heardAt.set(b.sound, d.at! - began + (b.after ?? 0))));
    const Camera = () => createElement(Films, { m: useSnap().model as unknown as Model }), page = await mounted(within(createElement(Camera)));
    await page.after(() => store.send({ kind: "act", key: "endTurn:press" as never }));
    let left = presses;
    for (let t = 0; store.replayer.busy() && t < 8000; t += FRAME) {
      const m = store.getSnapshot().model, scene = sceneOf(m, box);
      if (m.shown === null || scene === null || !scene.figures.some((x) => x.id === HERO)) break;
      const markup = pageOf(store, "desk", box), rec = /<span[^>]* data-rec="(on|off)".*?REC<\/span><\/span>/, corners = /<svg data-dress="item" aria-hidden="true"[^>]*z-live[^>]*><path.*?<\/svg>/;
      seen.push({ t, dark: rec.exec(markup)![1] === "off", corners: corners.test(markup), there: scene.figures.some((x) => x.id === id), still: lastShut(m) === "boss", rest: markup.replace(rec, "").replace(corners, "") });
      if (left > 0 && seen.at(-1)!.dark) await page.after(() => { left--; store.replayer.skip(); });
      await page.after(() => clock.advance(FRAME));
    }
    return { seen, heardAt, id, after: store.getSnapshot().model };
  }

  it.each([["a desk", DESK], ["a phone", PHONE]] as const)("puts REC, the corners and it out together for half a second, all else as it was, and has them back before anything moves: %s", async (_, size) => {
    const { seen, heardAt } = await won(sized(size)), still = seen.filter((x) => x.still), off = seen.filter((x) => x.dark), [from, to] = [off[0]!.t, off.at(-1)!.t];
    for (const x of seen) expect([x.corners, x.there], `${x.t} ms`).toEqual([!x.dark, !x.dark]);
    expect(off.length * FRAME).toBeGreaterThanOrEqual(LAST_DOOR.boss.still / 3 - FRAME);
    expect(to - from, "once, and not in pieces").toBe((off.length - 1) * FRAME);
    // It stands in the shut cage before and after, and what is besides them never changes.
    expect([off.every((x) => x.still), still.filter((x) => x.t < from).length * FRAME > 700, still.filter((x) => x.t > to).length * FRAME > 200]).toEqual([true, true, true]);
    const last = still.filter((x) => x.t < from).at(-1)!;
    for (const x of off) expect(x.rest === last.rest, `${x.t} ms`).toBe(true);
    // His camera is heard as it goes off, and as it goes on again.
    for (const [sound, t] of [["film.off", from], ["film.on", to + FRAME]] as const) expect(Math.abs(heardAt.get(sound)! - t), `${sound} ${heardAt.get(sound)}`).toBeLessThanOrEqual(2 * FRAME);
  });

  it("holds up no press, and never leaves the cage empty behind one", async () => {
    const box = sized(DESK), { seen, id, after } = await won(box, 2);
    expect(seen.at(-1)!.dark).toBe(true);
    expect(sceneOf(wonModel(after)!, box)!.figures.map((x) => x.id)).toContain(id);
  });
});

// Regression (2026-12-24): gone forward again to a fight with bars up, nine of them dropped in and rang, where a page one goes to stands finished and silent.
it.each([false, true])("bars drop in one after another as they are put up, and stand at once and silent on a page gone to: gone to %s", async (back) => {
  // A clock that runs: on a held one everything stands as it ends up.
  const clock = Object.assign(new ManualClock(), { frozen: () => false }), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer }), rang: number[] = [], count: number[] = [];
  // As the store has it once one has gone (`goes`), and until the next step.
  (store as unknown as { back: boolean }).back = back;
  store.setSettings({ motion: "full", speed: "normal" });
  const put: { up: (n: number) => void } = { up: () => {} };
  const { useState } = await import("react");
  const Cage = () => {
    const [up, set] = useState(0);
    put.up = set;
    count.push(useStanding(up));
    return createElement(CageBars, { size: { w: 200, h: 140 }, inside: [], onLands: () => {}, tight: false, burst: false, up, old: up, wall: 0, more: 0, onRod: (n) => void rang.push(n) });
  };
  await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cage)));
  await act(async () => put.up(9));
  const atOnce = count.at(-1);
  await act(async () => clock.advance(2000));
  expect({ atOnce, then: count.at(-1), rang: rang.length }).toEqual(back ? { atOnce: 9, then: 9, rang: 0 } : { atOnce: 0, then: 9, rang: 9 });
});

describe("a card made better, looked at in the hand", () => {
  afterEach(() => (openRaised(null), vi.useRealTimers()));
  const { s, hand } = foeFight(["moth", "moth"], ["surprise", "duck"]);

  // As asked, 2026-12-24: under the words on such a card the shell said that a right click keeps them open.
  it("takes the right click of its card for itself, and says so, as the room does while a card is picked up", () => {
    const store = storeAt(s), taken = 'data-right-click="taken"', cards = tagged(pageOf(store), "data-raisable"), room = (): boolean => tagged(pageOf(store), "data-region").find((t) => t.v === "fight")!.tag.includes(taken);
    expect([cards.length, cards.every((t) => t.tag.includes(taken)), room()]).toEqual([2, true, false]);
    local(store, { t: "aim", card: hand[0] });
    expect(room()).toBe(true);
  });

  it("opens over it by a right click and by a finger's hold, and shuts by Escape and by a press beside it; it takes no action and moves no card", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const store = storeAt(s), box = boxAt("desk"), was = store.getSnapshot(), page = await stand(store, box), id = `${hand[0]}`, open = () => page.having("data-raised-of").map((k) => k.attrs.get("data-raised-of")), at = { x: 0, y: 0 };
    const root = document.body as unknown as Knot, card = () => page.having("data-raisable", id)[0]!, better = (engine.observe(s as BeastState).screen as unknown as { hand: { uid: number; upgrade: { to: { text: string } } }[] }).hand.find((c) => c.uid === hand[0])!.upgrade.to.text.split(".")[0]!;
    const rightClick = async () => (await page.press("data-raisable", id, mouse(at, { button: 2 })), await page.after(() => root.hears.get("contextmenu")!.forEach((on) => on({ type: "contextmenu", target: card(), bubbles: true, preventDefault() {}, stopPropagation() {}, ...mouse(at, { button: 2 }) }))));
    const hold = async () => (await page.press("data-raisable", id, finger(at, { timeStamp: performance.now() })), await page.after(() => vi.advanceTimersByTime(TIP_PRESS_MS + 50)));
    const escape = () => page.key("Escape", () => {}), beside = () => page.pressOn(page.having("data-region", "fight")[0]!, "mouse");
    expect(open()).toEqual([]);
    for (const [opens, shuts] of [[rightClick, escape], [hold, beside], [rightClick, rightClick]] as const) {
      await opens();
      expect([open(), words(page.having("data-raised-of")[0]!.textContent).includes(better)]).toEqual([[id], true]);
      await shuts();
      expect(open()).toEqual([]);
    }
    expect([store.getSnapshot().shell.revision, store.getSnapshot().model.aim]).toEqual([was.shell.revision, was.model.aim]);
  });

  // The phone's own way to it: the card made better stands under the card on the sheet a hold opens.
  it("stands on the card's sheet on a phone", () => {
    const o = engine.observe(s as BeastState), card = (o.screen as unknown as { hand: { uid: number }[] }).hand.find((c) => c.uid === hand[0])!, { size } = boxAt("phone");
    expect(tagged(inPage(storeAt(s), boxAt("phone"), createElement(PhoneSheet, { size, card, uid: card.uid, o, close: () => {} } as never)), "data-card-zone").map((t) => t.v)).toContain("peek");
  });
});

// LN203, LN206 to LN208: which rooms hold whom.
describe("the fallen", () => {
  const SEEDS = Array.from({ length: 1000 }, (_, i) => 1_000_000 + i * 7919), ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], mean = (act: number, row: number) => SEEDS.reduce((a, s) => a + fallenIn(s, act, row, `beast_room_${row}`).length, 0) / SEEDS.length;

  it("are the same people in the same run, act, row and room, and others in other runs", () => {
    const rooms = SEEDS.slice(0, 200).map((s) => JSON.stringify(fallenIn(s, 1, 1, "beast_open")));
    expect(SEEDS.slice(0, 200).map((s) => JSON.stringify(fallenIn(s, 1, 1, "beast_open")))).toEqual(rooms);
    expect(new Set(rooms).size).toBeGreaterThan(100);
  });

  it("lie mostly in the run's first rooms, and now and then in one later", () => {
    const first = [1, 2, 3].map((row) => mean(1, row)), later = ROWS.slice(3).map((row) => mean(1, row));
    expect([Math.min(...first) > 3 * Math.max(...later), Math.min(...later) > 0]).toEqual([true, true]);
    // A later act's first rooms are later rooms of the run.
    expect(mean(2, 1)).toBeLessThan(first[0]! / 3);
  });

  it("are read by no rule", () => {
    const yard = join(import.meta.dirname, "../../../.."), of = ["games/beast/content", "games/beast/mechanics", "games/beast/bible", "packages/core/src", "packages/sim/src"];
    const files = of.flatMap((dir) => readdirSync(join(yard, dir), { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f)).map((f) => join(yard, dir, f)));
    expect(files.length).toBeGreaterThan(100);
    expect(files.filter((f) => /art\/fallen(\.ts)?["']/.test(readFileSync(f, "utf8")))).toEqual([]);
  });
});

// As asked, 2026-12-23: before each boss it is quiet.
describe("the quiet before a boss", () => {
  // Regression (2026-12-24): four bosses that came later stood in their rooms at once, under the block's own sign.
  it("is before every boss but the Grey Man, who has the dark, and his name is over the door while he is in the room", () => {
    const m = { told: null } as Pick<Model, "told">, names = game.content.acts.flatMap((a) => bossesOf(a).map((b) => {
      const kase = game.content.cases[b.fallback]!;
      return [bossOf(game, kase)!.name.toUpperCase(), nameOver(m, kase.id, caseSlots(kase).map((x) => x.enemy as string)), nameOver(m, kase.id, [])];
    }));
    expect(names.filter((x) => x[0] !== x[1])).toEqual([["THE GREY MAN", null, null]]);
    expect(names.every((x) => x[2] === null)).toBe(true);
  });

  // Regression (2026-12-23): "-5" stood under END TURN in the Doorman's quiet, before he was in the room.
  it("has END TURN's price wait for the boss: for nobody yet, then for him, and for no one in any other fight", () => {
    const gate = BOSSES_LATER.cases.gate as string, waits = (quiet: "tape" | "named" | null, room: string, who: readonly { readonly enemy: string; readonly uid: number }[]) => awaited({ told: quiet === null ? null : { quiet } } as unknown as Pick<Model, "told">, room, who as never);
    const him = [{ enemy: BOSSES_LATER.enemies.doorman as string, uid: 4 }];
    expect([waits("tape", gate, []), waits("named", gate, []), waits(null, gate, him), waits(null, gate, []), waits(null, "beast_moths", [{ enemy: "beast_moth", uid: 4 }])]).toEqual(["nobody", "nobody", thingFigure(4), null, null]);
  });
});
