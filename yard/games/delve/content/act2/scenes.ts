// Act two's story pieces (bible/story.ts section 7.2, `act2`), as the act's fights now hold them (A4, the act-two author,
// 2026-12-18): a drop-in for the bible's `act2` list, which the integrator swaps for this one, so the words of each
// fight live here once and its fight reads them (fights.ts). Every key, the seam's scenes and the act's cast are the
// bible's; what changed is said on the piece. Every line is held to docs/yard/harness/WORDS.md and
// docs/yard/delve/words/VOICE.md: the narrator says "you", whole sentences, and a fight's way in is said over its
// stage, so it is twelve words or fewer (core content.ts `Line`, lint 20).
//
// Block world plays no story pages (LN306, LN370): the act's opening, its call, its home, its late scene and its closing
// are kept as the bible holds them, for the story checks and the record, and no page is put back to pass a check. Since
// 2026-12-23 no fight says its line or its close either (content/told.ts): what a player meets of this act in play is each
// fight's name, its foes and its place, and one line of the Mason's.

import type { Line, Scene, Speaker } from "../../../../packages/lint/src/story/types.ts";

const n = (text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by: "narrator", text, ...more });
const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });

const fight = (key: string, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act: 2, day, title, slot: "pool", opening, close, fight: true, ...more,
});
const elite = (key: string, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, day, title, opening, close, more), slot: "elite",
});
const find = (key: string, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act: 2, day, title, slot: "pool", opening, close, fight: false, ...more,
});

/** Act 2's middle, where the Mason has taken Marl: what she finds of his, and where he chalked it. */
const tookMarl = (key: string, title: string, opening: string, where: string): Scene => ({
  key, act: 2, day: 6, slot: "midpoint", group: "a2.middle", title, fight: true, names: { people: ["surveyor", "boss-2"] }, states: ["boss-2.harm"],
  opening: n(opening),
  close: n(`Marl has chalked ${where}, "The Mason's got me. Gone down."`),
});

/** The house is the hook's object: every scene whose words say "house" carries it (bible/story.ts `HOUSE`). */
const HOUSE = { objects: ["obj.hook"] } as const;

export const ACT_TWO_SCENES: Scene[] = [
  {
    key: "a2.open", act: 2, day: 0, slot: "cutscene", title: "The Caves", names: { people: ["surveyor"], ...HOUSE }, states: ["boss-2.stair"],
    lines: [
      n("Under the meadow is a cave so big your light can't find the far side."),
      n("A stair winds up through it, half built."),
      say("surveyor", "That's coming up under the meadow. Under your house."),
    ],
  },
  {
    key: "a2.call", act: 2, day: 0.5, slot: "call", title: "The Mason",
    meets: [{ person: "boss-2", by: "surveyor" }], names: { people: ["villain"] }, states: ["boss-2.tie", "boss-2.way"],
    lines: [
      n("Far down the stair, something huge sets one stone on another."),
      say("surveyor", "That's the King's mason. He's building it up to us."),
      say("surveyor", "It starts at a door in the floor, right at the bottom. That door's the only way into his country."),
      say("player", "Then I'm going down his stair."),
    ],
  },
  // The cold opens: a run meets one, as the act's first fight.
  { key: "a2.open.crawlers", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Crawlers", fight: true,
    opening: n("Pale crawlers come down the cave wall toward your light."), close: n("They drop off the wall one by one.") },
  // Said again for the stage (it was 18 words): the Mason is first named in Marl's chalk, at the middle fight.
  { key: "a2.open.watch", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Watch on the Shelf", fight: true,
    opening: n("Men with lamps stand guard on a shelf above the stair."), close: n("They go back down the stair without their lamps.") },
  { key: "a2.open.lake", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Out of the Lake", fight: true,
    opening: n("Eels as long as you are climb out of the lake."), close: n("They slide back under the water.") },
  {
    key: "a2.home", act: 2, day: 1.5, slot: "office", title: "Home, Built Up", names: HOUSE,
    lines: [
      say("smith", "Lake-iron. That's better than anything we've got up here."),
      // 5.3: what the dark does in the caves.
      say("surveyor", "They're half starved down there, and mean with it. Show them a light and they settle."),
      // 6.2: the second thing built on the house.
      say("smith", "There's room for one more thing on the house. What'll it be?"),
    ],
  },
  // The middle: a run sees one (2026-12-23). In each she finds a thing of Marl's and then what he chalked: the Mason has him.
  tookMarl("a2.mid", "A Lamp on the Stair", "Marl's lamp sits on the stair, still lit, and Marl is gone.", "on a step"),
  tookMarl("a2.mid.pack", "The Flooded Stair", "The stair is flooded, and a hod-carrier is wearing Marl's pack.", "on his pack"),
  tookMarl("a2.mid.rope", "Shell and Climber", "Marl's rope hangs down the ravine, and something is climbing it.", "by his rope"),
  {
    key: "a2.late", act: 2, day: 10, slot: "late", title: "The Foot of the Stair", fight: true,
    opening: n("The stair ends at a door set flat in the floor."),
    close: n("Under the door, something knocks, slow and patient."),
  },
  // As the bible has it: his line is the cast list's voice for him (story.cast-wants plays it), and his fight opens on its
  // first sentence (content/told.ts `BOSS_SAYS`).
  {
    key: "a2.boss", act: 2, day: 12, slot: "boss", title: "The Mason", fight: true, names: { people: ["surveyor"], ...HOUSE },
    opening: n("The Mason stands on the door among his cut stone, and Marl is tied up on the stair behind him."),
    lines: [say("boss-2", "This stair comes up under your house. I'm nearly done."), say("player", "Let Marl go.")],
    close: n("He falls down his own stair."),
  },
  // The act's other boss (2026-12-24): a beast that lives here, and nobody's.
  {
    key: "a2.boss.air", act: 2, day: 12, slot: "boss", title: "Bad Air", fight: true,
    opening: n("A toad as wide as the tunnel sits on the last block, and the air in front of it shimmers."),
    close: n("The toad rolls over, and the air clears."),
  },
  // Another of the act's bosses (2026-12-24): a thing of the rock, and nobody's.
  {
    key: "a2.boss.geode", act: 2, day: 12, slot: "boss", title: "The Geode", fight: true,
    opening: n("A boulder full of ore blocks the tunnel, with somebody's pick still stuck in it."),
    close: n("It falls open and stays open."),
  },
  // 7.5: the one surprise the story keeps is this picture, not a turn.
  {
    key: "a2.close", act: 2, day: 13, slot: "cutscene", title: "The Door", names: { people: ["boss-2", "surveyor"] },
    lines: [
      n("The Mason lies at the foot of his stair, and you cut Marl loose."),
      n("Under the door lies a whole country, under a sky of stone."),
      n("Ore glints in that sky like stars."),
      say("surveyor", "Look at that. That was their sky."),
    ],
  },
  // The pool. A way in said again here was over twelve words in the bible; its sense is kept.
  fight("a2.lake", 2, "The Still Lake", n("The lake lies flat as glass, and something big moves under it."), n("The water goes still again."),
    { optional: { name: "Fill your flasks", pays: [{ kind: "heal", amount: 8 }] } }),
  fight("a2.moss", 2, "Glow Moss", n("Pale crawlers are grazing on a cave wall furred with glowing moss."), n("The moss glows on without them."),
    { names: HOUSE, optional: { name: "Scrape some off for the house", pays: [{ kind: "card" }] } }),
  // 7.4: the one piece of the kit an earlier act can carry in.
  fight("a2.horn", 3, "The Horn-blower", n("One of the King's horn-blowers has come up to call his miners."), n("He drops his horn."),
    { names: { people: ["villain"] }, optional: { name: "Take his horn", pays: [{ kind: "piece" }] } }),
  fight("a2.ravine", 3, "The Ravine", n("Things are climbing out of a crack deeper than your light."), n("They fall back into the dark."),
    { optional: { name: "Prop a bridge across", pays: [{ kind: "card" }] } }),
  fight("a2.iron", 4, "Lake-iron", n("There's lake-iron along the shore, and your pick rings on it."), n("Whatever heard you is in pieces, and the iron is yours."),
    { optional: { name: "Dig the whole bed", pays: [{ kind: "gold", amount: 30 }] } }),
  // Its crew is not yet the Mason's by name: a run may meet it before Marl's chalk names him.
  fight("a2.scaffold", 4, "The Scaffold", n("A crew is hauling stone up a scaffold on the cave wall."), n("The scaffold comes down. The stair won't grow tonight."),
    { optional: { name: "Take their good tools", pays: [{ kind: "card" }] } }),
  // The story's follow-up to the Scaffold, built as the act's second harder fight (story 12: the second elites are A4's
  // to build): its way in reads alone, since a run may meet him with no scaffold felled.
  elite("a2.foreman", 6, "The Foreman", n("The foreman swings a hammer as big as you are."), n("He drops the hammer and runs for the stair.")),
  find("a2.chalk", 5, "A Chalk Arrow", n("Marl has chalked an arrow on the wall pointing down, and under it, \"Older than anything up top.\""), n("The stone under the chalk is as cold as ice."),
    { names: { people: ["surveyor"] }, optional: { name: "Read the rest of his marks", pays: [{ kind: "tip" }] } }),
  fight("a2.shell", 5, "Shell and Eel", n("An eel waits beside a shell as big as a cart."), n("The shell is empty now."),
    { optional: { name: "Take its pearl", pays: [{ kind: "gold", amount: 30 }] } }),
  // New: the probe pack's fight the owner played (story 12 keeps its name), the shell-beast alone.
  fight("a2.shellbeast", 4, "The Shell-Beast", n("Something huge lies curled up in a shell on the shore."), n("It pulls back into its shell and stays there.")),
  elite("a2.serpent", 6, "The Thing in the Lake", n("The thing under the lake comes up onto the shore."), n("It slides back in and doesn't come up again.")),
  find("a2.camp", 7, "An Old Camp", n("Somebody camped here once and left a bedroll, a cold pan and a lamp gone out."), n("Wrapped in the bedroll is a loaf in a tin, still good."),
    { optional: { name: "Eat it", pays: [{ kind: "heal", amount: 10 }] } }),
];

/** A piece of the act, by its key. */
export function sceneTwo(key: string): Scene {
  const s = ACT_TWO_SCENES.find((x) => x.key === key);
  if (s === undefined) throw new Error(`content/act2/scenes.ts: act two has no scene ${key}`);
  return s;
}
