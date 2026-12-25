// The wiki in the game (KEPT.md B20, B31).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/wiki.test.tsx

import { createHash } from "node:crypto";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { type Action, bossesOf, type CardFaceView, cloneState, type ActionKey as CoreKey, type GameState, goldText, LAST_STOP, legalActions, newRun, seed, step, UNKNOWN_STOP } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { NewRun } from "../../../../packages/shell/src/app/NewRun.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { sendOf, Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { parseAskFile } from "../../../../packages/shell/src/wiki/ask.ts";
import { forgetPages, setGameTerms, setPagesFile, setThingPages, termPages, thingPageNamed } from "../../../../packages/shell/src/wiki/pages.ts";
import { questionAsked } from "../../../../packages/shell/src/wiki/questions.ts";
import { answerLocal } from "../../../../packages/shell/src/wiki/search.ts";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { entriesRead } from "../../../../packages/shell/test/helpers.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { compileTerms } from "../../../../packages/wiki/src/registry.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import { kindId, type KindKey } from "../../mechanics/cage/cards.ts";
import { thingDataOf } from "../../mechanics/cage/data.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { ownMoves } from "../../test/helpers/foe-fight.ts";
import { events, stops } from "../../wiki/events.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { T, terms } from "../../wiki/terms.ts";
import { bagTip } from "../bag.tsx";
import { lastCaseOf } from "../behind.ts";
import { likes, watching } from "../dress.tsx";
import { engine } from "../engine.tsx";
import { frames } from "../facts.tsx";
import { deadLine, whyReason } from "../fight.tsx";
import { glyphs } from "../glyphs.tsx";
import { bossThing, mapGlyphs } from "../grid.tsx";
import client from "../index.tsx";
import { PhoneSheet } from "../phone/parts.tsx";
import { BAR_H, TAP } from "../phone/rect.tsx";
import { type BeastObs, type BeastState, DRAWER, type Model, type Shape, TAKES_THING } from "../shape.tsx";
import { PALETTE } from "../skin.tsx";
import { encounterOf, faceOf } from "../table.tsx";
import { foePage, tipPage } from "../wiki.tsx";
import { script } from "./scripted.ts";

// What the beast gives the shell's in-game wiki (wiki.tsx, ../wiki/terms.ts): its terms marked where its pages draw
// them, never inside a thing's name; its cards' faces and their upgrades from the pack; what a lesson points at, drawn on
// both forms; a status's tooltip ending on one stop.
describe("the wiki", () => {
  const compiled = compileTerms(terms, client.words.title);

  /** The moths' room with a starter-like hand, his health full. */
  function moths(): GameState {
    const deck = ["surprise", "surprise", "surprise", "put_up_bars", "duck", "hello", "surprise", "put_up_bars", "duck", "surprise"].map((k) => ({ card: kindId(k as never), upgraded: false }));
    return encounterState(asItWas(game), { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
  }

  function page(state: GameState, size: { readonly w: number; readonly h: number }, form?: "phone"): string {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
    const b = form === undefined ? boxFor(size) : boxFor(size, form);
    if (!b.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box as DesignBox })));
  }

  describe("the beast's terms where its pages draw them", () => {
    // Regression (2026-12-21): asked "what does a Hard fight pay?", the wiki said it does not cover it: no page named it.
    it("says on prize money's page what a Hard fight and an act's boss pay on top of the cells", () => {
      const page = terms.terms.find((t) => t.id === "prize-money")!.page.join(" ");
      const { elite, boss } = game.content.economy.gold;
      expect(page).toContain(`On top of the cells, a Hard fight pays ${goldText(elite)}, and the boss of each act but the last ${goldText(boss)}.`);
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
    let s = encounterState(asItWas(game), { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 1);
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
        // The Fox Captain, behind a D-Class who shoves on turn one.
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

    afterEach(forgetPages);

    // Regression (as asked, 2026-12-24): a Fight, a Hard fight, an Unknown and the Lockers all led to the page of the map.
    it("opens from a room's sign who the plan says waits there, else what such a room is, and an Unknown's own room once the plan shows it", async () => {
      const s = between(), o = engine.observe(s as BeastState), boss = bossThing(game, lastCaseOf(game, o));
      expect(boss).not.toBeNull();
      const foes = Object.values(game.content.enemies).map(({ id, name, role }) => ({ id, name, act: 1, role, fights: [] }));
      await entriesRead({ stops, events, foes: foes as never });
      const seen = new Map(o.run.map!.stops.flatMap((x) => (x.kind === "odd" && x.case !== undefined ? [[x.id, `v:${x.case}`]] : [])));
      const hard = new Map(o.run.map!.stops.flatMap((x) => (x.kind === "hard" ? [[x.id, foes.find((f) => f.name === x.name)!.id]] : [])));
      expect(hard.size).toBeGreaterThan(0);
      const ofKind = (kind: string) => (kind === UNKNOWN_STOP ? "s:unknown" : `s:${stops.find((x) => x.name === game.content.map!.kinds[kind]?.word)?.id}`);
      expect(["fight", UNKNOWN_STOP, "stores", "rest", "shop"].map(ofKind)).toEqual(["s:fight", "s:unknown", "s:lockers", "s:rest", "s:shop"]);
      for (const [on, markup] of drawnOn(s)) {
        const signs = [...markup.matchAll(/<[^>]*data-stop="([^"]+)"[^>]*data-stop-kind="([^"]+)"[^>]*>/g)].map((m) => ({ id: m[1]!, kind: m[2]!, to: /data-thing="([^"]*)"/.exec(m[0])?.[1] }));
        expect(new Set(signs.map((x) => x.kind)).size, on).toBeGreaterThan(5);
        for (const { id, kind, to } of signs) expect(to, `${kind} on ${on}`).toBe(kind === LAST_STOP ? boss : kind === "hard" ? `e:${hard.get(id)}` : (seen.get(id) ?? ofKind(kind)));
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

  describe("what the lesson and the fight point at", () => {
    // Regression (beast-wiki verify r1, 2026-12-20): the first step rang the first card in the hand while it said "tap a
    // card, then tap a thing to frighten it"; in 26 of 40 first fights that card was Put Up Bars, Duck or Hello,
    // Everybody!, which take no thing, and doing as it said did nothing.
    it("marks the cards that take a thing, never a card first in the hand that takes none", () => {
      const s = moths();
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      const hand = s.screen.enc.piles.hand;
      const deck = s.run.deck;
      const aims = (h: { readonly uid: keyof typeof deck }) => deck[h.uid]?.card === kindId("surprise");
      // The hand as most first fights deal it: a card that takes no thing first.
      hand.sort((a, b) => Number(aims(a)) - Number(aims(b)));
      expect(aims(hand[0]!)).toBe(false);
      expect(hand.some(aims)).toBe(true);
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
  });
});

// What a finger reads on a phone (the YARD kit, beast stage 2, mender round 1, 2026-12-19): the beast-phone verifier's
describe("read on a phone", () => {
  afterEach(() => setInputKind("mouse", undefined));

  const PHONE: Size = { w: 844, h: 390 };

  let made: ReturnType<typeof script> | null = null;
  const record = (id: string) => {
    made ??= script(null);
    const f = made.frames.find((x) => x.id === id);
    if (f === undefined) throw new Error(`no frame ${id}`);
    return f;
  };

  function phoneBox(size: Size) {
    const b = boxFor(size, "phone");
    if (!b.ok || b.box.form !== "phone") throw new Error(`no phone box at ${size.w} by ${size.h}`);
    return b.box;
  }

  /** A store on the frame `id` as the shell places it (its save, its tags), under a finger. */
  function framed(id: string): Store<Shape> {
    setInputKind("touch", undefined);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    const f = record(id);
    if (f.save === null) store.toTitle();
    else store.loadFixture(f.save as never);
    store.settleNow();
    frames.place(f.tags, store.send);
    return store;
  }

  /** `el` (the page, as App gives it) drawn on a phone's box of `size` over `store`. */
  function drawn(store: Store<Shape>, size: Size, el?: (box: ReturnType<typeof phoneBox>) => ReactElement): string {
    const box = phoneBox(size);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, el?.(box) ?? createElement(Page, { box }))));
  }

  /** The game's drawer `name` drawn over `store` on a phone's box of `size`, as the shell's drawer layer draws it. */
  const drawer = (store: Store<Shape>, name: string, size: Size): string =>
    drawn(store, size, (box) => createElement(client.views.drawers[name]!, { box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) } as never));

  const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model as unknown as Model;

  /** The opening tags in markup that carry every attribute given (a value of null: the attribute at all). */
  const tagsWith = (markup: string, attrs: Readonly<Record<string, string | null>>): string[] =>
    [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => Object.entries(attrs).every(([k, v]) => (v === null ? new RegExp(` ${k}(=|[ >])`).test(t) : t.includes(`${k}="${v}"`))));
  const attr = (tag: string, k: string): string | null => new RegExp(` ${k}="([^"]*)"`).exec(tag)?.[1]?.replaceAll("&#x27;", "'").replaceAll("&amp;", "&") ?? null;
  const px = (tag: string, k: string): number => Number(new RegExp(`(?:^|[;"])${k}:(-?[\\d.]+)px`).exec(tag)?.[1]);
  /** The markup between the first `from` and the next `to` after it. */
  const between = (markup: string, from: string, to: string): string => {
    const a = markup.indexOf(from);
    if (a < 0) return "";
    const b = markup.indexOf(to, a + from.length);
    return markup.slice(a, b < 0 ? undefined : b);
  };

  describe("a card's sheet and the wiki", () => {
    afterEach(() => forgetPages());
    // Regression (LN496, 2026-12-22): a card held on a phone opens its sheet, which led to its words' pages and not to its own.
    it("gives the way to the card's own page under its close mark", () => {
      const store = framed("fight");
      const o = engine.observe(record("fight").save as never) as BeastObs;
      const card = (encounterOf(o)?.hand as unknown as readonly (CardFaceView & { readonly uid: number })[])[0]!;
      setPagesFile({ v: 1, game: "t", title: "T", build: "", pages: [{ id: `c:${card.card}`, kind: "card", title: card.name, text: "", links: [] }] });
      const sheet = drawn(store, PHONE, () => createElement(PhoneSheet, { size: PHONE, card, uid: card.uid, o, close: () => {} }));
      const way = tagsWith(sheet, { "data-control": "card-page", "data-wiki-link": `c:${card.card}` });
      expect(way).toHaveLength(1);
      // Under the bar, whose map can be pulled up while a card is read (as asked, 2026-12-24).
      expect(px(tagsWith(sheet, { "data-region": "sheet" })[0]!, "top")).toBe(BAR_H);
      const close = tagsWith(sheet, { "data-control": "sheet-close" })[0]!;
      expect(px(way[0]!, "left")).toBe(px(close, "left"));
      expect(px(way[0]!, "top")).toBeGreaterThanOrEqual(px(close, "top") + TAP);
      for (const side of ["width", "height"]) expect(px(way[0]!, side)).toBeGreaterThanOrEqual(TAP);
    });
  });

  describe("his deck opened at the Shop's take-out on a phone", () => {
    // Regression (2026-12-23): two changes met without a conflict and left the list reading a style that was gone, so the
    // page fell as it opened; no test drew it on a phone.
    it("opens, each of his cards in it with its words", () => {
      const store = framed("shop-take-out"), o = modelOf(store).obs!;
      const deck = between(drawn(store, PHONE), 'data-region="take-out-deck"', "data-take-out-side").replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ").replaceAll("&#x27;", "'");
      for (const c of o.run.deck) expect(deck, c.name).toContain(faceOf(c, c.uid, o).text);
    });
  });

  describe("a finger's size on the run bar, the videos and the ending", () => {
    // Fault 6 (the beast-phone verifier, r1): the videos drawer's act tabs stood 40 px wide and each room of a past plan
    // was its own 28 by 18 px anchor.
    it("opens a past video's acts by tabs a tap wide, and reads its plan and what it shut in each by one tap", () => {
      const markup = drawer(framed("video"), DRAWER.videos, PHONE);
      const acts = tagsWith(markup, { "data-control": null }).filter((t) => /data-control="sheet-\d"/.test(t));
      expect(acts.length).toBeGreaterThan(1);
      for (const t of acts) expect(px(t, "min-width"), attr(t, "data-control") ?? "").toBeGreaterThanOrEqual(TAP);
      const plan = tagsWith(markup, { "data-past-plan-read": null });
      expect(plan.length).toBe(1);
      expect(attr(plan[0]!, "data-tip")).toBeTruthy();
      // What the plan draws (each room, its marks, his chalk) takes no pointer: the plan takes the tap.
      const drawing = markup.slice(markup.indexOf(plan[0]!) + plan[0]!.length);
      expect(drawing).toMatch(/^<div style="pointer-events:none">/);
      const caught = tagsWith(markup, { "data-past-caught-read": null });
      // Nor has any of it words of its own. Regression (2026-12-24): the drawer's list, which gives up its foot rather than cut
      // a thing with words of its own, took each room for one and the plan stood wholly below its fold.
      expect(drawing.slice(0, drawing.indexOf(caught[0]!))).not.toMatch(/data-tip=|data-thing=/);
      expect(caught.length).toBe(1);
      expect(px(caught[0]!, "min-height")).toBeGreaterThanOrEqual(TAP);
    });
  });
});
