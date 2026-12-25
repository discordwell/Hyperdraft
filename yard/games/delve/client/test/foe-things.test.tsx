// What a foe has of its own on the course (foe-things.tsx, 2026-12-22): where it is before the Work, what the foe has done
// with it while the turn is replayed, and that nothing of the last turn is left when the next one starts. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/foe-things.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { KING } from "../../content/act3/index.ts";
import type { FoeSign } from "../../mechanics/types.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { COLD_TO, COMES_UP, CRACKS_ON, DIGS_SEAM, FREEZES, GNAWS, GOES_UNDER, HURLS, ROLLS_INTO, ROUNDS, SPILLS, STOPPED, TUNNELS, WOKEN_UP, doingOf } from "../foe-looks.ts";
import { coilEnd } from "../coils.tsx";
import { CHIPS_H, FoeThings, carriedTo, doneTo, goesBy, headsOver, shieldAt, thingsOn } from "../foe-things.tsx";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { asShown, foeFight } from "../../test/helpers/foe-fight.ts";
import type { CourseView, DelveEvent, DelveObs, DelveState, DelveView, Shape } from "../shape.tsx";
import { BELOW, lastOf } from "../plan.ts";
import { HERO, HERO_OUT, KEY, foeFigure } from "../shape.tsx";
import { figure, figureAspect, modelOf, plain, posesOf, tallOf } from "../skin/cast.ts";
import { FOE_THINGS, foeThing } from "../skin/foe-things.ts";
import type { FightLayout } from "../table.tsx";
import { besideShown, cellAt, courseNow, fightLayout, foesDid, layoutOfModel, lying, stillDone, wallsHit } from "../table.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import { signsOf } from "../signs.tsx";

const block = (at: number, over: object = {}) => ({ at, stands: null, face: false, rime: false, ...over });
const course = (foes: readonly object[], blocks: readonly object[] = [0, 1, 2, 3, 4].map((at) => block(at))) => ({ foes, blocks }) as unknown as CourseView;
const none: ReadonlySet<number> = new Set();
const seen = (c: CourseView, covered = none, signs: readonly FoeSign[] = []) => thingsOn(c, covered, signs).map((t) => [t.thing, t.block, t.layer]);

/** A Work as the page plays it. */
function flights(s: DelveState) {
  const r = engine.step(s, KEY.work);
  if (!r.ok) throw new Error(r.reason);
  const [before, after] = [engine.observe(s), engine.observe(r.state)];
  const laid = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level: "light", reach: () => 0 } } as never, "normal").cues;
  return { state: r.state, laid, beats: laid.flatMap((c) => c.beats) };
}
/** What the foes have done in the turn a cue's page is on, as it is told by then. */
function toldBy(c: { readonly view: DelveView }): readonly FoeSign[] {
  const turn = c.view.inner.encounter?.turn;
  return (c.view.signs ?? []).flatMap((s) => (s.turn === turn ? [s.sign] : []));
}

describe("what the foes have on the course", () => {
  it("holds a Hound's head over its block, behind what lies there, and brings its teeth down over it as it bites", () => {
    const c = course([{ uid: 7, ask: "hound", at: 2 }, { uid: 8, ask: "hound", at: 3 }]);
    expect(seen(c, new Set([2]))).toEqual([["hound", 2, "behind"], ["hound", 3, "behind"]]);
    expect(seen(c, new Set([2]), [{ foe: 7, kind: "bite", on: { block: 2 }, n: 9 }])).toEqual([["hound-bites", 2, "front"], ["hound", 3, "behind"]]);
    expect([...headsOver(c)]).toEqual([2, 3]);
  });

  // 2026-12-22, as asked: "What he does to a wall must be seen on the wall (it cracks or falls there), not only read".
  it("splits a wall as his blow lands on it and has it down in a heap as he breaks it, and leaves neither for the next turn", () => {
    const hit = (health: number) => {
      const f = foeFight([{ key: "maren", move: "Break" }], [{ stands: { kind: "wall", health } }], { hard: true, lit: true });
      const { laid, state } = flights({ inner: f.s, row: [] }), o = engine.observe({ inner: f.s, row: [] }), uid = f.uids[0]! as unknown as number;
      const how = laid.map((c) => wallsHit({ obs: o, shown: null, view: c.view })[uid]);
      return [[...new Set(how)], wallsHit({ obs: engine.observe(state), shown: null, view: laid.at(-1)!.view })[uid]];
    };
    expect(hit(90)).toEqual([[undefined, "cracks"], undefined]);
    expect(hit(20)).toEqual([[undefined, "cracks", "falls"], undefined]);
  });

  // Regression (2026-12-24, seen on the page): the wall One Last Job had thrown down stood on its block, whole and at 24
  // health, as both foes hit her past it.
  it("has what One Last Job throws down off its block from then on, before a foe hits her", () => {
    const f = foeFight([{ key: "hallminer" }], [{ stands: { kind: "wall", health: 9 } }, "lastjob"], { lit: true }), [wall, job] = f.uids as unknown as [number, number];
    const s: DelveState = { inner: f.s, row: [{ uid: job, at: 0 }] }, o = engine.observe(s), { laid } = flights(s);
    const stands = laid.map((c) => courseNow({ obs: o, shown: o, view: c.view })!.blocks[0]!.stands?.uid), hurt = laid.findIndex((c) => c.view.inner.hp < laid[0]!.view.inner.hp);
    expect([[...new Set(stands)], hurt > 0, stands[hurt]]).toEqual([[wall, undefined], true, undefined]);
  });

  it("draws nothing for a foe with no block of its own", () => {
    expect(seen(course([{ uid: 7, ask: "hound" }, { uid: 8 }]))).toEqual([]);
  });

  it("hangs a Crawler over what lies on its block, faint where it goes next, and a Miner's pick in its block until it strikes", () => {
    const c = course([{ uid: 7, ask: "crawler", at: 3, next: 2 }, { uid: 8, ask: "household", at: 1 }]);
    expect(thingsOn(c, new Set([3]), []).map((t) => [t.thing, t.block, t.from, t.faint === true])).toEqual([["crawler", 3, "hangs", false], ["crawler", 2, "hangs", true], ["pick", 1, "face", false]]);
    expect(seen(c, none, [{ foe: 8, kind: "pick", on: { block: 1 }, n: 12 }]).map((t) => t[0])).toEqual(["crawler", "crawler"]);
  });

  // 2026-12-23, as asked: "the player must see BEFORE the blow that the Hound goes in after the Miner": behind the wall both were under its chips.
  it("has a hole at the foot of the wall a Miner digs under, with his pick in it until it strikes and the head of the Hound that goes in after him", () => {
    const c = course([{ uid: 8, ask: "household", at: 1, mines: 5 }, { uid: 7, ask: "hound", at: 1, mines: 5 }]);
    expect(seen(c)).toEqual([["hole", 1, "front"], ["pick-under", 1, "front"], ["hound", 1, "front"]]);
    expect(seen(c, none, [{ foe: 8, kind: "pick", on: { block: 1 }, n: 18 }, { foe: 7, kind: "bite", on: { block: 1 }, n: 28 }])).toEqual([["hole", 1, "front"], ["hound-bites", 1, "front"]]);
    expect([...headsOver(c)]).toEqual([]);
    expect(seen(course([{ uid: 8, ask: "household", at: 1, mines: "next" }]))).toEqual([["pick", 1, "front"]]);
  });

  // Regression (a first player, 2026-12-22): a Crawler sat on the figures over its block, the tier a card fires at among them.
  it("hangs a Crawler inside its cell, under the marks over the block and the chips of what stands there, at every size and length of course", () => {
    const sizes = [...SIZE_GRID.map(([w, h]) => ({ w, h, form: "desk" as const })), { w: 1728, h: 934, form: "desk" as const }, ...PHONE_SIZES.map((s) => ({ ...s, form: "phone" as const }))];
    for (const { w, h, form } of sizes)
      for (let len = 4; len <= 14; len++)
        for (const stands of form === "desk" ? [null, { uid: 9 }] : [null]) {
          const b = boxFor({ w, h }, form);
          if (!b.ok) throw new Error("no box");
          const l = fightLayout(b.box, [7], 0, len, 0);
          const c = course([{ uid: 7, ask: "crawler", at: 1 }], Array.from({ length: len }, (_, at) => block(at, at === 1 ? { stands } : {})));
          const drawn = renderToStaticMarkup(createElement(FoeThings, { layer: "front", course: c, covered: none, signs: [], l }));
          const [top, tall] = [/top:([\d.]+)px/, /height:([\d.]+)px/].map((r) => Number(r.exec(drawn)![1])) as [number, number];
          const cell = cellAt(l.course, 1), where = `${w}x${h}, ${len} blocks, ${stands === null ? "nothing stands" : "a wall"}`;
          expect(top, where).toBeGreaterThanOrEqual(cell.y + (stands === null ? 0 : CHIPS_H) - 0.01);
          expect(top + tall, where).toBeLessThanOrEqual(cell.y + cell.h + 0.01);
          // Fourteen blocks at 1024 by 768 are the least a cell is, with her belt along the foot (2026-12-23).
          expect(tall, where).toBeGreaterThanOrEqual(w === 1024 && len === 14 ? 10 : 12);
        }
  });

  it("lays a stone on the block it is on, from where it lands in the foes' turn to where a card breaks it in the Work", () => {
    const c = course([], [block(0), block(1, { stone: true })]);
    expect(seen(c)).toEqual([["stone", 1, "front"]]);
    expect(seen(c, none, [{ foe: 7, kind: "breaks", on: { block: 1 } }, { foe: 7, kind: "stone", on: { block: 0 } }])).toEqual([["stone", 0, "front"]]);
  });

  // 2026-12-23: his stair, a step a stone.
  it("cuts the Mason's stones square, and takes each away as he treads it", () => {
    const c = course([{ uid: 7, ask: "maren" }], [block(0, { stone: true }), block(1, { stone: true })]);
    expect(seen(c)).toEqual([["step", 0, "front"], ["step", 1, "front"]]);
    expect(seen(c, none, [{ foe: 7, kind: "treads", on: { block: 0 }, n: 13 }])).toEqual([["step", 1, "front"]]);
  });

  describe("what the foes have done to a turn's page", () => {
    const at = (turn: number) => ({ inner: { screen: { view: "encounter", turn } }, turn: null }) as unknown as DelveObs;
    const said = (sign: FoeSign) => ({ e: "mech", by: "course", ev: "sign", n: sign.n ?? 1, about: { own: sign } }) as unknown as DelveEvent;
    const rest = { inner: { hp: 70, gold: 0, deck: [], encounter: { turn: 1, energy: 0, block: 0, drunk: 0, statuses: {}, hand: [], window: [], unseen: [], discard: [], exhausted: [], habits: [], enemies: [], beats: [], meter: 0, augie: 0, held: { symbols: [], wilds: 0 } } }, row: [], fired: 0 } as unknown as DelveView;
    const bite: FoeSign = { foe: 7, kind: "bite", on: { block: 2 }, n: 9 }, stone: FoeSign = { foe: 7, kind: "stone", on: { block: 0 } };
    const letGo = { e: "cardMoved", card: 3, from: "hand", to: "discard" } as unknown as DelveEvent;
    const cleared = { e: "row", row: [], card: null, from: null, to: null } as unknown as DelveEvent;
    const seenOn = (turn: number, view: DelveView) => stillDone({ obs: at(turn), shown: null, view });

    // Regression (2026-12-22, seen in the Shell-Beast's film): the shell struck back while still shut, and from the second
    // turn on no bite and no shut shell would have shown.
    it("draws the Hound's head back as the Work ends and the foes act, and brings it down again in the next Work", () => {
      const bitten = engine.fold(rest, said(bite)), over = engine.fold(bitten, letGo);
      expect(seenOn(1, bitten)).toEqual([bite]);
      expect(seenOn(1, over)).toEqual([]);
      expect(foesDid({ obs: at(1), shown: null, view: over })).toEqual([bite]);
      const next = engine.fold(engine.fold(over, { e: "turnStarted", turn: 2 } as DelveEvent), cleared);
      expect(seenOn(2, engine.fold(next, said(bite)))).toEqual([bite]);
    });

    // Regression (2026-12-22, seen in the Hod-carrier's film): his stones landed, went as the next turn started, and came back with its page.
    it("leaves a stone where it landed until the page is the next turn's, whatever is told after that turn has started", () => {
      const landed = engine.fold(engine.fold(engine.fold(rest, letGo), said(stone)), { e: "turnStarted", turn: 2 } as DelveEvent);
      const later: FoeSign = { foe: 8, kind: "stops", on: { card: 3 } };
      expect(seenOn(1, engine.fold(landed, said(later)))).toEqual([stone]);
      expect(seenOn(2, landed)).toEqual([]);
    });
  });

  it("slides what the Mason pushes, throws down what falls off, and takes away what is carried off", () => {
    const done = doneTo([{ foe: 7, kind: "throws", on: { card: 5 } }, { foe: 7, kind: "pushes", on: { card: 4 } }, { foe: 7, kind: "takes", on: { card: 3 } }]);
    expect(goesBy(done, 4, 60)?.transform).toBe("translateX(60px)");
    // Regression (2026-12-22, seen on the page): a wall pushed onto the next block was drawn behind that block's stone until the turn was over.
    expect(goesBy(done, 4, 60)?.zIndex).toBeGreaterThan(0);
    expect([5, 3].map((uid) => goesBy(done, uid, 60)?.opacity)).toEqual([0, 0]);
    expect(goesBy(done, 6, 60)).toBeNull();
    // Regression (2026-12-24): a wall whose light a foe took went with it, and was back, dark, with her next turn.
    const lit = doneTo([{ foe: 7, kind: "takes", on: { light: 5 } }]);
    expect([goesBy(lit, 5, 60), lit.lights.get(5)]).toEqual([null, 7]);
    // What a rock rolls into jolts, and goes where the rock throws it down.
    const rolled = doneTo([{ foe: 7, kind: "rolls", on: { card: 5 }, n: 9 }]);
    expect(goesBy(rolled, 5, 60)?.animation).toContain("delve-jolts");
    expect(goesBy(doneTo([{ foe: 7, kind: "rolls", on: { card: 5 } }, { foe: 7, kind: "throws", on: { card: 5 } }]), 5, 60)?.opacity).toBe(0);
  });

  // Regression (a film of its turn, 2026-12-24): the Lamp-eater had leapt at her, and the light flew to the place it had left.
  it("sends a light to where the foe who takes it is by then: home with the thief, at her with the Lamp-eater", () => {
    const [her, home] = [100, 900], l = { figures: [[HERO, her], [foeFigure(7), home]].map(([id, x]) => ({ id, feet: { x, y: 300 }, height: 200 })) } as unknown as FightLayout;
    const lands = (ask: string): number => Number.parseInt(String((carriedTo(7, { x: 0, y: 400, w: 50, h: 50 }, course([{ uid: 7, ask }]), l) as Record<string, unknown>)["--to-x"])) + 25;
    expect(Math.abs(lands("thief") - home)).toBeLessThan(100);
    expect(Math.abs(lands("hungry") - her)).toBeLessThan(200);
  });

  it("has a drawing for each", () => {
    for (const kind of FOE_THINGS) expect(foeThing(kind).svg, kind).toContain("<path");
  });
});

describe("what a foe holds or does on the stage", () => {
  const told = { will: [], done: [], reaches: false, blows: 0, ore: { left: 0, goes: 0, open: false }, stones: 0 } as const;
  const sign = (kind: FoeSign["kind"], foe = 7): FoeSign => ({ foe, kind, on: { block: 0 } });
  const does = (f: object, t: object = {}): string | null => doingOf({ uid: 7, ...f } as never, { ...told, ...t });

  it("gets the Bear up a step for each blow the noise gives it, and has the Den Mother bristle until her last snap", () => {
    expect([0, 1, 2, 3, 4].map((blows) => does({ ask: "bear" }, { blows }))).toEqual([null, null, "hears-1", "hears-2", "hears-3"]);
    expect(does({ ask: "dam" }, {})).toBeNull();
    expect(does({ ask: "dam" }, { will: [sign("snaps"), sign("snaps")], done: [sign("snaps")] })).toBe("bristles");
    expect(does({ ask: "dam" }, { will: [sign("snaps")], done: [sign("snaps")] })).toBeNull();
  });

  it("shuts the shell from the first card it stops, and opens it when the Work is over", () => {
    expect(does({ ask: "shell" }, { will: [sign("stops")] })).toBeNull();
    expect(does({ ask: "shell" }, { done: [sign("stops")] })).toBe("shut");
  });

  // 2026-12-24, as asked: "takes the stone off his own tower and the tower gets lower".
  it("takes a stone off the Hod-carrier's tower for each that lies on the course, and for each as he drops it", () => {
    expect([does({ ask: "hod" }), does({ ask: "hod" }, { stones: 3 }), does({ ask: "hod" }, { stones: 3, done: [sign("stone"), sign("stone", 8), sign("stone")] }), does({ ask: "hod" }, { stones: 12 })]).toEqual([null, "tower-7", "tower-5", "tower-0"]);
    const high = [0, 1, 5, 9].map((left) => modelOf(`enemy/delve_hod+tower-${left}`, "idle").project().h);
    expect(high.every((h, i) => i === 0 || h >= high[i - 1]!)).toBe(true);
    expect(high[3]!).toBeGreaterThan(high[1]! + 10);
    expect(modelOf("enemy/delve_hod", "idle").project().h).toBeGreaterThanOrEqual(high[3]!);
  });

  it("has the King's Miner's hand empty while his pick lies on her block, and the next one in it as that strikes", () => {
    expect([does({ ask: "household" }), does({ ask: "household", at: 3 }), does({ ask: "household" }, { done: [sign("pick")] })]).toEqual([null, "laid", "drew"]);
  });

  it("has the Horn-blower at his horn only while the row as laid lets him call", () => {
    expect(does({ ask: "hornblower" }, { will: [sign("calls")] })).toBe("horn");
    expect(does({ ask: "hornblower" }, { will: [sign("calls", 8)] })).toBeNull();
  });

  it("reaches over her walls while its move passes them, and shows the number called and the lights in the sack", () => {
    expect(does({ ask: "climber" }, { reaches: true })).toBe("grab");
    expect(does({ ask: "climber" })).toBeNull();
    // On the Shell-Beast's back it holds on, and its arm is out while the row brings it down on her, or on Hard while it grabs from up there.
    expect([does({ ask: "climber" }, { rides: true }), does({ ask: "climber" }, { rides: true, reaches: true }), does({ ask: "climber" }, { rides: true, will: [sign("jumps")] }), does({ ask: "climber" }, { will: [sign("jumps")], done: [sign("jumps")] })]).toEqual(["rides", "rides-grab", "rides-grab", null]);
    expect(does({ ask: "foreman", n: 3 })).toBe("calls-3");
    expect(does({ ask: "thief", n: 3 }, { done: [sign("shakes")] })).toBe("sack-2");
    expect([{ light: 1 }, { card: 1 }].map((on) => does({ ask: "thief", n: 3 }, { done: [{ ...sign("takes"), on }] })), "a light, and a wall of hers").toEqual(["sack-4", "sack-3"]);
    expect(does({ uid: 7, ask: "thief", n: 3 }, { done: [{ ...sign("takes"), foe: 7, on: { light: 1 } }], carries: 7 }), "fuller once the light is in it").toBe("sack-3");
    // The Shield-bearer has it on his arm or behind her blocks, never both.
    expect([does({ ask: "bearer" }), does({ ask: "bearer", from: 3, to: 5 }), does({ ask: "bearer" }, { done: [{ ...sign("turns"), on: { block: 3, to: 5 } }] }), does({ ask: "bearer", from: 3, to: 5 }, { done: [sign("lowers")] }), does({ uid: 7, ask: "bearer", from: 3, to: 5 }, { done: [{ ...sign("lowers"), foe: 7 }], carries: 7 })]).toEqual([null, "set", "set", null, "set"]);
    expect(does({ ask: "crawler", at: 3 })).toBe("hangs");
    expect(does({ ask: undefined })).toBeNull();
  });

  it("stands a card in the Toll-taker's box for each he has, and holds his hand out until he has taken this turn's", () => {
    const takes: FoeSign = { foe: 7, kind: "takes", on: { card: 3 } };
    expect(does({ ask: "toll" })).toBe("box-0");
    expect(does({ ask: "toll", holds: [4, 5] }, { will: [takes] })).toBe("box-2-asks");
    expect(does({ ask: "toll", holds: [4, 5] }, { will: [takes], done: [takes] })).toBe("box-3");
    // Every count up to a full box has its own picture.
    const pictures = Array.from({ length: 9 }, (_, n) => modelOf(`enemy/delve_toll+box-${n}`, "idle").stand(false, 1).raster.pixels.join());
    expect(new Set(pictures).size).toBe(9);
  });

  it("flies the card he takes from her hand into his box as he reaches for it, and all of them from where he fell as she draws", () => {
    const f = foeFight([{ key: "toll" }], [{ kind: "pick", tier: 4 }], { hard: true, lit: true }), [toll, best] = [f.foes[0]!, f.uids[0]!];
    const took = flights({ inner: f.s, row: [] });
    expect(took.beats).toContainEqual({ beat: "card", uid: best, from: "hand", to: `box:${toll}` });
    expect(took.beats).toContainEqual(expect.objectContaining({ beat: "own", who: foeFigure(toll) }));
    // He has it, and falls to the next blow; the other foe keeps the fight on.
    const g = foeFight([{ key: "toll", hp: 1 }, { key: "household" }], ["pick", { kind: "pick", tier: 4 }], { hard: true, lit: true, before: (es, c) => {
      const held = es.enc.piles.hand.splice(1, 1)[0]!;
      es.enc.piles.exhausted.push(held.uid);
      c.foes = { ...c.foes, [es.enc.enemies[0]!.uid]: { ask: "toll", holds: [held.uid] } } as never;
    } });
    const back = flights({ inner: g.s, row: [{ uid: g.uids[0]! as unknown as number, at: 0 }] });
    expect(back.beats).toContainEqual({ beat: "card", uid: g.uids[1]!, from: `box:${g.foes[0]!}`, to: "hand" });
    expect(back.beats.filter((b) => b.beat === "card" && b.uid === g.uids[1]!)).toHaveLength(1);
  });

  // Regression (2026-12-22, seen at the Risen Stone): the rules tell no hit of a blow a foe stops, so she never swung with that
  // card, and the Stone's health was gone before she had set out.
  // And again at a Shell with rings on it (2026-12-23): the card that breaks one was fired, and nobody struck.
  it.each([["stone", 2], ["shell", 0], ["shell", 2]] as const)("strikes with a card that a foe's own rule stops, and what comes of it waits for the blow (%s, %i)", (key, n) => {
    const f = foeFight([{ key }, { key: "household" }], ["pick", "pick"], { hard: true, len: 6, lit: true, before: (es, c) => void (n > 0 && (c.foes = { [es.enc.enemies[0]!.uid]: { ask: key, n } } as never)) });
    const { laid } = flights({ inner: f.s, row: f.uids.map((uid, at) => ({ uid: uid as unknown as number, at })) });
    const who = foeFigure(f.foes[0]!), stopped = laid.findIndex((c) => c.beats.some((b) => b.beat === "own" && b.who === who && b.move === STOPPED));
    const swings = laid.slice(0, stopped).filter((c) => c.beats.some((b) => b.beat === "attack" && b.who === HERO && b.at.includes(who)));
    expect(stopped).toBeGreaterThan(0);
    // It takes nothing, and no number says so.
    expect(laid.flatMap((c) => c.beats).filter((b) => b.beat === "hit" && b.who === who && b.amount === 0)).toEqual([]);
    expect(swings.length).toBeGreaterThan(0);
    expect(laid[stopped]!.at - swings.at(-1)!.at).toBeGreaterThan(100);
  });

  it("rolls a Fieldstone to the block it faces and into what stands there, and at her where nothing does", () => {
    const rolls = (there: "wall" | "cairn" | null) => {
      const f = foeFight([{ key: "pebble" }], [null, null, null, there === null ? null : { stands: there }], { hard: true, lit: true, len: 4 }), who = foeFigure(f.foes[0]!);
      return flights({ inner: f.s, row: [] }).beats.flatMap((b) => (b.beat === "own" && b.who === who ? [[b.move, b.n]] : b.beat === "attack" && b.who === who ? [["strikes", b.hits]] : []));
    };
    expect(rolls("wall")).toEqual([[ROLLS_INTO, 3]]);
    expect(rolls("cairn")).toEqual([[ROLLS_INTO, 3]]);
    expect(rolls(null)).toEqual([["strikes", 1]]);
  });

  it("sends a Digger to the seam before its blow, and what it carried to her once it falls", () => {
    const put = (over: object) => foeFight([{ key: "noonman", ...over }, { key: "noonman" }], ["pick"], { hard: true, lit: true, len: 4, before: (es, c) => void (c.foes = { ...c.foes, [es.enc.enemies[0]!.uid]: { ask: "noonman", n: 2 } } as never) });
    const f = put({}), who = foeFigure(f.foes[0]!), { laid } = flights({ inner: f.s, row: [] });
    const dug = laid.findIndex((c) => c.beats.some((b) => b.beat === "own" && b.who === who && b.move === DIGS_SEAM && b.n === 3)), struck = laid.findIndex((c) => c.beats.some((b) => b.beat === "attack" && b.who === who));
    expect(dug).toBeGreaterThanOrEqual(0);
    expect(struck).toBeGreaterThan(dug);
    expect(laid[struck]!.at - laid[dug]!.at, "it digs first").toBeGreaterThan(400);
    // The seam's count and its creel wait for the pick: the sign is told as the dig is done.
    const digs = (i: number) => toldBy(laid[i]!).filter((s) => s.foe === f.foes[0]).map((s) => s.kind);
    expect([digs(dug), digs(struck)]).toEqual([[], ["digs"]]);
    const g = put({ hp: 1 });
    expect(flights({ inner: g.s, row: [{ uid: g.uids[0]! as unknown as number, at: 0 }] }).beats).toContainEqual(expect.objectContaining({ beat: "own", move: SPILLS, who: foeFigure(g.foes[0]!), n: 2 }));
  });

  // 2026-12-22, Fault Line.
  it("runs a fallen foe's Cracks on along the ground to the next, whose count goes up as they reach it", () => {
    const f = foeFight([{ key: "watch", hp: 6 }, { key: "watch" }], [{ stands: "faultline" }], { lit: true, before: (es) => void ((es.enc.enemies[0]!.statuses as Record<string, number>)["cracks"] = 6) });
    const { laid } = flights({ inner: f.s, row: [] }), [fell, next] = f.foes;
    const held = (c: (typeof laid)[number]) => (c.view.inner.encounter?.enemies.find((e) => e.uid === next)?.statuses as Record<string, number> | undefined)?.["cracks"] ?? 0;
    const runs = laid.find((c) => c.beats.some((b) => b.beat === "own" && b.move === CRACKS_ON))!, up = laid.find((c) => held(c) === 6)!;
    expect(runs.beats).toContainEqual(expect.objectContaining({ who: foeFigure(fell!), n: next }));
    expect([held(runs), up.at - runs.at >= runs.dur]).toEqual([0, true]);
  });

  it("sends a Standing Stone round the ring once it is struck, before her next card strikes the one that has come up", () => {
    const f = foeFight([{ key: "ringstone" }, { key: "ringstone" }, { key: "ringstone" }], ["pick", "pick"], { lit: true, len: 4 }), who = f.foes.map((uid) => foeFigure(uid));
    const { beats } = flights({ inner: f.s, row: f.uids.map((uid, at) => ({ uid: uid as unknown as number, at })) });
    const told = beats.flatMap((b): unknown[] => (b.beat === "own" && b.move === ROUNDS ? [["round", b.who]] : b.beat === "hit" && b.who !== HERO ? [["hit", b.who]] : b.beat === "pose" && b.pose === "delve_pick" ? ["pick"] : []));
    expect(told).toEqual(["pick", ["hit", who[0]], ["round", who[0]], "pick", ["hit", who[1]], ["round", who[1]]]);
  });

  // Regression (2026-12-22, seen on the page): the frost came off a block as the Thaw's turn began, and was back with her next.
  it("has the Thaw blow on every block that struck it before it strikes, and keeps the frost there until her turn has it", () => {
    const f = foeFight([{ key: "thaw" }], ["pick", null, "pick"], { lit: true, len: 4 }), who = foeFigure(f.foes[0]!);
    const { laid } = flights({ inner: f.s, row: [0, 2].map((at) => ({ uid: f.uids[at]! as unknown as number, at })) });
    const blows = laid.find((c) => c.beats.some((b) => b.beat === "own" && b.move === FREEZES))!, strikes = laid.find((c) => c.beats.some((b) => b.beat === "attack" && b.who === who))!;
    const frozen = (c: (typeof laid)[number]) => [...doneTo(toldBy(c)).frozen];
    expect(blows.beats.flatMap((b) => (b.beat === "own" && b.move === COLD_TO ? [b.n] : []))).toEqual([0, 2]);
    expect([frozen(blows), frozen(strikes)]).toEqual([[], [0, 2]]);
    expect(laid.find((c) => frozen(c).length > 0)!.at - blows.at, "none before its breath is out").toBeGreaterThanOrEqual(blows.dur);
    expect(frozen(laid.findLast((c) => c.beats.some((b) => b.beat === "hit" && b.who === HERO))!)).toEqual([0, 2]);
    expect(does({ ask: "thaw" }, { will: [sign("frost")] })).toBe("cold");
    expect(does({ ask: "thaw" }, { will: [sign("frost")], done: [sign("frost")] })).toBeNull();
  });

  it("sends each Root Gnawer to the thing it brings down, which stands until its teeth are in it, and has it strike nobody", () => {
    const f = foeFight([{ key: "gnawer" }, { key: "gnawer" }], [{ stands: "cairn" }, "wall"], { lit: true, len: 4 }), who = f.foes.map((uid) => foeFigure(uid));
    const { laid, beats } = flights({ inner: f.s, row: [{ uid: f.uids[1]! as unknown as number, at: 1 }] });
    expect(beats.flatMap((b): unknown[] => (b.beat === "own" && b.move === GNAWS ? [[b.who, b.n]] : b.beat === "attack" && b.who !== HERO ? ["strikes"] : []))).toEqual([[who[0], 0], [who[1], 1]]);
    const goes = laid.find((c) => c.beats.some((b) => b.beat === "own" && b.move === GNAWS))!, down = laid.find((c) => toldBy(c).some((s) => s.kind === "gnaws"))!;
    expect(down.at - goes.at).toBeGreaterThanOrEqual(goes.dur);
    expect(does({ ask: "gnawer" }, { will: [sign("gnaws")] })).toBe("gapes");
  });

  it.each(["delver", "delver2"])("digs a Great Digger (%s) in once it has struck, and brings it up through its block before it strikes again", (key) => {
    const f = foeFight([{ key }], [null, { stands: "cairn" }], { lit: true, len: 4 }), who = foeFigure(f.foes[0]!);
    const told = (s: DelveState) => {
      const r = flights(s);
      return { state: r.state, told: r.beats.flatMap((b): unknown[] => (b.beat === "own" && b.who === who ? [[b.move, b.n]] : b.beat === "attack" && b.who === who ? ["strikes"] : [])), laid: r.laid };
    };
    const first = told({ inner: f.s, row: [] }), then = told(first.state);
    expect(first.told).toEqual(["strikes", [GOES_UNDER, undefined]]);
    expect(then.told).toEqual([[COMES_UP, 1], "strikes"]);
    // It is a heap of earth, its block cracked, until it is up; then what stood there is down and its stone is there.
    const up = then.laid.find((c) => c.beats.some((b) => b.beat === "own" && b.move === COMES_UP))!, strikes = then.laid.find((c) => c.beats.some((b) => b.beat === "attack" && b.who === who))!;
    const kinds = (c: (typeof then.laid)[number]) => toldBy(c).map((s) => s.kind);
    // The King's own does so in the Work: his sign itself brings him up.
    expect([kinds(up), kinds(strikes)]).toEqual(key === "delver" ? [[], ["bursts", "throws", "stone"]] : [["erupts"], ["erupts", "throws", "stone"]]);
    expect(strikes.at - up.at).toBeGreaterThanOrEqual(up.dur);
    expect(does({ ask: key, under: true })).toBe("under");
    expect(does({ ask: key, under: true }, { done: [sign(key === "delver" ? "bursts" : "erupts")] })).toBeNull();
    expect(seen(course([{ uid: 7, ask: key }]), none, [{ foe: 7, kind: "cracks", on: { block: 1 } }])).toEqual([["crack", 1, "front"]]);
  });

  // 2026-12-24, as asked: "let him come up under the block whose card woke him".
  it("has the Badger up as a card wakes him, and in his own turn down again and up at that card's block before he strikes", () => {
    const f = foeFight([{ key: "badger", move: "Sleep" }], ["wall", "pick"], { meadow: true, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { own: { dug: 1 }, asleep: { heals: 10, turns: 3, woken: 0 } }) }), who = foeFigure(f.foes[0]!);
    const { laid, beats } = flights({ inner: f.s, row: f.uids.flatMap((uid, at) => (uid === null ? [] : [{ uid: uid as unknown as number, at }])) });
    expect(beats.flatMap((b): unknown[] => (b.beat === "own" && b.who === who ? [[b.move, b.n]] : b.beat === "attack" && b.who === who ? ["strikes"] : []))).toEqual([[WOKEN_UP, undefined], [TUNNELS, 1], "strikes"]);
    // Regression (2026-12-24): he was seen to wake and nothing was heard. His snarl is over before he goes under for his blow.
    const wakes = laid.find((c) => c.beats.some((b) => b.beat === "own" && b.move === WOKEN_UP))!;
    expect(wakes.beats.flatMap((b) => (b.beat === "sound" ? [b.sound] : []))).toEqual(["wind.snarl"]);
    const down = laid.find((c) => c.beats.some((b) => b.beat === "own" && b.move === TUNNELS))!, strikes = laid.find((c) => c.beats.some((b) => b.beat === "attack" && b.who === who))!;
    expect(strikes.at - down.at).toBeGreaterThanOrEqual(down.dur);
    // He winds up as loud as the blow that comes is heard to land.
    const gain = (sound: string) => laid.flatMap((c) => c.beats).flatMap((b) => (b.beat === "sound" && b.sound === sound ? [b.gain] : []));
    expect(gain("wind.boss")).toEqual(gain("hit.wren"));
    expect(gain("wind.boss")).toEqual([expect.any(Number)]);
  });

  // The coordinator, 2026-12-22: "They happen as the foe falls, so the fall and the act must be one movement, and the player
  // must see whose blow it was." It faded where it stood, and she was struck by nobody a second after.
  it("begins the last act of a Stair Watch under the blow that fells him, and lands it on her in one movement", () => {
    const f = foeFight([{ key: "watch", hp: 2 }, { key: "stone" }], ["pick", null, null, null, "brace"], { hard: true, lit: true, len: 5 }), who = foeFigure(f.foes[0]!);
    const { laid } = flights({ inner: f.s, row: f.uids.flatMap((uid, at) => (uid === null ? [] : [{ uid: uid as unknown as number, at }])) });
    const at = (is: (b: (typeof laid)[number]["beats"][number]) => boolean) => laid.filter((c) => c.beats.some(is)), acts = at((b) => b.beat === "own" && b.who === who && b.move === HURLS);
    const [felled] = at((b) => b.beat === "hit" && b.who === who), [struck] = at((b) => b.beat === "hit" && b.who === HERO_OUT);
    expect(acts[0]).toBe(felled);
    expect(acts.map((c) => c.beats.filter((b) => lastOf(b) !== null).length)).toEqual([1, 1]);
    // Its fall is that act: no other is played, and it ends on the blow.
    expect(at((b) => b.beat === "defeat" && b.who === who)).toEqual([]);
    expect(struck!.at).toBe(acts[1]!.at + acts[1]!.dur);
    expect(struck!.at - felled!.at).toBeLessThan(1000);
  });

  it("keeps the card that sticks in a stone there, and gives back what it held once her third splits it", () => {
    const put = (n: number, held: boolean) => foeFight([{ key: "stone" }, { key: "household" }], ["pick", "brace"], { hard: true, lit: true, len: 6, before: (es, c) => {
      const uid = held ? es.enc.piles.hand.splice(1, 1)[0]!.uid : null;
      if (uid !== null) es.enc.piles.exhausted.push(uid);
      c.foes = { ...c.foes, [es.enc.enemies[0]!.uid]: { ask: "stone", n, ...(uid === null ? {} : { holds: [uid] }) } } as never;
    } });
    const flown = (f: ReturnType<typeof put>) => flights({ inner: f.s, row: [{ uid: f.uids[0]! as unknown as number, at: 0 }] }).beats.flatMap((b) => (b.beat === "card" && f.uids.includes(b.uid as never) ? [[f.uids.indexOf(b.uid as never), b.from, b.to]] : []));
    const f = put(0, false), g = put(2, true);
    expect(flown(f).filter(([i]) => i === 0)).toEqual([]);
    // After these the small deck is shuffled, and she draws the discarded one again.
    expect(flown(g).slice(0, 2)).toEqual([[0, `box:${g.foes[0]!}`, "discard"], [1, `box:${g.foes[0]!}`, "hand"]]);
    // It leaves its block as it sticks.
    expect(goesBy(doneTo([{ foe: 7, kind: "sticks", on: { card: 5 } }]), 5, 60)?.opacity).toBe(0);
    expect(does({ ask: "stone", n: 1 }, { done: [sign("sticks")] })).toBe("stuck-2");
    expect(does({ ask: "stone", n: 2 }, { done: [sign("sticks"), sign("splits")] })).toBe("split");
    // As asked on 2026-12-23: before the press "the card is seen sticking in him".
    expect([does({ ask: "stone" }, {}), does({ ask: "stone" }, { will: [sign("sticks")] }), does({ ask: "stone", n: 2 }, { will: [sign("sticks"), sign("splits")] })]).toEqual([null, "stuck-0-comes", "stuck-2-comes"]);
    expect(does({ ask: "stone", n: 1 }, { will: [sign("sticks")], done: [sign("sticks")] })).toBe("stuck-2");
  });

  it("turns the shield as its bearer does, and has it for no other foe", () => {
    const bearer = { uid: 7, ask: "bearer", from: 3, to: 5 } as unknown as CourseView["foes"][number];
    expect(shieldAt(bearer, [sign("stops")])).toEqual({ from: 3, to: 5 });
    expect(shieldAt(bearer, [{ foe: 7, kind: "turns", on: { block: 0, to: 2 } }])).toEqual({ from: 0, to: 2 });
    const unset = { uid: 7, ask: "bearer" } as unknown as CourseView["foes"][number];
    expect([shieldAt(unset, []), shieldAt(unset, [{ foe: 7, kind: "turns", on: { block: 3, to: 5 } }])], "he sets it as he first moves").toEqual([null, { from: 3, to: 5 }]);
    expect(shieldAt(bearer, [{ foe: 7, kind: "lowers", on: { block: 3, to: 5 } }]), "he lowers it as he moves again").toBeNull();
    expect(shieldAt({ uid: 7, ask: "hound", at: 2 } as unknown as CourseView["foes"][number], [])).toBeNull();
  });

  // Regression (2026-12-22, seen with the page's own motion on): her light left the column as the last card fired, and nothing went when he took it.
  it("leaves a light beside the course until the Lamp-thief takes it, one set there this Work too", () => {
    const work = (s: DelveState): DelveState => {
      const r = engine.step(s, KEY.work);
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    };
    const before: DelveState = { inner: foeFight([{ key: "thief", move: "Snatch" }], ["lamp"]).s, row: [] };
    const lamp = engine.observe(before).inner.run.deck.find((c) => (c.card as string) === "delve_lamp")!.uid as unknown as number;
    const laid = engine.step(before, KEY.lay(lamp, 0));
    if (!laid.ok) throw new Error(laid.reason);
    const [shown, obs] = [engine.observe(laid.state), engine.observe(work(laid.state))];
    const view = { ...engine.present(laid.state), fired: shown.turn!.fires.length };
    expect(shown.turn!.after.signs).toContainEqual({ foe: expect.any(Number), kind: "takes", on: { light: lamp } });
    expect(besideShown({ obs, shown, view }).map((b) => b.uid)).toContain(lamp);
    expect(besideShown({ obs, shown: null, view }).map((b) => b.uid)).not.toContain(lamp);
  });

  it("puts what the King takes in his own arms until his next turn, and then in the Hall Miner's he hands it to", () => {
    const king = (kind: FoeSign["kind"], on: FoeSign["on"]): FoeSign => ({ foe: 9, kind, on });
    const fist = { uid: 9, ask: "stowe", holds: [4], n: 1 }, done = [king("hands", { foe: 7 }), king("takes", { card: 3 })];
    expect([{ holds: [4] }, { n: 1 }, { holds: [4], n: 1 }, {}].map((x) => does({ ask: "hallminer", ...x }))).toEqual(["laden-card", "laden-block", "laden", null]);
    expect(does(fist)).toBe("laden");
    expect(does(fist, { done: done.slice(0, 1) })).toBeNull();
    expect(does(fist, { done })).toBe("laden-card");
    expect(does(fist, { done: [king("gives", { card: 4 })] })).toBeNull();
    expect(does({ ask: "hallminer" }, { done, fist })).toBe("laden");
    expect(does({ uid: 8, ask: "hallminer" }, { done, fist })).toBeNull();
  });

  // 2026-12-23, as asked: "the slab cracks and glows through her whole next Work, seen from the first moment she can lay a card".
  it("has the slab The King's staff has cracked on its block through her whole Work, until his blow is up through it and he cracks the next", () => {
    const king = (kind: FoeSign["kind"], at: number): FoeSign => ({ foe: 9, kind, on: { block: at }, n: 19 });
    const c = course([{ uid: 9, ask: "stowe", at: 1 }]), slabs = (covered: ReadonlySet<number>, ...done: readonly FoeSign[]) => thingsOn(c, covered, done).filter((t) => t.thing === "slab").map((t) => t.block);
    for (const covered of [none, new Set([1])]) expect([slabs(covered), slabs(covered, king("heaves", 1)), slabs(covered, king("holds", 1)), slabs(covered, king("heaves", 1), king("sets", 3)), slabs(covered, king("sets", 1))]).toEqual([[1], [], [], [3], [1]]);
    expect(thingsOn(course([{ uid: 9, ask: "stowe" }]), none, [])).toEqual([]);
    const o = engine.observe({ inner: foeFight([{ key: "stowe", move: "Blow" }], ["pick"], { hard: true, lit: true, len: 5, before: (_es, cs) => void (Object.values(cs.foes!)[0]!.at = 1) }).s, row: [] });
    expect(thingsOn(o.turn!.course, none, []).map((t) => [t.thing, t.block])).toEqual([["slab", 1]]);
  });

  it("ends the coil a card can reach where the next one starts", () => {
    expect([180, 151, 150, 31, 30, 1].map((hp) => coilEnd(hp, 30))).toEqual([150, 150, 120, 30, 0, 0]);
  });

  describe("a foe that falls beside a Mender", () => {
    const foe = (uid: number, enemy: string) => ({ uid, enemy: `delve_${enemy}`, hp: 10, statuses: {} });
    const page = (all: readonly object[], here: readonly object[], falls: object, tender: object | null = { uid: 2, ask: "tender" }) => {
      const mech = { course: { foes: tender === null ? [] : [tender], blocks: [] } };
      return { obs: { inner: { screen: { view: "encounter", turn: 1, enemies: all, mech } }, turn: null, foes: all }, shown: null, view: { inner: { encounter: { turn: 1, enemies: here } }, row: [], fired: 0, falls } } as unknown as Parameters<typeof lying>[0];
    };
    const miner = foe(1, "household"), mender = foe(2, "tender");
    const lies = (...a: Parameters<typeof page>) => lying(page(...a)).map((x) => x.uid);

    it("lies there from its first fall, and is gone for good on its second", () => {
      expect(lies([miner, mender], [mender], { 1: 1 })).toEqual([1]);
      expect(lies([miner, mender], [miner, mender], { 1: 1 })).toEqual([]);
      expect(lies([miner, mender], [mender], { 1: 2 })).toEqual([]);
    });

    it("is gone with the Mender, and where there is none", () => {
      expect(lies([miner, mender], [], { 1: 1, 2: 1 })).toEqual([]);
      expect(lies([miner], [], { 1: 1 }, null)).toEqual([]);
    });
  });

  // Regression (2026-12-22, seen in the Horn-blower's film): he called a King's Miner in front of him, and the page stood him behind.
  it("stands the one a Horn-blower calls in front of him from the moment he is in, at rest and through the next Work", () => {
    const screen = boxFor({ w: 1728, h: 934 }, "desk");
    if (!screen.ok) throw new Error("no box");
    const places = (m: Parameters<typeof layoutOfModel>[0]) => layoutOfModel(m, screen.box).figures.map((f) => f.id);
    const before = { inner: foeFight([{ key: "hornblower", move: "Sound the Horn" }], ["wall"], { hard: true }).s, row: [] };
    const work = (s: DelveState): DelveState => {
      const r = engine.step(s, KEY.work);
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    };
    const after = work(before), later = work(after);
    const [o0, o1, o2] = [before, after, later].map((s) => engine.observe(s)), [v0, v1] = [before, after].map((s) => engine.present(s));
    const [caller, called] = [foeFigure(v0!.inner.encounter!.enemies[0]!.uid as unknown as number), foeFigure(v1!.inner.encounter!.enemies[0]!.uid as unknown as number)];
    expect(called).not.toBe(caller);
    expect(places({ obs: o1!, shown: o0!, view: v0! }), "the caller keeps his place until then").toEqual([HERO, caller]);
    expect(places({ obs: o1!, shown: o0!, view: v1! })).toEqual([HERO, called, caller]);
    expect(places({ obs: o1!, shown: null, view: v1! })).toEqual([HERO, called, caller]);
    expect(places({ obs: o2!, shown: o1!, view: v1! }).slice(0, 3)).toEqual([HERO, called, caller]);
  });

  it("gets a foe the fight already had up where it lay, and walks one called in onto the stage, though each has its place in the line", () => {
    const came = { e: "arrived", enemy: 3, def: "delve_household", hp: 45, cast: null, from: null, at: 0 } as unknown as DelveEvent;
    const beat = (had: readonly number[]) => cues.beats({ t: "event", event: came, within: [] }, { view: { row: [] } as unknown as DelveView, obs: null, before: { foes: had.map((uid) => ({ uid })), inner: { screen: {} } } as unknown as DelveObs })[0];
    expect(beat([1, 3])).toMatchObject({ beat: "own", move: "gets-up", who: foeFigure(3) });
    expect(beat([1])).toMatchObject({ beat: "arrive", who: foeFigure(3) });
  });

  it("changes a figure's picture and neither its size nor its poses", () => {
    for (const key of ["bear+hears-1", "bear+hears-3", "dam+bristles", "stone+stuck-2", "stone+split", "shell+shut", "hornblower+horn", "climber+grab", "climber+rides", "climber+rides-grab", "crawler+hangs", "foreman+calls-4", "thief+sack-3", "hallminer+laden", "hallminer+laden-card", "hallminer+laden-block", "stowe+laden", "stowe+laden-card", "stowe+laden-block", "hungry+reach"]) {
      const art = `enemy/delve_${key}`;
      expect(figureAspect(art), key).toBe(figureAspect(plain(art)));
      expect(tallOf(art), key).toBe(tallOf(plain(art)));
      expect(posesOf(art), key).toEqual(posesOf(plain(art)));
      expect(figure(art).pixels.join(), key).not.toBe(figure(plain(art)).pixels.join());
    }
  });
});

// 2026-12-23, as asked: "the man standing on her block (what lies there plainly stilled, and said before the press: which blocks each notch of this Work will cost her)", and of one who stepped down, "he no longer stands in front: say which it is on his figure."
describe("a Hall Miner on her course", () => {
  const RANK = [{ key: "hallminer", move: "Strike" }, { key: "hallminer", move: "Close Ranks" }], OUT = { size: { w: 1280, h: 800 }, form: "desk" } as const;
  /** A row whose first card, a Chisel, takes the King past two of his notches at one blow. */
  function row(): DelveState {
    const lay = (king: { readonly hp: number; readonly maxHp: number }): DelveState => {
      const f = foeFight([...RANK, { key: "stowe" }], ["chisel", null, "pick", "pick", "pick", "pick"], { hard: true, lit: true, len: 6, before: (es) => void Object.assign(es.enc.enemies.at(-1)!, king) });
      let s: DelveState = { inner: f.s, row: [] };
      for (const pair of f.payload.split(",")) {
        const r = engine.step(s, KEY.lay(...(pair.split("@").map(Number) as [number, number])));
        if (!r.ok) throw new Error(r.reason);
        s = r.state;
      }
      return s;
    };
    const f = foeFight([...RANK, { key: "stowe" }], ["chisel"], { hard: true, lit: true, len: 6 });
    const strikes = asShown(f).hits[0]![1], part = strikes - 1;
    return lay({ hp: part * (KING.parts - 1) + 1, maxHp: part * KING.parts });
  }

  it("is faint on each block the row's notches cost her, stands there once he has climbed down, and goes as he is felled", () => {
    const o = engine.observe(row()), men = (did: readonly FoeSign[]) => thingsOn(o.turn!.course, new Set([0, 2, 3, 4, 5]), did, signsOf({ obs: o, shown: null, view: engine.present(row()) })).filter((t) => t.thing === "man").map((t) => [t.block, t.faint === true, t.goes === true]);
    expect(men([])).toEqual([[5, true, false], [4, true, false]]);
    const c = course([{ uid: 7, ask: "hallminer", at: 3 }, { uid: 8, ask: "hallminer" }]), now = (did: readonly FoeSign[]) => thingsOn(c, none, did).map((t) => [t.key, t.block, t.falls === true, t.goes === true]);
    expect(now([])).toEqual([["man-7", 3, false, false]]);
    expect(now([{ foe: 7, kind: "topples", on: { foe: 9 }, n: 171 }, { foe: 8, kind: "steps", on: { block: 4 } }])).toEqual([["man-7", 3, false, true], ["man-8", 4, true, false]]);
  });

  it("is lower on the stage by the part he has climbed down, his marks with him, and the one who stands in front is not", () => {
    const s = row(), { state } = flights(s), o = engine.observe(state), m = { obs: o, shown: null, view: engine.present(state) };
    const at = o.turn!.course.foes.filter((f) => f.ask === "hallminer").map((f) => f.at !== undefined);
    expect(at).toEqual([false, true, true]);
    const { figures } = layoutOfModel(m, OUT), king = figures.at(-1)!, [stands, ...his] = figures.slice(1, -1);
    expect(stands!.feet.y).toBe(king.feet.y);
    for (const f of his) expect([f.feet.y - king.feet.y, f.feet.y - f.height - f.intent.y]).toEqual([Math.round(BELOW * f.height), 10]);
    const stood = layoutOfModel({ obs: engine.observe(s), shown: null, view: engine.present(s) }, OUT).figures;
    expect(new Set(stood.map((f) => f.feet.y)).size).toBe(1);
  });
});
