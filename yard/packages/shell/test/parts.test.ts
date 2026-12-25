// The table's parts the shell draws (game.ts `CardFace`, `CardSlots`, `PlateModel`, `Intent`, `StatusChip`), as the
// page contract says them (page.ts ATTR): a card says its uid and zone and draws its rarity on every face, a null cost
// draws no mark and a game's slots draw in place of the shell's; a plate says whose it is and which of the engine's
// numbers it shows, its health in the owner's ink, its statuses under it; an intent is glyph and number, or the unread
// stamp; label mode prints each glyph's name under it; a glyph the game lacks is drawn as a dashed box and counted.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace, Skin } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import { Card, OVER_FOOT } from "../src/ui/card/Card.tsx";
import { CARD_CSS } from "../src/ui/card/style.ts";
import { ThingOffer } from "../src/ui/Offer.tsx";
import { glyphGroups, textParts } from "../src/ui/card/keywords.ts";
import { Glyph, glyphErrors } from "../src/ui/Glyph.tsx";
import { IntentRow, UNREAD_GLYPH } from "../src/ui/plate/IntentChips.tsx";
import { Plate } from "../src/ui/plate/Plate.tsx";
import { Words } from "../src/ui/Words.tsx";
import { METRICS } from "../src/theme/css.ts";
import { faceOf, plates, tiny, tinySkin } from "./fixture/game.tsx";
import { newRun, observe } from "./fixture/engine.ts";
import { paged, render, tagsWith, testStore } from "./helpers.ts";

const face = (over: Partial<CardFace> = {}): CardFace => ({ ...faceOf(7, "hit"), ...over });

describe("a card", () => {
  it("says its uid, zone and rarity, draws its glyphs and marks its keywords", () => {
    const { store } = testStore();
    const m = render(store, createElement(Card, { face: face({ text: "Deal 6 {glyph:hit}. Gain 2 Block." }), w: 152, h: 212, zone: "bench:2" }));
    expect(tagsWith(m, { "data-card-uid": "7", "data-card-zone": "bench:2", "data-rarity": "starter" })).toHaveLength(1);
    expect(tagsWith(m, { "data-glyph": "hit" }).length).toBeGreaterThanOrEqual(1);
    expect(tagsWith(m, { "data-keyword": "Block" })).toHaveLength(1);
    expect(m).toContain('class="card-cost');
  });

  // Regression (ask T7-kind-tip, the third game's first-timer, T7 r1): the kind tag's tooltip said the kind and then the
  // card's name again ("SKILL / Megaphone").
  it("says what its kind means in the game's words on its kind tag, and carries no tooltip there where the game says none", () => {
    const plain = render(testStore().store, createElement(Card, { face: face({ kind: "skill", title: "Megaphone" }), w: 152, h: 212 }));
    expect(tagsWith(plain, { "data-tip": "skill" })).toHaveLength(0);
    expect(plain).not.toContain('data-tip-line="Megaphone"');
    const { store } = testStore({ game: { ...tiny, words: { ...tiny.words, kinds: { skill: "Played for what it does, then it goes to the discard." } } } });
    const said = render(store, createElement(Card, { face: face({ kind: "skill", title: "Megaphone" }), w: 152, h: 212 }));
    expect(tagsWith(said, { "data-tip": "skill", "data-tip-line": "Played for what it does, then it goes to the discard." })).toHaveLength(1);
  });

  it("draws no cost mark for a null cost, and a corner for an uncommon or a rare", () => {
    const { store } = testStore();
    const plain = render(store, createElement(Card, { face: face({ cost: null }), w: 152, h: 212 }));
    expect(plain).not.toContain("card-cost");
    expect(tagsWith(plain, { "data-rarity-mark": "uncommon" })).toHaveLength(0);
    for (const r of ["uncommon", "rare"] as const) expect(tagsWith(render(store, createElement(Card, { face: face({ rarity: r }), w: 152, h: 212 })), { "data-rarity-mark": r }), r).toHaveLength(1);
  });

  it("draws a game's own marks in the frame's slots", () => {
    const slotted: Skin = { ...tinySkin, card: { cost: (f) => createElement("b", { "data-own-cost": String(f.cost) }), rarity: () => createElement("i", { "data-own-rarity": "yes" }), band: () => createElement("u", { "data-own-band": "yes" }) } };
    const { store } = testStore({ game: { ...tiny, skin: { skins: [slotted], pick: () => slotted } } });
    const m = render(store, createElement(Card, { face: face({ rarity: "rare" }), w: 152, h: 212 }));
    expect(tagsWith(m, { "data-own-cost": "1" })).toHaveLength(1);
    expect(tagsWith(m, { "data-own-rarity": "yes" })).toHaveLength(1);
    expect(tagsWith(m, { "data-own-band": "yes" })).toHaveLength(1);
    expect(m).not.toContain("card-cost");
    expect(m).not.toContain("data-rarity-mark");
  });

  // Regression (a game's players, 2026-12-23): in a hand of ten the dotted line under a last keyword stood on the foot. A
  // box made shorter for it would have drawn 126 of that game's 420 faces with smaller words or a lower picture.
  it("keeps the words 3 px clear of a foot its game draws, and their box as tall as before", () => {
    const footed: Skin = { ...tinySkin, card: { band: () => "2/3" } };
    const { store } = testStore({ game: { ...tiny, skin: { skins: [footed], pick: () => footed } } });
    const stands = Number(/\.card-band \{[^}]*bottom: (\d+)px/.exec(CARD_CSS)![1]);
    for (const w of [120, 152]) {
      const html = render(store, createElement(Card, { face: face({}), w, h: 212 }));
      const words = Number(/bottom:(\d+)px;display:flex;flex-direction:column/.exec(html)![1]);
      const foot = stands + Number(/class="card-band" style="height:(\d+)px/.exec(html)![1]);
      expect(words - foot, `${w} wide`).toBeGreaterThanOrEqual(3);
      expect(html, `${w} wide`).toMatch(new RegExp(`class="card-text"[^>]*margin-top:-${OVER_FOOT}px`));
      expect(render(testStore().store, createElement(Card, { face: face({}), w, h: 212 }))).not.toMatch(/class="card-text"[^>]*margin-top/);
    }
  });

  it("draws no foot on a card its game has nothing to stand there for, whose words have its height", () => {
    const some: Skin = { ...tinySkin, card: { band: (f) => (f.kind === "skill" ? null : "2/3") } };
    const { store } = testStore({ game: { ...tiny, skin: { skins: [some], pick: () => some } } });
    const at = (kind: string) => render(store, createElement(Card, { face: face({ kind }), w: 152, h: 212 }));
    expect(at("attack")).toContain('class="card-band"');
    expect(at("skill")).toBe(render(testStore().store, createElement(Card, { face: face({ kind: "skill" }), w: 152, h: 212 })));
  });

  // Regression (ask delve T7-card-metal, 2026-12-11): an uncommon or rare face was stroked in its rarity's ink over the
  // game's frame, so a game whose frame is its card's metal could not draw it.
  it("strokes the frame in the game's ink where its skin keeps the frame, and marks the rarity by the corner alone", () => {
    const own: Skin = { ...tinySkin, card: { frame: "game" } };
    const { store } = testStore({ game: { ...tiny, skin: { skins: [own], pick: () => own } } });
    const frameInk = (html: string): string | undefined => /style="fill:var\(--card\);stroke:([^;"]+)/.exec(html)?.[1];
    const kept = render(store, createElement(Card, { face: face({ rarity: "rare" }), w: 152, h: 212 }));
    expect(frameInk(kept)).toBe("var(--card-frame)");
    expect(tagsWith(kept, { "data-rarity-mark": "rare" })).toHaveLength(1);
    expect(frameInk(render(testStore().store, createElement(Card, { face: face({ rarity: "rare" }), w: 152, h: 212 })))).toBe("var(--rarity-rare)");
  });

  // Regression (ask beast T7-trophy-keywords, 2026-12-11): a trophy's text printed plain where a card's marks the game's
  // keywords, so its terms had no meaning a hover away.
  it("marks the game's keywords in a thing offered, as on a card", () => {
    const { store } = testStore();
    const m = render(store, createElement(ThingOffer, { thing: { picture: "relic/x", name: "A Tin", text: "Gain 2 Block each fight." }, actionKey: null, width: 300, take: { title: "Take it", line: "" } }));
    expect(tagsWith(m, { "data-keyword": "Block" })).toHaveLength(1);
  });

  // Regression (ask T7-offer-words, the third game's cold read): the offer's words ran together, "Crowd PleaserAt the start
  // of your turn ...", as its name and its rules were read in one run.
  it("reads a thing offered as its name, then what it does, as two sentences", () => {
    const m = render(testStore().store, createElement(ThingOffer, { thing: { picture: "relic/x", name: "A Tin", text: "Gain 2 Block each fight." }, actionKey: null, width: 300, take: { title: "Take it", line: "" } }));
    expect(m.replace(/<[^>]*>/g, "").replace(/\s+/g, " ")).toContain("A Tin: Gain 2 Block each fight.");
  });

  // Asked by a game whose keepsakes name cards (2026-12-22): its own words, with the card under the hand, in the offer.
  it("draws a thing offered with the game's own words where it gives them, in the same letters, on a desk and on a phone", () => {
    const words = createElement("b", { "data-own": "1" }, "Start each fight with a Lamp.");
    const offer = (form: "desk" | "phone", own: boolean): string => {
      const r = boxOf(form === "phone" ? { w: 844, h: 390 } : { w: 1440, h: 900 }, ["desk", "phone"]);
      if (!r.ok) throw new Error("no box");
      const thing = createElement(ThingOffer, { thing: { picture: "relic/x", name: "A Tin", text: "Gain 2 Block each fight." }, actionKey: null, width: 300, take: { title: "Take it", line: "" }, ...(own ? { words } : {}) });
      return render(testStore().store, createElement(BoxContext.Provider, { value: r.box }, thing));
    };
    for (const form of ["desk", "phone"] as const) {
      const [own, plain] = [offer(form, true), offer(form, false)];
      const read = (m: string): string => m.replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
      expect(read(own), form).toBe("A Tin: Start each fight with a Lamp.");
      expect(tagsWith(own, { "data-own": "1" }), form).toHaveLength(1);
      expect(read(plain), form).toBe("A Tin: Gain 2 Block each fight.");
      expect(tagsWith(own, { "data-words": "rules" }), form).toEqual(tagsWith(plain, { "data-words": "rules" }));
    }
  });

  // Ask T7-keyword-break: the third game's reward card read "LOUD / 2." and "Gain 4 / BLOCK.".
  it("joins a keyword to the number it takes, before it or after it, with a space a line never breaks at", () => {
    const kw = { Loud: "Heard by every foe.", Block: "Off a hit." };
    expect(textParts("Gain 4 Block.", kw).map((p) => (p.t === "glyph" ? p.name : p.text))).toEqual(["Gain 4\u00a0", "Block", "."]);
    expect(textParts("Loud 2. Then gain Block.", kw).map((p) => (p.t === "glyph" ? p.name : p.text))).toEqual(["Loud", "\u00a02. Then gain ", "Block", "."]);
  });

  // Seen on the shop's page, 2026-12-24: "Give a thing 4 Chills. Frighten it" and under it, alone, "2.".
  it("joins a number a sentence stops on to the word before it, plain or marked as new", () => {
    const text = (t: string) => textParts(t, { Chill: "Cold." }).map((p) => (p.t === "glyph" ? p.name : p.text)).join("").replaceAll("\u00a0", "_");
    expect(text("Give a thing 4 Chills. Frighten it 2.")).toBe("Give a thing 4_Chills. Frighten it_2.");
    expect(text("Hit it 3, +2 for each. Draw 2 cards.")).toBe("Hit it_3, +2 for each. Draw 2 cards.");
    const m = render(testStore().store, createElement(Card, { face: face({ text: "Hit a thing 8.", was: { text: "Hit a thing 5.", cost: null } }), w: 152, h: 212 }));
    expect(m).toContain('thing\u00a0<span style="white-space:nowrap"><mark class="card-new">8</mark>.</span>');
  });

  // Seen on a hand card, 2026-12-24: "for each turn (?" and under it "now)".
  it("joins what something counts to now into one word, on a card and in a sentence", () => {
    const text = (t: string) => textParts(t, { Chill: "Cold." }).map((p) => (p.t === "glyph" ? p.name : p.text)).join("").replaceAll("\u00a0", "_");
    expect(text("Hit 3 for each turn (? now). Now draw 2 cards.")).toBe("Hit 3 for each turn (?_now). Now draw 2 cards.");
    expect(text("Hit 3 for each turn (4 now).")).toBe("Hit 3 for each turn (4_now).");
    const said = render(testStore().store, createElement(Words, { text: "3 for each turn (4 now), and what is there now." }));
    expect(said).toBe("3 for each turn (4\u00a0now), and what is there now.");
  });

  it("splits rules text into words, keywords (any case, plural) and glyphs", () => {
    expect(textParts("Gain {glyph:guard} and blocks. block", { Block: "Off a hit." })).toEqual([
      { t: "text", text: "Gain " },
      { t: "glyph", name: "guard" },
      { t: "text", text: " and " },
      { t: "keyword", text: "blocks", keyword: { name: "Block", meaning: "Off a hit." } },
      { t: "text", text: ". " },
      { t: "keyword", text: "block", keyword: { name: "Block", meaning: "Off a hit." } },
    ]);
  });

  // Ask T7-glyph-break (the second game's slice, 2026-12-09): on a 96 px card a dig glyph ended one line and its "4"
  // began the next. A glyph and the text touching it with no breaking space (a no-break space does not break) are one
  // run; a line breaks only at a space.
  it("gathers a glyph and the text touching it into one run a line does not break inside", () => {
    const g = (text: string) => glyphGroups(textParts(text, { Rise: "More." }));
    expect(g("Dig {glyph:dig}4, then {glyph:hit}\u00a05 and +1{glyph:tier}. Rise")).toEqual([
      { t: "text", text: "Dig " },
      { t: "group", parts: [{ t: "glyph", name: "dig" }, { t: "text", text: "4," }] },
      { t: "text", text: " then " },
      { t: "group", parts: [{ t: "glyph", name: "hit" }, { t: "text", text: "\u00a05" }] },
      { t: "text", text: " and " },
      { t: "group", parts: [{ t: "text", text: "+1" }, { t: "glyph", name: "tier" }, { t: "text", text: "." }] },
      { t: "text", text: " " },
      { t: "keyword", text: "Rise", keyword: { name: "Rise", meaning: "More." } },
    ]);
    const m = render(testStore().store, createElement(Card, { face: face({ text: "Dig {glyph:hit}4 twice." }), w: 96, h: 140 }));
    expect(m).toMatch(/<span data-glyph-group="" style="white-space:nowrap">.*?<svg[^]*?<\/svg>4<\/span>/);
  });
});

describe("a plate", () => {
  const o = observe({ ...newRun({ seed: 1, difficulty: "regular", variant: null }), block: 4 });
  it("says whose it is and the engine's fields its numbers show, its health in the owner's ink, statuses under it", () => {
    const { store } = testStore();
    const m = render(store, createElement(Plate, { plate: plates(o).hero, name: "You" }));
    expect(tagsWith(m, { "data-plate-of": "hero" })).toHaveLength(1);
    expect(tagsWith(m, { "data-value-of": "hero.hp" })).toHaveLength(1);
    expect(tagsWith(m, { "data-value-of": "hero.block" })).toHaveLength(1);
    expect(tagsWith(m, { "data-hp-bar": "hero" })).toHaveLength(1);
    expect(m).toContain("var(--hp-hero)");
    expect(tagsWith(m, { "data-status-of": "hero", "data-status": "guard" })).toHaveLength(1);
    expect(store.game.facts.truth(o)).toMatchObject({ "hero.hp": o.hp, "hero.block": 4 });
  });

  // HG (ask T7-plate-guard): the shield's words were the shell's fixed "Block", so a game with its own word drew its own
  // shield beside the plate's; and its label said the number twice ("Block 4 4").
  it("words its shield by the game's word for Block, and Block where the game gives none", () => {
    const plain = render(testStore().store, createElement(Plate, { plate: plates(o).hero, name: "You" }));
    expect(tagsWith(plain, { "data-tip": "Block 4", "aria-label": "Block 4" })).toHaveLength(1);
    const { store } = testStore({ game: { ...tiny, words: { ...tiny.words, block: { word: "Guard", line: "Taken off a hit before your walls and health." } } } });
    const m = render(store, createElement(Plate, { plate: plates(o).hero, name: "You" }));
    expect(tagsWith(m, { "data-tip": "Guard 4", "aria-label": "Guard 4" })).toHaveLength(1);
    // The shield says Guard; a status chip says its own glyph's title, which this fixture's table calls Block.
    expect(tagsWith(m, { "data-tip": "Block 4" })).toHaveLength(0);
  });

  // Regression (ask T7-plate-tip, the second game's slice, 2026-12-11): the plate's tooltip was fixed at "Health N of M.",
  // so a foe's plate could not list its moves in order as its figure's hover did.
  it("says the game's line for the figure when pointed at, and its health where the game gives none", () => {
    const tipped = render(testStore().store, createElement(Plate, { plate: { ...plates(o).hero, tip: "Bites, then rests, then bites twice." }, name: "Rat" }));
    expect(tagsWith(tipped, { "data-tip": "Rat", "data-tip-line": "Bites, then rests, then bites twice." })).toHaveLength(1);
    const plain = render(testStore().store, createElement(Plate, { plate: plates(o).hero, name: "You" }));
    expect(tagsWith(plain, { "data-tip": "You", "data-tip-line": `Health ${o.hp} of ${o.maxHp}.` })).toHaveLength(1);
  });

  // The HG cold read on the stub, 2026-12-09: a status chip's words named its id, "2 grit. Adds to each hit it makes.".
  it("words a status chip by its glyph's title, not its id", () => {
    const m = render(testStore().store, createElement(Plate, { plate: plates(o).hero, name: "You" }));
    expect(tagsWith(m, { "data-status": "guard", "aria-label": "Block 4. Block until your next turn." })).toHaveLength(1);
  });

  // Regression (ask T7-shield-digits, the second game's slice, 2026-12-09): the shield's number was 19 whatever its
  // digits, so a Guard of 10 stood past the shield's edges in the second game's face, and one of 100 in any (measured in
  // Chromium on the stub: "100" 27.7 px wide in the shield's 23.3 px body, 2.2 px out each side).
  it("keeps its shield's number to be read, and a digit 0.62 of its size wide stands inside the shield whatever it says", () => {
    const shieldOf = (n: number) => {
      const m = render(testStore().store, createElement(Plate, { plate: { ...plates(o).hero, block: n }, name: "You" }));
      const size = Number(/font-size:([\d.]+)px/.exec(tagsWith(m, { "data-value-of": "hero.block" })[0]!)![1]);
      return { size, wide: Number(/[;"]width:([\d.]+)px/.exec(tagsWith(m, { role: "img", "aria-label": `Block ${n}` })[0]!)![1]) };
    };
    expect(shieldOf(7)).toEqual({ size: 19, wide: 28 });
    // Of the shield's width its body is 20 in 24; the digits' run is held to 18 in 28, and a number kept larger than that widens it.
    for (const n of [7, 42, 100, 999]) {
      const { size, wide } = shieldOf(n);
      expect((String(n).length * 0.62 * size) / wide, `Block ${n}`).toBeLessThanOrEqual(18 / 28 + 0.001);
      expect(size, `Block ${n}`).toBeGreaterThanOrEqual(METRICS.deskSize.xs);
    }
  });

  it("is a button carrying the key when it takes an action", () => {
    const { store } = testStore();
    store.loadFixture(newRun({ seed: 1, difficulty: "regular", variant: null }));
    const m = render(store, createElement(Plate, { plate: plates(o).foe!, name: "The foe", actionKey: "end" }));
    expect(tagsWith(m, { "data-action-key": "end" })).toHaveLength(1);
  });
});

describe("an intent", () => {
  // The HG cold read on the stub, 2026-12-09: "Hit 6. Swing: 6 damage." said the number twice.
  it("says a chip's number once: a tip that holds it is the chip's whole label", () => {
    const { store } = testStore();
    const m = render(store, createElement(IntentRow, { figure: "foe", intent: { chips: [{ glyph: "hit", n: 6, times: 1, tip: "Swing: 6 damage." }, { glyph: "hit", n: 4, times: 2, tip: "It hits you." }], unread: false }, u: 1 }));
    expect(tagsWith(m, { "data-chip-n": "6", "aria-label": "Swing: 6 damage." })).toHaveLength(1);
    expect(tagsWith(m, { "data-chip-n": "4" })[0]).toMatch(/aria-label="[^"]* 2 times 4\. It hits you\."/);
  });

  it("is glyph and number, times shown before it", () => {
    const { store } = testStore();
    const m = render(store, createElement(IntentRow, { figure: "foe", intent: { chips: [{ glyph: "hit", n: 4, times: 2, tip: "It hits you." }], unread: false }, u: 1 }));
    expect(tagsWith(m, { "data-intent-of": "foe" })).toHaveLength(1);
    expect(tagsWith(m, { "data-chip-glyph": "hit", "data-chip-n": "4", "data-chip-times": "2" })).toHaveLength(1);
    expect(m).toContain("2×");
  });

  // HG (ask T7-unread-chip): the stamp carried no chip glyph, so the facts read a hidden intent as an intent with no chip
  // and screen.glyphs failed every page with one; a game drew its own chip to pass.
  it("is one dashed stamp when it cannot be read, a chip with the unread glyph and no number, and nothing with no intent", () => {
    const { store } = testStore();
    const m = render(store, createElement(IntentRow, { figure: "foe", intent: { chips: [], unread: true }, u: 1 }));
    expect(tagsWith(m, { "data-intent-unread": "true", "data-chip-glyph": UNREAD_GLYPH })).toHaveLength(1);
    expect(m).not.toContain("data-chip-n");
    expect(m).toContain(">?<");
    expect(render(store, createElement(IntentRow, { figure: "foe", intent: null, u: 1 }))).toBe("");
  });

  it("draws the game's own unread glyph in the stamp where its glyph set has one", () => {
    const own = { svg: '<circle cx="12" cy="12" r="5" data-own-unread="1"/>', title: "Unread" };
    const { store } = testStore({ game: { ...tiny, glyphs: { ...tiny.glyphs, [UNREAD_GLYPH]: own } } });
    const m = render(store, createElement(IntentRow, { figure: "foe", intent: { chips: [], unread: true }, u: 1 }));
    expect(m).toContain("data-own-unread");
    expect(m).not.toContain(">?<");
  });

  it("prints each glyph's name under it in label mode", () => {
    const { store } = testStore();
    const row = createElement(IntentRow, { figure: "foe", intent: { chips: [{ glyph: "hit", n: 4, times: 1, tip: "It hits you." }], unread: false }, u: 1 });
    expect(tagsWith(render(store, row), { "data-label-of": "hit" })).toHaveLength(0);
    store.send({ kind: "settings", patch: { labels: true } });
    expect(tagsWith(render(store, row), { "data-label-of": "hit" })).toHaveLength(1);
  });
});

describe("a glyph", () => {
  it("the game lacks is drawn as a dashed box and counted", () => {
    const { store } = testStore();
    const m = render(store, createElement(Glyph, { name: "nonesuch" }));
    expect(m).toContain("stroke-dasharray");
    expect(glyphErrors).toContain('no glyph "nonesuch"');
  });
});

describe("the shell's own pages", () => {
  it("draw the title with the ways to begin and SETTINGS, Continue only with a save to load", () => {
    const { store } = testStore();
    const m = render(store);
    expect(m).toContain(tiny.words.title);
    for (const way of ["new-regular", "new-hard"]) expect(tagsWith(m, { "data-control": way }), way).toHaveLength(1);
    expect(tagsWith(m, { "data-control": "settings" })).toHaveLength(1);
    expect(tagsWith(m, { "data-control": "continue" })).toHaveLength(0);
  });

  // One tuning on screen (the maintainer's ruling, 2026-12-08): Regular and Hard are the only choice, unless the game is
  // still in tuning.
  it("draw the new-run page with Regular or Hard alone, and the game's tunings only while it is in tuning", () => {
    const one = testStore({ game: paged() }).store;
    one.send({ kind: "newRunPage" });
    const m = render(one);
    for (const s of ["difficulty-regular", "difficulty-hard"]) expect(tagsWith(m, { "data-setting": s }), s).toHaveLength(1);
    for (const s of ["variant-base", "variant-sharp"]) expect(tagsWith(m, { "data-setting": s }), s).toHaveLength(0);
    expect(tagsWith(m, { "data-control": "start" })).toHaveLength(1);
    const tuning = testStore({ inTuning: true, game: paged() }).store;
    tuning.send({ kind: "newRunPage" });
    const t = render(tuning);
    for (const s of ["difficulty-regular", "difficulty-hard", "variant-base", "variant-sharp"]) expect(tagsWith(t, { "data-setting": s }), s).toHaveLength(1);
  });
});

// Regression (ask T7-name-break, the third game's slice, 2026-12-11): the title's last step broke a word anywhere,
// "EVERYB / ODY / BACK IN" on a 72 px face; its last steps now keep each word whole and break one wider than the line
// only at a syllable, with a hyphen.
describe("a card title's last steps", () => {
  it("never break a word anywhere, and mark a long word's syllables with soft hyphens", async () => {
    const { nameBox, nameSteps, syllables, SOFT_HYPHEN } = await import("../src/ui/card/name.ts");
    for (const narrow of [true, false]) for (const step of nameSteps(narrow, true)) expect(nameBox(step).overflowWrap, `${step.px}`).toBe("normal");
    // A word stands whole a size under the one it would first be broken at.
    for (const narrow of [true, false])
      for (const words of [true, false]) {
        const steps = nameSteps(narrow, words);
        const breaks = steps.findIndex((s) => s.syllables === true);
        expect(steps[breaks - 1]!.px, `${narrow} ${words}`).toBeLessThan(steps[breaks]!.px);
        expect(steps.at(-1)).toMatchObject({ px: 9, syllables: true });
      }
    expect(syllables("EVERYBODY").split(SOFT_HYPHEN)).toEqual(["EVE", "RY", "BODY"]);
    expect(syllables("BARRIER").split(SOFT_HYPHEN)).toEqual(["BAR", "RIER"]);
    expect(syllables("EVERYBODY!").split(SOFT_HYPHEN)).toEqual(["EVE", "RY", "BODY!"]);
    expect(syllables("STRIKE")).toBe("STRIKE");
    for (const said of ["GROUND-SWELL", "DRIFT-WOOD", "LIGHT-KEE-PER", "MOON-STONE", "SEARCH-LIGHT", "BLACK-SMITH"]) expect(syllables(said.replaceAll("-", "")).split(SOFT_HYPHEN).join("-")).toBe(said);
  });
});
