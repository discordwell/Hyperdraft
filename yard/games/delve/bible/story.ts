// Delve's story as data (DESIGN 6.2, 8.1): what stage T2 decided, written from `docs/yard/delve/story/synthesis.md`,
// which builds it from draft-3 of round 1 with grafts from the other drafts. The fifteen story checks of
// `packages/lint/src/story` read it (harness/checks/story/). Section numbers below are synthesis.md's.
//
// Every key here names a role, never the title or the hook (LN12, the owner, 2026-12-08: "no identifier in code or
// content carries the title or the hook, so changing either later is cheap"). People are roles (`player`, `villain`,
// `boss-1`), facts are the role they play in the story (`hook.loss`, `villain.harm`, `turn`), scenes are act and
// slot. `test/story.test.ts` reads the title from the manifest and fails on any key that carries one of its words.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const n = (text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by: "narrator", text, ...more });
const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
/** A hint at the turn (default 7), with the plain cover the same scene says, or null where nothing explains it. */
const tease = (by: Speaker, text: string, cover: string | null): Line => ({ by, text, hint: { cover } });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));

/** A pool case with a fight: its way in and its way out (L111). */
const fight = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: true, ...more,
});
const elite = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, opening, close, more), slot: "elite",
});

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "Wren", role: "detective", born: 295, want: "the morning back, and her mother home", fear: "that the dark is all there is now", voice: ["It's pulling. Down, back where it came from."] },
  { id: "villain", name: "Aldous Stowe", role: "villain", born: 242, want: "a day that never ends, for everyone who follows him", fear: "the dark", voice: ["Come down into the day.", "The night took mine. It will take yours."] },
  { id: "mother", name: "Hester", role: "recurring", born: 272, want: "warmth and safety for Wren", fear: "another long frost", voice: ["He has real daylight, Wren."] },
  { id: "winder", name: "Amos Brack", role: "recurring", born: 252, want: "to bring the house, and his son, back up", fear: "the chain's end", voice: ["One bell, I pull you home. Three bells, I let you down."] },
  { id: "friend", name: "Pip Brack", role: "ally", born: 295, want: "to see the deep", fear: "being forgotten below", voice: ["I kept my lamp lit. I knew you'd come."] },
  { id: "smith", name: "Agnes Keld", role: "recurring", born: 262, want: "to forge an edge that cuts Stowe's walls", fear: "her hands going cold for good", voice: ["Bring me what the stone grew."] },
  // 4: the one recurring person who does not come up. His want is met at the bottom, and the morning costs him.
  { id: "surveyor", name: "Gideon Marl", role: "recurring", born: 232, gone: "a3.end", want: "to read the bottom floor before he dies", fear: "that this age will be laid down and covered, like the rest", voice: ["Every floor was somebody's sky."] },
  { id: "trader", name: "Tansy", role: "recurring", born: 284, want: "her shadow back", fear: "being sent back into the noon", voice: ["Down there, nobody casts a shadow."] },
  { id: "boss-2", name: "Maren", role: "boss", born: 268, gone: "a2.close", want: "to keep the day, and to be Stowe's heir", fear: "the dark: the long frost took her brothers and sister", voice: ["What did the Fell ever give you?"] },
  { id: "boss-1", name: "the Great Tor", role: "boss", gone: "a1.close", want: "to let the dark lie", fear: "daylight", voice: ["Let the dark lie, little light."] },
];

// ---- 3. The facts every run must see, the bosses' reasons, the ties and the turn ------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.loss", says: "The sun went down under the world and did not come up." },
  { id: "hook.object", says: "A splinter of the sun came up the well, and it pulls back down toward the rest." },
  { id: "villain.holds", says: "Aldous Stowe holds the sun in his hall below." },
  { id: "villain.why", says: "The long frost took Stowe's wife and son; he swore no night would take anyone again." },
  { id: "villain.wants", says: "Stowe wants the splinter: the sun won't sit whole in his cage without it." },
  { id: "mother.went-down", says: "Hester, Wren's mother, went down with Stowe." },
  { id: "boss-1.gone", says: "The Great Tor, the hill's crown rock, is gone from the hilltop." },
  { id: "boss-1.harm", says: "The Great Tor tore the first house off its chain, with Pip inside.", harm: { by: "boss-1", to: "friend" } },
  { id: "boss-1.blocks", says: "Nothing goes down the well past the Great Tor." },
  { id: "trader.lost", says: "Tansy ran from Stowe's hall without her shadow." },
  { id: "world.floors", says: "Every floor below was once a world with its own sky." },
  { id: "world.ripening", says: "The sun walks under the world each night, and stone ripens where it passes." },
  { id: "boss-1.tie", says: "Stowe woke the Great Tor and set him on the throat.", tie: { from: "boss-1", to: "villain", how: "serves" } },
  { id: "boss-1.fear", says: "Daylight is the only thing the Great Tor fears." },
  { id: "world.daylight", says: "A pail of daylight turns the risen stones back to stone." },
  { id: "boss-2.tie", says: "Maren holds the Salt Stair for Stowe.", tie: { from: "boss-2", to: "villain", how: "serves" } },
  { id: "boss-2.blocks", says: "Only the Salt Stair goes down to the Roots." },
  { id: "boss-2.harm", says: "Maren took Marl down the stair for Stowe.", harm: { by: "boss-2", to: "surveyor" } },
  { id: "villain.stakes", says: "The night above lasts as long as Stowe holds the sun." },
  { id: "villain.harm", says: "Nobody in the Noon Hall has slept since the sun went under; Hester is among them.", harm: { by: "villain", to: "mother" } },
  { id: "kit.what", says: "Stowe keeps the morning in his rooms: the dew, the larks, the colour, the warmth." },
  { id: "kit.why", says: "The morning walks ahead of the sun; caught, the sun can't follow it." },
  { id: "kit.fixed", says: "The eastern door's pin lets the sun walk on." },
  { id: "turn", says: "The sun is alive: Stowe has caged a traveller, not a lamp." },
];

// ---- 7.1 Act 1, the Fell: the night that stayed ----------------------------------------------------------------------

const act1: Scene[] = [
  {
    key: "a1.intro", act: 1, day: 0, slot: "intro", title: "The Light in the Well",
    meets: meet(["player", "narrator"], ["winder", "narrator"]),
    objects: ["obj.hook"], states: ["hook.loss", "hook.object"],
    lines: [
      n("Every night the sun goes down under the world. Every morning it comes up."),
      n("Tonight, at midnight, the village well fills with light."),
      say("winder", "Wren! Wind it up. Gently."),
      n("In the bucket: a splinter of the sun, white, and humming."),
      say("player", "It's pulling. Down, back where it came from."),
      n("Morning does not come."),
    ],
  },
  {
    key: "a1.call", act: 1, day: 0.5, slot: "call", title: "The Old Master Comes Up",
    meets: meet(["villain", "winder"], ["mother", "narrator"], ["boss-2", "villain"], ["boss-1", "narrator"]),
    names: { objects: ["obj.hook"] },
    states: ["villain.holds", "villain.why", "villain.wants", "mother.went-down", "boss-1.gone"],
    lines: [
      n("Hours past dawn, the sky is still dark. Someone climbs up the well."),
      say("winder", "Aldous Stowe. He went down thirty winters back, after the long frost.", { dates: [{ since: "villain.went-down", years: 30 }] }),
      say("villain", "I have the sun in my hall below. Come down into the day."),
      say("villain", "The long frost took my Elin and my boy. No night takes anyone again."),
      n("Half the village follows his pail of daylight down the well. Hester goes first."),
      say("mother", "He has real daylight, Wren."),
      say("villain", "That splinter is mine. The sun won't sit whole without it."),
      n("He reaches for it, and it burns his hand."),
      say("villain", "Come down when you're cold enough. Maren, the pails."),
      say("boss-2", "Yes, Master."),
      n("On the hilltop, the Great Tor, the Fell's old crown rock, is gone."),
    ],
  },
  {
    key: "a1.house", act: 1, day: 0.7, slot: "office", title: "The Hanging House",
    meets: meet(["smith", "winder"], ["friend", "winder"]),
    objects: ["obj.home"], names: { objects: ["obj.hook"], people: ["boss-1"] },
    states: ["boss-1.harm", "boss-1.blocks"],
    lines: [
      say("winder", "Agnes Keld has forged a hook. We hang a house and follow it down."),
      say("winder", "My boy Pip rides it first, to see how deep."),
      say("friend", "Lower away!"),
      n("Near the hill's root the well narrows: the throat."),
      n("A hand of stone comes up out of the throat and tears the house away, with Pip inside."),
      say("winder", "That's the Great Tor's hand. He's gone down into the hill."),
      say("smith", "Nothing goes down the well past him now. We dig round."),
      n("They hang a second house, higher. It is your home now."),
      // 6.2 (LN14 3 and 4): the home is built up an act at a time, and Keld makes things from what was dug.
      say("smith", "Bare boards. Bring me what you dig, and we'll build her up."),
      say("smith", "I'll make you edges from ore, lights from lampstone, props from slate."),
      tease("player", "It's warmer when I talk to it.", "Keld: metal holds heat, girl."),
      say("smith", "Metal holds heat, girl. Leave it in my forge when you're home."),
      // 5.3 (LN14 5): what the dark does on the Fell.
      say("winder", "Keep a light by you. Past it, you can't see what's coming."),
      say("winder", "One bell, I pull you home. Three bells, I let you down."),
    ],
  },
  {
    key: "a1.counter", act: 1, day: 0.8, slot: "office", title: "Tansy's Counter",
    meets: meet(["trader", "narrator"]), names: { people: ["villain"] }, states: ["trader.lost"],
    lines: [
      n("A woman climbs out of an old working with a pack, and no shadow."),
      say("trader", "Tansy. I traded in Stowe's hall until the noon came."),
      say("trader", "Down there, nobody casts a shadow. Mine stayed behind when I ran."),
      say("trader", "I'll trade you for anything you bring up from below."),
    ],
  },
  // Act 1's cold opens: a run sees one.
  { key: "a1.open.stones", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "The Stones Get Up", fight: true, names: { objects: ["obj.hook"] },
    opening: n("The standing stones on the ridge have turned to face the splinter."), close: n("They fall in pieces. Others on the ridge are turning.") },
  { key: "a1.open.bread", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "The Bread Store", fight: true, names: { people: ["villain"] },
    opening: n("Noonmen are carrying the hill's bread store to the well."), close: n("The bread stays. Stowe's men go down empty-handed.") },
  { key: "a1.open.wolves", act: 1, day: 1, slot: "cold-open", group: "a1.open", title: "Wolves at the Fold", fight: true,
    opening: n("Wolves at the sheepfold, thin as rakes. No dawn sent them home."), close: n("The fold holds. Their howls go down the hill.") },
  {
    key: "a1.mid", act: 1, day: 6, slot: "midpoint", title: "What the Wall Says", fight: true,
    meets: meet(["surveyor", "smith"]), names: { people: ["boss-1", "villain"] }, states: ["world.floors", "world.ripening", "boss-1.tie"],
    opening: n("Halfway down, the well's wall is cut clean, like a loaf."),
    lines: [
      say("smith", "Old Marl reads stone the way I read iron."),
      say("surveyor", "Every floor was somebody's sky."),
      say("surveyor", "Each night the sun walks under all of them. Stone ripens where it passes."),
      say("surveyor", "The Great Tor is a night giant of the first floor. Every dawn made him stone."),
      say("surveyor", "No dawn now. Stowe woke him and set him on the throat."),
      say("surveyor", "Eighty years I've read this hill. I want to read the bottom.", { dates: [{ person: "surveyor", age: 80 }] }),
    ],
    close: n("Below the wall, the dark goes on. You dig."),
  },
  {
    key: "a1.late", act: 1, day: 10, slot: "late", title: "The Throat", fight: true,
    names: { people: ["boss-1", "surveyor"] }, states: ["boss-1.fear"],
    opening: n("The hill's root. Stones stand guard where the well narrows."),
    lines: [say("surveyor", "Daylight made him stone. It's the only thing he fears.")],
    close: say("player", "I can hear him breathing under the floor."),
  },
  {
    key: "a1.boss", act: 1, day: 12, slot: "boss", title: "The Great Tor", fight: true,
    names: { people: ["friend", "villain"], objects: ["obj.hook"] },
    opening: n("The Great Tor fills the throat. Nothing goes down past him."),
    lines: [say("player", "You took Pip."), say("boss-1", "Let the dark lie, little light.")],
    close: n("He reaches for the splinter."),
  },
  // 8: the closing. 7.5: the first thing nothing explains is here, so the turn is teased for two acts, never sprung.
  {
    key: "a1.close", act: 1, day: 13, slot: "cutscene", title: "Stone Again", names: { people: ["boss-1", "winder", "friend"], objects: ["obj.hook"] },
    lines: [
      n("The splinter's light falls on the Great Tor. He goes still."),
      n("Stone again, as every dawn once made him."),
      tease("narrator", "Far below, past the stone, something white blinks.", null),
      n("Far above, Amos rings three bells: down."),
      say("player", "Pip went this way. So did the sun."),
    ],
  },
  // Act 1's pool: the largest (L15).
  fight("a1.trapper", 1, 2, "The Frozen Trapper", n("A trapper stands frozen in the hollow, still holding his snare."), n("You take his snares. Wolves come to the smell of them."),
    { optional: { name: "Reset his snares", pays: [{ kind: "heal", amount: 6 }] } }),
  { key: "a1.cache", act: 1, day: 3, slot: "follow-up", follows: "a1.trapper", title: "The Trapper's Cache", fight: false,
    opening: n("His snares all point one way: a cairn, and a cache under it."), close: n("Coin and a good knife, wrapped in oilcloth."),
    optional: { name: "Open the cache", pays: [{ kind: "gold", amount: 30 }] } },
  fight("a1.hut", 1, 2, "The Shepherds' Hut", n("A family who stayed, wrapped in every blanket they own. Wolves at the door."), n("They give you bread for the road down."),
    { optional: { name: "Walk them to the well", pays: [{ kind: "heal", amount: 8 }] } }),
  fight("a1.mill", 1, 2, "Noonmen at the Mill", n("Stowe's men are carrying the mill's flour to the well."), n("The flour stays. The hill eats tonight."),
    { names: { people: ["villain"] }, optional: { name: "Carry the last sack home", pays: [{ kind: "heal", amount: 5 }] } }),
  fight("a1.rime", 1, 3, "Rime in the Vein", n("A vein of bluesilver, furred with rime. Your pick rings on it."), n("The ringing brought the stones. The vein is yours."),
    { optional: { name: "Dig the whole vein", pays: [{ kind: "gold", amount: 25 }] } }),
  fight("a1.bears", 1, 3, "Bears Awake", n("The bears woke for a spring that never came."), n("They were only hungry. So is the hill.")),
  fight("a1.ice", 1, 4, "The Ice Cave", n("Your pick opens a cave of blue ice. Something in it is thawing."), n("It stops moving. The ice keeps the rest."),
    { optional: { name: "Chip out what the ice kept", pays: [{ kind: "card" }] } }),
  { key: "a1.knocking", act: 1, day: 4, slot: "pool", title: "Knocking", fight: false, names: { objects: ["obj.hook"] },
    opening: n("Something knocks in the rock ahead, three and three."),
    lines: [tease("player", "The splinter turns toward the knocking.", "Rock settles in the cold."), n("Rock settles in the cold, they say.")],
    close: n("A small hand, a crust taken, and the knocking moves on."),
    optional: { name: "Leave it a crust", pays: [{ kind: "gold", amount: 20 }] } },
  elite("a1.ridge", 1, 4, "The Ridge Stone", n("The tallest stone on the ridge has followed your light down."), n("It breaks across the tunnel. It will not get up."),
    { names: { objects: ["obj.hook"] } }),
  fight("a1.pail", 1, 5, "The Dropped Pail", n("A Noonman's pail of daylight lies in a tunnel. Stones stand round it, half asleep."), n("Where its light reached, they had gone back to stone."),
    { states: ["world.daylight"], optional: { name: "Carry the pail", pays: [{ kind: "card" }] } }),
  fight("a1.letter", 1, 5, "Stowe's Letter", n("A Noonman runs for the well with a letter."), say("villain", "Come down. The night took mine. It will take yours."),
    { names: { people: ["villain"] } }),
  fight("a1.old-level", 1, 6, "The Old Level", n("Your great-grandparents' level, cut by hand. Something gnaws in it."), n("Their marks on the wall point deeper."),
    { optional: { name: "Read the old marks", pays: [{ kind: "tip" }] } }),
  fight("a1.spring", 1, 7, "The Frozen Spring", n("The Fell's spring, frozen to the bottom, and things moving in it."), n("Water runs again, a little."),
    { optional: { name: "Cut the spring free", pays: [{ kind: "heal", amount: 6 }] } }),
  elite("a1.captain", 1, 7, "The Noon Captain", n("A captain of Maren's, six men, and a pail of daylight."), n("He goes down the well with nothing."),
    { names: { people: ["boss-2", "villain"], objects: ["obj.hook"] }, lines: [n("He wants the splinter, for Stowe.")] }),
  { key: "a1.wreck", act: 1, day: 9, slot: "pool", title: "The Wreck on the Ledge", fight: false, names: { people: ["friend"], objects: ["obj.home"] },
    opening: n("The first house hangs wrecked on a ledge in the well."), close: n("Pip's lamp is gone. Someone carried it on, down."),
    optional: { name: "Salvage the planks", pays: [{ kind: "gold", amount: 15 }] } },
];

// ---- 7.2 Act 2, the Salt ---------------------------------------------------------------------------------------------

const act2: Scene[] = [
  {
    key: "a2.open", act: 2, day: 0, slot: "cutscene", title: "Down Through the Throat", names: { people: ["boss-2", "villain"] }, states: ["boss-2.tie"],
    lines: [
      n("The house goes down past the stone giant, into white."),
      say("surveyor", "Salt. This was a sea's floor once, with its own sky."),
      n("Far down, one pail of daylight: Maren, on the Salt Stair."),
      say("smith", "She holds the only stair to the bottom. For Stowe."),
    ],
  },
  {
    key: "a2.call", act: 2, day: 0.5, slot: "call", title: "Maren's Word", names: { people: ["boss-2", "villain", "mother"], objects: ["obj.hook"] }, states: ["boss-2.blocks"],
    lines: [
      n("A Noonman waits at the stair's top with a pail and a message."),
      say("boss-2", "Bring the splinter down the stair, and Stowe sends Hester home."),
      say("surveyor", "Only the Salt Stair goes down to the Roots. She holds it."),
      say("smith", "Then we dig to the stair."),
    ],
  },
  { key: "a2.open.eels", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Salt-Eels", fight: true,
    opening: n("Eels of the old sea, white as the salt, wake in the brine crust."), close: n("The crust goes still. The pools glow on.") },
  { key: "a2.open.crust", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "The Brine Crust", fight: true,
    opening: n("The crust cracks under your pick, and the old sea's things climb out."), close: n("They were asleep for a long time. Now they're not.") },
  { key: "a2.open.shelf", act: 2, day: 1, slot: "cold-open", group: "a2.open", title: "Watch on the Shelf", fight: true, names: { people: ["boss-2"] },
    opening: n("Maren's watch on a salt shelf, pails uncovered."), close: n("The shelf is yours. Their pails go down the stair.") },
  {
    key: "a2.house", act: 2, day: 1.5, slot: "office", title: "The House in the Salt", names: { people: ["winder"] },
    lines: [
      n("The house hangs in white. The brine pools glow like a cold sky."),
      say("smith", "Bring me what the stone grew."),
      say("smith", "Salt-age metal. Older and harder. Mind the forge."),
      tease("player", "The salt's warm where the road runs, like a path just walked.", "Keld: salt keeps old heat."),
      say("smith", "Salt keeps old heat. Like a hearthstone."),
      // 5.3: what the dark does in the Salt. 6.2: the second thing raised on the house.
      say("surveyor", "The sun lit this road every night. What it lit, slept."),
      say("smith", "Room on her for one more thing. You choose."),
      n("Far above, in the night, one bell: Amos, saying he's there."),
    ],
  },
  {
    key: "a2.mid", act: 2, day: 6, slot: "midpoint", title: "Marl Goes Ahead", fight: true, names: { people: ["surveyor", "boss-2", "villain"] }, states: ["boss-2.harm"],
    opening: n("Marl went ahead to read the stair. He has not come back."),
    lines: [
      n("His hammer lies at a side stair, a note under it."),
      say("boss-2", "Your surveyor reads well. Stowe needs him to find where the cage cracks."),
      say("smith", "She took him down. We follow."),
    ],
    close: n("The side stair's watch comes up to meet you."),
  },
  {
    key: "a2.late", act: 2, day: 10, slot: "late", title: "The Stair's Head", fight: true, names: { people: ["boss-2"] },
    opening: n("The top of the Salt Stair. Maren's watch holds it with pails of daylight."),
    lines: [tease("player", "Something breathes up the stair. Slow. Huge.", "Keld: wind in the stair."), say("smith", "Wind in the stair. Deep stairs draw.")],
    close: n("Below, one pail of daylight moves down the stair: Maren, waiting."),
  },
  {
    key: "a2.boss", act: 2, day: 12, slot: "boss", title: "Maren on the Salt Stair", fight: true, names: { people: ["surveyor"] },
    opening: n("Maren stands on the stair with her pail of daylight. Marl is behind her."),
    lines: [
      say("boss-2", "What did the Fell ever give you?"),
      say("player", "Nights. You get through them."),
      tease("boss-2", "Down there the light sings at noon.", "Keld: hot metal sings."),
      say("smith", "Hot metal sings. Any smith can tell you."),
    ],
    close: n("Her pail tips over."),
  },
  {
    key: "a2.close", act: 2, day: 13, slot: "cutscene", title: "Maren Sleeps", names: { people: ["boss-2", "surveyor"] },
    lines: [
      n("Maren sets her pail down on the stair and covers it."),
      say("boss-2", "It's dark. I'd forgotten how tired I was."),
      n("She sleeps. Marl comes up the stair, notebook first."),
      say("surveyor", "Below us is the first floor of the world."),
    ],
  },
  // Act 2's pool.
  fight("a2.friend-lamp", 2, 2, "Pip's Lamp", n("A lamp glows in a salt cleft. It's Pip's."), n("Fresh tracks lead off, and small ones beside them."), { names: { people: ["friend"] } }),
  { key: "a2.friend", act: 2, day: 4, slot: "follow-up", follows: "a2.friend-lamp", title: "Pip", fight: false, names: { people: ["friend", "winder"] },
    opening: n("Pip, salt to the eyebrows, living with the knockers."),
    lines: [say("friend", "I kept my lamp lit. I knew you'd come.")],
    close: n("Three bells, then one: Amos winds his boy home."),
    optional: { name: "Send him up the chain", pays: [{ kind: "heal", amount: 10 }] } },
  { key: "a2.toll", act: 2, day: 3, slot: "pool", title: "The Knockers' Toll", fight: false,
    opening: n("Knockers block a cut, two feet high and unafraid. They want their due."), close: n("They knock you round to a richer vein."),
    optional: { name: "Pay them a crust", pays: [{ kind: "gold", amount: 25 }] } },
  fight("a2.road", 2, 3, "The Worn Road", n("The sun's road runs through here, worn smooth in long steps."), n("Things that crawl the road have come for the light."),
    { names: { people: ["surveyor"] }, lines: [tease("surveyor", "Steps a stride apart. Something walks this.", "Water wears stone in steps."), say("surveyor", "Water wears stone in steps, mind.")] }),
  fight("a2.lark", 2, 4, "A Lark in the Salt", n("A lark, lost in the dark, singing for a morning. Eels are hunting it."), n("It sits on your hand and will not leave."),
    { optional: { name: "Carry the lark down", pays: [{ kind: "piece" }] } }),
  fight("a2.shell", 2, 5, "The Shell", n("A shell as big as the house, coiled, and something living in it."), n("Empty now. Its pearl glows like the pools."),
    { optional: { name: "Take its pearl", pays: [{ kind: "gold", amount: 30 }] } }),
  elite("a2.serpent", 2, 5, "The Salt Serpent", n("Something long has slept in the brine crust. It isn't sleeping now."), n("It goes back into the salt, in pieces.")),
  { key: "a2.names", act: 2, day: 6, slot: "pool", title: "The Names in the Salt", fight: false, names: { people: ["boss-2"] },
    opening: n("Three children's names, cut small in a salt wall. Maren's is under them."),
    close: n("They died in the long frost. She was fourteen.", { dates: [{ person: "boss-2", age: 14, year: 282 }] }),
    optional: { name: "Leave a light by them", pays: [{ kind: "tip" }] } },
  fight("a2.watch", 2, 7, "The Stair Watch", n("Maren's watch on a side stair, pails of daylight uncovered."), n("They run for the Salt Stair."), { names: { people: ["boss-2"] } }),
  elite("a2.second", 2, 8, "Maren's Second", n("Maren's second, with a pail of daylight and orders."), n("Her pail goes dark. She runs for the stair."), { names: { people: ["boss-2"] } }),
];

// ---- 7.3 Act 3, the Roots and the Noon Hall --------------------------------------------------------------------------

const act3: Scene[] = [
  {
    key: "a3.open", act: 3, day: 0, slot: "cutscene", title: "The Noon Hall", names: { people: ["villain"], objects: ["obj.hook"] }, states: ["villain.stakes"],
    lines: [
      n("The chain runs out above a hall of white light."),
      say("villain", "You came. I knew you would. Bring it in."),
      say("trader", "He's in there with the sun, and everyone he took."),
      n("The night up top lasts as long as he does."),
    ],
  },
  {
    key: "a3.call", act: 3, day: 0.5, slot: "call", title: "The Household", names: { people: ["mother", "villain"] }, states: ["villain.harm"],
    lines: [
      n("In the hall's porch the household stands in white light, without shadows."),
      n("Hester is among them, grey, and wide awake."),
      say("mother", "Nobody's slept since we came down. Nobody needs to."),
      // 7.5 (LN14 6): Act 3's hints before the statement outnumber Act 2's without it.
      tease("mother", "Some noons the light dims all at once, like an eye shutting.", "Hester: Stowe says that's the cage turning."),
      say("mother", "Stowe says that's the cage turning."),
      say("player", "Come home."),
      say("mother", "Home is dark, Wren."),
    ],
  },
  { key: "a3.open.tenders", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "The Cage-Tenders", fight: true, names: { people: ["villain"] },
    opening: n("Made things of ripened metal, walling the sun in for Stowe."), close: n("They stop. Others keep walling.") },
  { key: "a3.open.hungry", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "The Heat-Hungry", fight: true,
    opening: n("Blind things of the first floor, crawling toward the heat."), close: n("They curl up, cold. More are coming up the road.") },
  { key: "a3.open.gate", act: 3, day: 1, slot: "cold-open", group: "a3.open", title: "Noonfolk at the Gate", fight: true,
    opening: n("The household bars the gate. They have not slept, and they will not."), close: n("They step aside, blinking. Nobody chases you.") },
  {
    key: "a3.house", act: 3, day: 1.5, slot: "office", title: "The End of the Chain", names: { people: ["villain", "winder"] }, states: ["kit.what", "kit.why"],
    lines: [
      n("The chain is paid out to its last link."),
      say("smith", "Roots metal. The sun has ripened it every night since the first floor."),
      say("trader", "He keeps the morning in his rooms: the dew, the larks, the colour, the warmth."),
      say("trader", "The morning walks ahead of the sun. Caught, the sun can't follow it."),
      tease("player", "The walls hum, like something asleep.", "Tansy: heat does that to stone."),
      say("trader", "Heat does that to stone."),
      // 5.3: what the glare does in the hall. 6.2: the last thing raised on the house.
      say("trader", "In there nothing casts a shadow, so nothing shows what it'll do."),
      say("smith", "Last link of the chain. One more thing to raise on her."),
    ],
  },
  {
    key: "a3.mid", act: 3, day: 6, slot: "midpoint", title: "The Eastern Door", fight: true, names: { people: ["surveyor", "villain"] }, states: ["kit.fixed", "turn"],
    opening: n("Marl finds where the road goes on east: a door, shut, its pin pulled."),
    lines: [
      n("The pin lies in the dust. Wren takes it."),
      say("surveyor", "Open that, and the sun can walk on."),
      tease("surveyor", "That's no lamp he's caught. It's a traveller, and this road is its path.", null),
    ],
    close: n("Tenders come down the road to wall the door again."),
  },
  {
    key: "a3.late", act: 3, day: 10, slot: "late", title: "The Cage", fight: true, names: { people: ["mother"] },
    opening: tease("narrator", "The cage. Through its bars, white light turns to look at you.", null),
    close: say("mother", "I'm so tired, Wren."),
  },
  // 7.4: each piece of the morning takes one thing off Stowe's side. A thin kit is a harder fight to the same ending.
  {
    key: "a3.boss", act: 3, day: 12, slot: "boss", title: "Aldous Stowe", fight: true, names: { people: ["mother"], objects: ["obj.hook"] },
    opening: n("Stowe stands before the cage. The night above lasts as long as he does."),
    lines: [
      say("villain", "I won't let it have anyone else."),
      say("player", "It's only ever been one night at a time."),
      tease("villain", "It cries at noon. You stop hearing it.", null),
      n("Dew beads on the tenders' metal. They stop mending him.", { when: "if the kit holds dew" }),
      n("A lark sings. The household remembers sleep, and lies down.", { when: "if the kit holds song" }),
      n("Colour breaks the white. Shadows come back, and his moves show.", { when: "if the kit holds colour" }),
      n("A warm stone in wool. He remembers a hearth, and his hand stops.", { when: "if the kit holds warmth" }),
    ],
    close: n("He lets the splinter go by."),
  },
  // 8: the ending. The morning is built from the kinds the run carried; Marl stays below.
  {
    key: "a3.end", act: 3, day: 13, slot: "ending", title: "The Morning", names: { people: ["villain", "mother", "winder", "surveyor", "friend"], objects: ["obj.hook"] },
    lines: [
      n("Wren sets the splinter back into the sun. It is whole."),
      // Wren took the pin at the midpoint (a3.mid), so she sets it.
      n("Wren sets the pin. The eastern door swings open."),
      n("Wren lays the morning on the road ahead."),
      n("The sun follows it, and the hall goes dark."),
      say("mother", "It's only a night, Aldous."),
      n("Stowe sits down in the dark and sleeps."),
      say("surveyor", "Go up. I've the first floor of the world to read."),
      n("Dew on the turf of the Fell.", { when: "if the kit holds dew" }),
      n("A lark goes up off the Fell, singing.", { when: "if the kit holds song" }),
      n("The sky goes from violet to blue.", { when: "if the kit holds colour" }),
      n("The frost lets go of the slates.", { when: "if the kit holds warmth" }),
      n("The household climbs into the morning. Marl does not come up."),
      // LN14 (1): Pip's thread closes on every run. A run that found him sent him up in Act 2 (a2.friend).
      n("Pip climbs up out of the Salt, his lamp still lit.", { when: "if the run did not find Pip" }),
      n("Far up the well, one bell: home."),
    ],
  },
  // Act 3's pool. Only two rooms and the two elites give a piece of the morning (7.4), so "fewer" is a real outcome.
  fight("a3.dew", 3, 2, "The Dew Room", n("A room of cold stone where every surface beads with dew."), n("Noon dew. It dries as you touch it."),
    { lines: [tease("player", "The dew all runs one way, toward the cage, like tears.", "The floor slopes to the cage."), n("The floor slopes to the cage. Water finds the low ground.")],
      optional: { name: "Drink from the walls", pays: [{ kind: "heal", amount: 6 }] } }),
  fight("a3.aviary", 3, 5, "The Aviary", n("Larks in cages, hundreds, silent in the noon."), n("One lark sings when you open its door."),
    { lines: [tease("player", "They're all facing the cage.", "Birds face any light."), n("Birds face any light.")] }),
  fight("a3.colour", 3, 4, "The Colour Vault", n("A vault of crystal holding the first colour of a sky."), n("A band of it stays in one crystal.")),
  elite("a3.first", 3, 4, "The First Thing", n("The eldest of the heat-hungry, big as the hall's porch."), n("In its gut, a warm stone in old wool.")),
  fight("a3.warm", 3, 5, "The Warm Room", n("A room where the stones are warm as a hand."), n("Noon-warm. It fades from your hands as you leave."),
    { lines: [tease("player", "The stones beat, slow, like a pulse.", "Heat comes through stone in waves."), n("Heat comes through stone in waves.")],
      optional: { name: "Rest against the stones", pays: [{ kind: "heal", amount: 8 }] } }),
  fight("a3.workshop", 3, 6, "Stowe's Workshop", n("Stowe's bench, his plans for the cage, his tools."), n("His plans show where the cage is weakest."),
    { names: { people: ["villain"] }, optional: { name: "Read his plans", pays: [{ kind: "card" }] } }),
  { key: "a3.room", act: 3, day: 7, slot: "pool", title: "The Kept Room", fight: false, names: { people: ["villain"] },
    opening: n("A cottage room, kept exactly, with two chairs nobody sits in."),
    close: n("A woman's shawl. A boy's boots. Thirty winters old.", { dates: [{ since: "villain.loss", years: 30 }] }),
    optional: { name: "Set the chairs straight", pays: [{ kind: "tip" }] } },
  elite("a3.steward", 3, 8, "Stowe's Steward", n("Stowe's steward, who keeps the rooms, and the keys."), n("On his belt, a cup of dew that never dries."), { names: { people: ["villain"] } }),
];

export const story: Bible = {
  game: "delve",
  spine: {
    villain: "villain",
    bosses: [
      { act: 1, boss: "boss-1", scene: "a1.boss", why: ["boss-1.harm", "boss-1.blocks", "boss-1.tie"] },
      { act: 2, boss: "boss-2", scene: "a2.boss", why: ["boss-2.harm", "boss-2.blocks", "boss-2.tie"] },
      { act: 3, boss: "villain", scene: "a3.boss", why: ["villain.harm", "villain.stakes"] },
    ],
    must: ["hook.loss", "hook.object", "villain.holds", "villain.why", "villain.wants", "mother.went-down", "world.floors", "kit.what", "kit.fixed", "turn"],
    // 7.5: the turn is stated at Act 3's midpoint; the first thing nothing explains comes at Act 1's close.
    turn: { fact: "turn", scene: "a1.close" },
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3],
  // Rule 9's table waits for G1: no person or kind has a painting yet.
  pictures: [],
  // 8: the order between acts. The heal's share is A6's; the story asks for full on Regular and near-full on Hard.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1.boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The Salt" }, { kind: "opening", scene: "a2.open" }, { kind: "safe", place: "the Hanging House" }, { kind: "case", scene: "a2.open.eels" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2.boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: The Noon Hall" }, { kind: "opening", scene: "a3.open" }, { kind: "safe", place: "the Hanging House" }, { kind: "case", scene: "a3.open.tenders" }] },
  ],
  // 1 and 8: the splinter carries the hook from the first scene to the last.
  objects: [
    { id: "obj.hook", name: "the splinter", hook: ["splinter"], held: { "1-2": "Wren", "2-3": "Wren", end: "the sun" } },
    { id: "obj.home", name: "the Hanging House", held: { "1-2": "Amos, on the chain", "2-3": "Amos, on the chain", end: "Amos, at the top" } },
  ],
  // 7.4: the pieces of the morning.
  collectible: {
    act: 3,
    kinds: ["door", "dew", "song", "colour", "warmth"],
    fixed: { kind: "door", scene: "a3.mid", name: "the eastern door's pin" },
    cap: 3,
    floor: 2,
    promised: [3, 4],
    carried: [{ scene: "a2.lark", kind: "song", name: "the lark from the Salt" }],
    finds: [
      { scene: "a3.aviary", kind: "song", name: "a caged lark", elite: false },
      { scene: "a3.colour", kind: "colour", name: "the first colour, in a crystal", elite: false },
      { scene: "a3.first", kind: "warmth", name: "a warm stone from the First Thing", elite: true },
      { scene: "a3.steward", kind: "dew", name: "the steward's cup of dew", elite: true },
    ],
  },
  // An in-world count of years; lines give only spans and ages ("thirty winters").
  chronology: { now: 312, events: { "villain.loss": 282, "villain.went-down": 282 } },
  limits: { panelWords: 12, cutsceneWords: 48 },
  method: { "2": { taken: true }, "3": { taken: true }, "4": { taken: true }, "5": { taken: true }, "6": { taken: true }, "7": { taken: true }, "8": { taken: true }, "10": { taken: true }, "11": { taken: true }, "12": { taken: true } },
};
