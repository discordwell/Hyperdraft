// What Last Train gives the shell's in-game wiki (wiki.tsx, ../wiki/terms.ts): its cards' faces and the cards they
// become, read from the pack; a page for everything on its screens with a meaning, each a page the ask file holds; its
// terms marked where the game says a rule and never in a line of the story; a refused card's Why with what the page
// shows and no more. Read on the frames of the game's facts, on a desk's box and a phone's.
// From yard/: node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/wiki.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LAST_STOP, cardTextAt, enemyId, relicText, topTier } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { compileTerms, findTerms } from "../../../../packages/wiki/src/registry.ts";
import { playerSaid } from "../../../../packages/wiki/src/said.ts";
import { askOwn, shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { game } from "../../content/index.ts";
import { wikiData } from "../../wiki/index.ts";
import { terms } from "../../wiki/terms.ts";
import { bossName, stopSaid } from "../chart.tsx";
import { parseAskFile } from "../../../../packages/shell/src/wiki/ask.ts";
import { questionAsked } from "../../../../packages/shell/src/wiki/questions.ts";
import { answerLocal } from "../../../../packages/shell/src/wiki/search.ts";
import { PageView } from "../../../../packages/shell/src/wiki/Panel.tsx";
import { termPages } from "../../../../packages/shell/src/wiki/pages.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { faceOf, pageObs } from "../shape.tsx";
import type { HandCard } from "../table.tsx";
import { encounterOf, laysOf, playsOf, presentedHand } from "../table.tsx";
import { cardFace, foePage, foeSigns, refusal, thingPage, trophyPage, upgradesFor, why } from "../wiki.tsx";
import { PHONES, attr, drawnAt, esc, onPhone, scripted } from "./page-at.tsx";

const compiled = compileTerms(terms, client.words.title);
const ask = shellAskFile(game, "last-train", client.words.title, terms, askOwn(wikiData));
/** Every page the file has: open from the start, or once a run has come far enough. */
const held = new Set([ask.pages, ask.later ?? [], ask.met ?? []].flat().map((p) => p.id));
const cards = Object.values(game.content.cards);
const at = { game, combat: null };
const plain = (x: string): string => x.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Every page of the facts' frames once, on a desk and on a phone (a blow's frames draw the page its fight does). */
const PAGES = scripted
  .filter((f) => !f.id.includes("-blow-"))
  .flatMap((f) => [
    { where: `${f.id} on a desk`, form: "desk" as const, drawn: drawnAt(f.id, { w: 1440, h: 900 }, "desk") },
    { where: `${f.id} on a phone`, form: "phone" as const, drawn: onPhone(f.id, PHONES[1]!, "touch") },
  ]);

/** Each tooltip's anchor on a page: its title, its line and the page its anchor or its title names, as ui/Tip.tsx `pageOfOpen` reads them. */
function tipsOf(markup: string): { readonly title: string; readonly line: string; readonly page: string | null }[] {
  return [...markup.matchAll(/<[a-z][^>]* data-tip="[^>]*>/g)].map(([tag]) => {
    const title = plain(attr(tag, "data-tip") ?? "");
    const term = attr(tag, "data-term") ?? attr(tag, "data-term-of");
    return { title, line: plain(attr(tag, "data-tip-line") ?? ""), page: attr(tag, "data-thing") ?? (term === undefined ? thingPage(title) : `t:${term}`) };
  });
}

describe("the cards in the wiki", () => {
  it("are drawn as an offer draws them, and none for an id the pack lacks", () => {
    for (const d of cards) expect(cardFace(d.id as string), d.name).toMatchObject({ id: d.id, tier: 0, title: d.name, text: cardTextAt(at, d, 0), art: `card/${d.id}` });
    expect(cardFace("no_such_card")).toBeNull();
  });

  it("show each card they can be made into, equal to the pack's own better card (LN528)", () => {
    for (const d of cards) {
      const up = upgradesFor(cardFace(d.id as string)!)!;
      expect(up.length, d.name).toBe(d.type === "junk" ? 0 : topTier(game));
      up.forEach((f, i) => expect(f, d.name).toMatchObject({ id: d.id, tier: i + 1, upgraded: true, cost: d.type === "junk" ? null : d.upgraded.cost, text: cardTextAt(at, d, i + 1) }));
      if (up.length > 0) expect(upgradesFor(up.at(-1)!), `${d.name} at its top`).toEqual([]);
    }
    expect(upgradesFor({ ...cardFace("brace")!, id: "no_such_card" })).toBeNull();
  });

  it("are read from a face as the run's deck draws it", () => {
    const { model } = drawnAt("run-ways", { w: 1440, h: 900 }, "desk");
    const c = pageObs(model)!.inner.run.deck[0]!;
    expect(upgradesFor(faceOf(c))?.map((f) => f.tier)).toEqual(Array.from({ length: topTier(game) - c.tier }, (_, i) => c.tier + 1 + i));
  });

  // Regression (2026-12-22, found holding a tab in the built game on a phone): a card drawn small named its card to
  // nobody, so held it said neither its own words nor what it becomes (LN528).
  it("are named where a card is drawn small: a phone's tab, and a carriage on both forms", () => {
    const small = (markup: string, from: RegExp): (string | undefined)[] =>
      [...markup.matchAll(from)].map((m) => attr(/<span[^>]* data-card-small="[^>]*>/.exec(markup.slice(m.index))?.[0] ?? "", "data-card"));
    const phone = onPhone("fight-aboard", PHONES[1]!, "touch");
    const hand = presentedHand(phone.model)!.hand.map((c) => c.name);
    expect(hand.length).toBeGreaterThan(0);
    expect(small(phone.markup, /<span[^>]* data-tab="/g).map((x) => plain(x ?? ""))).toEqual(hand);
    const coupled = pageObs(phone.model)!.fight!.train.flatcars.flatMap((f) => (f.card === null ? [] : [f.card.name]));
    expect(coupled.length).toBeGreaterThan(0);
    for (const drawn of [phone, drawnAt("fight-aboard", { w: 1440, h: 900 }, "desk")]) expect(small(drawn.markup, /<span[^>]* data-card-zone="car:/g).map((x) => plain(x ?? ""))).toEqual(coupled);
  });
});

describe("a thing's wiki page", () => {
  it("is one the ask file holds for every foe and every fitting", () => {
    for (const id of Object.keys(game.content.enemies)) expect(held.has(foePage(id)!), id).toBe(true);
    expect(foePage("no_such_foe")).toBeNull();
    for (const id of Object.keys(game.content.relics)) expect(held.has(trophyPage(id)!), id).toBe(true);
    expect(trophyPage("no_such_fitting")).toBeNull();
  });

  it("is found by the words its tooltip opens with", () => {
    for (const [title, page] of [
      ["Carriage 3: empty", "t:carriage"],
      ["Carriage 2: destroyed", "t:carriage"],
      ["Put Brace on carriage 2", "c:brace"],
      ["Rides on carriage 2", "t:berth"],
      ["Hooked: Brace", "t:hook"],
      ["Money: 30", "t:money"],
      ["Highball: 2 energy", "t:highball"],
      ["Draw pile", "t:draw-pile"],
      ["End turn", "t:end-of-turn"],
      ["The lever", "t:end-of-turn"],
      ["Hits a carriage", "u:train.car-hit"],
      ["The Hangman Express", "e:hangman"],
      ["Cowbell costs 150", "r:brass_bell"],
      ["Unknown: you see what it is when you get there", "t:unknown"],
      ["Your deck, 12 cards", "t:deck"],
      ["Daisy", "t:health"],
      ["The Drovers", "e:drover"],
      ["Skip", null],
    ] as const)
      expect(thingPage(title), title).toBe(page);
  });

  /** The tooltips with no page of their own: a control that only moves the page on, a count the wiki has no page for. */
  const NO_PAGE = /^(Back|Go back|That's everything|Keep rolling|No\.|Close|Continue|Credits|Done|Leave|Leave it|Leave it by the switch, for free|Pick another card|Regular|Take it again|Rules|Settings|Skip|The Slag Run|Title|Tutorial|Undo|Wiki|CowTrain|CowTrans|Common|Uncommon|Rare|attack|skill|junk|The chart's key|Healed \d+|\d+ more|(?:Show|Hide) the details)$/;

  it("stands behind every tooltip on every page the game draws, but a control's that only moves the page on", () => {
    const lost = new Set<string>();
    for (const p of PAGES)
      for (const t of tipsOf(p.drawn.markup)) {
        if (t.page !== null) {
          if (!held.has(t.page)) lost.add(`${t.title}: ${t.page} is no page of the ask file (${p.where})`);
        } else if (!NO_PAGE.test(t.title)) lost.add(`${t.title}: no page (${p.where})`);
      }
    expect([...lost]).toEqual([]);
  });

  it("is reached from the boss drawn at the end of the map", () => {
    const waits = (act: number) => {
      const said = stopSaid({ kinds: {}, paths: [], stops: [{ id: "end", kind: LAST_STOP }] } as unknown as MapFacts, act, "end", "ahead", { marked: false, leaves: 0, taught: false });
      return [said.tip.title, said.page];
    };
    expect(waits(1)).toEqual(["The Hangman Express", "e:hangman"]);
    expect(waits(2)).toEqual(["The Company Town", "e:company_town"]);
    expect(waits(3)).toEqual([bossName(3), "e:devil"]);
    const { markup } = drawnAt("run-ways", { w: 1440, h: 900 }, "desk");
    // The run's own deal says which of the act's bosses that is.
    const ends = ["hangman", "riverboat_queen", "medicine_show"].flatMap((id) => tipsOf(markup).filter((t) => t.title.startsWith(game.content.enemies[enemyId(id)]!.name)).map((t) => [t.page, `e:${id}`]));
    expect(ends).toHaveLength(1);
    expect(ends[0]![0]).toBe(ends[0]![1]);
  });

  it("is the locomotive's, the caboose's and each foe's where they stand on the stage, on both forms", () => {
    for (const drawn of [drawnAt("fight-three-places", { w: 1440, h: 900 }, "desk"), onPhone("fight-three-places", PHONES[1]!, "touch")]) {
      const foes = encounterOf(pageObs(drawn.model))!.enemies;
      const said = [...drawn.markup.matchAll(/<span[^>]*data-figure-said="[^>]*>/g)].map((m) => [attr(m[0], "data-figure-said"), attr(m[0], "data-thing")]);
      expect(said).toEqual([["engine", "t:locomotive"], ["caboose", "t:caboose"], ...foes.map((e) => [`e${e.uid}`, `e:${e.enemy}`])]);
      const places = new Set(tipsOf(drawn.markup).flatMap((t) => /^A foe (ahead|alongside|aboard)\./.exec(t.line)?.[1] ?? []));
      expect(places).toEqual(new Set(["ahead", "alongside", "aboard"]));
    }
  });

  // Regression (a player's run on Hard, 2026-12-23): among foes whose press moves the sight, a press on the one it is on
  // opened that foe's page over the lever, which took the next pull.
  it("opens by no press on the foe the sight is on, while a press on another moves it there", () => {
    const { markup, model } = drawnAt("fight-three-places", { w: 1440, h: 900 }, "desk");
    const foes = encounterOf(pageObs(model))!.enemies;
    expect(foes.length).toBeGreaterThan(1);
    expect(markup.match(/data-control="aim-sight"/g)).toHaveLength(foes.length - 1);
    // Its figure and its plate, neither of them a button here: the press is held to be the anchor's own, and opens nothing.
    const still = [...markup.matchAll(/<(?:span|div)[^>]*data-tip-acts="true"[^>]*>/g)].map((m) => attr(m[0], "data-tip")).filter((name) => foes.some((e) => e.name === name));
    const [figure, plate] = still;
    expect([still.length, figure]).toEqual([2, plate]);
  });

  // A picked card's places are pressed there: nothing that only explains stands over them.
  it("gives way on the stage to a card picked up", () => {
    for (const drawn of [drawnAt("fight-aim", { w: 1440, h: 900 }, "desk"), onPhone("fight-aim", PHONES[1]!, "touch")]) expect(drawn.markup).not.toContain("data-figure-said");
  });
});

describe("a foe's page", () => {
  const file = parseAskFile(JSON.parse(JSON.stringify(ask)))!;
  const text = (id: string): string[] => [file.pages, file.later ?? [], file.met ?? []].flat().find((p) => p.id === id)!.text.split("\n");

  it("draws every move with a sign of its own, but a move that does nothing", () => {
    for (const d of Object.values(game.content.enemies))
      for (const m of foeSigns(d.id)) {
        const line = text(`e:${d.id}`).find((l) => l.startsWith(`${m.of}: `));
        expect(line, `${d.name}: ${m.of}`).toBeDefined();
        expect(m.signs.every((s) => s.glyph in client.glyphs && s.glyph !== "act"), `${d.name}: ${m.of}: ${m.signs.map((s) => s.glyph).join(", ")}`).toBe(true);
      }
  });

  // Regression (a player's run on Hard, 2026-12-23): the sign said 16 and the line led with 16, beside a foe about to hit for 18.
  it("gives a player on Hard the numbers he meets, and no others", () => {
    const byId = new Map([file.pages, file.later ?? [], file.met ?? []].flat().map((p) => [p.id, p]));
    const drawn = (difficulty: "regular" | "hard", id: string): string => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.newRun(difficulty, { seed: 1, intro: false });
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(PageView, { id, byId, tap: 44 }))).replace(/<[^>]*>/g, "");
    };
    let twoNumbers = 0;
    for (const d of Object.values(game.content.enemies)) {
      const hard = drawn("hard", `e:${d.id}`);
      expect(hard, d.name).not.toMatch(/Health [^.]* on Hard/);
      for (const m of foeSigns(d.id)) {
        const line = text(`e:${d.id}`).find((l) => l.startsWith(`${m.of}: `))!;
        const [regular, own] = line.split(" On Hard: ");
        if (own === undefined) continue;
        twoNumbers += 1;
        expect(hard, d.name).toContain(esc(`${m.of}: ${own}`));
        expect(hard, d.name).not.toContain(esc(regular!));
        expect(foeSigns(d.id, true).find((h) => h.of === m.of)!.signs, `${d.name}: ${m.of}`).not.toEqual(m.signs);
      }
    }
    expect(twoNumbers).toBeGreaterThan(10);
  });

  it("waits for its act, and the Devil's second half for the fall of the first", () => {
    const [open, later, met] = [file.pages, file.later ?? [], file.met ?? []].map((ps) => ps.map((p) => p.id));
    expect(open).not.toContain("e:devil");
    expect(later).toContain("e:devil");
    expect(open).not.toContain("u:fights-3");
    expect(later).toContain("u:fights-3");
    expect(met).toContain("e:devil_aboard");
    expect([...open!, ...later!]).not.toContain("e:devil_aboard");
    // His own page says that there is more, and not what.
    const name = game.content.enemies[enemyId("devil_aboard")]!.name;
    const devil = file.later!.find((p) => p.id === "e:devil")!.text;
    expect(devil).toContain("the fight isn't over");
    expect([...file.pages, ...file.later!].filter((p) => p.text.includes(name)).map((p) => p.id)).toEqual([]);
  });
});

describe("the ask box", () => {
  // Regression (2026-12-22, found asking the built game): "How do I heal?" stood on the Station's page word for word, and the box
  // gave the Station's opening line instead, as three other wordings did.
  it("answers each question of the wiki's own with its own answer, in every wording it lists, with the wiki file read and without", () => {
    const file = parseAskFile(JSON.parse(JSON.stringify(ask)))!;
    let asked = 0;
    for (const pages of [file.pages, termPages(terms)])
      for (const x of pages.flatMap((p) => p.questions ?? []))
        for (const q of [x.q, ...(x.also ?? [])]) {
          asked += 1;
          expect([q, questionAsked(q, pages, compiled)?.question.id]).toEqual([q, x.id]);
        }
    expect(asked).toBeGreaterThan(500);
  });

  // Regression (2026-12-22): a foe answered with its health alone, and only by its whole name ("Repossessor", "Model T-Bone").
  it("answers of a foe by the short of its name, with every move it makes", () => {
    const file = parseAskFile(JSON.parse(JSON.stringify(ask)))!;
    for (const [kind, ...asked] of [
      ["yard_bull", "What does the bull do?", "how do I beat the yard bull"],
      ["rail_gang", "what does the gang do"],
      ["repo_man", "What does the repo man do?"],
      ["brand_inspector", "How much health does the inspector have?"],
      ["hangman", "How do I beat the hangman?"],
      ["town_model", "what does the model t do"],
    ] as const)
      for (const q of asked) {
        const a = answerLocal(q, file, compiled);
        expect([q, a.pages[0], a.named], q).toEqual([q, `e:${kind}`, true]);
        if (!q.includes("health")) for (const move of game.content.enemies[kind as keyof typeof game.content.enemies]!.pattern.actions) expect(a.answer).toContain(`\n${move.name}: `);
      }
  });
});

describe("the game's terms", () => {
  it("are the shell's one source of a rule's words: no keyword is said apart, and Block's plate says the term's", () => {
    expect(client.words.terms).toBe(terms);
    expect(client.words.keywords).toEqual({});
    const block = terms.terms.find((t) => t.id === "block")!;
    expect(client.words.block).toEqual({ word: block.name, line: block.short });
  });

  it("are each reached from some surface: marked on a card, a fitting, a page or a tooltip, or the page of a thing pointed at", () => {
    const said = [
      ...cards.flatMap((d) => Array.from({ length: topTier(game) + 1 }, (_, t) => cardTextAt(at, d, t))),
      ...Object.values(game.content.relics).map((d) => relicText(at, d)),
      ...playerSaid(game).filter((x) => x.ref !== null).map((x) => x.text),
      ...PAGES.flatMap((p) => tipsOf(p.drawn.markup).map((t) => t.line)),
    ];
    const things = PAGES.flatMap((p) => tipsOf(p.drawn.markup).flatMap((t) => (t.page?.startsWith("t:") === true ? [t.page.slice(2)] : [])));
    const found = new Set([...said.flatMap((x) => findTerms(compiled, x).map((h) => h.term.id)), ...things]);
    expect(terms.terms.map((t) => t.id).filter((id) => !found.has(id))).toEqual([]);
  });

  it("are marked in the sentences the game draws itself, on a desk and on a phone", () => {
    // Each surface: its frame, its region, and a term its sentence says.
    for (const [frame, region, term] of [
      ["run-pickup", "stop-way", "carriage"],
      ["run-berth-carriage", "berth-head", "carriage"],
      ["run-berth-set", "berth-set", "carriage"],
      ["run-picked", "picked", "carriage"],
    ] as const)
      for (const form of ["desk", "phone"] as const) {
        const { markup } = PAGES.find((p) => p.where === `${frame} on a ${form}`)!.drawn;
        const from = markup.indexOf(`data-region="${region}"`);
        expect(from, `${frame} on a ${form}: ${region}`).toBeGreaterThan(-1);
        expect(markup.slice(from, from + 2500), `${frame} on a ${form}: ${region}`).toContain(`data-term="${term}"`);
      }
  });

  it("are never marked in a line of the story", () => {
    let lines = 0;
    for (const p of PAGES)
      for (const m of p.drawn.markup.matchAll(/<([a-z]+)[^>]*data-words="(?:line|story)"[^>]*>(.*?)<\/\1>/g)) {
        lines += 1;
        expect(m[2], p.where).not.toContain("data-term");
      }
    expect(lines).toBeGreaterThan(0);
  });
});

describe("a refused card's Why", () => {
  const fight = drawnAt("fight-aboard", { w: 1440, h: 900 }, "desk").model;

  it("sends the hand and the table as the page shows them", () => {
    const enc = encounterOf(pageObs(fight))!;
    const o = pageObs(fight)!.fight!;
    const sent = why(fight)!;
    const hand = presentedHand(fight)!.hand;
    expect(sent.hand).toEqual(hand.map((h) => (playsOf(fight.legal, h.uid).length + laysOf(fight.legal, h.uid).length > 0 ? h.name : `${h.name} (not now)`)));
    const table = sent.table as { readonly heat: number; readonly drag: number; readonly energy: number; readonly train: readonly string[]; readonly foes: readonly { readonly name: string; readonly stands: string }[] };
    expect(table).toMatchObject({ heat: o.train.heat, drag: o.train.drag, energy: o.energy });
    expect(table.train).toHaveLength(o.train.flatcars.length);
    expect(table.foes.map((f) => f.name)).toEqual(enc.enemies.map((e) => e.name));
    expect(table.foes.some((f) => /^aboard carriage \d+$/.test(f.stands))).toBe(true);
    expect(why(drawnAt("run-ways", { w: 1440, h: 900 }, "desk").model)).toBeNull();
  });

  it("keeps a move hidden in the smoke hidden", () => {
    const smoke = PAGES.find((p) => p.form === "desk" && /data-intent-unread/.test(p.drawn.markup))!.drawn.model;
    const enc = encounterOf(pageObs(smoke))!;
    const foes = (why(smoke)!.table as { readonly foes: readonly { readonly next: string }[] }).foes;
    enc.enemies.forEach((e, i) => expect(foes[i]!.next).toBe(enc.intentsHidden || e.intentHidden === true ? "hidden in the smoke" : e.intent!.text));
    expect(foes.some((f) => f.next === "hidden in the smoke")).toBe(true);
  });

  it("says what the card lacks", () => {
    const broke = { ...fight, obs: null, shown: { ...pageObs(fight)!, fight: { ...pageObs(fight)!.fight!, energy: 0 } } };
    const card = (type: string, cost: number | null, name: string) => ({ name, type, cost, tierMark: { word: null, plus: 0 }, text: "" }) as Pick<HandCard, "name" | "type" | "cost" | "tierMark" | "text">;
    expect(refusal(broke, card("skill", 1, "Brace"))).toBe("Brace costs 1 energy, and you have none left.");
    expect(refusal(broke, card("junk", null, "Cinder"))).toBe("Cinder can't be played. Coupling it costs 1 energy, and you have none left.");
  });
});
