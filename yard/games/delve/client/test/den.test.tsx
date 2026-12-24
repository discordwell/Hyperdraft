// Who sleeps in the rock by the seam (2026-12-22; skin/den.ts, course.tsx `Den`): each kind some fight's noise wakes has a
// head of his own, asleep until the Work as laid stirs him or wakes him, and the waves toward him are the noise heard.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { fightId } from "../../content/fights.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { NOISE_TUNING } from "../../mechanics/noise/tuning.ts";
import type { NoiseFight } from "../../mechanics/noise/index.ts";
import { NOISE, type NoiseCaseData } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { HERO, KEY, foeFigure } from "../shape.tsx";
import { HEALTH_W, healthRight, sleeperWords } from "../den.tsx";
import { type DenLook, den, hasHead } from "../skin/den.ts";
import { blockAt, courseOf, layoutOfModel, sceneOf } from "../table.tsx";
import { type Row, foeFight } from "../../test/helpers/foe-fight.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIXTURES, pageHolding, pageOf, playOn } from "./hosted.ts";

const PLACES = { 1: "fell", 2: "salt", 3: "hall" } as const;
/** Each kind a fight's noise wakes, with the place of an act where it does. */
const woken = new Map(Object.values(game.content.cases).map((c) => [(c.mech![NOISE] as unknown as NoiseCaseData).sends as string, PLACES[c.act as 1 | 2 | 3]]));
const cells = (d: DenLook): string => JSON.stringify(den(d));
const at = (who: string | null, rest: Partial<DenLook> = {}): DenLook => ({ place: who === null ? "fell" : (woken.get(who)! as DenLook["place"]), who, waves: 1, full: 0, heard: 0, of: 3, wakes: false, grown: 0, ...rest });

describe("who sleeps by the seam", () => {
  it("every kind some fight's noise wakes has a head of his own, and no two are alike", () => {
    expect([...woken.keys()].sort()).toEqual(["delve_crawler", "delve_eel", "delve_hallminer", "delve_hound", "delve_wolf"]);
    for (const who of woken.keys()) expect(hasHead(who), who).toBe(true);
    const heads = [...woken.keys()].map((who) => cells(at(who, { place: "fell" })));
    expect(new Set([...heads, cells(at(null))]).size).toBe(woken.size + 1);
  });
  it("each noise is drawn, each wave he takes stands there, and each full one changes him until the last wakes him", () => {
    for (const who of woken.keys())
      for (const waves of [1, 2, 3, 4]) {
        const looks = Array.from({ length: waves * 3 }, (_, n) => at(who, { waves, full: Math.floor(n / 3), heard: n % 3 }));
        expect(new Set([...looks, at(who, { waves, full: waves, wakes: true })].map(cells)).size, `${who}, ${waves}`).toBe(waves * 3 + 1);
      }
  });
});

const BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return b.box;
})();
const modelOf = (s: DelveState): Model => {
  const o = engine.observe(s);
  return { obs: o, shown: o, view: engine.present(s), legal: o.legal, aim: null, dug: [], shell: {} } as unknown as Model;
};

describe("who stands in front on the page and who is struck as the front foe are one, once the noise has woken who sleeps there", () => {
  // Regression (2026-12-22, a player of 1fd26270f, the Foreman's fight): the Crawler that came up stood in front of the
  // Foreman, and the front foe's flag and every hit were the Foreman's: a Crawler hangs over the course and stands in no line.
  const deck = Array.from({ length: 8 }, () => ({ card: kindId("pick"), upgraded: true, tier: 4 }));
  const fights = Object.values(game.content.cases).filter((c) => (c.mech![NOISE] as unknown as NoiseCaseData).sends !== undefined);
  it.each(fights.map((c) => [c.id, c.act] as const))("%s of act %i", (caseId, act) => {
    const s0 = encounterState(game, { caseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
    s0.run.act = act;
    if (s0.screen.screen !== "encounter") throw new Error("no fight");
    // One noise short of the mark that wakes him, and a Pick on the seam's face.
    Object.assign(s0.screen.enc.mech![NOISE]!, { heard: NOISE_TUNING.wakesAt[act - 1]! * 30 - 10, marks: NOISE_TUNING.wakesAt[act - 1]! - 1 });
    const face = engine.observe({ inner: s0, row: [] }).turn!.course.len - 1;
    const r = engine.step({ inner: s0, row: [{ uid: s0.screen.enc.piles.hand[0]!.uid as unknown as number, at: face }] }, KEY.work);
    if (!r.ok || r.state.inner.screen.screen !== "encounter") return;
    const came = (r.state.inner.screen.enc.mech![NOISE] as unknown as NoiseFight).came ?? [];
    expect(came, "the dig wakes him").toHaveLength(1);
    const front = engine.observe(r.state).turn!.course.foes.find((f) => f.front);
    const left = [...layoutOfModel(modelOf(r.state), BOX).figures].filter((f) => f.id !== HERO).sort((a, b) => a.feet.x - b.feet.x)[0]!;
    if (front === undefined) return;
    expect(left.id).toBe(foeFigure(front.uid));
    // And a Pick on a block nobody hangs over strikes him.
    const next = engine.observe(r.state).turn!, pick = r.state.inner.screen.enc.piles.hand[0]!.uid as unknown as number;
    const at = next.course.blocks.find((b) => b.at < face && b.stands === null && !b.rime && !next.course.foes.some((f) => f.hangs === true && f.at === b.at));
    const struck = at === undefined ? undefined : preview(game, r.state.inner, `${pick}@${at.at}`)?.dealt[0]?.foe;
    if (struck !== undefined) expect(struck).toBe(front.uid);
  });
});

describe("who has grown by the noise of the act's earlier fights", () => {
  // 2026-12-22, a first player: he had 16, 21 and 26 health in three fights of an act, and nothing on him said why.
  it("wears a notch for each level, and its words say what he wakes with", () => {
    const f = foeFight([{ key: "stone" }], ["brace"], { meadow: true, sleeps: true });
    const now = (level0: number) => {
      const s = cloneState(f.s);
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      Object.assign(s.screen.enc.mech![NOISE]!, { level0 });
      return engine.observe({ inner: s, row: [] }).turn!.noise!;
    };
    expect([now(0).carried, now(0).grown, now(2).carried]).toEqual([0, null, 2]);
    expect(now(2).next!.hp).toBeGreaterThan(now(0).next!.hp);
    expect(sleeperWords(now(2)).line).toContain(`: ${now(2).next!.hp} health, each hit 4 harder.`);
    expect(new Set([0, 1, 2, 3].map((grown) => cells(at("delve_wolf", { grown })))).size).toBe(4);
  });
});

describe("one who sleeps there and one on his way", () => {
  // Regression (2026-12-23, a first-time player on Wolves at the Door): "two marks for coming wolves both said 16; only hover tells them apart."
  // As asked, 2026-12-24 (a stranger counted eight signs on a first turn, "a wolf 16" among them): what sleeps and what comes later is
  // quiet. The one says that he sleeps and the other in how many turns he comes; their health is in their words.
  it("the one says that he sleeps and the other in how many turns he comes, and neither his health but in his words", () => {
    const inner = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: Array.from({ length: 8 }, () => ({ card: kindId("brace"), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture({ inner, row: [] });
    const page = pageOf(store), chip = (from: string) => page.slice(page.indexOf(from));
    const den = chip('data-den="delve_wolf"').split("data-work-look")[0]!, comes = chip("data-waiting=").split("</div>")[0]!;
    expect([den, comes].map((x) => [...x.matchAll(/data-glyph="(\w+)"/g)].map((m) => m[1]))).toEqual([["asleep"], []]);
    expect(comes).toMatch(/data-turns="1"[^>]*>1 turn</);
    for (const x of [/data-den="delve_wolf"[^>]*aria-label="([^"]*)"/, /data-turns="1"[^>]*aria-label="([^"]*)"/]) expect(x.exec(page)![1]).toContain("16 health");
  });
});

describe("the seam's ore beside him on a phone", () => {
  // Regression (2026-12-23, at 667 by 331): with the heart before it his health lay over the number of the ore.
  it("is in sight, his health standing out of his hollow toward Work", () => {
    const fights = Object.values(game.content.cases).filter((c) => (c.mech![NOISE] as unknown as NoiseCaseData).sends !== undefined);
    for (const size of [{ w: 667, h: 331 }, { w: 750, h: 340 }, { w: 844, h: 390 }])
      for (const c of fights) {
        const s = encounterState(game, { caseId: c.id, difficulty: "regular", soured: false, deck: Array.from({ length: 8 }, () => ({ card: kindId("brace"), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
        const b = boxFor(size, "phone");
        if (!b.ok) throw new Error("no box");
        const l = layoutOfModel(modelOf({ inner: s, row: [] }), b.box), course = engine.observe({ inner: s, row: [] }).turn!.course, last = blockAt(l.course, course.len - 1);
        // The ore's mark stands over the middle of its block: a glyph, and 8 px a figure.
        const ore = last.x + last.w / 2 + 14 + 4 * String(course.seam.ore).length, right = l.den.x + l.den.w - healthRight(l);
        expect(right - HEALTH_W, `${c.id} at ${size.w}, beside the ore`).toBeGreaterThanOrEqual(ore);
        expect(right, `${c.id} at ${size.w}, beside Work`).toBeLessThan(l.work.x);
      }
  });
});

describe("who stands in Wren's lamplight on the meadow, as the Work as laid would leave them", () => {
  // 2026-12-22, a first player: that the one woken steps in front, and so puts the others in the dark, was understood only
  // afterwards. The page draws whom it would darken dark already.
  const laid = (row: Row): { readonly before: DelveState; readonly foe: number } => {
    const f = foeFight([{ key: "stone" }], row, { meadow: true, sleeps: true });
    return { before: { inner: f.s, row: f.uids.flatMap((uid, at) => (uid === null ? [] : [{ uid: uid as unknown as number, at }])) }, foe: f.foes[0]! };
  };
  /** What the page draws him as before the Work, and whether he is lit as the next turn starts. */
  const seen = (row: Row) => {
    const { before, foe } = laid(row);
    const o = engine.observe(before);
    const scene = sceneOf(modelOf(before), BOX);
    const r = engine.step(before, KEY.work);
    if (!r.ok) throw new Error("the Work was refused");
    return { woke: o.turn!.after.noise!.woke !== null, dark: scene!.figures.find((f) => f.id === foeFigure(foe))!.dark, lit: courseOf(engine.observe(r.state))!.foes.find((f) => f.uid === foe)!.lit };
  };
  it("draws the front foe dark while the Work laid would wake one before him, and lit where it would not or a light stands", () => {
    expect(seen(["brace", "brace", "mattock"])).toEqual({ woke: true, dark: true, lit: false });
    expect(seen(["brace", "brace", "brace"])).toEqual({ woke: false, dark: false, lit: true });
    expect(seen(["lamp", "brace", "mattock"])).toEqual({ woke: true, dark: false, lit: true });
  });
});

describe("a fight of Act 2 saved on a hosted build, where the first mark woke him", () => {
  const text = readFileSync(join(FIXTURES, "hosted-36ecdf9d0", "a2-fight-mid-turn.json"), "utf8").trim();
  /** The save opened, its noise as `rest` has it. */
  const opened = (rest: Partial<NoiseFight>) => {
    const saved = JSON.parse(text) as { state: DelveState };
    const enc = saved.state.inner.screen.screen === "encounter" ? saved.state.inner.screen.enc : null;
    Object.assign(enc!.mech![NOISE]!, rest);
    const page = pageHolding(JSON.stringify(saved));
    expect(page.store.send({ kind: "continue" })).toBeNull();
    page.store.settleNow();
    const noise = () => {
      const at = page.state().inner.screen;
      if (at.screen !== "encounter") throw new Error("the fight is over");
      return at.enc.mech![NOISE] as unknown as NoiseFight;
    };
    return { ...page, noise };
  };
  it("goes on with him on his way: his hollow is empty, and no mark after wakes another", () => {
    const { store, state, noise } = opened({ heard: 50 });
    expect(noise()).toMatchObject({ marks: 1, told: [{ kind: "delve_crawler" }] });
    expect(pageOf(store)).toContain('data-den=""');
    playOn(store, state, "a2-fight-mid-turn");
    expect(store.errors).toEqual([]);
  });
  it("goes on with him asleep at two marks: the next wakes him, as heavy as three make him", () => {
    const { store, state, noise } = opened({ heard: 80, marks: 2, told: [] });
    expect(pageOf(store)).toContain('data-den="delve_crawler"');
    const o = store.obs()!;
    const digs = o.legal.find((l) => l.action.t === "lay" && l.action.at === o.turn!.course.len - 1)!;
    expect(store.press(digs.key)).toBeNull();
    store.settleNow();
    const wakes = store.obs()!.turn!.after.noise!.woke;
    expect(store.press(KEY.work)).toBeNull();
    store.settleNow();
    expect([wakes?.level ?? null, noise().marks >= 3]).toEqual((noise().came ?? []).length > 0 ? [3, true] : [null, false]);
    playOn(store, state, "a2-fight-mid-turn, him asleep");
    expect(store.errors).toEqual([]);
  });
});
