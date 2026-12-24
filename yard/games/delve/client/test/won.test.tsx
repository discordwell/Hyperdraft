// What a fight won gives, as it comes in on the page after it (../won.tsx): every piece is counted once, the bar stands
// short by what still flies, and each landing is heard as it is seen.

import { describe, expect, it, vi } from "vitest";
import { audio } from "../audio.ts";
import { SOUNDS } from "../../audio/cues.ts";
import client from "../index.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { DelveObs, DelveState, Gained, Model, Shape } from "../shape.tsx";
import { script } from "./scripted.ts";
import { OUT } from "../taken.tsx";
import { pageObs } from "../table.tsx";
import { forgeOffers } from "../views.tsx";
import { cues } from "../beats.tsx";
import { gainedOf, healedOf } from "../slice.tsx";
import { oreWonWords } from "../views.tsx";
import { BREAKS, DEALT, WON, atParting, dugOnSounds, nextDealtSounds, oreWon, piecesOf, wonSounds } from "../won.tsx";

type Choice = { readonly choice: "card" | "relic"; readonly options: readonly unknown[] };
/** A page after a fight that gave `gained`, `paid` of it by the map, offering `choice`. */
const page = (gained: Gained | null, over: { readonly paid?: { readonly metal: number; readonly n: number }; readonly choice?: Choice; readonly opening?: boolean; readonly motion?: string; readonly speed?: string; readonly healed?: number; readonly made?: number } = {}): Model =>
  ({
    gained,
    healed: over.healed ?? 0,
    obs: { ...(over.made === undefined ? {} : { face: { made: over.made } }), paid: over.paid ?? null, inner: { screen: { view: "reward", choice: over.choice ?? { choice: "card", options: [1, 2, 3] }, ...(over.opening === true ? { opening: true } : {}) } } },
    shell: { settings: { motion: over.motion ?? "full", speed: over.speed ?? "normal" } },
  }) as unknown as Model;

const sum = (m: Model, to: string) => piecesOf(m).reduce((n, p) => (p.to === to ? n + p.n : n), 0);

describe("what a fight won gives", () => {
  it("comes in as pieces that together are what the run got, whatever the sum", () => {
    for (let gold = 1; gold <= 120; gold++) {
      const m = page({ gold, ore: [{ metal: 1, n: (gold % 9) + 1 }] });
      expect(sum(m, "gold"), String(gold)).toBe(gold);
      expect(sum(m, "ore:1"), String(gold)).toBe((gold % 9) + 1);
      expect(piecesOf(m).every((p) => p.n > 0)).toBe(true);
      expect(piecesOf(m).length).toBeLessThanOrEqual(12);
    }
  });

  // Regression (a run filmed, 2026-12-23): at the act's end 65 health was 69 in one frame, and nothing flew from the +4.
  it("brings the health of an act's end whole before the page goes, however much it is", () => {
    for (let n = 1; n <= 70; n++) {
      const all = atParting(n);
      expect(all.reduce((sum, p) => sum + p.n, 0)).toBe(n);
      expect(Math.max(...all.map((p) => p.at + p.ms)), String(n)).toBeLessThan(OUT);
    }
  });

  it("brings what she dug and what the map paid as one sum, from one mark", () => {
    const m = page({ gold: 11, ore: [{ metal: 1, n: 7 }] }, { paid: { metal: 1, n: 3 } });
    expect([...new Set(piecesOf(m).flatMap((p) => (p.to === "ore:1" ? [p.mark] : [])))]).toEqual(['[data-won-metal="1"]']);
    expect([sum(m, "ore:1"), oreWon({ gold: 11, ore: [{ metal: 1, n: 7 }] }, { metal: 1, n: 3, says: "" }).map(oreWonWords)]).toEqual([7, ["You dug 4 stone ore, and the fight paid 3 more."]]);
  });

  // 2026-12-24, as asked: "The gold comes out of whoever falls last, in every won fight ... Its sum is still told once."
  it("brings the gold out of the one who fell last, and what she dug and got back from her plate", () => {
    const m = page({ gold: 11, ore: [{ metal: 1, n: 2 }] }, { healed: 3 });
    expect([...new Set(piecesOf(m).map((p) => `${p.to} ${p.his}`))]).toEqual(["health false", "gold true", "ore:1 false"]);
  });

  it("counts the health it gave back, whose sound is the replay's own", () => {
    const m = page({ gold: 11, ore: [] }, { healed: 12 });
    expect(sum(m, "health")).toBe(12);
    expect(piecesOf(m)[0]!.to).toBe("health");
    expect(wonSounds(m).filter((s) => s.sound !== "slab.stands" && s.sound !== "course.dug")).toHaveLength(6);
  });

  it("is nothing on the run's first page, and nothing where the fight gave nothing", () => {
    expect(piecesOf(page({ gold: 9, ore: [] }, { opening: true }))).toEqual([]);
    expect(piecesOf(page(null))).toEqual([]);
  });

  it("is heard as each piece lands and each slab stands, by sounds the game has", () => {
    const m = page({ gold: 11, ore: [{ metal: 1, n: 2 }] });
    const sounds = wonSounds(m);
    for (const s of sounds) expect(SOUNDS).toContain(s.sound);
    // 2026-12-23, asked for: "She turns to the rock behind him and strikes it once; three slabs stand in the wall where she struck."
    expect(sounds.filter((s) => s.sound === "course.dug").map((s) => s.after)).toEqual([BREAKS.first]);
    expect(sounds.filter((s) => s.sound !== "slab.stands" && s.sound !== "course.dug").map((s) => s.after)).toEqual(piecesOf(m).map((p) => p.at + WON.ms));
    const laid = sounds.filter((s) => s.sound === "slab.stands").map((s) => s.after!);
    expect(laid).toHaveLength(3);
    expect(laid[0]).toBeGreaterThan(BREAKS.first);
    expect([laid[1]! - laid[0]!, laid[2]! - laid[1]!]).toEqual([DEALT.apart, DEALT.apart]);
    expect(wonSounds(page({ gold: 11, ore: [] }, { speed: "fast" })).find((s) => s.sound === "gold.lands")!.after).toBe((WON.first + WON.ms) / 2);
    // With nothing moving the pay is heard once, at once.
    for (const still of [{ motion: "reduced" }, { speed: "instant" }]) expect(wonSounds(page({ gold: 11, ore: [] }, still))).toEqual([{ sound: "ore.pay" }]);
  });

  it("deals the card after a hard fight's keepsake sooner than a first one, and says nothing where the choice stays", () => {
    const [keepsake, card] = [page(null, { choice: { choice: "relic", options: [1, 2] } }), page(null)];
    expect(nextDealtSounds(keepsake, card)!.map((s) => s.sound)).toEqual(["course.dug", "slab.stands", "slab.stands", "slab.stands"]);
    expect(nextDealtSounds(keepsake, card)![0]!.after!).toBeLessThan(wonSounds(card)[0]!.after!);
    expect(nextDealtSounds(card, card)).toBeNull();
    expect(audio.model!(card, card)).toBeNull();
  });
});

describe("a dig on", () => {
  // Regression (2026-12-23): it was heard at the press, a third of a second before the pick came down.
  it("is heard as the pick comes down, and then what it woke and its ore", () => {
    const [before, after] = [page(null, { made: 0 }), page(null, { made: 1 })];
    vi.stubGlobal("document", { documentElement: {} });
    vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => "320ms" }));
    try {
      const heard = dugOnSounds(before, after)!;
      expect(heard.map((s) => s.sound)).toEqual(["course.dug", "noise.tell", "foe.arrive", "ore.lands", "foe.flee"]);
      expect(heard[0]!.after!).toBeGreaterThan(200);
      const when = (sound: string) => heard.find((s) => s.sound === sound)!.after!;
      for (const s of heard) expect(s.after!, s.sound).toBeGreaterThanOrEqual(when("course.dug"));
    } finally {
      vi.unstubAllGlobals();
    }
    expect(dugOnSounds(before, before)).toBeNull();
    expect(dugOnSounds(before, page(null, { made: 1, speed: "instant" }))).toEqual([{ sound: "course.dug" }]);
  });

  // Regression (seen in a film, 2026-12-23): the marks went as a card was pressed or Skip, while the page still stood for
  // the card to fly, and "You won the fight." jumped to the middle.
  it("keeps its marks through the step that leaves the page, and no longer", () => {
    const step = (before: string, after: string) => ({ before: { inner: { screen: { view: before } } }, after: { inner: { screen: { view: after } }, event: null }, shown: [] }) as unknown as Parameters<typeof healedOf>[0];
    const gained: Gained = { gold: 11, ore: [{ metal: 1, n: 4 }] };
    for (const to of ["reward", "map", "encounter"]) expect([healedOf(step("reward", to), { healed: 12 }), gainedOf(step("reward", to), { gained })], to).toEqual([12, gained]);
    expect([healedOf(step("map", "map"), { healed: 12 }), gainedOf(step("map", "map"), { gained })]).toEqual([0, null]);
  });

  // Regression (a run filmed, 2026-12-23): with too little ore left for another raise, every tile on the ledge went in one
  // frame as the card was taken, while the page still stood for the card to fly.
  it("keeps what was raised in its place through the step that leaves the page, and shows it on no page after", () => {
    const staged = script(null).frames.find((f) => f.id === "reward")!.save as DelveState;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture({ ...staged, inner: { ...staged.inner, run: { ...staged.inner.run, mech: { ...staged.inner.run.mech, course: { ore: { 2: 4 } } } } } });
    const o = store.obs()!;
    expect(store.press(forgeOffers(o, o.legal)[0]!.key)).toBeNull();
    store.settleNow();
    const raised = store.getSnapshot().model.raised;
    expect(raised).not.toBeNull();
    const leaves = store.obs()!.legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")!;
    expect(store.press(leaves.key)).toBeNull();
    const midway = store.getSnapshot().model;
    expect([pageObs(midway)!.inner.screen.view, midway.raised]).toEqual(["reward", raised]);
    store.settleNow();
    const after = store.getSnapshot().model;
    expect((after.obs as DelveObs).inner.screen.view).not.toBe("reward");
    expect(after.raised).toBeNull();
  });

  // Regression (heard in a film, 2026-12-23): two cases for gold stood in the beats, the stall's first, so the pay was heard
  // whole as well as piece by piece.
  it("leaves the replay's own gold silent in a reward, and nowhere else", () => {
    const of = (block: string) => cues.beats({ t: "event", event: { e: "gold", delta: 11, after: 110 }, within: [{ block, label: "", children: [] }], at: [] } as unknown as Parameters<typeof cues.beats>[0], { view: { row: [] }, obs: null, before: null, level: "full" } as unknown as Parameters<typeof cues.beats>[1]);
    expect(of("reward")).toEqual([]);
    expect(of("event")).toEqual([{ beat: "sound", sound: "ore.pay" }]);
  });
});
