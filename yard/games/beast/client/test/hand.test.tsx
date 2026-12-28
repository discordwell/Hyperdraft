// His hand: a card read, taken up, pointed, let go and played, with a mouse and with a finger (KEPT.md B7 to B9, R2 to R5).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/hand.test.tsx

import type { ComponentProps, ReactElement } from "react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CardId, GameState } from "../../../../packages/core/src/index.ts";
import { enemyDef, topTier } from "../../../../packages/core/src/index.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { ghostTop } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { TAKES_CLICKS, against } from "../../../../packages/shell/src/ui/Tip.tsx";
import { cancelDrags, drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { refusals } from "../../../../packages/shell/src/ui/refused.ts";
import { act } from "../../../../packages/shell/test/acted.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Knot } from "../../../../packages/shell/test/mounted.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import type { Entry } from "../../test/helpers/cage-fixture.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight, ThingPut } from "../../test/helpers/foe-fight.ts";
import { foeFight, keyBy, ownMoves, thingId } from "../../test/helpers/foe-fight.ts";
import { HIM, bodies, landsAt, plateUnder, roomOf } from "../aim.ts";
import { endGate, endKeyTaken } from "../cage.tsx";
import { DRESS } from "../dress.tsx";
import { engine, pointedAt } from "../engine.tsx";
import { Fight, fightKeys, figureBox, inRow, keepPlaces, placesKey, staysOutOn } from "../fight.tsx";
import client from "../index.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { signAt } from "../phone/parts.tsx";
import { TAB_GHOST } from "../phone/play.tsx";
import { holdReads, opensPage } from "../phone/press.ts";
import { sheetNow } from "../phone/sheet.ts";
import { Card } from "../pictured.tsx";
import type { Sizes } from "../reads.ts";
import { pictureHigh, readTogether } from "../reads.ts";
import type { BeastObs, BeastState, CageTurn, Model, Shape } from "../shape.tsx";
import { CONTROL, DROP, HERO, VALUE, thingFigure } from "../shape.tsx";
import { saidBy } from "../skin.tsx";
import type { BeastFace } from "../table.tsx";
import { cageOf, encounterOf, expectedFigure, faceOf, fightLayout, framedOf, intentOf, layoutFrom, loudNow, presentedHand, slotOf } from "../table.tsx";
import { rewardParts } from "../views.tsx";
import { cardFace, upgradesOf } from "../wiki.tsx";
import type { El, Form } from "./page.tsx";
import { FORMS, around, boxAt, inPage, local, pageOf, plain, plainly, readOf, storeAt } from "./page.tsx";
import { onPlan } from "./rooms.ts";
import type { At } from "./stand.tsx";
import { finger, layOut, mouse, stand } from "./stand.tsx";

type Drawn = ComponentProps<typeof import("../../../../packages/shell/src/ui/card/Card.tsx").Card>;
/** Every card the page has the shell draw, with the size its letters are asked for at. */
const drawn = vi.hoisted(() => [] as unknown[]);
vi.mock("../../../../packages/shell/src/ui/card/Card.tsx", async (real) => {
  const was = await real<typeof import("../../../../packages/shell/src/ui/card/Card.tsx")>();
  return { ...was, Card: (p: Drawn) => (drawn.push(p), was.Card(p)) };
});
afterEach(async () => {
  await act(async () => (cancelDrags(), drags.set(null), setInputKind("mouse", undefined)));
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const BOX: Readonly<Record<Form, DesignBox>> = { desk: boxAt("desk", { w: 1728, h: 934 }), phone: boxAt("phone") };
const HAND = ["surprise", "duck", "put_up_bars", "surprise", "hello"] as const satisfies readonly KindKey[];
const uids = (f: FoeFight): readonly number[] => f.hand.map(Number);
const turnIn = (f: FoeFight): CageTurn => engine.observe(f.s as BeastState).turn!;
const caged = (key: string): ThingPut => ({ key, in: true });
/** A thing with so much Fright left to its break. */
const left = (key: string, n: number): ThingPut => ({ key, fright: enemyDef(game.content, thingId(key)).hp - n });
const press = (s: GameState, key: string): BeastState => {
  const r = engine.step(s as BeastState, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};

const by = (els: readonly El[], attr: string, value?: string): readonly El[] => els.filter((e) => (value === undefined ? attr in e.attrs : e.attrs[attr] === value));
/** The page with a card in the air over a place of it, or over nothing. */
function held(store: Store<Shape>, form: Form, card: number, over: string | null = null, aims = true) {
  drags.set({ uid: card, from: "hand", x: 700, y: 300, grab: { x: 0, y: 0 }, w: 120, h: 170, over, ...(aims ? { aims: true } : {}) });
  const page = pageOf(store, form, BOX[form]);
  drags.set(null);
  return { page, ...readOf(page) };
}
type Held = Pick<ReturnType<typeof held>, "els">;
/** How the ring on a figure is drawn: "solid", "dashed", or not at all. */
const ring = ({ els }: Held, on: string): string | undefined => /border:var\(--stroke(?:-heavy)?\) (\w+)/.exec(by(els, "data-aim-at", on)[0]?.attrs["style"] ?? "")?.[1];
const rings = (h: Held, f: FoeFight): readonly (string | undefined)[] => f.things.map((uid) => ring(h, thingFigure(uid)));

describe("a card in the air", () => {
  // R3 (LN503, BRIEF 5.137, 5.144). Regression (2026-12-22): a full copy of the card dragged stayed in the hand.
  it.each(FORMS)("leaves its place empty where it is for the room, and stays up in the hand with an arrow where it goes to a thing, on a %s", (form) => {
    const f = foeFight(["moth"], ["duck", "surprise"]), store = storeAt(f.s), [duck, scare] = uids(f) as [number, number];
    const place = ({ els }: Held, uid: number) => around((form === "desk" ? by(els, "data-card-zone", "hand").find((e) => e.attrs["data-card-uid"] === String(uid)) : by(els, "data-hand-card", String(uid)).find((e) => "data-tab" in e.attrs))!);
    const empty = (h: Held, uid: number): boolean => place(h, uid).some((e) => /(?:^|;)opacity:0(?:;|$)/.test(e.attrs["style"] ?? ""));
    const flies = held(store, form, duck, null, false), aimed = held(store, form, scare);
    expect([empty(flies, duck), empty(flies, scare), by(flies.els, "data-drag-ghost", String(duck)).length]).toEqual([true, false, 1]);
    expect([empty(aimed, scare), by(aimed.els, "data-drag-ghost").length]).toEqual([false, 0]);
    if (form === "desk") expect([place(aimed, scare).some((e) => "data-up" in e.attrs), by(aimed.els, "data-arrow", String(scare)).length]).toEqual([true, 1]);
  });

  // R3 (2026-12-23): on a phone the hand that aims lies on the plate that says it.
  it("says over the arrow's point on a phone what it does to the thing it is on", () => {
    const f = foeFight(["moth"], ["surprise"]), store = storeAt(f.s), [card, moth] = [uids(f)[0]!, f.things[0]!];
    const says = (over: string | null): string => held(store, "phone", card, over).texts.filter((x) => around(x.el).some((e) => "data-arrow-says" in e.attrs)).map((x) => x.text).join("");
    const { nerve } = turnIn(f).cage.things[0]!, then = `→${turnIn(f).previews[`play:${card}:e${moth}`]!.things[String(moth)]!.fright}/${nerve}`;
    // The floor sends it to the one thing.
    expect([says(DROP.thing(moth)), says(DROP.stage), says(null)]).toEqual([then, then, ""]);
  });

  // R4 (BRIEF 5.148; as asked, 2026-12-24).
  it.each(FORMS)("rings each thing it can go to, and whole the one it would get into the cage, whose gate is lit, on a %s", (form) => {
    const f = foeFight([left("moth", 6), "moth", "moth"], HAND), store = storeAt(f.s), card = uids(f)[0]!, [one, two] = f.things.map(thingFigure) as [string, string];
    expect(pageOf(store, form)).not.toMatch(/data-aim-at|data-gate="lit"/);
    const h = held(store, form, card), on = held(store, form, card, DROP.thing(f.things[1]!));
    expect([rings(h, f), by(h.els, "data-gate", "lit").length]).toEqual([["solid", "dashed", "dashed"], 1]);
    expect([by(on.els, "data-gate", "lit").length, by(on.els, "data-aim-at", two)[0]!.attrs["data-aim-over"], "data-aim-runs" in by(on.els, "data-aim-at", one)[0]!.attrs]).toEqual([0, "true", true]);
  });

  it.each(FORMS)("rings for Switcheroo who could run in and who gets out for it, with an arrow between the two, on a %s", (form) => {
    const f = foeFight(["hands", "monitor", caged("rats"), caged("eyes"), "grey"], ["switcheroo"]), store = storeAt(f.s), card = uids(f)[0]!;
    // The Hands hold the Monitor back, and the Eyes ran in last.
    const h = held(store, form, card), on = held(store, form, card, DROP.thing(f.things[4]!));
    expect([rings(h, f), by(h.els, "data-swaps").length]).toEqual([["solid", undefined, undefined, "dashed", "solid"], 0]);
    expect([rings(on, f), by(on.els, "data-swaps").length]).toEqual([["solid", undefined, undefined, "solid", "solid"], 1]);
    // Regression (2026-12-24): the ring on the one in the cage took in its plate at the row's far end, and with it everybody between.
    const [inside, first] = [3, 0].map((i) => ((style) => ["left", "width"].map((k) => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(style)![1])))(by(on.els, "data-aim-at", thingFigure(f.things[i]!))[0]!.attrs["style"]!)) as [number[], number[]];
    expect(inside[0]! + inside[1]!).toBeLessThan(first[0]!);
    // Regression (2026-12-24): let go on a loose thing that is held back, it said "Drop it on a thing that's loose".
    const model = store.getSnapshot().model as Model;
    expect([0, 1, 4].map((i) => staysOutOn(model, card, DROP.thing(f.things[i]!)) !== null)).toEqual([false, true, false]);
  });

  // Regression (2026-12-24): where the burst leaves it right where it stood, nothing said that the noise sends it in.
  it.each(FORMS)("marks for Stampede whom its noise sends in, wherever the burst then leaves them, on a %s", (form) => {
    const f = foeFight([caged("eyes"), left("monitor", 1), "grey"], ["stampede"]), card = uids(f)[0]!, pv = turnIn(f).previews[`play:${card}`]!;
    expect([pv.runsIn, pv.things[String(f.things[1])]!.burst]).toEqual([[f.things[1]], true]);
    expect(by(held(storeAt(f.s), form, card, null, false).els, "data-runs-in").map((e) => e.attrs["data-runs-in"])).toEqual([thingFigure(f.things[1]!)]);
  });

  it.each(FORMS)("rings for Force It Shut whom its door shuts in, and says over the rest that they get out, on a %s", (form) => {
    const hard = keyBy((_, push) => push > 8);
    const f = foeFight([caged(keyBy((_, push) => push > 0 && push <= 6)), caged(hard), caged(keyBy((_, push) => push > 8, hard)), "moth"], ["final_round"], { bars: 6 }), store = storeAt(f.s), card = uids(f)[0]!;
    const { shutsIn } = turnIn(f).previews[`play:${card}`]!, inside = f.things.slice(0, 3), out = inside.filter((u) => !shutsIn.includes(u));
    expect([shutsIn.length > 0, out.length > 0]).toEqual([true, true]);
    const h = held(store, form, card, null, false), lost = (els: readonly El[]): number => by(els, "data-glyph", "lost").length;
    for (const [over, how] of [[null, "dashed"], [DROP.stage, "solid"]] as const) expect(rings(held(store, form, card, over, false), f).slice(0, 3)).toEqual(inside.map((u) => (shutsIn.includes(u) ? how : undefined)));
    expect(by(h.els, "data-let-out")[0]!.attrs["data-let-out"]!.split(" ").map(Number).sort()).toEqual([...out].sort());
    // Each of those loses its move, and its sign says so already; played, they are where it said.
    expect(lost(h.els) - lost(readOf(pageOf(store, form, BOX[form])).els)).toBe(out.length);
    expect(encounterOf(engine.observe(press(f.s, `play:${card}`)))!.enemies.map((e) => Number(e.uid)).sort()).toEqual([...out, f.things[3]!].sort());
  });

  it.each(FORMS)("shows for FREE PIZZA! whoever would come where they will stand, and the row does not move as it is played, on a %s", (form) => {
    const f = foeFight(["monitor", caged("moth")], [["leave_the_light_on", 1]]), store = storeAt(f.s), card = uids(f)[0]!, key = `play:${card}` as ActionKey, box = BOX[form];
    const { arrives } = turnIn(f).previews[key]!;
    expect(arrives!.length).toBeGreaterThan(0);
    expect(pageOf(store, form, box)).not.toContain("expected:");
    // The page tells the model which play the card held would make, as it does in a browser once it is drawn.
    local(store, { t: "over", on: null, play: key });
    const h = held(store, form, card, null, false), over = held(store, form, card, DROP.stage, false);
    for (const x of arrives!) expect([ring(h, expectedFigure(x.uid)), ring(over, expectedFigure(x.uid)), h.page.includes(`data-value-of="${VALUE.nerve(expectedFigure(x.uid))}">${enemyDef(game.content, x.enemy as never).hp}<`)]).toEqual(["dashed", "solid", true]);
    expect([ring(h, HERO), ring(h, "cage"), rings(h, f)]).toEqual([undefined, undefined, [undefined, undefined]]);
    const s = press(f.s, key), stands = fightLayout(DRESS, store.getSnapshot().model as Model, box)!.stands;
    for (const [figure, at] of fightLayout(DRESS, storeAt(s).getSnapshot().model as Model, box)!.stands) expect([figure, stands.get(figure)?.feet]).toEqual([figure, at.feet]);
    // Regression (filmed, 2026-12-24): they sit this turn out, and wore the fist of one who does not.
    for (const e of encounterOf(engine.observe(s))!.enemies) expect(intentOf(e)!.chips.some((c) => c.glyph === "winds" && c.later === true)).toBe(arrives!.some((x) => x.uid === Number(e.uid)));
  });

  // B2 (2026-12-22): a card that turns a hidden move into Fright tells nothing of that move before it is played.
  it("shows of a hidden move thrown back the least it does, the same whatever the move is", () => {
    const s = encounterState(game, { caseId: pieceCaseId({ key: "crates" }), difficulty: "regular", soured: false, deck: (["prize", "duck", "duck", "duck", "duck"] as const).map((k) => ({ card: kindId(k), upgraded: k === "prize", tier: k === "prize" ? 1 : 0 })), relics: [], flags: [], hp: 70 }, 1);
    if (s.screen.screen === "encounter") s.screen.enc.enemies.forEach(ownMoves);
    const o = engine.observe(s as BeastState), t = o.turn!, hides = t.cage.things.find((x) => x.marks.some((m) => m.id === "hiding"))!;
    const key = o.legal.map((l) => l.key as string).find((k) => k === `play:${encounterOf(o)!.hand.find((c) => c.card === kindId("prize"))!.uid}:e${hides.uid}`)!, pv = t.previews[key]!.things[String(hides.uid)]!;
    expect([pv.atLeast, pv.fright]).toEqual([true, hides.fright + KINDS.prize.upgraded!.loud]);
    expect(engine.observe(press(s, key)).turn!.cage.things.find((x) => x.uid === hides.uid)!.fright).toBeGreaterThan(pv.fright);
  });
});

/** The fight on a page that stays, with every play that leaves it. */
async function table(f: Pick<FoeFight, "s">, form: Form = "desk", of?: (box: DesignBox, store: Store<Shape>) => ReactElement) {
  const store = storeAt(f.s), acts: string[] = [], { send } = store, box = BOX[form];
  store.send = (i) => {
    if (i.kind === "act") acts.push(i.key);
    return send(i);
  };
  const page = await stand(store, box, of?.(box, store)), model = (): Model => store.getSnapshot().model as Model;
  return { ...page, store, acts, model, layout: () => fightLayout(DRESS, model(), box)!, take: (uid: number) => page.clickOn("data-card-uid", String(uid)) };
}

describe("a card and the mouse", () => {
  // B9. Regression (2026-12-24): two quick moves along the hand and a press, with no drawing in between; the card read first stood
  // up over its neighbour's place still, and that card was lifted.
  it.each(["a drag", "a click"])("the card whose place the mouse is on as it presses is the one taken up, though another's face lies there: %s", async (how) => {
    const f = foeFight(["moth"], HAND), [first, second] = uids(f) as [number, number], t = await table(f), l = t.layout();
    const middle = (i: number): At => ({ x: l.hand.x + l.slots(HAND.length)[i]!.x + l.slots(HAND.length)[i]!.w / 2, y: l.hand.y + 40 }), at = middle(1);
    await t.after(async () => {
      for (const i of [0, 1]) await t.move("data-card-uid", String(first), mouse(middle(i)));
      if (how === "a click") await t.clickOn("data-card-uid", String(first), at);
      else await t.press("data-card-uid", String(first), mouse(at, { buttons: 1 }));
    });
    if (how === "a click") return void expect(t.model().aim).toBe(second);
    await t.tells("pointermove", mouse({ x: at.x, y: 500 }, { buttons: 1 }));
    expect(drags.get()?.uid).toBe(second);
  });

  // B9 (2026-12-22): a drag begun on the Loud mark in the corner of a card's picture lifted nothing.
  it("a drag begun on the Loud mark over a card's picture lifts the card", async () => {
    const f = foeFight(["moth"], ["surprise"]), t = await table(f);
    await t.press("data-loud", "1", mouse({ x: 300, y: 700 }, { buttons: 1 }));
    await t.tells("pointermove", mouse({ x: 330, y: 600 }, { buttons: 1 }));
    expect(drags.get()?.uid).toBe(uids(f)[0]);
  });

  // R2 (BRIEF 5.99).
  it.each(["duck", "surprise"] as const)("%s: each second click puts it back, and so does a drag let go over the hand; let go in the room it is played", async (k) => {
    const f = foeFight(["moth"], [k, "put_up_bars"]), card = uids(f)[0]!, t = await table(f), l = t.layout();
    for (const up of [true, false, true, false]) {
      await t.take(card);
      expect([t.model().aim, t.acts]).toEqual([up ? card : null, []]);
    }
    layOut();
    const from = { x: l.hand.x + l.slots(2)[0]!.x + 30, y: l.hand.y + 60 }, room = { x: l.stage.x + l.stage.w / 2, y: l.stage.y + l.stage.h / 2 };
    const drag = async (...way: readonly At[]) => {
      await t.press("data-card-uid", String(card), mouse(from, { buttons: 1 }));
      for (const p of way) for (let i = 0; i < 3; i++) await t.tells("pointermove", mouse(p, { buttons: 1 })), await t.frame();
      await t.tells("pointerup", mouse(way.at(-1)!));
    };
    await drag(room, { x: from.x + 40, y: l.hand.y + 10 });
    expect(t.acts).toEqual([]);
    await drag(room);
    expect(t.acts).toEqual([k === "surprise" ? `play:${card}:e${f.things[0]}` : `play:${card}`]);
  });

  // LN503 (2026-12-19): a click takes a card up, and Enter plays the one it is on.
  it.each([["duck", 1, "played"], ["surprise", 1, "played"], ["surprise", 2, "taken up"]] as const)("%s, with things in the room: %i, is %s by Enter", async (k, n, is) => {
    const f = foeFight(Array.from({ length: n }, () => "moth"), [k]), card = uids(f)[0]!, t = await table(f);
    await t.point("data-card-uid", String(card));
    await t.click({ detail: 0 });
    expect([t.model().aim, t.acts]).toEqual(is === "played" ? [null, [expect.stringMatching(new RegExp(`^play:${card}\\b`))]] : [card, []]);
  });

  // B9 (2026-12-23): picked by a click, only the card itself or Escape put it down. R2: it is played on a thing alone.
  it("one that goes to a thing is put down by a click on him, on the empty band or in the room, and is not spent", async () => {
    const f = foeFight(["security", "security"], HAND), card = uids(f)[0]!, t = await table(f);
    for (const [attr, value] of [["data-figure-tip", HERO], ["data-region", "band"], ["data-open-cage", "0"]] as const) {
      await t.take(card);
      expect(t.model().aim).toBe(card);
      await t.clickOn(attr, value);
      expect([value, t.model().aim, t.acts]).toEqual([value, null, []]);
    }
  });

  // R2. Regression (2026-12-23): Put Up Bars rose at a click and nothing showed where it goes.
  it.each([["duck", HERO], ["put_up_bars", "cage"], ["hello", "moth"]] as const)("%s aims at no thing: held, what it is for is ringed, and a click anywhere in the room plays it, once", async (k, on) => {
    const f = foeFight(["moth"], [k]), card = uids(f)[0]!, moth = thingFigure(f.things[0]!);
    for (const [attr, value] of [["data-room-lit", "true"], ["data-open-cage", "0"], ["data-figure-tip", HERO], ["data-figure-tip", moth], ["data-plate-of", moth]] as const) {
      const t = await table(f);
      if (attr !== "data-room-lit") await t.clickOn(attr, value);
      expect([value, t.acts, t.having("data-room-lit").length], "nothing held, a click plays nothing").toEqual([value, [], 0]);
      await t.take(card);
      expect(t.having("data-aim-at").map((x) => x.attrs.get("data-aim-at"))).toEqual([on === "moth" ? moth : on]);
      await t.clickOn(attr, value);
      expect([value, t.acts]).toEqual([value, [`play:${card}`]]);
      await t.away();
    }
  });

  // B9 (2026-12-22, 12-23, 12-24): with a card picked up a click on a thing opened the thing's page in the wiki and played nothing.
  // A finger's tap with nothing held is how it points, so that stays each sign's own.
  it("the whole room, whatever stands in it, takes a mouse's click always, and a finger's tap while a card is held", () => {
    const f = foeFight(["security", "security"], ["hello", "surprise"]), store = storeAt(f.s);
    const takes = (): readonly boolean[] => {
      const { els } = readOf(pageOf(store, "desk", BOX.desk));
      return [["data-figure-tip", HERO], ...f.things.flatMap((uid) => [["data-figure-tip", thingFigure(uid)], ["data-plate-of", thingFigure(uid)]])].map(([a, v]) => around(by(els, a!, v)[0]!).some((e) => TAKES_CLICKS in e.attrs));
    };
    expect(new Set(takes())).toEqual(new Set([true]));
    setInputKind("touch", undefined);
    expect(new Set(takes())).toEqual(new Set([false]));
    for (const card of uids(f)) {
      local(store, { t: "aim", card });
      expect(new Set(takes())).toEqual(new Set([true]));
      local(store, { t: "drop" });
    }
  });

  // R5 (as asked, 2026-12-23). Regression (2026-12-23): pressing a guard's middle put the card back, three times.
  it("on the sign over a thing's head or the plate at its feet it is on that thing, and leaves its plate to be read", async () => {
    // The Canteen's four, and the Radio Room's on its fifth turn, a low one between two tall ones.
    for (const row of [["specimen", "clerk", "lab_rat", "white"], ["gate_guard", "crawler", "scp_1048", "bear", "moth"]]) {
      const f = foeFight(row, ["surprise"], { bars: 6 }), model = storeAt(f.s).getSnapshot().model as Model, enemyOf = (u: number): string => encounterOf(model.obs!)!.enemies.find((e) => Number(e.uid) === u)?.enemy ?? "";
      for (const [box, card] of [[BOX.desk, { w: 172, h: 232 }], [BOX.phone, TAB_GHOST]] as const) {
        const l = fightLayout(DRESS, model, box) as PhoneFightLayout, desk = box === BOX.desk, room = roomOf(l, desk ? l.bandTop : l.hand.y, bodies(l, null, enemyOf, game));
        for (const [i, uid] of f.things.entries()) {
          const at = l.stands.get(thingFigure(uid))!, plate = l.lines.get(uid)!, sign = desk ? { x: at.intent.x - 40, y: at.intent.y - 39, w: 80, h: 38 } : l.phone.intents.get(uid)!;
          for (const r of [sign, plate]) for (const x of [r.x + 1, r.x + r.w / 2, r.x + r.w - 1]) for (const y of [r.y + 1, r.y + r.h / 2]) expect([row[i], x, y, landsAt(room, { x, y })]).toEqual([row[i], x, y, DROP.thing(uid)]);
          for (let y = Math.max(l.stage.y, figureBox(at, enemyOf(uid), game).y - 30); y < plate.y + plate.h; y += 12) {
            const p = { x: plate.x + plate.w / 2, y };
            if (landsAt(room, p) !== DROP.thing(uid)) continue;
            for (const by of [0.1, 0.9]) expect(ghostTop({ ...card, y, grab: { x: card.w / 2, y: card.h * by } }, plateUnder(l, room, p, { cage: false, things: [uid] })) + card.h, `${row[i]} at ${y}, held at ${by}`).toBeLessThan(plate.y);
          }
        }
      }
      const t = await table(f), low = f.things[row.indexOf("lab_rat") < 0 ? 1 : 2]!, { intent } = t.layout().stands.get(thingFigure(low))!;
      await t.take(uids(f)[0]!);
      await t.clickOn("data-intent-of", thingFigure(low), { x: intent.x - 40, y: intent.y - 20 });
      expect(t.acts).toEqual([`play:${uids(f)[0]}:e${low}`]);
    }
    // The line from the Site Security's hook to the door lies over a part of him, and lets the mouse through to him.
    const f = foeFight(["guard", "monitor"], ["surprise"], { bars: 6 }), t = await table(f), guard = f.things[0]!, own = figureBox(t.layout().stands.get(thingFigure(guard))!, thingId("guard"), game);
    const line = t.styleOf("data-his-door", String(guard));
    expect([Number.parseFloat(String(line["left"])) + Number.parseFloat(String(line["width"])) > own.x, line["pointerEvents"]]).toEqual([true, "none"]);
  });

  // B9. Regression (2026-12-24): taken up by a click and played by a click on a foe, the mouse left where it was: the card beside
  // it came into its place in the row, and stood up as if it were pointed at, 400 px under the pointer.
  it("no card is read once one has gone from the hand to a foe by two clicks, wherever the mouse is left", async () => {
    const f = foeFight(["moth"], ["duck", "surprise", "duck", "hello"]), uid = uids(f)[1]!;
    const Stays = ({ box, store }: { readonly box: DesignBox; readonly store: Store<Shape> }) => createElement(Fight, { model: useSnap().model as unknown as Model, box, send: (i) => void store.send(i), dress: DRESS });
    const t = await table(f, "desk", (box, store) => createElement(Stays, { box, store })), l = t.layout(), foe = l.stands.get(thingFigure(f.things[0]!))!;
    const click = async (attr: string, value: string, at: At) => {
      await t.press(attr, value, mouse(at, { buttons: 1, movementX: 0 }));
      await t.tells("pointerup", mouse(at, { movementX: 0 }));
      await t.point(attr, value, mouse(at, { movementX: 0 }));
      await t.click(mouse(at, { movementX: 0 }));
    };
    const on = { x: l.hand.x + l.slots(4)[1]!.x + 30, y: l.hand.y + 40 }, goes = { x: foe.feet.x, y: foe.feet.y - foe.height / 2 }, raised = () => t.having("data-up").length;
    await t.move("data-card-uid", String(uid), mouse(on));
    expect(raised()).toBe(1);
    await click("data-card-uid", String(uid), on);
    expect(drags.get()).toMatchObject({ uid, carried: true });
    for (const y of [l.hand.y - 20, goes.y]) await t.tells("pointermove", mouse({ x: goes.x, y }));
    await click("data-region", "fight", goes);
    expect([t.acts.length, drags.get(), raised()]).toEqual([1, null, 0]);
  });

  // B9 (2026-12-24): a browser says a leave of its own where the page has moved under a mouse at rest.
  it("a card stays up under a mouse at rest while the cards beside it glide away, and goes down as the mouse goes", async () => {
    const f = foeFight(["moth"], [...HAND, "duck", "duck"]), t = await table(f), l = t.layout(), on = { x: l.hand.x + l.hand.w / 2, y: l.hand.y + 60 };
    const up = (): string | undefined => t.having("data-up")[0]?.all().find((k) => k.attrs.has("data-card-uid"))?.attrs.get("data-card-uid");
    const is = Knot.prototype.matches;
    let hovers = true;
    vi.spyOn(Knot.prototype, "matches").mockImplementation(function (this: Knot, q: string) { return q === ":hover" ? hovers : q !== ":focus-visible" && is.call(this, q); });
    await t.point("data-zone", "hand", mouse(on));
    await t.move("data-zone", "hand", mouse(on));
    const card = up();
    expect(card).toBeDefined();
    // A card is drawn: its place glides from under the mouse, which is not on the hand for a moment.
    hovers = false;
    await t.point("data-region", "fight", mouse(on, { movementX: 0 }));
    expect(up()).toBe(card);
    await t.tells("pointermove", { type: "pointermove", ...mouse({ x: on.x + 3, y: on.y - 300 }) });
    await t.frame();
    expect(up()).toBeUndefined();
    hovers = true;
    await t.point("data-zone", "hand", mouse(on));
    await t.move("data-zone", "hand", mouse(on, { movementX: -3 }));
    expect(up()).toBe(card);
    await t.point("nowhere", "", mouse({ x: on.x, y: 940 }, { movementX: 0 }));
    expect(up(), "gone out of the window").toBeUndefined();
  });

  // B20 (as asked, 2026-12-24).
  it("over a thing it can't go to it says why, once it rests there, and nothing over one that takes it or as it goes by", async () => {
    // The Hall Monitor asks 12, and the Thousand Eyes, frightened by 20, ask 3.
    const f = foeFight(["monitor", { key: "eyes", fright: 20 }], ["pay_you_to_get_in"], { before: (es) => void (es.run.gold = 8) }), [dear, takes] = f.things as [number, number], t = await table(f);
    vi.useFakeTimers();
    const rests = async (over: number | null, ms: number) => {
      await t.after(() => drags.set({ uid: uids(f)[0]!, from: "hand", x: 700, y: 300, grab: { x: 0, y: 0 }, w: 120, h: 170, over: over === null ? null : DROP.thing(over), aims: true }));
      await t.after(() => void vi.advanceTimersByTime(ms));
      return refusals.get()?.why ?? null;
    };
    expect([await rests(takes, 400), await rests(dear, 20), await rests(null, 400)]).toEqual([null, null, null]);
    expect(await rests(dear, 400)).toMatch(/12 .* 8/);
    refusals.clear();
  });
});

describe("a card and a finger", () => {
  // B9. Regression (2026-12-24): a card read first could not be pulled up: no arrow, no ring, and let go on a thing it did nothing.
  it.each([{ w: 844, h: 390 }, { w: 667, h: 331 }])("a card read under a finger goes up out of the row with it, to a thing, at $w by $h", async (size) => {
    const f = foeFight(["security", "security"], ["surprise", "duck", "hello"]), box = boxAt("phone", size), card = uids(f)[0]!;
    vi.useFakeTimers();
    setInputKind("touch", undefined);
    const store = storeAt(f.s), acts: string[] = [], { send } = store;
    store.send = (i) => (i.kind === "act" && acts.push(i.key), send(i));
    const t = await stand(store, box), l = fightLayout(DRESS, store.getSnapshot().model as Model, box) as PhoneFightLayout, over = l.phone.columns.find((c) => c.id === `e${f.things[0]}`)!.r;
    layOut();
    const tab = t.having("data-hand-card", String(card)).find((k) => k.attrs.has("data-tab"))!.getBoundingClientRect(), from = { x: tab.x + tab.width / 2, y: tab.y + tab.height / 2 }, to = { x: over.x + over.w / 2, y: over.y + over.h * 0.6 };
    const read = (): string | undefined => t.having("data-card-read")[0]?.all().find((k) => k.attrs.has("data-card-uid"))?.attrs.get("data-card-uid");
    await t.press("data-tab", "", finger(from));
    await t.after(() => void vi.advanceTimersByTime(700));
    expect([read(), drags.get()]).toEqual([String(card), null]);
    for (let i = 1; i <= 40; i++) await t.tells("pointermove", finger({ x: from.x + ((to.x - from.x) * i) / 40, y: from.y + ((to.y - from.y) * i) / 40 }));
    expect([read(), drags.get()?.uid, t.having("data-arrow").length, t.having("data-aim-at").length]).toEqual([undefined, card, 1, f.things.length]);
    await t.tells("pointerup", finger(to));
    expect(acts).toEqual([`play:${card}:e${f.things[0]}`]);
  });

  const over = (_x: number, y: number) => y > 280, from = { x: 100, y: 300 };
  const event = (type: string, at: At, after = 0): Event => Object.defineProperties(new Event(type), Object.getOwnPropertyDescriptors({ ...finger(at), timeStamp: performance.now() + after }));

  // B9. Regression (2026-12-23): slid away after it had strayed as it stood, it played the card unseen behind the sheet its hold had opened.
  it("plays nothing where a finger that strayed as it stood slides off the card, and drops a quick drag heard late", () => {
    vi.useFakeTimers();
    const page = new EventTarget(), dropped = vi.fn(() => "taken" as const);
    vi.stubGlobal("window", page);
    vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] }));
    const begin = (reads: boolean) => {
      dropped.mockClear();
      if (reads) holdReads(page, finger(from), 10, 400, over, { show: () => {}, done: () => {} });
      startDrag({ uid: 9, from: "hand", event: { ...finger(from), target: null } as never, card: { x: 80, y: 180, w: 84, h: 119 }, blocked: () => false, over: () => "stage", onDrop: dropped });
    };
    for (const reads of [false, true]) {
      begin(reads);
      page.dispatchEvent(event("pointermove", { x: 105, y: 295 }));
      vi.advanceTimersByTime(500);
      for (const type of ["pointermove", "pointerup"]) page.dispatchEvent(event(type, { x: 120, y: 150 }));
      expect([reads, dropped.mock.calls.length]).toEqual([reads, reads ? 0 : 1]);
    }
    begin(true);
    vi.advanceTimersByTime(500);
    page.dispatchEvent(event("pointermove", { x: 110, y: 250 }, -400));
    page.dispatchEvent(event("pointerup", { x: 120, y: 150 }));
    expect(dropped).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  // B9. Regression (2026-12-23): a tap that puts the picked card back, heard late, left its page over the fight.
  it("opens the picked card's page for a finger that stood, and leaves none open for a tap heard late", () => {
    const opens = (after: number): readonly string[] => {
      vi.useFakeTimers();
      const page = new EventTarget(), said: string[] = [];
      holdReads(page, finger(from), 10, 400, over, opensPage(() => said.push("open"), () => said.push("shut")));
      vi.advanceTimersByTime(500);
      page.dispatchEvent(event("pointerup", from, after));
      return said;
    };
    expect([opens(0), opens(-400)]).toEqual([["open"], ["open", "shut"]]);
  });

  // B19 (as asked, 2026-12-23): whichever sign was held, the thing's column told them all, 160 words over the whole height of the phone.
  it("reads the one sign under it, a finger's width round a small one, and none beside them", () => {
    const sign = (title: string, x: number, y: number, w: number, h: number) => ({ row: { title, line: "" }, at: { x, y, w, h } });
    const signs = [sign("Fright", 100, 300, 80, 44), sign("Push", 150, 310, 28, 20), sign("Block", 104, 270, 24, 18)];
    expect([[110, 320], [160, 320], [116, 279], [96, 279], [140, 200]].map(([x, y]) => signAt(signs, { x: x!, y: y! })?.title ?? null)).toEqual(["Fright", "Push", "Block", "Block", null]);
  });

  // B8. Regression (2026-12-20): a reward of two card picks opened its second pick with the first pick's sheet up, for both number
  // their cards alike: a second tap took a card he never chose.
  it("a sheet over a page between fights is shut on the reward's next pick", () => {
    const pick = (options: readonly string[]): Model => ({
      obs: { screen: { view: "reward", choice: { choice: "card", options: options.map((card) => ({ card, name: card, type: "skill", rarity: "common", cost: 1, symbols: [], upgraded: false, tier: 0, text: "", upgrade: null })), take: null } } },
      shown: null, legal: options.map((card) => ({ key: `takeCard:${card}`, action: { t: "takeCard", card } })),
    }) as unknown as Model;
    const first = pick(["beast_dont_flinch"]), second = pick(["beast_encore"]), { uid } = rewardParts(first).cards[0]!;
    expect(rewardParts(second).cards.map((c) => c.uid)).toContain(uid);
    expect([sheetNow({ what: uid, on: first.obs }, first.obs), sheetNow({ what: uid, on: first.obs }, second.obs)]).toEqual([uid, null]);
  });
});

describe("the hand's row", () => {
  const layoutAt = (w: number, h: number) => ((box) => layoutFrom({ box, framed: framedOf(DRESS, box), roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] }))(boxAt("desk", { w, h }));

  // As asked, 2026-12-23. Sixteen are more than any hand of this game holds.
  it("lies evenly inside its room, up to seven side by side with their words, more with the same of each in sight, at every size of a desk", () => {
    for (const [w, h] of [...SIZE_GRID, [1728, 934]] as const) {
      const l = layoutAt(w, h);
      for (let n = 1; n <= 16; n++) {
        const slots = l.slots(n), whole = slots.every((s) => s.inSight === s.w), last = slots.at(-1)!, at = `${n} cards at ${w}x${h}`;
        if (n <= (w === 1024 ? 5 : 7)) expect(whole, at).toBe(true);
        expect([slots.length, slots.every((s) => s.narrow === !whole), new Set(slots.slice(0, -1).map((s) => s.inSight)).size <= 1, last.inSight === last.w, slots[0]!.x >= 0, last.x + last.w <= l.hand.w], at).toEqual([n, true, true, true, true, true]);
      }
    }
  });

  // B7. Regression (2026-12-22): past seven cards every card but the last lost its name.
  it("shows of a card another lies over its name and its noise, and of the last one its words", () => {
    const cards = ["surprise", "duck", "put_up_bars", "hello", "found_you", "steel_bars", "take_cover", "jump_scare", "selfie", "bump"] as const satisfies readonly KindKey[];
    const store = storeAt(foeFight(["moth"], cards).s), page = pageOf(store, "desk", BOX.desk), strips = page.split('data-strip=""').slice(1).map((x) => x.split("data-tip-through")[0]!), faces = cards.map((k) => cardFace(kindId(k)) as BeastFace);
    expect([...page.matchAll(/data-strip-name="([^"]*)"/g)].map((x) => plain(x[1]!))).toEqual(faces.slice(0, -1).map((f) => f.title));
    for (const [i, strip] of strips.entries()) expect([faces[i]!.title, strip.includes("data-loud="), strip.includes("data-card-number=")]).toEqual([faces[i]!.title, faces[i]!.loud !== null, false]);
    expect(page).toContain('class="card-text"');
  });

  /** A card's tab on a phone's page, and by what signs it says its numbers. */
  const tabOf = (page: string, uid: unknown): string => page.split('data-peg=""')[0]!.split(/(?=<[^>]* data-tab="")/).find((x) => x.includes(`data-hand-card="${uid}"`))!;
  const signsOn = (tab: string): readonly (string | undefined)[] => [...tab.matchAll(/data-card-number="([^"]*)"/g)].map((x) => x[1]);

  // B7. Regression (a player, 2026-12-28): with eight cards in the hand Last to Leave showed its die and not its bars, with room for both.
  it("shows on a phone both numbers of a card with eight in the hand, as with seven", () => {
    const numbers = (n: number): readonly (string | undefined)[] => {
      const f = foeFight(["moth", "moth"], ["last_to_leave", ...Array.from({ length: n - 1 }, () => "duck" as const)]), page = pageOf(storeAt(f.s), "phone", BOX.phone);
      return signsOn(tabOf(page, f.hand[0]));
    };
    expect(numbers(7)).toHaveLength(2);
    expect(numbers(8)).toEqual(numbers(7));
  });

  // B7. Regression (a player, 2026-12-28): the sign that a card frightens SCP-079 three times over took the place of its Fright, just as he had to
  // choose which card to give it to.
  it("shows on a phone what a card frightens beside the sign that it does so three times over", () => {
    const f = foeFight(["scp_079"], ["surprise", ...Array.from({ length: 13 }, () => "duck" as const)]), full = f.hand.slice(1, 4).reduce((s, uid) => press(s, `play:${uid}`), f.s as BeastState);
    const tab = tabOf(pageOf(storeAt(full), "phone", BOX.phone), f.hand[0]);
    expect([tab.includes("data-too-many"), signsOn(tab)]).toEqual([true, ["scare"]]);
  });

  // Regression (a player, 2026-12-28): of eleven cards on a phone the last was cut in two, and nothing said that the row goes on.
  it("says on a phone at each end how many cards are not whole in sight there", async () => {
    const said = async (n: number, along: number): Promise<readonly unknown[]> => {
      Object.assign(Knot.prototype, { scrollLeft: along });
      const page = await stand(storeAt(foeFight(["moth"], Array.from({ length: n }, () => ["lights_low", 1] as const)).s), BOX.phone);
      return ["left", "right"].map((side) => page.having("data-hand-more", side).map((k) => k.attrs.get("aria-label")));
    };
    expect(await said(7, 0)).toEqual([[], []]);
    expect(await said(11, 0)).toEqual([[], ["1 more card to the right"]]);
    expect(await said(11, 60)).toEqual([["1 more card to the left"], []]);
  });

  // As asked, 2026-12-23. Regression (LN400, 2026-12-17): a new session on the same room and turn kept the places of the last one.
  it("has a card drawn at its end and one taken back where it was, nobody else changes places, and a new session lays it afresh", () => {
    const key = placesKey(1, "beast_rats", 1);
    let at = keepPlaces(null, key, [1, 2, 3, 4, 5]);
    for (const [hand, row] of [[[1, 2, 4, 5], [1, 2, 4, 5]], [[9, 1, 2, 4, 5], [1, 2, 4, 5, 9]], [[1, 2, 4, 5, 9, 3], [1, 2, 3, 4, 5, 9]]]) {
      at = keepPlaces(at, key, hand!);
      expect(inRow(at, hand!, null)).toEqual(row);
    }
    expect([...keepPlaces(at, placesKey(2, "beast_rats", 1), [5, 1, 9]).at.values()].sort()).toEqual([0, 1, 2]);
  });

  // B12. Regression (2026-12-26): The Eye Pods draw two as a fight opens, before the turn's own hand; the row still lay as it had for an empty hand, and the page stopped.
  it.each(FORMS)("has a place at once for every card that comes before the turn's own hand, on a %s", async (form) => {
    const plan = onPlan("crates"), clock = new ManualClock(), short: string[] = [];
    (plan.run.relics as unknown as string[]).push(trophyId("clipboard"));
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    store.loadFixture(plan);
    store.settleNow();
    const page = await stand(store, BOX[form]), seen = new Set<number>();
    await page.after(() => store.send({ kind: "act", key: store.obs()!.legal.find((l) => l.key.startsWith("travel:"))!.key as never }));
    for (let ms = 0; ms < 9000 && store.replayer.busy(); ms += 20) {
      const m = store.getSnapshot().model as Model, hand = presentedHand(m)?.hand ?? [], there = hand.filter((h) => page.having("data-card-uid", String(h.uid)).length > 0);
      seen.add(hand.length);
      if (there.length < hand.length) short.push(`${ms} ms: ${there.length} of ${hand.length}`);
      await page.after(() => clock.advance(20));
    }
    expect([short, seen.has(0), seen.has(2), Math.max(...seen) > 5]).toEqual([[], true, true, true]);
  });
});

describe("what a hand is read at", () => {
  // B7, B12. Regression (a player, 2026-12-28): in a window 1500 wide Encore+ had its picture and its Loud in a hand of seven, and lost both as another was played.
  it("lets a card keep its picture and its Loud as the others are played", async () => {
    const f = foeFight(["moth"], [["encore", 1], "duck", "duck", "duck", "duck", "duck", "duck"]), store = storeAt(f.s), page = await stand(store, boxAt("desk", { w: 1500, h: 811 }));
    const encore = (): readonly unknown[] => (({ face, w, h, reads }) => [w, (reads as Sizes).words, pictureHigh(saidBy(face), w, h, (reads as Sizes).words, (reads as Sizes).name)! > 0])((drawn as Drawn[]).findLast((c) => c.zone === "hand" && c.face.title.startsWith("Encore"))!);
    const seven = encore();
    expect(seven[2]).toBe(true);
    for (const uid of f.hand.slice(1, 4)) {
      await page.after(() => store.send({ kind: "act", key: `play:${uid}` as ActionKey }));
      await page.after(() => store.settleNow());
      expect(encore()).toEqual(seven);
    }
  });

  // Regression (a player, 2026-12-28): while New Plan asked which cards go, the cards played this turn were counted as discarded, and lay nowhere.
  it("shows the cards played this turn apart from the discard pile, also while a card asks", async () => {
    const f = foeFight(["moth"], ["duck", "read_rules", "surprise", "duck", "duck"]), store = storeAt(f.s), page = await stand(store, boxAt("desk", { w: 1500, h: 811 }));
    const counts = (): readonly unknown[] => [page.having("data-value-of").find((x) => x.getAttribute("data-value-of") === VALUE.discard)?.textContent, page.having("data-control").filter((x) => x.getAttribute("data-control") === CONTROL.played).length];
    const seen = [counts()];
    for (const uid of f.hand.slice(0, 2)) {
      await page.after(() => store.send({ kind: "act", key: `play:${uid}` as ActionKey }));
      await page.after(() => store.settleNow());
      seen.push(counts());
    }
    const s = store.getSnapshot().model!.obs!.screen;
    expect([s.view === "encounter" && s.pending !== null, seen]).toEqual([true, [["0", 0], ["0", 1], ["0", 1]]]);
  });

  // Regression (three players, 2026-12-28): the wordiest cards had no picture in a hand of up to six, in a window up to 1440 wide one face in twelve.
  it("draws every card of the game with its picture, in a hand of any size and in any window", () => {
    const every = Object.keys(KINDS) as KindKey[], tiers = Array.from({ length: topTier(game) + 1 }, (_, tier) => tier);
    const said = tiers.flatMap((tier) => Array.from({ length: Math.ceil(every.length / 5) }, (_, i) => every.slice(5 * i, 5 * i + 5)).flatMap((of) => {
      const o = engine.observe(foeFight(["moth"], of.map((k): [KindKey, number] => [k, tier])).s as BeastState);
      return encounterOf(o)!.hand.map((h) => saidBy(faceOf(h, h.uid, o)));
    }));
    expect(said.length).toBe(every.length * tiers.length);
    for (const [w, h] of [[1280, 720], [1366, 768], [1440, 779], [1440, 900], [1500, 811], [1512, 860], [1728, 934], [1920, 1080]] as const) for (const n of [1, 2, 5, 6, 7, 8, 9, 10]) {
      drawn.length = 0;
      pageOf(storeAt(foeFight(["moth"], Array.from({ length: n }, () => "duck" as const)).s), "desk", boxAt("desk", { w, h }));
      const at = (drawn as Drawn[]).find((c) => c.zone === "hand" && c.reads !== undefined)!, r = at.reads as Sizes;
      const lost = said.filter((c) => { const { words, name } = readTogether([c], at.w, at.h, 1, Math.max(2, n)); return words > r.words || (pictureHigh(c, at.w, at.h, words, name) ?? 0) === 0; });
      expect([w, n, lost.map((c) => c.name)]).toEqual([w, n, []]);
    }
  });
});

describe("the numbers on a card", () => {
  // B7 (as asked, 2026-12-24).
  const CARDS = ["surprise", "selfie", "hello", "put_up_bars", "unboxing"] as const satisfies readonly KindKey[];
  const texts = (o: BeastObs): readonly string[] => encounterOf(o)!.hand.map((c) => c.text);
  const number = (o: BeastObs, i: number): number => Number(/\d+/.exec(texts(o)[i]!)![0]);
  /** Things that ask nothing, with three Chills on the last of them. */
  const chilled = (row: readonly ThingPut[], hand: readonly Entry[], bars = 0) => ((f) => ({ ...f, s: edit(f.s, (_, c) => void (famOf(c, "dread").creep[String(f.things.at(-1))] = { "-1": 3 }), f.game) }))(foeFight(row, hand, { bars }));

  it("while a thing is pointed at are what lands on that thing, and go back when it is left", () => {
    const f = chilled(["monitor", "monitor"], CARDS), o = engine.observe(f.s as BeastState), [bare, on] = f.things as [number, number], at = pointedAt(o, on), fright = (x: BeastObs): number => ((t) => t.fright + t.panic)(cageOf(x)!.things.find((t) => t.uid === on)!);
    expect(number(at, 0)).toBeGreaterThan(number(o, 0));
    for (const i of [0, 1]) {
      const key = o.legal.map((l) => l.key as string).find((x) => x.startsWith(`play:${f.hand[i]}`) && (x.endsWith(`:e${on}`) || !x.includes(":e")))!;
      expect([CARDS[i], number(at, i)]).toEqual([CARDS[i], fright(engine.observe(press(f.s, key))) - fright(o)]);
    }
    expect(texts(at)[3]).toBe(texts(o)[3]);
    // And says whose it is, with the number still in the colour of another than it prints.
    expect([texts(o)[0], texts(at)[0]]).toEqual([expect.stringContaining("Frighten a thing "), expect.stringContaining("Frighten this thing ")]);
    const first = encounterOf(at)!.hand[0]!;
    expect(faceOf(first, first.uid, at).was?.text.replace(/\d+/g, "#")).toBe(texts(at)[0]!.replace(/\d+/g, "#"));
    // On the one with nothing on it, with none pointed at and with the pointer on himself the hand reads as it did.
    for (const to of [bare, null, HIM]) expect(texts(pointedAt(o, to))).toEqual(texts(o));
  });

  // B7. Regression (two players by mouse, 2026-12-25): over the cage a card for the whole room said "Frighten every loose thing 2" where it landed 4.
  it("of a card for every loose thing are the same wherever he points", () => {
    const f = chilled([caged("monitor"), "monitor", "monitor"], ["hello", "conga_line", "surprise"], 40), o = engine.observe(f.s as BeastState);
    for (const on of [...f.things, HIM]) expect(texts(pointedAt(o, on)).slice(0, 2), String(on)).toEqual(texts(o).slice(0, 2));
    expect(texts(pointedAt(o, f.things[0]!))[2]).toBe(texts(o)[2]);
  });

  // B7. Regression (2026-12-22): under Second Camera the horn said 1 beside words of Loud 2, and a quiet aimed card that lands 1 had no horn.
  it.each<readonly [string, readonly TrophyKey[], KindKey | null, Entry]>([
    ["nothing", [], null, ["surprise", 1]], ["Second Camera, on a quiet card", ["second_camera"], null, "selfie"], ["The Bullhorn", ["bullhorn"], null, "encore"],
    ["Indoor Voice", ["indoor"], null, ["surprise", 1]], ["Turn It Up", [], "eleven", ["surprise", 1]], ["Superfan", [], "superfan", "hype_man"], ["Quiet on Set!", [], "quiet_set", "encore"],
  ])("the horn, the words and the noise that lands are one: %s", (_, trophies, first, card) => {
    const f = foeFight(["monitor", "monitor"], [card, ...(first === null ? [] : [first])], { trophies }), s = first === null ? (f.s as BeastState) : press(f.s, `play:${f.hand[1]}`), o = engine.observe(s), seen = encounterOf(o)!.hand.find((c) => c.uid === f.hand[0])!;
    const said = /Loud (\d+)(?: \((\d+|quiet) now\))?|quiet \(Loud (\d+) now\)/.exec(seen.text), words = said === null || said[2] === "quiet" ? 0 : Number(said[2] ?? said[1] ?? said[3]);
    // Played on the first thing, so the second hears its noise and nothing else.
    const heard = (x: BeastState): number => cageOf(engine.observe(x))!.things[1]!.fright, key = o.legal.map((l) => l.key as string).find((x) => x.startsWith(`play:${f.hand[0]}`))!;
    expect([loudNow(o, seen as never) ?? 0, words]).toEqual([words, heard(press(s, key)) - heard(s)]);
  });

  // B7. Regression (2026-12-24): in the wiki every loud card made better wore the ring of a new number, "3" beside "3".
  it("its Loud mark is new on a better card only where the number is another", () => {
    const hand = slotOf(BOX.desk.size), store = storeAt(null);
    const ups = Object.keys(game.content.cards).flatMap((id) => {
      const card = cardFace(id) as BeastFace, better = upgradesOf(id, false) as BeastFace[];
      return against(card, better).map((up, i) => ({ up: up as BeastFace, before: (better[i - 1] ?? card).loud }));
    }).filter(({ up }) => up.loud !== null);
    expect(new Set(ups.map(({ up, before }) => up.loud === before))).toEqual(new Set([true, false]));
    for (const { up, before } of ups) expect(inPage(store, BOX.desk, createElement(Card, { face: up, ...hand })).includes('data-new=""'), up.title).toBe(up.loud !== before);
  });

  // LN731: Loud and Quiet each do one job, which is Fright.
  it("Loud and Quiet say the one job they do, and no other", () => {
    for (const word of ["Loud", "Quiet"]) expect(client.words.keywords![word]).toMatch(/^(?!.*\b(?:Hype|Block|bars?|draws?|health|push\w*)\b).*\bfright/i);
  });

  // As asked, 2026-12-25 (settings, TEXT): the words of a hand are as much larger as he asks for, as far as its wordiest card still
  // says all it says and keeps at least half of its picture, and all cards of a hand have them at one size.
  it("at the largest step of TEXT the wordiest card of every hand stands whole", () => {
    const cards = (Object.keys(game.content.cards) as CardId[]).filter((id) => cardFace(id) !== null), n = 5;
    const handAt = (of: readonly CardId[], text: TextSize) => {
      const store = storeAt(encounterState(game, { caseId: pieceCaseId({ key: "drain" }), difficulty: "regular", soured: false, deck: of.map((card) => ({ card, upgraded: true, tier: 1 })), relics: [], flags: [], hp: 70 }, 1), plainly);
      store.setSettings({ text });
      drawn.length = 0;
      pageOf(store, "desk", BOX.desk);
      return (drawn as Drawn[]).filter((c) => c.zone === "hand").map((c) => ((r) => ({ name: c.face.title, words: r.words, picture: pictureHigh(saidBy(c.face), c.w, c.h, r.words, r.row ?? r.name) }))(c.reads as Sizes));
    };
    let grew = 0, hands = 0;
    for (let i = 0; i < cards.length; i += n) {
      const of = Array.from({ length: n }, (_, j) => cards[(i + j) % cards.length]!), normal = handAt(of, "normal"), hand = handAt(of, "largest");
      expect([of.join(), normal.length, hand.filter((c, j) => c.words !== hand[0]!.words || c.picture === null || 2 * c.picture < normal[j]!.picture!)]).toEqual([of.join(), n, []]);
      hands++;
      if (hand[0]!.words > normal[0]!.words) grew++;
    }
    expect(2 * grew, "hands that have their words larger").toBeGreaterThan(hands);
  });
});

// R52 (BRIEF 5.182, 2026-12-25: "It would be good if you could reorder the cards in your hand / there were a place to the side
// of your hand you could drag the fable card to.").
describe("the hand as he lays it", () => {
  // It ends a turn by the button: when that was is the page's to keep.
  afterEach(() => endKeyTaken(() => Number.NEGATIVE_INFINITY));

  it.each(FORMS)("keeps the card he drags onto Mr. Deeds' tray as the turn ends, though another came first, on a %s", async (form) => {
    const f = foeFight(["moth"], HAND, { trophies: ["sticky_note"] }), [first, , , fourth] = uids(f) as [number, number, number, number], t = await table(f, form);
    layOut();
    const middle = (attr: string, is: string): At => ((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))(t.having(attr, is)[0]!.getBoundingClientRect());
    const place = (uid: number): At => middle(form === "desk" ? "data-card-uid" : "data-hand-card", String(uid)), [from, tray] = [place(fourth), place(first)];
    await t.press("data-card-uid", String(fourth), mouse(from, { buttons: 1 }));
    for (const x of [(from.x + tray.x) / 2, tray.x]) await t.tells("pointermove", mouse({ x, y: from.y }, { buttons: 1 }));
    await t.tells("pointerup", mouse({ x: tray.x, y: from.y }));
    await t.clickOn("data-control", "end-turn");
    await t.after(() => t.store.settleNow());
    const next = encounterOf(t.model().obs)!.hand.map((c) => Number(c.uid));
    expect([next.includes(fourth), next.includes(first)]).toEqual([true, false]);
  });
});

describe("two quick presses on END TURN", () => {
  // When a turn was last ended is the page's to keep, and the first of these has a clock of its own, seconds ahead of the page's.
  afterEach(() => endKeyTaken(() => Number.NEGATIVE_INFINITY));

  // B8. Regression (2026-12-19): the engine's step of the first tap holds the page, the second waits behind it, and when it lands the new
  // turn's END TURN stands under it and takes it.
  it("end one turn where the second was made while the first was being taken", () => {
    const store = storeAt(foeFight(["moth", "moth"], HAND).s), clock = { t: 0 }, gate = endGate(() => clock.t), turn = (): number => (store.obs()!.screen as unknown as { readonly turn: number }).turn, first = turn();
    const tap = (timeStamp: number): number => {
      let dropped = false;
      gate.onClickCapture({ timeStamp, preventDefault: () => void (dropped = true), stopPropagation: () => undefined });
      if (!dropped) {
        clock.t = Math.max(clock.t, timeStamp);
        store.send({ kind: "act", key: store.obs()!.legal.find((l) => (l.key as string).startsWith("endTurn:press"))!.key as never });
        store.settleNow();
        clock.t += 3000;
        gate.onClick({ target: { closest: (sel: string) => (sel === "[data-action-key]" ? {} : null) } as unknown as EventTarget });
      }
      return turn() - first;
    };
    expect([tap(1000), tap(1100), tap(4100)]).toEqual([1, 1, 2]);
  });

  // B8. Regression (2026-12-19): a tap that landed during the foe's replay skipped it, and its click ended the turn that had just begun.
  it("do nothing where the press began during the foe's replay, though its click comes on his turn", () => {
    let live = false;
    const gate = endGate(() => 0, () => live), dropped = (timeStamp: number): boolean => {
      let is = false;
      gate.onClickCapture({ timeStamp, preventDefault: () => void (is = true), stopPropagation: () => undefined });
      return is;
    };
    gate.onPointerDownCapture({ timeStamp: 1e12 });
    live = true;
    expect(dropped(1e12 + 80)).toBe(true);
    gate.onPointerDownCapture({ timeStamp: 1e12 + 500 });
    // The keys and a screen reader press with nothing before their click.
    expect([dropped(1e12 + 580), dropped(1e12 + 900)]).toEqual([false, false]);
  });

  // B8. The same of its key (2026-12-19).
  it("end one turn by the key E too, and the next E made on the new turn ends that", () => {
    const store = storeAt(foeFight(["moth", "moth"], HAND).s), turn = (): number => (store.obs()!.screen as unknown as { readonly turn: number }).turn, first = turn();
    const press = (timeStamp: number): number => {
      fightKeys({ key: "e", timeStamp } as KeyboardEvent, store.getSnapshot().model as Model, (i) => void store.send(i));
      store.settleNow();
      return turn() - first;
    };
    const at = performance.now();
    expect([press(at), press(at), press(performance.now())]).toEqual([1, 1, 2]);
  });
});
