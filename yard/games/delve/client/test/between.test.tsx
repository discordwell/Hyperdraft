// Delve's pages between fights as G2 draws them (the pages unit, 2026-12-12; run/results/G2/r1/p0/architect.md, unit
// "pages"): the run page's words at rest (L60), the forge listing every raise with those short of ore greyed (screens.json,
// Crafting table; Smithing), the rest as the house's bunk with no map (screen.map-shows-ahead), the run's first choice,
// a keepsake offered that can be left, the ending (Death and victory; Winning: the closing text and credits), and every
// card a page draws in its peek (peek.tsx `Peekable`, here a stand-in that marks what it wraps). Each page is drawn as the shell draws it, over
// the scripted frames (facts.tsx `script`).

import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { CardUid, RelicId } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, cardsForSale } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, Legal, View } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { act3FightId } from "../../content/act3/fights.ts";
import { EVENTS } from "../../content/events.ts";
import type { Change } from "../../content/events.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { KIT, KIT_DOES } from "../../content/kit.ts";
import type { CourseRun } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { RESTED_TAG } from "../facts.tsx";
import { placeOfAct } from "../grid.tsx";
import { choicesAt, nightsAt, openNight, phoneBack, pickNight, roomsOn, spentWords } from "../bunk.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Model, Shape } from "../shape.tsx";
import { CONTROL, COUNTS, DRAWER, FRAME, PANEL_COUNTS, VALUE } from "../shape.tsx";
import { nextFace } from "../peek.tsx";
import { INK, RUN, ramp, tierPinned } from "../skin.tsx";
import { bunkhouse } from "../skin/bunkhouse.ts";
import type { Glow, Rooms } from "../skin/bunkhouse.ts";
import { slice } from "../slice.tsx";
import { runCounts } from "../stats.tsx";
import { facts } from "../facts.tsx";
import { deskPair } from "../pair.tsx";
import { phoneNightRooms, phoneRestLayout } from "../phone/pages.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import { besideHer } from "../frame/herself.tsx";
import { PAST, overBelt, phoneRoom } from "../frame/room.ts";
import { SHELF } from "../shelves.ts";
import { faceOf, liftWords } from "../table.tsx";
import { AGAIN_WORDS, CREDITS, ENDING, OPENING_RULE, OPENING_STORY, RUN_LINE, TOP_TIER, choiceLine, forgeOffers, forgePrices, forgeRaises, forgeTiles, forgeWords, mapBox, offerWords, rewardParts, route, runForge, skipWords, tookWren } from "../views.tsx";
import { script } from "./scripted.ts";

// The peek is the bar unit's (peek.tsx). Here it is a stand-in that marks each card it wraps, so a page is read for
// whether every card it draws stands in one.
vi.mock("../peek.tsx", async (actual) => {
  const real = await actual<typeof import("../peek.tsx")>();
  const react = await import("react");
  return { ...real, Peekable: (p: { readonly uid: number; readonly children: ReactNode }) => react.createElement("span", { "data-peek-of": String(p.uid) }, p.children) };
});

// Told as what a press opened is drawn: its effect, which no page drawn to markup runs, keeps the press's second off it.
const openedByPress = vi.hoisted(() => vi.fn());
vi.mock("../../../../packages/shell/src/ui/click.ts", async (actual) => ({ ...(await actual<typeof import("../../../../packages/shell/src/ui/click.ts")>()), useOpenedByPress: openedByPress }));

const frames = script(null).frames;
const frame = (id: string): DelveState => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};
const tagsOf = (id: string): readonly string[] => frames.find((x) => x.id === id)?.tags ?? [];

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");
/** A page's text with its tags taken out: a sentence the page draws through Words keeps its terms in spans of their own. */
const textOf = (markup: string): string => markup.replace(/<[^>]*>/g, "");

/** The opening tags in markup that carry an attribute, with any value. */
const tagsWithAttr = (markup: string, attr: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(` ${attr}="`));
/** An inline style's number, in px. */
const px = (tag: string, prop: string): number => Number(new RegExp(`(?:^|;)${prop}:(-?[\\d.]+)(?:px)?(?:;|$)`).exec(/ style="([^"]*)"/.exec(tag)?.[1] ?? "")?.[1] ?? NaN);
/** Where the forge stands on a page after a fight, whose place is its own. */
const forgeTopOf = (page: string): number => px(tagsWithAttr(page, "data-region").find((t) => t.includes('"forge"'))!, "top");
/** The words a page draws at rest: its text between tags, the tooltips and attributes left out. */
const drawn = (markup: string): string => markup.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

/** A store over delve's client holding `s`, as the graphics loop loads a frame. */
function storeOf(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
const BOX = boxOf(1440, 900);

/** The page the store is on, as the shell's Page draws it. */
const pageOf = (store: Store<Shape>, box = BOX): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box })));

/** A view of the client's drawn with `model` on the store's context. */
const viewOf = (store: Store<Shape>, view: View<Shape>, model: Model = store.getSnapshot().model): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(view, { box: BOX, model, send: (i) => store.send(i) })));

/**
 * A page's words at rest, as the screen checks count them on a page that is not a fight (packages/shell/gfx/facts.ts
 * `wordsProblems`: its screen's words and its story's): neither rules text nor a tooltip, and story text counted. A4 r3
 * integrator (2026-12-19): the count skipped story text, so an event's page after its choice passed here at 22 and the
 * graphics loop's frame `cache` held 39 words on it, the opening line and what came of the choice both story. A4 r4
 * fixer (2026-12-20): a card's face is the cards' words, as the walker reads `[data-card]`, not the screen's.
 */
function wordsAtRest(markup: string): string[] {
  const atRest: string[] = [];
  const skip: boolean[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      if (!skip.some(Boolean)) atRest.push(...m[5].split(/\s+/).filter((t) => /\p{L}/u.test(t)));
      continue;
    }
    if (m[1] === "/") skip.pop();
    else if (!/^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i.test(m[2]!) && m[4] !== "/") skip.push((/\sdata-words=/.test(m[3]!) && !/\sdata-words="story"/.test(m[3]!)) || /role="tooltip"/.test(m[3]!) || /\sdata-card="/.test(m[3]!) || m[2] === "svg" || m[2] === "style");
  }
  return atRest;
}

/** `s` with the ore the pack holds set to `ore`, by metal. */
const press = (store: Store<Shape>, key: ActionKey) => store.send({ kind: "act", key });
const withOre = (s: DelveState, ore: Readonly<Record<string, number>>): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ore } } } } }) as DelveState;

describe("the run page's words at rest (L60: no label names what the screen shows)", () => {
  it("names the place, and says what the digging is for in its tooltip and never at rest", () => {
    for (const [w, h] of SIZE_GRID) {
      const page = pageOf(storeOf(frame("run")), boxOf(w, h));
      expect(drawn(page), `${w}x${h}`).not.toContain(RUN_LINE);
      expect(page, `${w}x${h}`).toContain(`data-tip-line="${html(RUN_LINE)}"`);
    }
  });

  // The owner's side, 2026-12-22, over G2's choice of 2026-12-12 to leave the names to the tooltips: "the forge's tiles have
  // no names and up to three pairs of twins". The names are the cards' own words, as on a card's face.
  // As asked, 2026-12-23: each says in words, with nothing pointed at, what the card does today and what one level more makes of it.
  it("names each card of the forge beside its picture and in its label, and says all it does now and after the raise", () => {
    const s = frame("run");
    const o = engine.observe(s);
    const tiles = forgeTiles(o, o.legal);
    expect(tiles.length).toBeGreaterThan(0);
    const page = pageOf(storeOf(s));
    const forge = page.slice(page.indexOf('data-region="forge"'));
    const names = tiles.map((t) => ("open" in t ? t.open.card! : t.short.card).name);
    expect([...forge.matchAll(/data-tile-name=""[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(names.map(html));
    for (const name of names) expect(forge, name).toContain(`aria-label="${html(`Raise ${name} to`)}`);
    for (const t of tiles) {
      const c = "open" in t ? t.open.card! : t.short.card, uid = c.uid as unknown as number;
const from = forge.indexOf(`data-peek-of="${uid}"`), next = forge.indexOf("data-peek-of=", from + 1), tile = forge.slice(from, next < 0 ? undefined : next);
      const said = textOf(tile.slice(tile.indexOf(">", tile.indexOf('data-words="rules"')) + 1));
      const has = (face: { readonly first?: string; readonly text: string }) => `${face.first ?? ""} ${face.text}`.split(/[\s.,:;]+/).filter((x) => x !== "");
      for (const word of [...has(faceOf(c, uid, o.inner).face), ...has(nextFace(c, uid, o.inner)!.face)]) expect(said, `${c.name}: ${word}`).toContain(html(word));
      expect(said, c.name).not.toContain("…");
    }
  });
});

describe("the forge lists every raise (screens.json: Crafting table, The anvil, Smithing)", () => {
  it("is the module's own list: with ore enough every raise it lists is an offer, by the same card", () => {
    const s = withOre(frame("run"), { "2": 99 });
    const o = engine.observe(s);
    const offers = forgeOffers(o, o.legal);
    expect(offers.length).toBeGreaterThan(0);
    expect(forgeRaises(o).map((r) => r.card.uid).sort()).toEqual(offers.map((f) => f.card!.uid).sort());
    expect(forgeTiles(o, o.legal).every((t) => "open" in t)).toBe(true);
  });

  it("draws a raise the ore does not reach greyed and as no control, with what it lacks in its label", () => {
    const store = storeOf(withOre(frame("run"), { "2": 4 }));
    // One raised, and what is left pays for no other: the list stays while that page stands.
    expect(press(store, forgeOffers(store.obs()!, store.obs()!.legal)[0]!.key)).toBeNull();
    store.settleNow();
    const o = store.obs()!;
    expect(forgeOffers(o, o.legal)).toEqual([]);
    const raises = forgeRaises(o).filter((r) => forgeTiles(o, o.legal).some((t) => "short" in t && t.short.card.uid === r.card.uid));
    expect(raises.length).toBeGreaterThan(0);
    const page = pageOf(store);
    const short = tagsWithAttr(page, "data-raise-short");
    expect(short.map((t) => /data-raise-short="(\d+)"/.exec(t)![1]).sort()).toEqual(raises.map((r) => String(r.card.uid)).sort());
    expect(page.slice(page.indexOf('data-region="forge"')).match(/border-style:dashed/g)?.length, "each of them, and the one she raised").toBe(short.length + 1);
    for (const t of short) {
      expect(t.startsWith("<span"), t).toBe(true);
      expect(t).not.toContain("data-action-key");
      expect(t).toContain(html("You need 2 more bluesilver ore for it."));
      // What it lacks and the price, and no more: the strip shows the rest.
      const line = /data-tip-line="([^"]*)"/.exec(t);
      if (line !== null) expect(line[1]).not.toContain("Then it will read");
    }
  });

  // As asked, 2026-12-23: on the page a sign and its number, and no sentence beside it; the rest is said where it is
  // pointed at. A list nobody could press stood on every map and every morning with too little ore, with its sentence over it.
  it.each([["run"], [FRAME.rest]])("shows of the forge its mark and what a raise takes while the ore pays for none, at %s, and says the rest where it is pointed at", (name) => {
    const forgeOf = (ore: Readonly<Record<string, number>>) => {
      const s = withOre(frame(name), ore), o = engine.observe(s), page = pageOf(storeOf(s));
      const from = page.indexOf('data-region="forge"');
      expect(from, name).toBeGreaterThan(-1);
      return { o, page: page.slice(from), head: tagsWithAttr(page.slice(from), "data-forge-head")[0]!, prices: tagsWithAttr(page, "data-forge-price").map((t) => /data-forge-price="([^"]*)"/.exec(t)![1]) };
    };
    const poor = forgeOf({ "2": 1 }), rich = forgeOf({ "2": 99 });
    expect(poor.prices).toEqual(["2:3"]);
    expect(poor.page).not.toContain("data-forge-tiles");
    expect(poor.page).not.toContain("data-raise-short");
    expect(poor.head).toContain(html("A raise here takes 3 bluesilver ore."));
    expect(rich.prices).toEqual([]);
    expect(rich.page).toContain("data-forge-tiles");
    expect(rich.head).toContain(html("Raise a card with ore, as high as level 2 here."));
    // No word of it stands on the page.
    for (const { page } of [poor, rich]) for (const said of ["Raise a card with ore", "A raise here takes", "is short of every raise"]) expect(textOf(page), said).not.toContain(said);
  });

  // Regression (a fresh player, 2026-12-22): the tile and the title said Keld's Heirloom goes to bluesilver, and it became
  // lake-iron, which "Sit up with Keld" beside them had said: each had counted one tier up by itself.
  it("says the tier the raise reaches, for every card of the pool at every tier: on its tile, in its title, on its raised face and in the bunk's night, at a desk and on a phone", () => {
    const whole = (s: DelveState): DelveState => {
      const one = Object.values(s.inner.run.deck)[0]!;
      const cards = Object.values(game.content.cards).filter((c) => c.type !== "junk").flatMap((c) => [1, 2, 3].map((tier) => ({ card: c.id, tier })));
      const deck = Object.fromEntries(cards.map((c, i) => [i + 1, { ...one, ...c, uid: i + 1 }]));
      return withOre({ ...s, inner: { ...s.inner, run: { ...s.inner.run, act: 3, deck } } } as unknown as DelveState, { "4": 99 });
    };
    const s = whole(frame("run"));
    const o = engine.observe(s);
    const offers = forgeOffers(o, o.legal);
    expect(new Set(offers.map((f) => f.card!.card)).size, "the pool's cards the forge raises").toBeGreaterThan(40);
    /** The tier each raise makes, from the raise itself. */
    const made = new Map(offers.map((f) => {
      const r = engine.step(s, f.key);
      if (!r.ok) throw new Error(`${f.hub.name}: ${r.reason}`);
      return [f.card!.uid as unknown as number, Object.values(r.state.inner.run.deck).find((c) => c.uid === f.card!.uid)!.tier] as const;
    }));
    const past = offers.filter((f) => made.get(f.card!.uid as unknown as number)! > f.card!.tier + 1);
    expect(past.length, "a card that rises more than one level is among them").toBeGreaterThan(0);
    const title = (f: (typeof offers)[number]) => `${/^Raise /.test(f.card!.name) ? "" : "Raise "}${f.card!.name} to level ${made.get(f.card!.uid as unknown as number)!}`;
    for (const f of offers) {
      const uid = f.card!.uid as unknown as number;
      expect([f.to, offerWords(f).title, nextFace(f.card!, uid, o.inner)?.tier], f.hub.name).toEqual([made.get(uid), title(f), made.get(uid)]);
    }
    const phone = boxFor({ w: 750, h: 340 }, "phone");
    if (!phone.ok) throw new Error("no phone box");
    for (const box of [BOX, phone.box]) {
      const store = storeOf(s);
      const page = renderToStaticMarkup(createElement(BoxContext.Provider, { value: box }, createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box }))));
      for (const f of offers) {
        const from = page.indexOf(`data-action-key="${html(f.key)}"`);
        expect(from, `${box.form}: ${f.hub.name} has a tile`).toBeGreaterThan(-1);
        const tile = page.slice(page.lastIndexOf("<", from), page.indexOf("</button>", from));
        expect([/data-tile-tier="\d-(\d)"/.exec(tile)?.[1], tile.includes(`aria-label="${html(title(f))}. `)], `${box.form}: ${f.hub.name}`).toEqual([String(f.to), true]);
      }
      // The card raised keeps its place in the forge, at the tier it stands at now.
      store.send({ kind: "act", key: past[0]!.key });
      expect(store.getSnapshot().model.raised, box.form).toMatchObject({ uid: past[0]!.card!.uid, tier: past[0]!.to });
      expect(tagsWithAttr(pageOf(store), "data-raised").map((t) => /data-raised="(\d+)"/.exec(t)![1]), box.form).toEqual([String(past[0]!.card!.uid)]);
    }
    const nights = nightsAt(engine.observe(whole(frame(FRAME.rest))))!.cards.sit;
    expect(nights.length).toBe(offers.length);
    for (const n of nights) expect([n.card.name, n.to.tier]).toEqual([n.card.name, made.get(n.card.uid as unknown as number)]);
  });

  // Regression (a fresh player, 2026-12-22): under Night's Bargain, which fires every card a tier higher, no card outside
  // the Work said so: the tile's number, its words and the raised face each read the card's own metal.
  it("says on its tile, in its words and on the raised face the tier and numbers the card will fire at under a keepsake, and names the level it goes to", () => {
    const base = frame("run");
    const s = withOre({ ...base, inner: { ...base.inner, run: { ...base.inner.run, relics: [keepsakeId("bargain")] } } } as unknown as DelveState, { "2": 99 });
    const o = engine.observe(s);
    const offers = forgeOffers(o, o.legal);
    expect(offers.length).toBeGreaterThan(3);
    const page = pageOf(storeOf(s));
    for (const f of offers) {
      const up = nextFace(f.card!, f.card!.uid as unknown as number, o.inner)!;
      const from = page.indexOf(`data-action-key="${html(f.key)}"`);
      const tile = page.slice(from, page.indexOf("</button>", from));
      const words = offerWords(f);
      expect([/data-tile-tier="\d-(\d)"/.exec(tile)?.[1], String(tierPinned(up.face.pinned)), words.title], f.hub.name).toEqual([String(f.to + 1), String(f.to + 1), `Raise ${f.card!.name} to level ${f.to}`]);
      expect(up.said.line, "the peek says the forge's own words").toContain(f.hub.gives!);
      for (const line of [words.line, up.said.line]) expect(line).toContain(liftWords(1));
    }
  });

  it("prices a raise short of ore as the keepsakes held price it", () => {
    const base = frame("run");
    const held = (n: number) => engine.observe(withOre({ ...base, inner: { ...base.inner, run: { ...base.inner.run, relics: [keepsakeId("heavyhammer")] } } } as unknown as DelveState, { "2": n }));
    const rich = held(99);
    const price = new Map(forgeOffers(rich, rich.legal).map((f) => [f.card!.uid, f.ore]));
    const short = forgeRaises(held(1));
    expect(short.length).toBe(price.size);
    for (const r of short) expect(r.ore, r.card.name).toEqual(price.get(r.card.uid));
  });

  // Regression (G2 r2, looker-first-timer F1): asked with ore of every metal, the module priced each raise in the lowest
  // metal, so in Act 2, holding 2 lake-iron and no bluesilver, the Chisel's short tile said "You need 3 more bluesilver
  // ore", where the reward then charged 4 lake-iron, and the Salt's seam gives no bluesilver. Looker-screen 9: in Act 3 the
  // forge's line said "A raise here takes 6 roots-metal ore." over a tile that raised a Brace for 3 bluesilver.
  it("prices a raise short of ore in a metal the run can pay in here, and names no price a tile does not take", () => {
    const base = frame("run");
    const stone = (o: DelveObs) => forgeRaises(o).find((r) => r.card.tier === 1 && r.ore !== null)!;
    const act2 = { ...base, inner: { ...base.inner, run: { ...base.inner.run, act: 2 } } } as DelveState;
    const held = stone(engine.observe(withOre(act2, { "3": 2 })));
    expect(held.ore, held.card.name).toEqual({ metal: 3, n: 4 });
    // Once the ore is held, the module's own offer for that card is the same price.
    const rich = engine.observe(withOre(act2, { "3": 4 }));
    expect(forgeOffers(rich, rich.legal).find((f) => f.card?.uid === held.card.uid)?.ore).toEqual(held.ore);
    // Holding bluesilver too, the raise nearest in reach is drawn: one more bluesilver.
    expect(stone(engine.observe(withOre(act2, { "2": 2, "3": 2 }))).ore).toEqual({ metal: 2, n: 3 });
    // Act 3 with 4 roots-metal and 2 bluesilver (the frame bar-full, its ore and one bluesilver Brace stated: A4's acts
    // changed the walk that makes it, which now reaches it with every card it forged at roots-metal): its cards take
    // different ore, so its mark shows the least of each.
    const bar = frame("bar-full");
    const [braceUid, brace] = Object.entries(bar.inner.run.deck).find(([, c]) => c.card === "delve_brace" && c.tier === 1)!;
    const full = withOre({ ...bar, inner: { ...bar.inner, run: { ...bar.inner.run, deck: { ...bar.inner.run.deck, [braceUid]: { ...brace, tier: 2 } } } } }, { "2": 2, "4": 4 });
    const act3 = engine.observe(full);
    const prices = new Set(forgeRaises(act3).map((r) => JSON.stringify(r.ore)));
    expect(prices.size).toBeGreaterThan(1);
    expect(forgeOffers(act3, act3.legal)).toEqual([]);
    const p3 = pageOf(storeOf(full));
    expect(tagsWithAttr(p3, "data-forge-price").map((t) => /data-forge-price="([^"]*)"/.exec(t)![1])).toEqual(forgePrices(act3).map((p) => `${p.metal}:${p.n}`));
    expect(forgePrices(act3).length).toBeGreaterThan(1);
    for (const p of forgePrices(act3)) expect(prices).toContain(JSON.stringify(p));
    expect(p3).not.toContain("A raise here takes");
  });

  // Regression (a fresh player, 2026-12-23): "Chisel's price read 3 (green) before I dug and 5 (red) after: the same raise
  // costs another number once I hold the red ore, nothing says so." Every ore that may pay stands on the tile from the first.
  it("shows a raise's price in each ore that may pay for it, the same before and after more is dug, and says which it takes", () => {
    const base = frame("run");
    const uid = Number(Object.entries(base.inner.run.deck).find(([, c]) => c.card === kindId("chisel"))![0]);
    const at = (ore: Readonly<Record<string, number>>) => {
      const deck = { ...base.inner.run.deck, [uid]: { ...base.inner.run.deck[uid as CardUid]!, tier: 2 } };
      const s = withOre({ ...base, inner: { ...base.inner, run: { ...base.inner.run, act: 3, deck } } } as unknown as DelveState, ore);
      const tile = forgeTiles(engine.observe(s), engine.observe(s).legal).map((t) => ("open" in t ? t.open : t.short)).find((t) => (t.card?.uid as unknown as number) === uid)!;
      const page = pageOf(storeOf(s));
      const from = page.search(new RegExp(`data-(?:raise-short="${uid}"|action-key="[^"]*raise:${uid}")`));
      return { ore: tile.ore, line: offerWords(tile).line, prices: [...page.slice(from, page.indexOf("data-tile-name", page.indexOf("data-tile-name", from) + 1)).matchAll(/data-tile-ore="([^"]*)" style="([^"]*)"/g)].map((m) => [m[1], m[2]!.includes("opacity")]) };
    };
    // Bluesilver for another card, so the list lies there while this one's ore is short.
    const before = at({ "2": 3, "3": 2, "4": 4 }), after = at({ "3": 2, "4": 7 }), both = at({ "3": 4, "4": 7 });
    expect(before.prices).toEqual([["3:4", false], ["4:6", false]]);
    // The one it takes stands out, and its words say why it is that one.
    expect(after.prices).toEqual([["3:4", true], ["4:6", false]]);
    expect(both.prices).toEqual([["3:4", false], ["4:6", true]]);
    expect(after.line).toContain("It costs 6 roots-metal ore. 4 lake-iron ore would pay for it too, and you have 2.");
    expect(both.line).toContain("It costs 4 lake-iron ore. With less than that it takes 6 roots-metal ore.");
    // Of an ore she has none of here, but the place's own, no price is said.
    expect(at({ "4": 7 }).prices).toEqual([["4:6", false]]);
  });

  // Regression (a fresh player, 2026-12-22): with Keld's File the Pick's tile said 3 ore while the pack held them and 4
  // while it was short.
  it.each([[["file"]], [["heavyhammer"]], [["file", "heavyhammer"]], [["oldapron"]]] as const)("says of a raise short of ore the price the forge then takes, holding %s", (held) => {
    const base = frame("run");
    const s = { ...base, inner: { ...base.inner, run: { ...base.inner.run, act: 2, relics: held.map((k) => keepsakeId(k)) } } } as unknown as DelveState;
    const none = engine.observe(withOre(s, {}));
    const raises = forgeRaises(none);
    expect(raises.length).toBeGreaterThan(0);
    for (const r of raises) {
      const at = (n: number) => {
        const o = engine.observe(withOre(s, { [String(r.ore!.metal)]: n }));
        return forgeOffers(o, o.legal).find((f) => f.card?.uid === r.card.uid)?.ore;
      };
      expect([at(r.ore!.n - 1), at(r.ore!.n)], `${r.card.name} at level ${r.card.tier}`).toEqual([undefined, r.ore]);
    }
    // Its own line names no other price.
    expect(forgeWords(none, forgeTiles(none, none.legal))).not.toContain("No card in your deck can go higher here.");
  });

  // Regression (a fresh player, 2026-12-22): one of three Picks raised made a new tile, every tile after it moved one
  // place, and the next press raised Deep Drill where Step Up had stood.
  it("keeps every tile where it stood while cards are raised on its page: the run page's, the reward's and the phone's", () => {
    const phone = boxFor({ w: 750, h: 340 }, "phone");
    if (!phone.ok) throw new Error("no phone box");
    const rich = (name: string): DelveState => {
      const s = frame(name);
      const pick = Object.values(s.inner.run.deck).find((c) => c.card === kindId("pick"))!;
      const deck = { ...s.inner.run.deck, ...Object.fromEntries([901, 902].map((uid) => [uid, { ...pick, uid }])) };
      return withOre({ ...s, inner: { ...s.inner, run: { ...s.inner.run, act: 2, deck } } } as unknown as DelveState, { "2": 99, "3": 99 });
    };
    for (const [name, box] of [["run", BOX], ["reward-raised", BOX], ["run", phone.box]] as const) {
      const store = storeOf(rich(name));
      const deck = () => store.obs()!.inner.run.deck;
      /** The forge's row as its page draws it: each place by its card and tier, or by the card raised out of it. */
      const row = () => {
        const page = pageOf(store, box);
        const forge = page.slice(page.indexOf('data-region="forge"'));
        const places = [...forge.matchAll(/data-(?:action-key="[^"]*raise:|raise-short="|raised=")(\d+)"/g)].map((m) => {
          const c = deck().find((x) => String(x.uid) === m[1])!;
          return m[0].startsWith("data-raised") ? `raised ${m[1]}` : `${c.card}@${c.tier}`;
        });
        // On the run page its slab hangs from its top, whatever a raise adds under its cards. After a fight the forge has its own top.
        const still = box.form === "phone" || name === "run" ? 0 : forgeTopOf(page);
        return { places, still };
      };
      const first = row();
      expect(new Set(first.places).size, `${name}: a place for each card and level`).toBe(first.places.length);
      for (const want of ["pick", "brace", "pick", "wall"] as const) {
        const before = row();
        const o = store.obs()!;
        const f = forgeOffers(o, o.legal).find((x) => x.card?.card === kindId(want) && x.card.tier === 1)!;
        const at = before.places.indexOf(`${kindId(want)}@1`);
        expect(press(store, f.key), `${name}, ${want}`).toBeNull();
        store.settleNow();
        const after = row();
        expect(after.places.slice(0, before.places.length), `${name}, ${want} raised`).toEqual(before.places.with(at, `raised ${f.card!.uid}`));
        if (box.form !== "phone") expect(after.still, `${name}, ${want}: the row's first tile`).toBe(before.still);
      }
      // The third Pick still has its tile, after the places the row opened with.
      expect(row().places.slice(first.places.length)).toContain(`${kindId("pick")}@1`);
    }
  });

  // Regression (a fresh player, 2026-12-23): "Its place on the page moves (605 / 627 / 663 from the top) with what stands
  // above it: my press on the old place did nothing twice."
  // Since 2026-12-23 its tiles lie on the ledge at the room's foot, only while there is ore for one (slabs.tsx).
  it("stands in one place on every page after a fight, whatever is over it, and higher only where its rows need it", () => {
    const many = (s: DelveState): DelveState => {
      const one = Object.values(s.inner.run.deck)[0]!;
      const kinds = Object.values(game.content.cards).filter((c) => c.type !== "junk").map((c) => c.id).slice(0, 13);
      return withOre({ ...s, inner: { ...s.inner, run: { ...s.inner.run, deck: Object.fromEntries(kinds.map((card, i) => [i + 1, { ...one, card, tier: 1, uid: i + 1 }])) } } } as unknown as DelveState, { "2": 99 });
    };
    // Cards with dig on; the same with three rows of tiles; a keepsake; cards under the next fight's line, no raise in reach.
    const pages = [frame("reward"), many(frame("reward")), frame("reward-keepsake"), frame(FRAME.rewardActEnd)];
    expect(new Set(pages.map((s) => (engine.observe(s).next ?? null) === null)).size, "one names the next fight and one does not").toBe(2);
    for (const [w, h] of [[1728, 934], [1440, 900], [1280, 720], [1024, 768]] as const) {
      const tops = pages.map((s) => forgeTopOf(pageOf(storeOf(s), boxOf(w, h))));
      expect(tops[0], `${w} by ${h}`).toBeGreaterThan(0);
      expect(tops[2], `${w} by ${h}: ${tops.join()}`).toBe(tops[0]);
      expect(tops[1], `${w} by ${h}: ${tops.join()}`).toBeLessThanOrEqual(tops[0]!);
      expect(tops[3], `${w} by ${h}: ${tops.join()}`).toBeNaN();
      // The hole she digs on in and the way out as well: something went down as the cards came after a keepsake (seen in a film, 2026-12-23).
      for (const what of ["data-pit", "data-way-on"]) {
        const at = pages.flatMap((s) => tagsWithAttr(pageOf(storeOf(s), boxOf(w, h)), what).map((t) => `${px(t, "left")} ${px(t, "top")}`));
        expect(new Set(at).size, `${what}, ${w} by ${h}: ${at.join()}`).toBe(1);
      }
    }
  });

  // Regression (a fresh player, 2026-12-23): "Raise panel in Act 2: 11 tiles, two both named Twin Cairn (one 2, one 3) and
  // only hover shows which is which."
  it("tells two of one card apart on their tiles, by the tier each fires at and the metal round it", () => {
    const s = frame("run");
    const stone = Object.values(s.inner.run.deck)[0]!;
    const deck = Object.fromEntries([2, 3].map((tier) => [tier, { ...stone, card: kindId("cairn"), tier, uid: tier }]));
    const act3 = withOre({ ...s, inner: { ...s.inner, run: { ...s.inner.run, act: 3, deck } } } as unknown as DelveState, { "3": 99, "4": 99 });
    for (const ore of [act3, withOre(act3, { "3": 4 })]) {
      const page = pageOf(storeOf(ore));
      const forge = page.slice(page.indexOf('data-region="forge"'));
      expect([...forge.matchAll(/data-tile-tier="([^"]*)"/g)].map((m) => m[1]!).sort()).toEqual(["2-3", "3-4"]);
      const frames = tagsWithAttr(forge, "data-strip").map((t) => /--card-frame:([^;"]*)/.exec(t)![1]);
      expect(new Set(frames).size, frames.join(" | ")).toBe(2);
    }
  });

  // Regression (a fresh player, 2026-12-23): after a fight, with sixteen kinds to raise, the fourth row was cut under its
  // picture, with no name and no price, and nothing said that the list scrolls.
  it("stands her cards on the ledge after a fight in rows that lift it, down to the page's foot, and past the room there is they scroll", () => {
    const kinds = Object.values(game.content.cards).filter((c) => c.type !== "junk").map((c) => c.id);
    const page = (n: number, box: typeof BOX) => {
      const s = frame("reward-raised");
      const one = Object.values(s.inner.run.deck)[0]!;
      const deck = Object.fromEntries(kinds.slice(0, n).map((card, i) => [i + 1, { ...one, card, tier: 1, uid: i + 1 }]));
      const html = pageOf(storeOf(withOre({ ...s, inner: { ...s.inner, run: { ...s.inner.run, act: 3, deck } } } as unknown as DelveState, { "2": 99, "3": 99, "4": 99 })), box);
      return { top: forgeTopOf(html), room: px(tagsWithAttr(html, "data-forge-tiles")[0]!, "max-height") };
    };
    for (const box of [BOX, boxOf(1728, 934)]) {
      const all = [4, 8, 12, 20].map((n) => page(n, box));
      // The list ends with the shelf under its last row.
      for (const { top, room } of all) expect(top + room - SHELF, "to the page's foot").toBeCloseTo(overBelt(box.size, "desk").h - 8, 0);
      for (let i = 1; i < all.length; i++) expect(all[i]!.top, `${box.size.w}: ${all.map((p) => p.top).join()}`).toBeLessThanOrEqual(all[i - 1]!.top);
      expect(all.at(-1)!.top).toBeLessThan(all[0]!.top);
    }
  });

  it("gives every legal raise its tile and its key, at each count of ore", () => {
    for (const ore of [{}, { "2": 1 }, { "2": 3 }, { "2": 7 }, { "2": 99 }]) {
      const s = withOre(frame("run"), ore);
      const o = engine.observe(s);
      const tiles = forgeTiles(o, o.legal);
      const open = tiles.flatMap((t) => ("open" in t ? [t.open.key as string] : []));
      expect(open.sort(), JSON.stringify(ore)).toEqual(forgeOffers(o, o.legal).map((f) => f.key as string).sort());
      const page = pageOf(storeOf(s));
      for (const k of open) expect(page, k).toContain(`data-action-key="${html(k)}"`);
    }
  });

  // The ladder's jump (LN10; screens.json, Smithing: "In Act 3 Keld raises a forged card to roots-metal").
  it("marks a raise to roots-metal in Act 3 as the top of the ladder", () => {
    const base = frame(FRAME.runElite);
    const act3 = frames.map((f) => f.save as DelveState | null).find((x): x is DelveState => x !== null && x.inner.screen.screen === "board" && x.inner.run.act === 3);
    const s0 = act3 ?? { ...base, inner: { ...base.inner, run: { ...base.inner.run, act: 3 } } };
    const pick = Object.values(s0.inner.run.deck).find((c) => c.card === "delve_pick")!;
    const s = withOre({ ...s0, inner: { ...s0.inner, run: { ...s0.inner.run, deck: { ...s0.inner.run.deck, [pick.uid]: { ...pick, tier: TOP_TIER - 1 } } } } } as DelveState, { "4": 99 });
    const o = engine.observe(s);
    const top = forgeOffers(o, o.legal).find((f) => f.card?.uid === pick.uid);
    expect(top, "the forge raises the Pick to roots-metal").toBeDefined();
    const page = pageOf(storeOf(s));
    expect(page).toContain("data-top-tier");
    expect(page).toContain(html("Level 4 is as high as a card goes."));
  });
});

describe("the rest, the house's bunk (screens.json: Rest site; Sleeping and the night)", () => {
  /** The bunk's page after a night asleep, as the loop opens it: its tag says what the night mended. */
  function sleptStore(): Store<Shape> {
    const store = storeOf(frame(FRAME.restSlept));
    const tag = tagsOf(FRAME.restSlept).find((t) => t.startsWith(`${RESTED_TAG}:`))!;
    store.send({ kind: "local", msg: { t: "rested", heal: Number(tag.slice(RESTED_TAG.length + 1)) } });
    return store;
  }
  const bunk = () => storeOf(frame(FRAME.rest));

  // Regression (the gate at the base): the rest drew the run page, 13 stops of a map on a page that declares none
  // (screen.map-undeclared on the rest at every size).
  it("draws the bunk at night and no map: no stop and no path of one", () => {
    for (const store of [bunk(), sleptStore()]) {
      expect(route(store.getSnapshot().model)).toEqual({ view: "rest" });
      for (const [w, h] of SIZE_GRID) {
        const page = pageOf(store, boxOf(w, h));
        expect(page, `${w}x${h}`).toContain('data-cinema="rest"');
        expect(page, `${w}x${h}`).not.toContain("data-stop=");
        expect(page, `${w}x${h}`).not.toContain("data-path=");
      }
    }
  });

  it("holds three choices while the night is to spend, and says Wren's health after a sleep before it is pressed", () => {
    const store = bunk();
    const { run } = store.obs()!.inner;
    const nights = nightsAt(store.obs())!;
    const page = pageOf(store);
    expect(tagsWithAttr(page, "data-night").map((t) => /data-night="(\w+)"/.exec(t)![1])).toEqual(["sleep", "sit", "burn"]);
    expect(tagsWithAttr(page, "data-health-after")[0]).toContain(`data-health-after="${run.hp + nights.heals}"`);
    expect(tagsWithAttr(page, "data-heals")[0]).toContain(`data-heals="${nights.heals}"`);
    expect(page).not.toContain("data-way=");
    press(store, nights.sleep);
    expect(store.obs()!.inner.run.hp).toBe(run.hp + nights.heals);
    expect(store.getSnapshot().model.rested).toBe(nights.heals);
  });

  // 2026-12-23, asked for (of both games): "a first gift, a shop, a rest is a place and not a person". The names of
  // keepsakes and cards (Keld's Mark) stay, and what a wall is to Wren, whom one plays, on the words of a card.
  it("is a place: no person in its picture, and none in a word of its pages, on the desk and on a phone", () => {
    const phone = boxFor({ w: 844, h: 390 }, "phone");
    if (!phone.ok) throw new Error("no phone box");
    for (const box of [BOX, phone.box]) {
      const store = bunk();
      const page = () => renderToStaticMarkup(createElement(BoxContext.Provider, { value: box }, createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box }))));
      const { sit, burn } = nightsAt(store.obs())!.cards;
      const pages = [page()];
      for (const [work, uid] of [["sit", sit[0]!.card.uid], ["burn", burn[0]!.card.uid]] as const) {
        store.send({ kind: "local", msg: openNight(work) });
        pages.push(page());
        if (work === "sit") store.send({ kind: "local", msg: pickNight(uid as unknown as number) });
        pages.push(page());
      }
      press(store, sit[0]!.key);
      pages.push(page());
      for (const [i, p] of pages.entries()) {
        expect(p, `${box.form}, page ${i}`).not.toContain('data-art="bust/');
        const read = [textOf(p), ...[...p.matchAll(/(?:data-tip-line|data-tip|aria-label)="([^"]*)"/g)].map((x) => x[1]!)].join("\n").replace(/Keld(?:'|&#x27;)s [A-Z]/g, "");
        expect(read.match(/.*\b(?:Keld|Tansy|Marl|[Ss]he|[Hh]er|[Hh]e|[Hh]is)\b.*/g), `${box.form}, page ${i}`).toBeNull();
      }
    }
  });

  // Regression (a run filmed 2026-12-24): from the night's press until the next stop nobody stood on her ledge, in the
  // morning too, and on a phone the rock itself was gone.
  it.each(["desk", "phone"] as const)("has Wren on her ledge before a night and in the morning after it (%s)", (form) => {
    const size = form === "desk" ? BOX.size : { w: 844, h: 390 }, fit = boxFor(size, form);
    if (!fit.ok) throw new Error(`no ${form} box`);
    for (const on of ["sleep", "sit", "burn"] as const) {
      const store = bunk(), nights = nightsAt(store.obs())!;
      const page = () => renderToStaticMarkup(createElement(BoxContext.Provider, { value: fit.box }, createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: fit.box }))));
      expect(tagsWithAttr(page(), "data-wren"), `${on}, before`).toHaveLength(1);
      press(store, on === "sleep" ? nights.sleep : nights.cards[on][0]!.key);
      expect(store.getSnapshot().model.passes).toBe(on);
      expect(tagsWithAttr(page(), "data-wren"), `${on}, morning`).toHaveLength(1);
    }
  });

  // Regression (the kit's proof of a control behind a click, 2026-12-22): a double click on the night's raise, or two quick
  // taps, raised whichever card of its list came to stand where the choice had been, and the night was spent.
  it("opens each list as what a press opened, so the press's second takes no card of it, on the desk and on a phone", () => {
    const phone = boxFor({ w: 750, h: 340 }, "phone");
    if (!phone.ok) throw new Error("no phone box");
    for (const box of [BOX, phone.box])
      for (const work of ["sit", "burn"] as const) {
        const store = bunk();
        const page = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
        openedByPress.mockClear();
        page();
        expect(openedByPress, `${box.form} ${work} shut`).not.toHaveBeenCalled();
        store.send({ kind: "local", msg: { t: "night", open: work } });
        page();
        expect(openedByPress, `${box.form} ${work} open`).toHaveBeenCalledTimes(1);
      }
  });

  it("opens each list over the page, every card of it a control, and shuts it with the night unspent", () => {
    for (const work of ["sit", "burn"] as const) {
      const store = bunk();
      const picks = nightsAt(store.obs())!.cards[work];
      const control = CONTROL[work];
      expect(tagsWithAttr(pageOf(store), "data-control").some((t) => t.includes(`data-control="${control}"`))).toBe(true);
      expect(pageOf(store)).not.toContain('data-region="night-list"');
      store.send({ kind: "local", msg: { t: "night", open: work } });
      const open = pageOf(store);
      // A card is picked first for both: a press on the list spends nothing.
      for (const p of picks) {
        expect(open.includes(`data-action-key="${html(p.key)}"`), p.key).toBe(false);
        expect(open.includes(`data-control="${TAKE_OUT.pick(p.card.uid as unknown as number)}"`), p.key).toBe(true);
      }
      expect(open).toContain(`data-control="${WAY_BACK}"`);
      expect(open.includes("data-pane-tier=")).toBe(work === "sit");
      const shut = slice.cancel!({ ...slice.init(), night: work });
      expect(shut?.night).toBeNull();
    }
  });

  // Regression (a first-time player, 2026-12-23): a card already raised was not in the night's list, and nothing said why, or
  // whether it could go higher.
  it("shows every card of the deck in the list to raise: those the forge can, then one of each it can't, dim and with why", () => {
    const phone = boxFor({ w: 844, h: 390 }, "phone");
    if (!phone.ok) throw new Error("no phone box");
    const base = frame(FRAME.rest);
    const junk = Object.values(game.content.cards).find((c) => c.type === "junk")!.id;
    for (const [act, top] of [[1, 2], [2, 3], [3, 4]] as const) {
      const held = Object.entries(base.inner.run.deck);
      const deck = Object.fromEntries(held.map(([uid, c], i) => [uid, i === 0 ? { ...c, tier: top } : i === 1 ? { ...c, tier: 4 } : i === 2 ? { ...c, card: junk } : c]));
      const store = storeOf({ ...base, inner: { ...base.inner, run: { ...base.inner.run, act, deck } } } as DelveState);
      const nights = nightsAt(store.obs())!;
      const shown = [...nights.cards.sit, ...nights.kept];
      expect(shown.reduce((n, c) => n + c.alike, 0), `Act ${act}: each card once`).toBe(held.length);
      const whys = (uid: string) => nights.kept.find((k) => String(k.card.uid) === uid || (k.card.card === deck[uid]!.card && k.card.tier === deck[uid]!.tier))?.why;
      expect([whys(held[0]![0]), whys(held[1]![0]), whys(held[2]![0])], `Act ${act}`).toEqual([act === 3 ? "As high as it goes" : "No higher in this act", "As high as it goes", "The forge can't raise it"]);
      store.send({ kind: "local", msg: openNight("sit") });
      for (const box of [BOX, phone.box]) {
        const page = renderToStaticMarkup(createElement(BoxContext.Provider, { value: box }, createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box }))));
        for (const k of nights.kept) {
          const uid = k.card.uid as unknown as number;
          const at = page.indexOf(`data-night-kept="${uid}"`);
          expect(at, `${box.form}: ${k.card.name}`).toBeGreaterThan(page.lastIndexOf("data-night-card="));
          const next = page.indexOf("data-night-kept=", at + 1);
          expect(textOf(page.slice(at, next < 0 ? undefined : next)), `${box.form}: ${k.card.name}`).toContain(html(k.why));
          expect(page, `${box.form}: ${k.card.name} is no control`).not.toContain(`data-control="${TAKE_OUT.pick(uid)}"`);
        }
      }
    }
  });

  // Regression (the kit's lead, 2026-12-22): one press on a card of the list to raise spent the night, where the fire beside it
  // picks a card first and asks for a second act.
  it("picks a card to raise at the first press, and spends the night at a press on its raise alone, at a desk and on a phone", () => {
    const phone = boxFor({ w: 844, h: 390 }, "phone");
    if (!phone.ok) throw new Error("no phone box");
    for (const box of [BOX, phone.box]) {
      const store = bunk();
      const picks = nightsAt(store.obs())!.cards.sit;
      const [first, second] = picks as readonly [(typeof picks)[number], (typeof picks)[number]];
      const page = () => (box === BOX ? pageOf(store, box) : renderToStaticMarkup(createElement(BoxContext.Provider, { value: box }, createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box })))));
      store.send({ kind: "local", msg: openNight("sit") });
      for (const p of [first, second]) {
        store.send({ kind: "local", msg: pickNight(p.card.uid as unknown as number) });
        const open = page();
        expect(store.obs()!.inner.run.deck.find((c) => c.uid === p.card.uid)?.tier, `${box.form}: nothing is raised yet`).toBe(p.card.tier);
        expect(picks.filter((q) => open.includes(`data-action-key="${html(q.key)}"`)), `${box.form}: the raise of the one picked`).toEqual([p]);
        expect(tagsWithAttr(open, "data-pane-tier").map((t) => Number(/data-pane-tier="(\d+)"/.exec(t)![1])), `${box.form}: before and after`).toEqual([p.card.tier, p.to.tier]);
      }
      expect(slice.cancel!({ ...slice.init(), night: "sit", nightPick: 1 })).toMatchObject({ night: null, nightPick: null });
    }
  });

  it("goes Back on a phone from the picked card to the list, then shuts it, with no card raised", () => {
    const phone = boxFor({ w: 750, h: 340 }, "phone");
    if (!phone.ok) throw new Error("no phone box");
    const store = bunk();
    const picks = nightsAt(store.obs())!.cards.sit;
    const page = () => renderToStaticMarkup(createElement(BoxContext.Provider, { value: phone.box }, createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: phone.box }))));
    // The list stands under the picked card where it was, out of reach.
    const listed = () => (/data-zone="sit" inert=""/.test(page()) ? 0 : tagsWithAttr(page(), "data-night-card").length);
    store.send({ kind: "local", msg: openNight("sit") });
    const all = listed();
    expect(all).toBeGreaterThan(1);
    store.send({ kind: "local", msg: pickNight(picks[0]!.card.uid as unknown as number) });
    expect([listed(), page().includes("data-night-pane")]).toEqual([0, true]);
    store.send({ kind: "local", msg: phoneBack(true) });
    expect([listed(), page().includes("data-night-pane")]).toEqual([all, false]);
    store.send({ kind: "local", msg: phoneBack(false) });
    expect([listed(), nightsAt(store.obs())!.cards.sit.length]).toEqual([0, picks.length]);
  });

  it("says what the night went on: the card at its new tier, or out of the deck, over the ways on", () => {
    for (const work of ["sit", "burn"] as const) {
      const store = bunk();
      const picks = nightsAt(store.obs())!.cards;
      const pick = work === "sit" ? picks.sit[0]! : picks.burn.find((c) => c.alike > 1)!;
      press(store, pick.key);
      const m = store.getSnapshot().model;
      const deck = m.obs!.inner.run.deck;
      const is = deck.find((c) => c.uid === pick.card.uid);
      expect(is?.tier).toBe(work === "sit" ? pick.card.tier + 1 : undefined);
      expect(m.rested).toBe(0);
      expect(route(m)).toEqual({ view: "rest" });
      const page = pageOf(store);
      expect(page).toContain(`data-night-done="${work}"`);
      expect(page).toContain(html(spentWords(work, is ?? pick.card, pick.alike)));
      expect(textOf(page)).not.toContain(html(spentWords(work, is ?? pick.card, pick.alike)));
      // The fire takes every copy of the card (2026-12-23).
      if (work === "burn") expect([deck.filter((c) => c.card === pick.card.card && c.tier === pick.card.tier), tagsWithAttr(page, "data-alike").length]).toEqual([[], 1]);
      expect(page).toContain("data-way=");
    }
  });

  // Regression (the page looked at by hand at 1728 by 934, 2026-12-22): the count sat on the card's lower corner, over the last number on Brace.
  it("hangs a listed card's count from its frame, over nothing the card says", () => {
    const store = bunk();
    store.send({ kind: "local", msg: { t: "night", open: "sit" } });
    const counts = tagsWithAttr(pageOf(store), "data-alike");
    expect(counts.length).toBeGreaterThan(0);
    for (const t of counts) expect(t).toMatch(/[";]top:calc\(100% - 1px\)/);
    // At the fire it is how many burn, and hangs over the card's top.
    store.send({ kind: "local", msg: openNight("burn") });
    const burns = tagsWithAttr(pageOf(store), "data-alike");
    expect(burns.length).toBeGreaterThan(0);
    for (const t of burns) expect(t).toMatch(/[";]bottom:calc\(100% - 1px\)/);
  });

  // 2026-12-23, the coordinator: the page is the place itself, "clear with the words covered", and "the roofs whole on the phone".
  /** The bunk as a page paints it: `rooms` in shares of a page `size` large, and the columns and rows (from the top) of the inks given. */
  const painted = (place: "fell" | "salt" | "hall", size: { w: number; h: number }, rooms: Rooms, glow: readonly [Glow, Glow, Glow] = ["lit", "lit", "lit"]) => {
    const w = Math.round((168 * size.w) / size.h);
    const r = bunkhouse(place, w, 168, { left: rooms.left * w, pitch: rooms.pitch * w, foot: rooms.foot * 168 }, glow);
    const of = (...inks: readonly string[]) => {
      const all = new Set(inks.flatMap((ink) => ramp(ink)));
      return r.pixels.flatMap((ink, i) => (all.has(ink) ? [{ x: (i % r.w) / r.w, y: Math.floor(i / r.w) / r.h }] : []));
    };
    return { r, of };
  };

  it("stands each room of the bunk whole over the words of its own choice, left of the forge's list, at the desk and on a phone", () => {
    const pages: { readonly name: string; readonly size: { w: number; h: number }; readonly at: ReturnType<typeof choicesAt>; readonly free: number }[] = [];
    for (const [w, h] of [[1024, 768], [1440, 900], [1728, 934], [1920, 1080]] as const) {
      const b = boxFor({ w, h }, "desk", client.fillsWindow);
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const size = overBelt(b.box.size, "desk"), { clear } = runForge(b.box);
      pages.push({ name: `${w}x${h}`, size, at: choicesAt(size, besideHer(b.box).from, clear), free: size.w - clear });
    }
    for (const size of PHONE_SIZES) {
      const own = phoneRoom(size, PAST), rooms = phoneNightRooms(own);
      const forge = phoneRestLayout(own, { choosing: true, ways: 0, tiles: 7, leftover: 0 }).parts.find((p) => p.name === "forge")!.r;
      pages.push({ name: `a phone, ${size.w}x${size.h}`, size: overBelt(size, "phone"), at: { ...rooms, x: rooms.x + PAST }, free: forge.x + PAST - rooms.gap });
    }
    for (const { name, size, at, free } of pages) {
      const { of } = painted("fell", size, roomsOn(size, at));
      const room = (i: number, ...inks: readonly string[]) => {
        const xs = of(...inks).map((p) => p.x * size.w).filter((x) => x >= at.x + i * (at.w + at.gap) && x < at.x + i * (at.w + at.gap) + at.w);
        return xs.length;
      };
      // The bed's quilt; the raised card on the anvil; the fire.
      expect([room(0, INK.scarf) > 20, room(1, INK.bluesilver) > 10, room(1, INK.flame) > 5, room(2, INK.flame) > 5], `${name}: what stands in each room`).toEqual([true, true, true, true]);
      expect(of(INK.scarf).every((p) => p.x * size.w < at.x + at.w + at.gap), `${name}: one bed`).toBe(true);
      // Boards run down the page: a texel or two of their ink alone is the shade of something on the ground.
      const roof = of(INK.bark).filter((p, _, all) => all.filter((q) => q.x === p.x).length > 2);
      expect(Math.min(...roof.map((p) => p.y)), `${name}: the roofs, under the page's top`).toBeGreaterThan(0.02);
      expect(Math.max(...roof.map((p) => p.x)) * size.w, `${name}: the roofs, left of the forge's list`).toBeLessThanOrEqual(free + at.gap);
      const words = at.y + at.h - at.words;
      expect(Math.max(...of(INK.scarf, INK.bluesilver, INK.flame).map((p) => p.y)) * size.h, `${name}: nothing of it under the words`).toBeLessThan(words);
    }
  });

  // Regression (the coordinator, 2026-12-23): in Acts 2 and 3 a rest stood in Act 1's green meadow, as if the run were back
  // at its start; Tansy's place had the same fault (trader.test.tsx).
  it("stands the bunk on the act's own ground, three acts, three grounds", () => {
    const base = frame("rest");
    const grounds = ([1, 2, 3] as const).map((act) => {
      const place = placeOfAct(act);
      const page = pageOf(storeOf({ ...base, inner: { ...base.inner, run: { ...base.inner.run, act } } } as DelveState));
      expect(page.slice(0, page.indexOf('data-cinema="rest"')), `Act ${act}`).toContain(`data-place="${place}"`);
      const { r, of } = painted(place, { w: 1440, h: 864 }, { left: 0.06, pitch: 0.22, foot: 0.2 });
      expect(r.pixels.every(Boolean), `Act ${act}: no texel left bare`).toBe(true);
      for (const [thing, ink] of [["the lamp", INK.lamp], ["the quilt", INK.scarf], ["the raised card", INK.bluesilver], ["the activates", INK.flame]] as const) expect(of(ink).length, `Act ${act}: ${thing}`).toBeGreaterThan(5);
      return { place, turf: of(INK.hill).length, pixels: r.pixels.join() };
    });
    expect(new Set(grounds.map((g) => g.place)).size).toBe(3);
    expect(new Set(grounds.map((g) => g.pixels)).size).toBe(3);
    expect(grounds.map((g) => g.turf > 0)).toEqual([true, false, false]);
  });

  // 2026-12-23, the coordinator: "each room answers the pointer as the button it is (its lamp, its coals, its flames grow
  // brighter), and the one that cannot be used now is dark, with its reason in the tip".
  it("burns a room up under the pointer, and leaves the one no card can use dark, its button shut and saying why", () => {
    const b = boxFor({ w: 1440, h: 900 }, "desk", client.fillsWindow);
    if (!b.ok) throw new Error("no box at 1440 by 900");
    const size = overBelt(b.box.size, "desk"), at = choicesAt(size, besideHer(b.box).from, runForge(b.box).clear);
    const hot = (i: number, glow: Glow): number => {
      const all: [Glow, Glow, Glow] = ["lit", "lit", "lit"];
      all[i] = glow;
      const from = at.x + i * (at.w + at.gap);
      return painted("fell", size, roomsOn(size, at), all).of(INK.flame, INK.lamp).filter((p) => p.x * size.w >= from && p.x * size.w < from + at.w && p.y > 0.4).length;
    };
    for (const i of [1, 2]) expect([hot(i, "out"), hot(i, "up") > hot(i, "lit")], `room ${i}`).toEqual([0, true]);
    const base = frame(FRAME.rest);
    const deck = Object.fromEntries(Object.entries(base.inner.run.deck).map(([uid, c]) => [uid, { ...c, tier: 4 as const }]));
    const store = storeOf({ ...base, inner: { ...base.inner, run: { ...base.inner.run, deck } } } as DelveState);
    expect(nightsAt(store.obs())!.cards.sit).toEqual([]);
    const page = pageOf(store);
    const room = page.slice(page.indexOf('data-night="sit"'), page.indexOf('data-night="burn"'));
    expect(room).toMatch(/<button[^>]* disabled=""/);
    expect(room).toContain('data-tip-line="No card in your deck can go higher here.');
  });

  it("says what the sleep mended, and gives every legal action a control: each way on, and the forge", () => {
    const store = sleptStore();
    const m = store.getSnapshot().model;
    const page = pageOf(store);
    expect(tagsWithAttr(page, "data-slept")[0]).toContain(`data-slept="${m.rested}"`);
    expect(m.rested).toBeGreaterThan(0);
    for (const l of m.legal) expect(page, l.key).toContain(`data-action-key="${html(l.key)}"`);
    const travels = m.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "travel");
    expect(travels.length).toBeGreaterThan(0);
    for (const t of travels) {
      const stop = (t.action as { readonly action: { readonly stop: string } }).action.stop;
      const at = page.indexOf(`data-action-key="${html(t.key)}"`);
      expect(page.slice(page.lastIndexOf("<button", at), at + 200), t.key).toContain(`data-way="${stop}"`);
    }
  });
});

describe("the run's first choice", () => {
  // No introduction stands over it (the owner's ask, 2026-12-13, through Codex): its heading and its next fight are drawn
  // from the first, with nothing kept unseen.
  it("draws its heading, its next fight and every control, with nothing hidden", () => {
    const store = storeOf(frame(FRAME.opening));
    const model = store.getSnapshot().model;
    const page = viewOf(store, client.views.reward!, model);
    // As the page draws it: a colon that brings on the text game's list ends on a full stop (G2 r2, looker-rules 7).
    const heading = (engine.observe(frame(FRAME.opening)).inner.words?.opening ?? "").replace(/:\s*$/, ".");
    expect(page).toContain(html(heading));
    expect(page).toContain("data-next-fight");
    expect(page).not.toContain("visibility:hidden");
    for (const l of model.legal) expect(page, l.key).toContain(`data-action-key="${html(l.key)}"`);
  });

  // Codex's lines (the owner's, 2026-12-13) were written into the page as bare text, where no words check read them and
  // they counted as 27 of the page's words at rest: 43, where its budget is 30.
  it("teaches the rule before the first choice, the story and the rule read as such, the page inside its words at rest", () => {
    const store = storeOf(frame(FRAME.opening));
    const page = viewOf(store, client.views.reward!, store.getSnapshot().model);
    // Each drawn through Words, its terms marked inside it.
    for (const [kind, line] of [["story", OPENING_STORY], ["rules", OPENING_RULE]] as const) {
      const at = page.indexOf(`<span data-words="${kind}">`);
      expect(at, kind).toBeGreaterThanOrEqual(0);
      expect(textOf(page.slice(at)).startsWith(html(line)), kind).toBe(true);
    }
    const atRest = wordsAtRest(pageOf(store));
    expect(atRest.length, atRest.join(" ")).toBeLessThanOrEqual(facts.budgets.reward!);
  });
});

// 2026-12-22 (docs/yard/BRIEF.md 5.95): each offer is a road's big card and one that feeds it, taken with one press.
describe("the first morning's pairs", () => {
  it("draws each offer's two cards, the big one first, each its own control for the one take, on a slab that takes it too and says what they do together", () => {
    const store = storeOf(frame(FRAME.opening));
    const { model } = store.getSnapshot();
    const page = viewOf(store, client.views.reward!, model);
    const screen = model.obs!.inner.screen;
    const options = screen.view === "reward" && screen.choice.choice === "card" ? screen.choice.options : [];
    expect(options).toHaveLength(3);
    const slabs = page.split(/(?=<div data-pair=)/).slice(1);
    expect(slabs).toHaveLength(3);
    options.forEach((offer, i) => {
      const slab = slabs[i]!;
      const key = html(model.legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeCard" && l.action.action.card === offer.card)!.key);
      expect([...slab.matchAll(/data-card="([^"]*)"/g)].map((m) => m[1])).toEqual([html(offer.name), html(offer.partner!.name)]);
      expect(slab.split(`aria-label="Take ${html(offer.name)} and ${html(offer.partner!.name)}"`)).toHaveLength(4);
      // Regression (a first player, 2026-12-22): only the cards took the click. The slab is a button too, with
      // the plus and the line in it.
      const buttons = slab.match(/<button\b.*?<\/button>/gs) ?? [];
      expect(buttons.filter((b) => b.includes(`data-action-key="${key}"`))).toHaveLength(3);
      expect(buttons[0]).toMatch(/position:absolute;inset:0;width:100%/);
      expect(textOf(buttons[0]!)).toBe(`+${html(offer.says!)}`);
    });
    // Two cards never share the number a raised face opens by.
    const uids = [...page.matchAll(/data-card-uid="(\d+)"/g)].map((m) => m[1]);
    expect(new Set(uids).size).toBe(6);
  });

  it("stands three abreast on every desk", () => {
    for (let w = 1024; w <= 1440; w += 16) {
      const box = deskPair(w);
      expect(3 * box.size.w + 2 * 18, `${w} wide`).toBeLessThanOrEqual(w - 2 * 16);
      expect(box.behind.w, `${w} wide`).toBeGreaterThanOrEqual(136);
    }
  });
});

describe("a keepsake offered", () => {
  // screens.json, Treasure and Combat rewards: "taken or left". The engine lets a find's keepsakes be left (core
  // `leaveRelic`), a boss's three too.
  it("is left by its own control where the engine lets it be, and every legal action has one", () => {
    const s = frame("reward");
    const o = engine.observe(s);
    const screen = o.inner.screen;
    if (screen.view !== "reward") throw new Error("not a reward");
    const options = [
      { relic: "delve_relic_a" as RelicId, name: "A Horn", text: "Foes start with less Guard." },
      { relic: "delve_relic_b" as RelicId, name: "A Keystone", text: "Your walls start healed." },
    ];
    const legal: Legal<Shape>[] = [...options.map((r) => ({ key: `takeRelic:${r.relic}` as ActionKey, action: { t: "inner" as const, action: { t: "takeRelic" as const, relic: r.relic } } })), { key: "leaveRelic" as ActionKey, action: { t: "inner", action: { t: "leaveRelic" } } }];
    const obs: DelveObs = { ...o, inner: { ...o.inner, screen: { ...screen, hub: [], choice: { choice: "prizeRelic", options } } }, legal };
    const model = { ...storeOf(s).getSnapshot().model, obs, shown: obs, legal };
    const parts = rewardParts(model);
    expect(parts.leave).toBe("leaveRelic");
    expect(parts.rest).toEqual([]);
    expect([...parts.relics.map((r) => r.key as string), parts.leave as string].sort()).toEqual(legal.map((l) => l.key as string).sort());
    // The store holds the frame's own legal actions, so the page's buttons stand disabled here: each is read by its words.
    const page = viewOf(storeOf(s), client.views.reward!, model);
    for (const r of options) expect(page, r.name).toContain(`data-tip="${html(`Take ${r.name}`)}"`);
    // The face is still open here, and this choice is the last: Skip says that it leaves it (digon.tsx `leavesFace`).
    expect(page).toContain(`data-tip-line="${html(skipWords(obs, options.length).relics.line)}"`);
    expect(skipWords(obs, options.length).relics.line).toMatch(/^Take none of them\. You leave the seam/);
  });

  // A4 r3 (2026-12-19; LN469, LN480): Keld's bench, a prize stop whose card was taken for nothing, is an event of the
  // pool, and its stop opens the event's own page (places.tsx): the event's name, each choice with what it costs and what it gives, and once one is taken,
  // what it did and Go on.
  it("an event's page names it and every choice with its price, and once one is taken says what it did", () => {
    const s = frame(FRAME.bench);
    const ev = engine.observe(s).event;
    if (ev === undefined || ev.chose !== null) throw new Error("the bench's frame stands at no event waiting on its choice");
    expect(route(storeOf(s).getSnapshot().model)).toEqual({ view: "service", service: "event" });
    const page = pageOf(storeOf(s));
    expect(page).toContain(html(ev.name));
    // Its words are said as it is pointed at, and to who hears the page; on it stand its signs.
    for (const c of ev.choices) {
      const line = html(`${choiceLine(c)}${c.short === null ? "" : ` ${c.short}`}`);
      expect(page, c.label).toContain(`data-tip="${html(c.label)}"`);
      expect(page, c.label).toContain(`data-tip-line="${line}"`);
      expect(page, c.label).toContain(`aria-label="${html(c.label)}. ${line}"`);
      expect(textOf(page), c.label).not.toContain(html(choiceLine(c)));
    }
    const signs = (attr: string) => [...page.matchAll(new RegExp(`${attr}="([^"]*)"`, "g"))].flatMap((m) => m[1]!.split(" ")).filter((x) => x !== "").length;
    expect(signs("data-takes")).toBe(ev.choices.flatMap((c) => c.pays).length);
    expect(signs("data-gives")).toBe(ev.choices.flatMap((c) => c.ways.flatMap((w) => w.gets)).length);
    const after = frame(FRAME.cache);
    const done = engine.observe(after).event;
    if (done === undefined || done.chose === null) throw new Error("the cache's frame took no choice");
    const said = pageOf(storeOf(after));
    if (done.said === null) expect(said).toContain("data-gave=");
    else expect(textOf(said)).toContain(html(done.said));
    expect(said).toMatch(/<button[^>]*data-move-on="leave"[^>]*aria-label="Go on"|<button[^>]*aria-label="Go on"[^>]*data-move-on="leave"/);
  });

  // A4 r3 (2026-12-19; LN470, LN481): with no count of the King's keepers' things, each is shown as it is gained, on the
  // reward of the fight that gave it: its picture, its name and what it does in his fight.
  it("shows a keeper's thing on the reward of the fight that gave it, by its name and what it does", () => {
    const s = frame("reward");
    expect(engine.observe(s).kit).toBeUndefined();
    const inner = structuredClone(s.inner);
    inner.run.lastEncounter = { case: act3FightId(18), result: "victory", way: null, turns: 3 };
    inner.run.flags = [...inner.run.flags, KIT.dew];
    const at: DelveState = { ...s, inner };
    expect(engine.observe(at).kit).toBe(KIT.dew);
    const page = pageOf(storeOf(at));
    expect(page).toContain(`data-kit-taken="${KIT.dew}"`);
    expect(page).toContain(`data-art="relic/${KIT.dew}"`);
    expect(page).toContain(html("You took the menders' bucket."));
    expect(page).toContain(html(KIT_DOES.dew[engine.observe(at).king!.way]));
    for (const flag of Object.values(KIT)) {
      const words = wordsAtRest(pageOf(storeOf({ ...s, inner: { ...inner, run: { ...inner.run, flags: [...s.inner.run.flags, flag] } } })));
      expect(words.length, `${flag}: ${words.join(" ")}`).toBeLessThanOrEqual(facts.budgets.reward!);
    }
  });

  // Every event of the pool, at its stop with each of its choices open (gold and health enough, every other event met
  // elsewhere so this one is drawn), keeps the service page's words at rest inside the page's budget; so does the page
  // after its first choice is taken.
  it("keeps every event's page inside its words at rest, before a choice and after one", () => {
    const s = frame(FRAME.bench);
    const over: string[] = [];
    const within = (id: string, words: readonly string[]) => {
      if (words.length > facts.budgets.service!) over.push(`${id} (${words.length}): ${words.join(" ").replaceAll("&#x27;", "'")}`);
    };
    for (const def of EVENTS) {
      const inner = structuredClone(s.inner);
      inner.run.act = def.acts[0]!;
      inner.run.gold = 300;
      inner.run.hp = inner.run.maxHp;
      const course = inner.run.mech?.["course"] as CourseRun;
      inner.run.mech = { ...inner.run.mech, course: { ...course, met: EVENTS.filter((e) => e.id !== def.id).map((e) => ({ act: 9, stop: "elsewhere", event: e.id })) } };
      const at: DelveState = { ...s, inner };
      const ev = engine.observe(at).event;
      expect(ev?.id, def.id).toBe(def.id);
      within(def.id, wordsAtRest(pageOf(storeOf(at))));
      // One that is dug has swings for choices.
      const first = def.dig === undefined ? ev!.choices.find((c) => !c.walk)!.payload : `event:${def.id}:b`;
      const store = storeOf(at);
      const legal = store.getSnapshot().legal.find((l) => (def.dig === undefined ? (l.key as string).endsWith(first) : (l.key as string).includes(first)));
      if (legal === undefined) throw new Error(`${def.id}: no legal action takes ${first}`);
      store.send({ kind: "act", key: legal.key });
      store.settleNow();
      within(`${def.id} after`, wordsAtRest(pageOf(store)));
    }
    expect(over).toEqual([]);
  });

  // A4 r3 fixer (2026-12-19; LN443, L102): a choice the run cannot take stands greyed with why, and the why is true. The
  // page read it from the price's words: at 8 health "Take the whole seam" (no price, a gamble that may take 10) said
  // "Nothing is left to find.", and with every keepsake held Tansy's 80-gold bet on her best piece said "You have 300
  // gold." Each reason is read here against the event's own data: what the choice pays, and every way its gamble falls.
  it("says truly why a choice it cannot take stands greyed: the gold, the health it costs or risks, the deck, the keepsakes", () => {
    const s = frame(FRAME.bench);
    const all = Object.values(game.content.relics).filter((r) => ["common", "uncommon", "rare"].includes(r.rarity)).map((r) => r.id);
    const wrong: string[] = [];
    let greyed = 0;
    for (const def of EVENTS.filter((e) => e.dig === undefined))
      for (const [hp, gold, held] of [[8, 300, false], [5, 300, false], [3, 0, false], [60, 300, true], [60, 20, true]] as const) {
        const inner = structuredClone(s.inner);
        Object.assign(inner.run, { act: def.acts[0]!, gold, hp, relics: held ? all : [] });
        const course = inner.run.mech?.["course"] as CourseRun;
        inner.run.mech = { ...inner.run.mech, course: { ...course, met: EVENTS.filter((e) => e.id !== def.id).map((e) => ({ act: 9, stop: "elsewhere", event: e.id })) } };
        const ev = engine.observe({ ...s, inner }).event;
        if (ev === undefined) continue;
        ev.choices.forEach((v, i) => {
          if (v.short === null) return;
          greyed++;
          const c = def.choices[i]!;
          const parts = [...c.pays, ...("bet" in c.gets ? c.gets.bet.flatMap((o) => o.gets) : c.gets)];
          const costs = (xs: readonly Change[]) => xs.some((x) => x.k === "hp" && x.n < 0 && hp <= -x.n);
          const at = `${def.id} "${c.label}" at ${hp} health, ${gold} gold${held ? ", every keepsake held" : ""}: ${v.short}`;
          const so =
            v.short === `You have ${gold} gold.` ? c.pays.some((x) => x.k === "gold" && gold < -x.n)
            : /health/.test(v.short) ? costs(parts) && /risk/.test(v.short) === !costs(c.pays)
            : v.short === "Every card you have is one you started with." ? c.pays.some((x) => x.k === "picked") && Object.values(inner.run.deck).every((d) => game.content.cards[d.card]!.rarity === "starter")
            : v.short === "Nothing is left to find." ? held && parts.some((x) => x.k === "keepsake")
            : false;
          // Said where it is pressed: what the purse lacks for the price, else the same words.
          const dear = v.short.endsWith("gold.") ? c.pays.find((x) => x.k === "gold")! : null;
          if (!so || v.lacks !== (dear === null ? v.short : `${-dear.n - gold} short`)) wrong.push(`${at} / ${v.lacks}`);
        });
      }
    expect(greyed).toBeGreaterThan(2);
    expect(wrong).toEqual([]);
  });
});

describe("the trader's page", () => {
  // A4 r4 fixer (2026-12-20; LN34, B5.21-words): her page at rest holds the service page's budget (facts.tsx
  // `budgets.service`) whatever it says. The second shelf (ADDENDUM-12) set its caption, three keepsakes and
  // her removal beside the line, and the graphics loop's frame `trader` held 32 words of 30.
  it("keeps its words at rest inside the service page's budget, with her removal in reach, used or out of reach", () => {
    const s = frame(FRAME.trader);
    const o = engine.observe(s);
    if (s.inner.screen.screen !== "fence" || o.inner.screen.view !== "fence") throw new Error("the trader's frame stands at no trader");
    const price = o.inner.screen.removalPrice;
    const used: DelveState = { ...s, inner: { ...s.inner, screen: { ...s.inner.screen, stock: { ...s.inner.screen.stock, removalUsed: true } } } };
    const short: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, gold: price - 1 } } };
    const over: string[] = [];
    for (const [name, at] of [["in reach", s], ["used", used], ["out of reach", short]] as const) {
      const page = pageOf(storeOf(at));
      expect(page, name).toContain('data-caption="own"');
      const words = wordsAtRest(page);
      if (words.length > facts.budgets.service!) over.push(`${name} (${words.length}): ${words.join(" ").replaceAll("&#x27;", "'")}`);
    }
    expect(over).toEqual([]);
  });
});

describe("the ending (screens.json: Death and victory; Winning)", () => {
  it("shows a won run's dig, then the credits, then the title", () => {
    const store = storeOf(frame(FRAME.summary));
    const summary = pageOf(store);
    expect(summary).toContain('data-ending="won"');
    expect(summary).toContain(html(ENDING.won));
    // 2026-12-23: its stops to point at and its biggest Work, in the place of the run's counts, which are the stats drawer's.
    const { dig } = engine.observe(frame(FRAME.summary));
    expect(tagsWithAttr(summary, "data-hollow").map((t) => /data-hollow="([^"]*)"/.exec(t)![1])).toEqual(dig!.stops.map((s) => `${s.act}.${s.row}`));
    expect(summary).toContain(`data-value-of="${VALUE.bestWork}">${dig!.best}<`);
    for (const name of [...COUNTS, ...PANEL_COUNTS]) expect(summary, name).not.toContain(`data-value-of="${VALUE.count(name)}"`);
    expect(summary).toContain(`data-control="${CONTROL.credits}"`);
    expect(summary).toContain(`data-control="${CONTROL.toTitle}"`);
    store.send({ kind: "local", msg: { t: "credits" } });
    const credits = pageOf(store);
    expect(credits).toContain('data-ending="credits"');
    expect(credits).toContain(html(client.words.title));
    for (const line of CREDITS) expect(credits).toContain(html(line));
    expect(credits).toContain(`data-control="${CONTROL.toTitle}"`);
    expect(credits).not.toContain(`data-control="${CONTROL.credits}"`);
  });

  // The next run is one press from every page of the ending, on the difficulty just played (2026-12-22: three presses a start).
  it("starts the next run in one press from each page, saying the difficulty it plays", () => {
    const won = storeOf(frame(FRAME.summary));
    const pages = [pageOf(won)];
    won.send({ kind: "local", msg: { t: "credits" } });
    pages.push(pageOf(won), pageOf(storeOf(frame("ending-lost"))));
    const lost = JSON.parse(JSON.stringify(frame("ending-lost"))) as ReturnType<typeof frame>;
    (lost.inner.run as { difficulty: string }).difficulty = "hard";
    for (const p of pages) expect(p).toMatch(new RegExp(`data-control="again"[^>]*>${AGAIN_WORDS}, on Regular<`));
    expect(pageOf(storeOf(lost))).toMatch(new RegExp(`data-control="again"[^>]*>${AGAIN_WORDS}, on Hard<`));
  });

  it("ends a lost run's dig in the hollow she fell in, with who felled her", () => {
    const s = frame("ending-lost");
    const o = engine.observe(s);
    expect(o.inner.screen).toMatchObject({ view: "over", result: "lost" });
    const page = pageOf(storeOf(s));
    expect(page).toContain('data-ending="lost"');
    expect(page).toContain(html(ENDING.lost));
    const { act, row } = runCounts(o);
    const last = tagsWithAttr(page, "data-hollow").at(-1)!;
    expect(last).toContain(`data-hollow="${act}.${row - 1}"`);
    expect(last).toContain(`data-took="${tookWren(o)!.by!.enemy}"`);
    expect(page).toContain(`data-control="${CONTROL.toTitle}"`);
  });

  it("names the fight Wren fell in by the engine's record of it, the first fight's name among them", () => {
    const s = frame("ending-lost");
    const o = engine.observe(s);
    const last = s.inner.run.lastEncounter!;
    expect(tookWren(o)?.name).toBe(game.content.cases[last.case]!.name);
    // A run not lost in a fight names none.
    expect(tookWren(engine.observe(frame(FRAME.summary)))).toBeNull();
  });

  // Regression (G2 r1 p1, looker-first-timer F1): the ending named the fight by its stop on the map, and an act's boss
  // stands on the map's last stop, which has no name, so a run lost to the Great Tor ended with no fight named.
  it("names an act's boss when Wren falls to it", () => {
    const s = frame("ending-lost");
    const map = s.inner.run.map!;
    const last = map.stops.find((x) => x.kind === LAST_STOP)!;
    const boss = game.content.cases[bossCase(game, s.inner.run)]!;
    // The fight alone, with no foe's hit recorded: the fight by its stop's glyph and its name.
    const { took: _, ...noFoe } = s;
    const { dug: _dug, ...course } = s.inner.run.mech!["course"] as CourseRun;
    const atBoss = { ...noFoe, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course }, map: { ...map, at: last.id, taken: [...map.taken, last.id] }, lastEncounter: { case: boss.id, result: "loss" as const, way: null, turns: 4 } } } } as DelveState;
    const o = engine.observe(atBoss);
    expect(tookWren(o)).toEqual({ name: boss.name, kind: LAST_STOP });
    const page = pageOf(storeOf(atBoss));
    const felledHer = tagsWithAttr(page, "data-took");
    expect(felledHer).toHaveLength(1);
    expect(felledHer[0]).toContain(html(game.content.enemies[boss.enemies[0]!.enemy]!.name));
  });
});

describe("what took Wren", () => {
  // Regression (G2 r2, looker-rules 5): the lost ending named only the fight, and three fights are named for a place
  // (Under the Floor, The Ice Cave, Out of the Lake), so "THE ICE CAVE" said nothing of the Thaw whose hit took her
  // (screens.json, Death and victory: "Death names what took Wren and the depth she reached").
  // 2026-12-23: he stands in the last hollow of the dig, and pointing at it names him first.
  it("names the foe whose hit took her last health in the hollow she fell in", () => {
    const s = frame("ending-lost");
    const o = engine.observe(s);
    const took = tookWren(o)!;
    expect(took.by, "the step that ended the run records the foe").toBeDefined();
    expect(took.by).toEqual(s.took);
    expect(game.content.enemies[took.by!.enemy as keyof typeof game.content.enemies]).toBeDefined();
    const page = pageOf(storeOf(s));
    const tag = tagsWithAttr(page, "data-took");
    expect(tag).toHaveLength(1);
    expect(tag[0]).toContain(`data-took="${took.by!.enemy}"`);
    expect(tag[0]).toContain(`data-tip="${html(took.by!.name)}`);
    expect(tag[0]).toMatch(/data-tip-line="It took your last [0-9]+ health\."/);
    // A run that ends by any other step names no foe.
    expect(engine.observe(frame(FRAME.summary)).fell).toBeUndefined();
  });
});

describe("every card a page draws stands in its peek (L118: any card anywhere shows its next tier)", () => {
  const peeks = (page: string): number => (page.match(/data-peek-of="/g) ?? []).length;

  it("on the reward: each card offered and each tile of the forge", () => {
    const s = frame("reward");
    const o = engine.observe(s);
    const { cards } = rewardParts(storeOf(s).getSnapshot().model);
    expect(peeks(pageOf(storeOf(s)))).toBe(cards.length + forgeTiles(o, o.legal).length);
  });

  it("on the trader: each card she trades or sells, and each kind of card in the pack", () => {
    const s = frame(FRAME.trader);
    const o = engine.observe(s);
    const fence = o.inner.screen.view === "fence" ? o.inner.screen : null;
    // Her opened deck's cards are the shell's to raise (ui/TakeOut.tsx).
    expect(peeks(pageOf(storeOf(s)))).toBe(cardsForSale(fence!).length + new Set(o.inner.run.deck.map((c) => `${c.card}:${c.tier}`)).size);
  });

  it("in the deck's drawer: every kind of card in the deck", () => {
    const store = storeOf(frame("run"));
    const deck = viewOf(store, client.views.drawers[DRAWER.deck]!);
    const held = engine.observe(frame("run")).inner.run.deck, kinds = new Set(held.map((c) => `${c.card}:${c.tier}`));
    expect(peeks(deck)).toBe(kinds.size);
    // Those just alike stand once, with how many there are.
    const more = [...deck.matchAll(/data-alike="(\d+)"/g)].map((m) => Number(m[1]) - 1);
    expect(more.length).toBeGreaterThan(0);
    expect(more.reduce((n, x) => n + x, kinds.size)).toBe(held.length);
  });
});

describe("the act's map, dug down from the house", () => {
  // Read by eye (B5.27-run-page): the shell's map stood the act's first row at its foot and the boss at its top, a climb
  // up out of the ground over a section dug down from the house (ask G2-map-down).
  it("stands the act's first row at the top and its boss at the foot, at every size of the grid", () => {
    const s = frame("run");
    const map = engine.observe(s).inner.run.map!;
    const first = map.stops.filter((x) => x.row === 0);
    const boss = map.stops.find((x) => x.kind === LAST_STOP)!;
    expect(first.length).toBeGreaterThan(0);
    for (const [w, h] of SIZE_GRID) {
      const page = pageOf(storeOf(s), boxOf(w, h));
      const top = (id: string): number => px(tagsWithAttr(page, "data-stop").find((t) => t.includes(`data-stop="${id}"`))!, "top");
      for (const x of first) expect(top(x.id), `${w}x${h} ${x.id}`).toBeLessThan(top(boss.id));
      for (const x of map.stops) if (x.id !== boss.id) expect(top(x.id), `${w}x${h} ${x.id}`).toBeLessThan(top(boss.id));
    }
  });
});

describe("where Wren stands on the map", () => {
  it("is the last room she dug: whoever points at her there hears her name, and she covers no other sign, at every size of the grid", () => {
    const s = frames.map((f) => f.save as DelveState | null).find((x): x is DelveState => x !== null && x.inner.screen.screen === "board" && engine.observe(x).inner.run.map?.at != null)!;
    expect(s, "a run page with Wren on a stop").toBeDefined();
    const map = engine.observe(s).inner.run.map!;
    for (const [w, h] of SIZE_GRID) {
      const page = pageOf(storeOf(s), boxOf(w, h));
      const mark = tagsWithAttr(page, "data-here-mark");
      expect(mark, `${w}x${h}`).toHaveLength(1);
      const at = (tag: string) => ({ x: px(tag, "left"), y: px(tag, "top"), w: px(tag, "width"), h: px(tag, "height") });
      const her = at(mark[0]!), signs = tagsWithAttr(page, "data-stop").map((t) => ({ id: /data-stop="([^"]*)"/.exec(t)![1]!, ...at(t) }));
      const room = signs.find((x) => x.id === map.at)!;
      expect(her.x >= room.x && her.y >= room.y && her.x + her.w <= room.x + room.w && her.y + her.h <= room.y + room.h, `${w}x${h}`).toBe(true);
      for (const x of signs) if (x.id !== map.at) expect(her.x + her.w <= x.x || x.x + x.w <= her.x || her.y + her.h <= x.y || x.y + x.h <= her.y, `${w}x${h} ${x.id}`).toBe(true);
    }
  });
});
