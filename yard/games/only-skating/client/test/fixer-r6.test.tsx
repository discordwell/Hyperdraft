// T7 r6 p0 fixer (2026-12-21): what this round's three lookers found by playing the slice, each held here so it fails
// without its fix. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/fixer-r6.test.tsx

import type { ReactNode } from "react";
import { Fragment, createElement } from "react";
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
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { game } from "../../content/index.ts";
import { BOSSES, STARTER, fight } from "../../content/keys.ts";
import { edit, fightOf, inHand, play } from "../../test/helpers/fight.ts";
import { terms } from "../../wiki/terms.ts";
import { spokenLines } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { stopWords } from "../grid.tsx";
import client from "../index.tsx";
import { SKATE_H } from "../land.tsx";
import { afterLine, partLine, rideLine } from "../bill-words.ts";
import { vigil } from "../skin.tsx";
import { drawnAs, fallOf, fallPicture } from "../fall.tsx";
import type { Shape, Took } from "../shape.tsx";
import { mechOf, pageObs } from "../shape.tsx";
import { beatenOf, wonOf } from "../diary.ts";
import { bibleScene } from "../slice.tsx";
import { bossFoe } from "../stop-figure.tsx";
import { FightWon } from "../views.tsx";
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
    const says = (took: Took): string => rideLine({ took: [took], after: { takes: 0, blocked: 0, coin: 0, grip: 0, wipeOut: false, held: 0 }, bill: { blows: [], parts: [] } }, name, 60);
    expect(says({ uid: 1, hp: 0, falls: false, healed: 6 })).toBe("Their turn heals Wright 1 back up by 6. You take nothing.");
    expect(says({ uid: 1, hp: 2, falls: false, healed: 4 })).toBe("Wright 1 takes 6, and their turn heals 4 of it. You take nothing.");
    expect(says({ uid: 1, hp: 6, falls: false })).toBe("Wright 1 takes 6. You take nothing.");
    // Two of them, by as much, in one.
    const both = (a: number, b: number): string => rideLine({ took: [{ uid: 1, hp: 0, falls: false, healed: a }, { uid: 2, hp: 0, falls: false, healed: b }], after: { takes: 0, blocked: 0, coin: 0, grip: 0, wipeOut: false, held: 0 }, bill: { blows: [], parts: [] } }, (uid) => `Wright ${uid}`, 60);
    expect(both(3, 3)).toBe("Their turn heals Wright 1 and Wright 2 back up by 3. You take nothing.");
    expect(both(3, 4)).toBe("Their turn heals Wright 1 back up by 3 and their turn heals Wright 2 back up by 4. You take nothing.");
  });
});

// ---- looker-rules 4: Wheels at the first parts opened no words ------------------------------------------------------

describe("who stands at the first parts (looker-rules 4)", () => {
  it("takes a pointer, and the way out stands in its own corner, no band of it over her", () => {
    const html = pageOf("stash", desk(1440, 900));
    const people = tagsWith(html, "data-person");
    expect(people.length).toBe(1);
    for (const p of people) expect(p).toMatch(/pointer-events:auto/);
    const px = (tag: string, of: string): number => Number(new RegExp(`[;"]${of}:(-?[\\d.]+)px`).exec(tag)?.[1]);
    const out = tagsWith(html, "data-region").find((t) => t.includes('data-region="tail"'))!;
    const { w, h } = desk(1440, 900).size, over = h - px(out, "bottom") - px(out, "height"), before = w - px(out, "right") - px(out, "width");
    for (const p of people) expect(px(p, "top") + px(p, "height") <= over || px(p, "left") + px(p, "width") <= before, p).toBe(true);
  });
});

// ---- looker-rules 7: the Shop's prices opened nothing ---------------------------------------------

describe("things with a meaning on the run pages (looker-rules 7)", () => {
  it("gives the Shop's prices their words and the coin's page", () => {
    const html = pageOf("shop", desk(1440, 900));
    const prices = tagsWith(html, "data-tip").filter((t) => /aria-label="[0-9]+ coin"/.test(t));
    expect(prices.length).toBeGreaterThan(0);
    for (const p of prices) expect(p).toContain('data-thing="t:coin"');
  });
});

// ---- looker-screen 2: on a phone the line's row wrapped over Scuff -----------------------------------------------------------

describe("what hangs over her (looker-screen 2)", () => {
  it("is a mark on her, on a phone and on a desk, and stands nowhere on the line", () => {
    const { held } = mechOf(pageObs(storeOf(frameOf("line-held").save as GameState).getSnapshot().model))!.line;
    expect(held).toBeGreaterThan(0);
    for (const box of [phoneBox(750, 340), desk(1440, 900)]) {
      const html = pageOf("line-held", box), mark = html.indexOf('data-status="held"');
      expect(mark).toBeGreaterThan(html.indexOf('data-region="health"'));
      expect(html.slice(mark)).toMatch(new RegExp(`data-value-of="held"[^>]*>${held}<`));
      expect(html.slice(html.indexOf('data-zone="line"'))).not.toContain('data-value-of="held"');
    }
  });
});

// ---- looker-screen 3: on a phone Walk on stood below the fold ---------------------------------------------------------------

describe("Walk on on a phone (looker-screen 3)", () => {
  it("stands on the kerb, outside the list that scrolls", () => {
    for (const id of ["run-offer", "rest-offer"]) {
      const html = pageOf(id, phoneBox(750, 340));
      const [before, tail] = [html.slice(0, html.indexOf('data-region="tail"')), from(html, 'data-region="tail"')];
      expect(html.indexOf('data-region="tail"'), id).toBeGreaterThan(0);
      expect(before, id).not.toContain('data-control="walk-on"');
      expect(tail, id).toContain('data-control="walk-on"');
    }
  });
});

// ---- looker-screen 5, first-timer 5: the pages around the fights kept the pale paper ----------------------------------------

describe("the pages around the fights (looker-screen 5)", () => {
  it("draw the map's stops and a Rest's choices in dark iron and slate, never the bone paper", () => {
    const fight = pageOf("fight", desk(1440, 900));
    expect(tagsWith(fight, "data-control").find((t) => t.includes('data-control="line"'))).not.toContain("background:var(--paper)");
    const run = pageOf("run", desk(1440, 900));
    for (const t of tagsWith(run, "data-stop")) expect(t).not.toContain("background:var(--paper)");
    const choices = ["rest", "rest-offer"].flatMap((id) => tagsWith(pageOf(id, desk(1440, 900)), "data-control").filter((t) => t.includes('data-control="rest-')));
    expect(choices.length).toBeGreaterThan(0);
    for (const c of choices) expect(c).not.toContain("background:var(--paper)");
  });
});

// ---- looker-screen 6: a Stash after a fight was headed "Fight won" --------------------------------------------------------

describe("the fight's coin on the pages after it (looker-screen 6)", () => {
  const run = { gold: 99, maxHp: 70 };
  it("goes from a fight's cards to its hard fight's part, and never onto a Stash or the run's first pick", () => {
    const won = { won: 15 };
    const card = { view: "reward", choice: { choice: "card" } };
    expect(wonOf({ before: { screen: { view: "reward", choice: { choice: "eliteRelic" } }, run }, after: { screen: card, run } }, won)).toBe(15);
    expect(wonOf({ before: { screen: card, run }, after: { screen: { view: "reward", choice: { choice: "prizeRelic" } }, run } }, won)).toBeNull();
    expect(wonOf({ before: { screen: card, run }, after: { screen: { view: "reward", opening: true, choice: { choice: "prizeRelic" } }, run } }, won)).toBeNull();
  });
});

// ---- looker-screen 7, first-timer 6: a run lost in Act 1 ended on "You lost" alone ---------------------------------------

describe("a lost run's page (looker-screen 7)", () => {
  it("has every card she had on her board", () => {
    const html = pageOf("ending-lost", desk(1440, 900));
    expect(html.match(/data-stuck=/g)).toHaveLength(Object.keys((frameOf("ending-lost").save as GameState).run.deck).length);
  });
});

// ---- looker-screen 10: Skate with her stood on the stage ------------------------------------------------------------------

describe("Skate with her (looker-screen 10)", () => {
  it("stands under her board on the desk, whole over the grip and inside the page", () => {
    const box = desk(1024, 768), skate = tagsWith(pageOf("last-skate", box), "data-control").find((t) => t.includes('data-control="skate"'))!;
    const at = (side: string): number => Number(new RegExp(`${side}:(-?[0-9.]+)px`).exec(skate)?.[1]);
    expect(skate).toContain("position:absolute");
    expect(at("left")).toBeGreaterThan(box.size.w * 0.2);
    expect(at("left")).toBeLessThan(box.size.w * 0.8);
    expect(at("top")).toBeGreaterThan(box.size.h * 0.35);
    expect(at("top") + (SKATE_H * box.size.h) / 934).toBeLessThan((694 * box.size.h) / 934);
  });
});

// ---- first-timer 2: every fight's spoken line sat in the screen reader's region alone ------------------------------------

describe("a fight's own line (first-timer 2)", () => {
  it("is said over the stage until her first action, each caption with its speaker within the dress check's words", () => {
    const opening = Object.values(game.content.cases).flatMap((c) => (c.opening === null || c.opening === undefined ? [] : [c.opening.says]));
    expect(opening.length).toBeGreaterThan(0);
    const tokens = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    for (const says of opening)
      for (const name of ["Trooper", "Sister of the Stair"])
        for (const c of spokenLines({ name, says })) expect(tokens(`${c.by ?? ""} ${c.text}`), says).toBeLessThanOrEqual(CAPTION_WORDS);
    const s = frameOf("fight").save as GameState;
    const o = pageObs(storeOf(s).getSnapshot().model)!;
    const line = o.screen.view === "encounter" ? o.screen.stage.line : null;
    if (line !== null) expect(pageOf("fight", desk(1440, 900))).toContain("data-spoken");
  });
});

// ---- first-timer 8, 10, 11, 12, 14: words and marks a first-timer read wrong ---------------------------------------------

describe("what a first-timer read wrong (first-timer 8, 10, 11, 12, 14)", () => {
  it("says Closing in comes with every turn ended without landing, not only a ride", () => {
    expect(partLine({ why: "closes", n: 4 })).toBe("They close in for 4. It doubles each turn you don't land.");
  });

  it("names who the boss is on its stop", () => {
    const boss = { id: "boss", kind: LAST_STOP, row: 9, col: 0, name: "The Pay Wagon", case: "a1_boss", says: "95 to 105 coin, a part and a card" } as never;
    expect(stopWords(boss, "Boss").title).toBe("The Pay Wagon");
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

// ---- a boss won like any trooper (2026-12-22) -------------------------------------------------------------------------------

describe("a boss beaten", () => {
  it("is named on the pages the win pays, and gives nothing she did not pick", () => {
    const boss = plantHand(fightOf(game, fight("a1-boss"), STARTER, { act: 1 }), ["ollie", "ollie", "ollie"]);
    const s = edit(game, boss, (es) => {
      for (const e of es.enc.enemies) e.hp = 1;
    });
    const lined = play(game, s, inHand(game, s, "ollie")[0]!).state;
    const store = storeOf(lined);
    store.send({ kind: "act", key: legalActions(game, lined).find((l) => (l.key as string).startsWith("endTurn:land"))!.key as never });
    store.settleNow();
    expect(store.getSnapshot().model.obs!.run.relics.map((r) => r.relic)).toEqual(lined.run.relics);
    for (const box of [desk(1440, 900), phoneBox(844, 390)]) {
      const html = drawn(store, box);
      expect(html, box.form).toContain("The Pay Wagon is down");
      expect(html, box.form).not.toContain("Fight won");
    }
  });

  // 2026-12-23: Suet and Lord Alabaster come in behind their own people, and the page looked for a boss in the first room alone.
  it("is found whichever room it came in with", () => {
    const beaten = (key: "a1-boss" | "a2-boss" | "a3-boss") => beatenOf({ before: { screen: { view: "encounter", case: { id: fight(key) } } }, after: { screen: { view: "reward" } } }, { beaten: null });
    expect((["a1-boss", "a2-boss", "a3-boss"] as const).map((k) => beaten(k)?.enemy)).toEqual(["pay_wagon", "cook", "lord"]);
  });

  // Regression (seen on the page after The Deep End, 2026-12-24): he who fights in another way than his first had a blank slab lying beside his name.
  it("lies in a picture of him, beside his name and on the page of his fall, whichever way he fought", () => {
    const store = storeOf(fightOf(game, fight("a3-boss"), STARTER, { act: 3 }));
    const boss = (enemy: string) => ({ enemy, name: "he" }), html = (what: ReactNode): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, what));
    const ways: readonly ((enemy: string) => string)[] = [
      (enemy) => html(createElement(FightWon, { coin: 0, boss: boss(enemy) })),
      (enemy) => ((page) => html(createElement(Fragment, null, createElement(Art, { artKey: page.picture!, w: 720, h: 480 }), page.front)))(drawnAs(fallOf(boss(enemy)), "bg/city/stair", client.art)),
    ];
    for (const lies of ways) {
      for (const kase of Object.keys(BOSSES)) expect(lies(bossFoe(fight(kase as keyof typeof BOSSES))!), kase).toContain("<img");
      // Regression (2026-12-24): the Two Brothers, who have neither a lying picture nor a standing one, had the grey slab of a missing picture there.
      for (const kase of Object.keys(BOSSES)) expect(lies(bossFoe(fight(kase as keyof typeof BOSSES))!), kase).not.toContain("data:image/svg");
      // Each way its own, where that is painted.
      const hisWays = ["lord", "lord_deep", "lord_collection"], pictures = hisWays.map((k) => [...lies(k).matchAll(/src="([^"]+)"/g)].at(-1)?.[1]);
      expect(pictures).toEqual(hisWays.map((k) => client.art.picture(fallPicture(client.art, k)!.key)));
    }
  });
});
