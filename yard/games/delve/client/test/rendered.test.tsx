// Delve's pages as the shell renders them (T7 r1 fixer, 2026-12-09): what a page must draw that no check reads. The
// verifier's breaks of the slice (results/T7/r1/p0/verifier.md, finding 1) removed each of these from the page and passed
// every test, loop and check: the statuses under their owners, in the game's words (M27, M28: screen.glyphs reads only
// the chips that are drawn); the front foe's mark (M20); the ore on her belt (M41); and the ending's way back to the
// title (M42). Each page is rendered to markup through the shell's own Page, over delve's client, from a state the
// engine or a scripted frame reaches. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/rendered.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { EncounterView, EnemyId, EnemyView, IntentView, RelicId, Statuses } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, healAfterCase } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { plainPay } from "../../mechanics/course/forge.ts";
import { PLACE_NAMES } from "../../content/fights.ts";
import { faceWords as cardSays, tierName } from "../../mechanics/course/words.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { look } from "../art.tsx";
import { engine } from "../engine.tsx";
import { HAND_LAID, HAND_WIDEST, cellAt, courseOf, digFires, digForecast, faceOf, fightLayout, laysNowhere, marksOf, statusWords } from "../table.tsx";
import { LIMITS, SIZE_GRID } from "../../../../harness/targets.ts";
import { discardOf, drawPileOf } from "../deck.tsx";
import { forgeOffers, forgeTiles, forgeWords, healedWords, nextTip, nextWords, offerWords, wonGoldWords } from "../views.tsx";
import { dugNow, oreItems, oreWords } from "../bar.tsx";
import { NEXT_TITLE, afterLine, aftersOf, clearsRoom, darkActing, nextLine, pressCard } from "../fight.tsx";
import { PICK_KEYS } from "../hand.tsx";
import { movesRow } from "../foe-moves.tsx";
import { chipNamePx, encounterOf, foeSaid, movesLine, movesOfKind, playedGame, waitingOf } from "../table.tsx";
import { NAMED_PX, voxel } from "../skin.tsx";
import { JUST_IN_LINE, NIGHT_ROW, marksHere, stonedNow } from "../table.tsx";
import { readFileSync } from "node:fs";
import { IDLE_WORDS, MARKS_LEAST, UNFIRED_FACE, rowFace, idleWords, looseWords, wallLine, digWords, faceWords, laidWords, blockWords, coverWords, laidBox, rowMarksScale, softWords } from "../course.tsx";
import { frozenLine } from "../on-block.tsx";
import { foeTouched } from "../answers.ts";
import { sleeperWords } from "../den.tsx";
import client from "../index.tsx";
import { glyphs } from "../glyphs.tsx";
import { openingOf } from "../slice.tsx";
import type { DelveState, Local, Model, Shape } from "../shape.tsx";
import { CONTROL, FRAME, GUARD_LINE, HERO, KEY, VALUE, ZONE, composeTag, foeFigure, toldFigure } from "../shape.tsx";
import { PresenceContext } from "../../../../packages/shell/src/ui/presence.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { firstFight as startFight } from "./first-fight.tsx";
import type { FoePut } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { script } from "./scripted.ts";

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
/** A page's text with its tags taken out: a sentence the page draws through Words keeps its terms in spans of their own. */
const textOf = (markup: string): string => markup.replace(/<[^>]*>/g, "");

/**
 * The first fight of the seed the fight page's tests were written on (seed 1 before A1 r2): its first hand the Drystone
 * Wall, the Lampstone, two Braces and two Picks. The run now opens on its first choice and enters its first fight from
 * the map, which keys the fight's draws by its row, so the seed was found again with the same hand, draws and wolves.
 */
const firstFight = (): DelveState => startFight(2734, "regular");

// Building every act is expensive. Clone the individual save for each test.
let scriptedFrames: ReturnType<typeof script>["frames"] | undefined;
const frame = (id: string): DelveState => {
  const f = (scriptedFrames ??= script(null).frames).find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return structuredClone(f.save) as DelveState;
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
    const note = (id: string): string => statusWords(id);
    expect(note("rise")).not.toMatch(/^Rise/);
    const hero = tagsWith(page, { "data-status-of": HERO, "data-status": "rise" });
    expect(hero).toHaveLength(1);
    expect(hero[0]).toContain(html(note("rise")));
    const theirs = tagsWith(page, { "data-status-of": foeFigure(foe.uid as unknown as number), "data-status": "ravenous" });
    expect(theirs).toHaveLength(1);
    expect(theirs[0]).toContain(html(note("ravenous")));
  });

  it("keeps one light count on the left while an enemy shows Cracks (LN444)", () => {
    const s = frame("fell-lit");
    if (s.inner.screen.screen !== "encounter") throw new Error("missing lit fight");
    const enc = s.inner.screen.enc;
    const wolf = enc.enemies[0]!;
    const enemies = enc.enemies.map(e => e.uid === wolf.uid
      ? { ...e, statuses: { ...e.statuses, cracks: 2 } as Statuses } : e);
    const page = render({ ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, enemies } } } });
    const lights = tagsWith(page, { "data-status": "lamp" });
    expect(lights).toHaveLength(1);
    expect(lights[0]).toContain(`data-status-of="${HERO}"`);
    expect(lights[0]).toContain('aria-label="Lights lit 1. 1 light is lit');
    const cracks = tagsWith(page, { "data-status-of": foeFigure(wolf.uid as unknown as number), "data-status": "cracks" });
    expect(cracks).toHaveLength(1);
    expect(cracks[0]).toContain("Cracks 2.");
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-first-timer F11): a drag begun between two hand cards selected the page's words.
  it("lets no drag select its words", () => {
    expect(tagsWith(render(firstFight()), { "data-region": "fight" })[0]).toContain("user-select:none");
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-rules 10): the figures on the stage had no tooltip; only their plates did.
  // ADDENDUM-16 item 2 (2026-12-20): by the one name its fight gives it, as the log does: the first fight's two wolves
  // are "Starving Wolf 1" and "Starving Wolf 2" (foe-names.test.tsx holds the class).
  it("gives Wren and each foe a hover over the figure, naming it", () => {
    const s = firstFight();
    const page = render(s);
    expect(tagsWith(page, { "data-figure-tip": HERO, "data-tip": "Wren" })).toHaveLength(1);
    const enemies = s.inner.screen.screen === "encounter" ? s.inner.screen.enc.enemies : [];
    expect(enemies.length, "the first fight's foes").toBeGreaterThan(1);
    for (const e of enemies) {
      const name = `${game.content.enemies[e.enemy]!.name} ${e.uid as unknown as number}`;
      expect(tagsWith(page, { "data-figure-tip": foeFigure(e.uid as unknown as number), "data-tip": html(name) }), name).toHaveLength(1);
    }
  });

  // 2026-12-23, as asked: "pointed at, a foe's edge catches light, with a soft tick, a little lower for a big one; a block of her row too when a card or a rule could touch it".
  it("has each foe and each block that takes a card answer the pointer, by a name of its own, and a boss by a big one's", () => {
    const named = (s: DelveState) => [...render(s).matchAll(/data-touched="([^"]*)"/g)].map((m) => m[1]!);
    const s = firstFight(), blocks = s.inner.screen.screen === "encounter" ? courseOf(engine.observe(s))!.blocks : [];
    expect(named(s).filter((n) => !n.startsWith("foe:den"))).toEqual(expect.arrayContaining(["foe:e1", "foe:e2", ...blocks.filter((b) => !b.rime && b.shut === undefined).map((b) => `block:${b.at}`)]));
    expect([foeTouched("delve_stowe", "e3"), foeTouched("delve_miner", "e4")]).toEqual(["big:e3", "foe:e4"]);
  });

  it("marks the front foe (M20)", () => {
    const s = firstFight();
    const o = engine.observe(s);
    const front = o.turn!.course.foes.find((f) => f.front)!;
    const page = render(s);
    // 2026-12-24, as asked: that sign is behind the pointer only, never on its plate.
    expect(tagsWith(page, { "data-figure-tip": foeFigure(front.uid) })[0]).toMatch(/data-lists="[^"]*The front foe/);
    expect(page.split(`data-marks-of="${foeFigure(front.uid)}"`)[1]!.split("</div>")[0]!).not.toContain('data-mark="front"');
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

  // T7 r9 fixer, 2026-12-11 (the verifier's finding 6): with WORK drawn as a glyph every client test passed; only the
  // gate's screen.dress, once the records were made again, held it. L61 and L61-dress: the control that ends the turn is
  // drawn in the game's character and keeps its plain word.
  it("shows Work's plain word on its control, never a picture in its place (L61, L61-dress)", () => {
    const { s } = laid();
    for (const [w, h] of SIZE_GRID) {
      const page = render(s, w, h);
      const at = page.search(new RegExp(`<button[^>]*data-control="${CONTROL.work}"`));
      expect(at, `${w}x${h}`).toBeGreaterThanOrEqual(0);
      const inner = page.slice(page.indexOf(">", at) + 1, page.indexOf("</button>", at));
      expect(inner.replace(/<[^>]*>/g, "").trim(), `${w}x${h}`).toMatch(/^work$/i);
    }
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
      const s = startFight(seed, "regular");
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
  ])("says on the card laid on the seam what it digs there: %s", (_, pick) => {
    const { s, uid } = opening(pick);
    const o = engine.observe(s);
    const face = o.turn!.course.blocks.find((b) => b.face)!.at;
    const width = o.turn!.widths[uid] ?? 1;
    const laid = lay(s, uid, face - width + 1);
    const took = digForecast(engine.observe(laid));
    expect(took).not.toBeNull();
    const page = render(laid);
    expect(page).toMatch(new RegExp(`data-card-first="">(?:<span class="kw"[^>]*>)?Dig(?:</span>)? <span data-n="">(?:<mark[^>]*>)?${took}<`));
    expect(page).toContain(html(digWords(engine.observe(laid).turn!.course, digFires(engine.observe(laid))!)));
    // Who the dig wakes lies beside the face it is paid at (looker-first-timer F2; 2026-12-22: his eyes open).
    expect(tagsWith(render(laid), { "data-den-wakes": "" })).toHaveLength(engine.observe(laid).turn!.after.noise!.woke === null ? 0 : 1);
  });

  // T7 r2 fixer, 2026-12-09 (looker-first-timer F2): at 1024 by 768 the marks over the face, the fire mark, the dig's
  // take and its noise, wrapped onto a second line that lay under the card on the block, hovers and all.
  it("draws no mark over the card that digs, and a row of marks wider than its block smaller, at 1024 by 768", () => {
    // The first fight: a Cairn on block 1 raises the Pick on the face, whose dig then wakes something (the starter
    // holds no Cairn: a hand card is made one).
    const s = withNamed(firstFight(), ["Cairn", "Pick"]);
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const uidOf = (name: string): number => hand.find((h) => h.name === name)!.uid as unknown as number;
    const face = o.turn!.course.blocks.find((b) => b.face)!.at;
    const laid = lay(lay(s, uidOf("Cairn"), 0), uidOf("Pick"), face);
    const t = engine.observe(laid).turn!;
    expect(t.after.noise?.woke, "the Pick's dig wakes something").not.toBeNull();
    const page = render(laid, 1024, 768);
    // Its own words say the dig (2026-12-23), so nothing stands over it.
    expect(tagsWith(page, { "data-marks-at": String(face) })).toEqual([]);
    const b = boxFor({ w: 1024, h: 768 });
    if (!b.ok) throw new Error("no box");
    const c = fightLayout(b.box, [], 0, t.course.len).course;
    // A row wider still (a dig fired twice, a chip that says nothing changes) is drawn smaller, still on one line, until
    // its words reach the text floor; wider than that it reaches over the gaps beside its block (T7 r9 integrator,
    // 2026-12-11, screen.text-size).
    for (const wide of [c.block + c.gap + 1, 1.5 * c.block, 2 * c.block]) {
      const k = rowMarksScale(wide, c);
      expect(k, String(wide)).toBeGreaterThanOrEqual(MARKS_LEAST);
      if ((c.block + c.gap) / wide >= MARKS_LEAST) expect(wide * k, String(wide)).toBeLessThanOrEqual(c.block + c.gap);
    }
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
    // A pixel drawing can span several thousand bytes. Read exactly this
    // card's rules, stopping before a neighbouring card can supply a number.
    const end = page.indexOf('<div class="card"', at + 1);
    const card = page.slice(at, end === -1 ? undefined : end);
    const rules = card.match(/<div class="card-text"[^>]*>([\s\S]*?)<\/div>/);
    expect(rules).not.toBeNull();
    const text = rules![1]!.replace(/<[^>]+>/g, "");
    const t = courseTuning(game);
    const does = (tier: number) => cardSays(game.content.cards[hitter!.card]!.name, cardData(game, hitter!.card)!, tier, t, hitter!.tier).first;
    expect(text.startsWith(does(fire.tier)), text).toBe(true);
    expect(does(fire.tier)).not.toBe(does(hitter!.tier));
  });
});

describe("a thing built on the seam's face", () => {
  // T7 r2 fixer, 2026-12-09 (looker-rules 4): a wall laid on the last block said "a Pick laid here digs ore", and once it
  // stood the seam's ore was gone from the screen, though the seam still held it under the wall (2.9, promise 19).
  it("says before Work that it will cover the seam, and after it that the ore is under it", () => {
    const s = firstFight();
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const wall = hand.find((h) => h.name === "Drystone Wall")!;
    const face = o.turn!.course.blocks.find((b) => b.face)!.at;
    const ore = o.turn!.course.seam.ore;
    const r = engine.step(s, KEY.lay(wall.uid as unknown as number, face));
    if (!r.ok) throw new Error(r.reason);
    const before = render(r.state);
    const row = before.slice(before.indexOf(`data-marks-at="${face}"`), before.indexOf(`data-marks-at="${face}"`) + 3000);
    expect(row).toContain(html(coverWords("Drystone Wall", false)));
    const w = engine.step(r.state, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    const after = render(w.state);
    // The last block's markup: from its tag to the Work button, which stands after the course's blocks.
    const block = after.slice(after.indexOf(`data-block="${face}"`), after.indexOf(`data-action-key="${KEY.work}"`));
    expect(block).toContain(`data-value-of="${VALUE.seam}">${ore}<`);
    expect(block).toContain(html(coverWords("Drystone Wall", true)));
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

describe("a raise at the forge on the run page", () => {
  // T7 r3 fixer, 2026-12-09 (looker-screen 3): after a raise that left too little ore for another, only the raised tile
  // was left, the forge narrowed to one column, and the dig grid beside it moved 97 px under the pointer.
  it("keeps the forge's box: its columns and its rows", () => {
    for (const id of ["run", "reward"]) {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(frame(id));
      const offers = forgeOffers(store.obs(), store.obs()!.legal);
      expect(offers.length, `${id}: the forge offers a raise`).toBeGreaterThan(0);
      const grid = (page: string): string => {
        const i = page.indexOf("data-forge-tiles=");
        expect(i, id).toBeGreaterThanOrEqual(0);
        return page.slice(i, page.indexOf(">", i));
      };
      const before = grid(renderStore(store));
      expect(store.press(offers[0]!.key)).toBeNull();
      store.settleNow();
      const after = grid(renderStore(store));
      const cols = (g: string) => /grid-template-columns:([^;"]+)/.exec(g)?.[1];
      const rows = (g: string) => /min-height:([\d.]+)px/.exec(g)?.[1];
      expect(cols(after), `${id}: columns`).toBe(cols(before));
      expect(rows(after), `${id}: height`).toBe(rows(before));
    }
  });
});

describe("the frame of a forge's raise", () => {
  // T7 r2 fixer, 2026-12-09 (looker-screen 8): the scripted frame "reward-raised" was saved past the raise, so it drew
  // the reward with its ore spent and no tile of the card raised: the tile is the page's own, which a save does not
  // carry, and no photograph or check ever read it.
  it("draws the card raised in the forge's row once placed", () => {
    const f = (scriptedFrames ??= script(null).frames).find((x) => x.id === "reward-raised")!;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(f.save as DelveState);
    store.settleNow();
    client.frames.place(f.tags, (i) => store.send(i));
    store.settleNow();
    const page = renderStore(store);
    expect(page).toContain('data-region="forge"');
    expect(page).toContain("data-raised=");
  });
});

describe("her belt", () => {
  it("shows the ore carried on the fight and on the reward (M41)", () => {
    for (const s of [firstFight(), frame("reward")]) {
      const page = render(s);
      expect(tagsWith(page, { "data-value-of": VALUE.ore(2) }), s.inner.screen.screen).toHaveLength(1);
    }
  });
});

describe("the ore on her belt", () => {
  // T7 r1 fixer, 2026-12-09 (the verifier's finding 7): two metals' nuggets were one slate lump with the metal only in
  // its outline, so bluesilver and roots-metal read alike at 1024 by 768. Each metal fills its own nugget.
  it("fills each metal's nugget with that metal's ink", () => {
    const s = firstFight();
    const course = (s.inner.run.mech?.["course"] ?? {}) as Readonly<Record<string, unknown>>;
    const rich: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ...course, ore: { 2: 2, 4: 8 } } } } } };
    const page = render(rich, 1024, 768);
    const fills = [2, 4].map((metal) => /--ore-fill:([^;"]+)/.exec(page.split(`data-ore="${metal}"`)[1]!.split("</span></span>")[0]!)?.[1]);
    // Each its own ink, whatever the skin names it (the voxel skin's inks are the look unit's, T7 r9).
    for (const f of fills) expect(f).toMatch(/^var\(--/);
    expect(new Set(fills).size).toBe(2);
  });
});

describe("the ending", () => {
  // With no pictures played over it (the owner's ask, 2026-12-13, through Codex), the way back to the title stands as the
  // ending opens.
  it("has a way back to the title, won or lost (M42)", () => {
    for (const id of ["ending-lost", FRAME.summary]) {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(frame(id));
      const page = renderStore(store);
      const back = tagsWith(page, { "data-control": CONTROL.toTitle });
      expect(back, id).toHaveLength(1);
      expect(back[0]!.startsWith("<button")).toBe(true);
    }
  });
});

describe("a winning Work's replay", () => {
  // T7 r2 fixer, 2026-12-09 (looker-rules 1): while the Work that wins a fight played, the fight's page drew the reward's
  // actions over the course and the Work button as live buttons named by their keys ("TAKECARD", "SKIPCARD", "MECH"): it
  // read the newest legal actions, the reward's, where every other page reads its presented page's own.
  it("draws no action of the page to come, and names no control by its key", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
    store.loadFixture(frame("example-2"));
    expect(store.obs()!.turn!.after.won, "the example's second row wins").toBe(true);
    expect(store.press(KEY.work)).toBeNull();
    expect(store.obs()!.inner.screen.view, "the newest page is the reward").toBe("reward");
    const page = renderStore(store);
    expect(page, "the presented page is still the fight").toContain('data-region="fight"');
    const keys = [...page.matchAll(/data-action-key="([^"]+)"/g)].map((x) => x[1]!);
    for (const l of store.obs()!.legal) expect(keys, l.key).not.toContain(html(l.key));
    expect(page).not.toMatch(/>(TAKECARD|SKIPCARD|MECH|FOLLOW|WALKBEAT)</);
  });
});

describe("first fight", () => {
  it("accepts Work immediately without a cutscene", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(firstFight());
    store.openIntro();
    expect(store.getSnapshot().model.shell.intro).toBe(false);
    const e = { key: "e", ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent;
    const send = (i: Parameters<typeof store.send>[0]) => store.send(i);
    expect(client.views.keys(e, store.getSnapshot().model, send)).toBe(true);
  });
});

describe("a move the row takes away", () => {
  // T7 r2 fixer, 2026-12-09 (looker-first-timer F1, looker-rules 3): a Lampstone that makes a night thing in the dark
  // shy, or the Pail's stone, took a foe's move in the Work, and nothing before Work said so: the forecast showed only
  // health. The foe's tag says it loses its move, and only for the row that takes it.
  it("is forecast on the foe's tag before Work", () => {
    // The opening: its first hand holds the starter's Lampstone, and a wolf waits in the dark behind the front one.
    const s = frame("fight");
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const lamp = hand.find((h) => h.name === "Lampstone")!;
    expect(lamp, "the hand holds a Lampstone").toBeDefined();
    expect(o.turn!.after.foes.some((f) => f.lost), "nothing laid takes no move").toBe(false);
    expect(render(s)).not.toContain("data-after-lost=");
    const r = engine.step(s, KEY.lay(lamp.uid as unknown as number, 2));
    if (!r.ok) throw new Error(r.reason);
    const lost = engine.observe(r.state).turn!.after.foes.filter((f) => f.lost);
    expect(lost.length, "the Lampstone makes a night thing shy").toBeGreaterThan(0);
    const page = render(r.state);
    for (const f of lost) expect(tagsWith(page, { "data-after-lost": foeFigure(f.uid) }), String(f.uid)).toHaveLength(1);
  });
});

describe("a laid card's face", () => {
  // T7 r3 fixer, 2026-12-09 (looker-first-timer F2): at 1024 by 768 a block is 93 px wide, narrower than the hand's
  // 96 px card, and a laid Light the Room showed "LIGHT THE": its name needed a third line under its rare corner.
  it("is laid out no narrower than a card in the hand, and scaled to its block, at every size", () => {
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w}x${h}`);
      const l = fightLayout(b.box, [1], 0, 8);
      for (const width of [1, 2, 3]) {
        const cell = cellAt(l.course, 0, width);
        const box = laidBox(cell);
        expect(box.w, `${w}x${h}, ${width} wide`).toBeGreaterThanOrEqual(l.card.w);
        expect(Math.abs(box.w * box.k - cell.w), `${w}x${h}, ${width} wide`).toBeLessThanOrEqual(1);
        expect(Math.abs(box.h * box.k - cell.h), `${w}x${h}, ${width} wide`).toBeLessThanOrEqual(1);
      }
    }
    // On the page at 1024 by 768: the laid card's face is laid out at the hand card's widest (face-room.test.tsx).
    const s = firstFight();
    const lay = engine.observe(s).legal.find((x) => x.action.t === "lay" && (x.action as { readonly at: number }).at === 0)!;
    const r = engine.step(s, lay.key);
    if (!r.ok) throw new Error(r.reason);
    const page = render(r.state, 1024, 768);
    const b = boxFor({ w: 1024, h: 768 });
    if (!b.ok) throw new Error("no box");
    const card = tagsWith(page, { "data-card-zone": ZONE.block(0) }).find((t) => t.startsWith('<div class="card"'))!;
    expect(card).toContain(`width:${HAND_WIDEST}px`);
  });

  // T7 r3 fixer, 2026-12-09 (looker-screen 4): a two-line title stood centred inside a button (a card offered on the
  // reward, a card laid on the course) and at the left in the hand and the drawer.
  it("sets its title at the left inside a button, as it is set in the hand", () => {
    const s = firstFight();
    const lay = engine.observe(s).legal.find((x) => x.action.t === "lay")!;
    const r = engine.step(s, lay.key);
    if (!r.ok) throw new Error(r.reason);
    const lift = tagsWith(render(r.state), { "data-action-key": KEY.lift((lay.action as { readonly card: number }).card) });
    expect(lift).toHaveLength(1);
    expect(lift[0]).toContain("text-align:left");
    const reward = render(frame("reward"));
    const offered = [...reward.matchAll(/<button[^>]*>(?=(?:<span[^>]*>)?<div class="card")/g)].map((m) => m[0]);
    expect(offered.length).toBeGreaterThan(0);
    for (const t of offered) expect(t).toContain("text-align:left");
  });
});

describe("words a newcomer has been shown", () => {
  // T7 r3 fixer, 2026-12-09 (looker-first-timer F8): the face's hover spoke of "each spike's ring" before any card had
  // shown a spike; the forge said a raised card "keeps its new words"; and Wren's tag said "28 health left" with
  // nothing of the three snaps that cost the 18.
  it("speaks of the noise by digging, and of the forge's raise as a person would", () => {
    const n = engine.observe(firstFight()).turn!.noise!;
    expect(sleeperWords(n)).toEqual({ title: "Starving Wolf, asleep", line: "3 more waves wake it: 16 health. Digging and noise make waves." });
    expect(sleeperWords({ ...n, heard: 2 }).line).toContain("1 more wave wakes it: 16 health.");
    // Where it takes more than one, and once one of them is full.
    expect(sleeperWords({ ...n, wakesAt: 3, next: { ...n.next!, hp: 61, rise: 4 } }).line).toBe("3 more waves wake it: 61 health, each hit 4 harder. Digging and noise make waves.");
    expect(sleeperWords({ ...n, wakesAt: 3, marks: 1 })).toMatchObject({ title: "Starving Wolf, stirring", line: expect.stringContaining("2 more waves wake it") });
    // Once it is up, no next one is promised.
    expect(sleeperWords({ ...n, next: null })).toEqual({ title: "An empty hollow", line: "What slept here is up. No more noise wakes anything in this fight." });
    const forge = readFileSync(new URL("../views.tsx", import.meta.url), "utf8");
    expect(forge).toContain("It stays raised for the rest of the run.");
    expect(forge).not.toContain("keeps its new words");
  });

  it("says on Wren's tag that foes snap back at her as the course fires", () => {
    const s = firstFight();
    for (const l of engine.observe(s).legal.filter((x) => x.action.t === "lay")) {
      const r = engine.step(s, l.key);
      if (!r.ok) continue;
      const o = engine.observe(r.state);
      const t = o.turn!;
      if (t.after.hero.snapped === 0) continue;
      // Wren's tag is her health as her next turn starts (ADDENDUM-13 item 1), and still says the snaps.
      const dark = t.after.hero.next > 0 ? darkActing((o.inner.screen as EncounterView).enemies, t.after) : 0;
      expect(nextLine(t.after.hero, t.after.won)).toMatch(/snaps? back at you/);
      expect(render(r.state)).toContain(dark > 0 ? `aria-label="${NEXT_TITLE}: ${t.after.hero.next} health or less. ${html(nextLine(t.after.hero, t.after.won, dark))}"` : `aria-label="${NEXT_TITLE}: ${t.after.hero.next} health. ${html(nextLine(t.after.hero, t.after.won))}"`);
      return;
    }
    throw new Error("no lay of the first hand draws a snap");
  });
});

describe("a flat wall's coming stand", () => {
  // T7 r3 fixer, 2026-12-09 (looker-rules 6): a flat Ring Wall stood again at the Work with 13 health, and before
  // Work its block showed no "→ 13", only "It stands again at the next Work."
  it("is forecast on its block with the health it stands with", () => {
    const s = frame("tor-flat");
    const t = engine.observe(s).turn!;
    const flat = t.course.blocks.find((b) => b.stands?.flat === true)!;
    expect(flat).toBeDefined();
    const after = t.after.walls.find((w) => w.at === flat.at);
    expect(after, "the Work stands it again").toBeDefined();
    expect(render(s)).toContain(`data-value-of="${VALUE.wallAfter(flat.at)}">${after!.health}<`);
    const w = engine.step(s, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    const stood = courseOf(engine.observe(w.state))?.blocks[flat.at]?.stands;
    if (stood !== undefined && stood !== null && !stood.flat) expect(stood.health).toBeLessThanOrEqual(after!.health);
  });
});

describe("a frozen block", () => {
  // T7 r3 fixer, 2026-12-09 (looker-rules 5): on the turn the rime held, each frozen block said "Nothing can be laid here
  // until after your next turn", and the next turn it was free.
  it("says it thaws as this turn ends, and is free once the turn has ended", () => {
    const s = frame("fell-rime");
    const course = courseOf(engine.observe(s))!;
    const frozen = course.blocks.filter((b) => b.rime).map((b) => b.at);
    expect(frozen.length).toBeGreaterThan(0);
    const page = render(s);
    expect(page).toContain(html(frozenLine()));
    expect(page).not.toContain("until after your next turn");
    for (const at of frozen) expect(blockWords(course.blocks[at]!, course, null).line).toContain("this turn");
    const w = engine.step(s, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    const next = courseOf(engine.observe(w.state));
    if (next !== null) for (const at of frozen) expect(next.blocks[at]!.rime, `block ${at + 1} thawed`).toBe(false);
  });
});

/**
 * Past a reward's keepsake choices (A3 r1: a boss's reward offers a keepsake before its cards, and a keepsake choice has
 * no skip): each takes the first keepsake, so the reward's card choice, which names what comes next, is the page.
 */
function pastKeepsakes(x: DelveState): DelveState {
  for (let i = 0; i < 4; i++) {
    const relic = engine.observe(x).legal.find((l) => l.key.startsWith("takeRelic"));
    if (relic === undefined) return x;
    const r = engine.step(x, relic.key);
    if (!r.ok) throw new Error(r.reason);
    x = r.state;
  }
  return x;
}

describe("a fight's opening", () => {
  // T7 r3 fixer, 2026-12-09 (looker-rules 4, looker-first-timer F10): after the Great Tor, the Salt's first fight opened
  // with nothing on the screen to say Act 1 was over or where Wren was, though the engine's log held the act; and a
  // boss's fight opened straight after a reward with no name.
  /** The Great Tor on the act's last day, at 1 health, a card laid to fell it: its reward then begins Act 2. */
  function torWon(): DelveState {
    const s = frame("encounter-delve_fight_7");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    let x: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, day: game.content.economy.daysPerAct }, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } };
    for (const key of [engine.observe(x).legal.find((l) => l.action.t === "lay" && (l.action as { readonly at: number }).at === 0)!.key, KEY.work]) {
      const r = engine.step(x, key);
      if (!r.ok) throw new Error(r.reason);
      x = r.state;
    }
    return pastKeepsakes(x);
  }

  it("names the act and its place over the stage when a step begins an act, and nothing on another step", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(torWon());
    expect(store.obs()!.inner.screen.view).toBe("reward");
    expect(store.press(store.obs()!.legal.find((l) => l.key.startsWith("takeCard"))!.key)).toBeNull();
    store.settleNow();
    expect(store.obs()!.inner.run.act).toBe(2);
    const page = renderStore(store);
    expect(page).toContain('data-region="fight"');
    const card = page.slice(page.indexOf("data-opening="), page.indexOf("data-opening=") + 700);
    expect(page.indexOf("data-opening="), "the opening stands over the stage").toBeGreaterThanOrEqual(0);
    expect(card).toContain("Act two");
    expect(card.replaceAll("\n", " "), "in one line or two").toContain(html(PLACE_NAMES.salt));
    // The next step takes it away.
    expect(store.press(store.obs()!.legal.find((l) => l.action.t === "lay")!.key)).toBeNull();
    store.settleNow();
    expect(renderStore(store)).not.toContain("data-opening=");
  });

  it("names a boss as its fight opens", () => {
    const tor = engine.observe(frame("encounter-delve_fight_7"));
    const reward = engine.observe(frame("reward"));
    const boss = (tor.inner.screen as { readonly enemies: readonly EnemyView[] }).enemies[0]!;
    expect(game.content.enemies[boss.enemy]!.role).toBe("boss");
    // Over its name, that it is the act's last fight (T7 r7 fixer, 2026-12-10, looker-first-timer F7).
    expect(openingOf({ before: reward, after: tor, shown: [] })).toEqual({ over: "Act one's last fight", title: boss.name });
    expect(openingOf({ before: tor, after: tor, shown: [] }), "a step inside the fight").toBeNull();
  });
});

/** A fight in the caves' dark with foes of Act 1, who ask nothing of the row: a Lampstone in the hand (2026-12-22, once the Lake Eels' shock came in the Work). */
const inTheDark = (...foes: readonly FoePut[]): DelveState => ({ inner: foeFight(foes, ["lamp"]).s, row: [] });
/**
 * What a foe's move hits for with the row as laid, as its head draws it. 2026-12-22 (the foes' round): every night thing
 * of the caves asks something of her row, so its move is read as the row leaves it (`counted`) and has no tag of its own.
 */
const headHits = (e: EnemyView, after: { readonly counted?: IntentView; readonly hit: unknown }): readonly { readonly perHit: number; readonly hits: number }[] => {
  expect(after.hit, "a move read from the row has no number on the tag as well").toBeNull();
  return (after.counted ?? e.intent)!.parts.flatMap((p) => (p.part === "hit" ? [{ perHit: p.perHit, hits: p.hits }] : []));
};
const total = (hits: ReturnType<typeof headHits>): number => hits.reduce((n, h) => n + h.perHit * h.hits, 0);
/** Each foe that stands, with what the Work as laid leaves of it. */
const foesAfter = (s: DelveState) => {
  const o = engine.observe(s);
  if (o.inner.screen.view !== "encounter") throw new Error("no fight");
  const { enemies, hand } = o.inner.screen;
  return { hand, foes: enemies.map((e) => ({ e, after: o.turn!.after.foes.find((f) => f.uid === (e.uid as unknown as number))! })) };
};
const lampLaid = (s: DelveState): DelveState => {
  const r = engine.step(s, KEY.lay(foesAfter(s).hand.find((h) => h.name === "Lampstone")!.uid as unknown as number, 0));
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};

describe("a light that changes the foes' next hits", () => {
  // T7 r3 fixer, 2026-12-09 (looker-rules 1): in the Salt a Lampstone puts each Ravenous eel back to sleep, so its bite
  // lands at 12; before Work the intent still read 15 and the after tag only the eels' health.
  it("forecasts on the foe's tag what its move hits for once the Work is done", () => {
    const s = inTheDark({ key: "dam", move: "Bite" }, { key: "wolf", move: "Bite" });
    const o = engine.observe(s);
    expect(o.turn!.after.foes.every((f) => f.hit === null), "nothing laid changes no hit").toBe(true);
    const laid = lampLaid(s);
    const after = engine.observe(laid).turn!.after.foes;
    expect(after.length).toBe(2);
    const page = render(laid);
    const hitOf = (i: IntentView | null) => (i?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0);
    let all = 0;
    for (const f of after) {
      const was = (o.inner.screen as EncounterView).enemies.find((e) => (e.uid as unknown as number) === f.uid)!;
      expect(f.hit, "the light changes the bite").not.toBeNull();
      const total = f.hit!.reduce((n, h) => n + h.n * h.times, 0);
      expect(total).toBeLessThan(hitOf(was.intent));
      expect(page).toContain(`data-value-of="${VALUE.afterHit(foeFigure(f.uid))}">${f.hit![0]!.n}<`);
      all += total;
    }
    // The turn happens as forecast: the foes' moves take what their tags said.
    const w = engine.step(laid, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    const hp = (x: DelveState) => engine.observe(x).inner.run.hp;
    expect(hp(s) - hp(w.state)).toBe(all);
  });

  it("forecasts on the foe's head what its move hits for once the Work is done", () => {
    const s = inTheDark({ key: "eel", move: "Shock" }, { key: "eel", move: "Bite" });
    const lit = lampLaid(s);
    const bite = (x: DelveState) => foesAfter(x).foes.find(({ e }) => e.intent?.name === "Bite")!;
    const [was, now] = [s, lit].map((x) => total(headHits(bite(x).e, bite(x).after)));
    expect(now).toBeLessThan(was!);
    expect(render(lit)).toContain(html(`hits you for ${now}`));
    // The Work happens as forecast: she loses what the heads said.
    const w = engine.step(lit, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    expect(s.inner.run.hp - w.state.inner.run.hp).toBe(foesAfter(lit).foes.reduce((n, { e, after }) => n + total(headHits(e, after)), 0));
  });
});

describe("a light that changes a move of several hits", () => {
  // T7 r4 fixer, 2026-12-09 (looker-rules 1): in the Salt a Lampstone took each of an eel's two bites from 9 to 6, and
  // its tag read "→50 ⁄ 12" with one hit glyph, "Its move then hits you for 12": the light looked to make it hit harder.
  it("forecasts each hit as the intent draws it, never the hits added into one", () => {
    const s = inTheDark({ key: "dam", move: "Tear" });
    const tear = (engine.observe(s).inner.screen as EncounterView).enemies[0]!;
    const part = tear.intent!.parts.find((p) => p.part === "hit") as { readonly perHit: number; readonly hits: number };
    expect(part.hits).toBeGreaterThan(1);
    const laid = lampLaid(s);
    const uid = tear.uid as unknown as number;
    const f = engine.observe(laid).turn!.after.foes.find((x) => x.uid === uid)!;
    expect(f.hit).toHaveLength(1);
    expect(f.hit![0]!.times).toBe(part.hits);
    expect(f.hit![0]!.n).toBeLessThan(part.perHit);
    const page = render(laid);
    const fig = foeFigure(uid);
    expect(page).toContain(`data-value-of="${VALUE.afterHit(fig)}">${f.hit![0]!.n}<`);
    expect(page).toContain(`data-after-times="${fig}"`);
    expect(page).not.toContain(`data-value-of="${VALUE.afterHit(fig)}">${f.hit![0]!.n * part.hits}<`);
  });

  it("forecasts each hit on the foe's head, of a move read from the row", () => {
    // The Crawlers Skitter on their second turn, three hits each.
    const start = engine.step(frame("encounter-delve_fight_10"), KEY.work);
    if (!start.ok) throw new Error(start.reason);
    const skitter = (x: DelveState) => foesAfter(x).foes.flatMap(({ e, after }) => headHits(e, after).filter((h) => h.hits > 1));
    const was = skitter(start.state);
    expect(was.length, "a Crawler's move lands three times").toBeGreaterThan(0);
    const lit = lampLaid(start.state);
    const now = skitter(lit);
    expect(now.map((h) => h.hits)).toEqual(was.map((h) => h.hits));
    now.forEach((h, i) => expect(h.perHit).toBeLessThan(was[i]!.perHit));
    expect(render(lit)).toContain(html(`hits you ${now[0]!.hits} times for ${now[0]!.perHit}`));
  });
});

describe("a row that ends the fight", () => {
  // T7 r4 fixer, 2026-12-09 (looker-rules 5): Wren's tag and a standing wall's said "The foes act after that." of a row
  // that fells every foe.
  it("never says the foes act after it", () => {
    const s = frame("example-2");
    const t = engine.observe(s).turn!;
    expect(t.after.won).toBe(true);
    expect(t.after.walls.length, "a wall stands and is healed").toBeGreaterThan(0);
    const page = render(s);
    expect(page).toContain(html("health."));
    expect(page).not.toContain("The foes act after that");
    expect(page).not.toContain("Then the foes act");
  });
});

describe("a row that wins before its last card", () => {
  // T7 r3 fixer, 2026-12-09 (looker-rules 2): Drive Home felled the Thaw and the Work stopped; the Pick on the face to its
  // right showed no mark, and the face still said "A Pick or a Mattock laid here digs ore", though nothing was dug.
  it("marks each card that never fires, and says the face it lies on digs nothing", () => {
    // The Orchard's Great Digger, its one foe, at 1 health: the card on block 1 fells it, and a card on the face never fires.
    const s = frame("encounter-delve_a1_orchard");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const weak: DelveState = { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } };
    const o = engine.observe(weak);
    const face = o.turn!.course.blocks.find((b) => b.face)!.at;
    const first = o.legal.find((x) => x.action.t === "lay" && (x.action as { readonly at: number }).at === 0)!;
    const r1 = engine.step(weak, first.key);
    if (!r1.ok) throw new Error(r1.reason);
    const last = engine.observe(r1.state).legal.find((x) => x.action.t === "lay" && (x.action as { readonly at: number }).at === face)!;
    const r2 = engine.step(r1.state, last.key);
    if (!r2.ok) throw new Error(r2.reason);
    const t = engine.observe(r2.state).turn!;
    const late = (last.action as { readonly card: number }).card;
    expect(t.after.won, "the first card wins the fight").toBe(true);
    expect(t.fires.some((f) => f.uid === late), "the card on the face never activates").toBe(false);
    expect(t.idle).toContainEqual({ at: face, uid: late, why: "unfired" });
    const page = render(r2.state);
    const i = page.indexOf(`data-marks-at="${face}"`);
    expect(i, "marks over the face").toBeGreaterThanOrEqual(0);
    const row = page.slice(i, i + 4000);
    expect(row).toContain('data-glyph="idle"');
    expect(row).toContain(html(UNFIRED_FACE));
    expect(row).not.toContain("digs ore instead of hitting");
  });

  // ADDENDUM-16 item 1 (2026-12-20): a Work Wren goes down in says its unfired cards as the fight closes, after "You go
  // down", which the forecast's turn end does not reach; the cards it never fires are marked all the same.
  it("marks each card that never fires when Wren goes down to a snap-back before it", () => {
    const s0 = firstFight();
    const s: DelveState = { ...s0, inner: { ...s0.inner, run: { ...s0.inner.run, hp: 1 } } };
    const strikes = new Set(["pick", "mattock", "chisel"].map((k) => kindId(k as never) as string));
    type Lay = { readonly t: "lay"; readonly card: number; readonly at: number };
    const lays = (x: DelveState): readonly { readonly key: string; readonly lay: Lay }[] => engine.observe(x).legal.flatMap((l) => (l.action.t === "lay" ? [{ key: l.key as string, lay: l.action as unknown as Lay }] : []));
    const first = lays(s).find((x) => x.lay.at === 0 && strikes.has(s.inner.run.deck[x.lay.card as never]!.card))!;
    const r1 = engine.step(s, first.key as never);
    if (!r1.ok) throw new Error(r1.reason);
    const last = [...lays(r1.state)].sort((a, b) => b.lay.at - a.lay.at)[0]!;
    const r2 = engine.step(r1.state, last.key as never);
    if (!r2.ok) throw new Error(r2.reason);
    const t = engine.observe(r2.state).turn!;
    expect(t.after.hero.snapped, "a wolf snaps back at the first card").toBeGreaterThan(0);
    expect(t.after.won, "the fight is not won").toBe(false);
    expect(t.fires.some((f) => f.uid === last.lay.card), "the card to its right never activates").toBe(false);
    expect(t.idle).toContainEqual({ at: last.lay.at, uid: last.lay.card, why: "unfired" });
  });
});

describe("a card held over a card laid", () => {
  // T7 r3 fixer, 2026-12-09 (looker-first-timer F7): with Cairn picked, a click on block 1, where Light the Room lay,
  // lifted Light the Room back to the hand and let go of the Cairn.
  // A press there puts the held card in its place and the laid one makes room (the owner, 2026-12-22); it lifts nothing.
  it("takes it in the laid card's place, over the laid card, and only while a card is held", () => {
    const s = firstFight();
    const o = engine.observe(s);
    const lay = o.legal.find((x) => x.action.t === "lay" && (x.action as { readonly at: number }).at === 0)!;
    const laidUid = (lay.action as { readonly card: number }).card;
    const r = engine.step(s, lay.key);
    if (!r.ok) throw new Error(r.reason);
    const other = engine.observe(r.state).legal.find((x) => x.action.t === "lay" && (x.action as { readonly card: number }).card !== laidUid)!;
    const held = (other.action as { readonly card: number }).card;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(r.state);
    expect(renderStore(store)).not.toContain("data-held-over=");
    store.send({ kind: "local", msg: { t: "aim", card: held } });
    const page = renderStore(store);
    const over = page.slice(page.indexOf('data-held-over="0"'));
    expect(page.indexOf('data-held-over="0"'), "its place stands over the laid card").toBeGreaterThanOrEqual(0);
    expect(engine.observe(r.state).turn!.spots[held]![0]).toMatchObject({ key: KEY.move(held, 0) });
    const put = engine.step(r.state, KEY.move(held, 0));
    expect(put.ok && put.state.row.map((l) => l.uid).sort()).toEqual([held, laidUid].sort());
    expect(put.ok && put.state.row.find((l) => l.uid === held)?.at).toBe(0);
    // T7 r4 fixer, 2026-12-09 (looker-screen 4): it says what it is on hover too, as a free block does.
    expect(over.slice(0, 1200)).toContain('data-tip="Block 1"');
    // It stands over the lift: later in the page, on a higher layer.
    expect(over.slice(0, 200)).toContain("z-index:3");
  });

  // Regression (a fresh player, 2026-12-22): a keepsake taken, the cards came up where it had stood, and his next click
  // took one unread. What comes up under his hand waits before it takes a press (the shell's ui/settle.ts), and the
  // place for the card he has just picked does not.
  it("takes no press on what has just come up, but for the places of a card picked", () => {
    expect(client.settleMs).toBeGreaterThanOrEqual(350);
    const s = firstFight();
    const lay = engine.observe(s).legal.find((x) => x.action.t === "lay")!;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.send({ kind: "local", msg: { t: "aim", card: (lay.action as { readonly card: number }).card } });
    const places = renderStore(store).match(/<button[^>]*data-action-key="lay:[^>]*>/g) ?? [];
    expect(places.length).toBeGreaterThan(0);
    for (const b of places) expect(b).toContain("data-at-once");
  });
});

describe("a night thing's mark on the Fell", () => {
  // T7 r3 fixer, 2026-12-09 (looker-first-timer F3): the front wolf, in the splinter's light, wore "the first time a
  // light you set down reaches it, it loses its next move", and a Lampstone laid for it did nothing (light.fell-shy
  // shies only a night thing in the dark).
  it("promises a lost move to exactly the foes a light laid now takes a move from", () => {
    const s = frame("fight");
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const lamp = hand.find((h) => h.name === "Lampstone")!;
    const r = engine.step(s, KEY.lay(lamp.uid as unknown as number, 2));
    if (!r.ok) throw new Error(r.reason);
    const lost = new Set(engine.observe(r.state).turn!.after.foes.filter((f) => f.lost).map((f) => f.uid));
    const night = o.turn!.course.foes.filter((f) => f.night);
    expect(night.some((f) => f.front), "the front foe is a night thing").toBe(true);
    expect(lost.size).toBeGreaterThan(0);
    for (const f of night) {
      const line = marksOf(f, "fell").find((k) => k.glyph === "night")!.tip.line;
      expect(/loses its next move/.test(line), `${f.name} ${f.uid}`).toBe(lost.has(f.uid));
    }
  });
});

/** What a foe's hover says of it as a night thing (2026-12-24: behind the pointer only, so its row's title is on the page and its words are the mark's). */
function nightSaid(s: DelveState, uid: number): string {
  const o = engine.observe(s), e = (o.inner.screen as EncounterView).enemies.find((x) => (x.uid as unknown as number) === uid)!;
  const mark = marksHere(o, e, o.turn!.after).find((k) => k.glyph === "night")!;
  expect(tagsWith(render(s), { "data-figure-tip": foeFigure(uid) })[0]).toContain(mark.tip.title);
  return mark.tip.line;
}

describe("a night thing's mark, with a light laid in the row", () => {
  // T7 r4 fixer, 2026-12-09 (looker-first-timer F1): laid after the blow that felled the front wolf, the Lampstone came
  // when the wolf behind it stood in front, in the splinter's light; its mark had promised it a lost move, and it bit.
  it("says the light takes its move when it does, and that it won't when the row fells the front foe first", () => {
    const told = frame("fight");
    if (told.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = told.inner.screen.enc;
    const o0 = engine.observe(told);
    const front = o0.turn!.course.foes.find((f) => f.front)!;
    const behind = o0.turn!.course.foes.find((f) => !f.lit && f.night)!;
    expect(behind, "a night thing waits in the dark behind the front").toBeDefined();
    const weak: DelveState = { ...told, inner: { ...told.inner, screen: { ...told.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ((e.uid as unknown as number) === front.uid ? { ...e, hp: 1 } : e)) } } } };
    const hand = (x: DelveState) => (engine.observe(x).inner.screen as { readonly hand: readonly { readonly uid: unknown; readonly name: string; readonly type: string }[] }).hand;
    const lamp = hand(weak).find((h) => h.name === "Lampstone")!.uid as unknown as number;
    const step = (x: DelveState, key: string): DelveState => {
      const r = engine.step(x, key as never);
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    };
    const nightLine = (x: DelveState): string => nightSaid(x, behind.uid);
    const freeFor = (x: DelveState, uid: number, from = 0): number => engine.observe(x).turn!.spots[uid]!.findIndex((sp, at) => at >= from && "key" in sp && sp.back === undefined);
    // The light first: it reaches the wolf in the dark.
    const first = step(weak, KEY.lay(lamp, freeFor(weak, lamp)));
    expect(engine.observe(first).turn!.after.foes.find((f) => f.uid === behind.uid)!.lost).toBe(true);
    expect(nightLine(first)).toContain(NIGHT_ROW.lost);
    // A blow first: it fells the front wolf, the one behind steps into its light, and the light laid right of the blow
    // takes nothing.
    const lays = engine.observe(weak).legal.filter((x) => x.action.t === "lay" && (x.action as { readonly card: number }).card !== lamp);
    const fells = (x: (typeof lays)[number]) => engine.observe(step(weak, x.key)).turn!.after.foes.find((f) => f.uid === front.uid)?.down === true;
    const hit = lays.find((x) => fells(x) && freeFor(step(weak, x.key), lamp, (x.action as { readonly at: number }).at + 1) >= 0)!;
    expect(hit, "a card that fells the front wolf, with a block free to its right").toBeDefined();
    const blow = step(weak, hit.key);
    const late = step(blow, KEY.lay(lamp, freeFor(blow, lamp, (hit.action as { readonly at: number }).at + 1)));
    expect(engine.observe(late).turn!.after.foes.find((f) => f.uid === behind.uid)!.lost).toBe(false);
    expect(nightLine(late)).toContain(NIGHT_ROW.kept);
    expect(nightLine(late)).not.toContain(NIGHT_ROW.lost);
  });
});

describe("a wall standing on the seam's face", () => {
  // T7 r4 fixer, 2026-12-09 (looker-screen 2): the wall's health and its after tag ran along the cell's top, and the
  // seam's chip, set right on the same line, lay over the after tag's number at 1280 and wider.
  it("draws the seam's chip at the foot of the face, under the wall's chips", () => {
    const s = frame("fell-face-wall");
    const o = engine.observe(s);
    const face = o.turn!.course.blocks.at(-1)!;
    expect(face.stands?.wall).toBe(true);
    const page = render(s, 1280, 720);
    const row = tagsWith(page, { "data-seam-row": String(face.at) });
    expect(row).toHaveLength(1);
    const top = Number(/top:([\d.]+)px/.exec(row[0]!)![1]);
    // The wall's chip (0.8) and its after tag (0.7) stand from the cell's top, on two lines at most.
    expect(top).toBeGreaterThanOrEqual(2 + 2 * 24 + 3);
    expect(page).toContain(`data-value-of="${VALUE.wallAfter(face.at)}"`);
  });
});

describe("the forge", () => {
  // T7 r4 fixer, 2026-12-09 (looker-first-timer F8): once Drive Home was raised to bluesilver it was offered no more,
  // and nothing said that is as high as the Fell's forge goes.
  it("says how high it raises a card here", () => {
    const o = engine.observe(frame("reward"));
    expect(forgeWords(o, forgeTiles(o, o.legal))).toContain("as high as level 2 here");
    expect(render(frame("reward"))).toContain('data-region="forge"');
  });
});

describe("Guard on a plate", () => {
  // T7 r4 fixer, 2026-12-09 (LN37 (2)): the shell's plate draws the shield, worded Guard by the game.
  it("is the shell's shield in the plate, titled Guard", () => {
    const s = firstFight();
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const guarded: DelveState = { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, player: { ...enc.player, block: 7 } } } } };
    const page = render(guarded);
    expect(tagsWith(page, { "data-tip": "Guard 7" })).toHaveLength(1);
    // Inside the plate, before its health: the plate's own shield, not one drawn beside it.
    const plate = page.split(`data-plate-of="${HERO}"`)[1]!.split(`data-value-of="${HERO}.hp"`)[0]!;
    expect(plate).toMatch(new RegExp(`data-value-of="${HERO}.block"[^>]*>7<`));
    expect(page).not.toContain('data-tip="Block 7"');
  });
});

describe("a card dragged over the course", () => {
  // T7 r2 fixer, 2026-12-09 (looker-screen 6, looker-rules 6): picked up by a click, a card outlined every block it can
  // go to; dragged, it outlined none, and a block under a dragged Rubble invited it ("Drag a card here to lay it").
  it("shows each block that takes it, and each that does not with why", () => {
    const s = frame("fight-hard");
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const lays = o.legal.filter((l) => l.action.t === "lay");
    const card = (lays[0]!.action as { readonly card: number }).card;
    const rubble = hand.find((h) => h.card === game.content.hardJunk)!;
    expect(rubble, "the hand holds Hard's Rubble").toBeDefined();
    const dragging = (uid: number): string => {
      drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 96, h: 134, over: null });
      try {
        return render(s);
      } finally {
        drags.set(null);
      }
    };
    const page = dragging(card);
    for (const l of lays.filter((x) => (x.action as { readonly card: number }).card === card)) expect(tagsWith(page, { "data-action-key": l.key }), l.key).toHaveLength(1);
    const why = laysNowhere(o.turn, rubble.uid as unknown as number);
    expect(why).not.toBeNull();
    expect(tagsWith(dragging(rubble.uid as unknown as number), { "aria-label": html(`Block 1: ${why}`) })).toHaveLength(1);
    expect(tagsWith(render(s), { "aria-label": html(`Block 1: ${why}`) }), "at rest no block says it").toHaveLength(0);
  });

  // T7 r2 fixer, 2026-12-09 (looker-first-timer F7): a Rubble picked up by a click lit every block as a target.
  it("is never picked up by a press when no block takes it", () => {
    const o = engine.observe(frame("fight-hard"));
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    for (const h of hand) {
      const uid = h.uid as unknown as number;
      const lays = o.legal.some((l) => l.action.t === "lay" && l.action.card === uid);
      expect(pressCard(o.turn, null, uid), h.name).toEqual(lays ? { msg: { t: "aim", card: uid } } : { why: laysNowhere(o.turn, uid) });
    }
    expect(hand.some((h) => h.card === game.content.hardJunk)).toBe(true);
  });
});

describe("a foe's words", () => {
  // T7 r2 fixer, 2026-12-09 (looker-rules 7): the Thaw's hover said "Breath of Rime: hits you for 8. Breath of Rime:
  // freezes...", the move's name before each part.
  it("names the move once in its figure's hover", () => {
    const stone = game.content.enemies["delve_ringstone" as keyof typeof game.content.enemies]!;
    const s = frame("encounter-delve_fight_7");
    const e = (engine.observe(s).inner.screen as { readonly enemies: readonly EnemyView[] }).enemies[0]!;
    const topple: IntentView = { ...e.intent!, name: "Topple", hesitate: false, parts: [{ part: "hit", how: null, perHit: 5, hits: 1, byThen: [], flags: ["batter"] }] };
    const words = foeSaid(stone.name, topple, false);
    // One sentence for what he does next (as asked, 2026-12-23), and his health is on his plate.
    expect(words.line).toBe("Topple: it hits you for 5, walls twice as hard.");
  });
});

describe("a tooltip on every control and figure", () => {
  // T7 r2 fixer, 2026-12-09 (looker-rules 8): the reward's Skip and the figure of an arrival told had none.
  it("gives the reward's Skip one", () => {
    const skip = tagsWith(render(frame("reward")), { "data-move-on": "skip" });
    expect(skip).toHaveLength(1);
    expect(skip[0]).toContain('data-tip="Skip"');
  });
  it("gives the figure of an arrival told one", () => {
    const s = frame(FRAME.fightWaits);
    const told = engine.observe(s).turn!.noise!.told;
    expect(told.length).toBeGreaterThan(0);
    const page = render(s);
    told.forEach((t, k) => expect(tagsWith(page, { "data-figure-tip": toldFigure(k), "data-tip": html(t.name) }), t.name).toHaveLength(1));
  });
  // As asked, 2026-12-23: "where somebody waits, the boss's bar carries one notch at half with the waiting one's head by it
  // … Nobody waiting, no notch", "from the fight's first frame".
  it("cuts the boss's bar at the health that calls in who waits, his figure over it, and nobody waiting leaves it whole", () => {
    const s = frame(FRAME.fightWaits), [who] = engine.observe(s).turn!.noise!.told;
    const page = render(s);
    // A boss may have notches of his own rule beside it (the Badger).
    expect([...page.matchAll(/data-hp-cut="([\d.]+)"/g)].map((m) => Math.floor(Number(m[1])))).toContain(who!.low!.hp);
    const at = tagsWith(page, { "data-at-notch": who!.kind });
    expect(at).toHaveLength(1);
    expect(at[0]).toContain(`or as soon as he is down to ${who!.low!.hp} health`);
    const alone = render(frame("tor"));
    expect([alone.includes("data-hp-cut="), alone.includes("data-at-notch=")]).toEqual([false, false]);
  });
  // Regression (a run filmed, 2026-12-23): his figure stood over the empty hill for a second while the boss rose, and the bar came after it.
  it("keeps his figure from the page until the boss stands there, as the boss's plate", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), s = frame(FRAME.fightWaits), kind = engine.observe(s).turn!.noise!.told[0]!.kind;
    store.loadFixture(s);
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    const shown = (there: readonly string[]) => {
      const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PresenceContext.Provider, { value: new Set(there) as never }, createElement(Page, { box: b.box }))));
      const [notch] = tagsWith(page, { "data-at-notch": kind }), of = /data-goes-with="([^"]+)"/.exec(notch!)![1]!, [plate] = tagsWith(page, { "data-plate-of": of });
      return { of, unseen: [notch!, plate!].map((t) => /opacity:0/.test(t)) };
    };
    const { of, unseen } = shown([HERO]);
    expect(unseen).toEqual([true, true]);
    expect(shown([HERO, of]).unseen).toEqual([false, false]);
  });
});

/** Two foes with one kind of mark that stands on a plate all the while: both get the fallen up. */
const menders = (): DelveState => ({ inner: foeFight([{ key: "household" }, { key: "tender" }, { key: "tender2" }], [], { lit: true }).s, row: [] });

describe("Names", () => {
  // T7 r2 fixer, 2026-12-09 (looker-first-timer F5): with Names on, only the intents and the seam took a name; a foe's
  // marks stayed bare, and in the Salt the intents' names were white on the pale ground. The voxel plates are dark in
  // every place, so the names take the page's own pale ink there (fight.tsx `stageWordsInk`; T7 r9 fight unit).
  it("names each mark under its owner, in ink that reads on the place's ground", () => {
    const named = (id: string | DelveState) => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant", labels: true });
      store.loadFixture(typeof id === "string" ? frame(id) : id);
      return renderStore(store);
    };
    const meadow = named(menders());
    const marks = [...meadow.matchAll(/data-mark="([a-z-]+)"/g)].map((m) => m[1]!);
    expect(marks.length).toBeGreaterThan(0);
    for (const g of new Set(marks)) expect(meadow, g).toContain(`data-label-of="${g}"`);
    const heads = tagsWith(named("salt-row"), {}).filter((t) => t.includes("data-head-of="));
    expect(heads.length).toBeGreaterThan(0);
    for (const h of heads) expect(h).not.toContain("color:var(--game-ink-key)");
  });

  // 2026-12-23, as asked: "bring it to 13 or more", with a window 1728 wide.
  it("prints them at 13 px or more at 1728 by 934", () => {
    const b = boxFor({ w: 1728, h: 934 });
    if (!b.ok) throw new Error("no box");
    expect(NAMED_PX * b.box.scale).toBeGreaterThanOrEqual(13);
    expect(voxel.tokens.plate.named).toBe(NAMED_PX);
    expect(chipNamePx(0.65)).toBeGreaterThanOrEqual(NAMED_PX);
  });

  // The shell's own size for the button, 13, came under it with a merge (2026-12-23): "nothing one has to read stands under 16 px at 1728 wide".
  it("writes UNDO at the desk's least reading size, whatever size the shell's button has", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture(frame("salt-row"));
    expect(tagsWith(renderStore(store), { "data-control": "undo" })[0]).toContain("font-size:var(--fs-xs)");
  });

  // T7 r3 fixer, 2026-12-09: a status chip's name (the shell's chip prints it under the chip in the ink of what holds
  // it) stood in the page's pale ink on the plate's pale paper, unreadable, while the marks' names took the plate's ink.
  it("prints a status chip's name in a foe's plate in the plate's ink", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant", labels: true });
    store.loadFixture(frame("salt-row"));
    const page = renderStore(store);
    const lines = tagsWith(page, {}).filter((t) => t.includes("data-marks-of="));
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l).toContain("color:var(--on-plate)");
    expect(page).toContain('data-label-of="ravenous"');
  });
});

describe("a standing wall's mend", () => {
  // Regression (2026-12-23): the shade over a block that takes no card lay over the wall's chips, so what a card held next
  // to a wall under Ring Wall gives it could not be read before the card was let go.
  it("is read over the shade its block wears while a card is held", () => {
    const s = firstFight();
    const wall = engine.observe(s).legal.find((l) => l.action.t === "lay" && l.key.endsWith("@1") && cardData(game, s.inner.run.deck[(l.action as { readonly card: number }).card as never]!.card)?.wall !== undefined)!;
    const laid = engine.step(s, wall.key);
    if (!laid.ok) throw new Error(laid.reason);
    const w = engine.step(laid.state, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    const chips = (aim: number | null): string => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(w.state);
      if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
      const page = renderStore(store);
      return tagsWith(page.slice(0, page.indexOf(`data-value-of="${VALUE.wall(1)}"`)), {}).filter((t) => t.includes('class="row"')).at(-1)!;
    };
    const held = (engine.observe(w.state).legal.find((l) => l.action.t === "lay")!.action as { readonly card: number }).card;
    expect(chips(null)).not.toContain("pointer-events");
    // Over the shade, which keeps the press that says why.
    expect(chips(held)).toMatch(/z-index:1;.*pointer-events:none/);
  });

  // T7 r2 fixer, 2026-12-09 (looker-rules 5): a wall standing behind a Cairn read its own tier's mend ("gains 8") where
  // the Work mended it 12 at salt-iron, and nothing before Work showed the health it would have.
  it("is forecast on its block, and its hover reads at the tier the row raises it to", () => {
    const s = firstFight();
    const o = engine.observe(s);
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const wall = hand.find((h) => h.name === "Drystone Wall")!;
    const r = engine.step(s, KEY.lay(wall.uid as unknown as number, 1));
    if (!r.ok) throw new Error(r.reason);
    const w = engine.step(r.state, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    const t = engine.observe(w.state).turn!;
    const now = t.course.blocks[1]!.stands!;
    expect(now.wall).toBe(true);
    const after = t.after.walls.find((x) => x.at === 1)!;
    expect(after.health, "the Work heals it").toBeGreaterThan(now.health);
    expect(render(w.state)).toContain(`data-value-of="${VALUE.wallAfter(1)}">${after.health}<`);
    // A card that raises the wall: laid on block 1's left, the wall fires a tier higher, and its words say so.
    const h2 = engine.observe(w.state).inner.screen;
    const raiser = (h2.view === "encounter" ? h2.hand : []).find((h) => cardData(game, h.card)?.ops.some((op) => op.op === "tier") === true && engine.observe(w.state).legal.some((l) => l.key === KEY.lay(h.uid as unknown as number, 0)));
    if (raiser === undefined) throw new Error("NO RAISER");
    const raised = engine.step(w.state, KEY.lay(raiser.uid as unknown as number, 0));
    if (!raised.ok) throw new Error(raised.reason);
    const t2 = engine.observe(raised.state).turn!;
    const fire = t2.fires.find((f) => f.uid === now.uid);
    if (fire === undefined || fire.tier <= now.tier) throw new Error("NOT RAISED");
    expect(t2.after.walls.find((x) => x.at === 1)!.health).toBeGreaterThan(after.health);
    const card = engine.observe(raised.state).inner.run.deck.find((c) => (c.uid as unknown as number) === now.uid)!;
    expect(blockWords(t2.course.blocks[1]!, t2.course, faceOf(card, now.uid, engine.observe(raised.state).inner, undefined, fire.tier).said.line).line).toContain("This Work raises it to");
  });
});

describe("a crowded hand", () => {
  // T7 r2 fixer, 2026-12-09: laid out as narrow as it stood in a fan of ten at 1024 by 768, "Once More" lost its last word
  // and "Lampstone" broke inside the word. A whole card is laid out at its full size and scaled; one that lies under
  // the next is laid out in what is in sight of it (hand.tsx, 2026-12-23), so none of its words is cut.
  it("lays a whole card out no narrower than its words need, and a covered one only as far as it is in sight", () => {
    const page = render(frame("hall-8"), 1024, 768);
    const read = (tag: string, what: RegExp): number => Number(what.exec(tag)?.[1] ?? Number.NaN);
    const cards = tagsWith(page, {}).filter((t) => t.includes("data-hand-card=")).map((t) => ({ left: read(t, /[;"]left:([\d.]+)(?:px)?/), w: read(t, /[;"]width:([\d.]+)px/), k: read(t, /transform:scale\(([\d.]+)\)/) }));
    // A3 r1 caps 2 and B12 (P-rules): the hand has no top, and found cards draw more; at the widest course it holds ten or more.
    expect(cards.length).toBeGreaterThanOrEqual(10);
    expect(cards.at(-1)!.w).toBeGreaterThanOrEqual(HAND_LAID[1].w);
    expect(cards.at(-1)!.k).toBeLessThan(1);
    cards.slice(0, -1).forEach((c, i) => expect(c.left + c.w * c.k, `card ${i + 1}`).toBeLessThanOrEqual(cards[i + 1]!.left + 5));
  });
});

// ---- T7 r5 fixer, 2026-12-09: what the lookers of round 5 found on the fight page ----------------------------------------

/** A state with a fight's foes and the fight's noise changed: each foe's health capped, the noise heard set. */
function withFight(s: DelveState, f: { readonly hp?: number; readonly heard?: number; readonly noise?: Readonly<Record<string, unknown>> }): DelveState {
  if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
  const enc = s.inner.screen.enc;
  const mech = enc.mech as Readonly<Record<string, unknown>>;
  const noise = { ...(mech["noise"] as Readonly<Record<string, unknown>>), ...(f.heard === undefined ? {} : { heard: f.heard }), ...(f.noise ?? {}) };
  const enemies = f.hp === undefined ? enc.enemies : enc.enemies.map((e) => ({ ...e, hp: Math.min(e.hp, f.hp!) }));
  return { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, enemies, mech: { ...mech, noise } as NonNullable<typeof enc.mech> } } } };
}

/**
 * The hand with each card `names` names and it lacks made from a card it holds that `names` does not name, from the
 * hand's right end, each keeping its uid and its place: LN109's starter holds no Once More, Cairn, Staircase or
 * Drive Home, so a test that lays one makes it (T7 r9 fight unit, 2026-12-11).
 */
function withNamed(s: DelveState, names: readonly string[]): DelveState {
  if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
  const hand = s.inner.screen.enc.piles.hand.map((h) => h.uid);
  const nameOf = (uid: (typeof hand)[number]): string => game.content.cards[s.inner.run.deck[uid]!.card]?.name ?? "";
  const used = new Set<(typeof hand)[number]>();
  const missing: string[] = [];
  for (const n of names) {
    const u = hand.find((h) => !used.has(h) && nameOf(h) === n);
    if (u === undefined) missing.push(n);
    else used.add(u);
  }
  let deck = s.inner.run.deck;
  const spare = [...hand].reverse().filter((h) => !used.has(h) && !names.includes(nameOf(h)));
  for (const n of missing) {
    const u = spare.shift();
    const id = Object.values(game.content.cards).find((c) => c.name === n)?.id;
    if (u === undefined || id === undefined) throw new Error(`no card in the hand to make a ${n}`);
    deck = { ...deck, [u]: { ...deck[u]!, card: id } };
  }
  return missing.length === 0 ? s : { ...s, inner: { ...s.inner, run: { ...s.inner.run, deck } } };
}

/** Lays hand cards by name, each on its block, in order; a card the hand lacks is made first (`withNamed`). */
function layByName(s: DelveState, lays: readonly (readonly [string, number])[]): DelveState {
  let x = withNamed(s, lays.map(([name]) => name));
  for (const [name, at] of lays) {
    const h = (engine.observe(x).inner.screen as { readonly hand: readonly { readonly uid: unknown; readonly name: string }[] }).hand.find((c) => c.name === name);
    if (h === undefined) throw new Error(`no ${name} in the hand`);
    const r = engine.step(x, KEY.lay(h.uid as unknown as number, at));
    if (!r.ok) throw new Error(`${name} on block ${at + 1}: ${r.reason}`);
    x = r.state;
  }
  return x;
}

describe("what the Work as laid does to who sleeps by the seam", () => {
  // 2026-12-22 (what sleeps in the rock is a choice): the page says it while the card can still be taken back.
  const at = (act: 1 | 2, heard: number, row: readonly (readonly [string, number])[]): DelveState => {
    const s = withFight(frame("tor"), { hp: 1000, heard });
    return layByName({ ...s, inner: { ...s.inner, run: { ...s.inner.run, act } } }, row);
  };
  const DIG = [["Mattock", 2]] as const;
  const saysOf = (s: DelveState) => [.../data-den-does="(\w+)"/.exec(render(s)) ?? []][1];
  it("sleeps, stirs or wakes: his hover says it, no word on his hollow does, and nothing with nothing laid", () => {
    // A stone Mattock digs 4 ore, which is one mark: it wakes him in Act 1 and stirs him in Act 2.
    expect([saysOf(at(1, 0, DIG)), saysOf(at(2, 0, DIG)), saysOf(at(2, 0, [["Once More", 1]])), saysOf(at(2, 0, []))]).toEqual(["wakes", "stirs", "sleeps", undefined]);
    const page = render(at(2, 0, DIG));
    expect(page).toContain("This Work stirs it. It turns over and sleeps on. 2 more waves wake it: ");
    expect(page).not.toMatch(/>Stirs</);
    expect(render(at(2, 0, [["Once More", 1]]))).toContain("This Work lets it sleep. ");
    const r = engine.step(at(2, 0, DIG), KEY.work);
    if (!r.ok) throw new Error("the Work was refused");
    const n = engine.observe(r.state).turn!.noise!;
    expect([n.marks, n.wakesAt, n.next === null]).toEqual([1, 3, false]);
  });
  it("wakes with each Work the dark hears under Echo Stone, with one more asleep there after it", () => {
    // 2026-12-22: the stone lifted every card a tier for each time the dark heard her, and had no price.
    const held = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, relics: ["delve_echostone" as RelicId] } } });
    let s = held(at(2, 0, DIG));
    expect(saysOf(s)).toBe("wakes");
    const r = engine.step(s, KEY.work);
    if (!r.ok) throw new Error("the Work was refused");
    s = r.state;
    const n = engine.observe(s).turn!.noise!;
    expect([n.level, n.marks, n.wakesAt, n.next?.level]).toEqual([1, 0, 1, 2]);
    expect(render(s)).toContain("2 more waves wake it");
    // The last noise short of a wave says that it sleeps on.
    expect(saysOf(held(at(2, 0, [["Once More", 1]])))).toBe("sleeps");
  });
});

describe("a row that wins the fight while its noise wakes something", () => {
  // Looker-rules 1: on the Woken Bear a winning row's rim said "THIS ROW WAKES SOMETHING: Its noise wakes a Starving Wolf
  // (20 health) past the light. It comes in a turn or two.", and the Work said what stirred never came (2.10).
  // 2026-12-22: who sleeps by the seam says it, his eyes open; past the act's boss nobody comes in or goes on ahead.
  const swung = (hp: number) => layByName(withFight(frame("tor"), { hp, heard: 29 }), [
    ["Once More", 1],
    ["Mattock", 2],
  ]);
  it("leaves the one by the seam asleep where nobody comes in, and has his eyes open where he does", () => {
    // The Great Tor at 1 health, the noise one ore short of a mark: Once More fires the Mattock twice on the face, the
    // first fire digs and the second fells the Tor.
    const won = engine.observe(swung(1)).turn!;
    expect(won.after.won).toBe(true);
    expect(won.after.noise!.woke, "the Work passes a mark").not.toBeNull();
    const page = render(swung(1));
    expect(page).not.toContain("This Work wakes it");
    expect(tagsWith(page, { "data-den-wakes": "" })).toHaveLength(0);
    // The same row short of the win wakes him, and says who comes in, as heavy as he comes.
    const t = engine.observe(swung(1000)).turn!;
    expect(t.after.won).toBe(false);
    const den = tagsWith(render(swung(1000)), { "data-den-wakes": "" });
    expect(den).toHaveLength(1);
    // Two waves are full at once, so he is stronger than the page said he was, and it says why (a first player, 2026-12-22:
    // six ore dug in one Work, and the number over him went from 16 to 21 with nothing that said why).
    expect(t.after.noise!.marks - t.noise!.marks).toBe(2);
    expect(den[0]).toContain(`This Work wakes it. Heard twice over: it wakes with ${t.after.noise!.woke!.hp - t.noise!.next!.hp} more health. A Starving Wolf (${t.after.noise!.woke!.hp} health) comes in as the Work ends, and strikes next turn.`);
    const r = engine.step(swung(1000), KEY.work);
    if (!r.ok || r.state.inner.screen.screen !== "encounter") throw new Error("the fight goes on");
    expect(r.state.inner.screen.enc.enemies[0]).toMatchObject({ enemy: "delve_wolf", hp: t.after.noise!.woke!.hp });
  });
});

describe("a digging card laid on a face its tier cannot dig", () => {
  // Looker-rules 2, looker-first-timer F1: in the Salt a slate Pick laid on the salt-iron face hit for 5, and the face's
  // chip said "A Pick or a Mattock laid here digs ore instead of hitting."; the Pick's own words said it digs 2 ore.
  it("says on the face and on the card that it hits instead, and the free face says which tier digs", () => {
    const s0 = frame("encounter-delve_fight_8");
    const o0 = engine.observe(s0);
    const face = o0.turn!.course.blocks.findIndex((b) => b.face);
    expect(render(s0)).toContain(html(faceWords(2)));
    expect(faceWords(2)).toContain("if it activates at level 2 or higher");
    const s = layByName(s0, [["Pick", face]]);
    const t = engine.observe(s).turn!;
    expect(t.fires.find((f) => f.at === face)?.tier, "the Pick activates at the starter's level").toBe(1);
    const page = render(s);
    const line = softWords({ name: "Pick", tier: 1, metal: t.course.seam.metal });
    expect(line).toBe(`Pick activates at level 1, too low to dig ${tierName(t.course.seam.metal)} ore, so it hits instead.`);
    const marks = page.slice(page.indexOf(`data-marks-at="${face}"`), page.indexOf(`data-marks-at="${face}"`) + 3000);
    expect(marks).toContain(html(line));
    expect(marks).not.toContain("digs ore instead of hitting");
    const pick = engine.observe(s).row.find((l) => l.at === face)!.uid;
    expect(laidWords(engine.observe(s), pick, { title: "Pick", line: "Laid on the seam's face, it digs 2 ore instead." }).line).toContain(line);
    // On the meadow the starter's tier digs the face, and the face says no tier.
    expect(render(frame("encounter-delve_fight_2"))).toContain(html(`${faceWords(null)}`));
    expect(faceWords(null)).not.toContain("if it activates");
  });
});

describe("a wave that waits for the cleared room", () => {
  // Looker-rules 3, looker-first-timer F2: Salt-Eels' third eel came in when the last eel fell ("The room is cleared: more
  // come in. Salt-Eel 3 arrives"), and no figure, chip or line had shown it.
  it("waits past the light from the fight's first page, and the last foe's tag says one more comes in", () => {
    const s = frame("encounter-delve_fight_8");
    const o = engine.observe(s).inner;
    const eelHealth = waitingOf({ obs: engine.observe(s), shown: null, view: null } as never).find((w) => w.id === "wave0")!.hp;
    expect(o.screen.view === "encounter" && o.screen.enemies.map((e) => e.maxHp)).toContain(eelHealth);
    const page = render(s);
    expect(tagsWith(page, { "data-waiting": "wave0" })).toHaveLength(1);
    expect(page).toContain(html(`It comes in once every foe in the room has fallen, with ${eelHealth} health.`));
    // A course that fells both eels: the third comes in, and the tags say so.
    const weak = withFight(s, { hp: 1 });
    const lays = (x: DelveState) => engine.observe(x).legal.filter((l) => l.action.t === "lay");
    for (const l1 of lays(weak)) {
      const r1 = engine.step(weak, l1.key);
      if (!r1.ok) continue;
      for (const l2 of lays(r1.state)) {
        const r = engine.step(r1.state, l2.key);
        if (!r.ok) continue;
        const a = engine.observe(r.state).turn!.after;
        if (a.won || !a.foes.every((f) => f.down)) continue;
        expect(clearsRoom(a)).toBe(true);
        const last = a.foes.at(-1)!;
        expect(afterLine(aftersOf(a).get(last.uid)!, a.won)).toBe("It falls, and one more comes in.");
        expect(render(r.state)).toContain(html(`This Work fells every foe in the room, so it comes in then, with ${eelHealth} health.`));
        return;
      }
    }
    throw new Error("no course of two cards fells both eels and leaves the third standing");
  });

  // As asked on 2026-12-22: "who waits is seen at the row's edge from turn one, and the turn before they come in is told."
  it("says by when it comes in all the same, where the fight says so", () => {
    const words = (s: DelveState) => {
      const page = render(s);
      expect(tagsWith(page, { "data-waiting": "wave0" })).toHaveLength(1);
      return [", or at the end of the next turn, with", "It comes in at the end of this turn, once the foes have acted"].map((x) => page.includes(html(x)));
    };
    for (const n of [12, 301]) {
      const first = frame(`encounter-delve_fight_${n}`);
      expect([n, words(first)]).toEqual([n, [true, false]]);
      const r = engine.step(first, KEY.work);
      if (!r.ok) throw new Error(r.reason);
      expect([n, words(r.state)]).toEqual([n, [false, true]]);
    }
  });
});

describe("the one more foe of a fight on Hard", () => {
  // As asked, 2026-12-23: "his head and name with "turn 2" on the room's edge ... the hover says what he is, his health and
  // his first move. No sentence more."
  it("stands at the room's edge from turn one with his name and his turn, and his hover says his health and first move", () => {
    const s = frame("fight-second"), o = engine.observe(s), page = render(s);
    const [him, ...more] = waitingOf({ obs: o, shown: null, view: null } as never);
    expect([more, him!.from, him!.second?.turn]).toEqual([[], "wave", 2]);
    const own = page.slice(page.indexOf('data-waiting="wave0"')).replace(/<svg[\s\S]*?<\/svg>/g, "");
    expect(own.slice(own.indexOf(">") + 1).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().startsWith(`${him!.name} turn 2 ${him!.hp}`), own.slice(0, 400)).toBe(true);
    // The eel of The Thing in the Lake coils first, where his kind opens on another move (2026-12-24).
    const { cases, enemies } = playedGame(o.inner).content, slot = cases[encounterOf(o.inner)!.case.id]!.hardWaves![0].enemies[0];
    expect(slot.opensWith?.[0]).toBe("eel_2");
    const says = `${him!.hp} health. It opens with ${enemies[slot.enemy]!.pattern.actions.find((a) => a.id === "eel_2")!.name}.`;
    const tips = tagsWith(page, { "data-figure-tip": "wave0" });
    expect(tips).toHaveLength(1);
    for (const x of [`data-tip="${him!.name}"`, `data-tip-line="${says}"`]) expect(tips[0]).toContain(x);
    expect(page).not.toContain(html(`${him!.name} is coming`));
  });

  it("stands beside an ordinary room's own second wave, and each says when it comes", () => {
    const s = frame("fight-one-more"), page = render(s);
    const waiting = waitingOf({ obs: engine.observe(s), shown: null, view: null } as never);
    expect(waiting.map((w) => [w.from, w.second?.turn])).toEqual([["wave", 2], ["cleared", undefined]]);
    const line = (id: string) => tagsWith(page, { "data-figure-tip": id })[0]!;
    // Where a fight says what he does first, the sign says that and not his kind's first move.
    const own = playedGame(engine.observe(s).inner).content.cases[encounterOf(engine.observe(s).inner)!.case.id]!.hardWaves![0].enemies[0], kind = playedGame(engine.observe(s).inner).content.enemies[own.enemy]!;
    expect(own.opensWith?.[0]).toBeDefined();
    expect(line("wave0")).toContain(`${waiting[0]!.hp} health. It opens with ${kind.pattern.actions.find((a) => a.id === own.opensWith![0])!.name}.`);
    expect(line("wave1")).toContain(`It comes in once every foe in the room has fallen, with ${waiting[1]!.hp} health.`);
  });
});

describe("a foe waiting past the light", () => {
  // Regression (G2 r2, looker-rules 3): a foe waiting past the light said only when it comes in ("It waits past the light.
  // It comes in next turn or the turn after, with 16 health."), where every foe in the fight gives its pattern in its
  // hover (the stage's "Every enemy's hover shows its pattern").
  it("gives its moves in order in its hover, as a foe in the fight does", () => {
    for (const id of [FRAME.fightWaits, "encounter-delve_fight_8"]) {
      const s = frame(id);
      const o = engine.observe(s);
      const page = render(s);
      const m = { obs: o, shown: null, view: engine.present(s), legal: o.legal, aim: null, dug: [], raised: null, shell: { settings: { labels: false } } } as unknown as Model;
      const waiting = waitingOf(m);
      expect(waiting.length, id).toBeGreaterThan(0);
      for (const t of waiting) {
        // As a row of signs under its words (as asked, 2026-12-23), each with its number.
        const row = movesRow(o.inner, t.enemy as EnemyId, movesOfKind(o.inner, t.enemy))!;
        expect(row.round.length, `${id}: ${t.enemy}`).toBeGreaterThan(0);
        expect([...row.once, ...row.round].every((x) => x.signs.every((s) => s.glyph !== "void" && (s.n ?? 1) > 0)), `${id}: ${t.enemy}`).toBe(true);
        expect(tagsWith(page, { "data-figure-tip": t.id }), `${id}: ${t.id}`).toHaveLength(1);
      }
    }
  });
});

describe("a night thing the light reaches, felled later in the same Work", () => {
  // Looker-rules 4: on Three Wolves a Lampstone, then blows, shied the second wolf and then felled it; its mark said "The
  // light in your row won't do that."
  it("says the light takes its move", () => {
    const s = layByName(withFight(frame("encounter-delve_fight_5"), { hp: 10 }), [
      ["Lampstone", 0],
      ["Once More", 1],
      ["Chisel", 2],
    ]);
    const o = engine.observe(s);
    const shied = o.turn!.after.foes.find((f) => f.down && f.lost);
    expect(shied, "a wolf shies from the light, then falls").toBeDefined();
    expect(nightSaid(s, shied!.uid)).toContain(NIGHT_ROW.lost);
    expect(nightSaid(s, shied!.uid)).not.toContain(NIGHT_ROW.kept);
  });
});

describe("a wall laid now and fired twice", () => {
  // Looker-rules 6: Once More, then a Drystone Wall: the wall fired twice at slate, its face said "10 +5", and nothing
  // showed the 15 it stands with.
  it("shows over its block the health it stands with", () => {
    const s = layByName(frame("encounter-delve_fight_2"), [
      ["Once More", 0],
      ["Drystone Wall", 1],
    ]);
    const t = engine.observe(s).turn!;
    expect(t.fires.filter((f) => f.at === 1)).toHaveLength(2);
    const health = t.after.walls.find((w) => w.at === 1)!.health;
    expect(render(s)).toContain(`data-value-of="${VALUE.wallAfter(1)}">${health}<`);
    // Fired once, it stands with what its face says, and no tag repeats it.
    const once = layByName(frame("encounter-delve_fight_2"), [["Drystone Wall", 1]]);
    expect(render(once)).not.toContain(`data-value-of="${VALUE.wallAfter(1)}"`);
  });
});

describe("a foe's status line", () => {
  // Looker-screen 1: over the lower half of every foe's plate a hover showed nothing wherever no chip stood: the line lay
  // over the plate and took the pointer across its whole box.
  it("takes no pointer itself, so the plate under it hears a hover; its chips each take one", () => {
    const page = render(frame("fell-woken"));
    const lines = tagsWith(page, {}).filter((t) => t.includes("data-marks-of="));
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l).toContain("pointer-events:none");
    const items = tagsWith(page, {}).filter((t) => t.includes("data-line-items="));
    expect(items).toHaveLength(lines.length);
    for (const i of items) expect(i).toContain("pointer-events:auto");
  });
});

describe("the marks' names on the plates, with Names on", () => {
  // Regression (G2 r2, looker-screen 5): with Names on, a live fight of the Great Tor and two wolves read 34 words at
  // rest against the owner's 30: "Lit, Night, Snaps" under each wolf, and "Loses its move" under each wolf that lost its
  // move. A kind of mark is named on the first plate that wears it, and a lost move is one word.
  it("names each kind of mark once on the stage, on the first plate that wears it", () => {
    let seen = 0;
    for (const id of ["fight", "fell-lit", "fell-woken", "beside", "salt-row", "hall-row", "tor", "two Menders"]) {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant", labels: true });
      store.loadFixture(id === "two Menders" ? menders() : frame(id));
      const page = renderStore(store);
      // Each mark on a plate (MarkView: its glyph, its number, and with Names on its name), and whether it is named.
      const chunks = page.split('data-mark="').slice(1).map((c) => c.slice(0, Math.min(...['data-mark="', "data-marks-of=", "data-card=", "data-head-of="].map((x) => (c.indexOf(x) < 0 ? c.length : c.indexOf(x))))));
      const marks = chunks.map((c) => c.slice(0, c.indexOf('"')));
      const names = chunks.flatMap((c) => [...c.matchAll(/data-label-of="([^"]+)"/g)].map((x) => x[1]!));
      for (const g of new Set(marks)) {
        expect(names.filter((x) => x === g).length, `${id}: ${g}`).toBeLessThanOrEqual(1);
        expect(names, `${id}: ${g} named once`).toContain(g);
      }
      if (marks.length > new Set(marks).size) seen++;
    }
    // The case the finding names: a kind of mark worn by more than one foe on a stage.
    expect(seen).toBeGreaterThan(0);
    expect(glyphs.lost.title.split(/\s+/)).toHaveLength(1);
  });
});

describe("the seam's chip, with Names on", () => {
  // Regression (G2 r2, looker-screen 8): with Names on, "Seam" under the seam's chip lay half on the seam block's pale
  // top, white on it at 1.9:1.
  it("stands with its name on a plate of the tooltip's inks", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant", labels: true });
    store.loadFixture(frame("fight"));
    const page = renderStore(store);
    const seam = courseOf(store.obs()!)!.seam;
    const chips = tagsWith(page, { role: "img" }).filter((t) => t.includes(`aria-label="${seam.ore} ${tierName(seam.metal)} ore`));
    expect(chips.length).toBeGreaterThan(0);
    for (const t of chips) {
      expect(t).toContain("background:var(--tip)");
      expect(t).toContain("color:var(--on-tip)");
    }
    expect(page).toContain('data-label-of="ore"');
  });
});

describe("a chip's name on the stage, with Names on", () => {
  // Looker-first-timer F6: at the rim's top a chip's name, white at 11 px, lay half on the Fell's pale sky band and half on
  // the heather.
  it("stands on a plate of its own at the rim", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant", labels: true });
    store.loadFixture(frame(FRAME.fightWaits));
    const page = renderStore(store), told = page.indexOf(`data-waiting="${toldFigure(0)}"`);
    expect(told).toBeGreaterThan(0);
    const chip = tagsWith(page.slice(told), { role: "img" })[0]!;
    expect(chip).toContain("background:var(--tip)");
    expect(chip).toContain("color:var(--on-tip)");
  });
});

describe("the page after a fight won", () => {
  // Looker-first-timer F5: no page said the fight was won, and the forge's row was there when the ore covered a raise and
  // gone when it did not, with nothing to say a raise takes 3 ore.
  it("is the fight's own room with what is offered in its rock, and shows her tiles only while there is ore for one", () => {
    const page = render(frame("reward"));
    // 2026-12-23, asked for: the end of a won fight is a place, with "No headline, no "TAKE A CARD.", no sheet"; its tiles
    // lie there "only when there is ore enough for one; no panel, no sentence".
    expect(tagsWith(page, { "data-won-room": "" })).toHaveLength(1);
    expect(tagsWith(page, { "data-slab": "" })).toHaveLength(3);
    expect(tagsWith(page, { "data-way-on": "" })).toHaveLength(1);
    expect(page).not.toMatch(/<h[1-6]|Take a card\.|You won the fight|Raise a card with/);
    expect(page).not.toContain("data-forge-head");
    const s = frame("reward");
    const poor: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ore: {} } } } } };
    expect(forgeOffers(engine.observe(poor), engine.observe(poor).legal)).toHaveLength(0);
    const p = render(poor);
    expect(p).not.toContain('data-region="forge"');
    const run = frame("run");
    const p2 = render({ ...run, inner: { ...run.inner, run: { ...run.inner.run, mech: { ...run.inner.run.mech, course: { ore: { 2: 1 } } } } } });
    expect(tagsWith(p2, { "data-forge-price": "2:3" })).toHaveLength(1);
    // The ore held is her belt's (T7 r9 p1 fixer, 2026-12-11, looker-rules 10; L60).
    expect(p2).not.toMatch(/You have (?!\d+ of \d+ health)/);
  });

  // T7 r11 fixer, 2026-12-11 (looker-rules 7): on Hard after Wolves at the Door, the Mattock raised left 1 ore of 4, and
  // the forge still read "Raise a card with ore." over the raised tile alone: the price line showed only while no tile
  // stood. With nothing on offer the forge says why, in place of its invitation.
  it("keeps the raised tile where it lies after a raise that leaves too little ore, with no invitation to another", () => {
    const s = frame("reward");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture({ ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ore: { 2: 4 } } } } } });
    const before = renderStore(store);
    const offer = forgeOffers(store.obs(), store.obs()!.legal)[0]!;
    expect(store.press(offer.key)).toBeNull();
    store.settleNow();
    expect(forgeOffers(store.obs(), store.obs()!.legal), "1 ore of 3 raises nothing").toHaveLength(0);
    const page = renderStore(store);
    expect(tagsWith(page, { "data-raised": String(offer.card!.uid) })).toHaveLength(1);
    expect(page).not.toContain("data-forge-head");
    expect(textOf(page)).not.toContain("Raise a card");
  });
});

// ---- T7 r6 fixer, 2026-12-09: what the lookers of round 6 found on the fight page ----------------------------------------

/** A fight's foe set just in (core rule 54: it came in during your turn and sits out the coming foes' turn). */
function withJustIn(s: DelveState, k: number): { readonly s: DelveState; readonly uid: number } {
  if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
  const enc = s.inner.screen.enc;
  const uid = enc.enemies[k]!.uid as unknown as number;
  return { uid, s: { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e, i) => (i === k ? { ...e, justIn: true } : e)) } } } } };
}

describe("a foe just in", () => {
  // Looker-rules 2: on Salt-Eels an eel just in read "Lash: hits you 2 times for 8" and its tag "43 health left. The foes
  // act after that."; it did nothing in the foes' turn, and a wall laid against it was a block spent on nothing.
  it("says on its intent that it does nothing when the foes act, and no tag says it acts then", () => {
    const { s, uid } = withJustIn(frame("encounter-delve_fight_8"), 0);
    const enc = engine.observe(s).inner.screen as EncounterView;
    const just = enc.enemies.find((e) => (e.uid as unknown as number) === uid)!;
    expect(just.intent?.parts.some((p) => p.part === "hit"), "its move after this turn hits").toBe(true);
    const page = render(s);
    const head = page.slice(page.indexOf(`data-head-of="${foeFigure(uid)}"`)).split("</div></div>")[0]!;
    expect(head).toContain('data-chip-glyph="waits"');
    // 2026-12-23, as asked: "above a head only what the foe is about to do". What it does after that is in its figure's
    // words and its row of moves, and under its feet nothing counts it a second time (2026-12-24).
    expect(head).not.toContain('data-chip-glyph="hit"');
    expect(head).toContain(html(JUST_IN_LINE.slice(0, -1)));
    const line = page.split(`data-marks-of="${foeFigure(uid)}"`)[1]!.split("</div>")[0]!;
    expect(line).not.toContain("data-chip-glyph");
    expect(line).not.toContain("Next turn");
    expect(tagsWith(page, { "data-figure-tip": foeFigure(uid) })[0]).toContain(html(`${JUST_IN_LINE.slice(0, -1)}, then uses ${just.intent!.name}.`));
    expect(head).not.toContain("Next turn, ");
    // A foe not just in still shows its move.
    const other = enc.enemies.find((e) => (e.uid as unknown as number) !== uid)!;
    const shown = page.slice(page.indexOf(`data-head-of="${foeFigure(other.uid as unknown as number)}"`)).split("</div></div>")[0]!;
    expect(shown).toContain("data-chip-glyph=");
    expect(shown).not.toContain('data-chip-glyph="waits"');
    // A course that hits it and leaves it standing: its tag says it does nothing when the foes act.
    const hits = engine
      .observe(s)
      .legal.flatMap((l) => {
        const r = l.action.t === "lay" ? engine.step(s, l.key) : null;
        return r === null || !r.ok ? [] : [r.state];
      })
      .find((x) => {
        const f = engine.observe(x).turn!.after.foes.find((y) => y.uid === uid)!;
        return !f.down && f.hp < just.hp;
      });
    expect(hits, "a card laid hits it and leaves it standing").toBeDefined();
    const laid = hits!;
    const after = engine.observe(laid).turn!.after.foes.find((f) => f.uid === uid)!;
    const tag = afterLine(after, false, true);
    expect(tag).toContain(JUST_IN_LINE);
    expect(tag).not.toContain("The foes act after that");
    const p2 = render(laid);
    const marks = p2.split(`data-marks-of="${foeFigure(uid)}"`)[1]!.split("</div>")[0]!;
    expect(marks).toContain(html(JUST_IN_LINE));
    expect(marks).not.toContain("The foes act after that");
  });
});

describe("a Work that leaves Wren to the foes' hits", () => {
  // Looker-first-timer F1: on the Woken Bear, Wren at 17 and the bear's Maul 18, no wall laid: every foe carried a tag and
  // Wren none, so she read as safe, and the foes' turn ended the run.
  it("tags Wren that she falls when the foes act, and no longer once a wall stands between", () => {
    const digger = frame("encounter-delve_a1_orchard");
    // The Heave as the forecast reads it at full health, then Wren one short of it (the pack's numbers move by round).
    const maul = engine.observe(digger).turn!.after.hero.struck;
    expect(maul, "the Heave is shown and lands").toBeGreaterThan(10);
    const s: DelveState = { ...digger, inner: { ...digger.inner, run: { ...digger.inner.run, hp: maul - 1 } } };
    const t = engine.observe(s).turn!;
    expect(t.after.hero.struck).toBe(maul);
    const page = render(s);
    const tag = tagsWith(page, { "data-after-falls": HERO });
    expect(tag).toHaveLength(1);
    expect(page).toContain(`data-value-of="${VALUE.afterHit(HERO)}">${maul}<`);
    expect(page).toContain(html(`The foes' hits take ${maul}, more than you have.`));
    expect(page).toContain(`data-value-of="${VALUE.afterHp(HERO)}">0<`);
    // A Drystone Wall laid takes the first 10 of the Heave: the rest reaches her, and no tag says she falls.
    const walled = layByName(s, [["Drystone Wall", 0]]);
    expect(engine.observe(walled).turn!.after.hero.struck).toBeLessThan(maul - 1);
    const p2 = render(walled);
    expect(tagsWith(p2, { "data-after-falls": HERO })).toHaveLength(0);
    expect(p2).not.toContain("more than you have");
    // At full health nothing says she falls.
    expect(tagsWith(render(digger), { "data-after-falls": HERO })).toHaveLength(0);
  });
});

describe("a digging card fired twice, whose first fire empties the seam", () => {
  // Looker-rules 3: on The Stones Get Up, Once More and a slate Mattock on the face: the face's chip said "digs 4 of its
  // 4 bluesilver ore this Work, instead of hitting.", and the Mattock's second fire struck the stone for 12.
  it("says on the face that its other fire hits", () => {
    const s = layByName(frame("encounter-delve_fight_2"), [
      ["Once More", 1],
      ["Mattock", 2],
    ]);
    const o = engine.observe(s);
    const dig = digFires(o)!;
    expect(dig.took, "the first time empties the seam").toBe(o.turn!.course.seam.ore);
    expect(dig.hits).toBe(1);
    const words = digWords(o.turn!.course, dig);
    expect(render(s)).toContain(html(words));
    expect(words).toContain("The other time it hits");
    expect(words).not.toContain("instead of hitting");
    // Its face says both, the dig first.
    expect(rowFace(o, s.row[1]!.uid)!.face).toMatchObject({ first: `Dig ${dig.took}`, text: expect.stringMatching(/^Hit \d+\.$/) });
    // Fired once, it digs instead of hitting, and says so.
    const once = engine.observe(layByName(frame("encounter-delve_fight_2"), [["Mattock", 2]]));
    expect(digWords(once.turn!.course, digFires(once)!)).toContain("instead of hitting");
  });
});

describe("a reward whose choice opens the next fight at once", () => {
  // Looker-first-timer F2: after the Woken Bear, with 3 bluesilver ore and the forge offering Pick and Chisel, Sledgehammer was
  // taken as after every earlier fight, and the Great Tor began at once: the raise was lost, and nothing said so. The map
  // comes before every stop after the act's first now (content/map.ts `waits`), so a raise is never lost.
  /** The same reward with `ore` bluesilver to spend at the forge. */
  const withOre = (s: DelveState, ore: number): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ...(s.inner.run.mech?.["course"] as object), ore: { 2: ore } } } } } });

  // ADDENDUM 10 item 7 (2026-12-19): the reward before the bunk named the act's boss, and its choice began the boss's
  // fight through the bunk with no map shown, which read as a skipped choice. The boss waits on the run page now, its
  // one stop (content/map.ts `waits`), so no reward's choice opens it.
  it("never opens the act's boss: the boss waits on the run page, its one stop", () => {
    const s = frame(FRAME.bossWay);
    const o = engine.observe(s);
    expect(o.inner.screen.view).toBe("board");
    expect(forgeOffers(o, o.legal), "the forge offers no raise").toEqual([]);
    const ways = o.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [{ key: l.key, stop: l.action.action.stop }] : []));
    expect(ways).toHaveLength(1);
    expect(s.inner.run.map?.stops.find((x) => x.id === ways[0]!.stop)?.kind).toBe(LAST_STOP);
    expect(render(s)).toContain(`data-action-key="${html(ways[0]!.key)}"`);
    const r = engine.step(s, ways[0]!.key);
    if (!r.ok) throw new Error(r.reason);
    const fight = engine.observe(r.state).inner.screen;
    if (fight.view !== "encounter") throw new Error("the boss's stop opened no fight");
    expect(fight.case.id, "the one boss this run was dealt").toBe(bossCase(game, s.inner.run));
  });

  it("names no fight while the forge has a raise to offer: the choice opens the run page, the raise still to take", () => {
    const s = withOre(frame("reward"), 9);
    const o = engine.observe(s);
    expect(forgeOffers(o, o.legal).length, "the forge offers a raise").toBeGreaterThan(0);
    expect(o.next).toBeNull();
    expect(render(s)).not.toContain("data-next-fight");
    const r = engine.step(s, o.legal.find((l) => l.key.startsWith("skipCard"))!.key);
    if (!r.ok) throw new Error(r.reason);
    expect(r.state.inner.screen.screen).toBe("board");
    expect(engine.observe(r.state).legal.some((l) => l.action.t === "inner" && l.action.action.t === "mech")).toBe(true);
  });

  // T7 r9 p1 fixer, 2026-12-11 (looker-first-timer F6): after the Great Tor the reward said "Act two starts as soon as
  // you take a card or skip.", and health went from 41 to 62 at the act's end with only the screen reader's line to say
  // so. The boss's reward says the act is over and what it gives back.
  it("says on the boss's reward that the act is over, and the health its end gives back", () => {
    const s = frame("encounter-delve_fight_7");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    let x: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 41, day: game.content.economy.daysPerAct }, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } };
    for (let i = 0; i < 6 && x.inner.screen.screen === "encounter"; i++) {
      const lay = engine.observe(x).legal.find((l) => l.action.t === "lay");
      const r = engine.step(x, lay === undefined ? KEY.work : x.row.length === 0 ? lay.key : KEY.work);
      if (!r.ok) throw new Error(r.reason);
      x = r.state;
    }
    x = pastKeepsakes(x);
    const o = engine.observe(x);
    expect(o.inner.screen.view).toBe("reward");
    expect(o.next?.act).toBe(2);
    const gained = (start: string): number => {
      const r = engine.step(x, o.legal.find((l) => l.key.startsWith(start))!.key);
      if (!r.ok) throw new Error(r.reason);
      return r.state.inner.run.hp - x.inner.run.hp;
    };
    const heal = gained("takeCard");
    expect(heal).toBeGreaterThan(0);
    expect(o.next?.heal).toBe(heal);
    // A skip pays nothing of its own (BRIEF 5.101), so the act's end gives back the same either way.
    expect(gained("skipCard")).toBe(heal);
    // T7 r11 fixer, 2026-12-11 (looker-screen 3): the act's end in four words and its heal as a mark by the health glyph,
    // with the sentence in its tooltip; as sentences the page held 49 words at rest against its 30, two heals in a row.
    expect(nextWords(o.next!)).toBe("Act one is over.");
    expect(nextTip(o.next!)).toEqual({ title: "Act two", line: `It starts as soon as you take a card or skip, and you get back ${heal} more health.` });
    const page = render(x);
    expect(page).toContain(html(nextWords(o.next!)));
    const mark = tagsWith(page, { "data-act-heal": String(heal) });
    expect(mark).toHaveLength(1);
    expect(mark[0]).toContain(`aria-label="${html(nextTip(o.next!).line)}"`);
  });

  // 2026-12-24, as asked: on Hard the boss of Act 2 gives back a part of what she has lost, by one plain rule, "true on the
  // page where she gets it". The boss of Act 1, and every boss on Regular, says what it said.
  it.each([["hard", 2, ", half of what you have lost"], ["hard", 1, ""], ["regular", 2, ""]] as const)("says on %s how much of what she has lost the boss of act %i gives back", (difficulty, act, rule) => {
    const s = frame(act === 1 ? "encounter-delve_fight_7" : "encounter-delve_fight_14");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    let x: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, act, difficulty, hp: 41, day: game.content.economy.daysPerAct }, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } };
    for (let i = 0; i < 6 && x.inner.screen.screen === "encounter"; i++) {
      const lay = engine.observe(x).legal.find((l) => l.action.t === "lay");
      const r = engine.step(x, lay === undefined ? KEY.work : x.row.length === 0 ? lay.key : KEY.work);
      if (!r.ok) throw new Error(r.reason);
      x = r.state;
    }
    x = pastKeepsakes(x);
    const { next } = engine.observe(x), left = x.inner.run.hp;
    const back = difficulty === "regular" ? 70 - left : Math.floor(((70 - left) * (act === 2 ? 5 : 9)) / 10);
    expect(next!.heal).toBe(back);
    expect(nextTip(next!).line).toBe(`It starts as soon as you take a card or skip, and you get back ${back} more health${rule}.`);
    expect(render(x)).toContain(html(nextTip(next!).line));
  });
});

describe("a card that hits for the ore dug this fight", () => {
  // Looker-first-timer F4: Burst the Vein laid with no ore dug got no tag and no "Changes nothing" chip, and nothing on
  // the fight screen counted the ore dug this fight; its face read "1× ore all".
  /** The Orchard's fight with its Pick made a Burst the Vein, and `dug` ore dug already in this fight. */
  function withBurst(dug: number): { readonly s: DelveState; readonly uid: number } {
    const s = frame("encounter-delve_a1_orchard");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const uid = enc.piles.hand.find((h) => s.inner.run.deck[h.uid]?.card === kindId("pick"))!.uid;
    const mech = enc.mech as Readonly<Record<string, Readonly<Record<string, unknown>>>>;
    const x: DelveState = {
      ...s,
      inner: {
        ...s.inner,
        run: { ...s.inner.run, deck: { ...s.inner.run.deck, [uid]: { ...s.inner.run.deck[uid]!, card: kindId("burst") } } },
        // A3 r1 (LN167 R5): Burst the Vein counts the ore dug beyond the seam's own (P-lode's), so the dug ore is that.
        screen: { ...s.inner.screen, enc: { ...enc, mech: { ...mech, course: { ...mech["course"], dug, beyond: dug } } as NonNullable<typeof enc.mech> } },
      },
    };
    return { s: layByName(x, [["Burst the Vein", 0]]), uid: uid as unknown as number };
  }

  it("reads what it strikes for with the ore it shakes loose itself, and with more once some is dug", () => {
    const none = withBurst(0);
    const t0 = engine.observe(none.s).turn!;
    expect([t0.idle.some((i) => i.why === "empty"), t0.counted[none.uid]]).toEqual([false, { oreBeyond: 1 }]);
    const three = withBurst(3);
    const t3 = engine.observe(three.s).turn!;
    expect(t3.idle.some((i) => i.why === "empty")).toBe(false);
    // Its hit for the four ore, each its size at the tier as laid more than the one before: 1, 2, 3 and 4 of them (the card's data: P-lode's).
    const op = KINDS.burst.course.ops.find((x) => x.op === "hitPer")!;
    const per = op.op !== "hitPer" ? 0 : typeof op.per === "number" ? op.per : sizeAt(courseTuning(game), op.per, 1);
    expect(t3.counted[three.uid]).toEqual({ oreBeyond: 4 });
    const o = engine.observe(three.s);
    const c = o.inner.run.deck.find((x) => (x.uid as unknown as number) === three.uid)!;
    const laid = faceOf(c, three.uid, o.inner, 1, undefined, t3.counted[three.uid], null, t3.dealt[three.uid]);
    expect(laid.face.first).toBe(`Hit ${10 * per}`);
    expect(laid.said.line).toContain("So far you have dug 3 ore beyond the seam's own in this fight.");
    // The course draws it so.
    const p3 = render(three.s);
    const card = p3.slice(p3.indexOf(`aria-label="Lift Burst the Vein`));
    const whole = card.slice(0, card.indexOf("</button>"));
    expect(whole.slice(whole.indexOf('class="card-text"')).replace(/^[^>]*>/, "").replace(/<[^>]+>/g, "")).toMatch(new RegExp(`^Hit ${10 * per}(?!\\d)`));
  });
});

describe("a wall standing in the first fight", () => {
  // Looker-first-timer F5: the laid wall's chip said "Hits that pass your Guard strike it before you." in the first
  // fight, where no card gave Guard and Wren's plate never showed it. LN109's starter holds three Braces, so the first
  // fight shows Guard, and a wall's words say a hit meets her Guard first (rule course.guard-first) on a page that says
  // what Guard does (T7 r9 fight unit, 2026-12-11).
  it("names Guard only once the first fight's opening has said what Guard does", () => {
    const walled = ["fell-row", "fell-woken", "fell-lit", "fell-face-wall"].filter((id) => courseOf(engine.observe(frame(id)))?.blocks.some((b) => b.stands?.wall === true && !b.stands.flat) === true);
    expect(walled.length, "a first-fight frame with a wall standing").toBeGreaterThan(0);
    for (const id of walled) expect(render(frame(id)), id).toContain(html(wallLine(null)));
    // The opening's hand holds a Brace, whose words name Guard, a word that says what it does when pointed at.
    if (!wallLine(null).includes("Guard")) return;
    const o = engine.observe(frame("fight"));
    const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
    const guard = hand.find((h) => cardData(game, h.card)?.ops.some((op) => op.op === "guard") === true);
    expect(guard, "a card that gives Guard in the opening hand").toBeDefined();
    expect(faceOf(guard!, guard!.uid as unknown as number, o.inner).said.line).toMatch(/\bGuard\b/);
    expect(client.words.keywords?.["Guard"]).toBe(GUARD_LINE);
  });
});

describe("the reward after a fight that healed Wren", () => {
  // 2026-12-23: on Hard a won fight gives back 6 in every act (content/index.ts `HARD_HEALS`).
  it.each([["hard", 1, 6], ["hard", 2, 6], ["hard", 3, 6], ["regular", 1, 18], ["regular", 3, 18]] as const)("a fight won on %s in act %i gives back %i, and the reward says so", (difficulty, act, n) => {
    const s = frame("encounter-delve_fight_4");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const hurt: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, difficulty, act, hp: 30, day: 1 }, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(hurt);
    for (const key of [store.obs()!.legal.find((l) => l.action.t === "lay" && (l.action as { readonly at: number }).at === 0)!.key, KEY.work]) {
      expect(store.press(key)).toBeNull();
      store.settleNow();
    }
    expect(store.obs()!.inner.run.hp).toBe(30 + n);
    expect(renderStore(store)).toContain(`Each fight you win gives back ${n} health, up to your full 70.`);
  });

  // Looker-first-timer F10: the heal after each fight was said only in the screen reader's line; the reward said "You
  // won the fight.", and the top bar's health changed with no word.
  it("says the health she got back, and says nothing of it once the page moves on", () => {
    const s = frame("encounter-delve_fight_4");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const hurt: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 30, day: 1 }, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(hurt);
    for (const key of [store.obs()!.legal.find((l) => l.action.t === "lay" && (l.action as { readonly at: number }).at === 0)!.key, KEY.work]) {
      expect(store.press(key)).toBeNull();
      store.settleNow();
    }
    const o = store.obs()!;
    expect(o.inner.screen.view).toBe("reward");
    const got = o.inner.run.hp - 30;
    expect(got, "the fight's end heals her").toBeGreaterThan(0);
    const page = renderStore(store);
    // A mark by the health glyph on the line that says the fight was won, its sentence its label and tooltip (T7 r11 fixer,
    // 2026-12-11, looker-screen 3).
    expect(tagsWith(page, { "data-healed": String(got) })).toHaveLength(1);
    // The rule with its number, not the sum over again (2026-12-22, a first player: +4, +12, +5, and nothing said why).
    const heals = { n: healAfterCase(game, s.inner.run), byAct: s.inner.run.difficulty === "hard" };
    expect(page).toContain(`aria-label="${html(healedWords(got, o.inner.run.maxHp, heals))}"`);
    expect(healedWords(4, 70, { n: 12, byAct: false })).toBe("Each fight you win gives back 12 health, up to your full 70.");
    expect(healedWords(16, 70, { n: 12, byAct: false })).toBe("Each fight you win gives back 12 health, up to your full 70. Your cards and keepsakes gave 4 more.");
    // Taking the card leaves the reward: the run page says nothing of it.
    expect(store.press(o.legal.find((l) => l.key.startsWith("takeCard"))!.key)).toBeNull();
    store.settleNow();
    expect(renderStore(store)).not.toContain("data-healed");
  });
});

describe("the reward after a fight won, what the fight paid", () => {
  // Regression (G2 r1 p1, looker-rules 5, looker-first-timer F9): the reward said the heal, and the fight's gold and the
  // ore it dug went into the bar with no word, so a newcomer could not tell where the gold came from.
  it("draws the gold and the ore the fight put in the run, each a glyph and its number, and none once the page moves on", () => {
    const s = frame("fell-woken");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const low: DelveState = { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(low);
    const before = store.obs()!;
    for (let i = 0; i < 12 && store.obs()!.inner.screen.view === "encounter"; i++) {
      const lay = store.obs()!.legal.find((l) => l.action.t === "lay");
      if (lay !== undefined) {
        expect(store.press(lay.key)).toBeNull();
        store.settleNow();
        continue;
      }
      expect(store.press(KEY.work)).toBeNull();
      store.settleNow();
    }
    const o = store.obs()!;
    expect(o.inner.screen.view).toBe("reward");
    const gold = o.inner.run.gold - before.inner.run.gold;
    expect(gold, "the fight pays gold").toBeGreaterThan(0);
    const page = renderStore(store);
    expect(tagsWith(page, { "data-won-gold": String(gold) })).toHaveLength(1);
    expect(page).toContain(`aria-label="${html(wonGoldWords(gold))}"`);
    for (const [metal, n] of Object.entries(o.ore)) {
      const got = n - (before.ore[metal] ?? 0);
      if (got > 0) expect(tagsWith(page, { "data-won-ore": String(got), "data-won-metal": metal }), metal).toHaveLength(1);
    }
    expect(store.press(o.legal.find((l) => l.key.startsWith("takeCard"))!.key)).toBeNull();
    store.settleNow();
    expect(renderStore(store)).not.toContain("data-won-gold");
  });

  // Regression (G2 r2, looker-first-timer F10): after one raise at the forge on the reward page, the heading dropped the
  // fight's gold and ore, and the raised card's tile jumped from fifth place to first.
  it("keeps what the fight paid, and the forge's tiles where they stood, after a raise on its page", () => {
    const s = frame("fell-woken");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const low: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ore: { 2: 9 } } } }, screen: { ...s.inner.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } } as DelveState;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(low);
    for (let i = 0; i < 12 && store.obs()!.inner.screen.view === "encounter"; i++) {
      const lay = store.obs()!.legal.find((l) => l.action.t === "lay");
      expect(store.press(lay === undefined ? KEY.work : lay.key)).toBeNull();
      store.settleNow();
    }
    const o = store.obs()!;
    expect(o.inner.screen.view).toBe("reward");
    const page = renderStore(store);
    const won = tagsWith(page, { "data-won-gold": "" }).length + (page.match(/data-won-gold="\d+"/g) ?? []).length;
    expect(won, "the fight's gold is drawn").toBeGreaterThan(0);
    const order = (p: string) => [...p.matchAll(/aria-label="Raise ([^"]+?) to /g)].map((m) => m[1]);
    const tilesBefore = order(page);
    const offers = forgeOffers(o, o.legal);
    expect(offers.length).toBeGreaterThan(1);
    // The last tile raised, so a tile that jumps to first is seen.
    const last = offers.at(-1)!;
    expect(store.press(last.key)).toBeNull();
    store.settleNow();
    const after = renderStore(store);
    expect(after.match(/data-won-gold="\d+"/g), "the fight's gold, after a raise").toEqual(page.match(/data-won-gold="\d+"/g));
    expect(after.match(/data-won-ore="\d+"/g) ?? [], "the ore won, after a raise").toEqual(page.match(/data-won-ore="\d+"/g) ?? []);
    // Every tile still offered stands where it stood; the raised card stands in its tile's place.
    const tilesAfter = order(after);
    expect(tilesAfter.filter((n) => n !== last.card!.name)).toEqual(tilesBefore.filter((n) => n !== last.card!.name && tilesAfter.includes(n)));
    expect(after.indexOf(`data-raised="${last.card!.uid}"`), "the raised card's tile").toBeGreaterThan(after.indexOf(`aria-label="Raise ${tilesBefore[0]}`));
    // And over a reload: the save keeps what the fight gave while its reward stands.
    const model = store.getSnapshot().model;
    expect(model.gained, "the fight put gold in the run").not.toBeNull();
    const kept = client.slice.kept!;
    const local: Local = { ...client.slice.init(), gained: model.gained ?? null, healed: 7 };
    const back = kept.read(JSON.parse(JSON.stringify(kept.write(local))))!;
    expect(back.gained).toEqual(model.gained);
    expect(back.healed).toBe(7);
  });
});

describe("the draw and discard piles", () => {
  // Looker-first-timer F10: the draw and discard piles showed only a count, and a press on either showed its tooltip,
  // not its cards.
  it("open a drawer of their cards when pressed, the draw pile's in no order a draw could be read from", () => {
    // The first fight with the last hand card in the discard pile.
    const s0 = frame("fell-woken");
    if (s0.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s0.inner.screen.enc;
    const gone = enc.piles.hand.at(-1)!;
    const s: DelveState = { ...s0, inner: { ...s0.inner, screen: { ...s0.inner.screen, enc: { ...enc, piles: { ...enc.piles, hand: enc.piles.hand.slice(0, -1), discard: [...enc.piles.discard, gone.uid] } } } } };
    const o = engine.observe(s).inner;
    if (o.screen.view !== "encounter") throw new Error("no fight");
    expect(drawPileOf(o)).toHaveLength(o.screen.unseenCount);
    expect(discardOf(o).map((c) => c.uid)).toEqual([gone.uid]);
    const names = drawPileOf(o).map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    const page = render(s);
    for (const c of [CONTROL.draw, CONTROL.discard]) expect(tagsWith(page, { "data-control": c }).filter((t) => t.startsWith("<button")), c).toHaveLength(1);
    /** A drawer of the game's, by name, over a state. */
    const drawer = (name: string, x: DelveState): string => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(x);
      const b = boxFor({ w: 1440, h: 900 });
      if (!b.ok) throw new Error("no box");
      const model = { obs: engine.observe(x), shown: null, view: engine.present(x), legal: engine.observe(x).legal, aim: null, dug: [], raised: null, opening: null, shell: {} } as unknown as Model;
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(client.views.drawers[name]!, { box: b.box, model, send: () => {} })));
    };
    const shown = drawer("discard", s);
    for (const c of discardOf(o)) expect(shown).toContain(`>${html(c.name)}</span>`);
    const draw = drawer("draw", s);
    for (const c of drawPileOf(o)) expect(draw).toContain(`>${html(c.name)}</span>`);
    // An empty pile's drawer says so.
    expect(drawer("discard", s0)).toContain("No cards are in the discard pile.");
    // The shell titles each drawer by the game's words.
    expect(client.words.drawers).toMatchObject({ draw: "Draw pile", discard: "Discard pile" });
  });
});

// ---- T7 r7 fixer, 2026-12-10: the band round, and the three lookers' findings -------------------------------------

/** A page rendered with a store's settings. */
function renderWith(s: DelveState, settings: { readonly labels?: boolean }, w = 1440, h = 900): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", ...settings });
  store.loadFixture(s);
  return renderStore(store, w, h);
}

/** The first fight with the hand card at `i` made the card of kind `kind`. */
function withKind(s: DelveState, kind: Parameters<typeof kindId>[0], i = 0): { readonly s: DelveState; readonly uid: number } {
  if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
  const enc = s.inner.screen.enc;
  const uid = enc.piles.hand[i]!.uid;
  return { s: { ...s, inner: { ...s.inner, run: { ...s.inner.run, deck: { ...s.inner.run.deck, [uid]: { ...s.inner.run.deck[uid]!, card: kindId(kind) } } } } }, uid: uid as unknown as number };
}

describe("the figures' band, on the fight page (looker-screen 1)", () => {
  it("draws a laid card's window on the card's own paper, and the hand's in the night", () => {
    const s = layByName(frame("encounter-delve_fight_2"), [["Pick", 0]]);
    const page = render(s);
    const laid = page.slice(page.indexOf('aria-label="Lift Pick'));
    // The card's box, inside the lift's button and round the card's peek (G2: a laid card is drawn with its peek).
    const wrapper = tagsWith(laid.slice(0, laid.indexOf('class="card"')), {}).find((t) => t.includes("--ground:")) ?? "";
    expect(wrapper).toContain("--ground:var(--card)");
    expect(wrapper).toContain("--paper:var(--on-card)");
    // A hand card keeps the shell's window.
    const hand = page.slice(page.indexOf(`data-zone="${ZONE.hand}"`));
    expect(hand.slice(0, hand.indexOf('class="card"'))).not.toContain("--ground:var(--card)");
  });

  it("meets the hand's band by its tone, with no pale line across the page", () => {
    const band = tagsWith(render(firstFight()), { "data-region": "band" })[0]!;
    expect(band).not.toContain("border-top");
  });

  it("draws no tier over a card the row raises: the Cairn says what it gives, and the card stands up with its number marked", () => {
    // A first hand with a Cairn and another card one block wide (the starter holds no Cairn: a hand card is made one).
    const found = Array.from({ length: 60 }, (_, k) => withNamed(startFight(k + 1, "regular"), ["Cairn"])).flatMap((s) => {
      const o = engine.observe(s);
      const hand = o.inner.screen.view === "encounter" ? o.inner.screen.hand : [];
      const other = hand.find((c) => c.name !== "Cairn" && cardData(game, c.card) !== null && (o.turn?.widths[c.uid as unknown as number] ?? 2) === 1 && o.legal.some((l) => l.key === KEY.lay(c.uid as unknown as number, 1)));
      return hand.some((c) => c.name === "Cairn") && other !== undefined ? [{ s, other }] : [];
    })[0];
    expect(found, "a first hand with a Cairn").toBeDefined();
    const s = found!.s;
    const laid = layByName(s, [["Cairn", 0], [found!.other.name, 1]]);
    const t = engine.observe(laid).turn!;
    expect(t.fires.some((f) => f.at === 0)).toBe(true);
    const page = render(laid);
    expect(tagsWith(page, { "data-fire-mark": "0" }), "the Cairn activates at its own level, once").toHaveLength(0);
    expect(tagsWith(page, { "data-fire-mark": "1" }), "the card the Cairn raises").toHaveLength(0);
    expect([tagsWith(page, { "data-gives": String(laid.row[0]!.uid) }).length, tagsWith(page, { "data-lifted": String(laid.row[1]!.uid) }).length]).toEqual([1, 1]);
  });

  it("draws everything on a plate in the plate's ink: its statuses and its after tag take no white chip", () => {
    const page = render(frame("salt-row"));
    for (const t of tagsWith(page, {}).filter((x) => x.includes("data-marks-of="))) expect(t).toContain("--chip:var(--plate)");
    // The plate itself keeps no framed chip, but its one chip, the Guard shield, takes Guard's own ink, or it was the
    // plate's colour and could not be seen (T7 r9 p1 fixer, 2026-12-11, looker-screen 2).
    for (const t of tagsWith(page, {}).filter((x) => x.includes("data-plate-of="))) {
      expect(t).toContain("--chip:var(--game-ink-guard)");
      expect(t).toContain("--chip-frame:var(--plate)");
    }
  });
});

describe("the composed screens (looker-screen 1)", () => {
  it("compose the Old Country's widest course with its cards laid, as every other composed fight is", () => {
    const f = (scriptedFrames ??= script(null).frames).find((x) => x.tags.includes(composeTag("old-country-8")))!;
    expect(f.id).toBe("hall-8-row");
    expect((f.save as DelveState).row.length).toBeGreaterThan(0);
  });
});

describe("a foe's words, in sentences (looker-rules 1)", () => {
  const move = (name: string, parts: IntentView["parts"]): IntentView => ({ action: "a" as never, name, text: name, hesitate: false, nothing: null, parts });
  const spear = move("Spear", [{ part: "hit", how: null, hits: 2, perHit: 14, byThen: [], flags: ["reach"] }]);
  const bite = move("Bite", [{ part: "hit", how: "bite", hits: 1, perHit: 14, byThen: [], flags: [] }]);
  const firm = move("Stand Firm", [{ part: "block", amount: 6, to: "self" } as never, { part: "status", status: "rise", stacks: 1, on: "self" } as never]);
  it("says each part of a move with a verb, and two hits are never 'this hit'", () => {
    const words = [foeSaid("Maren", spear, false).line, foeSaid("Noonman", firm, false).line, foeSaid("Eel", bite, false, true).line];
    for (const w of words) for (const s of w.split(/(?<=\.) /)) expect(s, w).toMatch(/\b(is|has|hits|gains|gives|adds|freezes|calls|walks|heals|pass|passes|strike|strikes|uses|does|can|came)\b/);
    expect(words[0]).toContain("Spear: it hits you 2 times past your walls for 14.");
    expect(words[0]).not.toMatch(/this hit/i);
    expect(words[1]).toContain("Stand Firm: it gains 6 Guard and 1 Rise.");
    expect(words[2]).not.toContain("Next turn, ");
    expect(words[2]).toContain("so it does nothing this turn, then uses Bite.");
  });
});

describe("a wall that fires twice in the Work it is built (looker-rules 3)", () => {
  it("says it gains health each time it fires after it is built, never once a Work", () => {
    expect(wallLine(null)).not.toMatch(/each Work|each later Work/);
    expect(wallLine(null)).toMatch(/each turn after the one it is laid in/);
    const walled = ["fell-row", "fell-woken", "fell-lit", "fell-face-wall"].find((id) => courseOf(engine.observe(frame(id)))?.blocks.some((b) => b.stands?.wall === true && !b.stands.flat) === true)!;
    expect(render(frame(walled))).toContain(html(wallLine(null)));
  });
});

describe("a card the course never lays (looker-rules 5)", () => {
  it("shows no width on its face", () => {
    const junk = Object.entries(game.content.cards).filter(([, d]) => d.type === "junk");
    expect(junk.length).toBeGreaterThan(0);
    const o = engine.observe(firstFight()).inner;
    for (const [id, d] of junk) {
      const f = faceOf({ uid: 0 as never, card: id as never, name: d.name, text: "", type: d.type, rarity: d.rarity, tier: 1, tierMark: { word: null, plus: 0 } } as never, 0, o);
      expect(f.face.text, d.name).not.toContain("{glyph:width}");
    }
  });
});

describe("the discard pile, as play leaves it (looker-screen 2)", () => {
  it("is a count with no drawer while it is empty, as it is at every turn after the first Work", () => {
    const r = engine.step(firstFight(), KEY.work);
    if (!r.ok) throw new Error(r.reason);
    const o = engine.observe(r.state).inner;
    expect(o.screen.view === "encounter" && o.screen.discard.length).toBe(0);
    const page = render(r.state);
    expect(tagsWith(page, { "data-control": CONTROL.discard })).toHaveLength(0);
    const pile = tagsWith(page, { "data-zone": ZONE.discard })[0]!;
    expect(pile).not.toContain("Press it to see");
    // The draw pile, holding cards, still opens.
    expect(tagsWith(page, { "data-control": CONTROL.draw }).filter((t) => t.startsWith("<button"))).toHaveLength(1);
  });
});

describe("a fight by keyboard (looker-screen 4)", () => {
  it("lets a hand card take focus and be picked up, and then every block that takes it is a button", () => {
    const s = firstFight();
    const page = render(s);
    const cards = tagsWith(page, {}).filter((t) => t.includes("data-hand-card="));
    expect(cards.length).toBeGreaterThan(0);
    for (const c of cards) {
      expect(c).toContain('tabindex="0"');
      expect(c).toContain('role="button"');
    }
    expect(PICK_KEYS.has("Enter")).toBe(true);
    // Picked up, the card's lays are buttons a Tab reaches.
    const o = engine.observe(s);
    const lay = o.legal.find((l) => l.action.t === "lay")!;
    const uid = (lay.action as { readonly card: number }).card;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.send({ kind: "local", msg: { t: "aim", card: uid } });
    const aimed = renderStore(store);
    expect(tagsWith(aimed, {}).filter((t) => t.startsWith("<button") && t.includes(`data-action-key="lay:${uid}@`)).length).toBeGreaterThan(0);
  });
});

describe("Wren's tag while a foe in the dark acts (looker-first-timer F1)", () => {
  it("says a foe in the dark can still hit her, and says nothing of it with none", () => {
    const s = firstFight();
    const o = engine.observe(s);
    const enc = o.inner.screen as EncounterView;
    const hidden = enc.enemies.filter((e) => e.intentHidden === true && !e.justIn);
    expect(hidden.length, "the first fight has a foe in the dark").toBeGreaterThan(0);
    const n = darkActing(enc.enemies, o.turn!.after);
    expect(n).toBe(hidden.length);
    const page = render(s);
    expect(tagsWith(page, { "data-after-dark": HERO })).toHaveLength(1);
    expect(page).toContain(html(nextLine(o.turn!.after.hero, false, n)));
    // With every foe in the light, no such words.
    const lit: DelveState = s.inner.screen.screen === "encounter" ? { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...s.inner.screen.enc, enemies: s.inner.screen.enc.enemies.slice(0, 1) } } } } : s;
    const o1 = engine.observe(lit);
    expect(darkActing((o1.inner.screen as EncounterView).enemies.filter((e) => e.intentHidden !== true), o1.turn!.after)).toBe(0);
    const h = { was: 6, hp: 6, block: 0, snapped: 0, struck: 0, hits: 0, next: 6, kept: 0 };
    expect(nextLine(h, false)).not.toMatch(/dark/);
  });
});

describe("a card that turns a foe to stone, in the Work being replayed (looker-first-timer F2)", () => {
  it("robs the foe of its move from the fire on, as its tag before Work said", () => {
    const { s: s0, uid } = withKind(frame("encounter-delve_fight_2"), "pail");
    const r = engine.step(s0, KEY.lay(uid, 0));
    if (!r.ok) throw new Error(r.reason);
    const st = r.state;
    const o = engine.observe(st);
    const lost = o.turn!.after.foes.filter((f) => f.lost && !f.down).map((f) => f.uid);
    expect(lost.length, "the Pail takes a move").toBeGreaterThan(0);
    const at = (fired: number) => ({ obs: o, shown: o, view: { ...engine.present(st), fired }, legal: o.legal, aim: null, dug: [], shell: {} }) as unknown as Model;
    expect([...stonedNow(at(0))]).toEqual([]);
    expect([...stonedNow(at(1))].sort()).toEqual([...lost].sort());
  });
});

describe("the ore dug in a fight (looker-first-timer F3)", () => {
  it("shows on her belt what this fight has dug, paid when it is won", () => {
    const s = frame("encounter-delve_fight_2");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const mech = enc.mech as Readonly<Record<string, Readonly<Record<string, unknown>>>>;
    const dug: DelveState = { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: { ...enc, mech: { ...mech, course: { ...mech["course"], dug: 3 } } as NonNullable<typeof enc.mech> } } } };
    expect(dugNow(engine.observe(dug))).toMatchObject({ n: 3 });
    const page = render(dug);
    expect(tagsWith(page, { "data-value-of": VALUE.dug })).toHaveLength(1);
    expect(page).toMatch(new RegExp(`data-value-of="${VALUE.dug}"[^>]*>3<`));
    expect(oreWords(2, 0, 3).line).toContain("This fight has given 3 more so far, yours when you win.");
    expect((scriptedFrames ??= script(null).frames).length).toBeGreaterThan(0);
    expect(render(s)).not.toContain(`data-value-of="${VALUE.dug}"`);
  });
});

describe("Guard, where Wren first gets it (looker-first-timer F4)", () => {
  it("says what Guard does, and never 'left' of Guard she did not have", () => {
    const line = nextLine({ was: 68, hp: 68, block: 6, snapped: 0, struck: 0, hits: 4, next: 68, kept: 0 }, false);
    expect(line).not.toMatch(/Guard left/);
    // It is the word Guard that says it, pointed at (the page's keywords), and the shield on her plate.
    expect(client.words.keywords?.["Guard"]).toBe(GUARD_LINE);
  });
});

describe("a forge offer (looker-first-timer F5)", () => {
  it("says what it costs in its hover, and names its glyphs with Names on", () => {
    const s = frame("reward");
    const o = engine.observe(s);
    const offers = forgeOffers(o, o.legal);
    expect(offers.length).toBeGreaterThan(0);
    expect(offerWords(offers[0]!).line).toContain(`It costs ${offers[0]!.hub.price}.`);
    const named = renderWith(s, { labels: true });
    const forge = named.slice(named.indexOf('data-region="forge"'));
    expect(forge).toContain('data-label-of="tier"');
    expect(forge).toContain('data-label-of="ore"');
  });
});

// ---- T7 r9 fight unit, 2026-12-11: the roads' counts, things beside the course, a foe's moves in order ------------------

/** A box's left, top, width and height as an inline style draws it. */
const boxOf = (tag: string): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } => {
  // A length of 0 is written with no unit ("left:0").
  const n = (k: string) => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)(?:px|(?=[;"]))`).exec(tag)?.[1]);
  return { x: n("left"), y: n("top"), w: n("width"), h: n("height") };
};

describe("things beside the course (asks T4-beside, T3-lamp-beside, T5-lightroom-leaves, T5-beside-marks)", () => {
  // T5 r9 looker-screen V4: a Lampstone, Temper and Light the Room beside the course were one lamp drawn left of block 1
  // with one line, "still lights every foe", for all three, and their three fires one mark "fires it 3 times" left of the
  // window's edge; Light the Room's number and Temper's count were nowhere.
  for (const [w, h] of [[1024, 768], [1440, 900]] as const)
    it(`draws each as itself, in a slot of its own inside the window, with its number or its count, at ${w} by ${h}`, () => {
      const s = frame(FRAME.beside);
      const o = engine.observe(s);
      const beside = o.turn!.course.beside;
      // A3 r1 (bold B1, B3): Temper and Light the Room keep their blocks; the Lampstone and the Glowworm Jar leave theirs.
      expect(beside.map((b) => b.name).sort()).toEqual(["Glowworm Jar", "Lampstone"]);
      const page = render(s, w, h);
      const col = boxOf(tagsWith(page, { "data-zone": ZONE.beside })[0]!);
      const items = tagsWith(page, {}).filter((t) => t.includes("data-beside="));
      expect(items).toHaveLength(2);
      for (const t of items) {
        const r = boxOf(t);
        expect(col.x + r.x, t).toBeGreaterThanOrEqual(0);
        expect(col.y + r.y, t).toBeGreaterThanOrEqual(0);
        expect(col.x + r.x + r.w, t).toBeLessThanOrEqual(w);
        expect(col.y + r.y + r.h, t).toBeLessThanOrEqual(h);
      }
      // Each says what it is: each light still lights every foe.
      const said = (name: string) => items.find((t) => t.includes(`data-tip="${html(name)}`))!;
      expect(said("Lampstone")).toContain(html("still lights every foe"));
      expect(said("Glowworm Jar")).toContain(html("still lights every foe"));
      // No fire mark stands for a thing beside the course: each fires once, at its own tier.
      expect(tagsWith(page, { "data-fire-mark": "-1" })).toHaveLength(0);
    });
});

describe("the roads' counts (asks T4-drive-op, T4-road-ops, T5-fold-chip; LN107)", () => {
  // LN107: the page went blank whenever Drive Home was drawn: opLine had no case for its op.
  it("draws a hand that holds Drive Home, and Drive Home laid after a Cairn says its Cairn and what it strikes for", () => {
    const s = withNamed(frame("fight"), ["Cairn", "Drive Home"]);
    const hand = render(s);
    expect(hand).toContain('data-region="fight"');
    expect(hand).toContain('aria-label="Drive Home"');
    const laid = layByName(s, [["Cairn", 0], ["Drive Home", 1]]);
    const o = engine.observe(laid);
    const drive = o.row.find((l) => l.at === 1)!.uid;
    const scale = o.turn!.scales[drive]!;
    expect(scale).toMatchObject({ op: "hitStanding", count: 1 });
    const page = render(laid);
    expect(page).toContain(`data-value-of="${VALUE.scale(drive)}">1<`);
    // A3 r1 (bold B2): the laid card's face reads one hit's size and the hits it makes as the Work fires it.
    const c = o.inner.run.deck.find((x) => (x.uid as unknown as number) === drive)!;
    const tier = Math.max(...o.turn!.fires.filter((f) => f.uid === drive).map((f) => f.tier));
    const { first } = faceOf(c, drive, o.inner, 1, tier, undefined, scale).face;
    expect(scale.op === "hitStanding" ? scale.times : null).toBe(2);
    expect(first).toMatch(/^Hit \d+×2$/);
  });

  // A3 r1 cap 5: every Fold counts, so neither of two is marked as not counting.
  it("shows a standing Fold's walls, marks no Fold as not counting, and gives a Fold no spike number", () => {
    const s = frame(FRAME.twoFolds);
    const o = engine.observe(s);
    const folds = o.turn!.course.blocks.filter((b) => b.stands?.name === "Ring Wall");
    expect(folds).toHaveLength(2);
    const page = render(s);
    for (const b of folds) {
      const sc = o.turn!.scales[b.stands!.uid]!;
      expect(sc.op).toBe("foldMend");
      expect(page).toContain(`data-value-of="${VALUE.scale(b.stands!.uid)}">${"count" in sc ? sc.count : ""}<`);
      // A spike that never grows shows no number (it read 0, "grows each time it fires").
      expect(page).not.toContain(`data-value-of="${VALUE.spike(b.at)}"`);
      const chip = tagsWith(page, { "data-scale-of": String(b.stands!.uid) })[0]!;
      expect(chip.includes('data-counts="false"'), `${b.at}`).toBe(sc.op === "foldMend" && !sc.counts);
    }
    expect(folds.filter((b) => tagsWith(page, { "data-scale-of": String(b.stands!.uid), "data-counts": "false" }).length === 1)).toHaveLength(0);
  });
});

describe("a fire that changes nothing, with cards to its right (ask T5-alone-line)", () => {
  it("says nothing is to its right only when nothing is, and names the edges for Temper", () => {
    const temper = cardData(game, kindId("temper"));
    const grain = cardData(game, kindId("grain"));
    expect(idleWords({ at: 0, uid: 1, why: "alone", right: 0 }, temper).line).toBe(IDLE_WORDS.alone.line);
    expect(idleWords({ at: 0, uid: 1, why: "alone", right: 2 }, temper).line).toBe("No tool is to its right for it to raise.");
    expect(idleWords({ at: 0, uid: 1, why: "alone", right: 2 }, grain).line).not.toContain("Nothing is to its right");
    expect(idleWords({ at: 0, uid: 1, why: "nothing" }, grain)).toEqual(IDLE_WORDS.nothing);
  });
});

describe("the waves toward who sleeps by the seam (ask T5-ring-half)", () => {
  it("are drawn from the noise heard, its part of one included", () => {
    const s = withFight(frame("fight"), { heard: 15 });
    const seen: number[] = [];
    const den = vi.spyOn(look, "den").mockImplementation((x) => {
      seen.push(x.heard);
      return () => "";
    });
    try {
      render(s);
    } finally {
      den.mockRestore();
    }
    const n = engine.observe(s).turn!.after.noise!;
    expect(seen).toContain(n.heard);
  });
});

describe("a foe's moves in order (ask T3-moves-order; LN53, LN67)", () => {
  it("lists them under its hover's words, marks the next while it can be read, and says when it picks at random", () => {
    const o = engine.observe(frame(FRAME.moves));
    const enemies = o.inner.screen.view === "encounter" ? o.inner.screen.enemies : [];
    const read = enemies.find((e) => e.moves?.next !== undefined)!;
    const unread = enemies.find((e) => e.moves !== undefined && e.moves.next === undefined && e.intentHidden === true)!;
    expect(read, "a foe whose next move is read").toBeDefined();
    expect(unread, "a foe whose next move is in the dark").toBeDefined();
    const row = (e: EnemyView) => movesRow(o.inner, e.enemy, e.moves, { intent: e.intent, course: courseOf(o), uid: e.uid as unknown as number, held: false })!;
    const order = read.moves!.then.kind === "cycle" ? read.moves!.then.order : [], all = row(read);
    expect(all.said).toContain(order.join(", then "));
    expect(all.said).toContain(`Next is ${[...read.moves!.opener, ...order][read.moves!.next!]}.`);
    expect([all.round.length, [...all.once, ...all.round].filter((x) => x.next).length]).toEqual([order.length, 1]);
    expect([...row(unread).once, ...row(unread).round].some((x) => x.next)).toBe(false);
    expect(movesLine({ opener: [], then: { kind: "pick", options: ["Bite", "Tear", "Howl"] } })).toBe("It picks its move at random from Bite, Tear and Howl.");
    expect(movesLine(undefined)).toBeNull();
  });
});

describe("Struck Lode's ore, in the Work being replayed (ask T5-loosed-beat)", () => {
  // T7 r9 integrator, 2026-12-11: beats.tsx held Struck Lode's block lit for the ore it shakes loose, and nothing on the
  // page said why the ore on it rose.
  it.each([["lode", "Struck Lode", null], ["burst", "Burst the Vein", "Burst the Vein"]] as const)("shows the ore %s shakes loose over its block while it fires, and not at rest", (kind, name, blast) => {
    const clock = new ManualClock();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    store.setSettings({ speed: "normal" });
    const { s, uid } = withKind(frame("encounter-delve_fight_2"), kind);
    store.loadFixture(s);
    store.settleNow();
    const lay = store.obs()!.legal.find((l) => l.action.t === "lay" && l.action.card === uid && l.action.at === 0);
    expect(lay, `${name} lays on block 1`).toBeDefined();
    expect(store.press(lay!.key)).toBeNull();
    store.settleNow();
    expect(renderStore(store)).not.toContain(html(looseWords(name, 1, blast).line));
    expect(store.press(KEY.work)).toBeNull();
    let seen = false;
    for (let t = 0; t < 400 && !seen; t++) {
      clock.advance(25);
      seen = renderStore(store).includes(html(looseWords(name, 1, blast).line));
    }
    expect(seen, "the ore shaken loose shows while it activates, and whose it is").toBe(true);
  });
});

describe("the ore a Work wins, in the Work being replayed", () => {
  // 2026-12-22, a player's Hard run: Lucky Find's ore for the last foe never came, and for an earlier one it showed only
  // on the win page. Her belt's count rises as each piece of ore lands, the killing blow's too.
  it("rises on her belt as it lands, before the page turns to the win", () => {
    const clock = new ManualClock();
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: createReplayer });
    store.setSettings({ speed: "normal" });
    const { s, uid } = withKind(frame("encounter-delve_a1_orchard"), "luckyfind");
    if (s.inner.screen.screen !== "encounter") throw new Error("no fight");
    const enc = s.inner.screen.enc;
    const last = { ...enc, waves: [], enemies: enc.enemies.slice(0, 1).map((e) => ({ ...e, hp: 1, block: 0 })) };
    store.loadFixture({ ...s, inner: { ...s.inner, screen: { ...s.inner.screen, enc: last } } });
    store.settleNow();
    const before = oreItems(store.obs()!).reduce((n, x) => n + x.n + x.dug, 0);
    expect(store.press(store.obs()!.legal.find((l) => l.action.t === "lay" && l.action.card === uid && l.action.at === 0)!.key)).toBeNull();
    store.settleNow();
    expect(store.press(KEY.work)).toBeNull();
    const chip = new RegExp(`data-value-of="${VALUE.dug}"[^>]*>1<`);
    let landed = false;
    for (let t = 0; t < 400 && !landed; t++) {
      clock.advance(25);
      landed = chip.test(renderStore(store));
    }
    expect(landed, "the ore shows on her belt in the Work").toBe(true);
    store.settleNow();
    expect(store.obs()!.inner.screen.view).toBe("reward");
    // Won, this Fight pays its own ore on top (course/forge.ts `plainPay`).
    expect(oreItems(store.obs()!).reduce((n, x) => n + x.n + x.dug, 0)).toBe(before + 1 + plainPay(game, last.caseId)!.n);
  });
});

describe("the names under a row of marks, with Names on (the input spec names.spec.ts)", () => {
  // T7 r9 integrator, 2026-12-11: Drive Home's row (its fire, its Cairns' count chip and the seam) was shrunk to fit its
  // block, and with Names on the Cairn's name read 6.7 px at 1024 by 768, under the text floor of 8.
  it("draws every row of marks whole with Names on", () => {
    const scales = (page: string): number[] => [...page.matchAll(/data-marks-scale="([0-9.]+)"/g)].map((x) => Number(x[1]));
    for (const [w, h] of [[1024, 768], [2560, 1440]] as const) {
      const on = scales(renderWith(frame("example-2"), { labels: true }, w, h));
      expect(on.length, "example-2 draws rows of marks").toBeGreaterThan(0);
      expect(on.every((s) => s === 1), `${w} by ${h}`).toBe(true);
    }
  });
});

describe("the smallest words of a row of marks (screen.text-size)", () => {
  // T7 r9 integrator, 2026-12-11: Drive Home's row (its fire, its Cairns' count and the seam) shrank to 0.61 to fit its
  // block at 1024 by 768, and the count read 7.69 px, under the floor of 8.
  it("never shrinks a row so far that a chip's number falls under the text floor at any size of the grid", () => {
    for (const [i, [w, h]] of SIZE_GRID.entries()) {
      const b = boxFor({ w, h });
      if (!b.ok) continue;
      expect(18 * 0.7 * MARKS_LEAST * b.box.scale, `${w} by ${h}`).toBeGreaterThanOrEqual(LIMITS["screen.text-floor"].value[i]!);
    }
    for (const [w, h] of [[1024, 768], [1280, 720]] as const) {
      const rows = [...render(frame("example-2"), w, h).matchAll(/data-marks-scale="([0-9.]+)"/g)].map((x) => Number(x[1]));
      expect(rows.length).toBeGreaterThan(0);
      for (const k of rows) expect(k, `${w} by ${h}`).toBeGreaterThanOrEqual(MARKS_LEAST);
    }
  });
});
