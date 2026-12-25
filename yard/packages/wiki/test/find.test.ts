// What a player types opens what he means (src/find.ts; the owner, BRIEF.md 5.138: "I like search features"). Each line
// here was typed by somebody, or is one of its kind; most opened something else first on 24 December 2026.

import { expect, it } from "vitest";
import type { Ask, Entries } from "../src/entries.ts";
import { noEntries } from "../src/entries.ts";
import { cardsAsked, cardsWith, find, indexOf, shownOf, wayNamed } from "../src/find.ts";

const card = (id: string, name: string, text: string, more: Partial<Entries["cards"][number]> = {}): Entries["cards"][number] => ({ id, name, kind: "Skill", tiers: [{ cost: "1", text: [{ text }] }], ...more });
const foe = (id: string, name: string, rule: string, more: Partial<Entries["foes"][number]> = {}): Entries["foes"][number] => ({ id, name, act: 1, role: "boss", health: { regular: "90" }, rule, fights: [], ...more });
const ask = (id: string, on: Ask["on"], q: string, also: readonly string[] = []): Ask => ({ id, on, q, a: "So it is.", also });

const wiki: Entries = {
  ...noEntries({ id: "tiny", title: "Tiny" }),
  cards: [
    card("low_wall", "Low Wall", "Gain 5 [[t:block|Block]].", { does: ["block"], words: ["block"] }),
    card("high_wall", "High Wall", "Gain 12 [[t:block|Block]].", { does: ["block"], words: ["block"] }),
    card("hammer", "Hammer", "Deal 7 damage. Gain 1 [[t:drag|Drag]].", { does: ["damage"], words: ["drag"], looks: "a head on a chain" }),
    card("bailout", "Bailout", "Pay for a card."),
    card("unicorn", "Unicorn", "It flies."),
    card("horn", "Unicorn Horn", "It is sharp."),
  ],
  relics: [{ id: "lamp", name: "Lamp", text: "Your first card each turn costs 0." }],
  words: [
    { id: "block", name: "Block", short: "Takes hits for you.", asks: ["armor", "guard"] },
    { id: "drag", name: "Drag", short: "The higher it is, the less energy you get.", sign: "anchor" },
    { id: "boss", name: "The boss", short: "The last one of an act.", asks: ["chief"] },
  ],
  signs: [
    { sign: "snail", name: "Slow", line: "It acts in your next turn.", looks: "a little snail" },
    { sign: "anchor", name: "Weight", line: "Your drag goes up.", to: "t:drag", looks: "a rusty hook" },
    { sign: "turn", name: "Turns round", line: "Your back carriage is your front one.", looks: "two arrows in a circle, a wheel" },
    { sign: "less", name: "Shrinks", line: "Less each turn.", looks: "an arrow pointing down" },
    { sign: "more", name: "Swells", line: "More each turn.", looks: "an arrow pointing up" },
  ],
  foes: [
    foe("crab", "Old Pincer", "It shuts its shell every third turn.", { looks: "a red crab", aims: ["back"], fights: ["beach"] }),
    foe("clock", "The Town Clock", "It strikes at the end of your turn."),
    foe("dock_boss", "The Dock Boss", "He stacks crates."),
  ],
  fights: [{ id: "beach", name: "The Beach", act: 1, kind: "boss", rows: [{ foe: "crab", regular: { turns: [{ name: "Snap", signs: [{ sign: "hit", n: "9", say: "Hits you for 9" }] }] } }] }],
  events: [{ id: "stairs", name: "Five on the Stairs", kind: "", ways: [{ id: "down", name: "Down the Stairs", when: "On Hard", gives: "He falls." }, { name: "Go home", gives: "Nothing." }] }],
  pages: [
    { id: "offers", name: "What you are offered", text: ["Each card after a fight is 60% common, 35% uncommon and 5% rare."], asks: ["how rare", "odds"] },
    { id: "shell", name: "Shell", text: ["She sells you cards."] },
  ],
  aims: { back: "your back carriage" },
  plans: [{ name: "Behind a wall", text: ["Let them tire themselves out."], begins: ["c:low_wall"] }],
  mistakes: [{ head: "You burn all the coal at once.", text: "Every shovel adds [[t:drag|weight]]." }],
  asks: [
    ask("take-back", "t:drag", "Can I take back a card I laid?", ["I laid the wrong card", "how do I take a card back off a carriage"]),
    ask("lose-back", "t:drag", "If two of them go for my back carriage, do I lose two?", ["do two hits destroy two carriages"]),
    ask("block-stays", "t:block", "Does Block stay for the next turn?", ["does armor carry over"]),
    ask("drag-lost", "t:drag", "How do I get rid of Drag?"),
    ask("win", "t:block", "How do I beat them?"),
    ask("boss-how", "t:boss", "How do I beat a boss?"),
    ask("chief-who", "t:boss", "Who is the chief of an act?"),
    ask("counter", "t:drag", "What does it mean to counter a spell?"),
    ask("arrow", "t:drag", "What does the arrow pointing at a carriage mean?"),
  ],
};
const index = indexOf(wiki);
/** What stands first for a line: a question's id, or where the entry leads. */
const first = (line: string, at = index): string | undefined => {
  const found = find(at, line), shown = found === null ? null : shownOf(found);
  return shown?.asksFirst ? shown.asks[0]!.ask.id : shown?.groups[0]?.hits[0]?.doc.to;
};
const SLOW = "/words?sign=slow-snail", TURN = "/words?sign=turns-round-turn", LESS = "/words?sign=shrinks-less", MORE = "/words?sign=swells-more";

it.each<readonly [string, Readonly<Record<string, readonly string[]>>]>([
  ["finds a thing by its name, whole or begun, with a slip, with its article or without, whatever stands beside it", {
    "c:low_wall": ["low wall"], "c:hammer": ["hamm", "hamer", "hammer or wall"], "e:crab": ["OLD PINCER", "old pincer turn 3"], "t:boss": ["what is the boss", "boss"], "v:stairs": ["down the stairs"],
  }],
  ["finds a thing by how it looks, by the player's word for it, by another game's, and by its number", {
    "e:crab": ["red crab"], "c:hammer": ["head on a chain"], "t:block": ["armor", "guard"], "r:lamp": ["trinket"], "c:high_wall": ["12 block"],
  }],
  ["opens whoever is named before any question about him, and whoever is asked for by what he does", {
    "e:clock": ["how do I beat the town clock", "clock"], "e:crab": ["how to beat old pincer?", "who hits the back carriage", "who shuts its shell"], "e:dock_boss": ["how do I beat the dock boss"],
    "u:shell": ["who is shell"], "c:hammer": ["what is the hammer", "what does the hammer mean", "hammer means what"], "t:drag": ["drag", "what is drag"], "u:offers": ["odds", "chance of a rare card"],
  }],
  ["answers a question with the one it is, however it is put", {
    "block-stays": ["does block carry over", "does armor stay until next turn", "will my shield still stay next turn?"], "drag-lost": ["get rid of drag", "is drag permanent"], "take-back": ["can I take a card back"],
    win: ["how do I beat them"], "boss-how": ["How do I beat a boss?", "how to beat the boss"],
  }],
  ["finds a sign by how it looks and by what it means, and by its word where it has one", {
    [SLOW]: ["snail", "what does the snail mean", "what does the snail symbol do", "slow"], "t:drag": ["rusty hook", "what does the hook icon mean"],
    [TURN]: ["two arrows in a circle", "circle of arrows", "wheel", "what do two arrows in a circle mean"],
  }],
  ["tells what goes up from what goes down", { [MORE]: ["arrow up", "pointing up"], [LESS]: ["arrow down", "a sign with an arrow pointing down"], "c:hammer": ["how do I pick up the hammer", "do I put the hammer down"] }],
])("%s", (_, by) => {
  const lines = Object.entries(by).flatMap(([want, typed]) => typed.map((line) => [line, want]));
  expect(lines.map(([line]) => [line, first(line!)])).toEqual(lines);
});

it("leaves out no card that is named whole, and none of whose name only a part is said", () => {
  const cards = (line: string) => shownOf(find(index, line)!).groups.flatMap((g) => g.hits.map((h) => h.doc.to));
  expect(cards("does bailout pay for unicorn")).toEqual(expect.arrayContaining(["c:bailout", "c:unicorn"]));
  expect(cards("does bailout pay for unicorn horn")).not.toContain("c:unicorn");
});

// The card games' lead, 2026-12-24: in a card game mana is no energy, and a question for the one found the other.
it("goes by the game's own list of other games' words where it gives one, and by none where that is empty", () => {
  expect(first("trinket", indexOf({ ...wiki, same: {} }))).toBeUndefined();
  expect(first("trinket", indexOf({ ...wiki, same: { trinket: "drag" } }))).toBe("t:drag");
});

it("finds a hint by its own words, and beside the thing it is about", () => {
  const hints = (line: string) => shownOf(find(index, line)!).groups.find((g) => g.section === "hints")?.hits.map((h) => h.doc.to);
  expect(["coal", "low wall"].map(hints)).toEqual([["/hints?hint=you-burn-all-the-coal-at-once"], ["/hints?hint=behind-a-wall"]]);
});

it("finds nothing where there is nothing, and says so apart from an empty line", () => {
  expect([shownOf(find(index, "zeppelin")!).many, find(index, ""), find(index, " ?! ")]).toEqual([0, null, null]);
});

// Somebody new with Harrow's wiki, 2026-12-24: "which cards have a key" gave the sign's own page and no card.
it("answers which cards have a thing with those that wear its sign, else those whose text says it", () => {
  const e: Entries = { ...wiki, cards: [card("pick", "Pick", "", { face: ["key"] }), card("map", "Map", "", { face: [], words: ["drag", "key"] })], words: [{ id: "key", name: "key", short: "It opens.", asks: ["lock"] }, ...wiki.words] };
  expect(["which cards have a key", "cards with a lock", "key cards", "show me cards with a key symbol"].map((line) => cardsAsked(e, line))).toEqual(["key", "key", "key", "key"]);
  expect(["which cards are good", "key"].map((line) => cardsAsked(e, line))).toEqual([null, null]);
  expect(["key", "drag"].map((word) => cardsWith(e, word).map((c) => c.id))).toEqual([["pick"], ["map"]]);
});

it("says which way of an event was named", () => {
  const { entry } = find(index, "down the stairs")!.hits[0]!.doc;
  expect(["down the stairs", "go home"].map((line) => wayNamed(entry, line))).toEqual(["down", null]);
});
