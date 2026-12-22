// T7 r6 p0 fixer (2026-12-21): what this round's three lookers found by playing the slice, each held here so it fails
// without its fix. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/fixer-r6.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, legalActions } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, FrameRecord, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CAPTION_WORDS } from "../../../../packages/shell/src/page.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { edit, fightOf, inHand, play } from "../../test/helpers/fight.ts";
import { terms } from "../../wiki/terms.ts";
import { spokenLines } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { bossName, stopWords } from "../grid.tsx";
import client from "../index.tsx";
import { LINE_LOOK, afterLine, closingWords, tookWords } from "../line.tsx";
import { vigil } from "../skin.tsx";
import type { Shape } from "../shape.tsx";
import { mechOf, pageObs } from "../shape.tsx";
import { bibleScene, toldOf, wonOf } from "../slice.tsx";
import { heroPlate, nameInSight, phoneLineChips } from "../table.tsx";
import { lossWhere } from "../views.tsx";
import { plantHand } from "./pack.tsx";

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
const drawn = (store: Store<Shape>, box: DesignBox): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
const pageOf = (id: string, box: DesignBox): string => {
  const f = frameOf(id);
  return drawn(storeOf(f.save as GameState, f.tags), box);
};
const tagsWith = (markup: string, attr: string): string[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="[^"]*"[^>]*>`, "g"))].map((m) => m[0]);
/** The markup from an element's opening tag to the end of the page (what stands inside it and after). */
const from = (markup: string, attr: string): string => markup.slice(Math.max(0, markup.indexOf(attr)));

// ---- looker-rules 2: the secret ending drew one picture under all its lines ------------------------------------------------

describe("the secret ending's pictures (looker-rules 2)", () => {
  it("draws each of the bible's five pictures by its own key, the kiss and the ship's landing with no words", () => {
    const pages = bibleScene("a4-free");
    const keys = [...new Set(pages.map((p) => p.picture))];
    expect(keys).toEqual(["scene/a4-free", "scene/a4-free-2", "scene/a4-free-3", "scene/a4-free-4", "scene/a4-free-5"]);
    expect(pages.filter((p) => p.picture === "scene/a4-free-3").every((p) => p.lines.length === 0)).toBe(true);
    const ship = pages.filter((p) => p.picture === "scene/a4-free-4").flatMap((p) => p.lines.map((l) => l.text));
    expect(ship).toEqual(["Hold on to something, lads. I don't do landings."]);
  });

  it("keeps a scene of one picture as it was: its key alone, its lines two at a time", () => {
    const home = bibleScene("a1-home");
    expect(new Set(home.map((p) => p.picture))).toEqual(new Set(["scene/a1-home"]));
    expect(home.every((p) => p.lines.length > 0 && p.lines.length <= 2)).toBe(true);
  });
});

// ---- looker-rules 3: the Wrights' mend undid a landing the page said would stand ------------------------------------------

describe("a mend on their turn (looker-rules 3)", () => {
  it("is said apart from the hit, and a foe mended whole is said too", () => {
    const name = () => "Wright 1";
    expect(tookWords([{ uid: 1, hp: 0, falls: false, healed: 6 }], name)).toBe("their turn heals Wright 1 back up by 6");
    expect(tookWords([{ uid: 1, hp: 2, falls: false, healed: 4 }], name)).toBe("Wright 1 takes 6, and their turn heals 4 of it");
    expect(tookWords([{ uid: 1, hp: 6, falls: false }], name)).toBe("Wright 1 takes 6");
  });
});

// ---- looker-rules 4: Wheels and Velvet at the stash opened no words ------------------------------------------------------

describe("the stash's people (looker-rules 4)", () => {
  it("are not covered by the reward's body: it lets a pointer through, and its controls take theirs", () => {
    const html = pageOf("stash", desk(1440, 900));
    expect(tagsWith(html, "data-person").length).toBe(2);
    const body = tagsWith(html, "data-region").find((t) => t.includes('data-region="reward"'))!;
    expect(body).toMatch(/pointer-events:none/);
    expect(html).toMatch(/display:contents;pointer-events:auto/);
  });
});

// ---- looker-rules 7: the key's party faces and the Shop's prices opened nothing ---------------------------------------------

describe("things with a meaning on the run pages (looker-rules 7)", () => {
  it("gives the Shop's prices their words and the coin's page", () => {
    const html = pageOf("shop", desk(1440, 900));
    const prices = tagsWith(html, "data-tip").filter((t) => /aria-label="[0-9]+ coin"/.test(t));
    expect(prices.length).toBeGreaterThan(0);
    for (const p of prices) expect(p).toContain('data-thing="t:coin"');
  });
});

// ---- looker-screen 1: on a phone the run map hid the ways open now --------------------------------------------------------

describe("the run map on a phone (looker-screen 1)", () => {
  it("keeps the key to the kinds of stop, so the map's box keeps its room", () => {
    const html = pageOf("run", phoneBox(750, 340));
    expect(html).toContain('data-region="map-key"');
    expect(html).not.toContain('data-region="map-key-kinds"');
  });
});

// ---- looker-screen 2: on a phone the line's row wrapped over Scuff -----------------------------------------------------------

describe("the line on a phone (looker-screen 2)", () => {
  it("stays one row: what hangs over her stands on her plate, not as another cell of the row", () => {
    for (const id of ["line-held", "sand"]) {
      const html = pageOf(id, phoneBox(750, 340));
      const row = tagsWith(html, "data-zone").find((t) => t.includes('data-zone="line"'))!;
      expect(row, id).toContain("flex-wrap:nowrap");
      expect(html, id).not.toMatch(/data-value-of="(held|sand)"/);
    }
    const s = frameOf("line-held").save as GameState;
    const o = pageObs(storeOf(s).getSnapshot().model)!;
    const mech = mechOf(o);
    expect(mech!.line.held).toBeGreaterThan(0);
    expect(phoneLineChips(mech).map((c) => c.glyph)).toContain("held");
    const enc = o.screen.view === "encounter" ? o.screen : null;
    expect(heroPlate(o, enc!, null, mech, o.gods, true).statuses.map((c) => c.glyph)).toContain("held");
    expect(heroPlate(o, enc!, null, mech, o.gods).statuses.map((c) => c.glyph)).not.toContain("held");
  });
});

// ---- looker-screen 3: on a phone Walk on stood below the fold ---------------------------------------------------------------

describe("Walk on on a phone (looker-screen 3)", () => {
  it("stands at the gods' column's foot, outside the list that scrolls", () => {
    for (const id of ["stash", "run-offer", "rest-offer"]) {
      const html = pageOf(id, phoneBox(750, 340));
      const column = html.slice(html.indexOf('data-region="offer-column"'), html.indexOf('data-region="walk-on"'));
      expect(html.indexOf('data-region="walk-on"'), id).toBeGreaterThan(0);
      expect(column, id).not.toContain('data-control="walk-on"');
      expect(from(html, 'data-region="walk-on"'), id).toContain('data-control="walk-on"');
    }
  });
});

// ---- looker-screen 5, first-timer 5: the pages around the fights kept the pale paper ----------------------------------------

describe("the pages around the fights (looker-screen 5)", () => {
  it("draw the line, the map's stops and key, and a Rest's choices in dark iron and slate, never the bone paper", () => {
    expect(LINE_LOOK.background).toBe("var(--game-iron)");
    const fight = pageOf("fight", desk(1440, 900));
    expect(tagsWith(fight, "data-control").find((t) => t.includes('data-control="line"'))).not.toContain("background:var(--paper)");
    const run = pageOf("run", desk(1440, 900));
    for (const t of tagsWith(run, "data-stop")) expect(t).not.toContain("background:var(--paper)");
    expect(tagsWith(run, "data-region").find((t) => t.includes('data-region="map-key"'))).not.toContain("background:var(--paper)");
    const choices = ["rest", "rest-offer"].flatMap((id) => tagsWith(pageOf(id, desk(1440, 900)), "data-control").filter((t) => t.includes('data-control="rest-')));
    expect(choices.length).toBeGreaterThan(0);
    for (const c of choices) expect(c).not.toContain("background:var(--paper)");
  });
});

// ---- looker-screen 6: a Stash after a fight was headed "Fight won" --------------------------------------------------------

describe("the fight's coin on the pages after it (looker-screen 6)", () => {
  const run = { gold: 99, maxHp: 70 };
  it("goes from a fight's cards to its hard fight's part, and never onto a Stash or the run's first pick", () => {
    const won = { won: 15, cut: null };
    const card = { view: "reward", choice: { choice: "card" } };
    expect(wonOf({ before: { screen: { view: "reward", choice: { choice: "eliteRelic" } }, run }, after: { screen: card, run } }, won)).toEqual(won);
    expect(wonOf({ before: { screen: card, run }, after: { screen: { view: "reward", choice: { choice: "prizeRelic" } }, run } }, won)).toEqual({ won: null, cut: null });
    expect(wonOf({ before: { screen: card, run }, after: { screen: { view: "reward", opening: true, choice: { choice: "prizeRelic" } }, run } }, won)).toEqual({ won: null, cut: null });
  });
});

// ---- looker-screen 7, first-timer 6: a run lost in Act 1 ended on "You lost" alone ---------------------------------------

describe("a lost run's page (looker-screen 7)", () => {
  it("draws the act's place as a picture and says where she fell", () => {
    const html = pageOf("ending-lost", desk(1440, 900));
    expect(html).toContain('data-region="loss-picture"');
    expect(html).toMatch(/data-loss-where[^>]*>Act [0-9]/);
    const s = frameOf("ending-lost").save as GameState;
    const o = pageObs(storeOf(s).getSnapshot().model);
    expect(lossWhere(o)).toMatch(/^Act [0-9], /);
  });
});

// ---- looker-screen 8: a fanned phone hand showed Boneless with no name ---------------------------------------------------

describe("a fanned spine's name on a phone (looker-screen 8)", () => {
  it("breaks a long name at a syllable where Ollie's fits whole, so no card of the fan goes nameless beside it", () => {
    const ollie = { spine: true, inSight: 76 };
    expect(nameInSight(ollie, "Ollie", "phone")).toBe(76);
    expect(nameInSight(ollie, "Boneless", "phone")).toBe(76);
  });
});

// ---- looker-screen 10: Skate with her stood on the stage ------------------------------------------------------------------

describe("Skate with her (looker-screen 10)", () => {
  it("stands in the band beside END TURN on the desk, not over a foe", () => {
    const html = pageOf("last-skate", desk(1024, 768));
    const band = from(html, 'data-region="band"');
    expect(band).toContain('data-control="skate"');
    const skate = tagsWith(html, "data-control").find((t) => t.includes('data-control="skate"'))!;
    expect(skate).toContain("position:relative");
  });
});

// ---- first-timer 2: every fight's spoken line sat in the screen reader's region alone ------------------------------------

describe("a fight's own line (first-timer 2)", () => {
  it("is said over the stage until her first action, each caption with its speaker within the dress check's words", () => {
    const opening = Object.values(game.content.cases).flatMap((c) => (c.opening === null || c.opening === undefined ? [] : [c.opening.says]));
    expect(opening.length).toBeGreaterThan(10);
    const tokens = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    for (const says of opening)
      for (const name of ["Trooper", "Sister of the Stair"])
        for (const c of spokenLines({ name, says })) expect(tokens(`${c.by ?? ""} ${c.text}`), says).toBeLessThanOrEqual(CAPTION_WORDS);
    const s = frameOf("fight").save as GameState;
    const o = pageObs(storeOf(s).getSnapshot().model)!;
    const line = o.screen.view === "encounter" ? o.screen.stage.line : null;
    if (line !== null) expect(pageOf("fight", desk(1440, 900))).toContain("data-spoken");
  });

  it("says her closing line on the fight's reward pages, as its coin is", () => {
    const shown = [{ e: "told", case: "a1_rite", says: "Get your own!" }] as never;
    const told = toldOf({ before: { screen: { view: "encounter" } }, after: { screen: { view: "reward", choice: { choice: "card" } } }, shown }, { told: null });
    expect(told).toBe("Get your own!");
    expect(toldOf({ before: { screen: { view: "reward", choice: { choice: "card" } } }, after: { screen: { view: "reward", choice: { choice: "prizeRelic" } } }, shown: [] }, { told })).toBeNull();
  });
});

// ---- first-timer 8, 10, 11, 12, 14: words and marks a first-timer read wrong ---------------------------------------------

describe("what a first-timer read wrong (first-timer 8, 10, 11, 12, 14)", () => {
  it("draws the Pay Wagon's call as health paid, never as a heal", () => {
    expect(glyphs["wages"]!.title).toBe("Pays its own health");
    expect(glyphs["wages"]!.svg).toContain("M1.5 12h5");
  });

  it("says Closing in comes with every turn ended without landing, not only a ride", () => {
    expect(closingWords(4)).toMatch(/^Every turn you end without landing/);
  });

  it("names who the boss is on its stop", () => {
    expect(bossName(1)).toBe("The Pay Wagon");
    const boss = { id: "boss", kind: LAST_STOP, row: 9, col: 0, says: "95 to 105 coin, a part and a card" } as never;
    expect(stopWords(boss, "Boss", 1).line).toContain("The Pay Wagon");
  });

  it("draws an uncommon card's rarity in an ink that is not the hover's", () => {
    expect(vigil.tokens.card.rarity.uncommon).not.toBe(vigil.tokens.focus);
    expect(vigil.tokens.card.rarity.uncommon).not.toBe(vigil.tokens.hot.fill);
  });

  it("says a Grip a hit takes as lost, and the Rest's offer where it comes", () => {
    expect(afterLine({ after: { takes: 4, coin: 0, grip: 1, wipeOut: false, held: 0 } } as never)).toContain("lose a Grip");
    expect(terms.terms.find((t) => t.id === "rest")!.short).not.toContain("where the run starts");
    expect(story.scenes.length).toBeGreaterThan(0);
  });
});

// ---- a boss won like any trooper, and the part it gave went into the bar unsaid (2026-12-22) --------------------------------

describe("a boss beaten", () => {
  it("is named on the pages the win pays, with the part it gave unasked, its name and what it does", () => {
    const boss = plantHand(fightOf(game, fight("a1-boss"), STARTER, { act: 1 }), ["ollie", "ollie", "ollie"]);
    const s = edit(game, boss, (es) => {
      for (const e of es.enc.enemies) e.hp = 1;
    });
    const lined = play(game, s, inHand(game, s, "ollie")[0]!).state;
    const store = storeOf(lined);
    store.send({ kind: "act", key: legalActions(game, lined).find((l) => (l.key as string).startsWith("endTurn:land"))!.key as never });
    store.settleNow();
    const had = new Set(lined.run.relics as readonly unknown[]);
    const got = store.getSnapshot().model.obs!.run.relics.filter((r) => !had.has(r.relic));
    expect(got.length).toBeGreaterThan(0);
    for (const box of [desk(1440, 900), phoneBox(844, 390)]) {
      const html = drawn(store, box);
      expect(html, box.form).toContain("The Pay Wagon is down");
      expect(html, box.form).not.toContain("Fight won");
      for (const r of got) expect(html, `${r.name} ${box.form}`).toContain(`data-gave="${r.relic}"`);
    }
  });
});
