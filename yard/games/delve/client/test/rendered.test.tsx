// Delve's pages as the shell renders them (T7 r1 fixer, 2026-12-09): what a page must draw that no check reads. The
// verifier's breaks of the slice (results/T7/r1/p0/verifier.md, finding 1) removed each of these from the page and passed
// every test, loop and check: the statuses under their owners, in the game's words (M27, M28: screen.glyphs reads only
// the chips that are drawn); the front foe's mark (M20); the ore on the run bar (M41); and the ending's way back to the
// title (M42). Each page is rendered to markup through the shell's own Page, over delve's client, from a state the
// engine or a scripted frame reaches. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/rendered.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Statuses } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { look } from "../art.tsx";
import { engine } from "../engine.tsx";
import { script } from "../facts.tsx";
import { courseOf, digForecast, faceLine } from "../table.tsx";
import { forgeOffers } from "../views.tsx";
import { blockWords } from "../course.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { CONTROL, HERO, KEY, VALUE, foeFigure } from "../shape.tsx";

/** A store's page, rendered at a window size. */
function renderStore(store: Store<Shape>, w = 1440, h = 900): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The page a state opens on, rendered at a window size. */
function render(state: DelveState, w = 1440, h = 900): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  return renderStore(store, w, h);
}

/** The opening tags in markup that carry every attribute given. */
const tagsWith = (markup: string, attrs: Readonly<Record<string, string>>): string[] =>
  [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => t.includes(`${k}="${v}"`)));

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

const firstFight = (): DelveState => engine.newRun({ seed: 1, difficulty: "regular", variant: null }, engine.profiles.fresh);

const frame = (id: string): DelveState => {
  const f = script(null).frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};

describe("the fight page", () => {
  it("draws each status under its owner, worded by the game's note (M26, M27, M28)", () => {
    const s = firstFight();
    if (s.inner.screen.screen !== "encounter") throw new Error("the run does not open on a fight");
    const enc = s.inner.screen.enc;
    const foe = enc.enemies[0]!;
    const plus = (st: Statuses, id: string, n: number): Statuses => ({ ...st, [id]: n }) as Statuses;
    const withStatuses: DelveState = {
      ...s,
      inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, player: { ...enc.player, statuses: plus(enc.player.statuses, "rise", 1) }, enemies: enc.enemies.map((e) => (e.uid === foe.uid ? { ...e, statuses: plus(e.statuses, "ravenous", 3) } : e)) } } },
    };
    const page = render(withStatuses);
    const note = (id: string): string => game.statuses!.find((d) => d.id === id)!.note ?? id;
    const hero = tagsWith(page, { "data-status-of": HERO, "data-status": "rise" });
    expect(hero).toHaveLength(1);
    expect(hero[0]).toContain(html(note("rise")));
    const theirs = tagsWith(page, { "data-status-of": foeFigure(foe.uid as unknown as number), "data-status": "ravenous" });
    expect(theirs).toHaveLength(1);
    expect(theirs[0]).toContain(html(note("ravenous")));
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-first-timer F11): a drag begun between two hand cards selected the page's words.
  it("lets no drag select its words", () => {
    expect(tagsWith(render(firstFight()), { "data-region": "fight" })[0]).toContain("user-select:none");
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-rules 10): the figures on the stage had no tooltip; only their plates did.
  it("gives Wren and each foe a hover over the figure, naming it", () => {
    const s = firstFight();
    const page = render(s);
    expect(tagsWith(page, { "data-figure-tip": HERO, "data-tip": "Wren" })).toHaveLength(1);
    for (const e of s.inner.screen.screen === "encounter" ? s.inner.screen.enc.enemies : []) {
      const name = game.content.enemies[e.enemy]!.name;
      expect(tagsWith(page, { "data-figure-tip": foeFigure(e.uid as unknown as number), "data-tip": html(name) }), name).toHaveLength(1);
    }
  });

  it("marks the front foe (M20)", () => {
    const s = firstFight();
    const o = engine.observe(s);
    const front = o.turn!.course.foes.find((f) => f.front)!;
    const page = render(s);
    const marks = page.split(`data-marks-of="${foeFigure(front.uid)}"`)[1]!.split("</div>")[0]!;
    expect(marks).toContain('data-glyph="front"');
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-screen 1 and 6, looker-rules 8, looker-first-timer F5): a foe's marks stood beside
  // its intent over its head, where three foes' heads ran together at 1024 by 768 and "snaps back 6" read as a second
  // hit. They stand in its plate, under its health (L74: a status is a chip under its owner).
  it("draws each foe's marks inside its plate, under its health", () => {
    const s = firstFight();
    const page = render(s, 1024, 768);
    const box = (tag: string) => {
      const n = (k: string) => Number(new RegExp(`${k}:(-?[\\d.]+)px`).exec(tag)?.[1]);
      return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
    };
    const enc = s.inner.screen.screen === "encounter" ? s.inner.screen.enc : null;
    for (const e of enc!.enemies) {
      const fig = foeFigure(e.uid as unknown as number);
      const plate = box(tagsWith(page, { "data-plate-of": fig })[0]!);
      const marks = box(tagsWith(page, { "data-marks-of": fig })[0]!);
      expect(marks.x, fig).toBeGreaterThanOrEqual(plate.x);
      expect(marks.x + marks.w, fig).toBeLessThanOrEqual(plate.x + plate.w);
      expect(marks.y, fig).toBeGreaterThanOrEqual(plate.y + 24);
      expect(marks.y + marks.h, fig).toBeLessThanOrEqual(plate.y + plate.h);
    }
  });
});

describe("the fight page's controls", () => {
  /** The first fight with its first lay made. */
  const laid = () => {
    const s = firstFight();
    const lay = engine.observe(s).legal.find((l) => l.action.t === "lay")!;
    const r = engine.step(s, lay.key);
    if (!r.ok) throw new Error(r.reason);
    return { s: r.state, card: (lay.action as { readonly card: number }).card };
  };

  // Held by the frames runner too (the verifier's M33, M34), but no loop runs that on every change of the client.
  it("draws Work as its control, and a laid card as its lift (M04, M33, M34)", () => {
    const { s, card } = laid();
    const page = render(s);
    expect(tagsWith(page, { "data-action-key": KEY.work, "data-control": CONTROL.work })).toHaveLength(1);
    expect(tagsWith(page, { "data-action-key": KEY.lift(card) })).toHaveLength(1);
  });

  // T7 r1 fixer, 2026-12-09 (the integrator's finding 1, L57): five or six card pictures in a row on the course made the
  // composed fights busier than the screens the owner accepted, at every width in the Salt and the Noon Hall. A laid
  // card shows its glyph in its window; the hand keeps the pictures.
  it("draws a laid card with its glyph in its window, and the same card in the hand with its picture", () => {
    const s = firstFight();
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const pictured = hand.find((h) => look.cardArt(h.card) !== null && o.legal.some((l) => l.action.t === "lay" && l.action.card === (h.uid as unknown as number)));
    expect(pictured).toBeDefined();
    const uid = pictured!.uid as unknown as number;
    const card = (page: string, zone: string): string => {
      const at = page.search(new RegExp(`<div class="card"[^>]*data-card-uid="${uid}"[^>]*data-card-zone="${zone}"`));
      expect(at, zone).toBeGreaterThanOrEqual(0);
      return page.slice(at, page.indexOf('<div class="card"', at + 1) === -1 ? undefined : page.indexOf('<div class="card"', at + 1));
    };
    expect(card(render(s), "hand")).toContain("data-art=");
    const lay = o.legal.find((l) => l.action.t === "lay" && l.action.card === uid)!;
    const r = engine.step(s, lay.key);
    if (!r.ok) throw new Error(r.reason);
    const onBlock = card(render(r.state), `block:${(lay.action as { readonly at: number }).at}`);
    expect(onBlock).not.toContain("data-art=");
    expect(onBlock).toContain("data-glyph=");
  });

  it("tags each foe the Work as laid would change with what it leaves (M44)", () => {
    const { s } = laid();
    const after = engine.observe(s).turn!.after;
    const page = render(s);
    const changed = after.foes.filter((f) => !f.down);
    for (const f of changed) {
      const shown = new RegExp(`data-value-of="${VALUE.afterHp(foeFigure(f.uid))}">(\\d+)<`).exec(page);
      if (shown !== null) expect(Number(shown[1])).toBe(f.hp);
    }
    expect(changed.some((f) => page.includes(`data-value-of="${VALUE.afterHp(foeFigure(f.uid))}"`))).toBe(true);
  });
});

describe("the course's marks before Work", () => {
  /** The first fight on the first seed from 1 whose opening hand holds a card `pick` chooses, with the state and its uid. */
  function opening(pick: (d: NonNullable<ReturnType<typeof cardData>>) => boolean): { readonly s: DelveState; readonly uid: number } {
    for (let seed = 1; seed < 60; seed++) {
      const s = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
      const o = engine.observe(s);
      const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
      const h = hand.find((x) => {
        const d = cardData(game, x.card);
        return d !== null && pick(d);
      });
      if (h !== undefined) return { s, uid: h.uid as unknown as number };
    }
    throw new Error("no opening hand holds such a card");
  }
  const lay = (s: DelveState, uid: number, at: number): DelveState => {
    const r = engine.step(s, KEY.lay(uid, at));
    if (!r.ok) throw new Error(`lay ${uid} on ${at}: ${r.reason}`);
    return r.state;
  };
  /** The forecast's row over block `at`, as markup. */
  const marksAt = (page: string, at: number): string => {
    const i = page.indexOf(`data-marks-at="${at}"`);
    expect(i, `marks over block ${at + 1}`).toBeGreaterThanOrEqual(0);
    return page.slice(i, page.indexOf('data-marks-at="', i + 1) === -1 ? i + 4000 : page.indexOf('data-marks-at="', i + 1));
  };

  // T7 r1 p1 fixer, 2026-12-09 (looker-rules 3, looker-first-timer F2): what a dig would take and the seam's ore were drawn
  // inside the face's block, under the card laid on it, so nothing on screen said what the dig takes (2.3).
  it.each([
    ["a Pick", (d: NonNullable<ReturnType<typeof cardData>>) => d.digs === 1],
    ["a Mattock, whose dig wakes something", (d: NonNullable<ReturnType<typeof cardData>>) => (d.digs ?? 0) > 1],
  ])("says over the seam's face what the card laid there digs: %s", (_, pick) => {
    const { s, uid } = opening(pick);
    const o = engine.observe(s);
    const face = o.turn!.course.blocks.find((b) => b.face)!.at;
    const width = o.turn!.widths[uid] ?? 1;
    const laid = lay(s, uid, face - width + 1);
    const took = digForecast(engine.observe(laid));
    expect(took).not.toBeNull();
    const row = marksAt(render(laid), face);
    expect(row).toContain(`aria-label="Digs ${took} ore.`);
    // What the dig wakes stands beside it, at the face it is paid at (looker-first-timer F2).
    expect(row.includes('data-glyph="noise"')).toBe(engine.observe(laid).turn!.after.noise?.owed != null);
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-rules 4): a word for the next card with nothing next does nothing, "and the block
  // says so before Work" (2.4); only the Work's lines said it.
  it("says over a block when its card's word for the next block finds nothing there", () => {
    const { s, uid } = opening((d) => d.ops.some((op) => (op.op === "tier" || op.op === "twice") && op.at === "next"));
    const laid = lay(s, uid, 0);
    expect(engine.observe(laid).turn!.idle).toEqual([{ at: 0, uid, why: "nothing" }]);
    expect(marksAt(render(laid), 0)).toContain('data-glyph="idle"');
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-rules 9, looker-first-timer F6): a laid card raised by the row read its own tier's
  // numbers, so Drive Home after a Cairn said 5 +5 where it would strike for 8 +8.
  it("draws a laid card the row raises at the tier it fires at", () => {
    const { s, uid } = opening((d) => d.ops.some((op) => op.op === "tier" && op.at === "next"));
    const raised = lay(s, uid, 0);
    const o = engine.observe(raised);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const hitter = hand.find((h) => (h.uid as unknown as number) !== uid && cardData(game, h.card)?.ops.some((op) => op.op === "hit") === true && o.legal.some((l) => l.key === KEY.lay(h.uid as unknown as number, 1)));
    expect(hitter).toBeDefined();
    const two = lay(raised, hitter!.uid as unknown as number, 1);
    const fire = engine.observe(two).turn!.fires.find((f) => f.uid === (hitter!.uid as unknown as number))!;
    expect(fire.tier).toBeGreaterThan(hitter!.tier);
    const page = render(two);
    const at = page.search(new RegExp(`<div class="card"[^>]*data-card-uid="${hitter!.uid}"[^>]*data-card-zone="block:1"`));
    expect(at).toBeGreaterThanOrEqual(0);
    const text = page.slice(at, at + 6000).replace(/<[^>]+>/g, "");
    const t = courseTuning(game);
    const numbers = (tier: number) => faceLine(cardData(game, hitter!.card), tier, 1, t).replace(/\{glyph:[^}]+\}/g, "");
    expect(text).toContain(numbers(fire.tier));
    expect(numbers(fire.tier)).not.toBe(numbers(hitter!.tier));
  });
});

describe("a thing that stands on the course", () => {
  // T7 r1 p1 fixer, 2026-12-09 (looker-rules 6): a standing Cairn's hover said only that it stands and fires at every
  // Work, so the course could not be read back. It says what the card does, in the card's own words.
  it("says what it does when hovered", () => {
    const o = engine.observe(frame("tor-stood"));
    const course = courseOf(o)!;
    const b = course.blocks.find((x) => x.stands !== null)!;
    const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === b.stands!.uid)!;
    expect(blockWords(b, course, card.text).line).toContain(card.text);
  });
});

describe("the forecast, turn after turn", () => {
  // T7 r1 p1 fixer, 2026-12-09 (the lookers' worst finding: looker-rules 1, looker-first-timer F1): after the first Work
  // that fired a card, the forecast never showed again in that page session. The presented view counted the Work's
  // fires and kept the count when the replay settled, and the page draws the forecast only while nothing fires. The
  // frames runner presents each page fresh, and the shell's fake replayer swaps in the step's view at its end, so only
  // the shell's own replayer, a Work and a next turn show it.
  function played(): { readonly store: Store<Shape>; readonly press: (key: string) => void } {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(firstFight());
    const press = (key: string): void => {
      const why = store.press(key);
      if (why !== null) throw new Error(`${key}: ${why}`);
      store.settleNow();
    };
    press(store.obs()!.legal.find((l) => l.action.t === "lay")!.key);
    press(KEY.work);
    expect(store.obs()!.turn, "the fight goes on after the first Work").not.toBeNull();
    return { store, press };
  }

  it("tags a foe with what the next row would leave of it", () => {
    const { store, press } = played();
    const hp = (uid: number): number | undefined => {
      const s = store.obs()!.inner.screen;
      return s.view === "encounter" ? s.enemies.find((e) => (e.uid as unknown as number) === uid)?.hp : undefined;
    };
    const lay = store.obs()!.legal.find((l) => {
      if (l.action.t !== "lay") return false;
      press(l.key);
      const struck = store.obs()!.turn!.after.foes.some((f) => f.hp !== hp(f.uid));
      if (!struck) press(KEY.lift(l.action.card));
      return struck;
    });
    expect(lay, "a lay on the second turn strikes a foe").toBeDefined();
    const struck = store.obs()!.turn!.after.foes.filter((f) => f.hp !== hp(f.uid));
    const page = renderStore(store);
    expect(struck.some((f) => page.includes(`data-value-of="${VALUE.afterHp(foeFigure(f.uid))}"`))).toBe(true);
  });

  it("lays a card by a press on the card, then on a block", () => {
    const { store } = played();
    const card = store.obs()!.legal.find((l) => l.action.t === "lay")!.action as { readonly card: number };
    store.send({ kind: "local", msg: { t: "aim", card: card.card } });
    const page = renderStore(store);
    const offered = store.obs()!.legal.filter((l) => l.action.t === "lay" && l.action.card === card.card).map((l) => l.key);
    expect(offered.some((k) => tagsWith(page, { "data-action-key": k }).length === 1)).toBe(true);
  });
});

describe("the reward page", () => {
  it("is the reward, with the forge on it (M39, M40)", () => {
    const page = render(frame("reward"));
    expect(page).toContain('data-region="reward"');
    expect(page).toContain('data-region="forge"');
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-first-timer F11): after a raise with no ore left for another, the forge's row went,
  // the reward's cards jumped down, and nothing showed the card raised.
  it("keeps the forge's row after a raise, with the card raised in it", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(frame("reward"));
    const offer = forgeOffers(store.obs(), store.obs()!.legal)[0]!;
    expect(store.press(offer.key)).toBeNull();
    store.settleNow();
    const page = renderStore(store);
    expect(page).toContain('data-region="forge"');
    expect(tagsWith(page, { "data-raised": String(offer.card!.uid) })).toHaveLength(1);
  });
});

describe("the run bar", () => {
  it("shows the ore carried on the fight and on the reward (M41)", () => {
    for (const s of [firstFight(), frame("reward")]) {
      const page = render(s);
      expect(tagsWith(page, { "data-value-of": VALUE.ore(2) }), s.inner.screen.screen).toHaveLength(1);
    }
  });
});

describe("the ore on the run bar", () => {
  // T7 r1 fixer, 2026-12-09 (the verifier's finding 7): two metals' nuggets were one slate lump with the metal only in
  // its outline, so bluesilver and roots-metal read alike at 1024 by 768. Each metal fills its own nugget.
  it("fills each metal's nugget with that metal's ink", () => {
    const s = firstFight();
    const course = (s.inner.run.mech?.["course"] ?? {}) as Readonly<Record<string, unknown>>;
    const rich: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ...course, ore: { 2: 2, 4: 8 } } } } } };
    const page = render(rich, 1024, 768);
    const fills = [2, 4].map((metal) => /--ore-fill:([^;"]+)/.exec(page.split(`data-ore="${metal}"`)[1]!.split("</span></span>")[0]!)?.[1]);
    expect(fills).toEqual(["var(--game-ink-azure)", "var(--game-ink-gem-light)"]);
  });
});

describe("the ending", () => {
  it("has a way back to the title, won or lost (M42)", () => {
    for (const id of ["ending-lost", "ending-won"]) {
      const page = render(frame(id));
      const back = tagsWith(page, { "data-control": CONTROL.toTitle });
      expect(back, id).toHaveLength(1);
      expect(back[0]!.startsWith("<button")).toBe(true);
    }
  });
});
