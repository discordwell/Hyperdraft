// Act 3's story pieces (bible/story.ts section 7.3, `act3`), as the act's fights now hold them (stage A4, the author of
// act three): a drop-in for the bible's `act3` list, which the integrator swaps for this one. Every key, the seam and
// the ending are the bible's; what changed is said on the piece. Every line is held to docs/yard/harness/WORDS.md and
// docs/yard/delve/words/VOICE.md: the narrator says "you", whole sentences, nothing the picture already shows.
//
// Block world plays no story pages (LN306, LN370): the act's opening, its call, its home and the ending are kept here as
// the bible holds them, for the story checks and the record, and no page is put back to pass a check. What a player
// meets of this act in play is each fight's name, its foes, the marks of the kit's four fights on the map, its way in
// said over its stage (narrated, twelve words or fewer: core content.ts `Line`, lint 20) and its way out in the log, as
// act one's and act two's fights say theirs (A4 r1, the integrator: five ways in said shorter so a stage can carry them).

import type { Line, Scene, Speaker } from "../../../../packages/lint/src/story/types.ts";

const n = (text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by: "narrator", text, ...more });
const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });

const fight = (key: string, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act: 3, day, title, slot: "pool", opening, close, fight: true, ...more,
});
const elite = (key: string, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, day, title, opening, close, more), slot: "elite",
});
const find = (key: string, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act: 3, day, title, slot: "pool", opening, close, fight: false, ...more,
});

/** The house is the hook's object: every scene whose words say "house" carries it (bible/story.ts `HOUSE`). */
const HOUSE = { objects: ["obj.hook"] } as const;

export const ACT3_SCENES: Scene[] = [
  {
    key: "a3.open", act: 3, day: 0, slot: "cutscene", title: "No Roof", names: { people: ["villain", "smith"], ...HOUSE }, states: ["villain.harm"],
    lines: [
      n("That night his miners came up through the open door."),
      n("By morning your house had no roof."),
      say("smith", "We held the cellar. Now go and get him."),
    ],
  },
  {
    key: "a3.call", act: 3, day: 0.5, slot: "call", title: "The King's Hall", names: { people: ["villain", "surveyor"] }, states: ["kit.what"],
    lines: [
      n("Far off under the stone sky, the King sits in his hall with his keepers round him."),
      say("villain", "That up there was my sky, and you've built all over it."),
      say("surveyor", "He won't fight you on his own."),
    ],
  },
  // The act's cold opens: a run meets one. 2026-12-18, A4: the first is titled as its fight is ("The Miners", since the
  // join), and says the King's miners where it said his folk.
  { key: "a3.open.folk", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "The Miners", fight: true, names: { people: ["villain"] },
    opening: n("The King's miners come out of their doors to meet you."), close: n("The rest go back in and shut their doors.") },
  { key: "a3.open.eaters", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "Lamp-eaters", fight: true,
    opening: n("Things that eat light come for your lamp."), close: n("Your lamp is still lit, but only just.") },
  { key: "a3.open.mender", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "A Mender at the Wall", fight: true, names: { people: ["villain"] },
    opening: n("One of the King's menders is building a wall across your road."), close: n("The wall stays half built.") },
  {
    key: "a3.home", act: 3, day: 1.5, slot: "office", title: "No Roof Yet",
    lines: [
      say("smith", "No roof till he's dealt with. We can still build one more thing."),
      say("trader", "I've never sold so much lampstone in my life."),
      say("surveyor", "It's too dim down there to tell what anything's about to do."),
    ],
  },
  // The middle, a row every road runs through: a run sees one of two (2026-12-23), and in both they come for the keystone. A
  // miner first, then a mender with a stone hound; or the King's digger, up through the floor of a low gallery.
  {
    key: "a3.mid", act: 3, day: 6, slot: "midpoint", group: "a3.middle", title: "Miner, Hound and Mender", fight: true,
    names: { people: ["surveyor", "villain"] }, objects: ["obj.fixed"], states: ["kit.fixed"],
    opening: n("Marl finds a keystone, and the King's folk want it."),
    lines: [say("surveyor", "That's the stone for his door. It'll shut it.")],
    close: n("You carry the keystone on with you."),
  },
  {
    key: "a3.mid.gallery", act: 3, day: 6, slot: "midpoint", group: "a3.middle", title: "The Low Gallery", fight: true,
    names: { people: ["surveyor", "villain"] }, objects: ["obj.fixed"], states: ["kit.fixed"],
    opening: n("Marl finds a keystone, and the King's digger comes up for it."),
    lines: [say("surveyor", "That's the stone for his door. It'll shut it.")],
    close: n("You carry the keystone on with you."),
  },
  {
    key: "a3.late", act: 3, day: 10, slot: "late", title: "The King's Gate", fight: true, names: { people: ["villain"] },
    opening: n("His folk stand in rows in front of his hall."),
    close: n("Behind the rows, the King gets up."),
  },
  // Each keeper beaten on the way is not at his side, and its thing is in your hands (7.4). His own blows and his call
  // stay live whatever the kit holds (LN45, LN54; content/act3/foes.ts).
  {
    key: "a3.boss", act: 3, day: 12, slot: "boss", title: "The King", fight: true, names: { people: ["villain"] }, states: ["villain.stakes"],
    opening: n("The King stands in his hall and calls his miners up in rows in front of him."),
    lines: [
      say("villain", "Every night I'll come up, until there's nothing left on my roof."),
      say("player", "You took my roof. I'm shutting your door."),
      n("You've got his menders' bucket. Nobody patches him today.", { when: "if the kit holds the bucket" }),
      // 2026-12-18, A4: with the horn nobody answers his call (content/act3/foes.ts), where fewer came.
      n("You've got his horn. Nobody answers when he calls.", { when: "if the kit holds a horn" }),
      n("You open the thief's sack, and every light it ever stole spills out.", { when: "if the kit holds the sack" }),
      n("His shield-bearer's shield is on your arm, and his first blow lands on it.", { when: "if the kit holds the shield" }),
    ],
    close: n("He goes down on one knee."),
  },
  {
    key: "a3.end", act: 3, day: 13, slot: "ending", title: "The Last Block",
    names: { people: ["player", "villain", "smith", "surveyor"], objects: ["obj.hook", "obj.fixed"] },
    lines: [
      n("You climb back up to his door with the keystone."),
      n("You set it in the door, and it fits."),
      n("Under the door, the knocking stops."),
      n("Up top, Keld has the mortar mixed."),
      n("The last block goes on your roof."),
      n("The menders' bucket sits by the step.", { when: "if the kit holds the bucket" }),
      n("His horn hangs over the door.", { when: "if the kit holds a horn" }),
      n("The thief's sack of lights hangs from the rafters.", { when: "if the kit holds the sack" }),
      n("His shield leans by the bunk.", { when: "if the kit holds the shield" }),
      say("surveyor", "Plenty of country left down there."),
      n("That night, nothing comes up out of the ground."),
    ],
  },
  // The act's pool. Two rooms and two elites give a keeper's thing (7.4); each says so on its stop of the map.
  fight("a3.yard", 3, "The Menders' Yard", n("The King's menders are mixing mortar in a yard of cut stone."), n("They drop their bucket and run."), { names: { people: ["villain"] } }),
  find("a3.table", 2, "A Laid Table", n("A door stands open, and inside is a table laid for people long gone."), n("On the wall hangs a painting of a blue sky."),
    { optional: { name: "Set the chairs straight", pays: [{ kind: "tip" }] } }),
  // 2026-12-18, A4: one horn-blower and the miner he calls, where it was a hall of them (the fight holds one caller).
  fight("a3.horns", 5, "The Horn Hall", n("A horn-blower practises the King's call, and a miner comes to it."), n("His horn is left lying on the floor."), { names: { people: ["villain"] } }),
  elite("a3.thief", 7, "The Lamp-thief", n("A thief goes by with a sack that glows through the cloth."), n("The sack is full of every light it ever stole.")),
  fight("a3.fountain", 2, "A Dry Fountain", n("The King's folk guard a fountain that has been dry for years."), n("You dig under it, and water comes up."),
    { names: { people: ["villain"] }, optional: { name: "Drink", pays: [{ kind: "heal", amount: 8 }] } }),
  find("a3.sky", 4, "The Low Sky", n("Here the stone sky comes down low enough to touch."), n("The stars in it are ore, and your pick can reach one."),
    { optional: { name: "Dig it out", pays: [{ kind: "gold", amount: 30 }] } }),
  // 2026-12-18, A4: a mender stands with him, as the fight holds them.
  elite("a3.bearer", 9, "The Shield-bearer", n("The King's shield-bearer stands behind a shield as tall as a door."), n("The shield falls flat, and it's yours."), { names: { people: ["villain"] } }),
  fight("a3.hounds", 4, "Stone Hounds", n("Hounds of stone have been let out of the King's kennels."), n("They lie down and are only stone again."),
    { names: { people: ["villain"] }, optional: { name: "Look in the kennels", pays: [{ kind: "card" }] } }),
];
