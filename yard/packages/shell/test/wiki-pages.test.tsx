// The pages of the wiki's frame as they are drawn, and what its search finds: what stands on them and what does not.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CardEntry, Entries, EventEntry, FightRow, FoeEntry, Reached, TurnSign } from "../../wiki/src/entries.ts";
import { ALL_SEEN, noEntries, wayAt } from "../../wiki/src/entries.ts";
import { ON_PAPER } from "../../wiki/src/plan/look.ts";
import { BoxContext } from "../src/app/box.ts";
import type { CardFace, WikiFrame } from "../src/game.ts";
import { few, unsaid } from "../src/wiki/frame/bits.tsx";
import type { Draw } from "../src/wiki/frame/draw.ts";
import { Found, resultsOf } from "../src/wiki/frame/Found.tsx";
import { WikiFrameView } from "../src/wiki/frame/Frame.tsx";
import { addressOf, apartIn, cap, madeOf, placeFrom, shutBy } from "../src/wiki/frame/made.ts";
import { Short, fewTurns, nowSaid } from "../src/wiki/frame/Peek.tsx";
import { EventPage, EventsPage } from "../src/wiki/frame/pages/events.tsx";
import { FoePage, FoesPage } from "../src/wiki/frame/pages/foes.tsx";
import { HintsPage } from "../src/wiki/frame/pages/hints.tsx";
import { NowPage, gathered, wornBy } from "../src/wiki/frame/pages/now.tsx";
import { WordPage, WordsPage } from "../src/wiki/frame/pages/words.tsx";
import { overShelf } from "../src/wiki/frame/Root.tsx";
import type { LitPage } from "../src/wiki/frame/state.ts";
import { FrameContext, reading } from "../src/wiki/frame/state.ts";
import type { LitThing } from "../src/wiki/lit-thing.ts";
import { planSheet } from "../src/wiki/Planned.tsx";
import type { WikiState } from "../src/wiki/store.ts";
import { tiny } from "./fixture/game.tsx";
import { boxAt, render, tagsWith, testStore } from "./helpers.ts";

const draw: Draw = { Card: ({ id }) => <i data-card={id} />, shape: 0.7, tiers: () => 1, Pic: ({ pic, nth }) => <i data-pic={`${pic} ${nth ?? "-"}`} />, Sign: ({ name }) => <i data-sign={name} /> };
const LIT: LitPage = { things: [], stands: () => [], at: { x: 0, y: 0, k: 1 }, fight: null, over: () => null };
type Some = { readonly [K in keyof Entries]?: unknown };
const wikiOf = (e: Some) => madeOf({ ...noEntries({ id: "tiny", title: "Tiny" }), ...e } as Entries);
const drawn = (e: Some, page: ReactNode, reached: Reached = ALL_SEEN, reasons: LitPage["reasons"] = []): string => {
  const w = wikiOf(e), box = { w: 1440, h: 900 };
  return renderToStaticMarkup(<FrameContext.Provider value={{ w, draw, place: placeFrom(w, null), page: null, go: () => {}, close: () => {}, form: "desk", box, leaf: box.w, hard: false, reached, reasons: reasons ?? [], home: "" }}>{page}</FrameContext.Provider>);
};
const words = (html: string): string => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const search = (e: Some, line: string, reached: Reached = ALL_SEEN, reasons: LitPage["reasons"] = [], here: ReadonlySet<string> = new Set()) => resultsOf(wikiOf(e), line, reached, new Set(), reasons, here);
const foundBy = (e: Some, line: string) => drawn(e, <Found found={search(e, line)} chosen={0} lit={LIT} line={line} />);
const squid = (act: number, more: Partial<FoeEntry> = {}): FoeEntry => ({ id: `squid_${act}`, name: "Squid", act, role: "plain", health: { regular: "20" }, rule: `It strikes in water ${act}.`, fights: [], ...more });
const sign = (s: string, n: number): TurnSign => ({ sign: s, n: `${n}`, say: `${s} ${n}.` });
/** Of the parts of a page that begin so, which are lit as what was asked for. */
const litIn = (html: string, begins: RegExp): readonly boolean[] => html.split(begins).slice(1).map((h) => h.slice(0, h.indexOf(">")).includes("wk-asked-for"));

describe("what the search of the wiki finds", () => {
  // Regressions (2026-12-24, three games): "squid" found three rows that all said "Squid".
  it("tells several of one name apart, by the act, the game's word for it, the health, or the first word that differs", () => {
    const foes = [squid(1), squid(2), squid(3), squid(1, { id: "whale", name: "Squid Eater" })];
    expect([...foundBy({ foes }, "squid").matchAll(/<b>(Squid[^/]*?)<\/(?:em|b)>/g)].map((m) => words(m[1]!))).toEqual(["Squid Act 1", "Squid Act 2", "Squid Act 3", "Squid Eater"]);
    const card = (id: string, text: string) => ({ id, name: "Plumb", kind: "x", tiers: [{ text: [{ text }] }] }), old = squid(2, { id: "old", health: { regular: "90" } });
    const apart = (e: Some): readonly string[] => { const w = wikiOf(e), all = [...w.at.keys()]; return all.map((to) => apartIn(w, all, false).get(to) ?? ""); };
    expect(apart({ foes: [squid(2), squid(2, { id: "b", beside: "on the ferry" })] })).toEqual(["", "on the ferry"]);
    expect(apart({ foes: [squid(1), squid(2), old] })).toEqual(["Act 1", "Act 2, 20 health", "Act 2, 90 health"]);
    expect(apart({ cards: [card("a", "Deal 30 damage."), card("b", "Deal 45 damage.")] })).toEqual(["30", "45"]);
    // Among all the foes the act stands over them already.
    expect(words(drawn({ foes: [squid(2), old, squid(3)] }, <FoesPage />))).toContain("Squid 20 health Squid 90 health Act 3 Squid");
  });

  // Regressions: a step pressed on the lit page opened the word for any step (somebody new with a game's wiki, 2026-12-24); then it was told
  // before the others, and a case's steps read Three, One, Two (a newcomer, 2026-12-28).
  it("is a step by its name, that of the page one is on first; it is told in its place among the others, and lit", () => {
    const ways = [{ id: "up", name: "Up", asks: "2 keys", gives: "You are there." }, { id: "down", name: "Down", when: "On Hard", asks: "1 eye", gives: "He falls." }];
    const e = { events: [{ id: "stairs", name: "The Stairs", kind: "", text: "There are two.", ways }, { id: "roof", name: "The Roof", kind: "", ways: [{ id: "off", name: "Down", gives: "You fall." }] }] };
    const found = (here: string) => search(e, "down", ALL_SEEN, [], new Set([here]))!.order.map((r) => `${r.to} ${r.way}`);
    expect([found("v:stairs"), found("v:roof")]).toEqual([["v:stairs down", "v:roof off"], ["v:roof off", "v:stairs down"]]);
    const page = (way: string | null) => drawn(e, <EventPage id="stairs" ask={null} way={way} />);
    expect([null, "down"].map((way) => [litIn(page(way), /class="wk-way(?=[ "])/).filter(Boolean).length, words(page(way)).indexOf("You are there.") < words(page(way)).indexOf("He falls.")])).toEqual([[0, true], [1, true]]);
    const w = wikiOf(e), at = wayAt("v:stairs", "down");
    for (const from of [at, addressOf(w, at)]) expect(placeFrom(w, from), from).toMatchObject({ on: "entry", to: "v:stairs", way: "down" });
  });

  it("is the cards that have a thing, for whoever asks which do", () => {
    const card = (id: string, face: string[]): CardEntry => ({ id, name: cap(id), kind: "Skill", tiers: [{ cost: "1", text: [] }], face });
    const e = { cards: [card("pick", ["key"]), card("map", ["eye"]), card("door", ["key"])], words: [{ id: "key", name: "key", short: "It opens." }] }, html = foundBy(e, "which cards have a key");
    expect([...html.split("wk-hits")[0]!.matchAll(/data-card="(\w+)"/g)].map((m) => m[1])).toEqual(["pick", "door"]);
    expect(placeFrom(wikiOf(e), search(e, "which cards have a key")!.order[0]!.to)).toMatchObject({ on: "section", id: "cards" });
  });

  // The card games' lead, 2026-12-24: a sign "searched like the rest", and "drawn beside its answer".
  it("is a sign by how it looks, drawn beside its answer, and lit among the others on its page; a hint too", () => {
    const e = { signs: [{ sign: "snail", name: "Slow", line: "It acts next turn.", looks: "a snail" }, { sign: "flag", name: "Last", line: "It acts last." }], mistakes: [{ head: "You wait.", text: "It grows." }, { head: "You run.", text: "It follows." }] };
    const html = foundBy(e, "what does the snail mean"), page = drawn(e, <WordsPage asked={search(e, "what does the snail mean")!.order[0]!.to} />);
    expect([html.includes('data-sign="snail"'), words(html).startsWith("Slow It acts next turn."), litIn(page, /class="wk-sign(?=[ "])/)]).toEqual([true, true, [true, false]]);
    expect(litIn(drawn(e, <HintsPage asked={[...wikiOf(e).hints.keys()][1]!} />), /<li(?=[ >])/)).toEqual([false, true]);
  });

  // The card games' lead, 2026-12-24: "the table knows why this one cannot attack now, and the search can only give the rule".
  it("is what the page has to say to a question now, before the rule, first of those asked and on the thing's own page", () => {
    const ask = (id: string, q: string, a: string) => ({ id, on: "t:hit" as const, q, a }), e = { words: [{ id: "hit", name: "Hit", short: "It hurts." }], asks: [ask("why-not", "Why does it not attack?", "It came in this turn."), ask("why-late", "Why does it attack late?", "It is slow.")] };
    const late = [{ ask: "why-late", says: "The bear is tapped." }], order = (reasons?: LitPage["reasons"]) => search(e, "why does it attack", ALL_SEEN, reasons)!.order.map((r) => r.ask?.id);
    expect([order(), order(late)]).toEqual([["why-not", "why-late"], ["why-late", "why-not"]]);
    const said = "Why does it attack late? Now The bear is tapped. It is slow.", found = search(e, "why does it attack", ALL_SEEN, late);
    expect(words(drawn(e, <Found found={found} chosen={0} lit={{ ...LIT, reasons: late }} line="" />, ALL_SEEN, late))).toContain(said);
    expect(words(drawn(e, <WordPage id="hit" ask={null} />, ALL_SEEN, late))).toContain(said);
  });

  // Regressions (two games' leads, 2026-12-24): the page of the words named the signs of what is still ahead, which no list and no search tells of; and a
  // game with a word of its own for where its signs stand had that head and nothing under it.
  it("is no sign of what still waits, nor is it on the page of the words, until that is reached", () => {
    const e = {
      say: { over: "Over a thing" }, words: [{ id: "late", name: "Late", short: "Later.", waits: { unsaid: true, act: 3 } }], foes: [squid(2, { waits: { act: 2 } })],
      signs: [{ sign: "clock", name: "Clock", line: "It comes late.", to: "t:late" }, { sign: "ink", name: "Ink", line: "It blinds you.", to: "e:squid_2" }, { sign: "hit", name: "Hit", line: "It hits you." }],
    };
    for (const [act, told] of [[1, ["hit"]], [2, ["ink", "hit"]], [3, ["clock", "ink", "hit"]]] as const) {
      const at = { act, met: new Set<string>() }, page = words(drawn(e, <WordsPage />, at));
      expect(["clock", "ink", "hit"].filter((line) => (search(e, line, at)?.order ?? []).some((r) => r.to.startsWith("/words?sign="))), `${act}`).toEqual(told);
      expect(["Clock", "Ink", "Hit"].filter((name) => page.includes(name)), `${act}`).toEqual(told.map(cap));
      expect(page).toContain("Over a thing");
    }
    const late = { waits: { act: 3, met: ["a"] } }, here = { act: 1, met: new Set<string>() };
    expect([shutBy(late, here, new Set(), "e:a"), shutBy(late, here, new Set(["e:a"]), "e:a"), shutBy(late, ALL_SEEN, new Set(), "e:a")]).toEqual(["met", null, null]);
  });
});

// Regression (a player by hand, 2026-12-28): of three bosses not to be named yet nothing stood there but their three badges, on one another.
it("has no fight on the page of the foes with nobody to show in it, nor its badge", () => {
  const boss = (id: string, more: Partial<FoeEntry> = {}): FoeEntry => squid(1, { id, name: cap(id), role: "boss", fights: [id], ...more }), foes = [boss("king"), boss("queen", { waits: { met: ["king"], unsaid: true } })];
  const e = { foes, fights: foes.map((f) => ({ id: f.id, name: f.name, act: 1, kind: "boss", rows: [{ foe: f.id, regular: { turns: [] } }] })) };
  const badges = (reached: Reached): number => tagsWith(drawn(e, <FoesPage />, reached), { class: "wk-gang" }).length;
  expect([badges({ act: 1, met: new Set() }), badges(ALL_SEEN)]).toEqual([1, 2]);
});

describe("a place of the wiki", () => {
  // Regression (2026-12-24): a game's map led from an Unknown stop to the word, and nothing led to the events that can stand there.
  it("is found by its address, and is the stop where a word names one", () => {
    const e = { foes: [squid(1, { id: "town_model" })], words: [{ id: "unknown", name: "unknown", short: "You see when you get there." }, { id: "elite", name: "Elite", short: "A hard fight." }], stops: [{ id: "unknown", name: "Unknown", line: "An event.", word: "unknown" }, { id: "fight", name: "Hard fight", line: "It pays more.", word: "elite" }], moved: { "u:stops.unknown": "t:unknown" } };
    const w = wikiOf(e), to = (from: string | null) => { const p = placeFrom(w, from); return p.on === "entry" ? p.to : p.on; };
    expect([null, "/nowhere/at-all", "/now", "/foes/town-model", "e:town_model", "t:elite"].map(to)).toEqual(["table", "nothing", "now", "e:town_model", "e:town_model", "t:elite"]);
    expect(["t:unknown", "/words/unknown", "u:stops.unknown", "s:unknown"].map(to)).toEqual(Array(4).fill("s:unknown"));
    expect(search(e, "unknown")!.order.map((r) => r.to)).toEqual(["s:unknown"]);
  });

  // Regression (somebody new, 2026-12-24): BACK from a page went to the game, and to press the next thing on the picture one had to open the wiki again.
  it("leads back to the lit page and from there out where a client asks for it, and else out at once", () => {
    const back = (stack: readonly (string | null)[], on: "table" | "entry", o: { lit?: boolean; backToLit?: boolean } = {}): string => {
      let did = "";
      const at = overShelf({ stack, on, lit: true, backToLit: true, ...o, go: (to) => void (did = `to ${to}`), nav: { back: () => void (did = "back"), close: () => void (did = "out") } });
      ("back" in at ? at.back : "out" in at ? at.out : at.list)?.();
      return did;
    };
    expect([back([null, "v:a"], "entry"), back([null, "v:a", null], "table"), back([null], "table")]).toEqual(["to null", "out", "to /now"]);
    expect([back(["v:a"], "entry"), back([null, "v:a"], "entry", { lit: false }), back([null, "v:a"], "entry", { backToLit: false }), back([null, "v:a", null], "table", { backToLit: false })]).toEqual(["out", "out", "out", "to /now"]);
  });
});

describe("the page of an event", () => {
  // A game's lead, 2026-12-24: "the wiki's frame has no place for an event's ways". The same day: "30 gold" was what one choice costs and what the next one gives.
  it("gives each of its ways with what it asks and gives, in a short answer too, and by name in the list where it has no text", () => {
    const ways = [{ name: "Reach in", asks: "lose 5 health", gives: "get 2 pearls" }, { name: "Swim on", gives: "nothing happens" }, { name: "Trade", asks: "30 gold", gives: "a pearl" }], each = "Reach in Lose 5 health Get 2 pearls Swim on Nothing happens Trade Costs 30 gold A pearl";
    const e = { events: [{ id: "net", name: "The Net", kind: "", ways }, { id: "well", name: "The Well", kind: "", text: "It is deep.", ways }] satisfies EventEntry[] };
    expect(words(drawn(e, <Short to="v:net" thing={null} lit={LIT} go={false} />))).toContain(`The Net ${each}`);
    expect(words(foundBy(e, "net"))).toContain(`The Net ${each}`);
    expect(words(drawn(e, <EventsPage />))).toMatch(/The Net Reach in · Swim on · Trade.*The Well It is deep\./);
  });
});

describe("the next turns of a foe", () => {
  const turns = (...ns: readonly number[]) => ns.map((n) => ({ signs: [sign("hit", n)] }));
  const row = (...ns: readonly number[]) => ({ foe: "a", regular: { turns: turns(...ns) }, hard: { turns: turns(...ns.map((n) => n * 2)) } });
  const foe = squid(1, { id: "a", fights: ["one"] }), fight = (id: string, ...rows: readonly unknown[]) => ({ id, name: id, act: 1, kind: "first", rows });
  const told = (w: ReturnType<typeof wikiOf>, hard: boolean, at: { id: string; turn: number } | null, over: readonly TurnSign[] | null = null) => {
    const got = fewTurns(w, w.e.foes[0]!, hard, at, over), n = (t: { readonly signs: readonly TurnSign[] }) => Number(t.signs[0]!.n);
    return [got.now, got.turns.map(n), got.any.map(n)];
  };
  const w = wikiOf({ foes: [foe], fights: [fight("one", row(5, 6, 7, 8, 9))] });

  it("begin with what stands over it and go on where the fight has come to; its book gives way to the page, and with no fight they are its first ones", () => {
    expect(told(w, false, { id: "one", turn: 2 }, [sign("hit", 4)])).toEqual([true, [4, 7, 8, 9], []]);
    expect(told(w, false, { id: "one", turn: 2 }, [sign("guard", 4)])).toEqual([true, [4], []]);
    expect([told(w, false, null), told(w, true, null)]).toEqual([[false, [5, 6, 7, 8], []], [false, [10, 12, 14, 16], []]]);
  });

  // Regression (2026-12-24): of a foe that waits here and then hits for 23 it was said that he hits for 3 from the first turn on, as in another fight.
  it("are those of the fight it stands in, and where each fight has its own order, only what it does", () => {
    const two = wikiOf({ foes: [{ ...foe, fights: ["one", "two"] }], fights: [fight("one", row(5, 6)), fight("two", row(0, 23))] });
    expect(told(two, false, { id: "two", turn: 1 })).toEqual([true, [0, 23], []]);
    expect(told(two, false, null)).toEqual([false, [], [5, 6, 0, 23]]);
  });

  // Regression (2026-12-24): a foe's page told one turn, and what he does from the second on was left out.
  it("end with the moves it makes one of, as the luck falls, once no turn is sure any more", () => {
    const luck = wikiOf({ foes: [foe], fights: [fight("one", { foe: "a", regular: { turns: turns(0), then: { line: "", moves: turns(9, 4) } } })] });
    expect([told(luck, false, null), told(luck, false, { id: "one", turn: 3 }, [sign("hit", 9)])]).toEqual([[false, [0], [9, 4]], [true, [9], [9, 4]]]);
  });
});

describe("a foe's page", () => {
  const hits = (n: number) => ({ name: "Bite", signs: [sign("hit", n)], takes: n }), turns = (...ns: readonly number[]) => ({ regular: { turns: ns.map(hits) } });
  const wolf = { foe: "wolf", regular: { turns: [], then: { line: "One of these, as the luck falls.", moves: [{ ...hits(10), chance: 0.5 }, { ...hits(12), chance: 0.5 }] } } };
  const page = (...rows: readonly unknown[]) => drawn({ foes: ["bear", "wolf", "crow"].map((id) => squid(1, { id, name: cap(id), fights: ["den"] })), fights: [{ id: "den", name: "The Den", act: 1, kind: "plain", rows: rows as readonly FightRow[] }] }, <FoePage id="wolf" ask={null} lit={LIT} />);
  const sum = (html: string) => words(/class="wk-tsum">(.*?)<\/div>/.exec(html)?.[1] ?? "").match(/\d+(?: to \d+)?/g);

  // Regressions (2026-12-24, three foes): what a turn takes if nothing is stopped left out a foe whose blow is luck, and counted one that comes in later.
  it("adds up what each turn takes with the least and the most of a blow that is luck, and only of who is there", () => {
    expect(sum(page({ foe: "bear", ...turns(7, 6) }, wolf))).toEqual(["17 to 19", "16 to 18"]);
    expect(sum(page({ foe: "bear", ...turns(7, 6) }, { foe: "wolf", when: "Once nobody else is standing", ...turns(20, 20) }, { foe: "crow", when: "Only on Hard", from: 2, ...turns(3) }))).toEqual(["7", "6"]);
    expect(page({ foe: "bear", ...turns(7, 6) }, wolf)).toContain("as the luck falls");
  });

  // Regression (2026-12-24): whoever steps in as the second of a kind may be another person, and the page drew the first three times over.
  it("says of each of a kind in a fight which of them it is, for the game to draw", () => {
    const html = page({ foe: "wolf", ...turns(1) }, { foe: "bear", ...turns(1) }, { foe: "wolf", from: 2, ...turns(1) });
    expect(new Set([...html.matchAll(/data-pic="(e:[^"]*)"/g)].map((m) => m[1]))).toEqual(new Set(["e:wolf -", "e:wolf 0", "e:wolf 1", "e:bear 0"]));
  });
});

describe("what is said of a thing", () => {
  it("is what the page says of it now, where the wiki's words do not, and never how it is pressed", () => {
    const says = (text: string, own: string) => nowSaid({ to: "t:x", kind: "thing", parts: [], title: "", wears: "", says: text }, own);
    expect([says("It burns off next turn.\nDrag it onto a carriage.", "Fire burns."), says("Fire burns", "Fire: Fire burns. It does."), nowSaid(null, "Fire")]).toEqual(["It burns off next turn.", null, null]);
  });

  // The owner (docs/yard/HIS-WORDS.md): words stand there whole or not at all.
  it("is whole sentences in a list, as many as have room and at least one", () => {
    const [one, two, three] = ["It works every turn.", "An empty one changes nothing.", "The caboose is not one."];
    expect([few([one, two, three].join(" "), 60), few(three!, 5), few("No full stop here", 5)]).toEqual([`${one} ${two}`, three, "No full stop here"]);
  });

  // Regression (2026-12-24): a word's page told its rule twice, once short and once to the letter.
  it("is of a word only what its rules to the letter leave out", () => {
    const rules = ["The same card again in one line, or in one [[t:turn|turn]], counts half, then a quarter, then nothing."], short = "The same card again counts half, then a quarter, then nothing.";
    expect([unsaid(short, rules), unsaid(`${short} Another card of its name counts in full.`, rules)]).toEqual([null, "Another card of its name counts in full."]);
  });
});

describe("what a game draws in the wiki itself", () => {
  afterEach(() => (vi.unstubAllGlobals(), reading.set({ hard: null })));
  const e = { cards: [{ id: "brace", name: "Brace", kind: "skill", tiers: [{ text: "Gain 5 Block." }], goes: [{ head: "With", with: ["r:cup"] }] }], relics: [{ id: "cup", name: "Cup", text: "Shines." }], foes: [squid(1)] };
  const face: CardFace = { uid: 0, id: "brace", title: "Brace", first: "Gain 5 Block.", text: "", kind: "skill", rarity: "common", art: null, glyph: null, cost: 1, upgraded: false };
  const framed = (dress: WikiFrame, page = "c:brace", more: Some = {}): string => {
    vi.stubGlobal("location", { origin: "http://localhost", pathname: "/play/" });
    const { store } = testStore({ game: { ...tiny, wiki: { ...tiny.wiki, cardFace: () => face } } }), state: WikiState = { stack: [page], why: null };
    return render(store, createElement(BoxContext.Provider, { value: boxAt(1440, 900) }, createElement(WikiFrameView, { state, entries: wikiOf({ ...e, ...more }).e, dress })));
  };

  it("is its own cards and pictures, the shell's card and the game's table of pictures where it has none, and its own word for health", () => {
    const own = framed({ Card: (p) => createElement("i", { "data-own-card": p.face.title }), Pic: (p) => (p.pic === "r:cup" ? createElement("i", { "data-own-pic": p.pic }) : p.otherwise) }), plain = framed({});
    expect([tagsWith(own, { "data-own-card": "Brace" }).length > 0, tagsWith(own, { "data-own-pic": "r:cup" }).length > 0, own.includes('data-art="relic/cup"')]).toEqual([true, true, false]);
    expect([plain.includes('class="card'), plain.includes('data-art="relic/cup"')]).toEqual([true, true]);
    expect(words(framed({}, "e:squid_1", { say: { health: "shell left" } }))).toMatch(/20 shell left/);
  });

  // A card the page explains wears its address (`data-thing`), and a finger's tap on it opens that explanation.
  it("leaves the tap on a card to the wiki, which opens its page", () => {
    const cards = tagsWith(framed({}), { class: "card" });
    expect([cards.length > 0, cards.filter((c) => c.includes("data-thing"))]).toEqual([true, []]);
  });

  // Regression (2026-12-24, one game's lead): the page a run is planned on took the wiki's ground alone, and pale letters stood on pale paper.
  it("gives the page a run is planned on every colour of its letters and grounds", () => {
    // The mark under a word has dark letters of its own on every ground.
    expect([...planSheet((name) => name).matchAll(/--pl-(\w+): [\w-]+;/g)].map((m) => m[1]!).sort()).toEqual(Object.keys(ON_PAPER).filter((c) => c !== "mark").sort());
  });
});

describe("what stands on the page now, as a list", () => {
  const hit = (n: number) => ({ ...sign("hit", n), say: `Hits you for ${n}.` });
  const entries = {
    foes: [squid(1, { id: "wolf", name: "Wolf", fights: ["pack"] })],
    fights: [{ id: "pack", name: "The Pack", act: 1, kind: "plain", rows: [{ foe: "wolf", regular: { turns: [5, 7, 9].map((n) => ({ signs: [hit(n)] })) } }] }],
    cards: ["brace", "bite"].map((id) => ({ id, name: cap(id), group: "all", kind: "Blow", words: [], tiers: [{ text: [{ text: "Gain 5." }] }, { text: [{ text: "Gain 8." }] }] })),
    words: [{ id: "burn", name: "burn", short: "It takes 3 health each turn.", sign: "fire" }, { id: "energy", name: "energy", short: "Pays for cards." }],
  };
  const thing = (to: string, t: Partial<LitThing> = {}): LitThing => ({ to, kind: "thing", parts: [], title: "", says: "", wears: "", ...t });
  const things = [
    // On a phone a foe's plate stands apart from the figure.
    thing("e:wolf", { kind: "foe", who: "e1", wears: "12 7 / 20 +3" }), thing("e:wolf", { kind: "sign", who: "e1", wears: "7 / 20" }),
    thing("e:wolf", { kind: "foe", who: "e2", wears: "20 / 20" }), thing("e:wolf", { kind: "foe", who: "e3", wears: "20 / 20" }),
    thing("t:burn", { who: "e1", title: "Burn", wears: "3", says: "It burns off next turn." }),
    thing("c:brace", { kind: "card", zone: "hand" }), thing("c:brace", { kind: "card", zone: "hand" }), thing("c:brace", { kind: "card", zone: "hand", face: { upgraded: true } }),
    thing("c:bite", { zone: "car:1", title: "Bite", says: "It bites as the turn ends. Press it to look." }), thing("t:energy", { title: "Energy 3" }),
  ];
  const at = (more: Partial<LitPage>): LitPage => ({ ...LIT, things, stands: () => (more.things ?? things).map(() => null), fight: { id: "pack", turn: 1 }, over: () => [hit(6)], ...more });

  it("has each foe once with its health and what it does now and next, two alike as one, then the hand, what is laid and the rest, each a way to its page", () => {
    const html = drawn(entries, <NowPage lit={at({})} />);
    expect(words(html)).toBe("The Pack Turn 1 Wolf 7 / 20 Now 6 Next 7 Burn 3 It burns off next turn. Wolf ×2 20 / 20 Now 6 Next 7 Your hand 3 ×2 Brace Gain 8. In play Bite It bites as the turn ends. Also here Energy 3 Pays for cards.");
    for (const to of ["e:wolf", "c:brace", "c:bite", "t:burn", "t:energy"]) expect(html).toContain(`data-wk-to="${to}"`);
    // Where nobody fights each card there is stands as a card.
    const { foes, cards, laid } = gathered(wikiOf(entries), at({ fight: null, over: () => null, things: [thing("c:bite", { zone: "reward" }), thing("e:wolf")] }), false);
    expect([foes.map((f) => f.turns), cards.map((c) => c.id), laid]).toEqual([[[]], ["bite"], []]);
    expect(words(drawn(entries, <NowPage lit={LIT} />))).toBe("On the page Nothing here has a page of its own.");
  });

  // The card games' lead, 2026-12-24: a head for each side of the table, and "what lies in a pile and is not drawn".
  it("has what the page puts under heads of its own there, and with it what lies there undrawn", () => {
    const there = [thing("c:bite", { under: "Yours", title: "Bite", says: "It bites." }), thing("t:energy", { under: "Theirs" }), thing("t:burn")];
    const piles = [{ name: "Your graveyard", things: [{ to: "c:brace", tier: 1 }, { to: "c:brace" }, { to: "c:brace" }, { to: "c:gone" }] }, { name: "Theirs", things: [{ to: "c:bite" }] }];
    expect(words(drawn(entries, <NowPage lit={at({ things: there, piles, fight: { id: "none", turn: 2 } })} />))).toBe("On the page Turn 2 Yours 1 Bite It bites. Theirs 2 Energy Pays for cards. Bite Gain 5. Also here Burn It takes 3 health each turn. Your graveyard 3 Brace+ Gain 8. Brace ×2 Gain 5.");
  });

  // Regression (2026-12-24, seen in a build): "You 6" stood over "Health 47 of 64", the number of his Block.
  it("says of a thing the pair of numbers it wears, whatever number stands before it", () => {
    expect([wornBy({ wears: "6 47 / 64" }, "You"), wornBy({ wears: "You 47/64" }, "You"), wornBy({ wears: "+3" }, "Strong"), wornBy({ wears: "Turn 3" }, "Energy")]).toEqual(["47 / 64", "47 / 64", "+3", null]);
  });
});
