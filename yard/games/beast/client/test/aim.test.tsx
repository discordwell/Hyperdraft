// A card that takes a thing, played by the gesture a person tries (the owner's rule, ledger LN503, 2026-12-19: "A card
// that takes a foe is played by the gesture a person tries, and the screen shows where it can go while it is held").
// Regression (ADDENDUM 11, 2026-12-19): the fight page chose how a hand card is clicked by counting its plays, not by
// whether it needs a target. In Only Skating that left a card with one foe standing dead to a mouse; here a drop on the
// stage away from the one thing was refused, a click on the thing's plate did nothing, and nothing showed where a card
// held could go. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/aim.test.tsx
//
// The tests have no browser: the page is drawn to markup as the shell draws it (fight.test.tsx), and a click is
// dispatched over that markup to the handlers React was given (`press`): the capture handlers from the page's root down
// to the element clicked, then the bubbling ones back up, as a browser does, with `detail` 1 for a mouse and 0 for a key
// (Enter or Space on a focused control). A disabled button takes no click.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, enemyDef } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { TAKES_CLICKS } from "../../../../packages/shell/src/ui/Tip.tsx";
import { ghostTop } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { dropUnder, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PREFIX, thingId } from "../../content/keys.ts";
import type { ThingKey } from "../../content/keys.ts";
import type { FoeFight, ThingPut } from "../../test/helpers/foe-fight.ts";
import { foeFight, keyBy } from "../../test/helpers/foe-fight.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { bodies, landsAt, plateUnder, roomOf } from "../aim.ts";
import { dropKey, figureBox, staysOutOn } from "../fight.tsx";
import { handCard } from "../gestures.tsx";
import client from "../index.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { DROP, HERO, VALUE, thingFigure } from "../shape.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { TAB_GHOST } from "../phone/play.tsx";
import { encounterOf, expectedFigure, fightLayout, intentOf } from "../table.tsx";

// ---- the handlers React is given ---------------------------------------------------------------------------------------------

/** Every element drawn with a handler carries `data-hit`, the key its props are kept under while the page is drawn. */
const hits = vi.hoisted(() => {
  const props = new Map<string, Readonly<Record<string, unknown>>>();
  let next = 0;
  const handled = (p: unknown): p is Record<string, unknown> => typeof p === "object" && p !== null && Object.entries(p).some(([k, v]) => /^on[A-Z]/.test(k) && typeof v === "function");
  const wrap =
    <F extends (...a: never[]) => unknown>(f: F): F =>
    ((type: unknown, p: unknown, ...rest: unknown[]) => {
      if (typeof type !== "string" || !handled(p)) return (f as unknown as (...a: unknown[]) => unknown)(type, p, ...rest);
      const id = String(next++);
      props.set(id, p);
      return (f as unknown as (...a: unknown[]) => unknown)(type, { ...p, "data-hit": id }, ...rest);
    }) as unknown as F;
  return { props, wrap };
});

vi.mock("react/jsx-runtime", async (orig) => {
  const m = await orig<typeof import("react/jsx-runtime")>();
  return { ...m, jsx: hits.wrap(m.jsx), jsxs: hits.wrap(m.jsxs) };
});
vi.mock("react/jsx-dev-runtime", async (orig) => {
  const m = await orig<typeof import("react/jsx-dev-runtime")>();
  return { ...m, jsxDEV: hits.wrap(m.jsxDEV) };
});

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/** The opening tags from the page's root to the first element that carries every `[attr="value"]` of `selector`. */
function pathTo(markup: string, selector: string): string[] | null {
  const want = [...selector.matchAll(/\[([\w-]+)="([^"]*)"\]/g)].map((x) => `${x[1]}="${x[2]}"`);
  if (want.length === 0) throw new Error(`no attributes in ${selector}`);
  const open: string[] = [];
  for (const t of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    if (t[1] === "/") {
      open.pop();
      continue;
    }
    const tag = t[0];
    if (want.every((a) => tag.includes(` ${a}`))) return [...open, tag];
    if (!tag.endsWith("/>") && !VOID.has(t[2]!.toLowerCase())) open.push(tag);
  }
  return null;
}

/** A click: a mouse's (`detail` 1) or a key's on a focused control (`detail` 0). */
type Click = { readonly detail: 0 | 1 };
const MOUSE: Click = { detail: 1 };

/**
 * Clicks the element `selector` names on the page as drawn: the capture handlers from the root down, then the bubbling
 * ones back up, until one stops it. `at`: where on the page, in design px. Throws when nothing on the page matches; a disabled button takes no click.
 */
function press(markup: string, selector: string, how: Click, at: { readonly x: number; readonly y: number } = { x: Number.NaN, y: Number.NaN }): void {
  const path = pathTo(markup, selector);
  if (path === null) throw new Error(`nothing on the page is ${selector}`);
  if (path.some((t) => t.startsWith("<button") && / disabled=""/.test(t))) return;
  const handlers = path.flatMap((t) => {
    const id = / data-hit="(\d+)"/.exec(t)?.[1];
    const p = id === undefined ? undefined : hits.props.get(id);
    return p === undefined ? [] : [p];
  });
  let stopped = false;
  const event = {
    detail: how.detail,
    clientX: at.x,
    clientY: at.y,
    button: 0,
    pointerType: how.detail === 0 ? "" : "mouse",
    defaultPrevented: false,
    preventDefault() {
      event.defaultPrevented = true;
    },
    stopPropagation() {
      stopped = true;
    },
    nativeEvent: { detail: how.detail },
    target: { closest: (tag: string) => (path.some((t) => t.startsWith(`<${tag}`)) ? {} : null) },
    currentTarget: null,
  };
  for (const p of handlers) {
    (p["onClickCapture"] as ((e: unknown) => void) | undefined)?.(event);
    if (stopped) return;
  }
  for (const p of [...handlers].reverse()) {
    (p["onClick"] as ((e: unknown) => void) | undefined)?.(event);
    if (stopped) return;
  }
}

// ---- a fight ---------------------------------------------------------------------------------------------------------------------

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in a fight: ${s.screen.screen}`);
  return s.screen.enc;
};

/** A fight of the pack's room `key`, its first hand made of `hand`. */
function fightOf(key: string, hand: readonly KindKey[]): BeastState {
  const s = cloneState(encounterState(asItWas(game), { caseId: caseId(`${PREFIX}${key}`), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
  const p = encOf(s).piles;
  const unseen = [...p.unseen, ...p.hand.map((h) => h.uid)];
  p.hand = [];
  for (const k of hand) {
    const uid = unseen.find((u) => s.run.deck[u]!.card === kindId(k))!;
    unseen.splice(unseen.indexOf(uid), 1);
    p.hand.push({ uid, paired: false });
  }
  p.unseen = unseen;
  return s;
}

const thingsOf = (s: BeastState, k: ThingKey): number[] => encOf(s).enemies.filter((e) => e.enemy === thingId(k)).map((e) => e.uid as unknown as number);
const cardIn = (s: BeastState, k: KindKey): number => encOf(s).piles.hand.map((h) => h.uid as unknown as number).find((u) => s.run.deck[u as never]!.card === kindId(k))!;

/** The Tenant's room: one D-Class, the only thing standing. */
const oneThing = (): BeastState => fightOf("tenant", ["surprise", "duck", "put_up_bars", "surprise", "hello"]);
/** The guards' room: two Site Security. */
const twoThings = (): BeastState => fightOf("guards", ["surprise", "duck", "put_up_bars", "surprise", "hello"]);

function boxAt(w: number, h: number, form: "desk" | "phone" = "desk"): DesignBox {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}

/** The fight on a store, every input it is sent written down, and the page as it draws now. */
function table(s: BeastState, box: DesignBox = boxAt(1440, 900)) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  const sent: unknown[] = [];
  const send = store.send;
  store.send = (i) => {
    sent.push(i);
    return send(i);
  };
  const draw = (): string => {
    hits.props.clear();
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box })));
  };
  const model = () => store.getSnapshot().model as Model;
  const acts = () => sent.flatMap((i) => ((i as { kind: string }).kind === "act" ? [(i as { key: ActionKey }).key] : []));
  return { store, draw, model, acts, box };
}

const playOn = (card: number, thing: number): ActionKey => `play:${card}:e${thing}` as ActionKey;

/** The element's box from its inline style (left, top, width, height in px). */
function boxOf(markup: string, selector: string): Rect {
  const tag = pathTo(markup, selector)?.at(-1);
  if (tag === undefined) throw new Error(`nothing on the page is ${selector}`);
  const n = (k: string) => Number(new RegExp(`(?:^|;|")${k}:([\\d.-]+)(?:px)?(?=[;"]|$)`).exec(tag)?.[1] ?? Number.NaN);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
}

const covers = (outer: Rect, inner: Rect, slack = 0.5): boolean => inner.x >= outer.x - slack && inner.y >= outer.y - slack && inner.x + inner.w <= outer.x + outer.w + slack && inner.y + inner.h <= outer.y + outer.h + slack;

// ---- the card that takes a thing ---------------------------------------------------------------------------------------------------

describe("a card that takes a thing, with one thing standing (LN503)", () => {
  // Regression (a first-time player, 2026-12-22): a full copy of the card dragged stayed in the hand.
  it.each(["desk", "phone"] as const)("leaves its place in the hand empty while it is dragged, on a %s", (form) => {
    const s = oneThing();
    const [card, other] = [cardIn(s, "duck"), cardIn(s, "surprise")];
    const t = table(s, form === "desk" ? boxAt(1728, 934) : boxAt(712, 300, "phone"));
    const place = (uid: number) => (form === "desk" ? handCard(uid) : `[data-hand-card="${uid}"][data-tab=""]`);
    const empty = (uid: number) => pathTo(t.draw(), place(uid))!.some((tag) => /[";]opacity:0[";]/.test(tag));
    expect([empty(card), empty(other)]).toEqual([false, false]);
    drags.set({ uid: card, from: "hand", x: 700, y: 100, grab: { x: 0, y: 0 }, w: 120, h: 170, over: null });
    try {
      expect([empty(card), empty(other)]).toEqual([true, false]);
      expect(t.draw()).toContain(`data-drag-ghost="${card}"`);
    } finally {
      drags.set(null);
    }
    expect(empty(card)).toBe(false);
  });

  // As asked, 2026-12-24.
  it.each(["desk", "phone"] as const)("that goes to a thing stays up in the hand while it is aimed, with none of it in the air, on a %s", (form) => {
    const s = oneThing();
    const card = cardIn(s, "surprise");
    const t = table(s, form === "desk" ? boxAt(1728, 934) : boxAt(844, 390, "phone"));
    drags.set({ uid: card, from: "hand", x: 700, y: 100, grab: { x: 0, y: 0 }, w: 120, h: 170, over: null, aims: true });
    try {
      const drawn = t.draw(), place = pathTo(drawn, form === "desk" ? handCard(card) : `[data-hand-card="${card}"][data-tab=""]`)!;
      expect(place.some((tag) => /[";]opacity:0[";]/.test(tag))).toBe(false);
      expect(drawn).not.toContain("data-drag-ghost");
      if (form === "phone") return;
      expect(place.some((tag) => tag.includes('data-up=""'))).toBe(true);
      expect(drawn).toContain(`data-arrow="${card}"`);
    } finally {
      drags.set(null);
    }
  });

  // On a phone the hand that aims it lies on the plate that says what it does (Act 1 by finger, 2026-12-23).
  it("says over the arrow's point what it does to the thing that is on, on a phone", () => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, "surprise");
    const t = table(s, boxAt(844, 390, "phone"));
    const says = (over: string | null): string | undefined => {
      drags.set({ uid: card, from: "hand", x: 500, y: 200, grab: { x: 0, y: 0 }, w: 84, h: 119, over, aims: true });
      try {
        return /data-arrow-says=""[^>]*>(.*?)<\/span><\/span>/.exec(t.draw().replace(/<!-- -->/g, ""))?.[1]?.replace(/<[^>]*>/g, "");
      } finally {
        drags.set(null);
      }
    };
    const { fright, nerve } = t.model().obs!.turn!.cage.things.find((x) => x.uid === moth)!;
    const then = t.model().obs!.turn!.previews[playOn(card, moth!) as string]!.things[String(moth)]!.fright;
    expect(then).toBeGreaterThan(fright);
    expect(says(DROP.thing(moth!))).toBe(`→${then}/${nerve}`);
    expect(says(DROP.stage), "the floor, which sends it to the one thing").toBe(`→${then}/${nerve}`);
    expect(says(null)).toBeUndefined();
  });
});

// As asked, 2026-12-24: what is picked up shows every place that takes it.
describe("a card picked up, before it is over anything", () => {
  /** The card dragged over `over`, on the page as it is drawn then. */
  const dragged = (t: ReturnType<typeof table>, card: number, over: string | null, aims = true): string => {
    drags.set({ uid: card, from: "hand", x: 700, y: 300, grab: { x: 0, y: 0 }, w: 120, h: 170, over, ...(aims ? { aims: true } : {}) });
    try {
      return t.draw();
    } finally {
      drags.set(null);
    }
  };
  const ringOf = (page: string, on: string): string | undefined => pathTo(page, `[data-aim-at="${on}"]`)?.at(-1);

  it.each(["desk", "phone"] as const)("rings each thing it can go to, and whole the one it would get into the cage, whose gate is lit, on a %s", (form) => {
    const s = fightOf("moths", ["surprise", "duck", "put_up_bars", "surprise", "hello"]);
    encOf(s).enemies[0]!.hp = 6;
    const [one, two, three] = thingsOf(s, "moth");
    const card = cardIn(s, "surprise");
    const t = table(s, form === "desk" ? boxAt(1728, 934) : boxAt(844, 390, "phone"));
    expect(t.draw()).not.toMatch(/data-aim-at|data-gate="lit"/);
    const page = dragged(t, card, null);
    expect([one, two, three].map((uid) => /border:var\(--stroke(?:-heavy)?\) (\w+)/.exec(ringOf(page, thingFigure(uid!)) ?? "")?.[1])).toEqual(["solid", "dashed", "dashed"]);
    expect(page.match(/data-gate="lit"/g)).toHaveLength(1);
    // Over the other, it says what it does to that one.
    const on = dragged(t, card, DROP.thing(two!));
    expect(on).not.toContain('data-gate="lit"');
    expect(ringOf(on, thingFigure(two!))).toContain('data-aim-over="true"');
    expect(ringOf(on, thingFigure(one!))).toContain("data-aim-runs");
  });

  /** How the ring on each thing of the row is drawn, by its place: "solid", "dashed", or nothing. */
  const ringsOn = (page: string, f: FoeFight): (string | undefined)[] => f.things.map((uid) => /border:var\(--stroke(?:-heavy)?\) (\w+)/.exec(ringOf(page, thingFigure(uid)) ?? "")?.[1]);
  const FORMS = [["desk", 1728, 934], ["phone", 844, 390]] as const;
  const left = (key: string, n: number): ThingPut => ({ key, fright: enemyDef(game.content, thingId(key as ThingKey)).hp - n });
  const caged = (key: string): ThingPut => ({ key, in: true });
  const pushOf = (key: string): number => (enemyDef(game.content, thingId(key as ThingKey)).mech!["cage"] as { push: number }).push;

  it.each(FORMS)("Switcheroo rings who could run in and who gets out for it, with an arrow between the two over one, on a %s", (form, w, h) => {
    const f = foeFight(["hands", "monitor", caged("rats"), caged("eyes"), "grey"], ["switcheroo", "duck"]);
    const t = table(f.s, boxAt(w, h, form));
    const card = f.hand[0] as unknown as number;
    // The Hands hold the Monitor back, and the Eyes ran in last.
    const page = dragged(t, card, null);
    expect(ringsOn(page, f)).toEqual(["solid", undefined, undefined, "dashed", "solid"]);
    expect(page).not.toContain("data-swaps");
    const on = dragged(t, card, DROP.thing(f.things[4]!));
    expect(ringsOn(on, f)).toEqual(["solid", undefined, undefined, "solid", "solid"]);
    expect(on).toContain("data-swaps");
    // Regression (seen in a browser, 2026-12-24): on a desk the ring on the one in the cage took in its plate at the row's far end, and with it everybody between.
    const [inside, first] = [f.things[3]!, f.things[0]!].map((uid) => Object.fromEntries([...ringOf(on, thingFigure(uid))!.matchAll(/(left|width):(-?[\d.]+)px/g)].map((x) => [x[1], Number(x[2])]))) as [Record<string, number>, Record<string, number>];
    expect(inside["left"]! + inside["width"]!).toBeLessThan(first["left"]!);
    expect(engine.observe(f.s as BeastState).turn!.previews[playOn(card, f.things[4]!)]!.swaps).toEqual({ in: f.things[4], out: f.things[3] });
  });

  // Regression (2026-12-24): where the burst leaves it right where it stood, nothing said that the noise sends it in.
  it.each(FORMS)("Stampede marks whom its noise sends in, wherever the burst then leaves them, on a %s", (form, w, h) => {
    for (const short of [1, 2]) {
      const f = foeFight([caged("eyes"), left("monitor", short), "grey"], ["stampede", "duck"]), t = table(f.s, boxAt(w, h, form)), card = f.hand[0] as unknown as number;
      const pv = engine.observe(f.s as BeastState).turn!.previews[`play:${card}`]!, uid = f.things[1]!;
      expect([pv.runsIn, pv.things[String(uid)]!.burst]).toEqual([[uid], true]);
      const page = dragged(t, card, null, false);
      expect([...page.matchAll(/data-runs-in="([^"]+)"/g)].map((m) => m[1]), `${short} short`).toEqual([thingFigure(uid)]);
      expect(page).toMatch(/It runs into your cage, and the burst leaves it at \d+ as your turn ends, \d+ short of breaking\./);
    }
  });

  it.each(FORMS)("Force It Shut rings who its door shuts in and says over the rest that they get out, on a %s", (form, w, h) => {
    const hard = keyBy((_, push) => push > 8);
    const f = foeFight([caged(keyBy((_, push) => push > 0 && push <= 6)), caged(hard), caged(keyBy((_, push) => push > 8, hard)), "moth"], ["final_round", "duck"], { bars: 6 });
    const card = f.hand[0] as unknown as number;
    const { shutsIn } = engine.observe(f.s as BeastState).turn!.previews[`play:${card}`]!;
    expect(shutsIn.length).toBeGreaterThan(0);
    expect(shutsIn.length).toBeLessThan(3);
    const page = dragged(table(f.s, boxAt(w, h, form)), card, null, false);
    const rings = (over: string | null): readonly (string | undefined)[] => ringsOn(dragged(table(f.s, boxAt(w, h, form)), card, over, false), f).slice(0, 3);
    const shut = (ring: string): readonly (string | undefined)[] => f.things.slice(0, 3).map((u) => (shutsIn.includes(u) ? ring : undefined));
    expect([rings(null), rings(DROP.stage)]).toEqual([shut("dashed"), shut("solid")]);
    const out = (/data-let-out="([^"]*)"/.exec(page)?.[1] ?? "").split(" ").map(Number);
    expect(out.sort()).toEqual(f.things.slice(0, 3).filter((u) => !shutsIn.includes(u)).sort());
    // Each of those loses its move, and its sign says so already.
    const lost = (m: string): number => (m.match(/data-glyph="lost"/g) ?? []).length;
    expect(lost(page) - lost(table(f.s, boxAt(w, h, form)).draw())).toBe(out.length);
    // Played, they are where it said.
    const r = engine.step(f.s as BeastState, `play:${card}` as ActionKey);
    if (!r.ok) throw new Error("Force It Shut is not played");
    const left = encOf(r.state).enemies.map((e) => e.uid as unknown as number);
    expect(left.sort()).toEqual([...out, f.things[3]!].sort());
  });

  // Regression (2026-12-24): let go on a loose thing that is held back, it said "Drop it on a thing that's loose".
  it("Switcheroo says of a loose thing that something keeps it out, and nothing of one it can bring in", () => {
    const f = foeFight(["hands", "monitor", caged("eyes")], ["switcheroo", "duck"]), t = table(f.s), card = f.hand[0] as unknown as number;
    expect(ringsOn(dragged(t, card, null), f).map((x) => x !== undefined)).toEqual([true, false, true]);
    expect([0, 1, 2].map((i) => staysOutOn(t.model(), card, DROP.thing(f.things[i]!)))).toEqual([null, "Something keeps it from walking in.", null]);
  });

  // As asked, 2026-12-24: held, it lights the places where they will stand.
  it.each(FORMS)("FREE PIZZA! shows whoever would come where they will stand, in dashed rings, and the row does not move as it is played, on a %s", (form, w, h) => {
    const f = foeFight(["monitor", caged("moth")], [["leave_the_light_on", 1], "duck"]);
    const card = f.hand[0] as unknown as number, key = `play:${card}` as ActionKey, box = boxAt(w, h, form), t = table(f.s, box);
    const { arrives } = engine.observe(f.s as BeastState).turn!.previews[key]!;
    expect(arrives!.map((x) => x.enemy)).toEqual(Array(3).fill(thingId("moth")));
    expect(t.draw()).not.toContain("expected:");
    // The page tells the model which play the card held would make, as it does in a browser once it is drawn.
    t.store.send({ kind: "local", msg: { t: "over", on: null, play: key } } as never);
    const page = dragged(t, card, null, false), over = dragged(t, card, DROP.stage, false);
    const ring = (on: string, uid: number) => /border:var\(--stroke(?:-heavy)?\) (\w+)/.exec(ringOf(on, expectedFigure(uid)) ?? "")?.[1];
    expect(arrives!.map((x) => [ring(page, x.uid), ring(over, x.uid)])).toEqual(Array(3).fill(["dashed", "solid"]));
    expect([ringOf(page, HERO), ringOf(page, "cage"), ringsOn(page, f)]).toEqual([undefined, undefined, [undefined, undefined]]);
    // What breaks each stands on its plate, as it will then.
    const nerve = enemyDef(game.content, thingId("moth")).hp;
    for (const x of arrives!) expect(page).toContain(`data-value-of="${VALUE.nerve(expectedFigure(x.uid))}">${nerve}<`);
    // Held, the page has them where the play then puts them, and everybody else too.
    const held = fightLayout(DRESS, t.model(), box)!;
    const r = engine.step(f.s as BeastState, key);
    if (!r.ok) throw new Error("FREE PIZZA! is not played");
    const then = fightLayout(DRESS, table(r.state, box).model(), box)!;
    for (const [figure, s] of then.stands) expect([figure, held.stands.get(figure)?.feet]).toEqual([figure, s.feet]);
    // Regression (filmed, 2026-12-24): they sit this turn out, and wore the fist of one who does not.
    const row = encounterOf(engine.observe(r.state))!.enemies;
    expect(row.map((e) => intentOf(e)!.chips.map((c) => [c.glyph, c.n, c.later === true]))).toEqual(row.map((e) => (arrives!.some((x) => x.uid === (e.uid as unknown as number)) ? [["winds", 4, true]] : expect.not.arrayContaining([["winds", 4, true]]))));
  });
});

describe("a card in the air, and a click on the hand", () => {
  // Regression (2026-12-24): two quick moves along the hand and a press, with no drawing in between. The card read first stood
  // up over its neighbour's place still, and that card was lifted.
  it.each(["drag", "click"] as const)("is the one whose place the mouse is on as it presses, though another's face lies there (%s)", (by) => {
    const s = oneThing();
    const [first, second] = [cardIn(s, "surprise"), cardIn(s, "duck")];
    const t = table(s, boxAt(1728, 934));
    const page = t.draw(), l = fightLayout(DRESS, t.model(), t.box)!;
    const middle = (uid: number): { x: number; y: number } => {
      const place = pathTo(page, handCard(uid))!.find((tag) => tag.includes("touch-action:none"))!;
      const n = (k: string) => Number(new RegExp(`[";]${k}:([\\d.-]+)px`).exec(place)![1]);
      return { x: l.hand.x + n("left") + n("width") / 2, y: l.hand.y + 40 };
    };
    const tell = (on: string, uid: number, at: { x: number; y: number }) => {
      const id = / data-hit="(\d+)"/.exec(pathTo(page, handCard(uid))!.filter((tag) => (hits.props.get(/ data-hit="(\d+)"/.exec(tag)?.[1] ?? "") ?? {})[on] !== undefined).at(-1)!)![1]!;
      const native = Object.assign(new Event("pointer"), { pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: at.x, clientY: at.y });
      (hits.props.get(id)![on] as (e: unknown) => void)({ type: "pointermove", pointerType: "mouse", movementX: 9, movementY: 0, clientX: at.x, clientY: at.y, currentTarget: {}, target: {}, nativeEvent: native, relatedTarget: null });
    };
    for (const uid of [first, second]) tell("onPointerMove", first, middle(uid));
    if (by === "click") {
      press(page, handCard(first), MOUSE, middle(second));
      expect(t.model().aim).toBe(second);
      return;
    }
    const win = new EventTarget();
    vi.stubGlobal("window", win);
    vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] }));
    try {
      tell("onPointerDown", first, middle(second));
      win.dispatchEvent(Object.assign(new Event("pointermove"), { pointerId: 1, pointerType: "mouse", buttons: 1, clientX: middle(second).x, clientY: 500 }));
      expect(drags.get()?.uid).toBe(second);
    } finally {
      win.dispatchEvent(new Event("blur"));
      drags.set(null);
      vi.unstubAllGlobals();
    }
  });
});

describe("a card that takes a thing, with two things standing", () => {
  // Regression (2026-12-23): picked by a click, it stayed up on a click where it can't go, and only the card itself or
  // Escape put it down.
  it("is put down by a click on him or on the empty band, and is not spent", () => {
    const s = twoThings();
    const card = cardIn(s, "surprise");
    for (const elsewhere of [`[data-figure-tip="${HERO}"]`, '[data-region="band"]']) {
      const t = table(s);
      press(t.draw(), handCard(card), MOUSE);
      expect(t.model().aim, elsewhere).toBe(card);
      press(t.draw(), elsewhere, MOUSE);
      expect([t.model().aim, t.acts()], elsewhere).toEqual([null, []]);
    }
  });
});

// Regression (a player on Hard, 2026-12-23): "The guard, three fights: pressing his middle put my card back, three times.
// His pole swallows the press; his head works." His pole's hover, the box round a hook held slantwise, lay over his body.
describe("a press with a card in the air belongs to the thing it is on, or the nearest beside it", () => {
  const mid = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const holds = (b: Rect, p: { readonly x: number; readonly y: number }): boolean => covers(b, { ...p, w: 0, h: 0 }, 0);
  const LONG = ["guard", "security", "director", "fence_walker", "gate_guard"] as const;
  /** The fight with one such thing in it, a card picked up, and the thing's own box. */
  const fight = (key: string, box: DesignBox) => inRow([key, "monitor"], key, box);
  /** The same of one of a row of things. */
  const inRow = (row: readonly string[], key: string, box: DesignBox) => {
    const f = foeFight(row, ["surprise"], { bars: 6 });
    const s = f.s as BeastState;
    const [uid, card] = [f.things[row.indexOf(key)]!, f.hand[0] as unknown as number];
    const t = table(s, box);
    const l = fightLayout(DRESS, t.model(), box)!;
    const enemyOf = (u: number): string => encOf(s).enemies.find((e) => (e.uid as unknown as number) === u)?.enemy ?? "";
    const own = figureBox(l.stands.get(thingFigure(uid))!, enemyOf(uid), game);
    if (box === DESK) press(t.draw(), handCard(card), MOUSE);
    else t.store.send({ kind: "local", msg: { t: "aim", card } } as never);
    expect(t.model().aim).toBe(card);
    return { t, l, uid, card, own, enemyOf };
  };
  const DESK = boxAt(1728, 934);

  // The Canteen's four, and the Radio Room's as they stand on its fifth turn, a crawler 64 tall between two of 150.
  const ROWS = [["specimen", "clerk", "lab_rat", "white"], ["gate_guard", "crawler", "scp_1048", "bear", "moth"]] as const;

  it("on the sign over a thing's head or the plate at its feet it is on that thing, to their ends and the sign's top edge, however tall the one beside it is", () => {
    for (const box of [DESK, boxAt(844, 390, "phone")]) {
      for (const row of ROWS) {
        for (const key of row) {
          const { l, uid, enemyOf } = inRow(row, key, box);
          const { intent } = l.stands.get(thingFigure(uid))!, plate = l.lines.get(uid)!;
          const sign = box === DESK ? { x: intent.x - 40, y: intent.y - 39, w: 80, h: 38 } : (l as PhoneFightLayout).phone.intents.get(uid)!;
          const room = roomOf(l as PhoneFightLayout, box === DESK ? l.bandTop : l.hand.y, bodies(l, null, enemyOf, game));
          for (const r of [sign, plate])
            for (const x of [r.x + 1, r.x + r.w / 2, r.x + r.w - 1]) for (const y of [r.y + 1, r.y + r.h / 2]) expect([key, x, y, landsAt(room, { x, y })]).toEqual([key, x, y, DROP.thing(uid)]);
        }
      }
    }
    // As asked, 2026-12-23: wherever in a thing's column the pointer is, the card it carries leaves that thing's plate to be read.
    for (const [box, card] of [[DESK, { w: 172, h: 232 }], [boxAt(1280, 720), { w: 150, h: 202 }], [boxAt(844, 390, "phone"), TAB_GHOST]] as const) {
      for (const row of ROWS) {
        for (const key of row) {
          const { l, uid, enemyOf, own } = inRow(row, key, box);
          const room = roomOf(l as PhoneFightLayout, box.form === "phone" ? l.hand.y : l.bandTop, bodies(l, null, enemyOf, game)), plate = l.lines.get(uid)!;
          for (let y = Math.max(l.stage.y, own.y - 30); y < plate.y + plate.h; y += 6) {
            const p = { x: plate.x + plate.w / 2, y };
            if (landsAt(room, p) !== DROP.thing(uid)) continue;
            const foot = plateUnder(l, room, p, { cage: false, things: [uid] });
            for (const held of [0.1, 0.5, 0.9]) expect(ghostTop({ ...card, y, grab: { x: card.w / 2, y: card.h * held } }, foot) + card.h, `${key} at ${y}, held at ${held}`).toBeLessThan(plate.y);
          }
        }
      }
    }
    for (const [row, key] of [[ROWS[0], "lab_rat"], [ROWS[1], "crawler"]] as const) {
      for (const [dx, dy] of [[-40, -20], [40, -20], [0, -39]] as const) {
        const { t, l, uid, card } = inRow(row, key, DESK);
        const { intent } = l.stands.get(thingFigure(uid))!;
        press(t.draw(), `[data-intent-of="${thingFigure(uid)}"]`, MOUSE, { x: intent.x + dx, y: intent.y + dy });
        expect([key, dx, dy, t.acts()]).toEqual([key, dx, dy, [playOn(card, uid)]]);
      }
    }
  });
});

// 2026-12-12, the owner, of every game (BRIEF 5.99): "If I pick a card I should be able to drop it back in my hand unless
// I've moved it into the play area (because sometimes I will click on a card and I don't actually want to play it)."
describe("a click or a tap never spends a card", () => {
  /** Every place a card may be dropped on the page as drawn, as the shell's drag reads them. */
  const dropsOn = (markup: string) => [...new Set([...markup.matchAll(/ data-drop="([^"]*)"/g)].map((m) => m[1]!))].map((name) => ({ name, rect: boxOf(markup, `[data-drop="${name}"]`) }));

  it.each(["duck", "surprise", "put_up_bars"] as const)("%s: a double click ends with it in the hand, and a drag let go over the hand goes back", (k) => {
    const s = oneThing();
    const card = cardIn(s, k);
    const t = table(s);
    for (const times of [1, 2, 3, 4]) {
      press(t.draw(), handCard(card), MOUSE);
      expect([times, t.model().aim]).toEqual([times, times % 2 === 1 ? card : null]);
      expect(t.acts()).toEqual([]);
    }
    const page = t.draw();
    const l = fightLayout(DRESS, t.model(), t.box)!;
    const drops = dropsOn(page);
    expect(drops.map((d) => d.name)).toContain(DROP.stage);
    // Nowhere from the top of the hand's cards down takes a drop; the room above does.
    for (let x = l.window.x; x <= l.window.x + l.window.w; x += 20) for (let y = l.hand.y; y <= l.window.y + l.window.h; y += 10) expect(dropUnder(drops, x, y, 0)).toBeNull();
    const taken = dropUnder(drops, l.stage.x + l.stage.w / 2, l.stage.y + l.stage.h / 2, 0);
    expect(dropKey(t.model().legal, card, taken)).toEqual({ key: k === "surprise" ? playOn(card, thingsOf(s, "moth")[0]!) : `play:${card}` });
  });

  // Regression (a stranger's first 25 minutes, 2026-12-23): Put Up Bars rose at a click and nothing showed where it goes.
  it.each([["duck", HERO], ["put_up_bars", "cage"], ["hello", "moth"]] as const)("%s aims at no thing: held, what it is for is ringed, and a click anywhere in the room plays it, once", (k, on) => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, k);
    const rest = table(s);
    expect(pathTo(rest.draw(), '[data-room-lit="false"]'), "nothing held: the room is not lit").toBeNull();
    press(rest.draw(), `[data-figure-tip="${thingFigure(moth!)}"]`, MOUSE);
    expect(rest.acts(), "nothing held: a click in the room plays nothing").toEqual([]);
    for (const spot of ['[data-room-lit="false"]', '[data-open-cage="0"]', `[data-figure-tip="${HERO}"]`, `[data-figure-tip="${thingFigure(moth!)}"]`, `[data-plate-of="${thingFigure(moth!)}"]`]) {
      const t = table(s);
      press(t.draw(), handCard(card), MOUSE);
      const held = t.draw();
      const l = fightLayout(DRESS, t.model(), t.box)!;
      const lit = boxOf(held, '[data-room-lit="false"]');
      expect([lit.x, lit.y, lit.w, lit.y + lit.h]).toEqual([l.stage.x, l.stage.y, l.stage.w, l.bandTop]);
      expect([...held.matchAll(/data-aim-at="([^"]*)"/g)].map((x) => x[1])).toEqual([on === "moth" ? thingFigure(moth!) : on]);
      press(held, spot, MOUSE);
      expect([spot, t.acts()]).toEqual([spot, [`play:${card}`]]);
    }
  });

  // Regression (the fresh player, 2026-12-22): with Hello, Everybody! picked up, a click on a thing opened the thing's
  // page in the wiki and played nothing. The shell leaves every click in a part so marked to that part (ui/Tip.tsx).
  // One that goes to a thing takes them too: a click where it can't go puts it down, and opens no page (2026-12-23).
  // With none held it takes a mouse's all the same (as asked, 2026-12-24): a click on a bear in the cage opened a page of
  // rules over the fight. A finger's tap is how it points, so that stays each sign's own.
  it("the whole room, whatever stands in it, takes a mouse's click always, and a finger's tap while a card is held", () => {
    const takes = (markup: string, spot: string): boolean => pathTo(markup, spot)!.some((t) => t.includes(` ${TAKES_CLICKS}=`));
    const s = twoThings();
    for (const k of ["hello", "surprise"] as const) {
      const t = table(s);
      const spots = [`[data-figure-tip="${HERO}"]`, ...thingsOf(s, "moth").flatMap((uid) => [`[data-figure-tip="${thingFigure(uid)}"]`, `[data-plate-of="${thingFigure(uid)}"]`])];
      const rest = t.draw();
      for (const spot of spots) expect([k, spot, takes(rest, spot)]).toEqual([k, spot, true]);
      setInputKind("touch", undefined);
      try {
        for (const spot of spots) expect([k, spot, "a finger", takes(t.draw(), spot)]).toEqual([k, spot, "a finger", false]);
      } finally {
        setInputKind("mouse", undefined);
      }
      press(rest, handCard(cardIn(s, k)), MOUSE);
      const held = t.draw();
      for (const spot of spots) expect([k, spot, takes(held, spot)]).toEqual([k, spot, true]);
    }
  });

  // Regression (the fresh player, 2026-12-22): a drag begun on the Loud mark in the corner of a card's picture lifted
  // nothing, on every card that has one there.
  it("a drag begun on the Loud mark over a card's picture lifts the card, as one begun on its face does", () => {
    const s = twoThings();
    const card = cardIn(s, "surprise");
    const t = table(s);
    const page = t.draw();
    const slot = pathTo(page, handCard(card))!;
    const from = page.indexOf(slot[slot.length - 1]!);
    expect(page.indexOf('class="card-over"', from), "its Loud stands over the picture").toBeGreaterThan(from);
    const path = pathTo(page.slice(0, from).replace(/ data-loud="\d+"/g, "") + page.slice(from), '[data-loud="1"]')!;
    const win = new EventTarget();
    vi.stubGlobal("window", win);
    vi.stubGlobal("document", Object.assign(new EventTarget(), { querySelector: () => null, querySelectorAll: () => [] }));
    try {
      const at = (x: number, y: number) => ({ pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, isPrimary: true, clientX: x, clientY: y });
      const down = { ...at(300, 700), target: { closest: (sel: string) => (path.some((x) => x.includes(` ${sel.slice(1, -1)}=`)) ? {} : null) }, currentTarget: {}, nativeEvent: at(300, 700) };
      for (const tag of [...path].reverse()) {
        const id = / data-hit="(\d+)"/.exec(tag)?.[1];
        (id === undefined ? undefined : (hits.props.get(id)?.["onPointerDown"] as ((e: unknown) => void) | undefined))?.(down);
      }
      win.dispatchEvent(Object.assign(new Event("pointermove"), at(330, 600)));
      expect(drags.get()?.uid).toBe(card);
      win.dispatchEvent(Object.assign(new Event("pointercancel"), at(330, 600)));
      expect(drags.get()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("a card that takes a thing is played by no click in the room away from it", () => {
    const s = twoThings();
    const card = cardIn(s, "surprise");
    const t = table(s);
    press(t.draw(), handCard(card), MOUSE);
    const held = t.draw();
    expect(pathTo(held, '[data-room-lit="false"]')).toBeNull();
    for (const spot of ['[data-open-cage="0"]', `[data-figure-tip="${HERO}"]`]) press(held, spot, MOUSE);
    expect(t.acts()).toEqual([]);
  });
});

