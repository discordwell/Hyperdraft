// The sign of a place on the page (spot-sign.tsx; docs/yard/only-skating/signs.md): its rule stands beside it large until
// something is done and is behind it from then on, every picture of a fight's page answers in words, and no page of a fight
// shows any other sentence.

import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { openWiki, wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { game } from "../../content/index.ts";
import { spotKeys } from "../../mechanics/line/spots.ts";
import { LINE_EV } from "../../mechanics/types.ts";
import { edit, endTurn } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor, unhurt, viewOf } from "../../test/helpers/spots.ts";
import { handNote, stampOf } from "../fight.tsx";
import client from "../index.tsx";
import { mechOf } from "../shape.tsx";
import { encounterOf } from "../table.tsx";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, live, markup, storeAt } from "./page.tsx";

const drawn = (s: GameState, form: Form): string => markup(storeAt(s), boxAt(form));

const VOID = new Set(["img", "br", "input", "hr", "path", "circle", "ellipse", "rect", "line", "use", "stop"]);
/** Every tag of the page and every run of words, with the tags it stands in, outermost first. */
function pieces(html: string): readonly { readonly tag?: string; readonly text?: string; readonly inside: readonly string[] }[] {
  const open: string[] = [], out: { tag?: string; text?: string; inside: readonly string[] }[] = [];
  for (const [, tag, text] of html.matchAll(/(<[^>]+>)|([^<]+)/g)) {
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
/** What may speak on a fight's page: a card, what somebody says, the place's own sentence, and the one said once of a small sign under RIDE ON (sign-told.tsx). */
const SPEAKS = /data-sign-told|data-zone="hand"|data-card|data-card-uid|data-spoken|data-said|data-sentence="stands"|data-region="crowd"|^<style|visibility:hidden/;
/** What explains a picture: words under the pointer on it or on what it is part of, its own card's, or the sentence it stands beside. */
const EXPLAINS = / data-tip=|data-stale|data-sign-told/;

// A finger reaches what a pointer does: the shell opens the same words for both, on whatever has them (`data-tip`).
it.each(FORMS)("a fight at any place has an explanation on every picture, its rule large as it begins, and no sentence but a card's from then on (%s)", (form) => {
  for (const key of spotKeys()) {
    const s = unhurt(spotFight(key)), on = endTurn(game, tricksFor(s, [[1, "flip"]]), "ride").state;
    const pages = [s, tricksFor(s, [[4, "flip"], [5, "grind"], [6, "spin"]]), ...(on.screen.screen === "encounter" ? [on] : [])].map((x) => ({ html: drawn(x, form), of: pieces(drawn(x, form)) }));
    const bare = pages.flatMap(({ of }) => of.filter((x) => x.tag?.includes("data-glyph=") === true && !x.inside.some((t) => EXPLAINS.test(t))).map((x) => /data-glyph="([^"]+)"/.exec(x.tag!)![1]));
    const sentences = pages.slice(1).flatMap(({ of }) => of.filter((x) => (x.text ?? "").split(/\s+/).length >= 4 && !x.inside.some((t) => SPEAKS.test(t))).map((x) => x.text));
    expect([key, bare, sentences]).toEqual([key, [], []]);
    expect(pages.map(({ html }) => html.includes('data-sentence="stands"')).slice(0, 2), key).toEqual([true, false]);
  }
});

// Regression (2026-12-24): the map, the deck, the menu or the wiki opened over a fight that had just begun folded its rule, unread.
it.each(FORMS)("a place's rule stands on under what is opened over the fight, and is folded by the first press of play (%s)", async (form) => {
  const fight = async () => {
    const store = storeAt(spotFight("a1-bells")), on = await live(store, form);
    vi.stubGlobal("CSS", { escape: (s: string) => s });
    return {
      stands: () => on.of("span").some((x) => x["data-sentence"] === "stands"),
      /** A press on what stands in `region`, and what it does. */
      press: async (region: string, does: () => void = () => undefined) => (await on.hears("pointerdown", { target: { closest: (what: string) => (what.split(", ").includes(region) ? {} : null) } }), await on.after(does)),
      key: async (key: string, does: () => void = () => undefined) => (await on.hears("keydown", { key, target: null }), await on.after(does)),
      drawer: (open: string | null) => store.openDrawer(open),
    };
  };
  const f = await fight(), CORNER = '[data-region="corner"]';
  expect(f.stands()).toBe(true);
  for (const [name, key] of [["map", "m"], ["deck", "d"], ["settings", "Escape"]] as const) {
    await f.press(CORNER, () => f.drawer(name));
    await f.press("[data-drawer-beside]", () => f.drawer(null));
    await f.key(key, () => f.drawer(name));
    await f.key(key, () => f.drawer(null));
    expect(f.stands(), name).toBe(true);
  }
  await f.press("[data-opens-over]", () => f.drawer("draw"));
  await f.key("a", () => f.drawer(null));
  await f.press(CORNER, () => openWiki());
  await f.key("Escape", () => wiki.close());
  expect(f.stands(), "a pile and the wiki").toBe(true);
  await f.press('[data-card-zone="hand"]');
  expect(f.stands()).toBe(false);
  const g = await fight();
  await g.key("1");
  expect(g.stands()).toBe(false);
});

// Regression (2026-12-24, somebody new to it): the first landing felled one of the two at the Hung Tram, and her next one
// did just what the sign asked: nothing came of it. The sign had a thin line through its wheels, and no more was said.
it("a landing after which the place's trick can't be done any more says so before the press", () => {
  /** The front one with so much health left and a line of these tricks up: whether the landing on him says so, and whether the step does it. */
  const lands = (hp: number, tricks: Parameters<typeof tricksFor>[1]) => {
    const s = edit(game, tricksFor(unhurt(spotFight("a1-hung")), tricks), (es) => void (es.enc.enemies[0]!.hp = hp)), foe = encounterOf(client.engine.observe(s))!.enemies[0]!.uid as number;
    return [client.engine.observe(s).turn!.ends.find((e) => e.foe === foe && e.kind === "land")!.loses === true, JSON.stringify(endTurn(game, s, `land:${foe}`).events).includes(`"${LINE_EV.spotLost}"`)];
  };
  expect(lands(5, [[9, "flip"], [8, "grind"]])).toEqual([true, true]);
  expect(lands(5, [[9, "grind"], [8, "flip"], [9, "grind"]])).toEqual([false, false]);
  expect(lands(500, [[9, "flip"], [8, "grind"]])).toEqual([false, false]);
});

// Regressions: an Ollie laid at the Floating Man's was counted for one of the four tricks, and is none (somebody new to it,
// 2026-12-24); spins were roped off at The Ledges, and her spin lay in the hand as bright as the others (a person on Hard, 2026-12-23).
it("a card of her hand that the place would not count, or that is roped off, has its sign, and says why under the pointer", () => {
  const s = tricksFor(spotFight("a2-air"), [[1, "flip"], [6, "spin"]]), { skipped } = viewOf(s), o = client.engine.observe(s), mech = mechOf(o), hand = encounterOf(o)!.hand;
  expect(Object.keys(skipped).length).toBeGreaterThan(0);
  for (const h of hand) expect(handNote(h, mech, stampOf(h, mech))).toBe(skipped[String(h.uid)]);
  const roped = edit(game, unhurt(spotFight("a1-first-boots", {}, ["ollie", "three_sixty", "kickflip", "brace", "brace"])), (es) => void Object.assign(es.enc.mech!["line"] as object, { roped: true, ropedOff: "spin" }));
  for (const form of FORMS) {
    expect(drawn(s, form).match(/data-stale=""[^>]*>(?:<[^>]*>)?<[^>]*data-glyph="no-trick"/g)).toHaveLength(Object.keys(skipped).length);
    expect([...drawn(roped, form).matchAll(/data-roped="".*?data-stale.*?data-glyph="([^"]*)"/gs)].map((m) => m[1])).toEqual(["no-spin"]);
  }
});
