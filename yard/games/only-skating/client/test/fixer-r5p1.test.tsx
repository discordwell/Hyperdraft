// T7 r5 p1 fixer (2026-12-21): what this round's three lookers found by playing the slice, each held here so it fails
// without its fix. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/fixer-r5p1.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, FrameRecord, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { compileTerms } from "../../../../packages/wiki/src/registry.ts";
import { termNamed } from "../../../../packages/shell/src/wiki/terms.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight as fightKey } from "../../content/keys.ts";
import { debtTuning } from "../../mechanics/debt/tuning.ts";
import type { EnemyView } from "../../../../packages/core/src/index.ts";
import { DEBT_FOE_EVS, LINE, LINE_EV, LINE_FOE_EVS } from "../../mechanics/types.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { terms } from "../../wiki/terms.ts";
import { ENDING_TAG } from "../facts.tsx";
import { Fight, figureRect, playsOf, stageDropLook } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import client from "../index.tsx";
import { LandMark, chipsIn, lineTimes, moreChipW } from "../line.tsx";
import { CUT_WORDS, debtMeans } from "../offer.tsx";
import { nameInSight, nameNeeds } from "../phone/fight.tsx";
import { KEY_APART_H } from "../phone/pages.tsx";
import type { Shape } from "../shape.tsx";
import { TERM, ZONE, mechOf, pageObs, stopTerm } from "../shape.tsx";
import { bibleScene, endingOf, wonOf } from "../slice.tsx";
import { CARD_W_LEAST, MECH_GLYPH, MECH_NUMBERED, foePlate, heroPlate, intentOf, layoutFor, nameInSight as deskNameInSight, slotsOf } from "../table.tsx";
import { fixWords, overPictures, removalRowH, storyEnding, views } from "../views.tsx";
import { MapKey, keyFaces, layerOf } from "../grid.tsx";
import { handUid, lay } from "./pack.tsx";

const desk = (w = 1024, h = 768): DesignBox => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error("no desk box");
  return b.box;
};
const phoneBox = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "phone");
  if (!b.ok) throw new Error(`${w}x${h} draws no phone box`);
  return b.box;
};

const scripted = client.frames.scripted();
const frameOf = (id: string): FrameRecord => {
  const f = scripted.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no scripted frame ${id}`);
  return f;
};

/** A state loaded into the shell's store, its frame tags placed as the graphics loop places them. */
function storeOf(state: GameState, tags: readonly string[] = []): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  client.frames.place(tags, (i) => store.send(i));
  store.settleNow();
  return store;
}
const pageOf = (state: GameState, box: DesignBox, tags: readonly string[] = []): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(state, tags) as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
const fightOn = (state: GameState, box: DesignBox): string => {
  const store = storeOf(state);
  const m = store.getSnapshot().model;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { box, model: m, send: () => undefined }))));
};
const tagsWith = (markup: string, attr: string): string[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="[^"]*"[^>]*>`, "g"))].map((m) => m[0]);

// ---- looker-rules 2: the Huntsman's net drew "?" with no number ----------------------------------------------------------

describe("a foe's word to the line or the debt (looker-rules 2)", () => {
  it("has a glyph of the game's for every word the modules let a foe say", () => {
    for (const ev of [...LINE_FOE_EVS, ...DEBT_FOE_EVS]) {
      const g = MECH_GLYPH[ev];
      expect(g, ev).toBeDefined();
      expect(glyphs[g!], `${ev} draws ${g}`).toBeDefined();
    }
  });

  it("draws the Huntsman's Cast the Net as the net and the points it waits for", () => {
    const s = frameOf("encounter-a2_hunt").save as GameState;
    const enc = pageObs(storeOf(s).getSnapshot().model)!.screen;
    const enemies = (enc as { readonly enemies: readonly EnemyView[] }).enemies;
    const hunter = enemies.find((e) => e.enemy === "huntsman")!;
    const chips = intentOf(hunter, { intentsHidden: false })!.chips;
    expect(chips.map((c) => c.glyph)).toContain("net");
    expect(chips.find((c) => c.glyph === "net")!.n).toBe(25);
    expect(MECH_NUMBERED.has("net")).toBe(true);
  });
});

// ---- first-timer 1: a fight won with a debt unpaid took most health, said only to a screen reader -----------------------------

describe("the cut a debt left unpaid takes (first-timer 1)", () => {
  const cut = debtTuning(game).cut.maxHp;
  it("is said wherever the debt is explained: the offer's and the crack's words, and the Debt term", () => {
    expect(debtMeans("session")).toContain(CUT_WORDS);
    expect(CUT_WORDS).toContain(`${cut} of your most health`);
    expect(terms.terms.find((t) => t.id === "debt")!.short).toContain(`${cut} of your most health`);
  });

  it("is said on the reward pages of the fight that took it, with its coin, a hard fight's part page and card page both", () => {
    const run = { gold: 50, maxHp: 70 };
    const won = wonOf({ before: { screen: { view: "encounter" }, run }, after: { screen: { view: "reward" }, run: { gold: 69, maxHp: 66 } } }, { won: null, cut: null });
    expect(won).toEqual({ won: 19, cut: 4 });
    expect(wonOf({ before: { screen: { view: "reward" }, run }, after: { screen: { view: "reward" }, run } }, won)).toEqual(won);
    expect(wonOf({ before: { screen: { view: "reward" }, run }, after: { screen: { view: "map" }, run } }, won)).toEqual({ won: null, cut: null });
  });

  it("draws the fight won, its coin and the cut on a hard fight's part page", () => {
    const f = scripted.find((x) => x.save !== null && pageObs(storeOf(x.save as GameState).getSnapshot().model)?.screen.view === "reward" && (pageObs(storeOf(x.save as GameState).getSnapshot().model)!.screen as { readonly choice?: { readonly choice: string } }).choice?.choice === "eliteRelic");
    expect(f, "a scripted hard fight's part page").toBeDefined();
    const store = storeOf(f!.save as GameState);
    // The step that won the fight is not replayed by a frame: the model is given what that step leaves (`wonOf`).
    const model = { ...store.getSnapshot().model, won: 19, cut: 4 };
    const box = desk();
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(views.reward, { box, model, send: () => undefined }))));
    expect(html).toContain('data-region="won"');
    expect(html).toContain('data-won-cut="4"');
  });
});

// ---- looker-rules 1 and 9, first-timer 2, looker-screen 6: things with a meaning opened no page on a click ---------------

describe("a thing with a meaning opens its page on a click (LN496)", () => {
  const s = frameOf("fight").save as GameState;
  const o = pageObs(storeOf(s).getSnapshot().model)!;
  const enc = o.screen.view === "encounter" ? o.screen : null;

  it("gives each foe's plate its wiki page, and hers her health's", () => {
    expect(enc).not.toBeNull();
    for (const e of enc!.enemies) expect(foePlate(e, enc!, null, mechOf(o), o.gods).page).toBe(`e:${e.enemy}`);
    expect(heroPlate(o, enc!, null, mechOf(o), o.gods).page).toBe(`t:${TERM.health}`);
  });

  it("stands an anchor over each figure on the stage, its page the plate's, under its plate", () => {
    const html = fightOn(s, desk());
    const anchors = tagsWith(html, "data-figure-anchor");
    expect(anchors.length).toBe(enc!.enemies.length + 1);
    for (const e of enc!.enemies) expect(anchors.some((a) => a.includes(`data-thing="e:${e.enemy}"`)), e.enemy).toBe(true);
    expect(anchors.some((a) => a.includes(`data-thing="t:${TERM.health}"`))).toBe(true);
    const l = layoutFor(desk(), enc!);
    for (const f of l.foes) {
      const r = figureRect(f.feet, f.height, f.plate.y);
      expect(r.y + r.h).toBeLessThanOrEqual(f.plate.y);
      expect(r.h).toBeGreaterThan(0);
    }
  });

  it("holds a term for each thing the client anchors, health, coin, the piles, Dues and the map's kinds of stop among them", () => {
    const ids = new Set(terms.terms.map((t) => t.id));
    for (const id of [TERM.health, TERM.coin, TERM.drawPile, TERM.discardPile, TERM.dues, TERM.act, ...Object.values(TERM.stop)]) expect(ids.has(id), id).toBe(true);
    for (const kind of [...Object.keys(game.content.map?.kinds ?? {}), "last"]) expect(stopTerm(kind), kind).not.toBeNull();
  });

  it("titles the bar's health and coin and the piles by a term's name, which the shell's tip opens on a click", () => {
    const c = compileTerms(terms);
    expect(termNamed(c, "Health 70")?.id).toBe(TERM.health);
    expect(termNamed(c, "Coin 99")?.id).toBe(TERM.coin);
    expect(termNamed(c, "Draw pile")?.id).toBe(TERM.drawPile);
    expect(termNamed(c, "Discard pile")?.id).toBe(TERM.discardPile);
    expect(termNamed(c, "Dues")?.id).toBe(TERM.dues);
  });

  it("draws the bar's health and coin with those titles, the act and the map key's stops anchoring their terms", () => {
    const html = pageOf(frameOf("run").save as GameState, desk());
    expect(html).toMatch(/data-tip="Health \d+"/);
    expect(html).toMatch(/data-tip="Coin \d+"/);
    expect(tagsWith(html, "data-region").find((t) => t.includes('data-region="act"'))).toContain(`data-term="${TERM.act}"`);
    const stops = tagsWith(html, "data-key-stop");
    expect(stops.length).toBeGreaterThan(0);
    // Each kind of stop's glyph is its term's anchor.
    const anchored = [...html.matchAll(/data-key-stop="([^"]+)"[^>]*><span[^>]*data-term="([^"]+)"/g)];
    expect(anchored.length).toBe(stops.length);
    for (const m of anchored) expect(m[2], m[1]).toBe(stopTerm(m[1]!));
  });

  it("gives an offered gift its god's page", () => {
    const html = pageOf(frameOf("stash").save as GameState, desk());
    const gifts = tagsWith(html, "data-blessing");
    expect(gifts.length).toBeGreaterThan(0);
    for (const g of gifts) expect(g).toMatch(/data-thing="t:the-(carver|scab|kick|catch)"/);
  });
});

// ---- looker-screen 5: a held kind opened itself again -----------------------------------------------------------------------

describe("a thing anchoring its term on the line (looker-screen 5)", () => {
  it("is marked as that term, so its own explanation leaves its name plain", () => {
    const html = fightOn(frameOf("line-bar").save as GameState, desk());
    const cells = tagsWith(html, "data-bar-kind");
    expect(cells.length).toBe(4);
    for (const c of cells) expect(c).toMatch(/ data-term="(spin|grind|hands|flip)"/);
  });
});

// ---- looker-rules 3, looker-screen 8: a no-foe card held lit nothing ----------------------------------------------------

describe("a card held that takes no foe (LN503, LN508)", () => {
  afterEach(() => drags.set(null));
  it("lights the stage while it is dragged, and more while it is over it", () => {
    expect(stageDropLook(false, false)).toEqual({});
    expect(stageDropLook(true, false).outline).toBeDefined();
    expect(String(stageDropLook(true, true).background)).not.toBe(String(stageDropLook(true, false).background));
    const s = lay(fightOf(game, fightKey("a1-first-boots"), STARTER), ["ollie", "ollie", "brace", "brace", "boneless"], []);
    const uid = handUid(s, "ollie");
    expect(playsOf(client.engine.legal(client.engine.observe(s)), uid)[0]!.target).toBeNull();
    expect(fightOn(s, desk())).not.toContain("data-drop-lit");
    drags.set({ uid, from: ZONE.hand, x: 400, y: 300, grab: { x: 10, y: 10 }, w: 120, h: 170, over: null });
    const lit = tagsWith(fightOn(s, desk()), "data-drop");
    expect(lit.find((t) => t.includes('data-drop="stage"'))).toContain('data-drop-lit="true"');
  });
});

// ---- looker-rules 4, looker-screen 2: a run won by Skate with her ended on a bare "You won" ---------------------------

describe("the story's ending a Last Park win plays (LN613, LN622)", () => {
  it("is the secret one where the line skated with Velvet, else Down at Last, and none off the park", () => {
    const last = frameOf("last").save as GameState;
    const obs = client.engine.observe(last);
    const won = frameOf("ending-secret").save as GameState;
    const after = client.engine.observe(won);
    expect(after.screen.view).toBe("over");
    const skated = [{ e: "mech", by: LINE, ev: LINE_EV.skated, n: 1 }] as never;
    expect(endingOf({ before: obs as never, after: after as never, shown: skated })).toBe("a4-free");
    expect(endingOf({ before: obs as never, after: after as never, shown: [] as never })).toBe("a4-down");
    const plain = frameOf("ending-won").save as GameState;
    expect(endingOf({ before: client.engine.observe(plain) as never, after: client.engine.observe(plain) as never, shown: skated })).toBeNull();
  });

  it("plays the ending's pictures and the last page over the won page, its frames scripted", () => {
    const won = client.engine.observe(frameOf("ending-secret").save as GameState);
    const free = storyEnding(won, "a4-free");
    expect(free[0]!.picture).toBe("scene/a4-free");
    expect(free.at(-1)!.picture).toBe("scene/a4-page");
    expect(free.length).toBe(bibleScene("a4-free").length + bibleScene("a4-page").length);
    expect(storyEnding(won, null)).toEqual([]);
    const f = frameOf("ending-secret");
    expect(f.tags).toContain(`${ENDING_TAG}:a4-free`);
    const m = storeOf(f.save as GameState, f.tags).getSnapshot().model;
    expect(m.ending).toBe("a4-free");
    expect(overPictures(m)[0]!.picture).toBe("scene/a4-free");
    expect(scripted.some((x) => x.id === "ending-down" && x.tags.includes(`${ENDING_TAG}:a4-down`))).toBe(true);
    // The won page under the last picture names the ending; under a picture it draws its place alone, its words not
    // counted under the panel (the ending's word budget).
    const lastPage = scripted.find((x) => x.id === `ending-secret-${free.length + 1}`)!;
    for (const box of [desk(), phoneBox(844, 390)]) {
      expect(pageOf(lastPage.save as GameState, box, lastPage.tags), box.form).toContain('data-ending="a4-free"');
      const under = pageOf(f.save as GameState, box, f.tags);
      expect(under, box.form).not.toContain('data-control="to-title"');
      expect(under, box.form).not.toContain('data-ending="a4-free"');
    }
  });
});

// ---- looker-screen 3: "Handplant" cut in a nine-card hand at 1024 by 768 ------------------------------------------------

const handFight = (() => {
  const o = pageObs(storeOf(frameOf("fight").save as GameState).getSnapshot().model)!;
  if (o.screen.view !== "encounter") throw new Error("the fight frame is no fight");
  return o.screen;
})();

describe("a fanned spine on the desk (the gate's clipping, T7 r5 p1)", () => {
  it("keeps a name its spine holds at the 9 px step, a long word broken at a syllable, and drops one it cannot", () => {
    // The nine-card hand at 1024 by 768 fans at 74 px spines: Kickflip whole, Handplant cut (the gate's facts).
    expect(deskNameInSight({ spine: true, inSight: 74 }, "Kickflip", "desk")).toBe(74);
    expect(deskNameInSight({ spine: true, inSight: 74 }, "Fifty-Fifty", "desk")).toBe(74);
    expect(deskNameInSight({ spine: true, inSight: 74 }, "Handplant", "desk")).toBe(0);
    expect(deskNameInSight({ spine: false, inSight: 74 }, "Handplant", "desk")).toBe(74);
  });

  it("is what the fight's hand draws on the desk", () => {
    const s = frameOf("last-velvet").save as GameState;
    const html = fightOn(s, desk());
    // Each hand card's markup, from its control to the next: a spine whose name is hidden draws its title hidden.
    const cards = html.split(/(?=<button[^>]*data-fan="hand")/).slice(1);
    const named = (name: string) => cards.filter((c) => c.includes(`data-tip="Play ${name}"`));
    const hidden = (c: string) => c.includes("line-height:1;visibility:hidden");
    expect(named("Handplant").length).toBeGreaterThan(0);
    expect(named("Handplant").every(hidden)).toBe(true);
    expect(named("Long Rail").length).toBeGreaterThan(0);
    expect(named("Long Rail").some((c) => !hidden(c))).toBe(true);
  });
});

describe("the desk's hand (looker-screen 3)", () => {
  it("never lays cards side by side narrower than a name needs: it fans first", () => {
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900]] as const) {
      const l = layoutFor(desk(w, h), handFight);
      for (let n = 1; n <= 12; n++) for (const s of slotsOf(l, n)) if (!s.spine) expect(s.w, `${n} cards at ${w} by ${h}`).toBeGreaterThanOrEqual(CARD_W_LEAST);
    }
  });
});

// ---- looker-screen 7: the line's "+N more" chip ran under its points ------------------------------------------------------

describe("the line's more chip (looker-screen 7)", () => {
  it("keeps the room its own number draws in", () => {
    const cards = Array.from({ length: 30 }, (_, i) => ({ uid: i, name: `c${i}`, points: 37, plain: false, kind: null }));
    for (const room of [120, 200, 260, 400]) {
      const { shown, more } = chipsIn(room, cards);
      expect(more.length).toBeGreaterThan(0);
      expect(shown.cards.length * (shown.w + 4) + moreChipW(more), `room ${room}`).toBeLessThanOrEqual(room);
    }
    expect(moreChipW(cards.slice(0, 3))).toBeGreaterThan(30);
  });
});

// ---- looker-screen 11: a phone ring's crack covered its number --------------------------------------------------------------

describe("a landing's ring on a phone (looker-screen 11)", () => {
  it("stands the debt's crack outside the ring, beside its number, never on its corner", () => {
    const end = { key: "land:1", foe: 1, deals: 952, letsGo: 1, ultimates: [], took: [], words: "", after: null } as never;
    const store = storeOf(frameOf("fight").save as GameState);
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(LandMark, { end, at: { x: 100, y: 100 }, name: () => "Velvet", ribbon: true, size: PHONE.tap })));
    const crack = tagsWith(html, "data-lets-go")[0]!;
    expect(crack).toContain("left:100%");
    expect(crack).not.toContain("right:");
  });
});

// ---- looker-screen 12: short names fanned on a phone spine with no name -----------------------------------------------------

describe("a fanned spine on a phone (looker-screen 12)", () => {
  // T7 r6 (looker-screen 8): a long word now breaks at a syllable on a phone too, so "Handplant" shows as HAND-PLANT;
  // a spine too narrow even for a syllable still drops its name.
  it("keeps a short name across a spine narrower than the widest name, and drops one too long even at a syllable", () => {
    const spine = { spine: true, inSight: 90 };
    expect(nameNeeds("540")).toBeLessThan(90);
    expect(nameInSight(spine, "540")).toBe(90);
    expect(nameInSight({ spine: true, inSight: 60 }, "Handplant")).toBe(0);
    expect(nameInSight(spine)).toBe(0);
    expect(nameInSight({ spine: false, inSight: 90 }, "Boardslide")).toBe(90);
  });
});

// ---- looker-screen 13: the phone's key stood over the map's foot ---------------------------------------------------------

describe("the map's key on a phone (looker-screen 13)", () => {
  // T7 r6 (looker-screen 1): the key is one row of the kinds of stop on a phone, its kinds-of-trick row gone, so the map's
  // box keeps a tap's height more.
  it("draws each kind of stop as a glyph a tap across with its words behind it, in one row", () => {
    expect(KEY_APART_H).toBeGreaterThanOrEqual(PHONE.tap);
    expect(KEY_APART_H).toBeLessThan(2 * PHONE.tap);
    const html = pageOf(frameOf("run").save as GameState, phoneBox(750, 340));
    const stops = [...html.matchAll(/<span[^>]*data-key-stop="([^"]+)"[^>]*>([\s\S]*?)<\/span><\/span>/g)];
    expect(stops.length).toBeGreaterThan(0);
    // A glyph's own title (an svg's, for a reader) is no word drawn.
    for (const m of stops) expect(m[2]!.replace(/<title>[^<]*<\/title>/g, "").replace(/<[^>]*>/g, "").trim(), m[1]).toBe("");
    // The key is not a fixed height that its wrapped rows overflow.
    expect(tagsWith(html, "data-region").find((t) => t.includes('data-region="map-key"'))).not.toMatch(/[;"]height:/);
  });
});

// ---- looker-screen 1: the Shop's removal row cut mid-card -----------------------------------------------------------------

describe("the Shop's removal row (looker-screen 1)", () => {
  it("shows whole rows only, leaving the scroll strip's room where the deck holds more", () => {
    const step = 151 + 12;
    for (const room of [167, 200, 250, 296, 340, 500, 900]) {
      for (const n of [5, 11, 17]) {
        const h = removalRowH(room, n, (108 + 12) * 8);
        expect((h + 12) % step, `room ${room}, ${n} cards`).toBe(0);
        const rows = Math.ceil(n / 8);
        if ((h + 12) / step < rows && room >= step - 12 + 44) expect(h + 44, `room ${room}, ${n} cards`).toBeLessThanOrEqual(room);
      }
    }
  });
});

// ---- first-timer 5: a bought card stayed on the shelf ----------------------------------------------------------------------

describe("a card bought at the Shop (first-timer 5)", () => {
  it("leaves its place empty, on the desk and on a phone", () => {
    const s = structuredClone(frameOf("shop").save as GameState) as GameState & { screen: { stock?: { cards: { sold: boolean }[] } } };
    const stock = (s.screen as unknown as { stock: { cards: { sold: boolean }[] } }).stock;
    expect(stock.cards.length).toBeGreaterThan(0);
    stock.cards[0]!.sold = true;
    for (const box of [desk(), phoneBox(844, 390)]) {
      const html = pageOf(s, box);
      expect(tagsWith(html, "data-sold").length, box.form).toBe(1);
    }
  });
});

// ---- first-timer 9: Leave and Walk on on one page said nothing of each other --------------------------------------------

describe("the ways on beside the gods' offer (first-timer 9)", () => {
  it("say that the offer stays open until she moves on", () => {
    const f = scripted.find((x) => x.id === "stash")!;
    const html = pageOf(f.save as GameState, desk());
    const leave = tagsWith(html, "data-action-key").find((t) => /data-tip="Leave"/.test(t));
    expect(leave, "the stash's Leave").toBeDefined();
    expect(leave).toContain("offer stays open until you move on");
  });
});

// ---- first-timer 13: the line's number read as the hit --------------------------------------------------------------------

describe("the line's points (first-timer 13)", () => {
  it("say beside them what spin multiplies the tricks by as the bar stands", () => {
    const s = frameOf("line-bar").save as GameState;
    const v = mechOf(pageObs(storeOf(s).getSnapshot().model))!.line;
    const t = lineTimes(v);
    const html = fightOn(s, desk());
    if (t === 1) expect(html).not.toContain("data-line-times");
    else expect(html).toContain(`data-line-times="${Number(t.toFixed(2))}"`);
    expect(lineTimes({ lands: [] })).toBe(1);
  });
});

// ---- first-timer 3: the key's Fight lost its party faces partway through Act 1 ------------------------------------------

describe("the map key's Fight (first-timer 3)", () => {
  it("wears the party faces whichever kind worded Fight stands first ahead: a plain fight, the act's first or a follow-up", () => {
    const store = storeOf(frameOf("run").save as GameState);
    const m = store.getSnapshot().model;
    const map = layerOf(m).map!;
    const fightLike = Object.keys(map.kinds).filter((k) => map.kinds[k] === map.kinds["fight"]);
    expect(fightLike).toEqual(expect.arrayContaining(["first", "fight", "again"]));
    const faces = keyFaces(map, 4);
    expect(faces.length).toBeGreaterThan(0);
    for (const kind of fightLike) {
      // Every stop ahead worded Fight is of this kind, so the key names Fight by it.
      const stops = map.stops.map((x) => (map.kinds[x.kind] === map.kinds["fight"] ? { ...x, kind } : x));
      const box = desk();
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(MapKey, { map: { ...map, stops }, faces }))));
      const item = html.match(new RegExp(`data-key-stop="${kind}"[\\s\\S]*?</span></span>`))?.[0] ?? "";
      expect((item.match(/data-glyph="face-/g) ?? []).length, kind).toBe(faces.length);
    }
  });
});

// ---- first-timer 12: the Fix page drew the upgraded faces with nothing to say what changes ------------------------------

describe("a fix's words (first-timer 12)", () => {
  it("say what the upgrade changes: its cost and its words, now and before", () => {
    expect(fixWords({ name: "Long Rail", cost: 2, text: "Gain 6 Block." }, { name: "Long Rail+", cost: 1, text: "Gain 6 Block." }).line).toBe("It costs 1 energy, not 2.");
    expect(fixWords({ name: "Ollie", cost: 1, text: "4 points." }, { name: "Ollie+", cost: 1, text: "7 points." }).line).toBe("Now: 7 points. Before: 4 points.");
  });

  it("are each fix's tooltip on the Fix page", () => {
    const f = frameOf("fix");
    const html = pageOf(f.save as GameState, desk(), f.tags);
    const fixes = tagsWith(html, "data-action-key").filter((t) => /data-tip="Fix /.test(t));
    expect(fixes.length).toBeGreaterThan(0);
    for (const t of fixes) expect(t).toMatch(/data-tip-line="(It costs|Now: |It becomes)/);
  });
});

// ---- looker-screen 4, first-timer 11: the pages between fights were pale tiles on a bare page -----------------------------

describe("a page between fights (looker-screen 4, first-timer 11)", () => {
  it("stands over the act's own place, darkened, on the desk and on a phone", () => {
    for (const [id, region] of [["rest-offer", "rest"], ["shop", "fence"], ["fix", "study"]] as const) {
      const f = frameOf(id);
      for (const box of [desk(), phoneBox(844, 390)]) expect(pageOf(f.save as GameState, box, f.tags), `${id} on ${box.form}`).toContain(`data-region="${region}-picture"`);
    }
  });
});
