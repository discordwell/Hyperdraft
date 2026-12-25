// Lord Alabaster's collection on the page (hung.tsx), at the desk and on a phone: each piece says what it will add to his
// hit before anything is played, the cards that would bring one down say so, what a card picked up says of him is what he
// does once it is played, and a piece that is down says that its kind's points count double. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/hung.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, fight } from "../../content/keys.ts";
import { COLLECTION, DOWN, LOOSE, UP, pieceHits, piecePast } from "../../mechanics/line/spots-bosses.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import { type BlessingId, type DebtRun, KINDS } from "../../mechanics/types.ts";
import { edit, fightOf, lineIn } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import { stampOf } from "../fight.tsx";
import { landLine } from "../bill-words.ts";
import { looseEnd } from "../hung.tsx";
import client from "../index.tsx";
import { popAt, popsAt } from "../pops.tsx";
import type { Shape } from "../shape.tsx";
import { signFoot } from "../spot-sign.tsx";
import { mechOf } from "../shape.tsx";
import { encounterOf, layoutFor } from "../table.tsx";
import { ahead, playLooked } from "../would.ts";

/** A trick of each kind. */
const FOUR = ["kickflip", "five_o", "windmill", "nose_grab"] as const;
const HAND = ["kickflip", "smith", "five_o", "ollie", "brace"] as const;
const dealt = (difficulty: Difficulty): GameState => plantHand(game, fightOf(game, fight("a3-collection"), [...HAND, ...Array.from({ length: 10 }, () => "brace")], { hp: 200, difficulty }), [...HAND]);

/** The fight's page at rest; with a card of the hand picked up, once what it would do has been worked out. */
async function page(state: GameState, size: readonly [number, number], card: string | null = null): Promise<string> { return (await opened(state, size, card)).html; }
async function opened(state: GameState, [w, h]: readonly [number, number], card: string | null = null) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  if (card !== null) {
    const uid = uidOf(state, card), o = store.getSnapshot().model.obs!;
    store.send({ kind: "local", msg: { t: "aim", card: uid } });
    const key = playLooked(o, uid, null)!;
    ahead.begin(o);
    ahead.first(key);
    while (ahead.read(o, key) === undefined) await new Promise((r) => setTimeout(r, 1));
  }
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk", w >= 1000);
  if (!b.ok) throw new Error("no box");
  return { html: renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box }))), model: store.getSnapshot().model, box: b.box };
}
const uidOf = (s: GameState, card: string): number => Object.values(s.run.deck as unknown as Record<string, { uid: number; card: string }>).find((c) => c.card === card)!.uid;
const does = (s: GameState, key: string): GameState => {
  const r = step(game, s, legalActions(game, s).find((l) => l.key === key)!.action);
  if (!r.ok) throw new Error(key);
  return r.state;
};
/** Each piece by its kind: where it is and the number on it. */
const pieces = (html: string): Readonly<Record<string, string>> => Object.fromEntries([...html.matchAll(/data-hung="(\w+)" data-hung-is="(\w+)".*?<\/svg>([^<]*)<\/span>/g)].map((m) => [m[1]!, `${m[2]} ${m[3]}`]));
/** What the cards in her hand are stamped with, left to right. */
const stamps = (html: string): readonly string[] => [...html.matchAll(/data-stale="".*?(?:<\/svg>|<\/i>|<\/span>)?(\+\d+)<\/span>/g)].map((m) => m[1]!);

describe.each([[[1728, 934]], [[844, 390]]] as const)("Lord Alabaster's collection at %s", (size) => {
  it.each(["hard", "regular"] as const)("says on every piece, and on every card that brings one down, what it adds (%s)", async (difficulty) => {
    const n = pieceHits(difficulty === "hard"), html = await page(dealt(difficulty), size);
    expect(pieces(html)).toEqual({ spin: `up ${n}`, grind: `up ${n}`, hands: `up ${n}`, flip: `up ${n}` });
    // On a card the same number: the Kickflip and the 5-0 have one symbol each and the Smith two; the Ollie and the Brace none.
    expect([...stamps(html)].sort()).toEqual([`+${n}`, `+${n}`, `+${2 * n}`].sort());
  });
  it("says before a card is played what it makes of his hit, then has the piece over her, then in the pool with a ×2", async () => {
    const s = dealt("hard"), n = pieceHits(true), hit = n - piecePast(true), kick = uidOf(s, "kickflip");
    expect(await page(s, size)).not.toContain(`data-blow="${hit}"`);
    expect(await page(s, size, "kickflip")).toContain(`data-blow="${hit}"`);
    const played = does(s, `play:${kick}`), on = await page(played, size);
    expect(pieces(on)).toMatchObject({ flip: `loose ${n}`, spin: `up ${n}` });
    expect(pieces(await page(does(played, "endTurn:ride"), size))).toMatchObject({ flip: `down ×${COLLECTION.counts}`, spin: `up ${n}` });
  });
  // Regression (played by mouse, 2026-12-24): with the last piece off its chain, all those over her head said 0.
  it("says on a piece over her what it hits for once none hangs any more", async () => {
    const all = [...FOUR], s = plantHand(game, fightOf(game, fight("a3-collection"), [...all, ...Array.from({ length: 10 }, () => "brace")], { hp: 200, difficulty: "hard" }), all);
    const loose = all.reduce((at, card) => does(at, `play:${uidOf(at, card)}`), s), n = pieceHits(true);
    expect(pieces(await page(loose, size))).toEqual({ spin: `loose ${n}`, grind: `loose ${n}`, hands: `loose ${n}`, flip: `loose ${n}` });
  });
});

// Regression (played and looked at, 2026-12-24): on a phone two Styles in play stood on the ×2 of the bowl in the pool; on a desk what her
// parts did came up over the red 25 over her head; and what hung over her was one heap from the third piece on.
describe.each([[1728, 934], [1440, 900], [1024, 768], [844, 390], [932, 430]] as const)("each has a place of its own at %sx%s", (w, h) => {
  type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  const phone = w < 1000, apart = (a: Box, b: Box): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
  const px = (style: string, of: string): number => Number(new RegExp(`(?:^|;)${of}:(-?[\\d.]+)px`).exec(style)?.[1]);
  /** The labels on the pieces, as wide as the widest of them comes out. */
  const labels = (html: string): readonly Box[] => [...html.matchAll(/data-hung-is="(\w+)" style="([^"]*)"/g)].map(([, is, style]) => {
    const [wide, high] = phone ? [44, 18] : [68, 36];
    return { x: px(style!, "left") - wide / 2, y: px(style!, "top") - (is === "down" ? high : 0), w: wide, h: high };
  });
  const at = (now: number): GameState => edit(game, dealt("hard"), (es) => {
    lineIn(game, es.state).spot.trick!.on = KINDS.map(() => now);
    const p = es.enc.piles;
    p.habits.push(...p.unseen.splice(0, 5));
    for (const [i, uid] of p.habits.entries()) (es.run.deck[uid] as { card: string }).card = (["muscle_memory", "ambidextrous", "deja_vu", "no_pads", "hangtime"] as const)[i]!;
  });
  it("the four that hang over her, side by side under the sign", async () => {
    const { html, model, box } = await opened(at(LOOSE), [w, h]), all = labels(html);
    expect(all).toHaveLength(4);
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(apart(a, b), JSON.stringify([a, b])).toBe(true)));
    // Between the sign and her head.
    const { hero } = layoutFor(box, encounterOf(model.obs)!), head = hero.feet.y - hero.height * 1.05;
    for (const a of all) { expect(a.y + a.h).toBeLessThanOrEqual(head + 1); expect(a.y).toBeGreaterThan(signFoot(mechOf(model.obs)!.line, box)); }
    // What her parts did, three at once, the widest of them.
    const low = popsAt(hero, phone, looseEnd(mechOf(model.obs)!.line.spot.trick, layoutFor(box, encounterOf(model.obs)!).stage)), top = popAt(low, 2, phone).y;
    for (const a of all) expect(apart(a, { x: low.x, y: top, w: 170, h: low.y - top + 44 }), JSON.stringify([a, low, top])).toBe(true);
  });
  it("the Styles in play and what stands in the pool", async () => {
    const html = await page(at(DOWN), [w, h]), style = /data-region="in-play"[^>]*? style="([^"]*)"/.exec(html)?.[1] ?? "";
    const styles = { x: px(style, "left"), y: px(style, "top"), w: px(style, "width"), h: px(style, "height") }, all = labels(html);
    expect(styles.w, style).toBeGreaterThan(0);
    expect(all).toHaveLength(4);
    for (const a of all) expect(apart(a, styles), JSON.stringify([a, styles])).toBe(true);
  });
});

/** Blessings of hers that are not paid for: whoever collects them stands beside him. */
const owing = (...ids: readonly BlessingId[]) => (r: DebtRun): DebtRun => {
  const all = ids.map((id, i) => ({ id, god: blessingDef(id).god, act: 1 as const, debt: i + 1 }));
  return { ...r, blessings: all, owed: all.map((b) => ({ id: b.debt, god: b.god, blessing: b.id, act: 1 as const, from: "stash" as const })), nextId: ids.length + 1 };
};
// Regression (2026-12-24, a first-time player): with Bailiffs beside him the stairs hung and stood behind him, and the ramp behind them.
it.each([[1728, 934], [844, 390]] as const)("has all four before whoever stands first, with Bailiffs beside him, hung and in the pool, at %sx%s", async (w, h) => {
  const s = fightOf(game, fight("a3-collection"), Array.from({ length: 12 }, () => "brace"), { hp: 200, difficulty: "hard", act: 3, debt: owing("frenzy", "callus", "loophole", "more") });
  for (const now of [UP, DOWN]) {
    const { html, model, box } = await opened(edit(game, s, (es) => void (lineIn(game, es.state).spot.trick!.on = KINDS.map(() => now))), [w, h]);
    const { foes } = layoutFor(box, encounterOf(model.obs)!), lefts = [...html.matchAll(/data-hung-is="\w+" style="[^"]*?left:([\d.]+)px/g)].map((m) => Number(m[1]));
    expect(foes.length).toBeGreaterThan(2);
    expect(lefts).toHaveLength(4);
    for (const x of lefts) expect(x).toBeLessThan(foes[0]!.feet.x);
  }
});

// Regression (2026-12-25, played by thumb): LAND said that he falls and gets back up, and not that every piece she had paid for goes back up with him.
it.each([[], ["double_set"]])("LAND says that what stands in the pool goes back up with him, whether or not her turn ends with it (parts: %s)", (...parts) => {
  const s = edit(game, plantHand(game, fightOf(game, fight("a3-collection"), ["kickflip", ...Array.from({ length: 10 }, () => "brace")], { hp: 200, difficulty: "hard", parts }), ["kickflip"]), (es) => {
    lineIn(game, es.state).spot.trick!.on = KINDS.map(() => DOWN);
    es.enc.enemies[0]!.hp = 1;
  });
  const played = does(s, `play:${uidOf(s, "kickflip")}`), end = (client.engine.observe(played) as Shape["obs"]).turn!.ends.find((e) => e.kind === "land")!;
  expect(landLine(end, () => "He", 1, 200)).toContain("the pool");
  expect(lineIn(game, does(played, end.key)).spot.trick!.on).toEqual(KINDS.map(() => UP));
});

describe("the stamp on a card in hand", () => {
  // Regression (2026-12-24, a first-time player): on a narrow card "+20" stood without its splash, as if she got it, and hid that the card goes twice.
  it.each([[1728, 934], [844, 390]] as const)("has the splash of what comes down on her, and says too that the card goes twice, at %sx%s", async (w, h) => {
    const hand = Array.from({ length: 10 }, () => "kickflip"), s = fightOf(game, fight("a3-collection"), [...hand, "brace"], { hp: 200, difficulty: "hard", act: 3, parts: ["twin_tail"], debt: owing("upTheSleeve") });
    const { html } = await opened(plantHand(game, s, hand), [w, h]), stamps = html.split('data-stale=""').slice(1);
    expect(stamps).toHaveLength(10);
    for (const x of stamps) expect(/^.*?data-splash="".*?\+\d+<.*?data-glyph="trick".*?>2</.test(x), x.slice(0, 900)).toBe(true);
  });
  /** What stands over his head, and what comes past her Block with it: 5 of each piece that hangs loose. */
  const hits = (s: GameState): number => {
    const { screen } = client.engine.observe(s), loose = lineIn(game, s).spot.trick!.on.filter((x) => x === LOOSE).length;
    return (screen.view === "encounter" ? screen.enemies[0]!.intent?.parts ?? [] : []).reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), loose * piecePast(true));
  };
  // The rule and the piece both say 20, and a card that said 15, which is what his hit gains by it, read as another price.
  it.each([[], ["locals_only"]])("is what playing it has her hit for in all, for every card of the game (parts: %s)", (...parts) => {
    const wrong: string[] = [];
    for (const card of CARD_KEYS) for (const upgraded of [false, true]) {
      const s = plantHand(game, fightOf(game, fight("a3-collection"), [card, ...Array.from({ length: 12 }, () => "brace")], { hp: 200, difficulty: "hard", parts, fixed: upgraded ? [0] : [] }), [card]);
      const play = legalActions(game, s).find((l) => l.key.startsWith("play:"));
      if (play === undefined) continue;
      const o = client.engine.observe(s), inHand = encounterOf(o)!.hand.find((h) => h.card === card)!;
      const said = stampOf(inHand as never, mechOf(o), parts.length > 0), r = step(game, s, play.action);
      if (!r.ok || r.state.screen.screen !== "encounter" || r.state.screen.enc.pending !== null) continue;
      const adds = hits(r.state) - hits(s), says = said?.glyph === "hit" ? Number(said.says) : 0;
      if (adds !== says) wrong.push(`${card}${upgraded ? "+" : ""}: says ${says}, adds ${adds}`);
    }
    expect(wrong).toEqual([]);
  });
});
