// Delve's story as data (DESIGN 6.2, 8.1): what stage T2 decided in round 3, written from
// `docs/yard/delve/story/synthesis.md`. The owner sent the stage back (LN48, 2026-12-10: "I just expected more Minecraft
// reference and less like, 'Oh you're underground and chasing down the sun.'"), so this replaces the story of the buried
// sun whole. Its base is draft-3 of round 3; the shape of the data and the foes kept kind for kind are draft-2's. The
// fifteen story checks of `packages/lint/src/story` read it (harness/checks/story/). Section numbers are synthesis.md's.
//
// Every key here names a role, never the title or the hook (LN12, the owner, 2026-12-08: "no identifier in code or
// content carries the title or the hook, so changing either later is cheap"). People are roles (`player`, `villain`,
// `boss-1`), facts are the part they play (`hook.night`, `villain.harm`), scenes are act and slot, and the kit's kinds
// are what each takes off the last boss (`mend`, `call`, `dark`, `blow`). `test/story.test.ts` reads the title from the
// manifest and fails on any key that carries one of its words.
//
// The narration says "you" from the first picture to the last. Every line is held to docs/yard/harness/WORDS.md: what a
// person would say, in whole sentences, and no line written so that a fact is in it.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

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
/** A pool piece with nobody to fight. */
const find = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: false, ...more,
});

/** The house is the hook's object: every scene whose words say "house" carries it (default 11). */
const HOUSE = { objects: ["obj.hook"] } as const;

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
  { id: "boss-1.way", says: "The only way down is the hole in the hill, and the Great Tor stands in it." },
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
      n("By dark you have a pick, a door, and a house dug into the foot of the hill."),
    ],
  },
  {
    key: "a1.call", act: 1, day: 0.5, slot: "call", title: "The First Night",
    meets: meet(["villain", "narrator"], ["boss-1", "narrator"]), states: ["villain.wants"],
    lines: [
      n("That night the big rock on top of the hill gets up, and a king climbs out of the hole it was standing in."),
      say("villain", "You're building on my roof."),
      n("His miners come up out of the ground behind him and start down the hill toward your door."),
    ],
  },
  // Act 1's cold opens: a run sees one. Each is the first night's fight, at your own door.
  // A4 r1 (2026-12-18, the act-one author; ask G2-piece-lines): every Act 1 fight's opening is said over its stage
  // (content/act1/index.ts reads it here), so each is 12 words or fewer (core content.ts `Line`, lint 20).
  { key: "a1.open.wolves", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "Wolves at the Door", fight: true,
    opening: n("Wolves come down off the hill, straight for your door."), close: n("The last of them runs back up the hill.") },
  { key: "a1.open.rocks", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "Walking Rocks", fight: true,
    opening: n("The rocks in the meadow get up and walk toward your light."), close: n("They fall apart in front of your door.") },
  { key: "a1.open.floor", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "Under the Floor", fight: true, names: HOUSE,
    opening: n("Something is digging up through the floor of your house."), close: n("You fill the hole with stone and sit on it till morning.") },
  {
    key: "a1.morning", act: 1, day: 1.5, slot: "office", title: "The First Morning",
    meets: meet(["smith", "narrator"]), names: { people: ["boss-1", "villain"] },
    states: ["hook.night", "boss-1.harm", "boss-1.tie"],
    lines: [
      n("In the morning an old woman comes down the hill with a hammer in her belt."),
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
  {
    key: "a1.mid", act: 1, day: 6, slot: "midpoint", title: "An Old Tunnel", fight: true,
    meets: meet(["surveyor", "narrator"]), names: { people: ["boss-1", "villain"] }, states: ["world.under", "boss-1.way"],
    opening: n("In an old tunnel, a rock has an old man cornered."),
    lines: [
      say("surveyor", "Fifty years I've dug under this meadow, and you're the first company I've had.", { when: "after the fight", dates: [{ since: "surveyor.came", years: 50 }] }),
      say("surveyor", "Under this meadow are caves, and under the caves is his country.", { when: "after the fight" }),
      say("surveyor", "The only way down is the hole in the hill, and that rock stands in it all day like a plug.", { when: "after the fight" }),
    ],
    close: n("Marl points down his tunnel, toward the hole."),
  },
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
    opening: n("Three more rocks stand in the field, all facing your house."), close: n("They are three heaps of stone now. Tansy will buy some of that."),
    optional: { name: "Sell her the stone", pays: [{ kind: "gold", amount: 25 }] } },
  // The fight the owner played as Three Wolves keeps its name (story 12); the flock is who the wolves came for.
  fight("a1.flock", 1, 2, "Three Wolves", n("Wolves have come up out of the hole after the wild sheep."), n("The sheep follow you home."),
    { optional: { name: "Pen them by your door", pays: [{ kind: "heal", amount: 8 }] } }),
  fight("a1.orchard", 1, 2, "The Orchard", n("Something is digging under the trees of an old orchard."), n("The digging stops, and the apples are ripe."),
    { optional: { name: "Fill your pack", pays: [{ kind: "heal", amount: 6 }] } }),
  fight("a1.bear", 1, 3, "Bear in the Hill", n("Your pick breaks into a cave, and a bear wakes up."), n("The bear lies down and doesn't get up."),
    { optional: { name: "Light the back of the cave", pays: [{ kind: "card" }] } }),
  fight("a1.vein", 1, 3, "Bluesilver", n("Your pick rings on bluesilver, loud enough for the hill to hear."), n("The rocks that came to the noise lie in pieces, and the vein is yours."),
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
  elite("a1.ring", 1, 6, "The Stone Ring", n("Rocks stand in a ring on the hill, all facing in."), n("The ring is broken, and the hill is quieter.")),
  fight("a1.diggings", 1, 7, "Marl's Old Diggings", n("Something is chewing the timber props in Marl's old tunnels."), n("His marks on the wall point deeper."),
    { names: { people: ["surveyor"] }, optional: { name: "Read his marks", pays: [{ kind: "tip" }] } }),
  // 5.3 (LN53): the dark's answer where a player sees it work before he needs it.
  find("a1.seam", 1, 8, "A Lampstone Seam", n("There's a seam of lampstone in the rock, glowing faintly, and two rocks frozen half out of the wall beside it."), n("You chip the lampstone out, and the rocks don't move."),
    { optional: { name: "Take the whole seam", pays: [{ kind: "card" }] } }),
  fight("a1.mule", 1, 9, "Tansy's Mule", n("Tansy's mule ran off down your tunnel, and something has it cornered."), say("trader", "That mule owes you. So do I."),
    { names: { people: ["trader"] }, optional: { name: "Lead it home", pays: [{ kind: "gold", amount: 20 }] } }),
];

// ---- 7.2 Act 2, the King's Stair -------------------------------------------------------------------------------------

const act2: Scene[] = [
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
    meets: meet(["boss-2", "surveyor"]), names: { people: ["villain"] }, states: ["boss-2.tie", "boss-2.way"],
    lines: [
      n("Far down the stair, something huge sets one stone on another."),
      say("surveyor", "That's the King's mason. He's building it up to us."),
      say("surveyor", "It starts at a door in the floor, right at the bottom. That door's the only way into his country."),
      say("player", "Then I'm going down his stair."),
    ],
  },
  { key: "a2.open.crawlers", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Crawlers", fight: true,
    opening: n("Pale crawlers come down the cave wall toward your light."), close: n("They drop off the wall one by one.") },
  { key: "a2.open.watch", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Watch on the Shelf", fight: true, names: { people: ["boss-2"] },
    opening: n("The Mason's watch stands on a shelf of rock above the stair, and they've seen your light."), close: n("They go back down the stair without their lamps.") },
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
  {
    key: "a2.mid", act: 2, day: 6, slot: "midpoint", title: "Marl's Lamp", fight: true, names: { people: ["surveyor", "boss-2"] }, states: ["boss-2.harm"],
    opening: n("Marl's lamp sits on the stair, still lit, and Marl is gone."),
    close: n("Marl has chalked on a step, \"The Mason's got me. Gone down.\""),
  },
  {
    key: "a2.late", act: 2, day: 10, slot: "late", title: "The Foot of the Stair", fight: true,
    opening: n("The stair ends at a door set flat in the floor."),
    close: n("Under the door, something knocks, slow and patient."),
  },
  {
    key: "a2.boss", act: 2, day: 12, slot: "boss", title: "The Mason", fight: true, names: { people: ["surveyor"], ...HOUSE },
    opening: n("The Mason stands on the door, and Marl is tied up on the stair behind him."),
    lines: [say("boss-2", "This stair comes up under your house. I'm nearly done."), say("player", "Let Marl go.")],
    close: n("He falls down his own stair."),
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
  // Act 2's pool.
  fight("a2.lake", 2, 2, "The Still Lake", n("An underground lake lies as flat as glass, and something big moves under it."), n("The water goes still again."),
    { optional: { name: "Fill your flasks", pays: [{ kind: "heal", amount: 8 }] } }),
  fight("a2.moss", 2, 2, "Glow Moss", n("Pale crawlers are grazing on a cave wall furred with glowing moss."), n("The moss glows on without them."),
    { names: HOUSE, optional: { name: "Scrape some off for the house", pays: [{ kind: "card" }] } }),
  // 7.4: the one piece of the kit an earlier act can carry in.
  fight("a2.horn", 2, 3, "The Horn-blower", n("One of the King's horn-blowers has come up the stair to call more of his miners."), n("He drops his horn."),
    { names: { people: ["villain"] }, optional: { name: "Take his horn", pays: [{ kind: "piece" }] } }),
  fight("a2.ravine", 2, 3, "The Ravine", n("Things are climbing out of a crack in the cave floor, deeper than your light."), n("They fall back into the dark."),
    { optional: { name: "Prop a bridge across", pays: [{ kind: "card" }] } }),
  fight("a2.iron", 2, 4, "Lake-iron", n("There's lake-iron along the shore, and your pick rings on it."), n("Whatever heard you is in pieces, and the iron is yours."),
    { optional: { name: "Dig the whole bed", pays: [{ kind: "gold", amount: 30 }] } }),
  fight("a2.scaffold", 2, 4, "The Scaffold", n("The Mason's crew is hauling stone up a scaffold on the cave wall."), n("The scaffold comes down. The stair won't grow tonight."),
    { names: { people: ["boss-2"] }, optional: { name: "Take their good tools", pays: [{ kind: "card" }] } }),
  { key: "a2.foreman", act: 2, day: 6, slot: "follow-up", follows: "a2.scaffold", title: "The Mason's Foreman", fight: true, names: { people: ["boss-2"] },
    opening: n("The Mason's foreman comes looking for his scaffold, with a hammer as big as you are."), close: n("He drops the hammer and runs for the stair.") },
  find("a2.chalk", 2, 5, "Marl's Chalk", n("Marl has chalked an arrow on the wall pointing down, and under it, \"Older than anything up top.\""), n("The stone under the chalk is as cold as ice."),
    { names: { people: ["surveyor"] }, optional: { name: "Read the rest of his marks", pays: [{ kind: "tip" }] } }),
  fight("a2.shell", 2, 5, "Shell and Eel", n("A shell as big as a cart lies coiled on the shore, and something lives in it."), n("The shell is empty now."),
    { optional: { name: "Take its pearl", pays: [{ kind: "gold", amount: 30 }] } }),
  elite("a2.serpent", 2, 6, "The Thing in the Lake", n("The thing under the lake comes up onto the shore."), n("It slides back in and doesn't come up again.")),
  find("a2.camp", 2, 7, "An Old Camp", n("Somebody camped here once and left a bedroll, a cold pan and a lamp gone out."), n("Wrapped in the bedroll is a loaf in a tin, still good."),
    { optional: { name: "Eat it", pays: [{ kind: "heal", amount: 10 }] } }),
];

// ---- 7.3 Act 3, the Old Country --------------------------------------------------------------------------------------

const act3: Scene[] = [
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
  { key: "a3.open.folk", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "His Folk", fight: true, names: { people: ["villain"] },
    opening: n("The King's folk come out of their doors to meet you."), close: n("The rest go back in and shut their doors.") },
  { key: "a3.open.eaters", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "Lamp-eaters", fight: true,
    opening: n("Things that eat light come for your lamp."), close: n("Your lamp is still lit, but only just.") },
  { key: "a3.open.mender", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "A Mender at the Wall", fight: true, names: { people: ["villain"] },
    opening: n("One of the King's menders is building a wall across your road."), close: n("The wall stays half built.") },
  {
    key: "a3.home", act: 3, day: 1.5, slot: "office", title: "No Roof Yet",
    lines: [
      // 6.2: the last thing built on the house, which stands open to the sky all act.
      say("smith", "No roof till he's dealt with. We can still build one more thing."),
      say("trader", "I've never sold so much lampstone in my life."),
      // 5.3: what the dark does under the stone sky.
      say("surveyor", "It's too dim down there to tell what anything's about to do."),
    ],
  },
  {
    key: "a3.mid", act: 3, day: 6, slot: "midpoint", title: "The Keystone", fight: true,
    names: { people: ["surveyor", "villain"] }, objects: ["obj.fixed"], states: ["kit.fixed"],
    opening: n("Marl finds a stone lying in the road, cut to fit a door, and the King's folk are coming for it."),
    lines: [say("surveyor", "That's the stone for his door. It'll shut it.")],
    close: n("You carry the keystone on with you."),
  },
  {
    key: "a3.late", act: 3, day: 10, slot: "late", title: "The King's Gate", fight: true, names: { people: ["villain"] },
    opening: n("His folk stand in rows in front of his hall."),
    close: n("Behind the rows, the King gets up."),
  },
  // 7.4: each keeper beaten on the way is not at his side, and its thing is in your hands. His own call and his own
  // blows stay live whatever the kit holds (LN45, LN54).
  {
    key: "a3.boss", act: 3, day: 12, slot: "boss", title: "The King", fight: true, names: { people: ["villain"] }, states: ["villain.stakes"],
    opening: n("The King stands in his hall and calls his miners up in rows in front of him."),
    lines: [
      say("villain", "Every night I'll come up, until there's nothing left on my roof."),
      say("player", "You took my roof. I'm shutting your door."),
      n("You've got his menders' bucket. Nobody patches him today.", { when: "if the kit holds the bucket" }),
      n("You've got his horn. Fewer come when he calls.", { when: "if the kit holds a horn" }),
      n("You open the thief's sack, and every light it ever stole spills out.", { when: "if the kit holds the sack" }),
      n("His shield-bearer's shield is on your arm, and his first blow lands on it.", { when: "if the kit holds the shield" }),
    ],
    close: n("He goes down on one knee."),
  },
  // 8: the ending. The picture is the house, built from what the run built on it and what it took from the keepers.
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
  // Act 3's pool. Two rooms and two elites give a keeper's thing (7.4); the deeper the keeper, the nearer his hall.
  fight("a3.yard", 3, 3, "The Menders' Yard", n("The King's menders are mixing mortar in a yard of cut stone."), n("They drop their bucket and run."), { names: { people: ["villain"] } }),
  find("a3.table", 3, 2, "A Laid Table", n("A door stands open, and inside is a table laid for people long gone."), n("On the wall hangs a painting of a blue sky."),
    { optional: { name: "Set the chairs straight", pays: [{ kind: "tip" }] } }),
  fight("a3.horns", 3, 5, "The Horn Hall", n("A hall of horn-blowers is practising the King's call."), n("One horn is left lying on the floor."), { names: { people: ["villain"] } }),
  elite("a3.thief", 3, 7, "The Lamp-thief", n("A thief goes by with a sack on its back, glowing through the cloth."), n("The sack is full of every light it ever stole.")),
  fight("a3.fountain", 3, 2, "A Dry Fountain", n("The King's folk stand guard round a fountain that has been dry longer than anyone remembers."), n("You dig under it, and water comes up."),
    { names: { people: ["villain"] }, optional: { name: "Drink", pays: [{ kind: "heal", amount: 8 }] } }),
  find("a3.sky", 3, 4, "The Low Sky", n("Here the stone sky comes down low enough to touch."), n("The stars in it are ore, and your pick can reach one."),
    { optional: { name: "Dig it out", pays: [{ kind: "gold", amount: 30 }] } }),
  elite("a3.bearer", 3, 9, "The Shield-bearer", n("The King's shield-bearer stands behind a shield as tall as a door."), n("The shield falls flat, and it's yours."), { names: { people: ["villain"] } }),
  fight("a3.hounds", 3, 4, "Stone Hounds", n("Hounds of stone have been let out of the King's kennels."), n("They lie down and are only stone again."),
    { names: { people: ["villain"] }, optional: { name: "Look in the kennels", pays: [{ kind: "card" }] } }),
];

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
  scenes: [...act1, ...act2, ...act3],
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts. The heal's share is A6's; the story asks for full on Regular and near-full on Hard.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1.boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The King's Stair" }, { kind: "opening", scene: "a2.open" }, { kind: "safe", place: "the house" }, { kind: "case", scene: "a2.open.crawlers" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2.boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: The Old Country" }, { kind: "opening", scene: "a3.open" }, { kind: "safe", place: "the house" }, { kind: "case", scene: "a3.open.folk" }] },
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
