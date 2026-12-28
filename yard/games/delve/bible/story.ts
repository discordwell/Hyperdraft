// Delve's story as data (DESIGN 6.2, 8.1): what stage T2 decided in round 3, written from
// `docs/yard/delve/story/synthesis.md`. The owner sent the stage back (LN48, 2026-12-10: "I just expected more Minecraft
// reference and less like, 'Oh you're underground and chasing down the sun.'"), so this replaces the story of the buried
// sun whole. Its base is draft-3 of round 3; the shape of the data and the foes kept kind for kind are draft-2's. The
// fifteen story checks of `packages/lint/src/story` read it. Section numbers are synthesis.md's.
//
// Every key here names a role, never the title or the hook (LN12, the owner, 2026-12-08: "no identifier in code or
// content carries the title or the hook, so changing either later is cheap"). People are roles (`player`, `villain`,
// `boss-1`), facts are the part they play (`hook.night`, `villain.harm`), scenes are act and slot, and the kit's kinds
// are what each takes off the last boss (`mend`, `call`, `dark`, `blow`). No key carries a word of the title.
//
// The narration says "you" from the first picture to the last. Every line is held to docs/yard/harness/WORDS.md: what a
// person would say, in whole sentences, and no line written so that a fact is in it.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";
import { ACT_TWO_SCENES } from "../content/act2/scenes.ts";
import { ACT3_SCENES } from "../content/act3/scenes.ts";

const n = (text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by: "narrator", text, ...more });
const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));

/** A pool piece with a fight: its way in and its way out (L111). */
const fight = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: true, ...more,
});
const elite = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, opening, close, more), slot: "elite",
});
/** Act 1's middle, where Marl is met: its way in is what has him cornered, and all he says is the same. */
const meetsMarl = (key: string, title: string, opening: string): Scene => ({
  key, act: 1, day: 6, slot: "midpoint", group: "a1.middle", title, fight: true,
  meets: meet(["surveyor", "narrator"]), names: { people: ["boss-1", "villain"] }, states: ["world.under", "boss-1.way"],
  opening: n(opening),
  lines: [
    say("surveyor", "Fifty years I've dug under this meadow, and you're the first company I've had.", { when: "after the fight", dates: [{ since: "surveyor.came", years: 50 }] }),
    say("surveyor", "Under this meadow are caves, and under the caves is his country.", { when: "after the fight" }),
    say("surveyor", "The only way down is the hole in the mountain, and that rock stands in it all day like a plug.", { when: "after the fight" }),
  ],
  close: n("Marl points down his tunnel, toward the hole."),
});
/** A pool piece with nobody to fight. */
const find = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: false, ...more,
});

/** The house is the hook's object: every scene whose words say "house" carries it (default 11). */
const HOUSE = { objects: ["obj.hook"] } as const;

// The owner, 2026-12-20 (LN671): "The mountain can be named "Slop Mountain"". The high ground the house is dug into the
// foot of, with the Great Tor on its top, is that mountain (the story called it the hill). A line a player reads names
// it by this name wherever it may be the first to speak of it; a line after one that named it, in the same fight, may
// say "the mountain". No other name for it stands.
/** The mountain's name. */
export const MOUNTAIN = "Slop Mountain";

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "Wren", role: "detective", want: "a house of her own that stands", fear: "having no roof again", voice: ["You're not walking over my house."] },
  { id: "villain", name: "the King", role: "villain", want: "his sky back, with nothing built on it", fear: "being shut under for good", voice: ["You're building on my roof.", "That up there was my sky, and you've built all over it."] },
  { id: "smith", name: "Keld", role: "recurring", want: "to make one edge from the deepest metal there is", fear: "her hands going cold for good", voice: ["Bring me what you dig, and I'll make you better than that pick."] },
  { id: "trader", name: "Tansy", role: "recurring", want: "a road that is safe after dark", fear: "being caught out at night", voice: ["Never build next to a rock you don't remember."] },
  { id: "surveyor", name: "Marl", role: "recurring", want: "to see the King's country before he dies", fear: "dying in the dark where nobody finds him", voice: ["Fifty years I've dug under this meadow, and you're the first company I've had.", "Plenty of country left down there."] },
  // The two bosses do not speak for the cast list: the Great Tor is a rock, and the Mason says one thing.
  { id: "boss-1", name: "the Great Tor", role: "boss", gone: "a1.close", want: "to flatten everything on the King's roof", fear: "daylight, which stops it where it stands" },
  { id: "boss-2", name: "the Mason", role: "boss", gone: "a2.close", want: "to finish the King's stair to the top", fear: "a stair that falls", voice: ["This stair comes up under your house."] },
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.night", says: "Every night the King’s miners come up out of the ground to pull down what is built in the valley." },
  { id: "villain.wants", says: "The valley is the King's roof, and he wants nothing built on it." },
  { id: "boss-1.harm", says: "On the first night the Great Tor walked over Keld's cottage.", harm: { by: "boss-1", to: "smith" } },
  { id: "boss-1.tie", says: "The Great Tor is the King's.", tie: { from: "boss-1", to: "villain", how: "serves" } },
  { id: "boss-1.way", says: "The only way down is the hole in the mountain, and the Great Tor stands in it." },
  { id: "world.under", says: "Under the meadow are caves, and under the caves is the King's country." },
  { id: "boss-2.stair", says: "A stair is being built up through the caves, toward the meadow and the house." },
  { id: "boss-2.tie", says: "The Mason is building that stair for the King.", tie: { from: "boss-2", to: "villain", how: "serves" } },
  { id: "boss-2.way", says: "The door at the foot of the stair is the only way into the King's country." },
  { id: "boss-2.harm", says: "The Mason took Marl down the stair.", harm: { by: "boss-2", to: "surveyor" } },
  { id: "villain.harm", says: "The King's miners came up through the open door and took the roof off the house.", harm: { by: "villain", to: "player" } },
  { id: "villain.stakes", says: "The King will send his miners up every night until nothing stands in the valley." },
  { id: "kit.what", says: "The King does not fight alone: his keepers stand with him." },
  { id: "kit.fixed", says: "The keystone shuts the King's door." },
];

// ---- 7.1 Act 1, the Long Meadow --------------------------------------------------------------------------------------

const act1: Scene[] = [
  // 8: the intro is three pictures. These are the first two; the call is the third.
  {
    key: "a1.intro", act: 1, day: 0, slot: "intro", title: "Nothing but a Pick",
    meets: meet(["player", "narrator"]), objects: ["obj.hook"],
    lines: [
      n("You're Wren. You came into this valley this morning with nothing."),
      n(`By dark you have a pick, a door, and a house dug into the foot of ${MOUNTAIN}.`),
    ],
  },
  {
    key: "a1.call", act: 1, day: 0.5, slot: "call", title: "The First Night",
    meets: meet(["villain", "narrator"], ["boss-1", "narrator"]), states: ["villain.wants"],
    lines: [
      n("That night the big rock on top of the mountain gets up, and a king climbs out of the hole it was standing in."),
      say("villain", "You're building on my roof."),
      n("His miners come up out of the ground behind him and start down the mountain toward your door."),
    ],
  },
  // Act 1's cold opens: a run sees one. Each is the first night's fight, at your own door.
  // 2026-12-23, as asked: no fight says its opening or its close (content/told.ts). They stand here as its reasons.
  // Their names stand over "The King sent his miners to tear down your house." on the run's first page, so each says whose these
  // are (2026-12-27: a fresh reader was told of miners, and then met wolves).
  { key: "a1.open.wolves", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "The Miners' Wolves", fight: true, names: { people: ["villain"] },
    opening: n(`Wolves come down off ${MOUNTAIN}, straight for your door.`), close: n("The last of them runs back up the mountain.") },
  { key: "a1.open.rocks", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "The Miners' Rocks", fight: true, names: { people: ["villain"] },
    opening: n("The rocks in the meadow get up and walk toward your light."), close: n("They fall apart in front of your door.") },
  { key: "a1.open.floor", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "The Miners' Diggers", fight: true, names: { people: ["villain"], ...HOUSE },
    opening: n("Something is digging up through the floor of your house."), close: n("You fill the hole with stone and sit on it till morning.") },
  {
    key: "a1.morning", act: 1, day: 1.5, slot: "office", title: "The First Morning",
    meets: meet(["smith", "narrator"]), names: { people: ["boss-1", "villain"] },
    states: ["hook.night", "boss-1.harm", "boss-1.tie"],
    lines: [
      n("In the morning an old woman comes down the mountain with a hammer in her belt."),
      say("smith", "You held the night. Nobody's done that here since I was a girl."),
      say("smith", "That rock up there got up last night and walked over my cottage. That's the Great Tor. It's the King's."),
      // 9, the reference's run start: the run's opening choice, three things she saved from the cottage.
      say("smith", "I got these out from under it. Take one."),
      // 5.3: what the dark does on the meadow, as she would warn a newcomer.
      say("smith", "They'll be back tonight. Keep a light by you, or you won't see them coming."),
      say("smith", "Bring me what you dig, and I'll make you better than that pick."),
    ],
  },
  {
    key: "a1.counter", act: 1, day: 1.8, slot: "office", title: "A Mule at the Door",
    meets: meet(["trader", "smith"]),
    lines: [
      n("A woman leads a loaded mule down the road and stops at your door."),
      say("smith", "That's Tansy. She'll sell to anyone still standing."),
      say("trader", "Never build next to a rock you don't remember."),
    ],
  },
  // The middle: a run sees one (2026-12-23). Marl is met in each, and what has him cornered changes.
  meetsMarl("a1.mid", "An Old Tunnel", "In an old tunnel, a rock has an old man cornered."),
  meetsMarl("a1.mid.bear", "Bear and Digger", "A bear has an old man cornered. A digger wants your ore."),
  meetsMarl("a1.mid.cave", "The Cave-In", "An old man's tunnel is caving in, from above and from below."),
  {
    key: "a1.late", act: 1, day: 10, slot: "late", title: "The Bottom of the Hole", fight: true, names: { people: ["boss-1"] },
    opening: n("At the bottom of the hole, rocks stand round something much bigger."),
    close: say("player", "I can hear it breathing."),
  },
  {
    key: "a1.boss", act: 1, day: 12, slot: "boss", title: "The Great Tor", fight: true, names: { people: ["boss-1"], ...HOUSE },
    opening: n("The Great Tor fills the hole."),
    lines: [say("player", "You're not walking over my house.")],
    close: n("It cracks down the middle."),
  },
  // A run ends its first act on one of its bosses (2026-12-24).
  {
    key: "a1.boss.adder", act: 1, day: 12, slot: "boss", title: "The Adder", fight: true, names: HOUSE,
    opening: n("What you took for a root lies across all your blocks, and it lifts its head."),
    close: n("The last piece of it lies still."),
  },
  {
    key: "a1.boss.badger", act: 1, day: 12, slot: "boss", title: "The Badger", fight: true, names: HOUSE,
    opening: n("The hole in the mountain is somebody's sett, and he is home."),
    close: n("He rolls over and doesn't get up."),
  },
  // 8: the closing. One picture, three lines.
  {
    key: "a1.close", act: 1, day: 13, slot: "cutscene", title: "Rubble", names: { people: ["boss-1", "surveyor", "villain"] },
    lines: [
      n("The Great Tor falls apart into blocks."),
      n("Under where it stood, the hole goes on down into the dark."),
      say("surveyor", "Caves first, then his country. Bring plenty of light."),
    ],
  },
  // Act 1's pool: the largest (L15). Each is a day's digging and the night that follows it.
  fight("a1.rock", 1, 2, "The Lone Rock", n("There's a rock in the field that wasn't there yesterday."), n("It falls apart into good square stone."),
    { optional: { name: "Haul the stone home", pays: [{ kind: "card" }] } }),
  { key: "a1.rocks", act: 1, day: 3, slot: "follow-up", follows: "a1.rock", title: "More Rocks", fight: true, names: { people: ["trader"], ...HOUSE },
    opening: n("Three more rocks stand in the field, all facing your house."), close: n("They are three heaps of stone now."),
    optional: { name: "Sell her the stone", pays: [{ kind: "gold", amount: 25 }] } },
  // The fight the owner played as Three Wolves keeps its name (story 12); the flock is who the wolves came for.
  fight("a1.flock", 1, 2, "Three Wolves", n("Wolves have come up out of the hole after the wild sheep."), n("The sheep follow you home."),
    { optional: { name: "Pen them by your door", pays: [{ kind: "heal", amount: 8 }] } }),
  fight("a1.orchard", 1, 2, "The Orchard", n("Something is digging under the trees of an old orchard."), n("The digging stops, and the apples are ripe."),
    { optional: { name: "Fill your pack", pays: [{ kind: "heal", amount: 6 }] } }),
  fight("a1.bear", 1, 3, `Bear in ${MOUNTAIN}`, n("Your pick breaks into a cave, and a bear wakes up."), n("The bear lies down and doesn't get up."),
    { optional: { name: "Light the back of the cave", pays: [{ kind: "card" }] } }),
  fight("a1.vein", 1, 3, "Bluesilver", n(`Your pick rings on bluesilver, loud enough for ${MOUNTAIN} to hear.`), n("The rocks that came to the noise lie in pieces, and the vein is yours."),
    { optional: { name: "Dig out the whole vein", pays: [{ kind: "gold", amount: 25 }] } }),
  find("a1.cottage", 1, 4, "Keld's Cottage", n("Keld's cottage lies flat to the ground, with one footprint across it as long as a cart."), n("Under the stones is her old anvil, still in one piece."),
    { names: { people: ["smith"] }, optional: { name: "Carry the anvil home", pays: [{ kind: "card" }] } }),
  fight("a1.tinker", 1, 4, "Caught Out", n("A tinker sits up a tree, and the night's things wait underneath."), n("The tinker climbs down. \"Light a lamp before you dig,\" he says. \"They come to the sound.\""),
    { optional: { name: "Walk him to your door", pays: [{ kind: "gold", amount: 20 }] } }),
  elite("a1.ice", 1, 4, "The Ice Cave", n("Your pick opens a cave of blue ice. Something in it thaws."), n("It stops moving, and the ice keeps the rest.")),
  fight("a1.down", 1, 5, "Straight Down", n("You dig straight down and drop into a den of wolves."), n("Next time, you'll dig down in steps.")),
  fight("a1.burrow", 1, 5, "The Burrow", n("The ground under your tunnel is hollow, dug toward your house."), n("Their tunnel runs back down, toward the hole."),
    { names: HOUSE, optional: { name: "Follow it a way", pays: [{ kind: "tip" }] } }),
  { key: "a1.diggers", act: 1, day: 7, slot: "follow-up", follows: "a1.burrow", title: "The Burrow's End", fight: true, names: HOUSE,
    opening: n("Diggers as big as carts are tunnelling toward your house."), close: n("They pile up in the tunnel, and the rest turn back.") },
  elite("a1.ring", 1, 6, "The Stone Ring", n(`Rocks stand in a ring on ${MOUNTAIN}, all facing in.`), n("The ring is broken, and the mountain is quieter.")),
  fight("a1.diggings", 1, 7, "The Old Diggings", n("Something is chewing the timber props in Marl's old tunnels."), n("His marks on the wall point deeper."),
    { names: { people: ["surveyor"] }, optional: { name: "Read his marks", pays: [{ kind: "tip" }] } }),
  // 5.3 (LN53): the dark's answer where a player sees it work before he needs it.
  find("a1.seam", 1, 8, "A Lampstone Seam", n("Lampstone glows in a seam, and two rocks sit frozen half out of the wall beside it."), n("You chip the lampstone out, and the rocks don't move."),
    { optional: { name: "Take the whole seam", pays: [{ kind: "card" }] } }),
  fight("a1.mule", 1, 9, "A Side Tunnel", n("Tansy's mule ran off down your tunnel, and something has it cornered."), say("trader", "That mule owes you. So do I."),
    { names: { people: ["trader"] }, optional: { name: "Lead it home", pays: [{ kind: "gold", amount: 20 }] } }),
];

// ---- 7.2 and 7.3, Acts 2 and 3 ---------------------------------------------------------------------------------------
//
// A4 (2026-12-18): the King's Stair's pieces and the King's Country's are written beside their fights, each act's words in
// one place that its fights read (content/act2/scenes.ts, content/act3/scenes.ts). Act 1's stay here, where
// content/act1/index.ts reads them.

export const story: Bible = {
  game: "delve",
  spine: {
    villain: "villain",
    bosses: [
      { act: 1, boss: "boss-1", scene: "a1.boss", why: ["boss-1.harm", "boss-1.tie", "boss-1.way"] },
      { act: 2, boss: "boss-2", scene: "a2.boss", why: ["boss-2.harm", "boss-2.tie", "boss-2.stair", "boss-2.way"] },
      { act: 3, boss: "villain", scene: "a3.boss", why: ["villain.harm", "villain.stakes"] },
    ],
    must: ["hook.night", "villain.wants", "world.under", "kit.what", "kit.fixed"],
    // 7.5: no genre turn. The owner asked for the sandbox itself and a tale that shrinks to a line (LN48).
    turn: null,
  },
  cast,
  facts,
  scenes: [...act1, ...ACT_TWO_SCENES, ...ACT3_SCENES],
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts. The heal's share is A6's; the story asks for full on Regular and near-full on Hard,
  // and into Act 3 for half on Hard (2026-12-24, as asked; content/index.ts `HARD_BOSS_HEALS`).
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1.boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: Where the Houses Go" }, { kind: "opening", scene: "a2.open" }, { kind: "safe", place: "the house" }, { kind: "case", scene: "a2.open.crawlers" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2.boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2.close" }, { kind: "heal", regular: 1, hard: 0.5 }, { kind: "act-card", words: "Act Three: The King's Country" }, { kind: "opening", scene: "a3.open" }, { kind: "safe", place: "the house" }, { kind: "case", scene: "a3.open.folk" }] },
  ],
  // 1 and 8: the house carries the hook from the second picture to the last block on its roof. No other building is
  // called a house: Keld's is a cottage and the King's is a hall.
  objects: [
    { id: "obj.hook", name: "the house", hook: ["house"], held: { "1-2": "Wren", "2-3": "Wren", end: "Wren, with its roof back on" } },
    { id: "obj.fixed", name: "the keystone", held: { end: "the King's door" } },
  ],
  // 7.4: the keepers' things. Each kind is what it takes off the King's side; `door` is the keystone, which every run
  // finds. No piece is given at his hall: a keeper nobody beat stands beside him.
  collectible: {
    act: 3,
    kinds: ["door", "mend", "call", "dark", "blow"],
    fixed: { kind: "door", scene: "a3.mid", name: "the keystone" },
    cap: 4,
    floor: 0,
    promised: [1, 5],
    carried: [{ scene: "a2.horn", kind: "call", name: "a horn, taken on the stair" }],
    finds: [
      { scene: "a3.yard", kind: "mend", name: "the menders' bucket", elite: false },
      { scene: "a3.horns", kind: "call", name: "a horn", elite: false },
      { scene: "a3.thief", kind: "dark", name: "the lamp-thief's sack", elite: true },
      { scene: "a3.bearer", kind: "blow", name: "the shield-bearer's shield", elite: true },
    ],
  },
  // The story's one span: Marl's fifty years under the meadow. No line gives a year or an age.
  chronology: { now: 50, events: { "surveyor.came": 0 } },
  limits: { cutsceneWords: 48 },
  method: {
    "2": { taken: false, because: "the owner asked for the block-world sandbox itself and a tale that shrinks to a line (LN48); a genre turn needs story text in every act" },
    "3": { taken: true },
    "4": { taken: true },
    "5": { taken: true },
    "6": { taken: true },
    "7": { taken: false, because: "there is no genre turn to tease (default 2 is dropped, LN48)" },
    "8": { taken: true },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: true },
  },
};
