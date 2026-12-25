// Finding an entry by what a player types (src/find.ts; the owner, 2026-12-24: "I like search features").

import { describe, expect, it } from "vitest";
import type { Entries } from "../src/entries.ts";
import { entryFaults, noEntries } from "../src/entries.ts";
import { cardsAsked, cardsWith, find, indexOf, shownOf, stem, wayNamed } from "../src/find.ts";

const wiki: Entries = {
  ...noEntries({ id: "tiny", title: "Tiny" }),
  cards: [
    { id: "low_wall", name: "Low Wall", kind: "Skill", tiers: [{ cost: "1", text: [{ text: "Gain 5 [[t:block|Block]]." }] }], does: ["block"], words: ["block"] },
    { id: "high_wall", name: "High Wall", kind: "Skill", tiers: [{ cost: "2", text: [{ text: "Gain 12 [[t:block|Block]]." }] }], does: ["block"], words: ["block"] },
    { id: "hammer", name: "Hammer", kind: "Attack", tiers: [{ cost: "1", text: [{ text: "Deal 7 damage. Gain 1 [[t:drag|Drag]]." }] }], does: ["damage"], words: ["drag"], looks: "a head on a chain" },
  ],
  relics: [{ id: "lamp", name: "Lamp", text: "Your first card each turn costs 0." }],
  words: [
    { id: "block", name: "Block", short: "Takes hits for you.", asks: ["armor", "guard"] },
    { id: "drag", name: "Drag", short: "The higher it is, the less energy you get." },
  ],
  foes: [{ id: "crab", name: "Old Pincer", act: 1, role: "boss", health: { regular: "120" }, rule: "It shuts its shell every third turn.", looks: "a red crab", aims: ["back"], fights: ["beach"] }],
  fights: [{ id: "beach", name: "The Beach", act: 1, kind: "boss", rows: [{ foe: "crab", regular: { turns: [{ name: "Snap", signs: [{ sign: "hit", n: "9", say: "Hits you for 9" }] }] } }] }],
  pages: [{ id: "offers", name: "What you are offered", text: ["Each card after a fight is 60% common, 35% uncommon and 5% rare."], asks: ["how rare", "odds"] }],
  aims: { back: "your back carriage" },
  plans: [{ name: "Behind a wall", text: ["Let them tire themselves out."], begins: ["c:low_wall"] }],
  mistakes: [{ head: "You burn all the coal at once.", text: "Every shovel adds [[t:drag|weight]]." }],
  asks: [
    { id: "take-back", on: "t:drag", q: "Can I take back a card I laid?", a: "Yes, until you end your turn.", also: ["I laid the wrong card", "how do I take a card back off a carriage"] },
    { id: "lose-back", on: "t:drag", q: "If two of them go for my back carriage, do I lose two?", a: "No.", also: ["do two hits destroy two carriages"] },
    { id: "does-block-stay", on: "t:block", q: "Does Block stay for the next turn?", a: "No. It is gone when your next turn starts.", also: ["does armor carry over"] },
    { id: "how-is-drag-lost", on: "t:drag", q: "How do I get rid of Drag?", a: "It goes down by 1 each turn." },
  ],
};
const index = indexOf(wiki);
const first = (line: string) => find(index, line)?.hits[0]?.doc.to;
const shown = (line: string) => { const f = find(index, line); return f === null ? null : shownOf(f); };

describe("what a player types", () => {
  it("finds a name whole, by its beginning, and with a slip in it", () => {
    expect([first("low wall"), first("hamm"), first("hamer"), first("OLD PINCER")]).toEqual(["c:low_wall", "c:hammer", "c:hammer", "e:crab"]);
  });

  it("finds a thing by what it looks like, by a player's own word for it and by another game's", () => {
    expect([first("red crab"), first("head on a chain"), first("armor"), first("guard")]).toEqual(["e:crab", "c:hammer", "t:block", "t:block"]);
  });

  // The card games' lead, 2026-12-24: in a card game attack is no damage and mana no energy, and a question for the one found the other.
  it("goes by the game's own list of other games' words where it gives one, and by none where that is empty", () => {
    const by = (same: Entries["same"]) => { const at = indexOf({ ...wiki, ...(same === undefined ? {} : { same }) }); return (line: string) => find(at, line)?.hits.map((h) => h.doc.to) ?? []; };
    expect([by(undefined)("trinket"), by({})("trinket"), by({ trinket: "drag" })("trinket")[0]]).toEqual([["r:lamp"], [], "t:drag"]);
    expect(entryFaults({ ...wiki, same: { mana: "energy" } }).filter((f) => f.startsWith("same"))).toEqual([]);
    expect(entryFaults({ ...wiki, same: { "Mana cost": "energy" } }).filter((f) => f.startsWith("same"))).toHaveLength(1);
  });

  // Regression (2026-12-24): "goon turn 3" found nothing at all, for no page of a foe has the words "turn" and "3".
  it("finds whoever is named whole, whatever else is written beside it", () => {
    expect([first("old pincer turn 3"), first("hammer or wall")]).toEqual(["e:crab", "c:hammer"]);
  });

  it("answers which cards give a thing with the word for it", () => {
    for (const q of ["which cards make block", "what gives block"]) expect([q, shown(q)!.groups[0]?.hits[0]?.doc.to]).toEqual([q, "t:block"]);
  });

  it("finds a card by the number on it", () => {
    expect(first("12 block")).toBe("c:high_wall");
  });

  it("answers a question with the one asked before, however it is put", () => {
    for (const q of ["does block carry over", "does armor stay until next turn", "will my shield still stay next turn?"]) {
      const s = shown(q)!;
      expect([q, s.asksFirst, s.asks[0]?.ask.id]).toEqual([q, true, "does-block-stay"]);
    }
    expect(shown("get rid of drag")!.asks[0]!.ask.id).toBe("how-is-drag-lost");
  });

  // Regression (2026-12-24, lasttrain's lead): "chance of a rare card" opened "Can I take back a card I laid?" before "Which
  // cards you are offered", for "card" stands in half of all questions; and "who hits the back carriage" named no foe.
  it("puts first what answers most of the line, a question or an entry, and a foe where it asks who", () => {
    const chance = shown("chance of a rare card")!, who = shown("who hits the back carriage")!, back = shown("can I take a card back")!;
    expect([chance.asksFirst, chance.groups[0]?.hits[0]?.doc.to]).toEqual([false, "u:offers"]);
    expect([who.asksFirst, who.groups[0]?.hits[0]?.doc.to]).toEqual([false, "e:crab"]);
    expect([back.asksFirst, back.asks[0]?.ask.id]).toEqual([true, "take-back"]);
  });

  // Regression (Only Skating, 2026-12-24): "who is wheels" opened a hunter with wheels on his cart, and Wheels stood under him.
  it("opens whoever is asked after by name, whatever they are, before a foe with that word in his rule", () => {
    const peopled = indexOf({ ...wiki, pages: [...wiki.pages, { id: "shell", name: "Shell", text: ["She sells you cards."] }, { id: "lord", name: "The Lord", text: ["He has the beach."] }] });
    const to = (line: string) => { const s = shownOf(find(peopled, line)!); return [s.asksFirst, s.groups[0]?.hits[0]?.doc.to]; };
    expect([to("who is shell"), to("Who's the Lord?"), to("who shuts its shell")]).toEqual([[false, "u:shell"], [false, "u:lord"], [false, "e:crab"]]);
  });

  it("opens what is named outright before any question about it", () => {
    for (const [line, to] of [["block", "t:block"], ["guard", "t:block"], ["drag", "t:drag"], ["odds", "u:offers"]] as const) {
      const s = shown(line)!;
      expect([line, s.asksFirst, s.groups[0]?.hits[0]?.doc.to]).toEqual([line, false, to]);
    }
  });

  it("lets a word nobody here has used say nothing of what is meant", () => {
    expect(shown("is drag permanent")!.asks[0]!.ask.id).toBe("how-is-drag-lost");
  });

  it("answers what a word means with the word itself", () => {
    const s = shown("what is drag")!;
    expect([s.asksFirst, s.groups[0]?.section, s.groups[0]?.hits[0]?.doc.to]).toEqual([false, "words", "t:drag"]);
  });

  // Regression (two newcomers at the card games' wiki, 2026-12-24): "what does the snail mean" was answered with "What does it mean to counter a spell?".
  it("does not take the question's own word for what is asked", () => {
    const at = indexOf({ ...wiki, asks: [...wiki.asks, { id: "shut", on: "e:crab", q: "What does it mean to shut the shell?", a: "Nothing hurts it then." }] });
    for (const line of ["what does the hammer mean", "meaning of hammer", "hammer means what"]) {
      const s = shownOf(find(at, line)!);
      expect([line, s.asksFirst, s.asks.map((a) => a.ask.id), s.groups[0]?.hits[0]?.doc.to]).toEqual([line, false, [], "c:hammer"]);
    }
  });

  // The card games' lead, 2026-12-24: "a hint is found by the search only when it is written as a question".
  it("finds a sign by what it looks like, by what it is called and by what it means, and by the word it is the sign of where it has one", () => {
    const words = wiki.words.map((w) => (w.id === "drag" ? { ...w, sign: "anchor" } : w)), signs = [
      { sign: "snail", name: "Slow", line: "It acts in your next turn.", looks: "a little snail" }, { sign: "anchor", name: "Weight", line: "Your drag goes up.", to: "t:drag" as const, looks: "a rusty hook" },
    ];
    const at = indexOf({ ...wiki, words, signs }), to = (line: string) => find(at, line)?.hits[0]?.doc.to;
    const slow = "/words?sign=slow-snail";
    expect(["snail", "what does the snail mean", "what does the snail symbol do", "slow", "which sign acts in my next turn"].map(to)).toEqual([slow, slow, slow, slow, slow]);
    expect(["rusty hook", "weight", "what does the hook icon mean"].map(to)).toEqual(["t:drag", "t:drag", "t:drag"]);
    // A sign answers a question that is not about one only where it answers most of it.
    expect(find(at, "does block stay for the next turn")!.hits.map((h) => h.doc.to)).not.toContain(slow);
  });

  // Regression (a stranger at Last Train's wiki, 2026-12-24): "two arrows in a circle", the sign's own words, was answered with
  // "What does the arrow pointing at a carriage mean?", for a line of four words was taken for a question.
  it("answers a line that says how a thing looks with that thing, before any question that has a word of it", () => {
    const asks = [{ id: "arrow", on: "t:drag" as const, q: "What does the arrow pointing at a carriage mean?", a: "It goes for it." }, { id: "hammer", on: "c:hammer" as const, q: "What if I hold the hammer by the arrow?", a: "Nothing." }];
    const at = indexOf({ ...wiki, asks, signs: [{ sign: "turn", name: "Turns round", line: "Your back carriage is your front one.", looks: "two arrows in a circle, a wheel" }, { sign: "rob", name: "Takes money", line: "It takes money.", looks: "a blue card, arrow down" }] });
    const to = (line: string) => { const s = shownOf(find(at, line)!); return s.asksFirst ? s.asks[0]!.ask.id : s.groups[0]?.hits[0]?.doc.to; };
    const [turn, rob] = ["/words?sign=turns-round-turn", "/words?sign=takes-money-rob"];
    expect(["two arrows in a circle", "circle of arrows", "wheel", "what does the wheel mean", "arrow down", "a blue card, arrow down", "what do two arrows in a circle mean"].map(to)).toEqual([turn, turn, turn, turn, rob, rob, turn]);
    // One word of it alone may be anything's, and a name that has it comes first.
    expect(["arrow", "chain", "hammer"].map(to)).toEqual(["arrow", "c:hammer", "c:hammer"]);
  });

  // Regression (Pelagic's lead, 2026-12-25): "looks up" was answered as "looks" is, and an arrow up and one down as one thing.
  it("tells what goes up from what goes down, and either word is no more than half of what is asked", () => {
    const at = indexOf({ ...wiki, signs: [{ sign: "less", name: "Shrinks", line: "Less each turn.", looks: "an arrow pointing down" }, { sign: "more", name: "Swells", line: "More each turn.", looks: "an arrow pointing up" }] });
    const to = (line: string) => find(at, line)?.hits[0]?.doc.to, [less, more] = ["/words?sign=shrinks-less", "/words?sign=swells-more"];
    expect(["arrow up", "arrow down", "pointing up", "a sign with an arrow pointing down"].map(to)).toEqual([more, less, more, less]);
    expect(["how do I pick up the hammer", "do I put the hammer down"].map(to)).toEqual(["c:hammer", "c:hammer"]);
  });

  // The card games' lead, 2026-12-24: "what does the snail mean" led to "What does it mean to counter a spell?".
  it("takes the words a sign is asked after with for no part of what is meant, unless there are no others", () => {
    const ask = (id: string, q: string) => ({ id, on: "t:drag" as const, q, a: "It is." }), at = indexOf({ ...wiki, asks: [ask("counter", "What does it mean to counter a spell here?"), ask("sign", "What is this sign?")] });
    const asked = (line: string) => { const f = find(at, line); return f === null ? null : shownOf(f).asks.map((a) => a.ask.id); };
    expect(["what does the snail mean", "what does the snail symbol mean here"].map(asked)).toEqual([[], []]);
    expect(find(at, "what does the red icon mean")!.hits[0]!.doc.to).toBe("e:crab");
    expect(asked("what does this sign mean")![0]).toBe("sign");
  });

  it("finds a hint by its own words, and by the name of what it is about beside that thing itself", () => {
    const hints = (line: string) => shown(line)!.groups.find((g) => g.section === "hints")?.hits.map((h) => h.doc.to);
    expect([hints("coal"), hints("shovel"), hints("tire themselves out")]).toEqual([["/hints?hint=you-burn-all-the-coal-at-once"], ["/hints?hint=you-burn-all-the-coal-at-once"], ["/hints?hint=behind-a-wall"]]);
    expect([hints("low wall"), hints("drag")]).toEqual([["/hints?hint=behind-a-wall"], ["/hints?hint=you-burn-all-the-coal-at-once"]]);
    expect([first("low wall"), first("drag")]).toEqual(["c:low_wall", "t:drag"]);
  });

  // Regression (2026-12-24, Only Skating): "how do I beat the town clock" answered with two questions about Block, one letter
  // from "clock", and "how do I beat" any boss with how a fight is won, before his page.
  it("opens the foe it asks how to beat, and takes no word of the wiki's for a slip of another", () => {
    const town = indexOf({ ...wiki, foes: [...wiki.foes, { id: "clock", name: "The Town Clock", act: 1, role: "boss", health: { regular: "90" }, rule: "It strikes at the end of your turn.", fights: [] }], asks: [...wiki.asks, { id: "win", on: "t:block", q: "How do I beat them?", a: "Hit them until none stands." }] });
    for (const [line, to] of [["how do I beat the town clock", "e:clock"], ["clock", "e:clock"], ["how to beat old pincer?", "e:crab"]] as const) {
      const s = shownOf(find(town, line)!);
      expect([line, s.asks, s.groups[0]?.hits.map((h) => h.doc.to)]).toEqual([line, [], [to]]);
    }
    expect(shownOf(find(town, "how do I beat them")!).asks[0]?.ask.id).toBe("win");
  });

  // Regression (2026-12-24, Harrow): "How do I beat a boss?" is a question of its wiki, and opened The Dock Boss's page.
  it("answers a question typed as it stands with itself, and takes the game's word for any foe for nobody's name", () => {
    const docks = indexOf({
      ...wiki,
      words: [...wiki.words, { id: "boss", name: "Boss", short: "The last one of an act.", asks: ["chief"] }],
      foes: [...wiki.foes, { id: "dock_boss", name: "The Dock Boss", act: 1, role: "boss", health: { regular: "40" }, rule: "He stacks crates.", fights: [] }],
      asks: [...wiki.asks, { id: "boss-how", on: "t:boss", q: "How do I beat a boss?", a: "Bring him down to 0." }, { id: "drag-is", on: "t:drag", q: "What is Drag?", a: "Weight." }, { id: "pincer", on: "t:block", q: "How do I beat Old Pincer?", a: "Block every third turn." }, { id: "hammer-hot", on: "c:hammer", q: "Is the Hammer hot at once?", a: "Yes." }, { id: "chief-who", on: "t:boss", q: "Who is the chief of an act?", a: "The boss." }],
    });
    const of = (line: string) => { const s = shownOf(find(docks, line)!); return s.asksFirst ? s.asks[0]!.ask.id : s.groups[0]?.hits[0]?.doc.to; };
    expect(["How do I beat a boss?", "how to beat the boss", "What is Drag?", "how do I beat old pincer?"].map(of)).toEqual(["boss-how", "boss-how", "drag-is", "pincer"]);
    expect(["how do I beat the dock boss", "how to beat old pincer"].map(of)).toEqual(["e:dock_boss", "e:crab"]);
    // And whoever asks what a thing is by its name, or by another name it goes by, wants that thing and no question about it.
    expect(["what is the hammer", "what does hammer do", "what is a chief"].map(of)).toEqual(["c:hammer", "c:hammer", "t:boss"]);
  });

  // Regressions (2026-12-24): "what is the boss" missed "The boss", and of two cards named in one question the second was often left out.
  it("takes a name with its article or without, and leaves out no card that is named whole", () => {
    const card = (name: string, text: string) => ({ id: name.toLowerCase(), name, kind: "Skill", tiers: [{ cost: "1", text: [{ text }] }] as const });
    const town = indexOf({
      ...noEntries({ id: "town", title: "Town" }),
      words: [{ id: "boss", name: "The boss", short: "The last one." }, { id: "case", name: "A hard case", short: "Two at once." }, { id: "end", name: "End", short: "The boss stands there, a hard case before him." }],
      foes: [{ id: "bailout", name: "Bailout", act: 1, role: "plain", health: { regular: "30" }, rule: "It pays nobody.", fights: [] }],
      cards: [card("Bailout", "Pay for a card."), card("Loan", "Pay for a card later."), card("Tab", "Pay for a card twice."), card("Unicorn", "It flies."), card("Unicorn Horn", "It is sharp.")],
    });
    const of = (line: string) => shownOf(find(town, line)!).groups.flatMap((g) => g.hits.map((h) => h.doc.to));
    expect(["what is the boss", "what is a hard case", "hard case"].map((line) => of(line)[0])).toEqual(["t:boss", "t:case", "t:case"]);
    expect(["what does bailout do", "who is bailout"].map((line) => of(line)[0])).toEqual(["e:bailout", "e:bailout"]);
    expect([of("does bailout pay for unicorn").includes("c:unicorn"), of("does bailout pay for unicorn horn").includes("c:unicorn")]).toEqual([true, false]);
  });

  it("finds nothing where there is nothing, and says so apart from an empty line", () => {
    expect(shown("zeppelin")).toEqual({ asks: [], asksFirst: false, groups: [], many: 0 });
    expect([find(index, ""), find(index, " ?! ")]).toEqual([null, null]);
  });

  it("knows a word under its endings", () => {
    expect(["hits", "berries", "cards", "ties", "blocked", "bus"].map(stem)).toEqual(["hit", "berry", "card", "tie", "block", "bus"]);
  });

  // Regression (somebody new with Harrow's wiki, 2026-12-24): "which cards have a key" gave the sign's own page and no card.
  it("answers which cards have a thing with those cards: those that wear its sign, else those whose text says it", () => {
    const e: Entries = {
      ...noEntries({ id: "tiny", title: "Tiny" }),
      cards: [["pick", ["key"], []], ["map", [], ["drag", "key"]], ["door", ["key", "eye"], []]].map(([id, face, words]) => ({ id: id as string, name: id as string, kind: "Skill", tiers: [{ cost: "1", text: [] }], face: face as string[], words: words as string[] })),
      words: [{ id: "key", name: "key", short: "It opens.", asks: ["lock"] }, { id: "eye", name: "eye", short: "It sees." }, { id: "drag", name: "drag", short: "It weighs." }, { id: "moon", name: "moon", short: "It shines." }],
    };
    const asked = (line: string): string | null => cardsAsked(e, line);
    expect(["which cards have a key", "what cards have the key on them?", "cards with a lock", "key cards", "show me cards with a key symbol"].map(asked)).toEqual(Array.from({ length: 5 }, () => "key"));
    expect([asked("which cards have an eye"), asked("which cards have drag"), asked("which cards have a moon"), asked("which cards are good"), asked("key")]).toEqual(["eye", "drag", null, null, null]);
    expect(["key", "eye", "drag"].map((word) => cardsWith(e, word).map((c) => c.id))).toEqual([["pick", "door"], ["door"], ["map"]]);
  });

  // The same day: "down the stairs", the name of a step of a fight, found nothing.
  it("finds an event by the name of one of its ways that has an id, and says which", () => {
    const e: Entries = { ...noEntries({ id: "tiny", title: "Tiny" }), events: [{ id: "stairs", name: "Five on the Stairs", kind: "", ways: [{ id: "down", name: "Down the Stairs", when: "On Hard", gives: "He falls." }, { name: "Go home", gives: "Nothing." }] }] };
    const hit = find(indexOf(e), "down the stairs")!.hits[0]!;
    expect([hit.exact, hit.doc.to, wayNamed(hit.doc.entry, "down the stairs"), wayNamed(hit.doc.entry, "go home")]).toEqual([true, "v:stairs", "down", null]);
  });
});
