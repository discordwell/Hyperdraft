// The sign of a place on the page (spot-sign.tsx; docs/yard/only-skating/signs.md): every picture of it is drawn, its rule
// stands beside it large until something is done and is behind it from then on, and no page of a fight shows any other
// sentence. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/place-sign.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { openWiki, wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, STARTER, fight } from "../../content/keys.ts";
import { rowOf, spotKeys, spotSign } from "../../mechanics/line/spots.ts";
import { edit, endTurn, fightOf, firstLanding } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, toCome, tricksFor, unhurt, viewOf } from "../../test/helpers/spots.ts";
import { Fight, handNote, stampOf } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { hangsHere } from "../hung.tsx";
import client from "../index.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape } from "../shape.tsx";
import { DOES, markGlyph, payMark, thingGlyph } from "../place-marks.ts";
import { LINE_EV } from "../../mechanics/types.ts";
import { mechOf } from "../shape.tsx";
import { chalkedAt } from "../chalked.ts";
import { favourLine, linesOf, saidOn, signEnd, signFoot, wholeRule } from "../spot-sign.tsx";
import { unitOf } from "../unit.ts";
import { encounterOf, intentOf, layoutFor } from "../table.tsx";

const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return b.box;
};
const PAGES = [{ box: boxOf(1728, 934), page: Fight }, { box: boxOf(844, 390), page: PhoneFight }] as const;

function drawn(state: GameState, { box, page }: { readonly box: (typeof PAGES)[number]["box"]; readonly page: (typeof PAGES)[number]["page"] }): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(page, { model: store.getSnapshot().model, send: () => undefined, box } as never)));
}

/** The moments of a fight a page is looked at in: as it opens, with three tricks in the line, and on her second turn. */
function momentsOf(key: string): readonly GameState[] {
  const s = unhurt(spotFight(key));
  const on = endTurn(game, tricksFor(s, [[1, "flip"]]), "ride").state;
  return [s, tricksFor(s, [[4, "flip"], [5, "grind"], [6, "spin"]]), ...(client.engine.observe(on).screen.view === "encounter" ? [on] : [])];
}

const VOID = new Set(["img", "br", "input", "hr", "path", "circle", "ellipse", "rect", "line", "use", "stop"]);
/** Every tag of the page and every run of words, with the tags it stands in, outermost first. */
function pieces(markup: string): readonly { readonly tag?: string; readonly text?: string; readonly inside: readonly string[] }[] {
  const open: string[] = [], out: { tag?: string; text?: string; inside: readonly string[] }[] = [];
  for (const [, tag, text] of markup.matchAll(/(<[^>]+>)|([^<]+)/g)) {
    if (text !== undefined) out.push({ text: text.replace(/&#x27;/g, "'").trim(), inside: [...open] });
    // A picture's own shapes are written with an end of their own or without one.
    else if (tag!.startsWith("</")) (VOID.has(tag!.slice(2, -1)) ? 0 : open.pop());
    else {
      out.push({ tag: tag!, inside: [...open] });
      if (!tag!.endsWith("/>") && !VOID.has(/^<([a-zA-Z]+)/.exec(tag!)![1]!)) open.push(tag!);
    }
  }
  return out;
}
const said = (markup: string) => pieces(markup).flatMap((x) => (x.text === undefined || x.text === "" ? [] : [{ text: x.text, inside: x.inside }]));
/** What may speak on a fight's page: a card, what somebody says, the place's own sentence, and the one said once of a small sign under RIDE ON (sign-told.tsx). */
const SPEAKS = /data-sign-told|data-zone="hand"|data-card|data-card-uid|data-spoken|data-said|data-sentence="stands"|data-region="crowd"|^<style/;
const sentences = (markup: string): readonly string[] => said(markup).filter((x) => x.text.split(/\s+/).length >= 4 && !x.inside.some((t) => SPEAKS.test(t) || /visibility:hidden/.test(t))).map((x) => x.text);

// Regression (2026-12-23, seen on the page at 844 by 390): the Bell Tower's 1, 2 and 3 lay over what each man was about to do.
describe("the numbers a place has written on it", () => {
  it("stand clear of every foe's signs, on a desk and on a phone", () => {
    let looked = 0;
    for (const [w, h] of [[1728, 934], [1280, 720], [1024, 768], [844, 390], [712, 300]] as const) {
      const phone = w < 1000, box = boxOf(w, h), row = (phone ? 43 : 68) * unitOf(box), high = phone ? 17 : 40;
      for (const key of spotKeys()) {
        const l = layoutFor(box, encounterOf(client.engine.observe(spotFight(key) as Shape["state"]))!);
        for (let i = 0, foot = chalkedAt(key, 0, l, phone); foot !== null; foot = chalkedAt(key, ++i, l, phone)) {
          looked++;
          for (const { intent } of l.foes) if (Math.abs(intent.x - foot.x) < 50) expect(foot.y <= intent.y - row || foot.y - high >= intent.y, `${key} at ${w}: number ${i + 1}`).toBe(true);
        }
      }
    }
    expect(looked).toBeGreaterThan(40);
  });
});

// Regression (2026-12-23, seen on a phone in The First Boots): the sentence lay over her face as the fight opened.
describe("the sentence on a phone", () => {
  it("stands clear of her head and of every foe's signs as a fight opens", () => {
    let beside = 0;
    for (const [w, h] of [[844, 390], [932, 430], [712, 300]] as const)
      for (const key of spotKeys()) {
        const box = boxOf(w, h), o = client.engine.observe(spotFight(key) as Shape["state"]), enc = encounterOf(o)!, l = layoutFor(box, enc);
        const at = saidOn(mechOf(o)!.line.spot.trick!, box, l), { feet, height } = l.hero;
        if (at.beside === null) expect(feet.y - height, `${key} at ${w}: her head`).toBeGreaterThanOrEqual(at.foot - 4);
        else {
          beside++;
          expect(at.beside * l.u, `${key} at ${w}: her head`).toBeGreaterThan(feet.x + height * 0.32);
        }
        expect(at.px * l.u, `${key} at ${w}: its size`).toBeGreaterThanOrEqual(w < 800 ? 10 : 13);
        for (const { intent } of l.foes) if (intent.y - 43 * l.u < at.foot) expect(at.end, `${key} at ${w}: a foe's signs`).toBeLessThanOrEqual(intent.x - 22);
      }
    expect(beside).toBeGreaterThan(0);
  });
});

// Regression (2026-12-24, seen in the Last Park at 1440 by 900): the four kinds that count for more there ended under what
// Velvet was about to do.
describe("the sign on a desk", () => {
  // Regression (2026-12-24, somebody's whole evening): a place with no trick hangs its bonus there all the same, and the
  // Styles in play lay over it.
  it("has the Styles in play under it wherever it hangs, and at its own height where there is none", () => {
    const seen = new Set<boolean>();
    for (const [key, { act }] of Object.entries(FIGHTS)) {
      const s = edit(game, fightOf(game, fight(key), STARTER, { act: act as never }), (es) => {
        const uid = es.enc.piles.unseen.pop()!;
        Object.assign(es.run.deck[uid]!, { card: "rot" });
        es.enc.piles.habits.push(uid);
      });
      const { line } = mechOf(client.engine.observe(s as Shape["state"]))!, { trick } = line.spot, html = drawn(s, PAGES[0]), hangs = html.includes('data-region="place-sign"');
      const styles = Number(/data-region="in-play"[^>]*? style="[^"]*?top:([\d.]+)px/.exec(html)?.[1]), foot = signFoot(line, PAGES[0].box);
      expect(foot > 0, key).toBe(hangs);
      if (trick === null) seen.add(hangs);
      if (hangs && !hangsHere(trick)) expect(styles, key).toBeGreaterThan(foot);
    }
    expect([...seen].sort()).toEqual([false, true]);
  });

  it("ends clear of the signs over whoever stands first, whatever the window", () => {
    let near = 0;
    for (const [w, h] of [[1728, 934], [1440, 900], [1366, 768], [1280, 720], [1024, 768]] as const)
      for (const key of spotKeys()) {
        const b = boxFor({ w, h }, "desk", true);
        if (!b.ok) throw new Error(`${w}x${h} has no box`);
        const o = client.engine.observe(spotFight(key) as Shape["state"]), l = layoutFor(b.box, encounterOf(o)!), k = unitOf(b.box), { line } = mechOf(o)!;
        for (const { intent } of l.foes) {
          if (intent.y - 74 * k >= signFoot(line, b.box)) continue;
          near++;
          expect(signEnd(line, null, b.box) * k, `${key} at ${w}`).toBeLessThanOrEqual(intent.x - 86 * k);
        }
      }
    expect(near).toBeGreaterThan(0);
  });

  // Regression (2026-12-24, seen in the Last Park): the end of the sign stuck out behind the sentence.
  it("is no longer than its sentence while that stands over it", () => {
    const b = boxFor({ w: 1024, h: 768 }, "desk", true);
    if (!b.ok) throw new Error("no box");
    const page = drawn(spotFight("a4-park", { difficulty: "regular" }), { box: b.box, page: Fight });
    expect(page).toContain('data-sentence="stands"');
    expect(page).not.toContain("data-favours");
  });
});

// Regression (2026-12-24, a fresh player): "which something of yours looks for" under a kind named neither the part nor what it
// did with the kind.
describe("the words under a kind a place favours", () => {
  const spotOf = (key: string, opts: Parameters<typeof fightOf>[3] = {}) => mechOf(client.engine.observe(fightOf(game, fight(key as never), STARTER, opts) as Shape["state"]))!.line.spot;
  it("name what of hers goes by it", () => {
    let named = 0, pays = 0;
    for (const key of Object.keys(FIGHTS)) {
      const bare = spotOf(key), hers = spotOf(key, { parts: ["locals_only"] });
      expect(hers.readBy).toEqual({ part: true, card: null });
      for (const k of hers.kinds) {
        const line = favourLine(hers, k);
        expect(line, `${key}: ${k}`).not.toMatch(/debt|something of yours/);
        if (hers.kinds[0] === k) expect(line, `${key}: ${k}`).toContain("Locals Only");
        named += line.includes("Your plain cards are") ? 1 : 0;
        if (!bare.counts) continue;
        expect(favourLine(bare, k), `${key}: ${k}`).toMatch(/ here(,.*| when you ride)?\.$/);
        pays++;
      }
    }
    expect([named > 40, pays > 5]).toEqual([true, true]);
  });
});

// Regression (2026-12-23, seen on the page of Three Bailiffs): one who had lost his turn as he came in wore the struck sword twice.
describe("a man who won't hit her", () => {
  it("wears one sign that says so", () => {
    let wears = 0;
    for (const key of Object.keys(FIGHTS)) {
      const enc = encounterOf(client.engine.observe(spotFight(key) as Shape["state"]))!;
      for (const e of enc.enemies) {
        const n = intentOf(e, enc)?.chips.filter((c) => c.glyph === "spares").length ?? 0;
        expect(n, `${key}: ${e.name}`).toBeLessThanOrEqual(1);
        wears += n;
      }
    }
    expect(wears).toBeGreaterThan(5);
  });
});

describe("the pictures of a place's sign", () => {
  it("are drawn, every one, and each has its words", () => {
    for (const key of spotKeys())
      for (const hard of [true, false]) {
        const { thing, figure, pays } = spotSign(key, hard)!;
        for (const name of [thingGlyph(thing), ...figure.marks.map(markGlyph), ...pays.flatMap((p) => payMark(p).glyphs)]) expect(glyphs[name]?.title, `${key}: ${name}`).toBeTruthy();
      }
    // Two things of a rule never share a picture.
    const pictures = Object.values(DOES).map((d) => d.glyph);
    expect(new Set(pictures).size).toBe(pictures.length);
  });
});

describe("a place's rule", () => {
  it("is broken in two lines of about one length", () => {
    expect(linesOf("Land 1, 2 or 3 tricks: the bell with that number hits the one below for 18.", 2)).toEqual(["Land 1, 2 or 3 tricks: the bell with", "that number hits the one below for 18."]);
    for (const key of spotKeys()) {
      const says = wholeRule(mechOf(client.engine.observe(spotFight(key)))!.line.spot.trick!);
      const [a, b] = linesOf(says, 2).map((x) => x.length) as [number, number];
      expect(Math.abs(a - b), key).toBeLessThanOrEqual(12);
      expect(linesOf(says, 3).join(" ")).toBe(says);
    }
  });

  // Velvet stands close to her: two lines of it ended over what she was about to do (2026-12-23).
  it("lies on none of the signs of whoever stands first in the Last Park, on a desk", () => {
    const o = client.engine.observe(spotFight("a4-park") as Shape["state"]), trick = mechOf(o)!.line.spot.trick!;
    for (const [w, h] of [[1728, 934], [1440, 900], [1280, 720]] as const) {
      const box = boxOf(w, h), l = layoutFor(box, encounterOf(o)!), said = saidOn(trick, box, l);
      for (const { intent } of l.foes) expect(said.end < intent.x - 60 * l.u || said.foot < intent.y - 43 * l.u, `${w} wide`).toBe(true);
    }
  });

  it("stands large as a fight begins, and is behind the sign once something is done", () => {
    for (const at of PAGES)
      for (const key of ["a1-bells", "a1-under-robe", "a2-gap", "a3-boss"]) {
        const fresh = spotFight(key), says = mechOf(client.engine.observe(fresh))!.line.spot.trick!.says;
        const words = (m: string): string => said(m).filter((x) => x.inside.some((t) => t.includes("data-sentence"))).map((x) => x.text).join(" ");
        const opens = drawn(fresh, at), later = drawn(tricksFor(fresh, [[4, "flip"]]), at);
        expect([opens.includes('data-sentence="stands"'), words(opens)]).toEqual([true, says]);
        expect([later.includes('data-sentence="stands"'), later.includes('data-sentence="folded"')]).toEqual([false, true]);
      }
  });

  // Regression (2026-12-24, somebody new at the Bell Tower): a landing rings one bell, and all three numbers were lit for it.
  it("lights the number of the bell a landing would ring, and no other", () => {
    for (const at of PAGES)
      for (const n of [1, 2, 3]) {
        const page = drawn(tricksFor(spotFight("a1-bells"), Array.from({ length: n }, () => [1, "flip"] as const)), at);
        const numbers = [...page.matchAll(/data-chalked="(\d)"[^>]*? style="([^"]*)"/g)].map(([, bell, style]) => ({ bell: Number(bell), lit: style!.includes("color:var(--hot)") }));
        expect(numbers).toEqual([1, 2, 3].map((bell) => ({ bell, lit: bell === n })));
      }
  });
});

// Regression (2026-12-24): the map, the deck, the menu or the wiki opened over a fight that had just begun folded its rule, unread.
describe.each(PAGES)("a place's rule, on a page $box.size.w wide", ({ box, page }) => {
  async function fight() {
    vi.stubGlobal("CSS", { escape: (s: string) => s });
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(spotFight("a1-bells") as Shape["state"]);
    store.settleNow();
    function One() {
      return createElement(page, { model: useSnap().model, send: sendOf(store), box } as never);
    }
    const on = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(One))));
    return {
      stands: () => on.of("span").some((x) => x["data-sentence"] === "stands"),
      /** A press on what stands in `region`, and what it does. */
      press: async (region: string, does: () => void = () => undefined) => (await on.tells("pointerdown", { type: "pointerdown", target: { closest: (what: string) => (what.split(", ").includes(region) ? {} : null) } }), await on.after(does)),
      key: async (key: string, does: () => void = () => undefined) => (await on.tells("keydown", { type: "keydown", key, target: null }), await on.after(does)),
      drawer: (open: string | null) => store.openDrawer(open),
    };
  }
  const CORNER = '[data-region="corner"]';

  it("stands on under the map, the deck, the menu and the wiki, and once they are shut again, by a sign or a key", async () => {
    const f = await fight();
    expect(f.stands()).toBe(true);
    for (const [name, key] of [["map", "m"], ["deck", "d"], ["discard", "s"], ["settings", "Escape"]] as const) {
      await f.press(CORNER, () => f.drawer(name));
      await f.press('[data-drawer-beside]', () => f.drawer(null));
      await f.key(key, () => f.drawer(name));
      await f.key(key, () => f.drawer(null));
      expect(f.stands(), name).toBe(true);
    }
    await f.press("[data-opens-over]", () => f.drawer("draw"));
    await f.key("a", () => f.drawer(null));
    await f.press(CORNER, () => openWiki());
    await f.key("Escape", () => wiki.close());
    expect(f.stands(), "a pile and the wiki").toBe(true);
  });

  it("is folded by the first press of play, by a finger or a key", async () => {
    const f = await fight();
    await f.press('[data-card-zone="hand"]');
    expect(f.stands()).toBe(false);
    const g = await fight();
    await g.key("1");
    expect(g.stands()).toBe(false);
  });
});

// Regression (2026-12-24, somebody new to it): the sign of Private View had only what her line would pay with, so the other
// two prices were found out by paying.
describe("the three prices at Private View", () => {
  const S = unhurt(spotFight("a3-private"));
  /** The tags on the page, in the order they hang: the kinds each goes by, and whether it is lit. */
  const tags = (s: GameState, at: (typeof PAGES)[number]) => [...drawn(s, at).matchAll(/<span[^>]*data-tag="([^"]*)"[^>]*>/g)].map(([tag, kinds]) => ({ kinds, lit: tag!.includes("data-tag-lit") }));
  it("hang there as tags, and the one her line would pay is lit", () => {
    for (const at of PAGES) {
      // The rule stands over them until something is done: a turn on, with nothing on the line yet.
      const none = tags(endTurn(game, S).state, at);
      expect(none.map((t) => [t.kinds, t.lit])).toEqual([["spin grind", false], ["hands", false], ["flip", false]]);
      const lit = (...tricks: readonly (readonly [number, "spin" | "grind" | "hands" | "flip"])[]) => tags(tricksFor(S, tricks), at).filter((t) => t.lit).map((t) => t.kinds);
      expect(lit([20, "hands"], [20, "hands"])).toEqual(["hands"]);
      expect(lit([20, "hands"], [20, "flip"])).toEqual(["spin grind"]);
    }
  });
});

// Regression (2026-12-23, a stranger's first runs): with "exactly one trick" done and with it lost the sign was one and the same, and
// pointed at it only said the rule again.
describe("the sign of a place whose trick is over", () => {
  it("looks different done and lost, and says which", () => {
    const open = unhurt(tricksFor(spotFight("a1-pilgrims"), [[4, "flip"]]));
    const first = open.screen.screen === "encounter" ? (open.screen.enc.enemies[0]!.uid as number) : -1;
    const done = endTurn(game, open, `land:${first}`).state;
    const lost = endTurn(game, tricksFor(open, [[10, "flip"], [14, "spin"]]), `land:${first}`).state;
    for (const at of PAGES) {
      const [was, did, no] = [open, done, lost].map((s) => {
        const m = drawn(s, at).split('data-region="place-sign"')[1]!;
        return { face: /data-sign-over="(\w+)"/.exec(m)?.[1] ?? null, line: /data-tip-line="([^"]*)"/.exec(m)![1]!.replace(/&#x27;/g, "'") };
      });
      expect([was!.face, did!.face, no!.face]).toEqual([null, "done", "lost"]);
      expect(did!.line).toMatch(/You did it\.$/);
      expect(no!.line).toMatch(/It can't be done any more\.$/);
    }
  });
});

// Regression (2026-12-24, somebody new to it): the first landing felled one of the two at the Hung Tram, and her next one
// did just what the sign asked: nothing came of it. The sign had a thin line through its wheels, and no more was said.
describe("a trick that can't be done any more", () => {
  /** The Hung Tram, the front one with so much health left, and a line of these tricks up. */
  const tram = (hp: number, tricks: Parameters<typeof tricksFor>[1]) => edit(game, tricksFor(unhurt(spotFight("a1-hung")), tricks), (es) => void (es.enc.enemies[0]!.hp = hp));
  const landing = (s: GameState) => {
    const foe = s.screen.screen === "encounter" ? (s.screen.enc.enemies[0]!.uid as number) : -1;
    return { ...endTurn(game, s, `land:${foe}`), end: client.engine.observe(s).turn!.ends.find((e) => e.foe === foe && e.kind === "land")! };
  };
  const lost = (r: ReturnType<typeof landing>): number => JSON.stringify(r.events).split(`"${LINE_EV.spotLost}"`).length - 1;
  it("is said before the press that loses it, and happens in the step", () => {
    const fells = landing(tram(5, [[9, "flip"], [8, "grind"]]));
    expect([fells.end.loses, lost(fells)]).toEqual([true, 1]);
    const does = landing(tram(5, [[9, "grind"], [8, "flip"], [9, "grind"]]));
    expect([does.end.loses, lost(does)]).toEqual([undefined, 0]);
    const neither = landing(tram(500, [[9, "flip"], [8, "grind"]]));
    expect([neither.end.loses, lost(neither)]).toEqual([undefined, 0]);
  });
  it("is struck out on the sign with what it would have paid", () => {
    const after = landing(tram(5, [[9, "flip"], [8, "grind"]])).state;
    for (const at of PAGES) expect(drawn(after, at)).toMatch(/data-sign-pays="struck".*data-spot-pays="coin"/);
    for (const at of PAGES) expect(drawn(landing(tram(500, [[9, "grind"], [8, "flip"], [9, "grind"]])).state, at)).not.toContain("data-spot-pays");
  });
  it("shows no pay it gives only the first time, once that is had", () => {
    const s = tricksFor(unhurt(spotFight("a2-fees")), [[4, "flip"], [4, "flip"], [4, "grind"], [4, "grind"]]);
    const paid = endTurn(game, s, "ride").state;
    expect([viewOf(s).spot.trick!.pays.length, viewOf(paid).spot.trick!.pays.length]).toEqual([1, 0]);
  });
});

// Regression (somebody new to it, 2026-12-24): an Ollie laid at the Floating Man's was counted for one of the four tricks, and is none.
it("marks each card in the hand that the place would not count, and says why under the pointer", () => {
  const s = tricksFor(spotFight("a2-air"), [[1, "flip"], [6, "spin"]]), { skipped } = viewOf(s), hand = encounterOf(client.engine.observe(s as Shape["state"]))!.hand;
  expect(Object.keys(skipped).length).toBeGreaterThan(0);
  const mech = mechOf(client.engine.observe(s as Shape["state"]));
  for (const h of hand) expect(stampOf(h, mech)).toEqual(skipped[String(h.uid)] === undefined ? null : { glyph: "no-trick", says: null, line: skipped[String(h.uid)] });
  for (const h of hand) expect(handNote(h, mech, stampOf(h, mech))).toBe(skipped[String(h.uid)]);
  for (const at of PAGES) expect(drawn(s, at).match(/data-stale=""[^>]*>(?:<[^>]*>)?<[^>]*data-glyph="no-trick"/g)).toHaveLength(Object.keys(skipped).length);
});

// Regression (played by hand on Hard, 2026-12-25): with four running at the Floating Man's, NEXT still showed who would step in at one left, and his 15. Nobody came.
it("crosses out whoever is still to come while the line does the trick after which nobody comes", () => {
  const [three, four] = ([[1, 6, 9], [1, 6, 9, 12]] as const).map((worth) => tricksFor(unhurt(spotFight("a2-air")), worth.map((n) => [n, "flip"] as const))) as [GameState, GameState];
  for (const at of PAGES) expect([three, four].map((s) => drawn(s, at).includes("data-stays-out"))).toEqual([false, true]);
  expect([three, four].map((s) => toCome(endTurn(game, s, firstLanding(game, s)).state) === 0)).toEqual([false, true]);
});

describe("a page of a fight", () => {
  /** Every place's fight in each of those moments, on both pages: drawn once for all that is asked of them. */
  const all = PAGES.flatMap((at) => spotKeys().map((key) => ({ key, pages: momentsOf(key).map((s) => drawn(s, at)) })));

  it("shows no sentence that is not a card's, once something has been done", () => {
    for (const { key, pages } of all) for (const page of pages.slice(1)) expect([key, sentences(page)]).toEqual([key, []]);
  });

  // Regression (2026-12-25): the dip that RIDE ON costs her counted as the pot tipped, so the sign and the pot were lit from the first moment, with nothing in the line.
  it("lights the sign of a thing she lands on when the line would tip it, and not before", () => {
    const opens = fightOf(game, fight("a2-boss"), STARTER, { difficulty: "hard", hp: 60, act: 2 }), heat = viewOf(opens).wants!;
    for (const p of PAGES) for (const [s, lit] of [[opens, false], [lineFor(opens, 1), false], [lineFor(opens, heat), true]] as const) {
      const sign = /<div data-region="place-sign"[^>]*>/.exec(drawn(s, p))![0];
      expect(sign.includes('data-lit="true"')).toBe(lit);
    }
  });

  // A finger reaches what a pointer does: the shell opens the same words for both, on whatever has them (`data-tip`).
  it("has an explanation on every picture of it, at a desk and on a phone", () => {
    /** The stamp on a card of her hand: the card's own words say what it means (line.tsx `Stamp.line`). */
    const BY_ITS_CARD = /data-stale/;
    /** The sentence it stands beside, the once that is said. */
    const BY_ITS_SENTENCE = /data-sign-told/;
    for (const { key, pages } of all) {
      const bare = pages.flatMap((page) => pieces(page).filter((x) => x.tag?.includes("data-glyph=") === true && !x.inside.some((t) => t.includes(" data-tip=") || BY_ITS_CARD.test(t) || BY_ITS_SENTENCE.test(t))).map((x) => /data-glyph="([^"]+)"/.exec(x.tag!)![1]));
      expect([key, bare]).toEqual([key, []]);
    }
  });
});
