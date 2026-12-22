// What a foe has of its own on the course (foe-things.tsx, 2026-12-22): where it is before the Work, what the foe has done
// with it while the turn is replayed, and that nothing of the last turn is left when the next one starts. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/foe-things.test.tsx

import { describe, expect, it } from "vitest";
import type { FoeSign } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { doingOf } from "../foe-looks.ts";
import { headsOver, thingsOn } from "../foe-things.tsx";
import type { CourseView, DelveEvent, DelveView } from "../shape.tsx";
import { figure, figureAspect, plain, posesOf, tallOf } from "../skin/cast.ts";
import { FOE_THINGS, foeThing } from "../skin/foe-things.ts";

const block = (at: number, over: object = {}) => ({ at, stands: null, face: false, rime: false, ...over });
const course = (foes: readonly object[], blocks: readonly object[] = [0, 1, 2, 3, 4].map((at) => block(at))) => ({ foes, blocks }) as unknown as CourseView;
const none: ReadonlySet<number> = new Set();
const seen = (c: CourseView, covered = none, signs: readonly FoeSign[] = []) => thingsOn(c, covered, signs).map((t) => [t.thing, t.block, t.layer]);

describe("what the foes have on the course", () => {
  it("holds a Hound's head over its block, behind what lies there, and brings its teeth down over it as it bites", () => {
    const c = course([{ uid: 7, ask: "hound", at: 2 }, { uid: 8, ask: "hound", at: 3 }]);
    expect(seen(c, new Set([2]))).toEqual([["hound", 2, "behind"], ["hound", 3, "behind"]]);
    expect(seen(c, new Set([2]), [{ foe: 7, kind: "bite", on: { block: 2 }, n: 9 }])).toEqual([["hound-bites", 2, "front"], ["hound", 3, "behind"]]);
    expect([...headsOver(c)]).toEqual([2, 3]);
  });

  it("draws nothing for a foe with no block of its own", () => {
    expect(seen(course([{ uid: 7, ask: "hound" }, { uid: 8 }]))).toEqual([]);
  });

  it("stands a Crawler on what lies on its block, faint where it goes next, and a Miner's pick in its block until it strikes", () => {
    const c = course([{ uid: 7, ask: "crawler", at: 3, next: 2 }, { uid: 8, ask: "household", at: 1 }]);
    expect(thingsOn(c, new Set([3]), []).map((t) => [t.thing, t.block, t.from, t.faint === true])).toEqual([["crawler", 3, "cell", false], ["crawler", 2, "face", true], ["pick", 1, "face", false]]);
    expect(seen(c, none, [{ foe: 8, kind: "pick", on: { block: 1 }, n: 12 }]).map((t) => t[0])).toEqual(["crawler", "crawler"]);
  });

  it("lays a stone on the block it is on, from where it lands in the foes' turn to where a card breaks it in the Work", () => {
    const c = course([], [block(0), block(1, { stone: true })]);
    expect(seen(c)).toEqual([["stone", 1, "front"]]);
    expect(seen(c, none, [{ foe: 7, kind: "breaks", on: { block: 1 } }, { foe: 7, kind: "stone", on: { block: 0 } }])).toEqual([["stone", 0, "front"]]);
  });

  it("keeps what the foes have done in a replay until the Work ends, and again until her next turn starts", () => {
    const sign: FoeSign = { foe: 7, kind: "bite", on: { block: 2 }, n: 9 };
    const said = { e: "mech", by: "course", ev: "sign", n: 9, about: { own: sign } } as unknown as DelveEvent;
    const rest = { inner: { hp: 70, gold: 0, deck: [], encounter: null }, row: [], fired: 0 } as unknown as DelveView;
    const bitten = engine.fold(rest, said);
    expect(bitten.signs).toEqual([sign]);
    expect(engine.fold(bitten, { e: "row", row: [], card: null, from: null, to: null } as unknown as DelveEvent).signs).toBeUndefined();
    expect(engine.fold(bitten, { e: "turnStarted", turn: 2 } as DelveEvent).signs).toBeUndefined();
  });

  it("has a drawing for each", () => {
    for (const kind of FOE_THINGS) expect(foeThing(kind).svg, kind).toContain("<path");
  });
});

describe("what a foe holds or does on the stage", () => {
  const told = { will: [], done: [], reaches: false } as const;
  const sign = (kind: FoeSign["kind"], foe = 7): FoeSign => ({ foe, kind, on: { block: 0 } });
  const does = (f: object, t: object = {}): string | null => doingOf({ uid: 7, ...f } as never, { ...told, ...t });

  it("shuts the shell from the first card it stops, and opens it when the Work is over", () => {
    expect(does({ ask: "shell" }, { will: [sign("stops")] })).toBeNull();
    expect(does({ ask: "shell" }, { done: [sign("stops")] })).toBe("shut");
  });

  it("puts the horn to his lips only while the row as laid lets him call", () => {
    expect(does({ ask: "hornblower" }, { will: [sign("calls")] })).toBe("horn");
    expect(does({ ask: "hornblower" }, { will: [sign("calls", 8)] })).toBeNull();
  });

  it("reaches over her walls while its move passes them, and shows the number called and the lights in the sack", () => {
    expect(does({ ask: "climber" }, { reaches: true })).toBe("grab");
    expect(does({ ask: "climber" })).toBeNull();
    expect(does({ ask: "foreman", n: 3 })).toBe("calls-3");
    expect(does({ ask: "thief", n: 3 }, { done: [sign("shakes")] })).toBe("sack-2");
    expect(does({ ask: "hallminer", holds: [4] })).toBe("laden");
    // The King holds what he took until he hands it on, and then has the next.
    expect([does({ ask: "stowe" }), does({ ask: "stowe", n: 1 }), does({ ask: "stowe", holds: [4], n: 1 }, { done: [sign("hands")] }), does({ ask: "stowe" }, { done: [sign("takes")] })]).toEqual([null, "laden", null, "laden"]);
    expect(does({ ask: "crawler", at: 3 })).toBe("hangs");
    expect(does({ ask: undefined })).toBeNull();
  });

  it("changes a figure's picture and neither its size nor its poses", () => {
    for (const key of ["shell+shut", "hornblower+horn", "climber+grab", "crawler+hangs", "foreman+calls-4", "thief+sack-3", "hallminer+laden", "stowe+laden", "hungry+reach"]) {
      const art = `enemy/delve_${key}`;
      expect(figureAspect(art), key).toBe(figureAspect(plain(art)));
      expect(tallOf(art), key).toBe(tallOf(plain(art)));
      expect(posesOf(art), key).toEqual(posesOf(plain(art)));
      expect(figure(art).pixels.join(), key).not.toBe(figure(plain(art)).pixels.join());
    }
  });
});
