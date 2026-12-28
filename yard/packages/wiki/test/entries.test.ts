// What a wiki knows as one file (src/entries.ts): how its links, its addresses and what waits are read, and what is said of
// a file that leads nowhere. What stands in the file of each game is entries/holds.ts's.

import { expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { probe1 } from "../../content-probe/src/index.ts";
import type { Entries } from "../src/entries.ts";
import { allEntries, bare, entryFaults, isOpen, linksOf, noEntries, pathOf, placeOf, readEntries, runs } from "../src/entries.ts";
import { hintFaults } from "../src/hints.ts";
import type { FoesFrom } from "../src/made/foes.ts";
import { fightsOf, foesOf } from "../src/made/foes.ts";
import { foeGoal, markerOf, nameGoal, wordGoal } from "../src/made/mark.ts";
import { movedPages, ruledPages } from "../src/made/moved.ts";
import { stillSaid, straysOf } from "../src/made/strays.ts";
import { toldBy } from "../src/made/told.ts";
import { turnOf } from "../src/made/turns.ts";
import { meantOf } from "../src/meant.ts";

const tiny: Entries = {
  ...noEntries({ id: "tiny", title: "Tiny" }),
  groups: [{ id: "walls", name: "Walls", line: "You stand behind them." }],
  cards: [{ id: "low_wall", name: "Low Wall", kind: "Skill", group: "walls", tiers: [{ cost: "1", text: [{ text: "Gain 5 [[t:block|Block]]." }] }], words: ["block"], goes: [{ head: "With it:", with: ["r:lamp"] }] }],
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

it("reads a text's links as runs, bare, and by where they lead", () => {
  const t = "Gain 5 [[t:block|Block]], then [[c:low_wall|Low Wall]]";
  expect(runs(t)).toEqual([{ text: "Gain 5 " }, { text: "Block", to: "t:block" }, { text: ", then " }, { text: "Low Wall", to: "c:low_wall" }]);
  expect([bare(t), linksOf(`${t} and [[t:block|Block]]`)]).toEqual(["Gain 5 Block, then Low Wall", ["t:block", "c:low_wall"]]);
});

it("links a line by a name or an id, but nobody ahead of his act and no page to itself; a wrong id written by hand stays for the check to find", () => {
  const wall = { to: "c:low_wall" as const, name: "Low Wall", act: 1 }, crab = { to: "e:crab" as const, name: "Crab", act: 2 };
  const m = markerOf([], new Map([wall, crab].flatMap((x) => [[x.name, x], [x.to, x]] as const)));
  expect(m.mark("[Low Wall], [c:low_wall] and [c:no_wall].", undefined, 1)).toBe("[[c:low_wall|Low Wall]], [[c:low_wall|Low Wall]] and [[c:no_wall|c:no_wall]].");
  expect(m.mark("The [e:crab] comes later, and a [door] is no entry.", undefined, 1)).toBe("The Crab comes later, and a door is no entry.");
  expect(m.mark("[c:low_wall] on its own page.", "c:low_wall")).toBe("Low Wall on its own page.");
  const said = markerOf([foeGoal(crab.to, crab.name, "Tiny", new Set(["Crab"]), crab.act)], new Map());
  expect([1, 2].map((act) => said.mark("It calls a Crab.", "c:low_wall", act))).toEqual(["It calls a Crab.", "It calls a [[e:crab|Crab]]."]);
});

// Harrow, 2026-12-24: in Big Sal's own fight, and on his own page, his name led to the card that shares it.
it("leads by a name a card and a foe share to the foe in his own fight, and by no word inside another name", () => {
  const [card, foe, book] = [{ to: "c:owed" as const, name: "Big Sal", act: 1 }, { to: "e:sal" as const, name: "Big Sal", act: 1 }, "t:book" as const];
  const m = markerOf([wordGoal(book, ["book"], "Tiny"), nameGoal(card.to, card.name, "Tiny"), foeGoal(foe.to, foe.name, "Tiny", new Set(["Big Sal"]), 1)], new Map([[foe.name, foe], ...[card, foe].map((x) => [x.to, x] as const)]));
  expect([m.mark("Beat Big Sal."), m.mark("Beat Big Sal.", undefined, 1, ["e:sal"]), m.mark("Big Sal hits.", "e:sal")]).toEqual(["Beat [[c:owed|Big Sal]].", "Beat [[e:sal|Big Sal]].", "Big Sal hits."]);
  expect(m.mark("Fill “The book on his wrist” with a book.")).toBe("Fill “The book on his wrist” with a [[t:book|book]].");
});

it("counts every blow of a turn in what it takes", () => {
  const chips = [{ glyph: "hit", n: 3, times: 4, tip: "Flurry: 3 damage, four times." }, { glyph: "block", n: 5, times: 1, tip: "Gains 5 Block." }];
  expect(turnOf("Flurry", meantOf(chips, "Flurry"))).toMatchObject({ takes: 12, signs: [{ say: "Hits you for 3, four times." }, { say: "Gains 5 Block." }] });
});

// Seen on the Beast's pages, 2026-12-24: "It counts the Hype you have" stood on Hype Man's page over Trending, whose line it
// is, and read as said of Hype Man.
it("puts a line on what goes well together on the other's page only where it says whose it is", () => {
  const at = (line: string) => toldBy({ play: [], ways: [], mistakes: [], helps: {}, pairs: { dive: { cards: ["lamp"], line } } }, () => false, (said, to) => said.includes(to.slice(2))).pairs.get("c:lamp");
  expect(at("It counts them all.")).toEqual([{ head: "Goes well with it", with: ["c:dive"] }]);
  expect(at("Play it first: dive counts them all.")).toEqual([{ head: "Play it first: dive counts them all.", with: ["c:dive"] }]);
});

it("opens what waits by the act reached or by whoever has stood there, and a secret by neither", () => {
  const open = (waits: Parameters<typeof isOpen>[0]) => isOpen(waits, { act: 1, met: new Set(["crab"]) });
  expect([undefined, { act: 1 }, { met: ["crab"] }].map(open)).toEqual([true, true, true]);
  expect([{ act: 2 }, { met: ["crab", "gull"] }, { secret: true as const, act: 1 }].map(open)).toEqual([false, false, false]);
});

// 2026-12-24: a game's own list of other games' words was dropped as its file was read, and all were searched with the roguelikes'.
it("reads a file with what it lacks empty, and none that is another file or a newer one", () => {
  const got = readEntries(JSON.parse(JSON.stringify({ v: 1, game: tiny.game, cards: tiny.cards, foes: "none", how: null, same: { mana: "energy" } })));
  expect([got?.cards, got?.same, got?.foes, got?.how, got?.say]).toEqual([tiny.cards, { mana: "energy" }, [], null, {}]);
  expect([null, [], { v: 2, game: tiny.game }, { v: 1 }].map(readEntries)).toEqual([null, null, null, null]);
});

it("gives every entry a web address that leads back to it, and one that leads nowhere to none", () => {
  const among = new Map(allEntries(tiny).map((x) => [pathOf(x.to), x.to]));
  for (const x of allEntries(tiny)) expect(placeOf(`#${pathOf(x.to)}`, among)).toEqual({ to: x.to });
  expect(["#/foes", "#/foes/nobody", "#/nowhere", ""].map((at) => placeOf(at, among))).toEqual([{ section: "foes" }, { section: "foes" }, null, null]);
});

// 2026-12-24: a sign that says "Hits a carriage" led to the page a rule once had, and to nothing.
it("leads an address that has moved to the entry that tells it now", () => {
  const among = [{ to: "t:yard", name: "the Dead Yard" }, { to: "v:wreck", name: "The Wreck" }, { to: "s:wreck-2", name: "Wreck" }] as const;
  expect([...movedPages([{ id: "a1-yard", title: "Dead Yard" }, { id: "wreck-2", title: "The Wreck" }, { id: "x", title: "Nowhere" }], among)]).toEqual([["u:a1-yard", "t:yard"], ["u:wreck-2", "s:wreck-2"]]);
  const words = [{ id: "carriage", rules: ["cars", "sit-out", "car-hit"] }, { id: "block", rules: ["car-hit"] }];
  expect(Object.fromEntries(ruledPages(words))).toEqual({ "u:car-hit": "t:block", "u:cars": "t:carriage", "u:sit-out": "t:carriage" });
});

it("finds nothing wrong with a whole file, and says each fault of another", () => {
  expect(entryFaults(tiny)).toEqual([]);
  const faults = (more: Partial<Entries>): string => entryFaults({ ...tiny, ...more }).join("\n");
  const lamp = { id: "lamp", name: "Lamp", text: "Burns [[t:oil|Oil]]." };
  expect(faults({ relics: [lamp] })).toContain("nothing stands at t:oil");
  expect(faults({ relics: [...tiny.relics, { ...lamp, text: "Burns [[t:block|Block." }] })).toMatch(/r:lamp: stands there twice\n(.*\n)*r:lamp: a link in it is broken/);
  expect(faults({ foes: [...tiny.foes, { ...tiny.foes[0]!, id: "gull", name: "Gull", rule: "", fights: [] }] })).toMatch(/^e:gull: .*\ne:gull: nothing says what it does turn by turn$/);
  expect(faults({ events: [{ id: "well", name: "The Well", kind: "sea" }] })).toContain("v:well: no kind of event has the id sea");
  expect(faults({ fights: tiny.fights.map((f) => ({ ...f, event: "no_such" })) })).toBe("fight beach: nothing stands at v:no_such");
  expect(faults({ same: { "Mana cost": "energy" } })).toContain("same");
  expect(faults({ words: [{ ...tiny.words[0]!, plain: "[c:low_wall] takes hits for you." }] })).toMatch(/^t:block: its plain words read out an address/);
});

it("says what a game's own lines name that is not there: a fight, a sign, a picture, an old name still written out", () => {
  expect(straysOf({ game: probe1, own: { toldIn: { beach: "well", no_such: "well" }, signLooks: { hit: "a fist" }, once: { "c:high_wall": "Hedge" } } }, tiny)).toEqual(expect.arrayContaining([expect.stringContaining("the fight no_such"), expect.stringContaining("the sign hit"), expect.stringContaining("c:high_wall")]));
  expect(straysOf({ game: probe1, own: { drawn: ["section/cards"] }, draws: (p) => !p.startsWith("section/") }, { ...tiny, sections: { cards: { pic: "section/cards" }, foes: { pic: "section/foes" } } })).toEqual([expect.stringMatching(/section\/foes$/)]);
  const now: Entries = { ...tiny, cards: tiny.cards.map((c) => ({ ...c, looks: "Fence" })), relics: [{ id: "lamp", name: "Lamp", text: "Keep a Fence up. [[c:low_wall|Low Walls]] beat Fences." }] };
  expect(stillSaid({ once: { "c:low_wall": "Fence" } }, now)).toEqual(["relics lamp.text still says Fence, which is now called Low Wall"]);
});

it("says which foe has no line in a game's hints, and what they name that the game does not have", () => {
  const ids = { cards: new Set(["cut"]), relics: new Set<string>(), foes: new Set(["crab"]) }, whole = { play: ["You play."], ways: [{ name: "Cut", lines: [], cards: ["cut"] }], mistakes: ["You wait."], helps: { crab: "Hit it." } };
  expect(hintFaults(whole, ids)).toEqual([]);
  expect(hintFaults({ ...whole, ways: [{ name: "Cut", lines: [], cards: ["cuts"] }], helps: { crabb: "?" }, pairs: { boat: {} } }, ids).join("\n")).toMatch(/id cuts\n.*id crabb\n.*crab has no line\n.*id boat$/);
});

// A fight that is told as an event trades no blows, and a foe's blows may hang on what is played.
it("gives no turns to a fight that is told as an event, nor to a foe that is said to have none", () => {
  const from: FoesFrom = { game: probe1, own: {}, read: { signs: () => [{ glyph: "hit", n: 1, times: 1, say: "Hits you for 1." }], unhidden: (s) => s }, unsaid: new Set(), comesBack: {} };
  const m = markerOf([], new Map()), told = (own: FoesFrom["own"]) => fightsOf({ ...from, own }, m), plain = told({});
  const row = plain[0]!.rows.find((r) => r.regular.turns.length > 0)!;
  const fight = told({ toldIn: { [plain[0]!.id]: "well" } })[0]!;
  expect([fight.event, fight.rows.map((r) => r.foe), fight.rows.flatMap((r) => r.regular.turns)]).toEqual(["well", plain[0]!.rows.map((r) => r.foe), []]);
  const its = told({ foes: { [row.foe]: { turns: false } } })[0]!.rows.find((r) => r.foe === row.foe)!;
  expect([...its.regular.turns, ...(its.hard?.turns ?? [])]).toEqual([]);
  // Regression (2026-12-26): the page of one that no fight sends told its turns all the same, and a hit that grows by the cards played as 16 where it begins at 10.
  const alone = (own: FoesFrom["own"]) => foesOf({ ...from, own }, [], m).find((f) => f.id === row.foe)!.alone;
  expect(alone({})!.regular.turns).not.toEqual([]);
  expect(alone({ foes: { [row.foe]: { turns: false } } })).toEqual({ regular: { turns: [] } });
});

// Regression (2026-12-26): one who comes back into his own fight had his turns told as if he stood alone in another room, so a hit that needs who is there with him was missing.
it("tells one that comes into a fight by its turns there, from just before it comes", () => {
  const foes = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []);
  const oneLess = (s: GameState): GameState => (s.screen.screen === "encounter" ? { ...s, screen: { ...s.screen, enc: { ...s.screen.enc, enemies: foes(s).slice(1) } } } : s);
  // Each here hits once for everybody who stands there: three in this fight as it begins.
  const read: FoesFrom["read"] = { signs: (s) => [{ glyph: "hit", n: foes(s).length, times: 1, hurts: "you", say: "It hits you." }], unhidden: (s) => s };
  const own: FoesFrom["own"] = { foes: { m_rat: { comesInto: { fight: "g_rats", from: oneLess } } } };
  const its = foesOf({ game: probe1, own, read, unsaid: new Set(), comesBack: {} }, [], markerOf([], new Map())).find((f) => f.id === "m_rat")!.alone!;
  expect(new Set(its.regular.turns.map((x) => x.takes))).toEqual(new Set([2]));
});
