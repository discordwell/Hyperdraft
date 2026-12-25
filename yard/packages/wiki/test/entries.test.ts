// What a wiki knows as one file (src/entries.ts; the owner, 2026-12-24): how its text, its addresses and its closed doors
// are read, and what is said of a file that leads nowhere.

import { describe, expect, it } from "vitest";
import type { Entries } from "../src/entries.ts";
import { allEntries, bare, entryFaults, isOpen, linksOf, noEntries, pathOf, placeOf, readEntries, runs } from "../src/entries.ts";
import { foeGoal, markerOf, nameGoal, wordGoal } from "../src/made/mark.ts";
import { stillSaid, straysOf } from "../src/made/strays.ts";
import { toldBy } from "../src/made/told.ts";

const tiny: Entries = {
  ...noEntries({ id: "tiny", title: "Tiny" }),
  groups: [{ id: "walls", name: "Walls", line: "You stand behind them." }],
  cards: [
    { id: "low_wall", name: "Low Wall", kind: "Skill", group: "walls", tiers: [{ cost: "1", text: [{ text: "Gain 5 [[t:block|Block]]." }] }], words: ["block"], goes: [{ head: "With it:", with: ["r:lamp"] }] },
  ],
  relics: [{ id: "lamp", name: "Lamp", text: "Your [[c:low_wall|Low Walls]] stand a turn longer." }],
  words: [{ id: "block", name: "Block", short: "It takes hits for you.", plain: "It takes hits for you until your next turn." }],
  foes: [{ id: "crab", name: "Crab", act: 1, role: "plain", health: { regular: "20" }, rule: "It hits twice.", fights: ["beach"] }],
  fights: [{ id: "beach", name: "The Beach", act: 1, kind: "first", rows: [{ foe: "crab", regular: { turns: [{ signs: [{ sign: "hit", n: "4", say: "Hits you for 4" }], takes: 4 }] } }] }],
  eventKinds: [{ id: "road", name: "On the road", stop: "road" }],
  stops: [{ id: "road", name: "Road", line: "Something happens." }],
  events: [{ id: "well", name: "The Well", kind: "road", ways: [{ name: "Drink", gives: "You heal 5." }] }],
  asks: [{ id: "does-block-last", on: "t:block", q: "Does Block last?", a: "Until your next [[u:turn|turn]]." }],
  pages: [{ id: "turn", name: "A turn", text: ["You play, then they do."] }],
};

describe("words with links in them", () => {
  it("are read as runs, bare, and by where they lead", () => {
    const t = "Gain 5 [[t:block|Block]], then [[c:low_wall|Low Wall]]";
    expect(runs(t)).toEqual([{ text: "Gain 5 " }, { text: "Block", to: "t:block" }, { text: ", then " }, { text: "Low Wall", to: "c:low_wall" }]);
    expect(runs("Nothing here.")).toEqual([{ text: "Nothing here." }]);
    expect(bare(t)).toBe("Gain 5 Block, then Low Wall");
    expect(linksOf(`${t} and [[t:block|Block]]`)).toEqual(["t:block", "c:low_wall"]);
  });
});

describe("a line written by hand", () => {
  it("links by a name on a face or by an id, which says the name as it is now; an id that is nobody's stays for the check to find", () => {
    const wall = { to: "c:low_wall" as const, name: "Low Wall", act: 1 }, crab = { to: "e:crab" as const, name: "Crab", act: 2 };
    const m = markerOf([], new Map([wall, crab].flatMap((x) => [[x.name, x], [x.to, x]] as const)));
    expect(m.mark("[Low Wall], [c:low_wall] and [c:no_wall].", undefined, 1)).toBe("[[c:low_wall|Low Wall]], [[c:low_wall|Low Wall]] and [[c:no_wall|c:no_wall]].");
    expect(m.mark("The [e:crab] comes later, and a [door] is no entry.", undefined, 1)).toBe("The Crab comes later, and a door is no entry.");
    expect(m.mark("[c:low_wall] on its own page.", "c:low_wall")).toBe("Low Wall on its own page.");
  });
});

describe("a line on what goes well together", () => {
  // Regression (seen on the Beast's pages, 2026-12-24): "It counts the Hype you have" stood on Hype Man's page over
  // Trending, whose line it is, and read as said of Hype Man.
  it("stands on the other's page only where it says whose it is", () => {
    const at = (line: string) => toldBy({ play: [], ways: [], mistakes: [], helps: {}, pairs: { dive: { cards: ["lamp"], line } } }, () => false, (said, to) => said.includes(to.slice(2))).pairs;
    expect(at("It counts them all.").get("c:dive")).toEqual([{ head: "It counts them all.", with: ["c:lamp"] }]);
    expect(at("It counts them all.").get("c:lamp")).toEqual([{ head: "Goes well with it", with: ["c:dive"] }]);
    expect(at("Play it first: dive counts them all.").get("c:lamp")).toEqual([{ head: "Play it first: dive counts them all.", with: ["c:dive"] }]);
    expect(at("Play lamp first: dive counts it.").get("c:lamp")).toEqual([{ head: "Goes well with it", with: ["c:dive"] }]);
  });
});

describe("a text's links", () => {
  const [card, foe, book] = [{ to: "c:owed" as const, name: "Big Sal", act: 1 }, { to: "e:sal" as const, name: "Big Sal", act: 1 }, "t:book" as const];
  const m = markerOf([wordGoal(book, ["book"], "Tiny"), nameGoal(card.to, card.name, "Tiny"), foeGoal(foe.to, foe.name, "Tiny", new Set(["Big Sal"]), 1)], new Map([[foe.name, foe], ...[card, foe].map((x) => [x.to, x] as const)]));
  // Harrow, 2026-12-24: in Big Sal's own fight, and on his own page, his name led to the card that shares it.
  it("lead by a name a card and a foe share to the foe, in his own fight, and nowhere on his own page", () => {
    expect(m.mark("Beat Big Sal.")).toBe("Beat [[c:owed|Big Sal]].");
    expect(m.mark("Beat Big Sal.", undefined, 1, ["e:sal"])).toBe("Beat [[e:sal|Big Sal]].");
    expect(m.mark("Big Sal hits.", "e:sal")).toBe("Big Sal hits.");
  });
  it("are none for a word inside the name of a move or a step", () => {
    expect(m.mark("Fill “The book on his wrist” with a book, or “book”.")).toBe("Fill “The book on his wrist” with a [[t:book|book]], or “[[t:book|book]]”.");
    expect(m.mark("“Beat Big Sal” is a step.", undefined, 1, ["e:sal"])).toBe("“Beat [[e:sal|Big Sal]]” is a step.");
  });
});

describe("what waits", () => {
  const at = { act: 1, met: new Set(["crab"]) };
  it("opens by the act reached or by whoever has stood there, and a secret by neither", () => {
    expect(isOpen(undefined, at)).toBe(true);
    expect([isOpen({ act: 1 }, at), isOpen({ act: 2 }, at)]).toEqual([true, false]);
    expect([isOpen({ met: ["crab"] }, at), isOpen({ met: ["crab", "gull"] }, at)]).toEqual([true, false]);
    expect(isOpen({ secret: true, act: 1 }, at)).toBe(false);
  });
});

describe("the file", () => {
  it("is read with what it lacks empty, and not at all where it is another file or a newer one", () => {
    const got = readEntries(JSON.parse(JSON.stringify({ v: 1, game: { id: "tiny", title: "Tiny" }, cards: tiny.cards, foes: "none", how: null, same: { mana: "energy" } })));
    // Regression (2026-12-24): a game's own list of other games' words was dropped, and all were searched with the roguelikes'.
    expect([got?.cards, got?.same]).toEqual([tiny.cards, { mana: "energy" }]);
    expect([got?.foes, got?.how, got?.say]).toEqual([[], null, {}]);
    expect([readEntries(null), readEntries([]), readEntries({ v: 2, game: { id: "tiny", title: "Tiny" } }), readEntries({ v: 1 })]).toEqual([null, null, null, null]);
  });

  it("gives every entry a web address that leads back to it", () => {
    const among = new Map(allEntries(tiny).map((x) => [pathOf(x.to), x.to]));
    for (const x of allEntries(tiny)) expect(placeOf(`#${pathOf(x.to)}`, among)).toEqual({ to: x.to });
    expect(pathOf("c:low_wall")).toBe("/cards/low-wall");
    expect(placeOf("#/foes", among)).toEqual({ section: "foes" });
    expect([placeOf("#/foes/nobody", among), placeOf("#/nowhere", among), placeOf("", among)]).toEqual([{ section: "foes" }, null, null]);
  });
});

describe("what is wrong with a file", () => {
  it("is nothing where every address stands", () => {
    expect(entryFaults(tiny)).toEqual([]);
  });

  it("is said a line each: a link to nobody, a foe with no turns, a kind nobody named", () => {
    const faults = entryFaults({
      ...tiny,
      relics: [{ id: "lamp", name: "Lamp", text: "Burns [[t:oil|Oil]]." }, { id: "lamp", name: "Lamp", text: "Burns [[t:block|Block." }],
      foes: [...tiny.foes, { id: "gull", name: "Gull", act: 1, role: "plain", health: { regular: "9" }, rule: "", fights: [] }],
      events: [{ id: "well", name: "The Well", kind: "sea" }],
    });
    expect(faults).toEqual([
      "r:lamp: stands there twice",
      "r:lamp: has the same web address as r:lamp",
      "r:lamp: nothing stands at t:oil",
      "r:lamp: a link in it is broken: Burns [[t:block|Block.",
      "e:gull: no sentence says what makes it another foe than the rest",
      "e:gull: nothing says what it does turn by turn",
      "v:well: no kind of event has the id sea",
      "v:well: says neither what it does nor what one can choose",
    ]);
  });

  it("is said of a fight told as an event that is not there, and of a fight that is not there told as one", () => {
    const told = { ...tiny, fights: tiny.fights.map((f) => ({ ...f, event: "no_such" })) };
    expect(entryFaults(told)).toEqual(["fight beach: nothing stands at v:no_such"]);
    expect(straysOf({ own: { toldIn: { beach: "well", no_such: "well" } } }, tiny)).toEqual(["toldIn speaks of the fight no_such, which is not there"]);
    const signs = [{ sign: "hit", name: "Hit", line: "It hits you." }];
    expect(straysOf({ own: { signLooks: { hit: "a fist", hits: "a fist" } } }, { ...tiny, signs })).toEqual(["signLooks speaks of the sign hits, which is not there"]);
  });

  it("is said of a picture nobody draws, and of none the game's dress draws itself", () => {
    const pictured: Entries = { ...tiny, sections: { cards: { pic: "section/cards" }, foes: { pic: "section/foes" } } };
    expect(straysOf({ own: { drawn: ["section/cards"] }, draws: (p) => !p.startsWith("section/") }, pictured)).toEqual(["a picture is asked for that is not there: section/foes"]);
  });

  it("is said of a renamed card's old name written out by hand, and never where a link or the search has it", () => {
    const now: Entries = { ...tiny, cards: tiny.cards.map((c) => ({ ...c, looks: "Fence" })), relics: [{ id: "lamp", name: "Lamp", text: "Keep a Fence up. [[c:low_wall|Low Walls]] beat Fences." }] };
    expect(stillSaid({ once: { "c:low_wall": "Fence", "e:crab": "Lamp" } }, now)).toEqual(["relics lamp.text still says Fence, which is now called Low Wall"]);
    expect(stillSaid({}, now)).toEqual([]);
    expect(straysOf({ own: { once: { "c:high_wall": "Hedge" } } }, tiny)).toEqual(["once speaks of c:high_wall, which is not there"]);
  });
});
