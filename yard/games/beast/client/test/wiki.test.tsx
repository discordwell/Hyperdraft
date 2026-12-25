// The wiki in the game (KEPT.md B20, B31, B32, P2, P3): what its answers say of the page is what the page draws, every thing leads to its own page, and a player's own words find the right one.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/wiki.test.tsx

import { createHash } from "node:crypto";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { bossesOf, cloneState, type GameState, goldText, LAST_STOP, newRun, seed, UNKNOWN_STOP } from "../../../../packages/core/src/index.ts";
import { NewRun } from "../../../../packages/shell/src/app/NewRun.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { parseAskFile } from "../../../../packages/shell/src/wiki/ask.ts";
import { forgetPages, setGameTerms, setPagesFile, setThingPages, termPages, thingPageNamed } from "../../../../packages/shell/src/wiki/pages.ts";
import { questionAsked } from "../../../../packages/shell/src/wiki/questions.ts";
import { answerLocal } from "../../../../packages/shell/src/wiki/search.ts";
import { entriesRead } from "../../../../packages/shell/test/helpers.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { compileTerms, findTerms } from "../../../../packages/wiki/src/registry.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId, type KindKey } from "../../mechanics/cage/cards.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { act } from "../../test/helpers/cage-fixture.ts";
import { foeFight, ownMoves } from "../../test/helpers/foe-fight.ts";
import { events, stops } from "../../wiki/events.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { T, terms } from "../../wiki/terms.ts";
import { bagTip } from "../bag.tsx";
import { lastCaseOf } from "../behind.ts";
import { likes, watching } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { deadLine, whyReason } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { bossThing, mapGlyphs } from "../grid.tsx";
import client from "../index.tsx";
import { PhoneSheet } from "../phone/parts.tsx";
import { BAR_H, TAP } from "../phone/rect.tsx";
import { type BeastObs, type BeastState, DRAWER, TAKES_THING } from "../shape.tsx";
import { PALETTE } from "../skin.tsx";
import { encounterOf, faceOf } from "../table.tsx";
import { foePage, tipPage } from "../wiki.tsx";
import { script } from "./scripted.ts";
import { boxAt, FORMS, type Form, frame, inPage, pageOf, storeAt, storeOn, tagged, words } from "./page.tsx";

const ask = shellAskFile(game, "beast", client.words.title, terms), compiled = compileTerms(terms, client.words.title);
const FIVE = (k: KindKey): KindKey[] => Array.from({ length: 5 }, () => k);
const see = (s: GameState): BeastObs => engine.observe(s as BeastState);
const drawn = (s: GameState): readonly (readonly [Form, string])[] => FORMS.map((form) => [form, pageOf(storeAt(s), form)]);
/** A tag's own number of a style, in px. */
const px = (tag: string, k: string): number => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)px`).exec(tag)?.[1]);

/** A room's fight as the answers' proofs play it (test/helpers/as-it-was.ts), with this hand, and these of its cards played, each on a thing or on none. */
function room(key: string, deck: readonly KindKey[], plays: readonly (readonly [number, number | null])[] = []): GameState {
  const s = encounterState(asItWas(game), { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 1);
  return plays.reduce((now: GameState, [card, on]) => act(now, `play:${Object.keys(s.run.deck)[card]}${on === null ? "" : `:e${on}`}`, game).state, s);
}
/** The fight with each thing on its own first move, where its room had it wind up as he came in. */
function onOwnMoves(state: GameState): GameState {
  const s = cloneState(state);
  if (s.screen.screen === "encounter") s.screen.enc.enemies.forEach(ownMoves);
  return s;
}
/** The act's map with the first room behind him: the page between two fights. */
function between(): GameState {
  const s = cloneState(newRun(game, { seed: seed(7), difficulty: "regular" })), first = s.run.map!.stops.find((x) => x.row === 0)!;
  s.run.map!.at = first.id;
  s.run.map!.taken.push(first.id);
  s.run.day = 2;
  s.run.closed.push(pieceCaseId({ key: "lockers" }));
  s.screen = { screen: "board" };
  return s;
}

// The client's half of the answers that say what a sign means (wiki/questions.ts): what the page draws for it. What the thing then does, test/wiki-questions.test.ts plays, by the same
// question's id.
describe("the signs the answers name", () => {
  const answerOf = (id: string): string => Object.values(QUESTIONS).flat().find((x) => x.id === id)!.a;
  /** The sign over a thing, as the page draws it: its glyph's name, its number, how many times, and what it says. */
  function signOver(page: string, uid: number) {
    const from = page.slice(page.indexOf(`data-intent-of="e${uid}"`)), [chip] = tagged(from, "data-chip-glyph"), after = from.slice(from.indexOf(chip!.tag)), attr = (k: string) => Number(new RegExp(` ${k}="([^"]*)"`).exec(chip!.tag)?.[1]);
    return { glyph: chip!.v, n: attr("data-chip-n"), times: attr("data-chip-times"), said: words(after.slice(0, after.indexOf("</div>")).replace(/<svg[\s\S]*?<\/svg>/g, "")).replaceAll(" ", "") };
  }
  /** What a thing's next move hits for, and how often, by the rules. */
  const hits = (s: GameState, uid: number) => encounterOf(see(s))!.enemies.find((e) => (e.uid as number) === uid)!.intent!.parts.flatMap((p) => (p.part === "hit" ? [{ n: p.perHit, times: p.hits }] : []))[0]!;

  // Regression (2026-12-23): the hit's, the wind-up's and three more signs were drawn anew, and the wiki went on for a day with "a spiky mark", "an hourglass" and "an arrow going up". A sign
  // drawn anew fails here until its words are read again.
  it("are the signs as they were drawn when the wiki's words of them were last read", () => {
    const signs = { hit: "061ae4e8", winds: "098c77fe", lost: "ca8fc496", mend: "97f28cd8", cut: "15b8886d", call: "220abce3", unread: "737676e6" } as const, names = Object.keys(signs) as (keyof typeof signs)[];
    expect(Object.fromEntries(names.map((n) => [n, createHash("sha1").update(glyphs[n].svg).digest("hex").slice(0, 8)])), "read what t:intent and its questions say of the sign that changed (wiki/terms.ts, wiki/questions.ts), then set its digest here").toEqual(signs);
    // The hit's, the wind-up's and the lost move's are one fist: whole, in outline, struck through.
    expect(new Set((["hit", "winds", "lost"] as const).map((n) => / d="([^"]+)"/.exec(glyphs[n].svg)?.[1])).size).toBe(1);
    const page = terms.terms.find((t) => t.id === T.intent)!.page.join(" ");
    for (const [said, by] of [["A fist with a number is a hit", answerOf("next-move")], ["the number beside the hollow fist", answerOf("winds-up")], ["two bars with a cross between them cut", page], ["a burst with an arrow down takes that much Fright off", page], ["a fist struck through is a move lost", page]] as const) expect(by).toContain(said);
  });

  it("next-move: a hit's fist has its number, and 2×4 is what two hits of 4 say", () => {
    const s = onOwnMoves(room("third_chair", FIVE("put_up_bars"))), [twice, once] = [hits(s, 2), hits(s, 3)];
    expect([twice.times, once.times]).toEqual([2, 1]);
    for (const [on, page] of drawn(s)) expect([signOver(page, 2), signOver(page, 3)], on).toEqual([{ glyph: "hit", ...twice, said: `2×${twice.n}` }, { glyph: "hit", ...once, said: `${once.n}` }]);
    expect(answerOf("next-move")).toContain("2×4 is two hits of 4");
  });

  it("winds-up: the hollow fist has beside it what the thing then hits for on the next turn", () => {
    const s = room("showers", FIVE("put_up_bars")), next = drawn(act(s, "endTurn:press", game).state);
    // The Fox Captain, behind a D-Class who shoves on turn one.
    for (const [i, [on, page]] of drawn(s).entries()) expect([signOver(page, 2), signOver(next[i]![1], 2)], on).toMatchObject([{ glyph: "winds", n: signOver(next[i]![1], 2).n }, { glyph: "hit" }]);
  });

  it("call-sign, hiding-mark, and the cut of the intent's page: the door with an arrow, the question mark until a card is aimed at it, and two bars with a cross", () => {
    for (const [on, page] of drawn(room("room_1048", FIVE("put_up_bars")))) expect([1, 2].map((uid) => signOver(page, uid).glyph), on).toEqual(["call", "hit"]);
    // The Researcher, third among the crates, hides as they come in.
    for (const [plays, glyph] of [[[], "unread"], [[[0, 3]], "hit"]] as const) for (const [on, page] of drawn(onOwnMoves(room("crates", FIVE("under_bed"), plays)))) expect(signOver(page, 3).glyph, on).toBe(glyph);
    const rot = act(room("a2_rot", FIVE("duck")), "endTurn:press", game).state, cut = encounterOf(see(rot))!.enemies.filter((e) => JSON.stringify(e.intent).includes("cut")).length;
    expect(cut).toBeGreaterThan(0);
    for (const [on, page] of drawn(rot)) expect(tagged(page, "data-chip-glyph").filter((t) => t.v === "cut").length, on).toBeGreaterThan(0);
  });

  it("nerve-numbers: the line gives Fright, then where it breaks, and the arrow at a wall the push", () => {
    for (const key of ["room_096", "guards"]) {
      const s = room(key, ["surprise", "hello", "duck", "duck", "duck"], [[0, 1], [1, null]]), { fright, nerve, push } = see(s).turn!.cage.things[0]!;
      expect(fright).toBeGreaterThan(0);
      for (const [on, page] of drawn(s)) {
        const line = page.slice(page.indexOf('data-thing-line="e1"')), at = [`data-value-of="fright:e1">${fright}<`, `data-value-of="nerve:e1">${nerve}<`, `data-value-of="push:e1">${push}<`].map((x) => line.indexOf(x));
        expect([at[0]! > 0, at[1]! > at[0]!, at[2]! > 0, line.slice(0, at[2]).includes('data-glyph="push"')], `${key}, ${on}`).toEqual([true, true, true, true]);
      }
    }
    expect(answerOf("nerve-numbers")).toContain("at 10/34 it takes 24 more");
  });

  it("hold-or-burst: under Hold Door stands the health it takes, under End Turn the health its hits take if the cage bursts", () => {
    const s = room("tenant", ["surprise", "surprise", "duck", "duck", "duck"], [[0, 1], [1, 1]]), { ends } = see(s).turn!;
    for (const [on, page] of drawn(s)) for (const { payload, costs } of ends) {
      expect(costs, payload).toBeGreaterThan(0);
      expect(words(page.slice(page.indexOf(`data-end-under="${payload}"`)).slice(0, 4000).replace(/<svg[\s\S]*?<\/svg>/g, "")), `${payload} on ${on}`).toMatch(new RegExp(`− ?${costs}\\b`));
    }
  });

  it("views: the eye and the thumb count what he has shut in cells, more for each, and wait while he fights", () => {
    const top = (s: GameState) => drawn(s).map(([, page]) => ["Watching", "Likes"].map((x) => tagged(page, "data-tip").some((t) => t.v === x)));
    expect([top(between()), top(foeFight(["moth"]).s)]).toEqual([[[true, true], [true, true]], [[false, false], [false, false]]]);
    for (const n of [0, 1, 5]) expect([watching(n + 1) > watching(n), likes(n + 1) > likes(n)]).toEqual([true, true]);
  });

  it("red-ring, upgrade and the map's page: each room's mark is the sign the words give it, and the one red ring is a Hard fight's", () => {
    const marks = { fight: "fight", hard: "hard", odd: "unknown", stores: "stores", rest: "rest", shop: "shop", [LAST_STOP]: "boss" };
    for (const act of [1, 2]) expect(mapGlyphs(game, act), `act ${act}`).toMatchObject(marks);
    // The last act's boss stands behind another sign, so the page gives the stairs to the first two alone.
    expect(mapGlyphs(game, 3)[LAST_STOP]).not.toBe("boss");
    expect(Object.values(marks).filter((g) => glyphs[g as keyof typeof glyphs].svg.includes(PALETTE.greaseRed))).toEqual(["hard"]);
    expect(terms.terms.find((t) => t.id === "map")!.page.join(" ")).toContain("a cross in a red ring is a Hard fight");
  });
});

describe("the ask box, asked in a player's own words", () => {
  const file = parseAskFile(JSON.parse(JSON.stringify(ask)))!;

  // Regression (2026-12-22): "How do I heal?" stood on its page and the box gave another answer to it.
  it("gives each question of the wiki's own its own answer, in every wording it lists, with the wiki file read and without", () => {
    for (const pages of [file.pages, termPages(terms)]) for (const x of pages.flatMap((p) => p.questions ?? [])) for (const q of [x.q, ...(x.also ?? [])]) expect([q, questionAsked(q, pages, compiled)?.question.id]).toEqual([q, x.id]);
  });

  // Regression (2026-12-21): the first was refused and answered with Monster in the Vents; of thirty such questions the page's own search opened with the right page for three.
  it("opens with the page that answers each, the genre's words and a monster's among them", () => {
    const first = (q: string) => answerLocal(q, file, compiled);
    for (const [page, ...asked] of [
      ["t:cornered", "Why did the monster hit harder after it got out?", "Why does it hit harder after it escaped?", "Why is the creature stronger now?", "why did the thing do more damage after it got out of the cage"],
      ["t:burst", "What happens when a monster escapes?", "What happens if the cage breaks?"],
      ["t:fright", "How much health does a monster have?", "What are its hit points?", "How do I scare a monster?", "How do I attack?"],
      ["u:cage.nerve", "How do I kill a monster?"],
      ["t:cage", "How do I catch a monster?", "How do I trap it?"],
      ["t:block", "How do I get a shield?", "What does armor do?"],
      ["t:prize-money", "How do I get gold?", "How do I earn money?"],
      ["t:rest", "How do I heal?"],
      ["t:read", "How do I upgrade a card?"],
      ["t:used-up", "What does exhaust mean?", "Why did my card disappear?"],
      ["t:shop", "Where is the store?", "How do I remove a card from my deck?"],
      ["t:intent", "What will the enemy do next?"],
      ["t:loud", "What does noise do?"],
      ["t:hold-the-door", "Can I pay health to shut the door?"],
      ["u:cage.hand", "How many cards do I draw?", "Is there mana or energy?", "What does a card cost?"],
      ["u:cage.win", "How do I win a fight?"],
      ["e:beast_moth", "What does the prisoner do?"],
      ["e:beast_guard", "What does the guard do?"],
      ["e:beast_scp_173", "How do I beat SCP 173?", "what is 173"],
      ["e:beast_grey", "How much health does the grey man have?"],
    ] as const) for (const q of asked) expect([q, first(q).pages[0], first(q).named], q).toEqual([q, page, true]);
    // A thing is answered with what it does. Regression (2026-12-22): "Nerve 8." was all of it.
    for (const [q, id] of [["What does the prisoner do?", "beast_moth"], ["How do I beat SCP 173?", "beast_scp_173"]] as const) for (const a of game.content.enemies[id as keyof typeof game.content.enemies]!.pattern.actions) expect(first(q).answer).toContain(`\n${a.name}: `);
    // Regression (2026-12-21): asked "what does a Hard fight pay?", the wiki said it does not cover it: no page named it.
    const { gold: { elite, boss }, restHeal } = game.content.economy;
    expect(terms.terms.find((t) => t.id === "prize-money")!.page.join(" ")).toContain(`a Hard fight pays ${goldText(elite)}, and the boss of each act but the last ${goldText(boss)}.`);
    expect(first("How do I heal?").answer).toContain(`${restHeal / 100}%`);
  });
});

// Regression (2026-12-20): "Calm the cage: ..." on Duck and three more cards was drawn unmarked: the matcher reads a word as it is written, and calm was written small alone.
it("a rule's word is marked where it opens a sentence too", () => {
  for (const t of terms.terms) for (const f of (t.forms ?? []).filter((x) => /^[a-z][a-z ]*$/.test(x))) expect(findTerms(compiled, `Then. ${f[0]!.toUpperCase()}${f.slice(1)} it.`)[0]?.term.id, f).toBe(t.id);
});

describe("the way from the page to the wiki", () => {
  const open = new Set(ask.pages.map((p) => p.id)), later = new Map(ask.later!.map((p) => [p.id, p.act]));
  afterEach(() => (forgetPages(), setInputKind("mouse", undefined)));

  // Regression (2026-12-22): a thing first met in the last act named no page at all. The file holds its page back until a run has come there, and the shell opens none it holds back.
  it("is there for each thing of the pack, open or held back until its act, and for none the pack lacks", () => {
    const last = Math.max(...game.content.acts.map((a) => a.act));
    for (const [id, d] of Object.entries(game.content.enemies)) expect([open.has(foePage(id)!), later.get(foePage(id)!)], id).toEqual(Math.min(...d.acts) === last ? [false, last] : [true, undefined]);
    expect(foePage("beast_nothing")).toBeNull();
    // The boss stop of each act names its boss's page.
    for (const a of game.content.acts) for (const b of bossesOf(a)) expect(((page) => open.has(page) || later.get(page) === a.act)(bossThing(game, game.content.cases[b.fallback])!), `act ${a.act}: ${b.fallback}`).toBe(true);
  });

  // Regression (2026-12-20): on a phone a thing's column carried no page and its popout no way to one, so a foe's page could be reached only by typing its name in the ask box.
  it("stands on each thing's column on a phone", () => {
    const f = foeFight(["moth", "guard", "moth"]), columns = tagged(pageOf(storeAt(f.s), "phone"), "data-column-of").filter((t) => t.v.startsWith("e"));
    expect(columns.map((t) => /data-thing="([^"]*)"/.exec(t.tag)?.[1])).toEqual(["moth", "guard", "moth"].map((k) => foePage(`beast_${k}`)));
  });

  // Regression (as asked, 2026-12-24): a Fight, a Hard fight, an Unknown and the Lockers all led to the page of the map.
  it("opens from a room's sign who the plan says waits there, else what such a room is, and an Unknown's own room once the plan shows it", async () => {
    const s = between(), o = see(s), boss = bossThing(game, lastCaseOf(game, o)), foes = Object.values(game.content.enemies).map(({ id, name, role }) => ({ id, name, act: 1, role, fights: [] }));
    await entriesRead({ stops, events, foes: foes as never });
    const ofKind = (kind: string) => (kind === UNKNOWN_STOP ? "s:unknown" : `s:${stops.find((x) => x.name === game.content.map!.kinds[kind]?.word)?.id}`);
    const goes = new Map(o.run.map!.stops.map((x) => [x.id as string, x.kind === LAST_STOP ? boss : x.kind === "hard" ? `e:${foes.find((f) => f.name === x.name)!.id}` : x.kind === "odd" && x.case !== undefined ? `v:${x.case}` : ofKind(x.kind)]));
    expect([boss === null, ["fight", UNKNOWN_STOP, "stores", "rest", "shop"].map(ofKind)]).toEqual([false, ["s:fight", "s:unknown", "s:lockers", "s:rest", "s:shop"]]);
    for (const [on, page] of drawn(s)) {
      const signs = tagged(page, "data-stop").filter((t) => t.tag.includes("data-stop-kind="));
      expect(new Set(signs.map((t) => /data-stop-kind="([^"]*)"/.exec(t.tag)![1])).size, on).toBeGreaterThan(5);
      for (const t of signs) expect([t.v, /data-thing="([^"]*)"/.exec(t.tag)?.[1]], on).toEqual([t.v, goes.get(t.v)]);
    }
  });

  it("opens the bonus's page from its sign in the fight", () => {
    expect(open.has("t:bonus")).toBe(true);
    for (const [on, page] of drawn(room("tenant", FIVE("duck")))) expect(tagged(page, "data-step").find((t) => t.v === "open")?.tag, on).toContain('data-thing="t:bonus"');
  });

  // Regression (2026-12-23): the deck's count at the top led to no page, and its words are all of the last boss.
  it("opens a cell's page from the watchers and the likes, the bag's from the deck's count, and Hard's from a new run's two settings", () => {
    // Drawn by the shell with no page of their own, so it asks the game by the title (packages/shell/src/ui/Tip.tsx `pageOfOpen`).
    setGameTerms(terms, client.words.title);
    setThingPages(client.wiki?.thingPage);
    expect(["Watching", "Likes", "Regular", "Hard", "Settings", "Hard fight", "Lean In Hard", "Take one"].map(thingPageNamed)).toEqual(["t:cell", "t:cell", "t:hard", "t:hard", null, null, null, null]);
    expect(["t:cell", "t:hard", "t:bag"].every((p) => open.has(p))).toBe(true);
    for (const over of [0, 3]) expect(tipPage(bagTip({ cards: 25 + over, free: 25, over }).title)).toBe("t:bag");
    const tips = tagged(inPage(storeAt(null), boxAt("desk"), createElement(NewRun)), "data-tip").filter((t) => ["Regular", "Hard"].includes(t.v));
    expect([tips.length, tips.some((t) => t.tag.includes("data-thing"))]).toEqual([2, false]);
  });

  // Regression (2026-12-22): a card held on a phone opens its sheet, which led to its words' pages and not to its own.
  it("is under the close mark of a card's sheet on a phone, a finger wide", () => {
    setInputKind("touch", undefined);
    const store = storeAt(frame("fight").save), o = see(frame("fight").save), card = encounterOf(o)!.hand[0]!, { size } = boxAt("phone");
    setPagesFile({ v: 1, game: "t", title: "T", build: "", pages: [{ id: `c:${card.card}`, kind: "card", title: card.name, text: "", links: [] }] });
    const sheet = inPage(store, boxAt("phone"), createElement(PhoneSheet, { size, card, uid: card.uid, o, close: () => {} } as never)), of = (control: string) => tagged(sheet, "data-control").filter((t) => t.v === control).map((t) => t.tag), [way] = of("card-page"), [close] = of("sheet-close");
    expect([of("card-page").length, way!.includes(`data-wiki-link="c:${card.card}"`)]).toEqual([1, true]);
    // Under the bar, whose map can be pulled up while a card is read (as asked, 2026-12-24).
    expect(px(tagged(sheet, "data-region").find((t) => t.v === "sheet")!.tag, "top")).toBe(BAR_H);
    expect([px(way!, "left"), px(way!, "top") >= px(close!, "top") + TAP, px(way!, "width") >= TAP, px(way!, "height") >= TAP]).toEqual([px(close!, "left"), true, true, true]);
  });
});

// Regression (2026-12-20): the first step rang the first card in the hand while it said "tap a card, then tap a thing to frighten it"; in 26 of 40 first fights that card took no thing, and
// doing as it said did nothing.
it("the lesson and the fight point at the cards that take a thing, and at no card that takes none", () => {
  const { s, hand } = foeFight(["moth"], ["put_up_bars", "duck", "surprise", "hello", "surprise"]);
  for (const [on, page] of drawn(s)) {
    const cards = tagged(page, "data-card-zone").filter((t) => t.v === "hand").map((t) => t.tag.includes(TAKES_THING));
    expect(page.split(TAKES_THING).length - 1, on).toBe(2);
    if (on === "phone") expect(cards).toEqual([false, false, true, false, true]);
    expect(cards, on).toHaveLength(hand.length);
  }
});

// Regression (2026-12-20): Creeped Out's Why read "WHY NOT? nothing plays it", the pack's fragment, where its card said "This card can't be played."
it("a refused play's Why opens on a never-played card's whole line, and on any other refusal's own reason", () => {
  expect(whyReason({ type: "junk", why: game.words?.junkRefused ?? "nothing plays it" })).toBe(deadLine({ type: "junk", why: null }).line);
  for (const why of ["it needs a target, and none can be aimed at now", "no card you played this turn is in your discard pile"]) expect(whyReason({ type: "attack", why })).toBe(why);
});

// Regression (2026-12-23): two changes met without a conflict and left the list reading a style that was gone, so the page fell as it opened; no test drew it on a phone.
it("his deck opens at the Shop's take-out on a phone, each of his cards in it with its words", () => {
  const store = storeOn(frame("shop-take-out")), o = store.getSnapshot().model.obs!, page = pageOf(store, "phone"), flat = (x: string) => x.replaceAll(/\s+/g, ""), deck = flat(words(page.slice(page.indexOf('data-region="take-out-deck"'))));
  for (const c of o.run.deck) expect(deck, c.name).toContain(flat(faceOf(c, c.uid, o).text));
});

// Regressions (2026-12-19, 12-24): the acts' tabs of a past video stood 40 px wide and each room of its plan was its own 28 by 18 px anchor; and the drawer's list, which gives up its foot
// rather than cut a thing with words of its own, took each room for one, and the plan stood wholly below its fold.
it("a past video opens on a phone with its acts by tabs a tap wide, its plan and what it shut in each read by one tap", () => {
  const store = storeOn(script().frames.find((f) => f.id === "video")!), box = boxAt("phone"), page = inPage(store, box, createElement(client.views.drawers[DRAWER.videos]!, { box, model: store.getSnapshot().model, send: () => {} } as never));
  const acts = tagged(page, "data-control").filter((t) => t.v.startsWith("sheet-")), [plan, ...more] = tagged(page, "data-past-plan-read"), [caught, ...others] = tagged(page, "data-past-caught-read");
  expect([acts.length > 1, acts.every((t) => px(t.tag, "min-width") >= TAP), more, others, px(caught!.tag, "min-height") >= TAP]).toEqual([true, true, [], [], true]);
  // What the plan draws takes no pointer and has no words of its own: the plan takes the tap.
  const drawing = page.slice(page.indexOf(plan!.tag) + plan!.tag.length, page.indexOf(caught!.tag));
  expect([/ data-tip="[^"]+"/.test(plan!.tag), drawing.startsWith('<div style="pointer-events:none">'), /data-tip=|data-thing=/.test(drawing)]).toEqual([true, true, false]);
});
