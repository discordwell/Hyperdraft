// What the beast gives the shell's in-game wiki (wiki.tsx, ../wiki/terms.ts): its terms marked where its pages draw
// them, never inside a thing's name; its cards' faces and their upgrades from the pack; the first fight's guide, each
// step done by the player's own act and aimed at a control both forms draw; a status's tooltip ending on one stop.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/wiki.test.tsx

import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, ActionKey as CoreKey, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossesOf, cardTextAt, cloneState, goldText, legalActions, newRun, relicText, seed, step, topTier } from "../../../../packages/core/src/index.ts";
import type { DesignBox, GameShape, TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { NewRun } from "../../../../packages/shell/src/app/NewRun.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { compileTerms, findTerms } from "../../../../packages/wiki/src/registry.ts";
import { playerSaid } from "../../../../packages/wiki/src/said.ts";
import { shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { parseAskFile } from "../../../../packages/shell/src/wiki/ask.ts";
import { forgetPages, setGameTerms, setThingPages, thingPageNamed } from "../../../../packages/shell/src/wiki/pages.ts";
import { questionAsked } from "../../../../packages/shell/src/wiki/questions.ts";
import { termPages } from "../../../../packages/shell/src/wiki/pages.ts";
import { answerLocal } from "../../../../packages/shell/src/wiki/search.ts";
import { stepAt, targetOf } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { thingDataOf } from "../../mechanics/cage/data.ts";
import { ownMoves } from "../../test/helpers/foe-fight.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { T, terms } from "../../wiki/terms.ts";
import { bagTip } from "../bag.tsx";
import { likes, watching } from "../dress.tsx";
import { lastCaseOf } from "../behind.ts";
import { engine } from "../engine.tsx";
import { glyphs } from "../glyphs.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { CONTROL, TAKES_THING } from "../shape.tsx";
import { statusLine } from "../table.tsx";
import { asksWhy, deadLine, whyReason } from "../fight.tsx";
import { bossThing, mapGlyphs } from "../grid.tsx";
import { PALETTE } from "../skin.tsx";
import { cardFace, foePage, tipPage, tutorial, upgradesFor, upgradesOf } from "../wiki.tsx";

const compiled = compileTerms(terms, client.words.title);

/** The moths' room with a starter-like hand, his health full. */
function moths(): GameState {
  const deck = ["surprise", "surprise", "surprise", "put_up_bars", "duck", "hello", "surprise", "put_up_bars", "duck", "surprise"].map((k) => ({ card: kindId(k as never), upgraded: false }));
  return encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
}

function page(state: GameState, size: { readonly w: number; readonly h: number }, form?: "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  const b = form === undefined ? boxFor(size) : boxFor(size, form);
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
}

const termsIn = (markup: string): Set<string> => new Set([...markup.matchAll(/data-term="([^"]+)"/g)].map((m) => m[1]!));

describe("the beast's terms where its pages draw them", () => {
  it("the client hands the shell the game's terms", () => {
    expect(client.words.terms).toBe(terms);
  });

  // The desk's hand shows each card's words; a phone's hand shows names, and a card picked there stands large with them.
  it("marks terms on the fight page", () => {
    const s = moths();
    for (const [size, form] of [[{ w: 1440, h: 900 }, undefined]] as const) {
      const marked = termsIn(page(s, size, form));
      expect(marked.size, `${size.w}x${size.h}`).toBeGreaterThan(0);
      for (const id of marked) expect(terms.terms.some((t) => t.id === id), id).toBe(true);
    }
  });

  it("finds every term in some sentence the game says (a card at a tier, a trophy, a status, a thing's trait), or in another term's page", () => {
    const tc = { game, combat: null };
    const said = [
      ...Object.values(game.content.cards).flatMap((d) => Array.from({ length: topTier(game) + 1 }, (_, t) => cardTextAt(tc, d, t))),
      ...Object.values(game.content.relics).map((d) => relicText(tc, d)),
      ...(game.statuses ?? []).map((d) => d.note ?? ""),
      ...Object.values(game.content.enemies).flatMap((d) => (d.traits ?? []).flatMap((x) => [x.name, x.says])),
      ...terms.terms.flatMap((t) => t.page),
    ];
    const found = new Set(said.flatMap((x) => findTerms(compiled, x).map((h) => h.term.id)));
    expect(terms.terms.map((t) => t.id).filter((id) => !found.has(id))).toEqual([]);
  });

  // Regression (beast-wiki verify r1, 2026-12-20): "Calm the cage: ..." on Duck, Hold Still, Bump in the Night and Quiet
  // on Set!, and the rule's "Calming the cage takes it off", were drawn unmarked: calm's only form was lower case, and the
  // matcher reads case as written. The same class for every term: a rule word that opens a sentence is still the word.
  it("marks a term's word at the start of a sentence of the game's rules text, as it does mid-sentence", () => {
    const names = (terms.names ?? []).filter((n) => n.trim() !== "").map((n) => new RegExp(`(?<![\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, "g"));
    const missed: string[] = [];
    for (const s of playerSaid(game).filter((x) => x.ref !== null)) {
      const hits = findTerms(compiled, s.text);
      const named = names.flatMap((r) => [...s.text.matchAll(r)].map((m) => [m.index, m.index + m[0].length] as const));
      for (const t of terms.terms)
        for (const f of t.forms ?? [t.name])
          for (const m of s.text.matchAll(new RegExp(`(?:^|(?<=[.!?:]\\s))(?:${f})(?![\\w-])`, "gi"))) {
            const [a, b] = [m.index, m.index + m[0].length];
            if (hits.some((h) => h.start <= a && h.end >= b) || named.some(([x, y]) => x <= a && y >= b)) continue;
            missed.push(`${s.where}: "${m[0]}" (${t.id})`);
          }
    }
    expect(missed).toEqual([]);
  });

  // Regression (2026-12-21): asked "what does a Hard fight pay?", the wiki said it does not cover it: no page named it.
  it("says on prize money's page what a Hard fight and an act's boss pay on top of the cells", () => {
    const page = terms.terms.find((t) => t.id === "prize-money")!.page.join(" ");
    const { elite, boss } = game.content.economy.gold;
    expect(page).toContain(`On top of the cells, a Hard fight pays ${goldText(elite)}, and the boss of each act but the last ${goldText(boss)}.`);
  });

  it("never marks a term's word inside a thing's name: a card, a trophy, a foe", () => {
    const names = [...Object.values(game.content.cards), ...Object.values(game.content.relics), ...Object.values(game.content.enemies)].map((d) => d.name);
    expect(names.filter((n) => findTerms(compiled, n).length > 0)).toEqual([]);
    // Inside a sentence too: Lose Count is a card, never the Counted thing's count.
    expect(findTerms(compiled, "Play Lose Count on it.").map((h) => h.term.id)).toEqual([]);
  });
});

describe("the beast's cards in the wiki", () => {
  it("draws a card's face as the game's offers draw it, and none for an id the pack lacks", () => {
    const f = cardFace("beast_surprise");
    expect(f?.title).toBe("Surprise!");
    expect(f?.text).toBe(cardTextAt({ game, combat: null }, game.content.cards["beast_surprise" as keyof typeof game.content.cards]!, 0));
    expect(cardFace("beast_nothing")).toBeNull();
  });

  it("gives each card's upgrades as the cards they become, from the pack (LN528)", () => {
    const def = game.content.cards["beast_surprise" as keyof typeof game.content.cards]!;
    const up = upgradesOf("beast_surprise", false);
    expect(up.length).toBe(topTier(game));
    expect(up[0]!.text).toBe(cardTextAt({ game, combat: null }, def, 1));
    expect(up[0]!.upgraded).toBe(true);
    expect(upgradesOf("beast_surprise", topTier(game))).toEqual([]);
  });

  it("gives them by the shell's hook, from a face as the beast draws it (its pack id and tier) or by its name", () => {
    const base = cardFace("beast_surprise")!;
    expect(base).toMatchObject({ id: "beast_surprise", tier: 0 });
    expect(upgradesFor(base)?.map((f) => f.text)).toEqual(upgradesOf("beast_surprise", 0).map((f) => f.text));
    const named = { uid: 0, title: "Surprise!", text: "", kind: "", rarity: base.rarity, art: null, glyph: null, cost: null, upgraded: false };
    expect(upgradesFor(named)?.length).toBe(topTier(game));
    expect(upgradesFor({ ...named, title: "No Such Card" })).toBeNull();
  });
});

describe("the ask box, asked in a player's own words", () => {
  // Regression (Last Train's wiki, 2026-12-22): "How do I heal?" stood on its page and the box gave another answer to it.
  it("gives each question of the wiki's own its own answer, in every wording it lists, with the wiki file read and without", () => {
    const file = parseAskFile(JSON.parse(JSON.stringify(shellAskFile(game, "beast", client.words.title, terms))))!;
    for (const pages of [file.pages, termPages(terms)])
      for (const x of pages.flatMap((p) => p.questions ?? [])) for (const q of [x.q, ...(x.also ?? [])]) expect([q, questionAsked(q, pages, compiled)?.question.id]).toEqual([q, x.id]);
  });

  // Regression (2026-12-21): the first was refused by the site's ask and answered with Monster in the Vents by the page;
  // of thirty such questions the page's own search opened with the right page for three.
  it("opens with the page that answers each, the genre's words and a monster's among them", () => {
    const file = parseAskFile(JSON.parse(JSON.stringify(shellAskFile(game, "beast", client.words.title, terms))));
    const first = (q: string) => answerLocal(q, file, compiled);
    for (const [page, ...asked] of [
      ["t:cornered", "Why did the monster hit harder after it got out?", "Why does it hit harder after it escaped?", "Why is the creature stronger now?", "why did the thing do more damage after it got out of the cage"],
      ["t:burst", "What happens when a monster escapes?", "What happens if the cage breaks?"],
      ["t:fright", "How much health does a monster have?", "What are its hit points?"],
      ["u:cage.nerve", "How do I kill a monster?"],
      ["t:cage", "How do I catch a monster?", "How do I trap it?"],
      ["t:fright", "How do I scare a monster?", "How do I attack?"],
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
    ] as const)
      for (const q of asked) expect([q, first(q).pages[0], first(q).named], q).toEqual([q, page, true]);
    // A thing is answered with what it does. Regression (2026-12-22): "Nerve 8." was all of it.
    for (const [q, id] of [["What does the prisoner do?", "beast_moth"], ["How do I beat SCP 173?", "beast_scp_173"]] as const) for (const a of game.content.enemies[id as keyof typeof game.content.enemies]!.pattern.actions) expect(first(q).answer).toContain(`\n${a.name}: `);
    expect(first("How do I heal?").answer).toContain(`${game.content.economy.restHeal / 100}%`);
  });
});

describe("a thing's wiki page", () => {
  const file = shellAskFile(game, "beast", client.words.title, terms);
  const open = new Set(file.pages.map((p) => p.id));
  const later = new Map(file.later!.map((p) => [p.id, p.act]));

  // Regression (2026-12-22): a thing first met in the last act named no page at all, so a player in Act 3 had no way from
  // it to the wiki. The file holds its page back until a run has come there, and the shell opens none it holds back.
  it("is the page wiki/ask.json holds for each thing of the pack, open or held back until its act, and none for one the pack lacks", () => {
    const last = Math.max(...game.content.acts.map((a) => a.act));
    for (const [id, d] of Object.entries(game.content.enemies)) {
      const page = foePage(id)!;
      expect([open.has(page), later.get(page)], id).toEqual(Math.min(...d.acts) === last ? [false, last] : [true, undefined]);
    }
    expect(foePage("beast_nothing")).toBeNull();
    // The boss stop of each act names its boss's page.
    for (const a of game.content.acts) for (const b of bossesOf(a)) {
      const page = bossThing(game, game.content.cases[b.fallback])!;
      expect(open.has(page) || later.get(page) === a.act, `act ${a.act}: ${b.fallback}`).toBe(true);
    }
  });

  // Regression (beast-wiki verify r1, 2026-12-20): on a phone a thing's column carried no page and its popout no way to
  // one, so a foe's page could be reached only by typing its name in the ask box.
  it("stands on each thing's column on a phone, where its popout's More opens it", () => {
    const s = moths();
    const enemies = s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => e.enemy as string) : [];
    expect(enemies.length).toBeGreaterThan(0);
    for (const size of [{ w: 844, h: 390 }, { w: 932, h: 430 }, { w: 800, h: 360 }]) {
      const columns = [...page(s, size, "phone").matchAll(/<[^>]*data-column-of="(e[^"]*)"[^>]*>/g)].map((m) => m[0]);
      expect(columns.length, `${size.w}x${size.h}`).toBe(enemies.length);
      for (const tag of columns) expect(tag, `${size.w}x${size.h}`).toMatch(new RegExp(`data-thing="e:(${enemies.join("|")})"`));
    }
  });
});

/** A room's fight with these cards in hand, and with these played. */
function roomWith(key: string, deck: readonly KindKey[], plays: readonly (readonly [KindKey, number | null])[] = []): GameState {
  let s = encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 1);
  for (const [k, at] of plays) {
    const hand = s.screen.screen === "encounter" ? s.screen.enc.piles.hand : [];
    const legal = legalActions(game, s).find((l) => l.action.t === "play" && l.action.target === at && hand.some((h) => h.uid === (l.action as Extract<Action, { t: "play" }>).card && s.run.deck[h.uid]!.card === kindId(k)));
    if (legal === undefined) throw new Error(`${k} cannot be played at ${at}`);
    const r = step(game, s, legal.action, { events: false });
    if (!r.ok) throw new Error(`${k} was refused`);
    s = r.state;
  }
  return s;
}
/** The nerve and the push in the cage of a room's first thing, as its line has them. */
function lineOf(s: GameState): { readonly nerve: number; readonly push: number } {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { enemy: id, maxHp: nerve } = s.screen.enc.enemies[0]!;
  return { nerve, push: thingDataOf(game, id)!.push };
}
/** The fight with each thing on its own first move, where its room had it wind up as he came in. */
function onOwnMoves(state: GameState): GameState {
  const s = cloneState(state);
  if (s.screen.screen === "encounter") s.screen.enc.enemies.forEach(ownMoves);
  return s;
}
/** The act's map with the first room behind him: the page between two fights. */
function between(act = 1): GameState {
  const s = cloneState(newRun(game, { seed: seed(7), difficulty: "regular" }));
  const first = s.run.map!.stops.find((x) => x.row === 0)!;
  s.run.map!.at = first.id;
  s.run.map!.taken.push(first.id);
  s.run.act = act as GameState["run"]["act"];
  s.run.day = 2;
  s.run.closed.push(pieceCaseId({ key: "lockers" }));
  s.screen = { screen: "board" };
  return s;
}
const DESK = { w: 1440, h: 900 };
const HELD = { w: 844, h: 390 };
const drawnOn = (s: GameState): readonly (readonly [string, string])[] => [["a desk", page(s, DESK)], ["a phone", page(s, HELD, "phone")]];
const answerOf = (id: string): string => Object.values(QUESTIONS).flat().find((x) => x.id === id)!.a;
/** The sign over a thing, as the page draws it: its glyph's name, its number and how many times. */
function signOver(markup: string, fig: string): { readonly glyph: string | undefined; readonly n: string | undefined; readonly times: string | undefined; readonly said: string } {
  const at = markup.indexOf(`data-intent-of="${fig}"`);
  if (at < 0) throw new Error(`no sign over ${fig}`);
  const tag = /<span[^>]*data-chip-glyph="[^>]*>/.exec(markup.slice(at))![0];
  const attr = (n: string) => new RegExp(`${n}="([^"]*)"`).exec(tag)?.[1];
  const after = markup.slice(at + markup.slice(at).indexOf(tag));
  return { glyph: attr("data-chip-glyph"), n: attr("data-chip-n"), times: attr("data-chip-times"), said: after.slice(0, after.indexOf("</div>")).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "") };
}
const FIVE = (k: KindKey): KindKey[] => Array.from({ length: 5 }, () => k);

/** The signs over a thing as they were drawn when the wiki's words of them were last read. */
const DIGESTS = { hit: "061ae4e8", winds: "098c77fe", lost: "ca8fc496", mend: "97f28cd8", cut: "15b8886d", call: "220abce3", unread: "737676e6" };

// The client's half of the answers that say what a sign means (wiki/questions.ts): what the page draws for it. What the
// thing then does, test/wiki-questions.test.ts plays, by the same question's id.
describe("the signs the answers name, as the pages draw them", () => {
  // Regression (2026-12-23): the hit's, the wind-up's and three more signs were drawn anew, and the wiki went on for a day
  // with "a spiky mark", "an hourglass" and "an arrow going up". A sign drawn anew fails here until its words are read again.
  it("are the signs as they are drawn now", () => {
    const drawn = (name: keyof typeof glyphs): string => createHash("sha1").update(glyphs[name].svg).digest("hex").slice(0, 8);
    const signs = ["hit", "winds", "lost", "mend", "cut", "call", "unread"] as const;
    expect(Object.fromEntries(signs.map((n) => [n, drawn(n)])), "read what t:intent and its questions say of the sign that changed (wiki/terms.ts, wiki/questions.ts), then set its digest here").toEqual(DIGESTS);
    // The hit's, the wind-up's and the lost move's are one fist: whole, in outline, struck through.
    const fist = (name: "hit" | "winds" | "lost"): string | undefined => / d="([^"]+)"/.exec(glyphs[name].svg)?.[1];
    expect([fist("winds"), fist("lost")]).toEqual([fist("hit"), fist("hit")]);
    const page = terms.terms.find((t) => t.id === T.intent)!.page.join(" ");
    expect(answerOf("next-move")).toContain("A fist with a number is a hit");
    expect(answerOf("winds-up")).toContain("the number beside the hollow fist");
    for (const said of ["two bars with a cross between them cut", "a burst with an arrow down takes that much Fright off", "a fist struck through is a move lost"]) expect(page).toContain(said);
  });

  it("next-move: a hit's fist has its number, and 2×4 is what two hits of 4 say", () => {
    for (const [on, markup] of drawnOn(onOwnMoves(roomWith("third_chair", FIVE("put_up_bars"))))) {
      expect(signOver(markup, "e2"), on).toEqual({ glyph: "hit", n: "4", times: "2", said: "2×4" });
      expect(signOver(markup, "e3"), on).toEqual({ glyph: "hit", n: "5", times: "1", said: "5" });
    }
    expect(answerOf("next-move")).toContain("2×4 is two hits of 4");
  });

  it("winds-up: the hollow fist has beside it what the thing then hits for on the next turn", () => {
    const s = roomWith("showers", FIVE("put_up_bars"));
    const r = step(game, s, legalActions(game, s).find((l) => l.key === ("endTurn:press" as CoreKey))!.action, { events: false });
    if (!r.ok) throw new Error("the turn did not end");
    const next = drawnOn(r.state);
    drawnOn(s).forEach(([on, markup], i) => {
      // The second D-Class: the first shoves on turn one, and the captain strikes a turn later.
      for (const e of ["e2"]) {
        const [now, then] = [signOver(markup, e), signOver(next[i]![1], e)];
        expect([now.glyph, then.glyph], `${on}, ${e}`).toEqual(["winds", "hit"]);
        expect(now.n, `${on}, ${e}`).toBe(then.n);
      }
    });
  });

  it("call-sign: the door with an arrow is over the thing that calls one in, and over no other", () => {
    for (const [on, markup] of drawnOn(roomWith("room_1048", FIVE("put_up_bars")))) expect([signOver(markup, "e1").glyph, signOver(markup, "e2").glyph], on).toEqual(["call", "hit"]);
    expect(glyphs.call.title).toBe("Calls one in");
  });

  it("hiding-mark: the question mark is over a hiding thing until a card is aimed at it", () => {
    // The Researcher, third among the crates, hides as they come in.
    for (const [on, markup] of drawnOn(onOwnMoves(roomWith("crates", FIVE("under_bed"))))) expect(signOver(markup, "e3").glyph, on).toBe("unread");
    for (const [on, markup] of drawnOn(onOwnMoves(roomWith("crates", FIVE("under_bed"), [["under_bed", 3]])))) expect(signOver(markup, "e3").glyph, on).toBe("hit");
  });

  it("the intent's page: two bars with a cross are a cut of so many bars", () => {
    const s = roomWith("a2_rot", FIVE("duck"));
    const r = step(game, s, legalActions(game, s).find((l) => l.key === ("endTurn:press" as CoreKey))!.action, { events: false });
    if (!r.ok) throw new Error("the turn did not end");
    const cuts = [...page(r.state, DESK).matchAll(/data-chip-glyph="cut"[^>]*data-chip-n="(\d+)"|data-chip-n="(\d+)"[^>]*data-chip-glyph="cut"/g)].map((m) => m[1] ?? m[2]);
    expect(cuts).toEqual(["3"]);
  });

  it("nerve-numbers: the line gives Fright, then where it breaks, and the arrow at a wall the push", () => {
    const plays = [["surprise", 1], ["hello", null]] as const;
    const deck = ["surprise", "hello", "duck", "duck", "duck"] as const;
    for (const room of ["room_096", "guards"]) {
      const s = roomWith(room, deck, plays);
      const { nerve, push } = lineOf(s);
      for (const [on, markup] of drawnOn(s)) {
        const line = markup.slice(markup.indexOf('data-thing-line="e1"'));
        const at = (x: string) => line.indexOf(x);
        const said = `${room}, ${on}`;
        expect(at('data-value-of="fright:e1">10<'), said).toBeGreaterThan(0);
        expect(at(`data-value-of="nerve:e1">${nerve}<`), said).toBeGreaterThan(at('data-value-of="fright:e1">10<'));
        expect(at(`data-value-of="push:e1">${push}<`), said).toBeGreaterThan(0);
        expect(line.slice(0, at('data-value-of="push:e1"')), said).toContain('data-glyph="push"');
      }
    }
    expect(answerOf("nerve-numbers")).toContain("at 10/34 it takes 24 more");
  });

  it("views: the eye and the thumb at the top count what he has shut in cells, more for each, and wait while he fights", () => {
    for (const [on, markup] of drawnOn(moths())) expect(markup, on).not.toMatch(/data-tip="(?:Watching|Likes|Subscribed|Your channel)"/);
    for (const n of [0, 1, 5]) expect([watching(n + 1) > watching(n), likes(n + 1) > likes(n)]).toEqual([true, true]);
  });

  it("hold-or-burst: under Hold Door stands the health it takes, under End Turn the health its hits take if the cage bursts", () => {
    // A moth pushing 8 on no bars: held, 16 health; burst, its Shove for 6.
    for (const [on, markup] of drawnOn(roomWith("tenant", ["surprise", "surprise", "duck", "duck", "duck"], [["surprise", 1], ["surprise", 1]]))) {
      const under = (payload: string): string => {
        const from = markup.slice(markup.indexOf(`data-end-under="${payload}"`));
        return from.slice(0, 4000).replace(/<svg[\s\S]*?<\/svg>/g, "");
      };
      expect(under("hold"), on).toMatch(/−(<[^>]*>)*16</);
      expect(under("press"), on).toMatch(/data-costs="press"[\s\S]*?−(<[^>]*>)*6</);
    }
  });

  it("red-ring, upgrade and the map's page: each room's mark is the sign the words give it", () => {
    const marks = { fight: "fight", hard: "hard", odd: "unknown", stores: "stores", rest: "rest", shop: "shop", [LAST_STOP]: "boss" };
    for (const act of [1, 2]) expect(mapGlyphs(game, act), `act ${act}`).toMatchObject(marks);
    // The last act's boss stands behind another sign, so the page gives the stairs to the first two alone.
    expect(mapGlyphs(game, 3)[LAST_STOP]).not.toBe("boss");
    // The ring is red, the one red mark among them, round the plain fight's own cross.
    const red = Object.values(marks).filter((g) => glyphs[g as keyof typeof glyphs].svg.includes(PALETTE.greaseRed));
    expect(red).toEqual(["hard"]);
    expect(terms.terms.find((t) => t.id === "map")!.page.join(" ")).toContain("a cross in a red ring is a Hard fight");
    for (const [on, markup] of drawnOn(between())) expect(markup, on).toContain('data-stop-kind="hard"');
  });
});

describe("the popouts that open the run's own pages", () => {
  const held = new Set(shellAskFile(game, "beast", client.words.title, terms).pages.map((p) => p.id));

  it("opens the map's page from a room's sign, and Rest's, the Shop's and the boss's own from theirs", () => {
    expect(held.has("t:map")).toBe(true);
    const boss = bossThing(game, lastCaseOf(game, engine.observe(between() as BeastState)));
    expect(boss).not.toBeNull();
    const own: Readonly<Record<string, string>> = { rest: "t:rest", shop: "t:shop", [LAST_STOP]: boss! };
    for (const [on, markup] of drawnOn(between())) {
      const stops = [...markup.matchAll(/<[^>]*data-stop-kind="([^"]+)"[^>]*>/g)].map((m) => [m[1]!, /data-thing="([^"]*)"/.exec(m[0])?.[1]] as const);
      expect(new Set(stops.map(([kind]) => kind)).size, on).toBeGreaterThan(5);
      for (const [kind, to] of stops) expect(to, `${kind} on ${on}`).toBe(own[kind] ?? "t:map");
    }
  });

  it("opens the bonus's page from its sign in the fight", () => {
    expect(held.has("t:bonus")).toBe(true);
    for (const [on, markup] of drawnOn(roomWith("tenant", FIVE("duck")))) expect(/<[^>]*data-step="open"[^>]*>/.exec(markup)?.[0], on).toContain('data-thing="t:bonus"');
  });

  it("opens a cell's page from the watchers and the likes, and Hard's from a new run's two settings", () => {
    // Drawn by the shell with no page of their own, so it asks the game by the title (packages/shell/src/ui/Tip.tsx `pageOfOpen`).
    setGameTerms(terms, client.words.title);
    setThingPages(client.wiki?.thingPage);
    try {
      expect(["Watching", "Likes", "Regular", "Hard"].map(thingPageNamed)).toEqual(["t:cell", "t:cell", "t:hard", "t:hard"]);
      expect(["Settings", "Hard fight", "Lean In Hard", "Take one"].map(thingPageNamed)).toEqual([null, null, null, null]);
    } finally {
      forgetPages();
    }
    expect(["t:cell", "t:hard"].every((p) => held.has(p))).toBe(true);
    // Regression (2026-12-23): the deck's count at the top led to no page, and its words are all of the last boss.
    for (const over of [0, 3]) expect(tipPage(bagTip({ cards: 25 + over, free: 25, over }).title)).toBe("t:bag");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const setup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(NewRun)));
    for (const tip of ["Regular", "Hard"]) expect(new RegExp(`<[^>]*data-tip="${tip}"[^>]*>`).exec(setup)?.[0], tip).not.toContain("data-thing");
    expect(tipPage("Hard fight")).toBeNull();
  });
});

describe("the first fight's guide", () => {
  type Seen = TutorialSeen<Shape>;
  /** The moths' fight on a page, its hand the cards given, and what the guide says at each moment of it. */
  function guided(first: readonly KindKey[]) {
    const state = moths();
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    const { hand } = state.screen.enc.piles;
    const deck = state.run.deck as Record<number, { card: string }>;
    first.forEach((k, i) => void (deck[hand[i]!.uid as unknown as number]!.card = kindId(k) as string));
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
    let at = 0;
    const seen = (input: Seen["input"] = "mouse"): Seen => ({ model: store.getSnapshot().model as Seen["model"], obs: store.getSnapshot().obs as Seen["obs"], page: "encounter" as never, step: store.lastStep() as Seen["step"], input });
    const act = (is: (a: Action) => boolean) => store.send({ kind: "act", key: store.getSnapshot().model!.legal.find((l) => is(l.action as Action))!.key });
    return {
      pick: (i: number) => store.send({ kind: "local", msg: { t: "aim", card: hand[i]!.uid as unknown as number } }),
      play: (i: number) => act((a) => a.t === "play" && a.card === hand[i]!.uid),
      endTurn: () => act((a) => a.t === "endTurn" && (a as { readonly payload?: unknown }).payload === "press"),
      uid: (i: number) => hand[i]!.uid as unknown as number,
      /** Each card of the hand as this fight's page draws it: its tag, by its uid. */
      cards: (size: { readonly w: number; readonly h: number }, form?: "phone"): readonly string[] => {
        const b = form === undefined ? boxFor(size) : boxFor(size, form);
        if (!b.ok) throw new Error("no box");
        const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
        return [...markup.matchAll(/<[^>]*data-card-zone="hand"[^>]*>/g)].map((m) => m[0]);
      },
      /** What the step last said points at. */
      rings: () => targetOf(tutorial[at]!, seen()),
      /** The step the guide is at and its words; null for a step that waits unshown, "done" once every step is. */
      says: (input?: Seen["input"]) => {
        const now = seen(input);
        at = stepAt(tutorial, at, now);
        const step = tutorial[at];
        if (step === undefined) return "done";
        return step.when !== undefined && !step.when(now) ? null : `${step.id}: ${step.says(now)}`;
      },
    };
  }

  // The owner, 2026-12-22 (BRIEF 5.99): the odd rule is said with its number before the first choice it touches.
  it("says each odd rule once, with its number, as it first matters", () => {
    const g = guided(["surprise", "put_up_bars", "surprise", "duck", "hello"]);
    expect(g.says()).toBe("free: All 5 cards are free to play. Click one, then what lights up.");
    g.pick(0);
    expect(g.says()).toBe("noise: Loud 1: the noise frightens everything else by 1, in the cage too.");
    g.play(0);
    expect(g.says(), "it stays while the marks it left are new").toContain("noise: Loud 1");
    g.play(1);
    expect(g.says()).toBe("run: Frighten a thing until it breaks, and it runs into your cage.");
    g.play(2);
    expect(g.says()).toMatch(/^door: When you end the turn, what is in the cage pushes \d+\. (Put up \d+ more bars? to shut it in|Your 6 bars hold, and the door shuts)\.$/);
    g.endTurn();
    expect(g.says()).toBe("done");
  });

  // Regression (a fresh player on Hard, 2026-12-22, shot 0024): the words said "Put up 8 bars", and the ring stood round
  // END TURN.
  it("rings a card that puts up bars while the cage lacks some, the cage with no such card, and END TURN once the bars hold", () => {
    const end = `[data-control="${CONTROL.endTurn}"]`;
    const g = guided(["surprise", "surprise", "put_up_bars", "put_up_bars", "put_up_bars"]);
    g.play(0);
    g.play(1);
    expect(g.says()).toMatch(/^door: .* Put up \d+ bars? to shut it in\.$/);
    expect(g.rings()).toBe(`[data-card-zone="hand"][data-card-uid="${g.uid(2)}"]`);
    for (const [size, form] of [[{ w: 1440, h: 900 }, undefined], [{ w: 844, h: 390 }, "phone"]] as const) {
      expect(g.cards(size, form).filter((x) => x.includes(`data-card-uid="${g.uid(2)}"`)), `${size.w}x${size.h}`).toHaveLength(1);
    }
    for (const i of [2, 3, 4]) g.play(i);
    expect(g.says()).toMatch(/^door: .* Your \d+ bars hold, and the door shuts\.$/);
    expect(g.rings()).toBe(end);
    const none = guided(["surprise", "surprise", "surprise", "duck", "duck"]);
    none.play(0);
    none.play(1);
    expect(none.says()).toMatch(/^door: .* Put up \d+ bars? to shut it in\.$/);
    expect(none.rings()).toBe("[data-open-cage]");
  });

  it("says the noise after a Loud card was dragged out unpicked, and waits for one while only quiet cards are played", () => {
    const g = guided(["put_up_bars", "duck", "hello", "surprise", "surprise"]);
    g.play(0);
    g.play(1);
    expect(g.says()).toBeNull();
    g.play(2);
    expect(g.says()).toBe("noise: Loud 2: the noise frightens everything else by 2, in the cage too.");
  });

  // Regression (the owner, 2026-12-22): the first words stood on the numbers of two of the three things. Every part they
  // speak about is drawn under the name they keep clear of; where they then stand: test/wide.test.tsx.
  it("keeps clear of every thing, every plate and the cage's count, by the names the page draws them under", () => {
    const drawn = page(moths(), DESK);
    const names = (attr: string): string[] => [...drawn.matchAll(new RegExp(`${attr}="([^"]*)"`, "g"))].map((m) => m[1]!);
    for (const fig of ["e1", "e2", "e3"]) for (const attr of ["data-figure-tip", "data-plate-of", "data-intent-of"]) expect(names(attr), attr).toContain(fig);
    expect(names("data-plate-of")).toContain("hero");
    expect(names("data-region")).toContain("cage");
    expect(names("data-open-cage")).toHaveLength(1);
    expect(names("data-pile-count")).toHaveLength(3);
    for (const s of tutorial) for (const part of ["[data-open-cage]", "[data-figure-tip]", "[data-plate-of]", "[data-intent-of]", '[data-region="cage"]', "[data-pile-count]"]) expect(s.clear, s.id).toContain(part);
  });

  // The owner, 2026-12-22 (BRIEF 5.99): every card is free, and "a short reminder stays by the button".
  it("counts by END TURN the cards still free to play, in every fight and on both forms, and says nothing once there are none", () => {
    const s = moths();
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const { piles } = s.screen.enc;
    const whole = piles.hand;
    for (const n of [5, 1, 0]) {
      piles.hand = whole.slice(0, n);
      for (const [size, form] of [[{ w: 1728, h: 934 }, undefined], [{ w: 712, h: 300 }, "phone"]] as const) {
        const said = /data-free-cards="[^>]*>(.*?)FREE/.exec(page(s, size, form))?.[1]?.replace(/<[^>]*>/g, "") ?? null;
        expect(said, `${size.w}x${size.h} with ${n}`).toBe(n === 0 ? null : n === 1 ? "1 " : "ALL 5 ");
      }
    }
  });

  it("says how to play a card by the input in use", () => {
    const g = guided(["surprise", "surprise", "duck", "put_up_bars", "hello"]);
    const said = (["touch", "mouse", "keys"] as const).map((i) => g.says(i));
    expect(said[0]).toMatch(/[Tt]ap/);
    expect(said[1]).not.toMatch(/[Tt]ap/);
    expect(new Set(said).size).toBe(3);
  });

  it("aims at what both forms draw on the first fight: a hand card, the cage and END TURN", () => {
    const s = moths();
    for (const [size, form] of [[{ w: 1440, h: 900 }, undefined], [{ w: 844, h: 390 }, "phone"], [{ w: 932, h: 430 }, "phone"], [{ w: 800, h: 360 }, "phone"]] as const) {
      const markup = page(s, size, form);
      expect(markup, `${size.w}x${size.h} hand`).toContain('data-card-zone="hand"');
      expect(markup, `${size.w}x${size.h} end turn`).toContain('data-control="end-turn"');
      expect(markup, `${size.w}x${size.h} cage`).toContain("data-open-cage=");
    }
  });

  // Regression (beast-wiki verify r1, 2026-12-20): the first step rang the first card in the hand while it said "tap a
  // card, then tap a thing to frighten it"; in 26 of 40 first fights that card was Put Up Bars, Duck or Hello,
  // Everybody!, which take no thing, and doing as it said did nothing.
  it("rings a card that takes a thing, never a card first in the hand that takes none", () => {
    const s = moths();
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const hand = s.screen.enc.piles.hand;
    const deck = s.run.deck;
    const aims = (h: { readonly uid: keyof typeof deck }) => deck[h.uid]?.card === kindId("surprise");
    // The hand as most first fights deal it: a card that takes no thing first.
    hand.sort((a, b) => Number(aims(a)) - Number(aims(b)));
    expect(aims(hand[0]!)).toBe(false);
    expect(hand.some(aims)).toBe(true);
    expect(tutorial[0]!.at).toContain(TAKES_THING);
    for (const [size, form] of [[{ w: 1440, h: 900 }, undefined], [{ w: 844, h: 390 }, "phone"], [{ w: 932, h: 430 }, "phone"], [{ w: 800, h: 360 }, "phone"]] as const) {
      const markup = page(s, size, form);
      expect([...markup.matchAll(new RegExp(TAKES_THING, "g"))].length, `${size.w}x${size.h}`).toBe(hand.filter(aims).length);
      if (form === "phone") {
        const tabs = [...markup.matchAll(/<button[^>]*data-card-zone="hand"[^>]*>/g)].map((m) => m[0]);
        expect(tabs[0], `${size.w}x${size.h} first tab`).not.toContain(TAKES_THING);
        for (const t of tabs.filter((x) => x.includes(TAKES_THING))) expect(t).toContain('aria-label="Surprise!"');
      }
    }
  });
});

describe("a refused play's Why", () => {
  // Regression (beast-wiki verify r1, 2026-12-20): Creeped Out's Why read "WHY NOT? nothing plays it", the pack's
  // fragment, where its card said "This card can't be played."
  it("opens on a never-played card's whole line, and on any other refusal's engine reason unchanged", () => {
    expect(whyReason({ type: "junk", why: game.words?.junkRefused ?? "nothing plays it" })).toBe(deadLine({ type: "junk", why: null }).line);
    expect(whyReason({ type: "attack", why: "it needs a target, and none can be aimed at now" })).toBe("it needs a target, and none can be aimed at now");
  });

  // Regression (a first fight by finger, 2026-12-23): WHY? stood beside the reason and opened a page that said it again.
  it("is offered only where the card's own line gives no reason", () => {
    for (const card of [{ type: "junk", why: null }, { type: "attack", why: "it needs a target, and none can be aimed at now" }] as const) expect(asksWhy(deadLine(card))).toBe(false);
    expect(asksWhy(deadLine({ type: "skill", why: "some rule of the room" }))).toBe(true);
  });
});

describe("a status's tooltip", () => {
  // Regression (the phone unit's second player, 2026-12-19): Starstruck's and Counted's words ended "..".
  it("ends on one stop", () => {
    for (const d of game.statuses ?? []) expect(statusLine(d.id), d.id).not.toMatch(/\.\.$/);
  });
});
