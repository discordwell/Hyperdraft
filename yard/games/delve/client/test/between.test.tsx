// Delve's pages between fights as G2 draws them (the pages unit, 2026-12-12; run/results/G2/r1/p0/architect.md, unit
// "pages"): the run page's words at rest (L60), the forge listing every raise with those short of ore greyed (screens.json,
// Crafting table; Smithing), the rest as the house's bunk with no map (screen.map-shows-ahead), the first choice under the
// run's introduction, a keepsake offered that can be left, the ending (Death and victory; Winning: the closing text and
// credits), what the facts say the run plays (screen.scene-shown on an act's seam), and every card a page draws in its
// peek (peek.tsx `Peekable`, here a stand-in that marks what it wraps). Each page is drawn as the shell draws it, over
// the scripted frames (facts.tsx `script`).

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { RelicId } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, Legal, View } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { look } from "../art.tsx";
import { engine } from "../engine.tsx";
import { RESTED_TAG, facts, script } from "../facts.tsx";
import { HERE_ART, mapKeyHeight, placeOfAct } from "../grid.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Model, Shape } from "../shape.tsx";
import { CONTROL, DRAWER, FRAME, HOUSE_ART, VALUE } from "../shape.tsx";
import { RUN } from "../skin.tsx";
import { runCounts } from "../stats.tsx";
import { CREDITS, ENDING, FIND_LINE, RUN_LINE, TOP_TIER, forgeOffers, forgeRaises, forgeTiles, mapBox, playedNow, rewardParts, route, tookWren } from "../views.tsx";

// The peek is the bar unit's (peek.tsx). Here it is a stand-in that marks each card it wraps, so a page is read for
// whether every card it draws stands in one.
vi.mock("../peek.tsx", async (actual) => {
  const real = await actual<typeof import("../peek.tsx")>();
  const react = await import("react");
  return { ...real, Peekable: (p: { readonly uid: number; readonly children: ReactNode }) => react.createElement("span", { "data-peek-of": String(p.uid) }, p.children) };
});

const frames = script(null).frames;
const frame = (id: string): DelveState => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};
const tagsOf = (id: string): readonly string[] => frames.find((x) => x.id === id)?.tags ?? [];

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/** The opening tags in markup that carry an attribute, with any value. */
const tagsWithAttr = (markup: string, attr: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(` ${attr}="`));
/** An inline style's number, in px. */
const px = (tag: string, prop: string): number => Number(new RegExp(`(?:^|;)${prop}:(-?[\\d.]+)(?:px)?(?:;|$)`).exec(/ style="([^"]*)"/.exec(tag)?.[1] ?? "")?.[1] ?? NaN);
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

/** Goes on through every picture the run plays now, as CONTINUE does. */
function goOn(store: Store<Shape>): void {
  for (let n = 0; n < 20 && client.views.over(store.getSnapshot().model) !== null; n++) store.send({ kind: "local", msg: { t: "scene" } });
}

/** `s` with the ore the pack holds set to `ore`, by metal. */
const withOre = (s: DelveState, ore: Readonly<Record<string, number>>): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, mech: { ...s.inner.run.mech, course: { ore } } } } }) as DelveState;

describe("the run page's words at rest (L60: no label names what the screen shows)", () => {
  it("names the place, and says what the digging is for in its tooltip and never at rest", () => {
    for (const [w, h] of SIZE_GRID) {
      const page = pageOf(storeOf(frame("run")), boxOf(w, h));
      expect(drawn(page), `${w}x${h}`).not.toContain(RUN_LINE);
      expect(page, `${w}x${h}`).toContain(`data-tip-line="${html(RUN_LINE)}"`);
    }
  });

  it("draws no forge tile's card name at rest: the name is the tile's tooltip", () => {
    const s = frame("run");
    const o = engine.observe(s);
    const tiles = forgeTiles(o, o.legal);
    expect(tiles.length).toBeGreaterThan(0);
    const page = pageOf(storeOf(s));
    const forge = page.slice(page.indexOf('data-region="forge"'));
    for (const t of tiles) {
      const card = "open" in t ? t.open.card! : t.short.card;
      expect(drawn(forge), card.name).not.toContain(` ${card.name} `);
      expect(forge, card.name).toContain(`data-tip="${html(`Forge ${card.name} to`)}`);
    }
  });

  // screen.text-contrast (the gate's verdict at the base): the key's "Trader" stood at 2.07:1 and "Hard fight" at 2.26:1
  // on the section's sky, and Wren's name at 1:1 in the focus ink.
  it("stands the map's key on a ledge of the act's own rock, at every size of the grid", () => {
    for (const [w, h] of SIZE_GRID) {
      const box = boxOf(w, h);
      const page = pageOf(storeOf(frame("run")), box);
      const ledge = tagsWithAttr(page, "data-map-ledge");
      expect(ledge, `${w}x${h}`).toHaveLength(1);
      expect(ledge[0]).toContain(`background:${RUN.shut[1]}`);
      expect(px(ledge[0]!, "height"), `${w}x${h}`).toBe(mapKeyHeight(mapBox({ w: box.size.w, h: box.size.h - 36 }).w));
      // The map's words take the paper ink the ledge is drawn for.
      expect(tagsWithAttr(page, "data-region").find((t) => t.includes('data-region="act-map"'))).toContain("color:var(--paper)");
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

  it("draws a raise the ore does not reach greyed and as no control, with what it lacks in its tooltip", () => {
    const s = withOre(frame("run"), { "2": 1 });
    const o = engine.observe(s);
    expect(forgeOffers(o, o.legal)).toEqual([]);
    const raises = forgeRaises(o);
    expect(raises.length).toBeGreaterThan(0);
    const page = pageOf(storeOf(s));
    const short = tagsWithAttr(page, "data-raise-short");
    expect(short.map((t) => /data-raise-short="(\d+)"/.exec(t)![1]).sort()).toEqual(raises.map((r) => String(r.card.uid)).sort());
    for (const t of short) {
      expect(t.startsWith("<span"), t).toBe(true);
      expect(t).not.toContain("data-action-key");
      expect(t).toContain("opacity:0.5");
      expect(t).toContain(html("You need 2 more bluesilver ore for it."));
    }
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
    // The page: the short tile says the lake-iron it lacks.
    const page = pageOf(storeOf(withOre(frame("run"), { "2": 1 })));
    expect(page).toContain(html("You need 2 more bluesilver ore for it."));
    // Act 3 with 4 roots-metal and 2 bluesilver (the frame bar-full): its tiles take different ore, so the line names none.
    const act3 = engine.observe(frame("bar-full"));
    const prices = new Set(forgeRaises(act3).map((r) => JSON.stringify(r.ore)));
    expect(prices.size).toBeGreaterThan(1);
    expect(forgeOffers(act3, act3.legal)).toEqual([]);
    const p3 = pageOf(storeOf(frame("bar-full")));
    expect(p3).toContain("data-forge-short");
    expect(p3).not.toContain("A raise here takes");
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
    expect(page).toContain(html("Roots-metal is the top of the ladder."));
  });
});

describe("the rest, the house's bunk (screens.json: Rest site; Sleeping and the night)", () => {
  /** The rest's frame as the loop opens it: its tag says what the rest mended. */
  function restStore(): Store<Shape> {
    const store = storeOf(frame(FRAME.rest));
    const tag = tagsOf(FRAME.rest).find((t) => t.startsWith(`${RESTED_TAG}:`))!;
    store.send({ kind: "local", msg: { t: "rested", heal: Number(tag.slice(RESTED_TAG.length + 1)) } });
    return store;
  }

  // Regression (the gate at the base): the rest drew the run page, 13 stops of a map on a page that declares none
  // (screen.map-undeclared on the rest at every size).
  it("draws the house and no map: no stop and no path of one", () => {
    const store = restStore();
    expect(route(store.getSnapshot().model)).toEqual({ view: "rest" });
    for (const [w, h] of SIZE_GRID) {
      const page = pageOf(store, boxOf(w, h));
      expect(page, `${w}x${h}`).toContain(`data-art="${HOUSE_ART}"`);
      expect(page, `${w}x${h}`).not.toContain("data-stop=");
      expect(page, `${w}x${h}`).not.toContain("data-path=");
    }
  });

  it("says what it mended, and gives every legal action a control: each way on, and the forge", () => {
    const store = restStore();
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

describe("the first choice under the run's introduction", () => {
  // The intro's words were over its budget of 30 with the choice's heading and next fight under them (intro-2 33,
  // intro-3 47 at the base).
  it("keeps its heading and its next fight's room under the intro, unseen, and draws them once the intro is gone", () => {
    const store = storeOf(frame(FRAME.opening));
    const model = store.getSnapshot().model;
    const reward = client.views.reward!;
    const under = viewOf(store, reward, { ...model, shell: { ...model.shell, intro: true } });
    const after = viewOf(store, reward, { ...model, shell: { ...model.shell, intro: false } });
    // As the page draws it: a colon that brings on the text game's list ends on a full stop (G2 r2, looker-rules 7).
    const heading = (engine.observe(frame(FRAME.opening)).inner.words?.opening ?? "").replace(/:\s*$/, ".");
    for (const page of [under, after]) {
      expect(page).toContain(html(heading));
      expect(page).toContain("data-next-fight");
    }
    expect((under.match(/visibility:hidden/g) ?? []).length).toBe(2);
    expect(after).not.toContain("visibility:hidden");
    // Every legal action keeps its control under the intro.
    for (const l of model.legal) expect(under, l.key).toContain(`data-action-key="${html(l.key)}"`);
  });
});

describe("a keepsake offered", () => {
  // screens.json, Treasure and Combat rewards: "taken or left". The engine lets a find's keepsakes be left (core
  // `leaveRelic`); a boss's three wait on the core (ask G2-keepsake-leave).
  it("is left by its own control where the engine lets it be, and every legal action has one", () => {
    const s = frame("reward");
    const o = engine.observe(s);
    const screen = o.inner.screen;
    if (screen.view !== "reward") throw new Error("not a reward");
    const options = [
      { relic: "delve_relic_a" as RelicId, name: "A Horn", text: "Foes start with less Guard." },
      { relic: "delve_relic_b" as RelicId, name: "A Keystone", text: "Your walls start mended." },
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
    expect(page).toContain(`data-tip-line="${html("Take none of them.")}"`);
  });

  // G2 verifier, finding 2: on `cache` the heading read "Bench: a Cairn, a Drystone Wall or a Hone." over one keepsake
  // and a Skip; the bench's cards come on the next page (L60, LN34: no words name what the page does not hold).
  // The stop's own page names none of them over them either (G2 r1 p1, looker-rules 2): its cards are drawn under it.
  it("found at a stop, names none of the stop's cards over it, and nor does the stop's own page", () => {
    const bench = pageOf(storeOf(frame(FRAME.bench)));
    const o = engine.observe(frame(FRAME.bench)).inner;
    const named = o.screen.view === "reward" && o.screen.choice.choice === "card" ? o.screen.choice.options.map((c) => c.name) : [];
    expect(named.length).toBeGreaterThan(0);
    for (const n of named) expect(bench.slice(bench.indexOf("data-reward-of"), bench.indexOf("</h2>")), n).not.toContain(n);
    const cache = pageOf(storeOf(frame(FRAME.cache)));
    const shown = engine.observe(frame(FRAME.cache)).inner.screen;
    if (shown.view !== "reward" || shown.choice.choice !== "prizeRelic") throw new Error("the cache offers no keepsake");
    // A find says it was found (G2 r1 p1, looker-first-timer F7), and names none of the stop's cards.
    expect(cache.slice(cache.indexOf("data-reward-of"), cache.indexOf("</h2>"))).toContain(`>${FIND_LINE}`);
    const skip = tagsWithAttr(cache, "data-move-on").find((x) => x.includes("Skip") || x.includes('data-tip="Skip"'));
    if (shown.choice.options.length === 1) expect(skip ?? "", "one keepsake is left, not none of them").toContain(html("Leave it where it is."));
    for (const n of named) expect(drawn(cache), n).not.toContain(n);
    for (const r of shown.choice.options) expect(drawn(cache), r.name).toContain(r.name);
  });
});

describe("the ending (screens.json: Death and victory; Winning)", () => {
  // The ending's words were over its budget of 20 with its last line and its control under the scene panel.
  it("draws no words under the pictures it plays, and its way back to the title once they are done", () => {
    const store = storeOf(frame(FRAME.ending));
    expect(playedNow(store.getSnapshot().model).length).toBeGreaterThan(0);
    const under = pageOf(store);
    expect(under).not.toContain("data-ending");
    expect(under).not.toContain(`data-control="${CONTROL.toTitle}"`);
    expect(drawn(under)).not.toContain(ENDING.won);
    goOn(store);
    expect(pageOf(store)).toContain(`data-control="${CONTROL.toTitle}"`);
  });

  it("past a won run's pictures shows the run's counts, then the credits, then the title", () => {
    const store = storeOf(frame(FRAME.ending));
    goOn(store);
    const summary = pageOf(store);
    expect(summary).toContain('data-ending="won"');
    expect(summary).toContain(html(ENDING.won));
    const counts = runCounts(engine.observe(frame(FRAME.ending)));
    for (const [name, n] of Object.entries(counts)) {
      if (n === null) expect(summary, name).not.toContain(`data-count="${name}"`);
      else expect(summary, name).toContain(`data-value-of="${VALUE.count(name as keyof typeof counts)}">${n}<`);
    }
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

  it("names, when Wren falls, the fight she fell in and how deep she got, over the place she fell", () => {
    const s = frame("ending-lost");
    const o = engine.observe(s);
    expect(o.inner.screen).toMatchObject({ view: "over", result: "lost" });
    const page = pageOf(storeOf(s));
    expect(page).toContain('data-ending="lost"');
    expect(page).toContain(html(ENDING.lost));
    const took = tookWren(o);
    if (took !== null) expect(page).toContain(`>${html(took.by?.name ?? took.name)}<`);
    const { act, row } = runCounts(o);
    expect(page).toContain(`data-value-of="${VALUE.count("act")}">${act}<`);
    expect(page).toContain(`data-value-of="${VALUE.count("row")}">${row}<`);
    expect(page).toContain(`data-art="${look.backdrop(placeOfAct(act))}"`);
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
  it("names an act's boss when Wren falls to it, with the boss's glyph", () => {
    const s = frame("ending-lost");
    const map = s.inner.run.map!;
    const last = map.stops.find((x) => x.kind === LAST_STOP)!;
    const boss = Object.values(game.content.cases).find((c) => c.act === map.act && c.tier === "boss")!;
    // The fight alone, with no foe's hit recorded: the fight by its stop's glyph and its name.
    const { took: _, ...noFoe } = s;
    const atBoss = { ...noFoe, inner: { ...s.inner, run: { ...s.inner.run, map: { ...map, at: last.id }, lastEncounter: { case: boss.id, result: "loss" as const, way: null, turns: 4 } } } } as DelveState;
    const o = engine.observe(atBoss);
    expect(tookWren(o)).toEqual({ name: boss.name, kind: LAST_STOP });
    const page = pageOf(storeOf(atBoss));
    expect(page).toContain(`>${html(boss.name)}<`);
    expect(tagsWithAttr(page, "data-took").length).toBe(1);
  });
});

describe("what took Wren", () => {
  // Regression (G2 r2, looker-rules 5): the lost ending named only the fight, and three fights are named for a place
  // (Under the Floor, The Ice Cave, Out of the Lake), so "THE ICE CAVE" said nothing of the Thaw whose hit took her
  // (screens.json, Death and victory: "Death names what took Wren and the depth she reached").
  it("names the foe whose hit took her last health, by its picture and its name, and the fight in its tooltip", () => {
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
    expect(page).toContain(`>${html(took.by!.name)}<`);
    expect(page).toContain(html(`It took you down in ${took.name}.`));
    // A run that ends by any other step names no foe.
    expect(engine.observe(frame(FRAME.summary)).fell).toBeUndefined();
  });
});

describe("what the run plays, as the facts say it (screen.scene-shown)", () => {
  // Regression (the gate at the base): on the seam's frame the facts stated the row's scene alone while the page played
  // the act's closing first, so no line stated was drawn whole in the window at any size. The facts are the frames
  // unit's (facts.tsx); the pictures the page plays, and their order, are this page's (`playedNow`).
  it("states every line of every picture the page plays over a seam and a row, the first picture's among them", () => {
    for (const id of [FRAME.seam, FRAME.rowScene]) {
      const s = frame(id);
      const stated = facts.scenes!(engine.observe(s)).flatMap((x) => x.lines);
      const pictures = playedNow(storeOf(s).getSnapshot().model);
      expect(pictures.length, id).toBeGreaterThan(0);
      expect(pictures[0]!.lines.length, id).toBeGreaterThan(0);
      for (const p of pictures) for (const l of p.lines) expect(stated, `${id}: ${l.text}`).toContain(l.text);
    }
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

  it("on the trader: each card she sells and each she would take out", () => {
    const s = frame(FRAME.trader);
    const o = engine.observe(s);
    const fence = o.inner.screen.view === "fence" ? o.inner.screen : null;
    const removals = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard");
    expect(peeks(pageOf(storeOf(s)))).toBe(fence!.cards.length + removals.length);
  });

  it("in the deck's drawer: every card of the deck", () => {
    const store = storeOf(frame("run"));
    const deck = viewOf(store, client.views.drawers[DRAWER.deck]!);
    expect(peeks(deck)).toBe(engine.observe(frame("run")).inner.run.deck.length);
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
  it("is her picture beside her stop, at every size of the grid", () => {
    const s = frames.map((f) => f.save as DelveState | null).find((x): x is DelveState => x !== null && x.inner.screen.screen === "board" && engine.observe(x).inner.run.map?.at != null)!;
    expect(s, "a run page with Wren on a stop").toBeDefined();
    const map = engine.observe(s).inner.run.map!;
    for (const [w, h] of SIZE_GRID) {
      const page = pageOf(storeOf(s), boxOf(w, h));
      const mark = tagsWithAttr(page, "data-here-mark");
      expect(mark, `${w}x${h}`).toHaveLength(1);
      expect(page).toContain(`data-art="${HERE_ART}"`);
      const stop = tagsWithAttr(page, "data-stop").find((t) => t.includes(`data-stop="${map.at}"`))!;
      const cy = px(stop, "top") + px(stop, "width") / 2;
      expect(Math.abs(px(mark[0]!, "top") + px(mark[0]!, "height") / 2 - cy), `${w}x${h}`).toBeLessThanOrEqual(0.5);
    }
  });
});
