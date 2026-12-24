// Group Photo and You Won a House! as the page shows them (2026-12-24): what is shown before the press is what the press
// does, who steps back comes out of the cell it stood in, a head in a cell and in the cage is never counted twice, and who
// moved out of one fight is seen in the next from its first frame. Their rules: test/pool/photo-house.test.ts. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/photo-house.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { CageRun, Housed } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { Entry } from "../../test/helpers/cage-fixture.ts";
import { deckOf, edit, inHand, putIn, read, toHand } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../../test/helpers/foe-fight.ts";
import { asShown, foeFight, thingId, viewOf } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { playNow } from "../cage.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { BeastState, CageTold, Model, PlayPreview, Shape } from "../shape.tsx";
import { DROP, plateMarks, thingFigure } from "../shape.tsx";
import { ACT_LEAD } from "../skin/acts.ts";
import { ROOM_ACTS, STEPS_BACK } from "../skin/room-acts.ts";
import { toldAfter } from "../slice.tsx";
import { cellGroups, standOf } from "../table.tsx";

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
/** The tags of the page that carry an attribute: its value, and whether it is drawn as what the card held would make. */
const tags = (markup: string, attr: string) =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].flatMap(([tag]) => {
    const v = new RegExp(` ${attr}="([^"]*)"`).exec(tag)?.[1];
    return v === undefined ? [] : [[v, tag.includes("data-preview=")] as const];
  });

const uidOf = (f: FoeFight, k: "group_photo" | "house"): number => inHand(f.s, k, f.game)[0]! as unknown as number;
const after = (s: GameState, key: string): BeastState => {
  const r = engine.step(s as BeastState, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const pvOf = (f: FoeFight, key: string): PlayPreview => engine.observe(f.s as BeastState).turn!.previews[key]!;

/** Doors shut one after another, each on these of the row; then his turn with Group Photo in his hand, the cage empty and no bar up. */
function shut(row: readonly ThingPut[], doors: readonly (readonly number[])[], tier = 0): FoeFight {
  let f = foeFight(row, [], { pile: [["group_photo", tier], ...Array.from({ length: 10 }, (): Entry => "duck")] });
  for (const on of doors) f = asShown({ ...f, s: edit(f.s, (es, c) => { for (const i of on) putIn(es, c, f.things[i] as never); c.bars = 200; }, f.game) }).after;
  return { ...f, s: edit(f.s, (es, c) => { c.bars = 0; if (inHand(f.s, "group_photo", f.game).length === 0) toHand(es, deckOf(f.s, "group_photo")[0]!); }, f.game) };
}

describe("Group Photo, before it is let go", () => {
  const row = ["eyes", "monitor", "monitor", "monitor"];

  it.each([0, 1])("tells who steps back, their push and the pay, exactly as the play then has them (tier %i)", (tier) => {
    const f = shut(row, [[0], [1, 2]], tier), key = `play:${uidOf(f, "group_photo")}`, pv = pvOf(f, key);
    const now = viewOf({ ...f, s: after(f.s, key) });
    expect(pv.returns).toEqual(f.things.slice(0, 3));
    expect([pv.push, pv.bars, pv.door, pv.pays.at, pv.pays.rungs]).toEqual([now.push, now.bars, now.door, 3, now.pays.rungs]);
    expect(pv.pays.rungs[2]).toMatchObject({ least: 9, most: 9 });
    // Each cell as it stands now, and what is left of it: nothing.
    expect([viewOf(f).pays.shut, pv.pays.shut, now.pays.shut]).toEqual([[1, 4], [0, 0], []]);
    expect(pv.shutsIn).toEqual([]);
    expect(playNow(viewOf(f), null, pv)).toBe("Three of them step back into your cage.");
  });

  it.each(FORMS)("draws the way of each out of its cell, the price they come to, and every cell's price struck, on a %s", (form) => {
    const f = shut(row, [[0], [1, 2]]), uid = uidOf(f, "group_photo");
    const rests = page(f.s, form), held = page(f.s, form, { uid, over: DROP.stage });
    expect([tags(rests, "data-goes"), tags(rests, "data-cell-then"), tags(rests, "data-cell-pays")]).toEqual([[], [], [["0", false], ["1", false]]]);
    expect(tags(held, "data-goes")).toEqual([["3", true]]);
    // Its line lies under the cells and what they pay.
    expect([tags(held, "data-goes-under"), held.indexOf("data-goes-under=") < held.indexOf("data-cell-pays=")]).toEqual([[["3", true]], true]);
    expect(tags(held, "data-cell-then")).toEqual([["0", true], ["0", true]]);
    // Regression (2026-12-24): a stroke through the number alone made the 1 a plus sign, so it goes over the coin as well.
    expect([rests, held].map((html) => tags(html, "data-gone-stroke").length)).toEqual([0, 2]);
    // One thing is loose, so its tag had one price; with them it goes on to where they come to.
    expect(tags(rests, "data-rung").map((x) => x[0])).toEqual(["1"]);
    expect(tags(held, "data-rung").filter((x) => x[1])).toEqual([["3", true]]);
  });

  // Site Security shuts the door once the card is done: on all of them at once, or, short of bars, all of them walk out.
  it.each([[0, "walk straight out", "data-shuts-short"], [90, "It gets three of them shut in at once.", "data-shuts-now"]] as const)("says what Site Security then does with them, with %i bars up", (bars, says, sign) => {
    const g = shut(["eyes", "monitor", "monitor", "guard"], [[0], [1, 2]]), f = { ...g, s: edit(g.s, (_es, c) => void (c.bars = bars), g.game) }, uid = uidOf(f, "group_photo"), key = `play:${uid}`, pv = pvOf(f, key);
    expect([pv.returns, playNow(viewOf(f), null, pv)]).toEqual([f.things.slice(0, 3), expect.stringContaining(says)]);
    const now = viewOf({ ...f, s: after(f.s, key) });
    expect([pv.push, pv.pays.at, pv.pays.shut.slice(2)]).toEqual([now.push, 0, now.pays.shut]);
    expect([now.things.length, now.pays.shut]).toEqual(bars === 0 ? [4, []] : [1, [9]]);
    for (const [form] of FORMS) expect(tags(page(f.s, form, { uid, over: DROP.stage }), sign)).toHaveLength(1);
  });

  it("of a cell a boss stays in, says what is left of its price", () => {
    const f = shut([{ key: "scp_939" }, "eyes", "monitor", "monitor"], [[2], [0, 1]]), uid = uidOf(f, "group_photo"), pv = pvOf(f, `play:${uid}`);
    expect([pv.returns, viewOf(f).pays.shut, pv.pays.shut]).toEqual([[f.things[2], f.things[1]], [1, 4], [0, 1]]);
    expect(tags(page(f.s, "desk", { uid, over: DROP.stage }), "data-cell-then")).toEqual([["0", true], ["1", true]]);
  });
});

describe("Group Photo, as it is played", () => {
  const f = shut(["eyes", "monitor", "monitor", "monitor"], [[0], [1, 2]]), key = `play:${uidOf(f, "group_photo")}` as ActionKey;
  const laid = (level: "light" | "off") => {
    const before = engine.observe(f.s as BeastState), r = engine.step(f.s as BeastState, key);
    if (!r.ok) throw new Error(r.reason);
    const obs = engine.observe(r.state);
    return { before, obs, state: r.state, cues: layoutReplay<Shape>(engine.present(f.s as BeastState), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine: { fold: engine.fold }, cues, obs, before, timing: { level, reach: () => 0 } }, "normal").cues };
  };

  it("each hops out of its own cell, one close behind the other, and the replay waits for the last; the flash is heard first", () => {
    const { cues: all, state } = laid("light");
    const came = viewOf({ ...f, s: state }).things.filter((x) => x.inCage).map((x) => thingFigure(x.uid));
    const arrive = all.flatMap((c) => c.beats).filter((b) => b.beat === "arrive");
    expect(arrive.map((b) => [b.who, b.by?.pose, b.by?.at, b.by?.waits])).toEqual(f.things.slice(0, 3).map((was, i) => [came[i], "stepsBack", [thingFigure(was)], i < 2 ? STEPS_BACK.next : ROOM_ACTS.stepsBack.ms]));
    const heard = all.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" ? [[b.sound, Math.round(c.at + (b.after ?? 0))] as const] : [])));
    expect(heard.filter((x) => x[0] === "photo.flash")).toEqual([["photo.flash", ACT_LEAD]]);
    const lands = heard.filter((x) => x[0] === "cage.rattle").map((x) => x[1]);
    expect(lands).toHaveLength(3);
    expect(lands.every((ms, i) => ms > ACT_LEAD && (i === 0 || ms > lands[i - 1]!))).toBe(true);
    // Nobody walks in from the room's edge, and nobody is heard to.
    expect(heard.map((x) => x[0]).filter((s) => /^(enters|thing\.arrive|door\.opens)/.test(s))).toEqual([]);
  });

  it("with motion off nobody is on the way, and all of them are heard", () => {
    const beats = laid("off").cues.flatMap((c) => c.beats);
    expect(beats.filter((b) => b.beat === "arrive").map((b) => b.by)).toEqual([undefined, undefined, undefined]);
    expect(beats.filter((b) => b.beat === "sound" && b.sound === "cage.rattle")).toHaveLength(3);
  });

  it("each stands in the cage from its own cue on, and a cell half empty stays one cell in its place", () => {
    const { before, cues: all } = laid("light");
    let told: CageTold | null = null, view = engine.present(f.s as BeastState);
    const seen: string[] = [];
    for (const c of all) {
      told = toldAfter(told, { cue: c.cue, beats: c.beats, at: c.at });
      if (c.cue.t === "event") view = engine.fold(view, c.cue.event);
      const m = { obs: before, shown: before, view, told } as unknown as Model, on = view.encounter?.enemies.map((e) => e.uid as unknown as number).filter((uid) => !f.things.includes(uid)) ?? [];
      seen.push(`${on.map((uid) => standOf(m, uid)).join(" ")}|${cellGroups(m).map((g) => g.length).join(" ")}`);
    }
    expect(seen.filter((x, i) => x !== seen[i - 1])).toEqual(["|1 2", "cage|0 2", "cage cage|0 1", "cage cage cage|"]);
  });
});

/** A run in its room of this key with You Won a House! in his hand, and whoever waits for him. */
function run(room: string, housed: readonly Housed[] = [], tier: 0 | 1 = 0): BeastState {
  const state = cloneState(newRun(game, { seed: seed(1), difficulty: "regular" }));
  const [first] = Object.values(state.run.deck);
  state.run.deck = Object.fromEntries([["house", tier], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]].map(([k, t], i) => [i + 1, { ...first!, uid: i + 1, card: kindId(k as "house"), tier: t }])) as never;
  state.run.mech = { ...state.run.mech, [CAGE]: { cells: [], ...(housed.length === 0 ? {} : { housed }) } as never };
  delete (state.run as { map?: unknown }).map;
  startEncounter({ game, state, log: createLog(false) }, { caseId: pieceCaseId({ key: room }), soured: false, street: null });
  return state as BeastState;
}

describe("You Won a House!", () => {
  it.each([0, 1])("says who goes, and nothing more of it, as the play then has it (tier %i)", (tier) => {
    const f = foeFight(["eyes", "monitor", "monitor"], [["house", tier]]), [mover] = f.things as [number], key = `play:${f.hand[0]}:e${mover}`;
    const pv = pvOf(f, key), then = viewOf({ ...f, s: after(f.s, key) });
    expect([pv.moves, pv.shutsIn, pv.things[String(mover)]]).toEqual([{ uid: mover, caged: tier > 0 }, [], undefined]);
    expect(Object.entries(pv.things).map(([uid, x]) => [Number(uid), x.fright, x.push])).toEqual(then.things.map((x) => [x.uid, x.fright, x.push]));
    expect([pv.push, pv.pays.shut]).toEqual([then.push, then.pays.shut]);
  });

  // On a phone the price has the cage's foot to itself in a room of four (pay.tsx `slipsIn`).
  it("strikes the room's bonus where the card loses it, and not where who moves is none of the room's", () => {
    const form = "desk";
    const s = run("moths", [{ enemy: thingId("chair") }]), o = engine.observe(s).turn!, [first] = o.cage.things, along = o.cage.things.at(-1)!;
    expect([o.previews[`play:1:e${first!.uid}`]!.bonus, o.previews[`play:1:e${along.uid}`]!.bonus]).toEqual(["lost", undefined]);
    const struck = (uid: number) => tags(page(s, form, { uid: 1, over: DROP.thing(uid) }), "data-step-then");
    expect([struck(first!.uid), struck(along.uid), tags(page(s, form), "data-step")]).toEqual([[["lost", true]], [], [["open", false]]]);
  });

  it("where one steps in front, it is that one who goes", () => {
    const f = foeFight(["runner", "monitor", "eyes"], ["house"]), pv = pvOf(f, `play:${f.hand[0]}:e${f.things[1]}`);
    expect(pv.moves).toEqual({ uid: f.things[0], caged: false });
  });

  it.each(FORMS)("held over a thing hangs a dashed house over that one alone, and over nobody where it is the last one left, on a %s", (form) => {
    for (const row of [["monitor", "eyes"], ["monitor"]]) {
      const f = foeFight(row, ["house"]), [mover] = f.things as [number], uid = f.hand[0] as unknown as number;
      expect(tags(page(f.s, form), "data-moves-out")).toEqual([]);
      const held = page(f.s, form, { uid, over: DROP.thing(mover) });
      expect(tags(held, "data-moves-out"), row.join()).toEqual(row.length > 1 ? [[String(mover), true]] : []);
      // It goes into no cage, and no door shuts on it.
      expect([tags(held, "data-goes"), tags(held, "data-sign").filter((x) => x[0] === "shut")]).toEqual([[], []]);
    }
  });

  // Regression (seen on a still, 2026-12-24): the noise sent one moth in, the others behind it, and STAYS hung over the one that moved out.
  it.each(FORMS)("held over one of several that follow each other in, says of that one that it moves out and not that it stays, on a %s", (form) => {
    const f = foeFight(["moth", "moth", { key: "moth", fright: 6 }], ["house"]), [mover] = f.things as [number];
    const held = page(f.s, form, { uid: f.hand[0] as unknown as number, over: DROP.thing(mover) });
    expect([tags(held, "data-goes"), tags(held, "data-moves-out"), tags(held, "data-stays")]).toEqual([[["2", true]], [[String(mover), true]], []]);
  });

  it.each(FORMS)("whoever came along wears a whole house from the first frame of the next fight, loose or in the cage, and no second sign on its plate, on a %s", (form) => {
    for (const caged of [false, true]) {
      const s = run("moths", [{ enemy: thingId("eyes"), ...(caged ? { caged: true as const } : {}) }]);
      const line = engine.observe(s).turn!.cage.things.at(-1)!;
      expect(line.inCage).toBe(caged);
      expect(tags(page(s, form), "data-moved-in")).toEqual([[String(line.uid), false]]);
      expect(plateMarks(line).map((m) => m.id)).not.toContain("moved");
      // Regression (seen on a still, 2026-12-24): over one in the cage it lay on what was written there.
      const box = (attr: string): { readonly top: number; readonly h: number } => {
        const style = new RegExp(` ${attr}="[^"]*"[^>]* style="([^"]*)"`).exec(page(s, form))![1]!, px = (k: string): number => Number(new RegExp(`(?:^|;)${k}:(-?[0-9.]+)px`).exec(style)?.[1] ?? Number.NaN);
        return { top: px("top"), h: px("height") };
      };
      const sign = box("data-moved-in");
      if (caged && form === "desk") expect(sign.top + sign.h).toBeLessThan(box("data-caged-intents").top);
    }
    expect(tags(page(run("moths"), form), "data-moved-in")).toEqual([]);
  });

  it("goes back by Undo in its fight, and over the stop after it, and then nobody waits", () => {
    const start = run("moths"), s = Session.fixture<Shape>(client, start, engine.profiles.fresh);
    const stateOf = () => s["now"].state;
    const waits = () => (stateOf().run.mech![CAGE] as unknown as CageRun).housed ?? [];
    const was = stateHash(start), [mover] = read(start, game).enc.enemies;
    s.act(s.legal().find((l) => l.action.t === "play" && (l.action.target as unknown as number) === (mover!.uid as unknown as number))!.key);
    expect(s.undoDepth()).toBe(1);
    expect(s.undo()).toBe(true);
    expect(stateHash(stateOf())).toBe(was);
    // One of two moves out, its card's noise runs the other in, and the door on that one wins the fight.
    const pair = edit(start, (es, c) => { es.enc.enemies.splice(2); es.enc.enemies[1]!.hp = 4; c.written = 2; c.bars = 90; }, game) as BeastState, t = Session.fixture<Shape>(client, pair, engine.profiles.fresh);
    t.act(t.legal().find((l) => l.action.t === "play" && (l.action.target as unknown as number) === (mover!.uid as unknown as number))!.key);
    t.act(t.legal().find((l) => l.action.t === "endTurn")!.key);
    expect([t["now"].state.screen.screen === "encounter", (t["now"].state.run.mech![CAGE] as unknown as CageRun).housed]).toEqual([false, [{ enemy: mover!.enemy }]]);
    expect(waits()).toEqual([]);
    while (t.undo());
    expect(stateHash(t["now"].state)).toBe(stateHash(pair));
  });

  it("is heard as a front door and its keys as its act lands", () => {
    const f = foeFight(["eyes", "monitor"], ["house"]), key = `play:${f.hand[0]}:e${f.things[0]}` as ActionKey;
    const before = engine.observe(f.s as BeastState), r = engine.step(f.s as BeastState, key);
    if (!r.ok) throw new Error(r.reason);
    const obs = engine.observe(r.state);
    const all = layoutReplay<Shape>(engine.present(f.s as BeastState), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine: { fold: engine.fold }, cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
    const heard = all.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" ? [[b.sound, Math.round(c.at + (b.after ?? 0))] as const] : [])));
    expect(heard.filter((x) => x[0] === "house.won")).toEqual([["house.won", ACT_LEAD]]);
    expect(heard.map((x) => x[0])).toContain("thing.flees");
  });
});
