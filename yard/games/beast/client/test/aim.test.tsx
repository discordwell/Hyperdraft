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
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKES_CLICKS } from "../../../../packages/shell/src/ui/Tip.tsx";
import { dropUnder, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { PREFIX, thingId } from "../../content/keys.ts";
import type { ThingKey } from "../../content/keys.ts";
import { plain } from "../../test/helpers/foe-fight.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { dropKey } from "../fight.tsx";
import { handCard } from "../gestures.tsx";
import client from "../index.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { DROP, HERO, VALUE, thingFigure } from "../shape.tsx";
import { fightLayout } from "../table.tsx";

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
const KEY: Click = { detail: 0 };

/**
 * Clicks the element `selector` names on the page as drawn: the capture handlers from the root down, then the bubbling
 * ones back up, until one stops it. Throws when nothing on the page matches; a disabled button takes no click.
 */
function press(markup: string, selector: string, how: Click): void {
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
  const s = cloneState(encounterState(game, { caseId: caseId(`${PREFIX}${key}`), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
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

/** The Tenant's room: one Hall Moth, the only thing standing. */
const oneThing = (): BeastState => fightOf("tenant", ["surprise", "duck", "put_up_bars", "surprise", "hello"]);
/** The guards' room: two Night Guards. */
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
  const n = (k: string) => Number(new RegExp(`(?:^|;|")${k}:([\\d.-]+)px`).exec(tag)?.[1] ?? Number.NaN);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
}

const covers = (outer: Rect, inner: Rect, slack = 0.5): boolean => inner.x >= outer.x - slack && inner.y >= outer.y - slack && inner.x + inner.w <= outer.x + outer.w + slack && inner.y + inner.h <= outer.y + outer.h + slack;

it("holding a calm shows each moth's own remaining panic, including the one already at zero", () => {
  const s = plain(fightOf("moths", ["hello", "duck"]));
  const [first, second] = encOf(s).enemies;
  first!.hp = 4;
  second!.hp = 2;
  const r = engine.step(s, `play:${cardIn(s, "hello")}` as ActionKey);
  if (!r.ok) throw new Error("could not play Hello, Everybody!");
  const t = table(r.state);
  const duck = cardIn(r.state, "duck");
  const turn = engine.observe(r.state).turn!;
  const inside = turn.cage.things.filter((x) => x.inCage);
  expect(inside.map((x) => x.panic)).toEqual([0, 2]);
  press(t.draw(), handCard(duck), MOUSE);
  const held = t.draw();
  for (const x of inside) {
    const kept = turn.previews[`play:${duck}`]!.things[x.uid]!.panic;
    const field = VALUE.panicAfter(thingFigure(x.uid));
    expect(held).toContain(`data-value-of="${field}">${kept}<`);
    expect(pathTo(held, `[data-value-of="${field}"]`)!.some((tag) => tag.includes(`data-tip="${kept} panic left"`))).toBe(true);
  }
});

// ---- the card that takes a thing ---------------------------------------------------------------------------------------------------

describe("a card that takes a thing, with one thing standing (LN503)", () => {
  it("is picked up by a mouse's click, and a click on the thing's figure plays it there", () => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, "surprise");
    const t = table(s);
    expect(engine.legal(engine.observe(s)).filter((l) => l.action.t === "play" && (l.action.card as unknown as number) === card).map((l) => l.key)).toEqual([playOn(card, moth!)]);
    press(t.draw(), handCard(card), MOUSE);
    expect(t.model().aim, "a click picks it up").toBe(card);
    expect(t.acts(), "and plays nothing yet").toEqual([]);
    press(t.draw(), `[data-figure-tip="${thingFigure(moth!)}"]`, MOUSE);
    expect(t.acts()).toEqual([playOn(card, moth!)]);
  });

  it("picked up, is played by a click on the thing's plate, which takes the click over its whole box", () => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, "surprise");
    const t = table(s);
    const control = `[data-plate-play="${thingFigure(moth!)}"]`;
    expect(pathTo(t.draw(), control), "nothing held: the plate takes no click").toBeNull();
    press(t.draw(), handCard(card), MOUSE);
    const page = t.draw();
    // The control is the plate's last child, laid over all of it however tall it grows.
    const path = pathTo(page, control);
    expect(path, "held: a control over the plate").not.toBeNull();
    expect(path!.at(-2), "inside the plate").toContain(`data-plate-of="${thingFigure(moth!)}"`);
    expect(path!.at(-1)).toMatch(/style="position:absolute;inset:0;/);
    press(page, control, MOUSE);
    expect(t.acts()).toEqual([playOn(card, moth!)]);
  });

  it("explains the exact break on the button covering the mark and still plays there", () => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    encOf(s).enemies[0]!.hp = 6;
    const card = cardIn(s, "surprise");
    const t = table(s);
    press(t.draw(), handCard(card), MOUSE);
    const held = t.draw();
    const control = `[data-plate-play="${thingFigure(moth!)}"]`;
    expect(held).toContain('data-glyph="exact"');
    expect(pathTo(held, control)!.at(-1)).toMatch(/data-tip="Exact break"[^>]*without panic/);
    press(held, control, MOUSE);
    expect(t.acts()).toEqual([playOn(card, moth!)]);
  });

  it("outlines the thing it can go to while it is held, and while it is dragged, and nothing while it is not", () => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, "surprise");
    const t = table(s);
    const ring = `[data-aim-at="${thingFigure(moth!)}"]`;
    expect(pathTo(t.draw(), ring), "nothing held").toBeNull();
    press(t.draw(), handCard(card), MOUSE);
    const held = t.draw();
    expect(pathTo(held, ring), "held").not.toBeNull();
    // The ring goes round the thing and its plate.
    const plate = fightLayout(DRESS, t.model(), t.box)!.lines.get(moth!)!;
    expect(covers(boxOf(held, ring), plate)).toBe(true);
    expect(covers(boxOf(held, ring), boxOf(held, `[data-figure-tip="${thingFigure(moth!)}"]`))).toBe(true);
    t.store.send({ kind: "local", msg: { t: "drop" } });
    drags.set({ uid: card, from: "hand", x: 700, y: 300, grab: { x: 0, y: 0 }, w: 120, h: 170, over: DROP.stage });
    try {
      expect(pathTo(t.draw(), ring), "dragged").not.toBeNull();
    } finally {
      drags.set(null);
    }
    // A card that takes no thing, held, outlines no thing.
    press(t.draw(), handCard(cardIn(s, "duck")), MOUSE);
    expect(pathTo(t.draw(), ring), "Duck held").toBeNull();
  });

  // Regression (a first-time player, 2026-12-22): a full copy of the card dragged stayed in the hand.
  it.each(["desk", "phone"] as const)("leaves its place in the hand empty while it is dragged, on a %s", (form) => {
    const s = oneThing();
    const [card, other] = [cardIn(s, "surprise"), cardIn(s, "duck")];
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

  // On a phone the finger that drags it lies on the plate that says what it does (Act 1 by finger, 2026-12-23).
  it("says over the finger what it does to the thing it is held on, on a phone", () => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, "surprise");
    const t = table(s, boxAt(844, 390, "phone"));
    const says = (over: string | null): string | undefined => {
      drags.set({ uid: card, from: "hand", x: 500, y: 200, grab: { x: 0, y: 0 }, w: 84, h: 119, over });
      try {
        return /data-ghost-says=""[^>]*>(.*?)<\/span><\/span>/.exec(t.draw().replace(/<!-- -->/g, ""))?.[1]?.replace(/<[^>]*>/g, "");
      } finally {
        drags.set(null);
      }
    };
    const { fright, nerve } = t.model().obs!.turn!.cage.things.find((x) => x.uid === moth)!;
    const then = t.model().obs!.turn!.previews[playOn(card, moth!) as string]!.things[String(moth)]!.fright;
    expect(then).toBeGreaterThan(fright);
    expect(says(DROP.thing(moth!))).toBe(`→${then}/${nerve}`);
    expect(says(DROP.stage)).toBeUndefined();
    expect(says(null)).toBeUndefined();
  });

  it("dropped anywhere on the stage, away from the thing, is played on it", () => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, "surprise");
    const t = table(s);
    expect(pathTo(t.draw(), `[data-drop="${DROP.stage}"]`), "the stage takes a drop").not.toBeNull();
    expect(dropKey(t.model().legal, card, DROP.stage)).toEqual({ key: playOn(card, moth!) });
    expect(dropKey(t.model().legal, card, DROP.thing(moth!))).toEqual({ key: playOn(card, moth!) });
    // Off the stage (over the hand, the bar) nothing takes it.
    expect(dropKey(t.model().legal, card, null)).toBeNull();
  });

  it("is played at once by Enter on the focused card, and held, a second click on it puts it back", () => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, "surprise");
    const t = table(s);
    press(t.draw(), handCard(card), KEY);
    expect(t.acts()).toEqual([playOn(card, moth!)]);
    const u = table(s);
    press(u.draw(), handCard(card), MOUSE);
    press(u.draw(), handCard(card), MOUSE);
    expect(u.model().aim).toBeNull();
    expect(u.acts()).toEqual([]);
  });
});

describe("a card in the air, and a click on the hand", () => {
  it("goes back to its own place, and gives way to another card, with nothing played", () => {
    const s = oneThing();
    const [one, other] = [cardIn(s, "surprise"), cardIn(s, "duck")];
    const t = table(s);
    press(t.draw(), handCard(one), MOUSE);
    press(t.draw(), handCard(other), MOUSE);
    expect(t.model().aim).toBe(other);
    press(t.draw(), handCard(other), MOUSE);
    expect(t.model().aim).toBeNull();
    expect(t.acts()).toEqual([]);
  });
});

describe("a card that takes a thing, with two things standing", () => {
  it("is picked up by a click, and plays on the thing whose figure is clicked", () => {
    const s = twoThings();
    const guards = thingsOf(s, "guard");
    expect(guards.length).toBe(2);
    const card = cardIn(s, "surprise");
    const t = table(s);
    press(t.draw(), handCard(card), MOUSE);
    expect(t.model().aim).toBe(card);
    expect(t.acts()).toEqual([]);
    press(t.draw(), `[data-figure-tip="${thingFigure(guards[0]!)}"]`, MOUSE);
    expect(t.acts()).toEqual([playOn(card, guards[0]!)]);
    // Held, a second click on it puts it down: it cannot say which thing.
    const u = table(s);
    press(u.draw(), handCard(card), MOUSE);
    press(u.draw(), handCard(card), MOUSE);
    expect(u.model().aim).toBeNull();
    expect(u.acts()).toEqual([]);
  });

  it("held, outlines both things, and plays on the thing whose plate is clicked", () => {
    const s = twoThings();
    const guards = thingsOf(s, "guard");
    const card = cardIn(s, "surprise");
    const t = table(s);
    press(t.draw(), handCard(card), MOUSE);
    const held = t.draw();
    for (const g of guards) expect(pathTo(held, `[data-aim-at="${thingFigure(g)}"]`), thingFigure(g)).not.toBeNull();
    press(held, `[data-plate-play="${thingFigure(guards[1]!)}"]`, MOUSE);
    expect(t.acts()).toEqual([playOn(card, guards[1]!)]);
  });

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

  it("is picked up by Enter, which cannot choose the thing, and a drop on the stage away from both leaves it picked up", () => {
    const s = twoThings();
    const card = cardIn(s, "surprise");
    const t = table(s);
    press(t.draw(), handCard(card), KEY);
    expect(t.model().aim).toBe(card);
    expect(t.acts()).toEqual([]);
    expect(dropKey(t.model().legal, card, DROP.stage)).toEqual({ up: true });
  });
});

describe("a card that takes no thing", () => {
  it("is picked up by a click and put back by the next, or played by Enter at once, and dropped anywhere on the stage", () => {
    const s = oneThing();
    const duck = cardIn(s, "duck");
    const t = table(s);
    expect(dropKey(t.model().legal, duck, DROP.stage)).toEqual({ key: `play:${duck}` });
    press(t.draw(), handCard(duck), MOUSE);
    expect(t.model().aim).toBe(duck);
    expect(t.acts()).toEqual([]);
    press(t.draw(), handCard(duck), MOUSE);
    expect(t.model().aim).toBeNull();
    expect(t.acts()).toEqual([]);
    const u = table(s);
    press(u.draw(), handCard(duck), KEY);
    expect(u.acts()).toEqual([`play:${duck}`]);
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
  it("the whole room, whatever stands in it, takes the click only while a card is held", () => {
    const takes = (markup: string, spot: string): boolean => pathTo(markup, spot)!.some((t) => t.includes(` ${TAKES_CLICKS}=`));
    const s = twoThings();
    for (const k of ["hello", "surprise"] as const) {
      const t = table(s);
      const spots = [`[data-figure-tip="${HERO}"]`, ...thingsOf(s, "moth").flatMap((uid) => [`[data-figure-tip="${thingFigure(uid)}"]`, `[data-plate-of="${thingFigure(uid)}"]`])];
      const rest = t.draw();
      for (const spot of spots) expect([k, spot, takes(rest, spot)]).toEqual([k, spot, false]);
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

  it.each(["duck", "surprise", "put_up_bars", "hello"] as const)("%s on a phone: a second tap on its tab puts it back, and a card that aims at no thing is played by a tap on any column of the room", (k) => {
    const s = oneThing();
    const [moth] = thingsOf(s, "moth");
    const card = cardIn(s, k);
    const phone = boxAt(712, 300, "phone");
    const t = table(s, phone);
    const tab = `[data-hand-card="${card}"][data-tab=""]`;
    for (const times of [1, 2, 3, 4]) {
      press(t.draw(), tab, MOUSE);
      expect([times, t.model().aim]).toEqual([times, times % 2 === 1 ? card : null]);
      expect(t.acts()).toEqual([]);
    }
    for (const spot of k === "surprise" ? [thingFigure(moth!)] : [HERO, "cage", thingFigure(moth!)]) {
      const u = table(s, phone);
      press(u.draw(), tab, MOUSE);
      press(u.draw(), `[data-column-of="${spot}"]`, MOUSE);
      expect([spot, u.acts()]).toEqual([spot, [k === "surprise" ? playOn(card, moth!) : `play:${card}`]]);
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

describe("the click these tests make", () => {
  it("is drawn on the fight's page", () => {
    const t = table(oneThing());
    expect(fightLayout(DRESS, t.model(), t.box)).not.toBeNull();
    expect(t.draw()).toContain('data-region="fight"');
  });

  // The click a person makes, not a stand-in for it: the shell's control that ignores a mouse (`keyboardOnly`, which left
  // Only Skating's card dead to a click with one foe standing) takes a key's click and not a mouse's.
  it("tells a mouse's click from a key's, as the shell's controls do", () => {
    const s = oneThing();
    const duck = cardIn(s, "duck");
    const t = table(s);
    const probe = (): string => {
      hits.props.clear();
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: t.store as unknown as Store<GameShape> }, createElement(ActionButton, { actionKey: `play:${duck}`, keyboardOnly: true, control: "probe", children: "Duck" })));
    };
    press(probe(), '[data-control="probe"]', MOUSE);
    expect(t.acts()).toEqual([]);
    press(probe(), '[data-control="probe"]', KEY);
    expect(t.acts()).toEqual([`play:${duck}`]);
  });
});
