// His hand: a card read, taken up, pointed, let go and played, with a mouse and with a finger (KEPT.md B7 to B9, R2 to R5).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/hand.test.tsx

import { act, type ComponentProps, createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { type CardId, caseId, cloneState, enemyDef, type EventBlock, foldEvents, type GameEvent, type GameState, legalActions, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, DesignBox, GameShape, Log, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { ghostTop } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { against, TAKES_CLICKS } from "../../../../packages/shell/src/ui/Tip.tsx";
import { cancelDrags, drags, dropUnder, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { refusals } from "../../../../packages/shell/src/ui/refused.ts";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { fightId, PREFIX, STARSTRUCK, thingId, type ThingKey, trophyId } from "../../content/keys.ts";
import { type Kind, kindId, type KindKey, KINDS, STARTER } from "../../mechanics/cage/cards.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { type CageThing, MARKS } from "../../mechanics/cage/words.ts";
import { CAGE, type CageState, type TrophyKey } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { edit } from "../../test/helpers/cage-fixture.ts";
import { type FoeFight, foeFight, keyBy, ownMoves, type ThingPut } from "../../test/helpers/foe-fight.ts";
import { bodies, HIM, landsAt, plateUnder, roomOf } from "../aim.ts";
import { cues } from "../beats.tsx";
import { breakPreview, endGate } from "../cage.tsx";
import { DRESS } from "../dress.tsx";
import { engine, pointedAt } from "../engine.tsx";
import { dropKey, Fight, figureBox, inRow, keepPlaces, placesKey, staysOutOn } from "../fight.tsx";
import { handCard } from "../gestures.tsx";
import client from "../index.tsx";
import type { PhoneFightLayout } from "../phone/fight.tsx";
import { signAt } from "../phone/parts.tsx";
import { TAB_GHOST } from "../phone/play.tsx";
import { holdReads, opensPage } from "../phone/press.ts";
import { sheetNow, type SheetOpen } from "../phone/sheet.ts";
import { Card } from "../pictured.tsx";
import { pictureHigh, type Sizes } from "../reads.ts";
import { type BeastEvent, type BeastObs, type BeastState, type CageTurn, DROP, HERO, type Model, type Shape, thingFigure, VALUE } from "../shape.tsx";
import { saidBy } from "../skin.tsx";
import { type BeastFace, cageOf, encounterOf, expectedFigure, fightLayout, framedOf, intentOf, layoutFrom, loudNow, slotOf } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { rewardParts } from "../views.tsx";
import { cardFace, upgradesOf } from "../wiki.tsx";
import { openDocument } from "./small-dom.ts";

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
type Card = readonly [KindKey, 0 | 1];
let goes: (() => Promise<void>) | undefined;
type Drawn = ComponentProps<typeof import("../../../../packages/shell/src/ui/card/Card.tsx").Card>;
// Every card the page has the shell draw, with the size its letters are asked for at.
const drawn = vi.hoisted(() => [] as unknown[]);
vi.mock("../../../../packages/shell/src/ui/card/Card.tsx", async (real) => {
  const was = await real<typeof import("../../../../packages/shell/src/ui/card/Card.tsx")>();
  return { ...was, Card: (p: Drawn) => (drawn.push(p), was.Card(p)) };
});

// A card that takes a thing, played by the gesture a person tries (the owner's rule, ledger LN503, 2026-12-19: "A card
// that takes a foe is played by the gesture a person tries, and the screen shows where it can go while it is held").
// Regression (ADDENDUM 11, 2026-12-19): the fight page chose how a hand card is clicked by counting its plays, not by
// whether it needs a target. In Only Skating that left a card with one foe standing dead to a mouse; here a drop on the
// stage away from the one thing was refused, a click on the thing's plate did nothing, and nothing showed where a card
// The tests have no browser: the page is drawn to markup as the shell draws it (fight.test.tsx), and a click is
// dispatched over that markup to the handlers React was given (`press`): the capture handlers from the page's root down
// to the element clicked, then the bubbling ones back up, as a browser does, with `detail` 1 for a mouse and 0 for a key
// (Enter or Space on a focused control). A disabled button takes no click.
describe("a card taken up", () => {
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
});

// The cards round's part 2c on the page (2026-12-22): a card that hits one thing more than once is seen to land each hit
// in its own beat, with what the hit sets off in it; a card's preview is the whole of what it does, equal to the fight;
// and a card that turns a hidden move into Fright tells nothing of that move before it is played.
describe("a card that hits more than once", () => {
  /** A room of the pack with these cards in the hand, its fight changed as `set` says. */
  function room(key: string, hand: readonly Card[], set: (s: GameState, c: CageState) => void = () => undefined, trophies: readonly TrophyKey[] = []): GameState {
    const deck = hand.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier }));
    const s = encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck, relics: trophies.map(trophyId), flags: [], hp: 70 }, 1);
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    set(s, s.screen.enc.mech![CAGE] as unknown as CageState);
    return s;
  }
  const turn = (s: GameState): CageTurn => turnOf(game, s)!;
  const foes = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []);

  /** Plays the hand's card of a kind, on a thing where it is aimed: the state after it, its key, and its replay's beats at Normal. */
  function cast(s: GameState, k: KindKey, target: number | null) {
    const l = legalActions(game, s).find((x) => x.action.t === "play" && s.run.deck[x.action.card]!.card === kindId(k) && (target === null || x.action.target === target))!;
    const o = observe(game, s);
    const r = step(game, s, l.action, { events: true });
    if (!r.ok) throw new Error(`${k} was refused`);
    const after = observe(game, r.state);
    const obs = (x: typeof o, t: CageTurn | null): BeastObs => ({ ...x, turn: t, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] });
    const table = statusTableOf(game);
    const fold = (v: ReturnType<typeof playerView>, e: BeastEvent) => foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], table);
    const shown = playerEvents(r.events as readonly EventBlock[], o, after) as readonly EventBlock[] as Log<BeastEvent>;
    const laid = layoutReplay<Shape>(playerView(s), { shown, panels: [] }, { engine: { fold }, cues, obs: obs(after, turnOf(game, r.state)), before: obs(o, turn(s)), timing: { level: "light", reach: () => 0 } }, "normal").cues;
    return { after: r.state, key: l.key as string, laid };
  }

  describe("what the page shows before a play is what the play does", () => {
    it("a hidden move thrown back shows the least it does and says why, and nothing on the page tells the rest", () => {
      const s = room("crates", [["prize", 1], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st) => foes(st).forEach(ownMoves));
      const rack = turn(s).cage.things.find((x) => x.marks.some((m) => m.id === "hiding"))!;
      const { after, key } = cast(s, "prize", rack.uid);
      const pv = turn(s).previews[key]!;
      const loud = (KINDS.prize as Kind).upgraded.loud;
      expect(pv.things[String(rack.uid)]).toEqual({ fright: rack.fright + loud, panic: 0, push: rack.push, inCage: false, marks: {}, atLeast: true });
      expect(breakPreview(rack, pv.things[String(rack.uid)]!)!.title).toBe(`${rack.fright + loud} Fright or more`);
      expect(turn(after).cage.things.find((x) => x.uid === rack.uid)!.fright).toBeGreaterThan(rack.fright + loud);
      // A move that hits for another number makes the same preview.
      const other = room("crates", [["prize", 1], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st) => {
        foes(st).forEach(ownMoves);
        const e = foes(st).find((x) => x.uid === rack.uid)!;
        (e.statuses as unknown as Record<string, number>)[STARSTRUCK] = 1;
      });
      expect(turn(other).previews[key]!.things[String(rack.uid)]).toEqual(pv.things[String(rack.uid)]);
    });
  });
});

// A finger that rests on a card of the phone's hand reads it, along the row it reads the next, and up out of the row it
// takes the card it read last with it, as in every game's hand (packages/shell/src/ui/hand/finger.ts). Regression (played by
// finger at 844 by 390, 2026-12-24): a card read first could not be pulled up: no arrow, no ring, and let go on a thing it did nothing.
describe("a finger that lifts a card", () => {
  type El = ReturnType<typeof openDocument>;
  type At = { readonly x: number; readonly y: number };
  const HAND = ["surprise", "duck", "hello", "surprise"] as const satisfies readonly KindKey[];
  afterEach(async () => {
    cancelDrags();
    await goes?.();
    goes = undefined;
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** The guards' room on a phone, drawn as a browser holds it, and a finger on it. */
  async function table(w: number, h: number, cards: readonly KindKey[] = HAND) {
    const s = cloneState(encounterState(game, { caseId: pieceCaseId({ key: "guards" }), difficulty: "regular", soured: false, deck: [...cards, "put_up_bars" as const].map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4)) as BeastState;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const { enemies, piles } = s.screen.enc, all = [...piles.hand.map((x) => x.uid), ...piles.unseen];
    piles.hand = cards.map((k) => ({ uid: all.splice(all.findIndex((u) => s.run.deck[u]!.card === kindId(k)), 1)[0]!, paired: false }));
    piles.unseen = all;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    const played: string[] = [], send = store.send;
    store.send = (i) => {
      if (i.kind === "act") played.push(i.key);
      return send(i);
    };
    const at = boxFor({ w, h }, "phone");
    if (!at.ok) throw new Error("no phone box");

    const root = openDocument(), page = new EventTarget();
    const px = (el: El, side: string): number => Number.parseFloat(String(el.style[side] ?? 0)) || 0;
    const found = (q: string): readonly El[] => {
      const parts = [...q.matchAll(/\[([\w-]+)(?:="?([^"\]]*)"?)?\]/g)];
      return parts.length === 0 || q.includes(",") || q.includes(" ") ? [] : root.having(parts[0]![1]!).filter((el) => parts.every(([, name, is]) => el.attributes.has(name!) && (is === undefined || el.attributes.get(name!) === is)));
    };
    Object.defineProperties(Object.getPrototypeOf(root), {
      closest: { value: () => null, configurable: true }, contains: { value: () => false, configurable: true }, matches: { value: () => false, configurable: true },
      querySelector: { value: (q: string) => found(q)[0] ?? null, configurable: true }, querySelectorAll: { value: found, configurable: true },
      dataset: { get(this: El) { return { cardUid: this.attributes.get("data-card-uid"), drop: this.attributes.get("data-drop") }; }, configurable: true },
      parentElement: { get(this: El) { return this.parentNode; }, configurable: true },
      getBoundingClientRect: {
        configurable: true,
        value(this: El) {
          let left = 0, top = 0;
          for (let el: El | null = this; el !== null; el = el.parentNode) [left, top] = [left + px(el, "left"), top + px(el, "top") + (el === this ? 0 : px(el, "paddingTop"))];
          const [width, height] = [px(this, "width"), px(this, "height")];
          return { left, top, width, height, x: left, y: top, right: left + width, bottom: top + height };
        },
      },
    });
    vi.stubGlobal("document", Object.assign(Object.create(document), { querySelector: (q: string) => found(q)[0] ?? null, querySelectorAll: found, visibilityState: "visible" }));
    vi.stubGlobal("getComputedStyle", () => ({ overflowX: "visible", overflowY: "visible" }));
    vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
    vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
    vi.stubGlobal("requestAnimationFrame", () => 0);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const { createRoot } = await import("react-dom/client");
    const drawn = createRoot(root as never);
    await act(async () => drawn.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box })))));
    goes = () => act(async () => drawn.unmount());
    vi.useFakeTimers();

    let last: At = { x: 0, y: 0 };
    const event = (p: At) => ({ pointerId: 5, pointerType: "touch", isPrimary: true, button: 0, buttons: 1, clientX: p.x, clientY: p.y, timeStamp: performance.now() });
    const hears = (type: string, p: At) => act(async () => void page.dispatchEvent(Object.defineProperties(new Event(type), Object.getOwnPropertyDescriptors(event(p)))));
    const tab = (uid: number): El => found(`[data-tab][data-card-uid="${uid}"]`)[0]!;
    const middle = (el: El): At => { const r = (el as unknown as Element).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const finger = {
      /** Lands on a card's tab and stands there so long. */
      down: async (uid: number, stands: number) => {
        const el = tab(uid), props = (el as unknown as Record<string, Record<string, (e: unknown) => void>>)[Object.keys(el).find((k) => k.startsWith("__reactProps"))!]!;
        last = middle(el);
        await act(async () => props["onPointerDown"]!({ ...event(last), nativeEvent: event(last), currentTarget: el, target: el, preventDefault() {}, stopPropagation() {} }));
        await act(async () => void vi.advanceTimersByTime(stands));
      },
      to: async (p: At) => {
        const from = last, n = Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 8);
        for (let i = 1; i <= n; i++) {
          vi.advanceTimersByTime(8);
          await hears("pointermove", (last = { x: from.x + ((p.x - from.x) * i) / n, y: from.y + ((p.y - from.y) * i) / n }));
        }
      },
      up: () => hears("pointerup", last),
    };
    const l = fightLayout(DRESS, store.getSnapshot().model as Model, at.box) as PhoneFightLayout;
    const over = (uid: number): At => { const r = l.phone.columns.find((c) => c.id === `e${uid}`)!.r; return { x: r.x + r.w / 2, y: r.y + r.h * 0.6 }; };
    /** The upper corner of a thing's ring, where the arrow's head stands on the wall over it. */
    const corner = (uid: number): At => { const r = l.phone.columns.find((c) => c.id === `e${uid}`)!.r; return { x: r.x + 4, y: r.y + 3 }; };
    return {
      finger, played, over, corner,
      hand: piles.hand.map((c) => c.uid as unknown as number),
      foes: enemies.map((e) => e.uid as unknown as number),
      floor: { x: l.stage.x + l.stage.w * 0.42, y: l.stage.y + l.stage.h * 0.6 },
      tab: (uid: number) => middle(tab(uid)),
      /** The card read large, by its number. */
      read: () => { const face = root.having("data-card-read")[0]; return face === undefined ? null : Number([face, ...face.having("data-card-uid")].map((x) => x.attributes.get("data-card-uid")).find((n) => n !== undefined)); },
      /** All that stands with the card read large, its words among them. */
      says: () => root.having("data-region").filter((x) => x.attributes.get("data-region") === "held-face").map((x) => x.textContent).join(" "),
      /** What the card in the air says, by its signs. */
      inTheAir: () => root.having("data-air-says").flatMap((x) => x.having("data-card-number").map((n) => n.attributes.get("data-card-number"))),
      rings: () => root.having("data-aim-at").length,
      arrow: () => root.having("data-arrow").length,
      pick: (uid: number) => act(async () => void store.send({ kind: "local", msg: { t: "aim", card: uid } })),
      page: () => root.having("data-sheet-of").length,
    };
  }

  for (const [w, h] of [[844, 390], [667, 331]] as const) {
    it(`takes the card it read up out of the row with it, to a thing, at ${w} by ${h}`, async () => {
      const t = await table(w, h), [scare] = t.hand as [number], [first] = t.foes as [number];
      await t.finger.down(scare, 700);
      expect([t.read(), drags.get()]).toEqual([scare, null]);
      await t.finger.to(t.over(first));
      expect([t.read(), drags.get()?.uid, t.arrow(), t.rings()]).toEqual([null, scare, 1, t.foes.length]);
      await t.finger.up();
      expect(t.played).toEqual([`play:${scare}:e${first}`]);
    }, 60_000);

  }
});

// The hand as this client lays it (the shell's ui/hand/lay.ts and row.ts, through table.tsx's layout): a hand of the
// most cards the game holds stands inside its row at every size of the grid. Up to seven stand side by side with their
// words; more lie one over the other, and every one that is covered shows its name, its picture and its noise. The card
describe("the hand's row", () => {
  /** The room of two moths on Regular, its first hand the first `n` cards of the deck as the deck lists them. */
  function withHand(n: number, deck: readonly KindKey[]): GameState {
    const s = cloneState(encounterState(game, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const p = s.screen.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.unseen];
    p.hand = all.slice(0, n).map((uid) => ({ uid, paired: false }));
    p.unseen = all.slice(n);
    return s;
  }

  /** A deck long enough for any hand the game holds: the starter and a long run of finds. */
  const DECK: readonly KindKey[] = [...STARTER, "found_you", "steel_bars", "take_cover", "jump_scare", "lean_on_it", "selfie", "bump", "creepy_mask", "turn_it_up", "unboxing", "encore", "air_horn"];

  /** The fight's page at `w` by `h`, a card of the hand taken up where `aim` names one. */
  function markupOf(s: GameState, w: number, h: number, aim: number | null = null): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
    const b = boxFor({ w, h }, "desk", client.fillsWindow);
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  }

  /** More than any hand of this game holds (it draws five a turn, and the cards that add to them add a few). */
  const HAND_MOST = 16;
  const layoutAt = (w: number, h: number) => {
    const b = boxFor({ w, h }, "desk", client.fillsWindow);
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return layoutFrom({ box: b.box, framed: framedOf(DRESS, b.box), roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] });
  };

  describe("the hand's row", () => {
    // Asked for so, 2026-12-23: up to seven side by side with their words, and more laid one over the other evenly.
    it("lies evenly inside its room, side by side with its words or the same of each card in sight, at every size of the grid", () => {
      for (const [w, h] of [...SIZE_GRID, [1728, 934]] as const) {
        const l = layoutAt(w, h);
        for (let n = 1; n <= HAND_MOST; n++) {
          const slots = l.slots(n), whole = slots.every((s) => s.inSight === s.w);
          const at = `${n} cards at ${w}x${h}`;
          expect(slots.length, at).toBe(n);
          if (n <= (w === 1024 ? 5 : 7)) expect(whole, at).toBe(true);
          expect(slots.map((s) => s.narrow), at).toEqual(slots.map(() => !whole));
          if (whole) expect(slots[0]!.w, at).toBeGreaterThanOrEqual(96);
          expect(new Set(slots.slice(0, -1).map((s) => s.inSight)).size, at).toBeLessThanOrEqual(1);
          expect(slots.at(-1)!.inSight, at).toBe(slots.at(-1)!.w);
          expect([slots[0]!.x >= 0, slots.at(-1)!.x + slots.at(-1)!.w <= l.hand.w], at).toEqual([true, true]);
        }
      }
    });
  });

  describe("a card another lies over", () => {
    /** Each covered card as drawn, up to the next card's place. */
    const strips = (m: string): readonly string[] => m.split('data-strip=""').slice(1).map((x) => x.split("data-tip-through")[0]!);

    // Regression (seen on the pages, 2026-12-22): past seven cards every card but the last lost its name.
    it("shows its name and its noise, and none of its words; the last one shows its words", () => {
      for (const [w, h] of [[1728, 934], [1440, 900], [1024, 768]] as const)
        for (const n of [8, 10, 12]) {
          const at = `${n} cards at ${w}x${h}`, s = withHand(n, DECK), m = markupOf(s, w, h), o = engine.observe(s).screen;
          if (o.view !== "encounter") throw new Error("no fight");
          const covered = strips(m);
          if (layoutAt(w, h).slots(n)[0]!.narrow) expect(covered.length, at).toBe(n - 1);
          expect([...m.matchAll(/data-strip-name="([^"]*)"/g)].map((x) => x[1]!.replaceAll("&#x27;", "'")), at).toEqual(o.hand.slice(0, covered.length).map((c) => c.name));
          for (const [i, strip] of covered.entries()) {
            const face = cardFace(o.hand[i]!.card as string) as BeastFace;
            expect(strip.includes("data-loud="), `${at}: ${face.title}'s noise`).toBe(face.loud !== null);
            expect(strip.includes("data-card-number="), `${at}: ${face.title}`).toBe(false);
          }
          expect(m.split('class="card-text"').length - 1, at).toBeGreaterThan(0);
        }
    });
  });

  // Regression (asked for, 2026-12-23): the Loud mark stood beside the name on one card and over the picture on the next, so
  // it had to be looked for on each.
  describe("a card's Loud mark", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const drawn = (el: ReactElement): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
    const wide = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
    if (!wide.ok) throw new Error("no box");
    const hand = slotOf(wide.box.size);

    // Regression (seen on Hype Man+ in the wiki, 2026-12-24): the shell reads an upgrade against the card before it by itself
    // (a reward held, the wiki), and every loud card made better wore the ring of a new number, "3" beside "3".
    it("is new on the pack's better cards only where the number is another, as the shell reads them too", () => {
      const ups = Object.keys(game.content.cards).flatMap((id) => {
        const card = cardFace(id) as BeastFace, better = upgradesOf(id, false) as BeastFace[];
        return against(card, better).map((up, i) => ({ up: up as BeastFace, before: (better[i - 1] ?? card).loud }));
      }).filter(({ up }) => up.loud !== null);
      expect(ups.filter(({ up, before }) => up.loud === before).length).toBeGreaterThan(20);
      expect(ups.filter(({ up, before }) => up.loud !== before).length).toBeGreaterThan(0);
      for (const { up, before } of ups) expect(drawn(createElement(Card, { face: up, ...hand })).includes('data-new=""'), up.title).toBe(up.loud !== before);
    });
  });

  // Regression (LN400, screen.hand-veiled, G2 r1, 2026-12-17): the frames runner opens each frame on the same page, and the
  // hand's places were kept by the room and turn alone, so `pick-hundred` (three cards in the moths' room on turn 1) kept
  // the seven slots an earlier frame of that room and turn had laid: drawn as a fan at 1024 and 1280, A Hundred Days
  // picked under its own peek. A new session (a run, a save, a frame) lays its hand afresh; an undo keeps the places.
  describe("the hand's places", () => {
    it("are laid afresh in a new session on the same room and turn, and kept through the session", () => {
      const seven = keepPlaces(null, placesKey(1, "beast_moths", 1), [1, 2, 3, 4, 5, 6, 7]);
      expect(seven.at.get(6)).toBe(5);
      const fresh = keepPlaces(seven, placesKey(2, "beast_moths", 1), [5, 1, 6]);
      expect([...fresh.at.values()].sort((a, b) => a - b)).toEqual([0, 1, 2]);
      const same = keepPlaces(seven, placesKey(1, "beast_moths", 1), [5, 1, 6]);
      expect(same.at.get(1)).toBe(0);
      expect(same.at.get(6)).toBe(5);
    });

    // Asked for so, 2026-12-23: new cards come in at the right end, and nobody else changes places.
    it("stand a card drawn in the turn at the end, and one taken back where it was", () => {
      const key = placesKey(1, "beast_rats", 1);
      let at = keepPlaces(null, key, [1, 2, 3, 4, 5]);
      at = keepPlaces(at, key, [1, 2, 4, 5]);
      expect(inRow(at, [1, 2, 4, 5], null)).toEqual([1, 2, 4, 5]);
      at = keepPlaces(at, key, [1, 2, 4, 5, 9]);
      expect(inRow(at, [9, 1, 2, 4, 5], null)).toEqual([1, 2, 4, 5, 9]);
      at = keepPlaces(at, key, [1, 2, 4, 5, 9, 3]);
      expect(inRow(at, [1, 2, 4, 5, 9, 3], null)).toEqual([1, 2, 3, 4, 5, 9]);
      // As the turn's hand is laid away each goes from where it stood.
      expect(inRow(at, [4, 9], [1, 2, 4, 5, 9])).toEqual([null, null, 4, null, 9]);
    });
  });
});

// The hand after a card has gone out of it with the mouse. Regression (`yard playable`, 2026-12-24): the row closed up half a
// second after the pointer had left it with the card, as the next one was pressed. In each of two runs of some two hundred acts
describe("a hand one card shorter", () => {
  const b = boxFor({ w: 1440, h: 900 }, "desk");
  if (!b.ok) throw new Error("no box");
  const { box } = b;

  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", () => 0);
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
  });

  /** The fight on a page that stays, and where each card of its hand lies in the row. */
  async function table(s: BeastState) {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    const Drawn = () => createElement(Fight, { model: useSnap().model as unknown as Model, box, send: (i) => void store.send(i), dress: DRESS });
    const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Drawn)));
    const model = (): Model => store.getSnapshot().model as Model;
    const hand = (): readonly number[] => encounterOf(model().obs!)!.hand.map((h) => h.uid as unknown as number);
    return { page, model, hand, /** How many cards stand up out of the row. */ raised: () => page.styles("data-up").length, lies: () => page.styles("data-tip-through").filter((x) => "translate" in x).map((x) => [x["left"], x["width"], x["translate"]]) };
  }

  // Regression (2026-12-24): SURPRISE! taken up by a click and played by a click on a foe, the mouse left where it was: the card
  // beside it came into its place in the row, and stood up with its forecast as if it were pointed at, 400 px under the pointer.
  it("reads no card once one has gone from it to a foe by two clicks, wherever the mouse is left", async () => {
    setInputKind("mouse");
    const { s, things } = foeFight([{ key: "moth" }], ["duck", "surprise", "duck", "hello"]);
    const { page, model, hand, raised } = await table(s as BeastState), uid = hand()[1]!, l = fightLayout(DRESS, model(), box)!;
    const mouse = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 0, clientX: x, clientY: y, movementX: 9, movementY: 0, timeStamp: 0, detail: 1, ...more });
    const click = async (attr: string, value: string, x: number, y: number) => {
      await page.press(attr, value, mouse(x, y, { buttons: 1, movementX: 0 }));
      await page.tells("pointerup", mouse(x, y, { movementX: 0, timeStamp: 80 }));
      await page.point(attr, value, mouse(x, y, { movementX: 0 }));
      await page.click(mouse(x, y, { movementX: 0, timeStamp: 80 }));
    };
    const on = l.hand.x + l.slots(4)[1]!.x + 30, foe = l.stands.get(thingFigure(things[0]!))!, goes = { x: foe.feet.x, y: foe.feet.y - foe.height / 2 };
    await page.move("data-card-uid", String(uid), mouse(on, l.hand.y + 40));
    expect(raised()).toBe(1);
    await click("data-card-uid", String(uid), on, l.hand.y + 40);
    expect(drags.get()).toMatchObject({ uid, carried: true });
    for (const y of [l.hand.y - 20, goes.y]) await page.tells("pointermove", mouse(goes.x, y));
    await click("data-region", "fight", goes.x, goes.y);
    expect([hand().includes(uid), hand().length, drags.get()]).toEqual([false, 3, null]);
    expect(raised()).toBe(0);
  });
});

// A card stays up under a mouse at rest while the cards beside it come and go: a browser says a leave of its own where the
// page has moved under the mouse, and that does not put the card down; the next move of the mouse elsewhere does.
describe("a mouse that stands still", () => {
  type Node = ReturnType<typeof openDocument>;
  type Told = { readonly type: string; readonly pointerType: "mouse"; readonly clientX: number; readonly clientY: number; readonly movementX: number; readonly movementY: number; readonly relatedTarget: unknown };
  const told = (type: string, x: number, y: number, by: number, to: unknown = {}): Told => ({ type, pointerType: "mouse", clientX: x, clientY: y, movementX: by, movementY: 0, relatedTarget: to });

  let hand!: Node, hovers = true, goes: (() => Promise<void>) | undefined;
  /** The card that is up, by its number, or null. */
  const up = (): string | null => {
    const it = hand.having("data-up")[0];
    return it === undefined ? null : [it, ...it.having("data-card-uid")].map((x) => x.attributes.get("data-card-uid")).find((n) => n !== undefined) ?? "one with no number";
  };
  /** What React hears on the hand's place. */
  const hears = (name: "onPointerMove" | "onPointerLeave", e: Told): Promise<void> => {
    const props = (hand as unknown as Record<string, Record<string, (e: Told) => void>>)[Object.keys(hand).find((k) => k.startsWith("__reactProps"))!]!;
    return act(async () => props[name]!(e));
  };
  const page = new EventTarget(), frames: (() => void)[] = [];
  /** What the page hears of it, and the frame after it. */
  const elsewhere = ({ type, ...e }: Told): Promise<void> => act(async () => { page.dispatchEvent(Object.assign(new Event(type), e)); for (const f of frames.splice(0)) f(); });

  beforeAll(async () => {
    const at = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!at.ok) throw new Error("no box");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(structuredClone(client.frames.scripted(null).find((f) => f.id === "fight-hand-7")!.save) as Shape["state"]);
    store.settleNow();
    const root = openDocument();
    Object.defineProperties(Object.getPrototypeOf(root), {
      closest: { value: () => null }, querySelector: { value: () => null }, querySelectorAll: { value: () => [] }, contains: { value: () => false },
      matches: { value: (q: string) => q === ":hover" && hovers },
      getBoundingClientRect: { value: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }) },
    });
    vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
    vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
    vi.stubGlobal("requestAnimationFrame", (f: () => void) => frames.push(f));
    vi.stubGlobal("cancelAnimationFrame", (n: number) => void (frames[n - 1] = () => {}));
    const { createRoot } = await import("react-dom/client");
    const drawn = createRoot(root as never);
    await act(async () => drawn.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box })))));
    hand = root.having("data-zone").find((z) => z.attributes.get("data-zone") === "hand")!;
    goes = () => act(async () => drawn.unmount());
  }, 120_000);
  afterAll(async () => {
    await goes?.();
    vi.unstubAllGlobals();
  });

  it("keeps the card up under a mouse at rest, and lets it down as the mouse goes", async () => {
    const x = 864, y = 860;
    expect([hand.having("data-card-uid").length, up()]).toEqual([7, null]);
    await hears("onPointerMove", told("pointermove", x, y, 4));
    const card = up();
    expect(card).not.toBeNull();
    // A card is drawn: its place glides from under the mouse, which is not on the hand for a moment.
    hovers = false;
    await hears("onPointerLeave", told("pointerleave", x, y, 0));
    expect(up()).toBe(card);
    await elsewhere(told("pointermove", x + 3, y - 300, 3));
    expect(up()).toBeNull();

    hovers = true;
    await hears("onPointerMove", told("pointermove", x, y, -3));
    expect(up()).toBe(card);
    await hears("onPointerLeave", told("pointerleave", x, 940, 0, null));
    expect(up(), "gone out of the window").toBeNull();
  });
});

// The numbers on the cards of the hand (as asked, 2026-12-24): each is what lands, a trophy's in it, in the colour of more
// or of less than the card prints; and while a thing is pointed at, what lands on that thing (engine.tsx `pointedAt`).
describe("the words of a pointed card", () => {
  const HAND: readonly KindKey[] = ["surprise", "selfie", "hello", "put_up_bars", "unboxing"];

  /** Two things that ask nothing with these cards in the hand, and three Chills on the second of them. */
  function fight(trophies: readonly TrophyKey[] = []): FoeFight {
    const f = foeFight(["monitor", "monitor"], HAND, { trophies });
    return { ...f, s: edit(f.s, (_es, c) => void (famOf(c, "dread").creep[String(f.things[1])] = { "-1": 3 }), f.game) };
  }
  const cardAt = (o: BeastObs, f: FoeFight, k: KindKey) => encounterOf(o)!.hand.find((c) => (c.uid as unknown as number) === (f.hand[HAND.indexOf(k)] as unknown as number))!;
  /** The first number in a card's words. */
  const says = (o: BeastObs, f: FoeFight, k: KindKey): number => Number(/\d+/.exec(cardAt(o, f, k).text)![0]);
  const fright = (o: BeastObs, uid: number): number => ((t) => t.fright + t.panic)(cageOf(o)!.things.find((t) => t.uid === uid)!);

  describe("the numbers on the cards of the hand", () => {
    it("while a thing is pointed at are what lands on that thing, on the cards he can aim there, and go back when it is left", () => {
      const f = fight(), s = f.s as BeastState, o = engine.observe(s), on = f.things[1] as unknown as number, bare = f.things[0] as unknown as number;
      const at = pointedAt(o, on);
      expect([says(o, f, "surprise"), says(at, f, "surprise")]).toEqual([6, 9]);
      for (const k of ["surprise", "selfie"] as const) {
        const key = o.legal.map((l) => l.key as string).find((x) => x.startsWith(`play:${cardAt(o, f, k).uid}`) && (x.endsWith(`:e${on}`) || !x.includes(":e")))!;
        const after = engine.step(s, key as ActionKey);
        if (!after.ok) throw new Error(after.reason);
        expect([k, says(at, f, k)]).toEqual([k, fright(engine.observe(after.state), on) - fright(o, on)]);
      }
      expect(cardAt(at, f, "put_up_bars").text).toBe(cardAt(o, f, "put_up_bars").text);
      // On the one with nothing on it, and with none pointed at, the hand reads as it did.
      expect(HAND.map((k) => cardAt(pointedAt(o, bare), f, k).text)).toEqual(HAND.map((k) => cardAt(o, f, k).text));
      expect(pointedAt(o, null)).toBe(o);
      // Nor is he a thing of the room: with the pointer on himself the hand reads as it did.
      expect(pointedAt(o, HIM)).toBe(o);
    });

    // Regression (two players by mouse, 2026-12-25): a card for the whole room is let go over the cage, and there it said "Frighten every loose thing 2" where it landed 4.
    it("of a card for every loose thing are the same wherever he points", () => {
      const f = foeFight([{ key: "monitor", in: true }, "monitor", "monitor"], ["hello", "conga_line", "surprise"], { bars: 40 }), g = { ...f, s: edit(f.s, (_es, c) => void (famOf(c, "dread").creep[String(f.things[2])] = { "-1": 3 }), f.game) };
      const o = engine.observe(g.s as BeastState), words = (x: BeastObs) => encounterOf(x)!.hand.slice(0, 2).map((c) => c.text);
      for (const on of [...f.things.map(Number), HIM]) expect(words(pointedAt(o, on)), String(on)).toEqual(words(o));
      // The one in the cage can't be aimed at, so an aimed card says nothing of it either.
      expect(encounterOf(pointedAt(o, Number(f.things[0])))!.hand[2]!.text).toBe(encounterOf(o)!.hand[2]!.text);
    });
  });
});

// A card in the air that rests over a thing it can't go to says why in one line, before it is let go (2026-12-24, as
// asked: "Pointed at, it says why in one line").
describe("a card with nobody to take it", () => {
  // The Hall Monitor asks 12, and the Thousand Eyes, frightened by 20, ask 3.
  const fight = foeFight(["monitor", { key: "eyes", fright: 20 }], ["pay_you_to_get_in", "duck"], { before: (es) => void (es.run.gold = 8) });
  const [dear, takes] = fight.things as readonly number[], card = fight.hand[0] as unknown as number;
  /** The card held over a place for as long as `ms`. */
  const rests = (over: number | null, ms: number): Promise<void> =>
    act(async () => {
      drags.set({ uid: card, from: "hand", x: 700, y: 300, grab: { x: 0, y: 0 }, w: 120, h: 170, over: over === null ? null : DROP.thing(over), aims: true });
      await new Promise((r) => setTimeout(r, ms));
    });

  beforeAll(async () => {
    const at = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!at.ok) throw new Error("no box");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(fight.s as Shape["state"]);
    store.settleNow();
    const root = openDocument(), page = new EventTarget();
    Object.defineProperties(Object.getPrototypeOf(root), {
      closest: { value: () => null }, querySelector: { value: () => null }, querySelectorAll: { value: () => [] }, contains: { value: () => false }, matches: { value: () => false },
      getBoundingClientRect: { value: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }) },
    });
    vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
    vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
    vi.stubGlobal("requestAnimationFrame", () => 0);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const { createRoot } = await import("react-dom/client");
    const drawn = createRoot(root as never);
    await act(async () => drawn.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box })))));
    goes = () => act(async () => drawn.unmount());
  }, 120_000);
  afterAll(async () => {
    drags.set(null);
    refusals.clear();
    await goes?.();
    vi.unstubAllGlobals();
  });

  it("says what the thing asks once the card rests over it, and nothing over one that takes it or as it goes by", async () => {
    await rests(null, 20);
    await rests(takes!, 400);
    await rests(dear!, 20);
    await rests(null, 400);
    expect(refusals.get()).toBeNull();
    await rests(dear!, 400);
    expect(refusals.get()?.why).toBe("It asks 12 prize money, and you have 8.");
  });
});

// The phone's parts as data (the YARD kit, beast stage 2, mender round 1, 2026-12-19): a hold read from the whole page's
// pointer events, a sheet's ground, a thing's chips and what its column lists, the discard pile's words and a past
describe("the parts of a phone's fight", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** A pointer event of pointer `id` at (x, y), `after` ms from now by its own stamp, as the window hears it. */
  const pointer = (type: string, id: number, x: number, y: number, after = 0): Event => Object.defineProperty(Object.assign(new Event(type), { pointerId: id, clientX: x, clientY: y }), "timeStamp", { value: performance.now() + after });

  describe("a finger held on a hand card reads it while it is down", () => {
    const over = (_x: number, y: number) => y > 280;
    const reads = (then: (page: EventTarget, cancel: () => void) => void): readonly string[] => {
      vi.useFakeTimers();
      const page = new EventTarget();
      const said: string[] = [];
      const cancel = holdReads(page, { pointerId: 7, clientX: 100, clientY: 300, timeStamp: performance.now() }, 10, 400, over, { show: () => said.push("shown"), done: (stood) => said.push(stood ? "done" : "never stood") });
      then(page, cancel);
      vi.advanceTimersByTime(1000);
      return said;
    };
    const stand = () => vi.advanceTimersByTime(500);

    // Regression (2026-12-23): a finger that strayed 7 px as it stood had lifted the card, and slid away it played the card
    // unseen behind the sheet its hold had opened.
    it("plays nothing when a finger that strayed as it stood slides off the card", () => {
      vi.useFakeTimers();
      const page = new EventTarget();
      vi.stubGlobal("window", page);
      vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] as never[] }));
      const dropped = vi.fn(() => "taken" as const);
      const press = { pointerId: 7, clientX: 100, clientY: 300, timeStamp: performance.now() };
      const pick = () => startDrag({ uid: 9, from: "hand", event: { ...press, button: 0, isPrimary: true, pointerType: "touch", target: null }, card: { x: 80, y: 180, w: 84, h: 119 }, blocked: () => false, over: () => "stage", onDrop: dropped });
      const hold = () => holdReads(page, { ...press, timeStamp: performance.now() }, 10, 400, over, { show: () => {}, done: () => {} });
      const slide = (first: readonly [number, number]) => {
        page.dispatchEvent(pointer("pointermove", 7, ...first));
        vi.advanceTimersByTime(500);
        page.dispatchEvent(pointer("pointermove", 7, 120, 150));
        page.dispatchEvent(pointer("pointerup", 7, 120, 150));
      };
      for (const first of [[105, 295], [100, 300]] as const) {
        dropped.mockClear();
        pick();
        slide(first);
        expect(dropped, "a drag no hold reads is dropped where it is let go").toHaveBeenCalledTimes(1);
        hold();
        pick();
        slide(first);
        expect(dropped).toHaveBeenCalledTimes(1);
      }
      // The same drag begun in time, its first move heard after the hold's timer behind a busy page.
      dropped.mockClear();
      hold();
      pick();
      vi.advanceTimersByTime(500);
      page.dispatchEvent(pointer("pointermove", 7, 110, 250, -400));
      page.dispatchEvent(pointer("pointerup", 7, 120, 150));
      expect(dropped, "a quick drag heard late").toHaveBeenCalledTimes(1);
    });

    // Regression (played by finger, 2026-12-23): a tap that puts the picked card back, heard late, left its page over the fight.
    it("opens the picked card's page for a finger that stood, and leaves none open for a tap heard late", () => {
      const opens = (after: number): readonly string[] => {
        vi.useFakeTimers();
        const page = new EventTarget(), said: string[] = [];
        holdReads(page, { pointerId: 7, clientX: 100, clientY: 300, timeStamp: performance.now() }, 10, 400, over, opensPage(() => said.push("open"), () => said.push("shut")));
        stand();
        page.dispatchEvent(pointer("pointerup", 7, 100, 300, after));
        return said;
      };
      expect(opens(0)).toEqual(["open"]);
      expect(opens(-400)).toEqual(["open", "shut"]);
    });
  });

  describe("a thing's chips on a phone", () => {
    const chair: CageThing = { uid: 1, name: "Researcher", cls: "safe", nerve: 8, fright: 2, panic: 0, push: 3, inCage: false, out: 0, marks: [MARKS.hiding, MARKS.spooked], family: [] };

    // As asked (2026-12-23): a finger held on a sign explains that sign. Regression (played by finger that day): whichever
    // sign was held, the thing's column told them all, 160 words over the whole height of the phone.
    it("reads the one sign under a finger, a finger's width round a small one, and none beside them", () => {
      const sign = (title: string, x: number, y: number, w: number, h: number) => ({ row: { title, line: "" }, at: { x, y, w, h } });
      const line = sign("Fright", 100, 300, 80, 44), push = sign("Push", 150, 310, 28, 20), over = sign("Block", 104, 270, 24, 18);
      const at = (x: number, y: number) => signAt([line, push, over], { x, y })?.title ?? null;
      expect([at(110, 320), at(160, 320), at(116, 279)]).toEqual(["Fright", "Push", "Block"]);
      expect([at(96, 279), at(116, 262)]).toEqual(["Block", "Block"]);
      expect([at(140, 200), at(90, 200)]).toEqual([null, null]);
    });
  });
});

// A sheet a finger opens over a page between fights belongs to the step it was opened on (phone/sheet.ts). Regression
// (beast-wiki verify r2, 2026-12-20): a reward of two card picks opened its second pick with the first pick's sheet up,
// since both picks number their cards from 1000: its TAKE stood where the last TAKE was, so a second tap took a card the
// player never chose, and SKIP was covered.
describe("the sheet of a pick", () => {
  /**
   * A card pick's page as the reward reads it (views.tsx `rewardParts`: the reward's choice and the legal takes), each pick
   * a new observation as each step of the game makes one, its cards numbered from 1000 as every pick's are.
   */
  function pick(options: readonly string[]): Model {
    const faces = options.map((card) => ({ card, name: card, type: "skill", rarity: "common", cost: 1, symbols: [], upgraded: false, tier: 0, text: "", upgrade: null }));
    const obs = { screen: { view: "reward", choice: { choice: "card", options: faces, take: null } } } as unknown as BeastObs;
    const legal = options.map((card) => ({ key: `takeCard:${card}`, action: { t: "takeCard", card } }));
    return { obs, shown: null, legal } as unknown as Model;
  }

  describe("a sheet over a page between fights", () => {
    it("is shut on the reward's next pick, though a card of it stands at the uid the sheet was opened on", () => {
      const first = pick(["beast_dont_flinch", "beast_reaction_shot"]);
      const second = pick(["beast_encore", "beast_air_horn"]);
      const open: SheetOpen<number> = { what: rewardParts(first).cards[0]!.uid, on: first.obs };
      // The second pick does hold a card at that uid: a sheet read by its uid alone would open on it.
      expect(rewardParts(second).cards.map((c) => c.uid)).toContain(open.what);
      const shown = rewardParts(second).cards.find((c) => c.uid === sheetNow(open, second.obs)) ?? null;
      expect(shown).toBeNull();
    });
  });
});

// The cards round's part 2d on the page (2026-12-22): a dare on bars to spare is seen as bars and "or fewer"; the bars a
// won dare leaves are up on the next fight's first turn (the bar between fights: run-pages.test.tsx); a card whose Loud its
// own count makes wears that Loud; the prompt of Down the Chute says how loud it is with the cards given so far; and The
// Bodyguards' Block lands with the Hype that brings it.
describe("a card's number", () => {
  const encOf = (s: GameState) => {
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    return s.screen.enc;
  };

  /** A room of the pack, by its key, with these cards in the hand. */
  function room(hand: readonly Card[], key = "pair", relics: readonly TrophyKey[] = []): BeastState {
    const deck = hand.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier }));
    return encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck, relics: relics.map(trophyId), flags: [], hp: 70 }, 1) as BeastState;
  }
  const uidOf = (s: BeastState, k: KindKey): number => encOf(s).piles.hand.map((h) => h.uid as unknown as number).find((u) => s.run.deck[u as never]!.card === kindId(k))!;

  function press(s: BeastState, k: string): BeastState {
    const r = engine.step(s, k as ActionKey);
    if (!r.ok) throw new Error(`${k}: ${r.reason}`);
    return r.state;
  }

  describe("how loud a card is now", () => {
    // Regression (a first-time player, 2026-12-22): under Second Camera the horn said 1 beside words of Loud 2, and a quiet
    // aimed card that lands 1 had no horn.
    it.each<{ readonly by: string; readonly relics?: readonly TrophyKey[]; readonly first?: readonly Card[]; readonly card: Card; readonly loud: number }>([
      { by: "nothing", card: ["surprise", 1], loud: 1 },
      { by: "Second Camera", relics: ["second_camera"], card: ["surprise", 1], loud: 2 },
      { by: "Second Camera, on a quiet card", relics: ["second_camera"], card: ["selfie", 0], loud: 1 },
      { by: "The Bullhorn", relics: ["bullhorn"], card: ["encore", 0], loud: 4 },
      { by: "The Bullhorn, on a card of Loud 1", relics: ["bullhorn"], card: ["surprise", 0], loud: 2 },
      { by: "Indoor Voice", relics: ["indoor"], card: ["surprise", 1], loud: 0 },
      { by: "Turn It Up", first: [["eleven", 0]], card: ["surprise", 1], loud: 4 },
      { by: "Superfan", first: [["superfan", 0]], card: ["hype_man", 0], loud: 9 },
      { by: "Quiet on Set!", first: [["quiet_set", 0]], card: ["encore", 0], loud: 0 },
    ])("the horn, the words and the noise are one number: $by", ({ relics = [], first = [], card, loud }) => {
      let s = room([...first, card, ["duck", 0], ["duck", 0]], "pair", relics);
      for (const [k] of first) s = press(s, `play:${uidOf(s, k)}`);
      const [k, tier] = card;
      const o = engine.observe(s);
      const seen = encounterOf(o)!.hand.find((h) => (h.uid as unknown as number) === uidOf(s, k))!;
      const shown = /Loud (\d+)(?: \((\d+|quiet) now\))?|quiet \(Loud (\d+) now\)/.exec(seen.text);
      const words = shown === null ? 0 : shown[2] === "quiet" ? 0 : Number(shown[2] ?? shown[1] ?? shown[3]);
      // Played on the first thing, so the second hears its noise and nothing else.
      const key = o.legal.map((l) => l.key as string).find((x) => x.startsWith(`play:${uidOf(s, k)}`))!;
      const heard = (x: BeastState): number => cageOf(engine.observe(x))!.things[1]!.fright;
      const landed = heard(press(s, key)) - heard(s);
      expect({ horn: loudNow(o, { card: kindId(k), tier, uid: uidOf(s, k) } as never) ?? 0, words, landed }).toEqual({ horn: loud, words: loud, landed: loud });
    });
  });
});

// END TURN pressed twice (cage.tsx `endGate`, `endKeyStale`): a second press queued behind the engine's step of the
// first is dropped by its event's time against when that step came back, never by a wall clock, so a press made after
describe("two quick presses on END TURN", () => {
  /** The moths' room with ten Surprises, his health full. */
  function moths(): GameState {
    const deck = Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false }));
    return encounterState(asItWas(game), { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
  }

  function storeAt(state: GameState): Store<Shape> {
    const st = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    st.setSettings({ speed: "instant" });
    st.loadFixture(state as Shape["state"]);
    st.settleNow();
    return st;
  }

  const turnOf = (st: Store<Shape>): number => (st.obs()!.screen as unknown as { readonly turn: number }).turn;
  const endKey = (st: Store<Shape>): string => {
    const end = st.obs()!.legal.find((l) => l.action.t === "endTurn" && (l.action as { readonly payload?: unknown }).payload === "press");
    if (end === undefined) throw new Error("END TURN is not offered");
    return end.key;
  };

  /** The button a press lands on: END TURN, an action's control. */
  const onEnd = { closest: (sel: string) => (sel === "[data-action-key]" ? {} : null) } as unknown as EventTarget;

  describe("END TURN pressed twice", () => {
    // Regression (wave 1, the shell-touch verifier, 2026-12-19): a double tap on END TURN ended two turns. The engine's
    // step of the first tap holds the page (the store's `press` runs it before it returns), the second tap waits behind
    // it, and when it lands the new turn's END TURN stands under it and takes it.
    it("ends one turn when the second press was made while the first was being taken", () => {
      const st = storeAt(moths());
      const clock = { t: 0 };
      const gate = endGate(() => clock.t);
      const first = turnOf(st);
      /** A tap on END TURN at `timeStamp`, through the gate as the page's handlers run it; the step takes `stall` ms. */
      const tap = (timeStamp: number, stall: number): boolean => {
        let dropped = false;
        gate.onClickCapture({ timeStamp, preventDefault: () => void (dropped = true), stopPropagation: () => undefined });
        if (dropped) return false;
        clock.t = Math.max(clock.t, timeStamp);
        expect(st.send({ kind: "act", key: endKey(st) as never })).toBeNull();
        // The step's replay played out by the time the finger comes back (a press during it would only skip it).
        st.settleNow();
        clock.t += stall;
        gate.onClick({ target: onEnd });
        return true;
      };
      expect(tap(1000, 3000)).toBe(true);
      expect(turnOf(st)).toBe(first + 1);
      // The second tap of the pair, 100 ms after the first, reaches the page when the step is done.
      expect(tap(1100, 3000)).toBe(false);
      expect(turnOf(st)).toBe(first + 1);
      // A tap made after the new turn came back ends it.
      expect(tap(4100, 3000)).toBe(true);
      expect(turnOf(st)).toBe(first + 2);
    });

    // Regression (the phone unit's second player, 2026-12-19): a tap that landed during the foe's replay skipped the replay,
    // and its click, arriving after the replay was done, ended the turn that had just begun.
    it("drops a tap whose press began during the foe's replay, though its click comes on his turn, and takes one begun on it", () => {
      let live = false;
      const gate = endGate(() => 0, () => live);
      const click = (timeStamp: number): boolean => {
        let dropped = false;
        gate.onClickCapture({ timeStamp, preventDefault: () => void (dropped = true), stopPropagation: () => undefined });
        return dropped;
      };
      gate.onPointerDownCapture({ timeStamp: 1e12 });
      live = true;
      expect(click(1e12 + 80)).toBe(true);
      gate.onPointerDownCapture({ timeStamp: 1e12 + 500 });
      expect(click(1e12 + 580)).toBe(false);
      // A click with no press before it (the keys, a screen reader) is taken.
      expect(click(1e12 + 900)).toBe(false);
    });
  });
});

// LN731 (owner, 2026-12-21), the check LN739 gives the acts round: "inconsistency in loudness ... Sometimes you want to
// play cards and you don't want to put people in the pen." Loud and Quiet each do one job a player can say in a
// sentence, and a card held shows, before the play, what its noise will do now: each thing it sends into the cage is
// marked on its line (cage.tsx `ThingLine`, "Runs into your cage"), and the play does just that (turn.tsx `previewsOf`).
// Held over the whole pack, at either face, with every D-Class one point from its nerve, so that any noise at all
// shows. This round changes no card's upgrade (LN732 to LN735 are the tuning stages').
describe("a Loud card", () => {
  describe("Loud and Quiet (LN731)", () => {
    it("each do one job, said in one sentence", () => {
      const kw = client.words.keywords!;
      for (const [word, line] of [["Loud", kw["Loud"]!], ["Quiet", kw["Quiet"]!]] as const) {
        // One sentence: one full stop, at its end.
        expect(line.match(/[.!?]/g), word).toEqual(["."]);
        expect(line.endsWith("."), word).toBe(true);
        // Its one job is Fright: it names no other number of the game.
        expect(line, word).toMatch(/\bfright/i);
        expect(line, word).not.toMatch(/\b(Hype|Block|bars?|draws?|health|prize|push|panic)\b/i);
      }
    });
  });
});

// Settings, TEXT: at every step of it the wordiest card stands whole.
// A promise of the game (as asked, 2026-12-25): the words of a hand are as much larger as the player asks for, as far as its
// wordiest card still says all it says at the normal size and keeps at least half of its picture, and all cards of a hand
// have them at one size. Held for every card of the game, each made better, dealt five at a time.
describe("the words of a card as large as they go", () => {
  const HAND = 5;
  const CARDS = (Object.keys(game.content.cards) as CardId[]).filter((id) => cardFace(id) !== null);
  const HANDS = Array.from({ length: Math.ceil(CARDS.length / HAND) }, (_, i) => Array.from({ length: HAND }, (_, j) => CARDS[(i * HAND + j) % CARDS.length]!));

  /** The hand's cards on the page of a player who has TEXT at `text`: the size of each one's words, and how high its picture is drawn over them, null where they do not stand whole. */
  function handAt(cards: readonly CardId[], text: TextSize) {
    const deck = cards.map((card) => ({ card, upgraded: true, tier: 1 }));
    const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ text });
    store.loadFixture(encounterState(game, { caseId: pieceCaseId({ key: "drain" }), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1) as unknown as BeastState);
    store.settleNow();
    const fits = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!fits.ok) throw new Error(fits.reason);
    drawn.length = 0;
    renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: fits.box }, createElement(Page, { box: fits.box }))));
    return (drawn as Drawn[]).filter((c) => c.zone === "hand").map((c) => {
      const { name, words, row = name } = c.reads as Sizes;
      return { name: c.face.title, words, picture: pictureHigh(saidBy(c.face), c.w, c.h, words, row) };
    });
  }

  it("at every step of TEXT the wordiest card stands whole", () => {
    let grew = 0;
    for (const cards of HANDS) {
      const normal = handAt(cards, "normal");
      expect(normal.length, cards.join()).toBe(HAND);
      for (const text of ["large", "largest"] as const) {
        const hand = handAt(cards, text);
        const broken = hand.filter((c, i) => c.words !== hand[0]!.words || c.picture === null || 2 * c.picture < normal[i]!.picture!);
        expect(broken, `${cards.join()}, ${text}`).toEqual([]);
        if (hand[0]!.words > normal[0]!.words) grew++;
      }
    }
    expect(grew, "hands that have their words larger").toBeGreaterThan(HANDS.length);
  });
});
