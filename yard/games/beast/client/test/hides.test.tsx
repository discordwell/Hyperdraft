// Switcheroo with nobody in the cage, on the page (as asked, 2026-12-24): while it is in the air the cage has the ring and the
// bars' number stands at his shield, dashed; played, the cage rolls over him and the number stands whole; and when his next
// turn comes, or somebody runs in, it rolls back. What is said before the play is what the fight then does. The rule:
// test/pool/new-cards.test.ts. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/hides.test.tsx

import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { enemyDef } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { FoeFight, ThingPut } from "../../test/helpers/foe-fight.ts";
import { asShown, foeFight, shown, thingId, viewOf } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { barsForHim, breaksLine, endLine } from "../cage.tsx";
import { CageBars, overHim } from "../door.tsx";
import { engine } from "../engine.tsx";
import { cageNow } from "../fight.tsx";
import client from "../index.tsx";
import type { BeastState, CageTold, EndOffer, Model, PlayPreview, Shape } from "../shape.tsx";
import { DROP, HERO, thingFigure } from "../shape.tsx";
import { CAGE_BODY } from "../shares.ts";
import { CHASE, FROM_INSIDE, actNamed, atHome, staying } from "../skin/acts.ts";
import { HIM } from "../skin/body/man.ts";
import { cageDrawn } from "../skin/cage-back.ts";
import { toldAfter } from "../slice.tsx";
import { openDocument } from "./small-dom.ts";

const FORMS = [["desk", 1728, 934], ["phone", 844, 390]] as const;
type Form = (typeof FORMS)[number][0];

/** The page of a fight, with a card of the hand in the air over a place, or none. */
function page(s: GameState, form: Form, air: { readonly uid: number; readonly over: string | null } | null = null): string {
  const [, w, h] = FORMS.find((f) => f[0] === form)!;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as BeastState);
  store.settleNow();
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  if (air !== null) drags.set({ uid: air.uid, from: "hand", x: 700, y: 100, grab: { x: 0, y: 0 }, w: 120, h: 170, over: air.over });
  try {
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  } finally {
    drags.set(null);
  }
}
/** What an attribute says on each tag of the page that has it. */
const all = (markup: string, attr: string): string[] => [...markup.matchAll(new RegExp(` ${attr}="([^"]*)"`, "g"))].map((x) => x[1]!);
/** Where the first tag with an attribute lies: its own place, or that of the box it fills. */
function placeOf(markup: string, attr: string): { readonly x: number; readonly w: number; readonly h: number } {
  const all = [...markup.matchAll(/<[a-z][^>]*>/g)].map((x) => x[0]);
  const tag = all.slice(0, all.findIndex((x) => x.includes(` ${attr}=`)) + 1).findLast((x) => /[";]left:-?[\d.]+px/.test(x));
  const px = (k: string): number => Number(new RegExp(`(?:^|[";])${k}:(-?[\\d.]+)px`).exec(tag ?? "")?.[1] ?? Number.NaN);
  return { x: px("left"), w: px("width"), h: px("height") };
}
/** The number of bars at his shield: as it stands, and dashed where it is only what the card held would make. */
function atHim(markup: string): { readonly n: string; readonly dashed: boolean } | null {
  const from = markup.indexOf(" data-bars-for-him=");
  return from < 0 ? null : { n: all(markup, "data-bars-for-him")[0]!, dashed: markup.slice(from, markup.indexOf("</svg>", from) + 400).includes("dashed") };
}

const step = (s: GameState, key: string) => {
  const before = engine.observe(s as BeastState), r = engine.step(s as BeastState, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return { before, state: r.state, obs: engine.observe(r.state), log: r.log };
};
const keyOf = (f: FoeFight, card = 0): string => `play:${f.hand[card]}`;
const played = (f: FoeFight, card = 0): FoeFight => ({ ...f, s: step(f.s, keyOf(f, card)).state });
const pvOf = (f: FoeFight, card = 0): PlayPreview => engine.observe(f.s as BeastState).turn!.previews[keyOf(f, card)]!;
/** A boss alone, with these bars up. */
const boss = (bars: number, hand: readonly ("switcheroo" | "duck" | "put_up_bars")[] = ["switcheroo"], row: readonly ThingPut[] = ["gate_one"]): FoeFight => foeFight(row, hand, { bars });

describe("before it is let go", () => {
  it("says that he hides, the bars he then has, and what the turn's end then costs him, as the play then has it", () => {
    const f = boss(4), pv = pvOf(f), g = played(f);
    expect([pv.heHides, pv.swaps, pv.bars, pv.block]).toEqual([true, undefined, 4, 0]);
    expect(barsForHim({ ...pv, heHides: true })).toBe(4);
    expect([viewOf(f).heHides, barsForHim(viewOf(f))]).toEqual([undefined, null]);
    expect([viewOf(g).heHides, barsForHim(viewOf(g))]).toEqual([true, 4]);
    // Its hit is larger than that, so every bar of them is a point he keeps.
    expect(shown(f).lost).toBeGreaterThan(4);
    expect(asShown(g).lost).toBe(shown(f).lost - 4);
  });

  it.each(FORMS)("rings the cage and nobody else, and has the bars' number at his shield, dashed, on a %s", (form) => {
    const f = boss(7), uid = f.hand[0] as unknown as number;
    expect([all(page(f.s, form), "data-aim-at"), atHim(page(f.s, form))]).toEqual([[], null]);
    for (const over of [null, DROP.stage]) {
      const held = page(f.s, form, { uid, over });
      expect(all(held, "data-aim-at")).toEqual(["cage"]);
      expect(held).not.toContain("data-swaps");
      expect(atHim(held)).toEqual({ n: "7", dashed: true });
    }
  });

  // Regression (seen on a still, 2026-12-24): the bars the hits would break stood under END TURN only once the card was down.
  it.each(FORMS)("has the bars that will break under END TURN before the play as after it, on a %s", (form) => {
    const f = foeFight(["gate_one"], ["switcheroo"], { bars: 7, hard: true, room: "a3_gate" }), then = page(played(f).s, form), now = page(f.s, form), held = page(f.s, form, { uid: f.hand[0] as unknown as number, over: DROP.stage });
    // And the Doorman's own door, which swings back on him where the bars stop his whole hit.
    for (const attr of ["data-door-breaks", "data-own-door-under"]) {
      expect(all(then, attr), attr).toHaveLength(1);
      expect([all(now, attr), all(held, attr)], attr).toEqual([[], all(then, attr)]);
    }
  });

  // Regression (found by sign-words.test.tsx on the kept moment, 2026-12-24): that number said nothing of itself, and END TURN that the bars stay up.
  it("END TURN and that number say it in words, too", () => {
    const [some, none] = [7, 5].map((bars) => engine.observe(played(boss(bars)).s as BeastState).turn!.ends[0]!) as [EndOffer, EndOffer];
    expect([breaksLine(some), breaksLine(none)]).toEqual(["The hits on you break 5 bars first, and 2 bars stay up.", "The hits on you break every bar first."]);
    expect(endLine(some)).not.toContain("Nothing is in your cage");
    expect(endLine(some)).toContain("bars take");
  });

  it.each(FORMS)("with somebody in there it goes to a thing as before, and no number stands at his shield, on a %s", (form) => {
    const f = foeFight(["scp_939", { key: "eyes", in: true }], ["switcheroo"], { bars: 7 }), uid = f.hand[0] as unknown as number;
    const held = page(f.s, form, { uid, over: DROP.thing(f.things[0]!) });
    expect(held).toContain("data-swaps");
    expect(all(held, "data-aim-at")).toContain(thingFigure(f.things[0]!));
    expect(atHim(held)).toBeNull();
  });
});

describe("while he hides", () => {
  it.each(FORMS)("the cage stands over him and the number at his shield is whole, on a %s; the plate stays where it was", (form) => {
    const f = boss(7), g = played(f), before = page(f.s, form), after = page(g.s, form);
    expect(atHim(after)).toEqual({ n: "7", dashed: false });
    expect(placeOf(after, "data-open-cage").x).toBeLessThan(placeOf(before, "data-open-cage").x);
    expect(placeOf(after, "data-open-cage").w).toBeGreaterThanOrEqual(placeOf(before, "data-open-cage").w);
    if (form === "desk") expect(placeOf(after, "data-cage-plate")).toEqual(placeOf(before, "data-cage-plate"));
  });

  it("counts bars put up after it, and only those no door takes first", () => {
    const more = played(played(boss(2, ["switcheroo", "put_up_bars"])), 1);
    expect(barsForHim(viewOf(more))).toBe(8);
    const g = played(foeFight(["scp_939", { key: "eyes", fright: 0 }], ["switcheroo"], { bars: 9 }));
    const inside = { ...viewOf(g), door: { ...viewOf(g).door, takes: 4 } };
    expect(barsForHim(inside)).toBe(5);
    expect(barsForHim({ ...inside, bars: 3 })).toBe(0);
  });

  // Regression (2026-12-25): his height on the page is that of his head, so his horns stood out over its roof; and the middle of it was laid
  // on his feet with its open gate counted in, so his arm hung outside. How far his arms go to either side, in his heights, is as he shifts his weight on the page.
  it.each([
    ["desk", { x: 338, y: 416, w: 259, h: 202 }, { feet: { x: 187.2 }, height: 404 }, { left: 0.456, right: 0.344 }],
    ["phone", { x: 171, y: 197, w: 135, h: 75 }, { feet: { x: 101 }, height: 150 }, { left: 0.457, right: 0.303 }],
  ] as const)("stands round all of him, his horns and both arms, its foot where it stood, on a %s", (_, cage, him, arms) => {
    const at = overHim(cage, him, { x: 0, y: 0, w: 1440, h: 620 });
    expect(at.y + at.h).toBe(cage.y + cage.h);
    expect(at.h).toBeGreaterThan(HIM.tall * him.height);
    expect(at.x).toBeLessThanOrEqual(him.feet.x - arms.left * him.height);
    expect(at.x + at.w * CAGE_BODY).toBeGreaterThanOrEqual(him.feet.x + arms.right * him.height);
  });

  it("is no higher than the room and never past its left edge", () => {
    expect(overHim({ x: 380, y: 400, w: 120, h: 80 }, { feet: { x: 60 }, height: 600 }, { x: 0, y: 40, w: 1000, h: 500 })).toMatchObject({ x: 2, y: 40, h: 440 });
  });
});

describe("as it is played", () => {
  /** A step's cues, as they are laid out at Normal. */
  const laid = (s: GameState, key: string) => {
    const { before, obs, state, log } = step(s, key);
    const replay = layoutReplay<Shape>(engine.present(s as BeastState), { shown: engine.shown(log, before, obs), panels: [] }, { engine: { fold: engine.fold }, cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal");
    return { before, state, cues: replay.cues };
  };
  /** Whether he is in there on the page, cue by cue, each time it changes. */
  const seen = (from: ReturnType<typeof laid>): (boolean | string)[] => {
    let told: CageTold | null = null;
    const is: (boolean | string)[] = [];
    for (const c of from.cues) {
      told = toldAfter(told, { cue: c.cue, beats: c.beats, at: c.at });
      const now = cageNow({ obs: from.before, shown: from.before, view: engine.present(from.state), told } as unknown as Model);
      is.push(now?.heHides === true);
    }
    return is.filter((x, i) => x !== is[i - 1]);
  };

  it("he stays where he is, the cage comes, and nothing is heard but the cage", () => {
    const f = boss(7), go = laid(f.s, keyOf(f)), beats = go.cues.flatMap((c) => c.beats);
    expect(seen(go)).toEqual([false, true]);
    // Regression (2026-12-24): he leapt at the first of the row, and was heard to; and the cage came down over nobody (filmed).
    const pose = beats.find((b) => b.beat === "pose" && b.who === HERO);
    expect(pose).toMatchObject({ pose: "play" });
    expect(pose).not.toHaveProperty("at");
    expect(beats.flatMap((b) => (b.beat === "sound" ? [b.sound] : [])).filter((x) => x === "swap.pop" || x === "beast.leaps")).toEqual([]);
  });

  // Regression (filmed, 2026-12-24): he left the cage standing empty to scare somebody, and came home to it.
  it("a card that would take him to a thing he does from in there, and who runs in is not chased; one he does where he stands is as ever", () => {
    const poses = (f: FoeFight, key: string) => laid(f.s, key).cues.flatMap((c) => c.beats.flatMap((b) => (b.beat === "pose" && b.who === HERO ? [b.pose] : [])));
    const free = foeFight([{ key: "eyes", fright: enemyDef(game.content, thingId("eyes")).hp - 1 }, "monitor"], ["switcheroo", "surprise", "duck"], { bars: 7 }), inside = played(free);
    const scare = `play:${free.hand[1]}:e${free.things[0]}`;
    expect(poses(free, scare)).toEqual([staying(kindId("surprise")), CHASE]);
    expect(poses(inside, scare)).toEqual([FROM_INSIDE]);
    expect(poses(inside, keyOf(inside, 2))).toEqual(poses(free, keyOf(free, 2)));
    // With that one in the cage it stands in its own place again, and he goes where he likes.
    const ran = { ...inside, s: step(inside.s, scare).state };
    expect(viewOf(ran).things.some((x) => x.inCage)).toBe(true);
    expect(atHome(actNamed(FROM_INSIDE)!)).toBe(true);
  });

  it("he comes out as his next turn begins, after their hits", () => {
    const f = played(boss(7)), end = laid(f.s, "endTurn:press");
    expect(seen(end)).toEqual([true, false]);
    const hit = end.cues.findIndex((c) => c.cue.t === "event" && c.cue.event.e === "mech" && c.cue.event.ev === "breaks");
    const out = end.cues.findIndex((c) => c.cue.t === "event" && c.cue.event.e === "mech" && c.cue.event.ev === "crowd:comesOut");
    expect([hit >= 0, out > hit]).toEqual([true, true]);
  });
});

describe("the cage on its way", () => {
  /** A cage at home, then over him, then home again: where its bars are drawn at each moment, and what is heard. */
  const rolls = async (motion: "full" | "reduced") => {
    const clock = Object.assign(new ManualClock(), { frozen: () => false }), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    store.setSettings({ motion, speed: "normal" });
    const doc = openDocument(), { createRoot } = await import("react-dom/client"), root = createRoot(doc as never), heard: string[] = [];
    const home = { x: 400, w: 120, h: 80 }, him = { x: 100, w: 190, h: 230 };
    const stands = (over: boolean) => act(async () => {
      const at = over ? him : home;
      const cage = createElement(CageBars, { size: { w: at.w, h: at.h }, x: at.x, over, onRolls: (what) => void heard.push(what), inside: [], onLands: () => {}, tight: false, burst: false, up: 6, old: 6, wall: 0, more: 0, on: { x: at.x, y: 0, stage: { w: 1000, h: 500 } }, onRod: () => {} });
      root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, cage));
    });
    const drawn = () => { const is = cageDrawn()!; return { x: is.x + is.moved[0], w: Math.round(is.size.w), gate: is.bent.gate }; };
    const run = async (ms: number) => { await act(async () => clock.advance(ms)); return drawn(); };
    await stands(false);
    await run(2000);
    await stands(true);
    const in_ = [drawn(), await run(200), await run(2000)], went = [...heard];
    await stands(false);
    const out = [drawn(), await run(200), await run(2000)], came = heard.slice(went.length);
    await act(async () => root.unmount());
    return { in_, went, out, came };
  };

  it("goes from its place to him and back, larger and smaller on the way, its gate shut while it is over him", async () => {
    const { in_, went, out, came } = await rolls("full");
    expect([in_[0], in_[2]]).toMatchObject([{ x: 400, w: 120 }, { x: 100, w: 190, gate: 0 }]);
    expect([in_[1]!.x < 400 && in_[1]!.x > 100, in_[1]!.w > 120 && in_[1]!.w < 190]).toEqual([true, true]);
    expect([out[0], out[2]]).toMatchObject([{ x: 100, w: 190 }, { x: 400, w: 120, gate: 1 }]);
    expect([went, came]).toEqual([["goes", "sits"], ["sits"]]);
  });

  it("with motion off stands there at once, and is heard once each way", async () => {
    const { in_, went, out, came } = await rolls("reduced");
    expect([in_[0], out[0]]).toMatchObject([{ x: 100, w: 190, gate: 0 }, { x: 400, w: 120, gate: 1 }]);
    expect([went, came]).toEqual([["sits"], ["sits"]]);
  });
});
