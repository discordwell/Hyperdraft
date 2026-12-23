// What the slice's lookers found, held (T7 r1 p1 fixer, 2026-12-15; runs/only-skating/results/T7/r1/p1/looker-rules.md,
// looker-screen.md, looker-first-timer.md). Each test names the finding it holds, and fails with its fix taken out:
//
// - the gods' moments said over the stage: the owner's line when a feat lets a debt go (rules 1, first-timer 2), a
//   Bailiff come in, by his god (first-timer 7), clear of every intent and plate;
// - the sticker: "Ride on" always, nothing of the end while the last landing replays (first-timer 14), and the
//   ride's whole price in the line's words (first-timer 1; LN502);
// - a foe's intent: a plain hit headed "Hit" (first-timer 4), a Bailiff's god's mark on his plate (LN624), a foe just in
//   marked as waiting (10), the Sisters' bell for the penance alone (12);
// - the debt's price on the offer, the chip and the keyword (first-timer 6);
// - the hand: a card with no foe says it is dragged (first-timer 3); a card picked up rings its targets (screen 2);
// - offered cards with no kind word (rules 2); a part's name whole in its tile (rules 3, screen 1);
// - each scene's speakers drawn in its picture (rules 5, screen 7, first-timer 9); parts told apart (screen 9);
// - a map Stash titled (first-timer 13); the ending's picture and Wheels's line (rules 8, screen 8); the map key's face
//   (screen 4); the gods' answer (rules 9).
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/looked.test.tsx

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EnemyView, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, contentHash, createLog, endDay, foldEvents, initialRun, legalAction, makeMap, observe, playerEvents, playerView, seed, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { GameShape, Log, ViewProps } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { seedsOf } from "../../../../packages/sim/src/seeds.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { firstsOf } from "../../content/act1.ts";
import { FOES, STARTER, fight, foe } from "../../content/keys.ts";
import { MAP } from "../../content/map.ts";
import { OWNER_LINE } from "../../mechanics/debt/observe.ts";
import { DEBT, DEBT_EV } from "../../mechanics/types.ts";
import { heldOf } from "../../mechanics/line/fit.ts";
import type { DebtRun } from "../../mechanics/types.ts";
import { edit, fightOf as fightIn, lineIn, read } from "../../test/helpers/fight.ts";
import { cues } from "../beats.tsx";
import { script } from "../facts.tsx";
import { AIMED_LOOK, Fight, GODS, PLAY_LINE, saidLines } from "../fight.tsx";
import client, { termsOf } from "../index.tsx";
import { sumWords } from "../line.tsx";
import { DEBT_MEANS } from "../offer.tsx";
import type { Model, Shape, SkateObs } from "../shape.tsx";
import { CONTROL, FIG, HUB, godGlyph, mechOf } from "../shape.tsx";
import { godsOfRun } from "../turn.tsx";
import { AIMING, blessingOfGod, handUid as uidInHand, lay as layIn, lineData, owing as owingRun, tricksOf } from "./pack.tsx";
import { answerOf, saidAt } from "../slice.tsx";
import { sceneSpeakers, standIn } from "../standins.tsx";
import { JUST_IN, WAITS_CHIP, debtChip, intentOf, layoutOf, presentedHand, saidRect } from "../table.tsx";
import { lossLine, viewsOf } from "../views.tsx";
import { PART_TILE } from "../shop.tsx";

const engine = client.engine;
const SEED = seedsOf("dev", 1)[0]!;
const STATUSES = statusTableOf(game);

const boxes = SIZE_GRID.map(([w, h]) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, box: b.box };
});
const box1024 = boxes[0]!.box;

function storeOf(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
}

const wrap = (store: Store<Shape>, el: ReturnType<typeof createElement>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
const page = (state: GameState): string => wrap(storeOf(state), createElement(Page, { box: box1024 }));
const view = (store: Store<Shape>, v: ComponentType<ViewProps<Shape>>, model: Model): string => wrap(store, createElement(v, { model, send: () => undefined, box: box1024 }));

const tagsWith = (markup: string, attr: string): { readonly tag: string; readonly value: string }[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], value: m[1]! }));
const unescape = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const words = (m: string): string => unescape(m.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());

function sticker(m: string): { readonly tag: string; readonly inner: string } {
  const t = tagsWith(m, "data-control").find((x) => x.value === CONTROL.endTurn);
  if (t === undefined) throw new Error("no sticker drawn");
  const at = m.indexOf(t.tag);
  return { tag: unescape(t.tag), inner: m.slice(at, m.indexOf("</button>", at)) };
}

const lay = (s0: GameState, hand: readonly CardKey[], plays: readonly CardKey[]): GameState => layIn(s0, hand, plays, 3);
const handUid = (_g: unknown, s: GameState, k: CardKey): number => uidInHand(s, k);
const fightOf = (key: string, deck: readonly CardKey[], opts: Parameters<typeof fightIn>[3] = {}): GameState => fightIn(game, key, deck, { seed: SEED, ...opts });
const troopers = (opts: Parameters<typeof fightIn>[3] = {}): GameState => fightOf(fight("a1-first-boots"), STARTER, opts);
/** The troopers while she owes the Carver: his Bailiff walks in on the first turn. */
const owing = (): GameState => troopers({ debt: (r: DebtRun): DebtRun => owingRun(r, [blessingOfGod("spin")]) });

const frame = (id: string): GameState => script().frames.find((f) => f.id === id)!.save as GameState;

// ---- the debt's moments ---------------------------------------------------------------------------------------------------

describe("a moment of the gods", () => {
  // Rules 1, first-timer 2: a let-off held the replay 1.4 s with the owner's line only in the screen reader's region.
  it("starts a line said at its cue, which holds until the light moves on or the page cuts", () => {
    const mech = (ev: string): GameEvent => ({ e: "mech", by: DEBT, ev, n: 1 }) as unknown as GameEvent;
    const at = (e: GameEvent, beats: readonly { readonly beat: string }[] = []) => ({ cue: { t: "event" as const, event: e, within: [] }, beats: beats as never });
    const said = saidAt(at(mech(DEBT_EV.letGo), [{ beat: "hold" }]), null);
    expect(said).toEqual({ ev: "letGo", n: 1 });
    expect(saidAt(at({ e: "defeated" } as unknown as GameEvent, [{ beat: "defeat" }]), said)).toBe(said);
    expect(saidAt(at({ e: "encounterEnded" } as unknown as GameEvent, [{ beat: "cut" }]), said)).toBeNull();
    expect(saidAt(at({ e: "turnStarted" } as unknown as GameEvent, [{ beat: "turn" }]), said)).toBeNull();
    expect(saidAt(at(mech(DEBT_EV.seen), [{ beat: "hold" }]), null)).toEqual({ ev: "seen", n: 1 });
    expect(saidAt(at(mech(DEBT_EV.bailiff), [{ beat: "hold" }]), null)).toEqual({ ev: "bailiff", n: 1 });
    // A Bailiff come in stays through their turn, to her own.
    const bailiff = { ev: "bailiff" as const, n: 1 };
    expect(saidAt(at({ e: "turnStarted" } as unknown as GameEvent, [{ beat: "turn", who: "e2" } as never]), bailiff)).toBe(bailiff);
    expect(saidAt(at({ e: "turnStarted" } as unknown as GameEvent, [{ beat: "turn", who: FIG.hero } as never]), bailiff)).toBeNull();
    expect(client.slice.onSettle!(engine.observe(troopers()), { aim: null, rest: null, scene: 0, said, answer: null }).said).toBeNull();
  });

  it("is laid on the let-go's own cue in a 720 that ends the fight, and his Bailiff's coming over after it, before the page cuts", () => {
    // The Carver's debt, his Bailiff standing beside one Captain at 1 health; four spins on the bar from tricks that score,
    // so the 720 fells the Captain, the debt goes and its Bailiff with it, and the fight is over.
    const spin = tricksOf("spin").find((k) => (lineData(k)?.points[0] ?? 0) > 0)!;
    let s = fightOf(fight("a1-orders"), STARTER, { debt: (r: DebtRun): DebtRun => owingRun(r, [blessingOfGod("spin")]) });
    for (let i = 0; i < 6 && lineIn(game, s).bar.spin < 4; i++) s = layIn(s, [spin, spin, spin, spin, spin], [spin]);
    s = edit(game, s, (es) => {
      for (const e of es.enc.enemies) {
        e.hp = 1;
        e.block = 0;
      }
    });
    const captain = read(game, s).enc.enemies.find((e) => e.enemy === foe("knight_captain"))!.uid;
    const land = engine.observe(s).turn!.ends.find((x) => x.kind === "land" && x.letsGo > 0 && x.foe === captain)!;
    expect(land).toBeDefined();
    const l = legalAction(game, s, land.key)!;
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error("refused");
    const shown = playerEvents(r.events, observe(game, s), observe(game, r.state)) as unknown as Log<GameEvent>;
    const fold = (v: ReturnType<typeof playerView>, e: GameEvent) => foldEvents(v, [{ block: "play", label: "", children: [e] }], STATUSES);
    const skate = (o: ReturnType<typeof observe>): SkateObs => ({ ...o, turn: null, gods: godsOfRun(game, o.run.act, null), seized: [], held: heldOf([]) });
    const laid = layoutReplay<Shape>(playerView(s), { shown, panels: [] }, { engine: { fold }, cues, obs: skate(observe(game, r.state)), before: skate(observe(game, s)), timing: { level: "light", reach: () => 0 } }, "normal").cues;
    let said = null as ReturnType<typeof saidAt>;
    const seen: (string | null)[] = [];
    for (const c of laid) {
      said = saidAt(c as never, said);
      seen.push(said?.ev ?? null);
    }
    const cut = laid.findIndex((c) => c.beats.some((b) => b.beat === "cut"));
    expect(cut).toBeGreaterThan(0);
    expect(seen.slice(0, cut)).toContain("letGo");
    expect(seen[cut - 1]).toBe("turned");
    expect(seen[cut]).toBeNull();
  });

  it("is said over the stage: the owner's line by the dark gods when a debt goes, and the god whose Bailiff comes in", () => {
    expect(saidLines({ ev: "letGo", n: 1 }, null)).toEqual([{ by: GODS, text: OWNER_LINE }]);
    const s = owing();
    const store = storeOf(s);
    const m = store.getSnapshot().model;
    const markup = view(store, Fight, { ...m, said: { ev: "letGo", n: 1 } });
    expect(tagsWith(markup, "data-said").map((t) => t.value)).toEqual(["letGo"]);
    expect(words(markup)).toContain(OWNER_LINE);
    expect(view(store, Fight, m)).not.toContain("data-said");
    const mech = mechOf(engine.observe(s));
    const id = mech!.debt.owed[0]!.id;
    expect(saidLines({ ev: "bailiff", n: id }, mech)[0]!.text).toContain("Carver");
  });

  it("stands clear of every foe's intent and plate and of her plate, at every size of the grid, in every room", () => {
    const INTENT_HALF = 40;
    for (const { name, box } of boxes)
      for (const c of Object.values(game.content.cases)) {
        const foes = c.enemies.map((e, i) => ({ uid: i + 1, enemy: String(e.enemy) }));
        const l = layoutOf(box, foes);
        const r = saidRect(l, box);
        for (const f of l.foes) {
          expect(r.x + r.w, `${name} ${String(c.id)} foe ${f.uid}'s intent`).toBeLessThanOrEqual(f.feet.x - INTENT_HALF);
          expect(r.x + r.w, `${name} ${String(c.id)} foe ${f.uid}'s plate`).toBeLessThanOrEqual(f.plate.x);
        }
        expect(r.y + r.h, `${name} her plate`).toBeLessThanOrEqual(l.hero.plate.y);
        expect(r.y, `${name} under the bar`).toBeGreaterThanOrEqual(l.stage.y);
      }
  });
});

// ---- the line's words ---------------------------------------------------------------------------------------------------------

describe("the line's words", () => {
  // Regression (2026-12-22): hovering the line said "Your line: 13" while its bar read 9 ×2.33 +4 and the button LAND 25.
  it("write its sum as its bar does, and end at what every landing button says", () => {
    const v = (s: GameState) => mechOf(client.engine.observe(s) as SkateObs)!.line;
    const mixed = v(lay(troopers(), ["ollie_flip", "ollie_180", "boneless", "brace", "brace"], ["ollie_flip", "ollie_180", "boneless"]));
    const deals = mixed.lands[0]!.landing.deals;
    expect(deals).toBeGreaterThan(mixed.points.tricks + mixed.points.plain);
    expect(sumWords(mixed)).toBe(`${mixed.points.tricks} ×${Number(mixed.times.n.toFixed(2))} +${mixed.points.plain} = ${deals}`);
    const plain = v(lay(troopers(), ["ollie", "ollie", "brace", "brace", "brace"], ["ollie", "ollie"]));
    expect(sumWords(plain)).toBe(String(plain.lands[0]!.landing.deals));
  });

  // Regression (2026-12-22): Quick Feet waited on a third trick past two plain cards, and nothing said they are no tricks.
  it("count the turn's tricks on a Style that waits for the third, and a plain card is none", () => {
    const titles = (s: GameState): readonly string[] => presentedHand(storeOf(s).getSnapshot().model)!.inPlay.map((f) => f.title);
    const one = lay(troopers(), ["quick_feet", "ollie_flip", "ollie", "brace", "brace"], ["quick_feet", "ollie_flip"]);
    expect(titles(one)).toEqual(["Quick Feet 1/3"]);
    expect(titles(lay(troopers(), ["quick_feet", "ollie_flip", "ollie", "brace", "brace"], ["quick_feet", "ollie_flip", "ollie"]))).toEqual(["Quick Feet 1/3"]);
  });
});

// ---- the sticker ------------------------------------------------------------------------------------------------------------

describe("the sticker", () => {
  // Regression (2026-12-22): "Fight over" hung by the sticker from the first frames of the landing that won, before its blow.
  it("says nothing of how the fight ends, nor that she can't ride, while the landing that won it replays", () => {
    const before = edit(game, lay(troopers(), ["ollie", "ollie", "ollie", "brace", "brace"], ["ollie", "ollie"]), (es) => {
      for (const e of es.enc.enemies) e.hp = 1;
    });
    const shown = storeOf(before).getSnapshot().model;
    const land = engine.observe(before).turn!.ends.find((x) => x.kind === "land")!;
    const r = engine.step(before, land.key);
    if (!r.ok) throw new Error(r.reason);
    const after = storeOf(r.state);
    const newest = after.getSnapshot().model;
    expect(newest.obs!.screen.view).not.toBe("encounter");
    const m = view(after, Fight, { ...newest, shown: shown.obs, view: shown.view });
    expect(words(m)).not.toContain("Fight over");
    expect(words(m)).not.toContain("Can't ride now");
    expect(m).not.toContain('data-action-key="land"');
  });

  // First-timer 1: riding hid its real price. LN502 (2026-12-19): where the screen shows an outcome first, the ride is a
  // priced choice: the sticker says the line's whole price of it, the Grip it spends and the wipe-out, before she rides.
  it("says the ride's whole price in the line's words, and badges a wipe-out", () => {
    const s = edit(game, lay(troopers(), ["ollie", "brace", "brace", "brace", "boneless"], ["ollie"]), (es) => {
      lineIn(game, es.state).grip = 0;
    });
    const ride = engine.observe(s).turn!.ends.find((x) => x.kind === "ride")!;
    expect(ride.words).toBe(mechOf(engine.observe(s))!.line.ride.words);
    expect(ride.after!.wipeOut).toBe(true);
    const t = sticker(page(s));
    expect(t.tag).toContain(`data-tip-line="${ride.words}`);
    expect(t.inner).toContain('data-glyph="wipeout"');
  });
});

// ---- a foe's intent -------------------------------------------------------------------------------------------------------

describe("a foe's intent", () => {
  const base = (): EnemyView => {
    const o = engine.observe(troopers()).screen;
    if (o.view !== "encounter") throw new Error("not a fight");
    return o.enemies[0]!;
  };
  const hitOf = (flags?: readonly string[]) => ({ part: "hit", how: "club", hits: 1, perHit: 5, byThen: [], ...(flags === undefined ? {} : { flags }) }) as never;

  // First-timer 4: a plain Rifle Butt was headed "Takes coin", a Grab "Bite", a Wright's hit "Blast".
  it("heads a plain hit of every party 'Hit', and a loot's hit 'Takes coin'", () => {
    for (const enemy of Object.keys(FOES)) {
      const e = { ...base(), enemy, intent: { action: "x", name: "Swing", text: "", hesitate: false, nothing: null, parts: [hitOf()] } } as unknown as EnemyView;
      const chip = intentOf(e, { intentsHidden: false })!.chips[0]!;
      expect(client.glyphs[chip.glyph]?.title, `${enemy}'s plain hit, as ${chip.glyph}`).toBe("Hit");
    }
    const loot = { ...base(), intent: { action: "x", name: "Bayonet", text: "", hesitate: false, nothing: null, parts: [hitOf(["loot"])] } } as unknown as EnemyView;
    expect(client.glyphs[intentOf(loot, { intentsHidden: false })!.chips[0]!.glyph]?.title).toBe("Takes coin");
    expect(client.glyphs["wheel"]?.title).toBe("Seize");
    expect(client.glyphs["bell"]?.title).not.toBe(client.glyphs["bell_hit"]?.title);
  });

  // LN624, LN617: each Bailiff collects for one god, and wears that god's mark under his plate.
  it("marks a Bailiff's plate with his god's mark", () => {
    const s = owing();
    const facts = client.facts!.figures!(engine.observe(s) as never);
    const bailiff = read(game, s).enc.enemies.find((e) => String(e.enemy).startsWith("bailiff_"))!;
    const fig = facts.find((f) => f.figure === FIG.foe(bailiff.uid as number))!;
    expect(fig.statuses[godGlyph("spin")]).toBe(1);
    for (const f of facts.filter((x) => x.figure !== fig.figure)) expect(f.statuses[godGlyph("spin")], f.figure).toBeUndefined();
  });

  // First-timer 10: a Bailiff just in showed a hit he would not make this turn.
  it("marks a foe just in as waiting out their next turn, before the move it shows", () => {
    const e = { ...base(), justIn: true };
    const [first, ...rest] = intentOf(e, { intentsHidden: false })!.chips;
    expect(first).toEqual(WAITS_CHIP);
    expect(client.glyphs[WAITS_CHIP.glyph]).toBeDefined();
    expect(rest.length).toBe(base().intent!.parts.length);
    for (const c of rest) expect(c.tip.startsWith(JUST_IN)).toBe(true);
    for (const c of intentOf(base(), { intentsHidden: false })!.chips) {
      expect(c.glyph).not.toBe(WAITS_CHIP.glyph);
      expect(c.tip.startsWith(JUST_IN)).toBe(false);
    }
  });
});

// ---- the debt's price -----------------------------------------------------------------------------------------------------

describe("the debt's price", () => {
  // First-timer 6: the offer said "+1 debt", the keyword no word of the Bailiff, the chip no word of what a debt does.
  // The price is written on the blessing: the feat its god asks, drawn at rest for this act, and said once in its tooltip.
  it("is said once on each blessing, in its tooltip, on the debt's keyword and on its chip", () => {
    const means = DEBT_MEANS;
    for (const id of ["stash", "rest-offer"]) {
      const m = page(frame(id));
      const shown = tagsWith(m, "data-blessing").filter((t) => t.tag.startsWith("<button"));
      expect(shown.length, id).toBeGreaterThan(0);
      for (const g of shown) {
        const tag = unescape(g.tag);
        expect((/data-tip-line="([^"]*)"/.exec(tag)?.[1] ?? "").split("Until then his Bailiff comes").length - 1, `${id} ${g.value}'s tooltip: ${tag}`).toBe(1);
        const at = m.indexOf(g.tag);
        const inner = m.slice(at + g.tag.length, m.indexOf("</button>", at));
        const rest = words(inner);
        expect(rest, `${id} ${g.value} at rest`).not.toContain(means);
        expect(inner, `${id} ${g.value}'s price`).toMatch(/data-price=""[^>]*>[\s\S]*?data-price-act="1"/);
      }
    }
    expect(termsOf(game)["debt"]).toContain("Bailiff");
    expect(debtChip({ places: [], owed: [{ id: 1, god: "spin", blessing: null, bailiff: null, asks: "Land 4 spins in one line." }], letGo: 0, seen: [], yours: [], line: null })!.tip).toContain(means);
  });
});

// ---- the hand ---------------------------------------------------------------------------------------------------------------

describe("the hand", () => {
  // First-timer 3: an Ollie's tip said only "PLAY OLLIE", and a click on it did nothing.
  it("says a card with no foe to pick is dragged onto the stage", () => {
    const m = page(troopers());
    expect(tagsWith(m, "data-tip-line").map((t) => unescape(t.value))).toContain(PLAY_LINE);
  });

  // Screen 2: a card picked up marked no target.
  it.skipIf(AIMING === null)("rings every foe a card picked up can be played on, each saying a click plays it there", () => {
    const aiming = AIMING!;
    // An Ollie in the line first: a card that lands the line on its foe wants one.
    const s = lay(fightOf(fight("a1-first-boots"), [...STARTER, aiming]), [aiming, "ollie", "brace", "brace", "boneless"], ["ollie"]);
    const store = storeOf(s);
    const m = store.getSnapshot().model;
    const uid = handUid(game, s, aiming);
    const markup = view(store, Fight, { ...m, aim: uid });
    const rung = tagsWith(markup, "data-plate-of").filter((t) => t.tag.includes(`outline:${AIMED_LOOK.outline}`));
    expect(rung.length).toBe(3);
    expect(unescape(markup)).toContain("Click to play ");
    expect(tagsWith(view(store, Fight, m), "data-plate-of").filter((t) => t.tag.includes(`outline:${AIMED_LOOK.outline}`))).toEqual([]);
  });
});

// ---- the pages between fights -----------------------------------------------------------------------------------------------

describe("the pages between fights", () => {
  // Rules 2: a trick said ATTACK on the reward, the Shop and the fix, and nothing in the hand.
  it("draw offered cards with no kind word, as the hand does", () => {
    for (const id of ["reward", "shop", "fix"]) expect(page(frame(id)), id).not.toMatch(/class="[^"]*card-kind/);
  });

  // Rules 3, screen 1: PATCHWORK DECK read "PATCHWOR" at the cart.
  it("set every part's name so its longest word stands whole in its tile, its price beside it", () => {
    // The widest a capital of the display face runs, in ems with its tracking, in the Arial it falls back to.
    const em = 0.74;
    const price = 60;
    for (const [form, room] of [["desk", 1024 - 32], ["phone", 844 - 100]] as const) {
      const t = PART_TILE[form];
      const text = Math.min(t.most, (room - 2 * 14) / 3) - 2 * t.pad - t.art - t.gap - price;
      for (const r of Object.values(game.content.relics as Readonly<Record<string, { readonly name: string }>>)) {
        // A line may break after a hyphen.
        const longest = Math.max(...r.name.split(/\s+|(?<=-)/).map((x) => x.length));
        expect(longest * em * t.name, `${form}: ${r.name}`).toBeLessThanOrEqual(text);
      }
    }
    const shop = page(frame("shop"));
    const names = tagsWith(shop, "data-part-name");
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n.tag).toContain(`font-size:${PART_TILE.desk.name}px`);
  });

  // First-timer 13: a Stash after a fight on a one-way road read as that fight's reward.
  it("title a Stash met on the map, and not the opening stash", () => {
    expect(tagsWith(page(frame("stash-stop")), "data-region").map((t) => t.value)).toContain("stash-title");
    expect(tagsWith(page(frame("stash")), "data-region").map((t) => t.value)).not.toContain("stash-title");
  });

  // Rules 8, screen 8, first-timer 16: the ending was "You lost" and TITLE on bare slate.
  // T2 r3 (2026-12-19): the story keeps no line for a lost run's page as such (story 8.5; LN494: "She got further than
  // most." is cut). T7 r5 (unit pages; LN555, ask T2-client-pins): the loss is told by act, and an act's loss says its
  // line where the story keeps one (`loss/act-3`, an Attendant's; `loss/act-4`, the gods'), which the client had never
  // drawn. A won run's page says none.
  it("draw the ending over the act's place, a lost run saying its act's line where the story keeps one", () => {
    const lost = frame("ending-lost");
    const won = page(frame("ending-won"));
    const regions = (m: string): string[] => tagsWith(m, "data-region").map((t) => t.value);
    expect(regions(page(lost))).toContain("ending-picture");
    expect(regions(won)).toContain("ending-picture");
    expect(regions(won)).not.toContain("captions");
    for (const act of [1, 2, 3, 4]) {
      const at = { ...lost, run: { ...lost.run, act } } as GameState;
      const m = page(at);
      const line = story.strings?.find((x) => x.path === `loss/act-${act}`)?.text ?? null;
      expect(lossLine(act)?.text ?? null, `act ${act}`).toBe(line);
      if (line === null) expect(regions(m), `act ${act}`).not.toContain("captions");
      else {
        expect(words(m), `act ${act}`).toContain(line);
        expect(m, `act ${act}`).toContain(`data-loss-act="${act}"`);
      }
    }
    expect(story.strings?.find((x) => x.path === "loss/act-3")).toBeDefined();
    expect(lossLine(3)!.by).toMatch(/Attendant/);
    expect(lossLine(4)?.by ?? "The dark gods").toBe("The dark gods");
    for (const s of story.strings ?? []) if (s.path.startsWith("loss/")) expect(words(won)).not.toContain(s.text);
  });

  // T2 round 5 (2026-12-20; `story.seams`, story 8.2 and 8.3): Acts 2 and 3 open on their page, with each of the act's
  // first fights a stop to set out for. The page had never been drawn before its first stop was taken, since every act
  // went straight on to its one first fight.
  it("draw the page of Acts 2 and 3 as the act starts, with both first fights open and Scuff on no stop yet", () => {
    for (const from of [1, 2] as const) {
      const run = initialRun(game, { seed: seed(SEED), difficulty: "regular" });
      run.act = from;
      const made = makeMap(game, run, from);
      const boss = made.stops.find((x) => x.kind === LAST_STOP)!;
      run.map = { ...made, at: boss.id, taken: [boss.id] };
      run.day = MAP.rows + 1;
      const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
      endDay({ game, state, log: createLog(false) });
      const at = `the seam from act ${from}`;
      expect(state.run.act, at).toBe(from + 1);
      const m = page(state);
      expect(tagsWith(m, "data-region").map((t) => t.value), at).toContain("map");
      const stops = tagsWith(m, "data-stop");
      const open = stops.filter((t) => /data-stop-been="next"/.test(t.tag));
      const firsts = state.run.map!.stops.filter((x) => x.row === 0);
      expect(open.map((t) => t.value).sort(), at).toEqual(firsts.map((x) => x.id).sort());
      expect(firsts.map((x) => x.case).sort(), at).toEqual([...firstsOf((from + 1) as 2 | 3)].sort());
      for (const t of open) expect(t.tag, at).toMatch(/^<button/);
      expect(m, at).not.toMatch(/aria-current="location"/);
      expect(stops.length, at).toBe(state.run.map!.stops.length);
    }
  });

  // T7 r5 (unit pages; LN4011 to LN4014, shape.tsx `PhonePages`): on a phone box each page is the phone's where
  // phone/pages.tsx gives one, and the desk's where it gives none; on a desk box always the desk's.
  it("draw the phone's page on a phone box where one is given, and the desk's elsewhere", () => {
    const phonePage = () => createElement("i", { "data-page": "phone" });
    const views = viewsOf(null, { reward: phonePage, rest: phonePage });
    const s = frame("stash");
    const store = storeOf(s);
    const m = store.getSnapshot().model;
    const phoneBox = boxFor({ w: 932, h: 430 }, "phone");
    if (!phoneBox.ok) throw new Error("no phone box");
    const at = (v: ComponentType<ViewProps<Shape>>, b: typeof box1024) => wrap(store, createElement(v, { model: m, send: () => undefined, box: b }));
    expect(at(views.reward, phoneBox.box)).toBe('<i data-page="phone"></i>');
    expect(at(views.reward, box1024)).not.toContain('data-page="phone"');
    expect(at(views.reward, box1024)).toContain('data-region="reward"');
    // A page phone/pages.tsx does not give is the desk's on a phone too.
    expect(views.services["fence"]).toBe(viewsOf(null, {}).services["fence"]);
  });

  // Screen 4: the key named Fight by a star most fights do not wear.
  it("show a party's face beside the key's Fight", () => {
    const run = page(frame("run"));
    const at = run.indexOf('data-region="map-key"');
    expect(at).toBeGreaterThan(0);
    expect(tagsWith(run.slice(at), "data-glyph").map((t) => t.value).some((g) => g.startsWith("face-"))).toBe(true);
  });

  // Rules 9: the gods' answers were written and never shown. Since T2 round 4 (LN624) a blessing taken is answered by its
  // own god (`gods/taken/<kind>`; ask T2-gods-answer, taken here), and the offer walked past by the act's.
  it("say the gods' answer to their offer while it still stands", () => {
    // The stash: since T5 (finding 15) the first fight's card screen holds no offer.
    const s = frame("stash");
    const store = storeOf(s);
    const m = store.getSnapshot().model;
    const act = m.obs!.run.act;
    const refused = story.strings!.find((x) => x.path === `gods/refused/act-${act}`)!.text;
    expect(words(view(store, client.views.reward, { ...m, answer: { t: "refused" } }))).toContain(refused);
    expect(words(view(store, client.views.reward, m))).not.toContain(refused);
    const taken = story.strings!.find((x) => x.path === "gods/taken/grind")!.text;
    expect(words(view(store, client.views.reward, { ...m, answer: { t: "taken", god: "grind" } }))).toContain(taken);
    const id = blessingOfGod("grind");
    const gods = m.obs!.gods;
    expect(answerOf({ t: "mech", id: "debt", payload: `take:${id}` } as never, HUB.take(id), gods, act)).toEqual({ t: "taken", god: "grind" });
    expect(answerOf({ t: "mech", id: "debt", payload: "walk" } as never, HUB.walk, gods, act)).toEqual({ t: "refused" });
    expect(answerOf({ t: "endTurn", payload: "ride" } as never, "endTurn:ride", gods, act)).toBeNull();
    // Regression (2026-12-23, a run on Hard): the act's refusal was said to her as she went on with a gift just taken.
    const took = { ...gods, places: gods.places.map((p, i) => (p.act === act && gods.places.findIndex((x) => x.act === act) === i ? { ...p, blessing: { id, name: "", god: "grind" as const } } : p)) };
    expect(answerOf({ t: "mech", id: "debt", payload: "walk" } as never, HUB.walk, took, act)).toBeNull();
  });
});

// ---- the pictures -----------------------------------------------------------------------------------------------------------

describe("the stand-in pictures", () => {
  // Rules 5, screen 7, first-timer 9: every scene's picture was the skyline and Scuff alone.
  it("draw who speaks in a scene beside Scuff, and never the dark gods", () => {
    expect(sceneSpeakers("a1-home")).toEqual(["villain", "mentor"]);
    expect(sceneSpeakers("a1-mid")).toEqual(["attendant", "lord"]);
    const nested = (svg: string | null) => (svg ?? "").match(/<svg x="/g)?.length ?? 0;
    expect(nested(standIn("scene/a1-home", "idle"))).toBe(2);
    expect(nested(standIn("scene/a1-mid", "idle"))).toBe(2);
    expect(nested(standIn("panel/intro_zine", "idle"))).toBe(1);
  });

  // Screen 9: Marble and Bell-Metal Bearings were one picture, offered side by side.
  it("are not needed for a part: each has a picture of its own", () => {
    const pictures = new Map<string, string>();
    for (const id of Object.keys(game.content.relics)) {
      const drawn = createHash("sha1").update(readFileSync(new URL(`../../../../../art-runs/yard-only-skating/final/vigil/relic.${id}.webp`, import.meta.url))).digest("hex");
      expect(pictures.get(drawn), id).toBeUndefined();
      pictures.set(drawn, id);
    }
  });
});
