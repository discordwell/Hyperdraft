// The pages of the wiki's frame as they are drawn: what stands on them and what does not.

import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardEntry, Entries, FoeEntry, Reached } from "../../wiki/src/entries.ts";
import { ALL_SEEN, noEntries } from "../../wiki/src/entries.ts";
import type { Draw } from "../src/wiki/frame/draw.ts";
import { Found, resultsOf } from "../src/wiki/frame/Found.tsx";
import { Short } from "../src/wiki/frame/Peek.tsx";
import { cap, madeOf, placeFrom } from "../src/wiki/frame/made.ts";
import { EventPage, EventsPage } from "../src/wiki/frame/pages/events.tsx";
import { FoePage, FoesPage } from "../src/wiki/frame/pages/foes.tsx";
import { HintsPage } from "../src/wiki/frame/pages/hints.tsx";
import { HowPage } from "../src/wiki/frame/pages/how.tsx";
import { NowPage, gathered, wornBy } from "../src/wiki/frame/pages/now.tsx";
import { WordPage, WordsPage } from "../src/wiki/frame/pages/words.tsx";
import type { LitPage } from "../src/wiki/frame/state.ts";
import { FrameContext } from "../src/wiki/frame/state.ts";
import type { LitThing } from "../src/wiki/lit-thing.ts";

const draw: Draw = { Card: ({ id }) => <i data-card={id} />, shape: 0.7, tiers: () => 1, Pic: ({ pic }) => <i data-pic={pic} />, Sign: ({ name }) => <i data-sign={name} /> };
const LIT: LitPage = { things: [], stands: () => [], at: { x: 0, y: 0, k: 1 }, fight: null, over: () => null };
const wikiOf = (e: Partial<Entries>) => madeOf({ ...noEntries({ id: "tiny", title: "Tiny" }), ...e });
const drawn = (e: Partial<Entries>, page: ReactNode, reached: Reached = ALL_SEEN, reasons: LitPage["reasons"] = []): string => {
  const w = wikiOf(e), box = { w: 1440, h: 900 };
  return renderToStaticMarkup(<FrameContext.Provider value={{ w, draw, place: placeFrom(w, null), page: null, go: () => {}, close: () => {}, form: "desk", box, leaf: box.w, hard: false, reached, reasons, home: "" }}>{page}</FrameContext.Provider>);
};
const words = (html: string): string => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const squid = (act: number): FoeEntry => ({ id: `squid_${act}`, name: "Squid", act, role: "plain", health: { regular: "20" }, rule: `It strikes in water ${act}.`, fights: [] });

describe("the wiki's pages", () => {
  // The card games' lead, 2026-12-24: "a step of How to play without a card has an empty panel".
  it("give a step that shows nothing no panel, and its number still", () => {
    const html = drawn({ how: { turn: [{ head: "Play", text: "Lay a card.", shows: ["glyph:hand"] }, { head: "Wait", text: "It strikes." }, { head: "Rest", text: "You heal.", shows: ["c:gone"] }] } }, <HowPage />);
    const steps = html.split("<figure").slice(1);
    expect(steps.map((s) => [s.includes("wk-ph"), /<em>(\d)<\/em>/.exec(s)?.[1]])).toEqual([[true, "1"], [false, "2"], [false, "3"]]);
  });

  // The same day, Pelagic: "squid" found three rows that all said "Squid".
  it("say after each of several found under one name what tells it apart", () => {
    const e = { foes: [squid(1), squid(2), squid(3), { ...squid(1), id: "whale", name: "Squid Eater" }] }, w = wikiOf(e);
    const html = drawn(e, <Found found={resultsOf(w, "squid", ALL_SEEN, new Set())} chosen={0} lit={LIT} line="squid" />);
    expect([...html.matchAll(/<b>(Squid[^/]*?)<\/(?:em|b)>/g)].map((m) => words(m[1]!))).toEqual(["Squid Act 1", "Squid Act 2", "Squid Act 3", "Squid Eater"]);
  });

  it("tell two of one name apart among all the foes by more than the act they stand under", () => {
    const foes = [squid(2), { ...squid(2), id: "old_squid", health: { regular: "90" } }, squid(3)];
    expect(words(drawn({ foes }, <FoesPage />))).toContain("Squid 20 health Squid 90 health Act 3 Squid");
  });

  // Harrow, 2026-12-24: whoever steps in as the second of a kind may be another person, and the page drew the first three times over.
  it("say of each of a kind in a fight which of them it is, for the game to draw", () => {
    const turns = { turns: [{ signs: [] }] }, row = (foe: string, from: number) => ({ foe, from, regular: turns });
    const e: Partial<Entries> = { foes: [{ ...squid(1), fights: ["reef"] }, { ...squid(2), fights: ["reef"] }], fights: [{ id: "reef", name: "The Reef", act: 1, kind: "plain", rows: [row("squid_1", 1), row("squid_2", 1), row("squid_1", 2), row("squid_1", 4)] }] };
    const w = wikiOf(e), box = { w: 1440, h: 900 }, whose: Draw = { ...draw, Pic: ({ pic, nth }) => <i data-who={`${pic} ${nth ?? "-"}`} /> };
    const html = renderToStaticMarkup(<FrameContext.Provider value={{ w, draw: whose, place: placeFrom(w, null), page: null, go: () => {}, close: () => {}, form: "desk", box, leaf: box.w, hard: false, reached: ALL_SEEN, reasons: [], home: "" }}><FoePage id="squid_1" ask={null} lit={LIT} /></FrameContext.Provider>);
    const who = [...html.matchAll(/data-who="e:(squid_\d [^"]*)"/g)].map((m) => m[1]);
    // At the head he, then the others and the next two of his kind; in the table his rows first.
    expect(who).toEqual(["squid_1 -", "squid_2 0", "squid_1 1", "squid_1 2", "squid_1 0", "squid_1 1", "squid_1 2", "squid_2 0"]);
  });

  // Pelagic's lead, 2026-12-24: "the wiki's frame has no place for an event's ways".
  it("give an event's ways with what each asks and gives in an answer, and by name under a tile that has no text", () => {
    const ways = [{ name: "Reach in", asks: "lose 5 health", gives: "get 2 pearls" }, { name: "Swim on", gives: "nothing happens" }];
    const e: Partial<Entries> = { events: [{ id: "net", name: "The Net", kind: "", pic: "panel/net", ways }, { id: "well", name: "The Well", kind: "", pic: "panel/well", text: "It is deep.", ways }] };
    const each = "Reach in Lose 5 health Get 2 pearls Swim on Nothing happens";
    expect(words(drawn(e, <Short to="v:net" thing={null} lit={LIT} go={false} />))).toContain(`The Net ${each}`);
    expect(words(drawn(e, <Found found={resultsOf(wikiOf(e), "net", ALL_SEEN, new Set())} chosen={0} lit={LIT} line="net" />))).toContain(`The Net ${each}`);
    const tiles = words(drawn(e, <EventsPage />));
    expect(tiles).toContain("The Net Reach in · Swim on");
    expect(tiles).toContain("The Well It is deep.");
  });

  // Regression (somebody new with Harrow's wiki, 2026-12-24): a step pressed on the lit page opened the word for any step.
  it("tell the way that was pressed before the others, and light it", () => {
    const ways = [{ id: "up", name: "Up", asks: "2 keys", gives: "You are there." }, { id: "down", name: "Down", when: "On Hard", asks: "1 eye", gives: "He falls." }];
    const e: Partial<Entries> = { events: [{ id: "stairs", name: "The Stairs", kind: "", text: "There are two.", ways }, { id: "roof", name: "The Roof", kind: "", ways: [{ id: "off", name: "Down", gives: "You fall." }] }] };
    const page = (way: string | null): string[] => drawn(e, <EventPage id="stairs" ask={null} way={way} />).split(/class="wk-way(?=[ "])/).slice(1).map((h) => `${h.startsWith(" wk-asked-for") ? "* " : ""}${/<h3[^>]*>(.*?)<\/h3>/.exec(h)?.[1] ?? words(`<${h}`)}`);
    expect([page(null).map((h) => h.startsWith("*")), page("down").map((h) => h.startsWith("*"))]).toEqual([[false, false], [true, false]]);
    expect([page(null)[0], page("down")[0]].map((h) => /Up|On Hard: Down/.exec(h!)?.[0])).toEqual(["Up", "On Hard: Down"]);
    // Two have a step of that name: the one that stands on the page is meant.
    const found = (here: string): string[] => resultsOf(wikiOf(e), "down", ALL_SEEN, new Set(), [], new Set([here]))!.order.map((r) => `${r.to} ${r.way}`);
    expect([found("v:stairs"), found("v:roof")]).toEqual([["v:stairs down", "v:roof off"], ["v:roof off", "v:stairs down"]]);
  });

  it("list the cards that have a thing, for whoever asks which do", () => {
    const card = (id: string, face: string[]): CardEntry => ({ id, name: cap(id), kind: "Skill", tiers: [{ cost: "1", text: [] }], face });
    const e: Partial<Entries> = { cards: [card("pick", ["key"]), card("map", ["eye"]), card("door", ["key"])], words: [{ id: "key", name: "key", short: "It opens." }] };
    const found = resultsOf(wikiOf(e), "which cards have a key", ALL_SEEN, new Set())!;
    expect(found.order[0]).toMatchObject({ to: "/cards?word=key", cards: "key" });
    const html = drawn(e, <Found found={found} chosen={0} lit={LIT} line="" />);
    expect([...html.split("wk-hits")[0]!.matchAll(/data-card="(\w+)"/g)].map((m) => m[1])).toEqual(["pick", "door"]);
    expect(placeFrom(wikiOf(e), found.order[0]!.to)).toMatchObject({ on: "section", id: "cards" });
  });

  // The card games' lead, 2026-12-24: a sign "searched like the rest", and "drawn beside its answer".
  it("answer a sign with itself drawn, and light it among the others", () => {
    const e: Partial<Entries> = { words: [{ id: "burn", name: "Burn", short: "It burns." }], signs: [{ sign: "snail", name: "Slow", line: "It acts next turn.", looks: "a snail" }, { sign: "flag", name: "Last", line: "It acts last." }] };
    const found = resultsOf(wikiOf(e), "what does the snail mean", ALL_SEEN, new Set()), html = drawn(e, <Found found={found} chosen={0} lit={LIT} line="snail" />);
    expect([words(html), html.match(/data-sign="(\w+)"/g)]).toEqual(["Slow It acts next turn. All the signs Words and signs Slow It acts next turn.", ['data-sign="snail"', 'data-sign="snail"']]);
    const [, slow, last] = drawn(e, <WordsPage asked={found!.order[0]!.to} />).split(/class="wk-sign(?=[ "])/);
    expect([slow, last].map((s) => [s!.includes("wk-asked-for"), words(`<${s!.split("<h2")[0]!.replace(/<div $/, "")}`)])).toEqual([[true, "Slow It acts next turn."], [false, "Last"]]);
  });

  // The card games' lead, 2026-12-24: "the table knows why this one cannot attack now, and the search can only give the rule".
  it("answer a question with what the page has to say to it now, before the rule, and first of those asked", () => {
    const ask = (id: string, q: string, a: string) => ({ id, on: "t:hit" as const, q, a }), e: Partial<Entries> = { words: [{ id: "hit", name: "Hit", short: "It hurts." }], asks: [ask("why-not", "Why does it not attack?", "It came in this turn."), ask("why-late", "Why does it attack late?", "It is slow.")] };
    const of = (reasons?: LitPage["reasons"]) => {
      const lit = { ...LIT, ...(reasons === undefined ? {} : { reasons }) }, found = resultsOf(wikiOf(e), "why does it attack", ALL_SEEN, new Set(), reasons)!;
      return [found.order.map((r) => r.ask?.id), words(drawn(e, <Found found={found} chosen={0} lit={lit} line="" />, ALL_SEEN, reasons).split("wk-hits")[0]!)];
    };
    expect(of()).toEqual([["why-not", "why-late"], expect.stringContaining("Why does it not attack? It came in this turn.")]);
    const late = [{ ask: "why-late", says: "The bear is tapped." }];
    expect(of(late)).toEqual([["why-late", "why-not"], expect.stringContaining("Why does it attack late? Now The bear is tapped. It is slow.")]);
    // The card games' lead: whoever opened the thing itself and read the question there got the rule alone.
    expect(words(drawn(e, <WordPage id="hit" ask={null} />, ALL_SEEN, late))).toContain("Why does it attack late? Now The bear is tapped. It is slow. Why does it not attack? It came in this turn.");
  });

  it("keep a sign of what is still ahead until that is open", () => {
    const e: Partial<Entries> = { foes: [{ ...squid(2), waits: { act: 2 } }], signs: [{ sign: "ink", name: "Ink", line: "It hides.", to: "e:squid_2", looks: "a black cloud" }] };
    const at = (act: number) => resultsOf(wikiOf(e), "black cloud", { act, met: new Set() }, new Set())!.order.map((r) => r.to);
    expect([at(1), at(2)]).toEqual([[], ["/words?sign=ink-ink"]]);
  });

  // Regression (2026-12-24): a game with a word of its own for where its signs stand had that head and nothing under it.
  it("list the signs under the game's own head for them", () => {
    const e: Partial<Entries> = { say: { over: "Over a thing" }, signs: [{ sign: "hit", name: "Hit", line: "It hits you." }] };
    expect(words(drawn(e, <WordsPage />))).toContain("Over a thing Hit");
  });

  // Regression (Only Skating's lead, 2026-12-24): the page of the words named the signs of what is still ahead, which no list and no search tells of.
  it("name no sign of what still waits, on the page of the words as in the search, and name it once that is reached", () => {
    const e: Partial<Entries> = { words: [{ id: "late", name: "Late", short: "Later.", waits: { unsaid: true, act: 3 } }], foes: [{ ...squid(2), waits: { act: 2 } }], signs: [{ sign: "clock", name: "Clock", line: "It comes late.", to: "t:late" }, { sign: "ink", name: "Ink", line: "It blinds you.", to: "e:squid_2" }, { sign: "hit", name: "Hit", line: "It hits you." }] };
    const listed = (act: number) => [...drawn(e, <WordsPage />, { act, met: new Set() }).matchAll(/data-wk-say="([^"]*)"/g)].map((m) => m[1]);
    const found = (act: number) => ["clock", "ink", "hit"].filter((line) => (resultsOf(wikiOf(e), line, { act, met: new Set() }, new Set())?.order ?? []).some((r) => r.to.startsWith("/words?sign=")));
    expect([1, 2, 3].map(listed)).toEqual([["It hits you."], ["It blinds you.", "It hits you."], ["It comes late.", "It blinds you.", "It hits you."]]);
    expect([1, 2, 3].map(found)).toEqual([["hit"], ["ink", "hit"], ["clock", "ink", "hit"]]);
  });

  it("light the hint that was found, among the others", () => {
    const e = { mistakes: [{ head: "You wait.", text: "It grows." }, { head: "You run.", text: "It follows." }] };
    const [one, other] = drawn(e, <HintsPage asked={[...wikiOf(e).hints.keys()][1]!} />).split("<li").slice(1);
    expect([one!.includes("wk-asked-for"), other!.includes("wk-asked-for")]).toEqual([false, true]);
  });
});

describe("what stands on the page now, as a list", () => {
  const hit = (n: number) => ({ sign: "hit", n: `${n}`, say: `Hits you for ${n}.` });
  const course = { turns: [5, 7, 9].map((n) => ({ signs: [hit(n)] })) };
  const entries: Partial<Entries> = {
    foes: [{ ...squid(1), id: "wolf", name: "Wolf", fights: ["pack"] }],
    fights: [{ id: "pack", name: "The Pack", act: 1, kind: "plain", rows: [{ foe: "wolf", regular: course }] }],
    cards: ["brace", "bite"].map((id) => ({ id, name: cap(id), group: "all", kind: "Blow", words: [], tiers: [{ text: [{ text: "Gain 5." }] }, { text: [{ text: "Gain 8." }] }] })) as unknown as Entries["cards"],
    words: [{ id: "burn", name: "burn", short: "It takes 3 health each turn.", sign: "fire" }, { id: "energy", name: "energy", short: "Pays for cards." }] as unknown as Entries["words"],
  };
  const thing = (to: string, t: Partial<LitThing> = {}): LitThing => ({ to, kind: "thing", parts: [], title: "", says: "", wears: "", ...t });
  const things = [
    thing("e:wolf", { kind: "foe", who: "e1", wears: "12 7 / 20 +3" }),
    // On a phone the plate stands apart from the figure.
    thing("e:wolf", { kind: "sign", who: "e1", wears: "7 / 20" }),
    thing("e:wolf", { kind: "foe", who: "e2", wears: "20 / 20" }), thing("e:wolf", { kind: "foe", who: "e3", wears: "20 / 20" }),
    thing("t:burn", { who: "e1", title: "Burn", wears: "3", says: "It burns off next turn." }),
    thing("t:burn", { who: "e1", title: "Hit", wears: "5", meant: true }),
    thing("c:brace", { kind: "card", zone: "hand" }), thing("c:brace", { kind: "card", zone: "hand" }), thing("c:brace", { kind: "card", zone: "hand", face: { upgraded: true } }),
    thing("c:bite", { zone: "car:1", title: "Bite", says: "It bites as the turn ends. Press it to look." }),
    thing("t:energy", { title: "Energy 3" }),
  ];
  const lit: LitPage = { ...LIT, things, stands: () => things.map(() => null), fight: { id: "pack", turn: 1 }, over: () => [hit(6)] };

  it("has each foe once with its health and what it does now and next, and two alike as one", () => {
    const { foes } = gathered(wikiOf(entries), lit, false);
    expect(foes.map((f) => [f.worn, f.n, f.turns.map((t) => t.signs[0]!.n), f.on.map((r) => r.to)])).toEqual([["7 / 20", 1, ["6", "7"], ["t:burn"]], ["20 / 20", 2, ["6", "7"], []]]);
  });

  it("has the hand as cards, what is laid and the rest as rows, and each leads to its page", () => {
    const { cards, laid, rest } = gathered(wikiOf(entries), lit, false);
    expect(cards).toEqual([{ id: "brace", tier: 0, n: 2 }, { id: "brace", tier: 1, n: 1 }]);
    expect([laid.map((r) => r.to), rest.map((r) => r.to)]).toEqual([["c:bite"], ["t:energy"]]);
    const html = drawn(entries, <NowPage lit={lit} />);
    expect(words(html)).toBe("The Pack Turn 1 Wolf 7 / 20 Now 6 Next 7 Burn 3 It burns off next turn. Wolf ×2 20 / 20 Now 6 Next 7 Your hand 3 ×2 Brace Gain 8. In play Bite It bites as the turn ends. Also here Energy 3 Pays for cards.");
    for (const to of ["e:wolf", "c:brace", "c:bite", "t:burn", "t:energy"]) expect(html).toContain(`data-wk-to="${to}"`);
  });

  // The card games' lead, 2026-12-24: a head for each side of the table, and "what lies in a pile and is not drawn".
  it("has what the page puts under heads of its own there, and with it what lies there undrawn", () => {
    const there = [thing("c:bite", { under: "Yours", title: "Bite", says: "It bites." }), thing("c:bite", { under: "Yours", title: "Bite", says: "It bites." }), thing("t:energy", { under: "Theirs" }), thing("t:burn"), thing("c:brace")];
    const piles = [{ name: "Your graveyard", things: [{ to: "c:brace", tier: 1 }, { to: "c:brace" }, { to: "c:brace" }, { to: "c:gone" }] }, { name: "Theirs", things: [{ to: "c:bite" }] }];
    const html = drawn(entries, <NowPage lit={{ ...LIT, things: there, stands: () => there.map(() => null), piles, fight: { id: "none", turn: 2 } }} />);
    expect(words(html)).toBe("On the page Turn 2 In play Brace Gain 5. Yours 2 Bite ×2 It bites. Theirs 2 Energy Pays for cards. Bite Gain 5. Also here Burn It takes 3 health each turn. Your graveyard 3 Brace+ Gain 8. Brace ×2 Gain 5.");
  });

  // Regression (2026-12-24, seen in a build): "You 6" stood over "Health 47 of 64", the number of his Block.
  it("says of a thing the pair of numbers it wears, whatever number stands before it", () => {
    expect([wornBy({ wears: "6 47 / 64" }, "You"), wornBy({ wears: "You 47/64" }, "You"), wornBy({ wears: "+3" }, "Strong"), wornBy({ wears: "Turn 3" }, "Energy")]).toEqual(["47 / 64", "47 / 64", "+3", null]);
  });

  it("has every card there is as a card where nobody fights", () => {
    const { foes, cards, laid } = gathered(wikiOf(entries), { ...lit, fight: null, over: () => null, things: [thing("c:bite", { zone: "reward" }), thing("e:wolf")] }, false);
    expect([foes.map((f) => [f.worn, f.turns]), cards.map((c) => c.id), laid]).toEqual([[[null, []]], ["bite"], []]);
  });

  it("stands at an address, and says so where nothing is lit", () => {
    expect(placeFrom(wikiOf(entries), "/now")).toEqual({ on: "now" });
    expect(words(drawn(entries, <NowPage lit={LIT} />))).toBe("On the page Nothing here has a page of its own.");
  });
});
