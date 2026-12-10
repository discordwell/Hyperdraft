// Beast's story as data (DESIGN 6.2, 8.1): what stage T2 decided, written from
// `docs/yard/beast/story/synthesis.md`. The fifteen story checks of `packages/lint/src/story` read it
// (harness/checks/story/). Section numbers are synthesis.md's.
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `villain`, `keeper`, `boss-1`), facts are the part they play (`hook.doors`, `rule.held`), and
// scenes are act and slot. `test/story.test.ts` reads the title from the manifest and fails on any key that carries one
// of its words.
//
// The narration says "you" from the first picture to the last. Every line is held to docs/yard/harness/WORDS.md: what a
// person would say, in whole sentences, and no line written so that a fact is in it. A one-scene voice with no place
// in the cast (the tenant, a guard, the burn team's captain) is told by the narrator, as someone would tell it.
//
// 2026-12-10, beast LN7, the owner's example, loose, kept as given: "Because like half of his videos are about 'you
// know what happens if I lock this guy in a cage for 100 days.'" The story carries it as the Beast's own count: day
// ninety-nine in the first picture, a chalk mark on every door he shuts, "Day one" as the last words. T3 builds the
// hundred days in a fight first exactly as given, with this comment, and L75's no-clock variant beside it; a number
// that moves heads that stage's change list with its cause table.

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

/** The chalk is the hook's object: every scene whose words say "chalk" carries it (default 11). */
const CHALK = { objects: ["obj.hook"] } as const;

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "the Beast", role: "detective", want: "everything in the Site in a cell, with its days chalked on the door", fear: "a door left open behind him", voice: ["Right. Everybody back in."] },
  { id: "villain", name: "the Porter", role: "villain", want: "every door open, and everything out through it ahead of him", fear: "a room with no door", voice: ["After you."] },
  { id: "keeper", name: "Ruth", role: "ally", want: "to get through the night, and to see the Director answer for shutting her out", fear: "being shut in a cell, by anyone", voice: ["Morning. Same rules as always. No boxes, no locks, and no counting."] },
  { id: "trader", name: "Nan", role: "recurring", want: "to be left alone in Cell One with her door shut", fear: "being moved", voice: ["Shut the door behind you, dear. There's a draught."] },
  { id: "guard", name: "Gus", role: "recurring", want: "to go home", fear: "the thing that counts, and after it anything that opens doors", voice: ["Don't look at me. I got out."] },
  { id: "boss-1", name: "the Counting Man", role: "boss", gone: "a1-close", want: "to finish its count and find whoever is hiding", fear: "losing count", voice: ["Ninety-nine."] },
  { id: "boss-2", name: "the Director", role: "boss", gone: "a2-close", want: "her two hundred staff out of the shelters and home, whatever walks out behind them", fear: "a cell of her own", voice: ["This is the Director."] },
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.cell", says: "The Beast's cell has no lock: he stays in because he likes it there, and he is one day short of a hundred." },
  { id: "hook.doors", says: "On his ninety-ninth night the Porter held his door open, and every door in the Site opened.", harm: { by: "villain", to: "player" } },
  { id: "hook.want", says: "The Beast will put everything in the Site back in a cell rather than leave." },
  { id: "villain.first", says: "Told \"after you\", the Porter goes first. The Beast told him, and he has been ahead ever since." },
  { id: "boss-1.tie", says: "The Porter stopped to hold one more door, and the Counting Man came out of it.", tie: { from: "boss-1", to: "villain", how: "serves" } },
  { id: "boss-1.harm", says: "The Counting Man found the whole night shift, Gus's own, and Gus is the only one it missed.", harm: { by: "boss-1", to: "guard" } },
  { id: "boss-1.hunts", says: "It finds whoever hides from it, and Ruth has been hiding all night.", harm: { by: "boss-1", to: "keeper" } },
  { id: "rule.held", says: "The Site's own rule: anyone who has been near an anomaly is held for observation." },
  { id: "boss-2.shut", says: "The Director shut the shelters with Ruth outside.", harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.orders", says: "The Director orders anyone who has been near the Beast held, and that means Ruth.", harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.tie", says: "The Director will lift the shutters, and the Porter will hold the gate for her staff.", tie: { from: "boss-2", to: "villain", how: "answers to" } },
  { id: "boss-2.holds", says: "The Director puts Ruth off her staff and orders her held, and the Beast shuts her in himself.", harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.key", says: "The Director turns her key, and the way to the front gate is open." },
  { id: "rule.turned", says: "The Beast lets Ruth out, and the rule holds the Director by her own book." },
  { id: "villain.gate", says: "The Porter holds the front gate open, and everything loose is walking to it." },
  { id: "villain.left", says: "Everything still loose in the Site, what the Beast walked past on the way up, is at the gate." },
  { id: "villain.stakes", says: "The town is at the bottom of the hill, and Ruth's street is the first one." },
];

// ---- 7.1 Act 1, the Deep Cells --------------------------------------------------------------------------------------

const act1: Scene[] = [
  // 8: the intro is three pictures. These are the first two; the call is the third. In the first he grins up at the
  // security camera in the corner of his cell and says his count to it: the Site's camera, never one of his own (13).
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "Ninety-Nine", fight: false,
    meets: meet(["player", "narrator"], ["keeper", "narrator"], ["villain", "narrator"]),
    objects: ["obj.hook", "obj.book"], states: ["hook.cell", "hook.doors"],
    lines: [
      n("You're the Beast. Your cell has no lock, because you've never once wanted to leave it."),
      say("keeper", "Morning. Same rules as always. No boxes, no locks, and no counting."),
      say("player", "Ninety-nine. One more day."),
      n("That night every door in the Site opens at once, and a little old man in a porter's coat is holding yours."),
      say("villain", "After you."),
    ],
  },
  {
    key: "a1-call", act: 1, day: 0.5, slot: "call", title: "After You", fight: false,
    meets: meet(["boss-1", "narrator"]), names: { people: ["villain"] },
    states: ["villain.first", "boss-1.tie", "hook.want"],
    lines: [
      say("player", "No, no. After you."),
      n("He touches his cap and goes first. Halfway up the block he stops and holds one more door. Something big shuffles out of it and puts its face to the wall."),
      say("boss-1", "One. Two. Three."),
      say("player", "I had one day to go!"),
      say("player", "Right. Everybody back in."),
    ],
  },
  // Act 1's cold opens: a run sees one. Each is the first fight, on his own block.
  { key: "a1-first-moths", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Hall Moths", fight: true,
    opening: n("Moths as big as dogs are batting at every light on your block."), close: n("The last moth goes into its cage, still trying to get at the light.") },
  { key: "a1-first-guards", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Two Guards", fight: true, names: CHALK,
    opening: n("Two night guards come round the corner with nets. \"Back in your cell!\" one of them shouts."),
    lines: [say("player", "You first.")],
    close: n("You shut them both in one cell, and chalk a mark on the door for each of them.") },
  { key: "a1-first-drain", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "The Drain", fight: true,
    opening: n("Grey hands are coming up out of the drain in the floor of your cell, feeling for ankles."), close: n("You put the grate back and stand on it.") },
  {
    // 9, the reference's run start: the run's opening choice, three things Nan has kept. It is the one home scene between
    // the first fight and the first door.
    key: "a1-home", act: 1, day: 1.5, slot: "office", title: "Cell One", fight: false,
    meets: meet(["trader", "narrator"]), names: { people: ["villain"], facts: ["villain.first"] },
    lines: [
      n("The cell at the end of your block has stood open all night, and the old woman in it hasn't got up from her armchair."),
      say("trader", "Shut the door behind you, dear. There's a draught."),
      say("trader", "That was the Porter at your door. Never tell him to go first."),
      say("player", "I told him to go first."),
      say("trader", "I've kept these for sixty years. Take one.", { dates: [{ since: "trader.in", years: 60 }] }),
    ],
  },
  {
    // Back on the block after the first door. Ruth walks with him from here on.
    key: "a1-shut-out", act: 1, day: 3, slot: "office", title: "Shut Out", fight: false,
    meets: meet(["boss-2", "boss-2"]), names: { objects: ["obj.book"] }, states: ["boss-2.shut"],
    lines: [
      say("boss-2", "This is the Director. The shelters are shut, and they stay shut. If you are not in one, I'm sorry.", { when: "on the speakers" }),
      n("The young woman who brings your tray comes running back down the block with her binder, and climbs into your cell."),
      say("player", "Ruth! You came back."),
      say("keeper", "She shut the shelter with me outside it. Move over."),
      say("player", "That's my cell."),
    ],
  },
  {
    key: "a1-mid", act: 1, day: 6, slot: "midpoint", title: "The Night Shift's Lockers", fight: true,
    meets: meet(["guard", "player"]), names: { people: ["boss-1"], objects: ["obj.book"] }, states: ["boss-1.harm", "rule.held"],
    opening: n("Every locker in the night shift's row hangs open and empty, except the one at the end, and things have gathered round that one."),
    lines: [
      say("guard", "We all hid in these. It counted to a hundred, and then it found everyone but me.", { when: "after the fight, through the locker door" }),
      say("player", "Gus! There's a cell free next to mine."),
      say("guard", "You can't put me in a cell. I'm staff."),
      say("keeper", "Anyone who has been near an anomaly is held for observation.", { when: "reading from the book" }),
      say("player", "You've been near me."),
      say("guard", "So has she!"),
      say("player", "She's got the book."),
    ],
    close: n("You shut Gus back in his locker, and he holds the door closed from the inside."),
  },
  {
    key: "a1-late", act: 1, day: 10, slot: "late", title: "Cell Nine", fight: true,
    names: { people: ["boss-1"], objects: ["obj.book"] }, states: ["boss-1.hunts"],
    opening: n("Cell Nine stands open. Its walls are scratched all over with tally marks, in rows of a hundred."),
    lines: [
      say("player", "It's been counting in here for years. I like it already."),
      say("keeper", "The Counting Man. Do not hide from it.", { when: "reading its page" }),
      say("keeper", "I've been hiding behind you all night."),
    ],
    close: n("Close by, in the dark, the counting gets to ninety."),
  },
  {
    key: "a1-boss", act: 1, day: 12, slot: "boss", title: "The Counting Man", fight: true,
    opening: n("At the end of the block, in the dark, something big with its face to the wall has counted to ninety-nine."),
    lines: [say("boss-1", "Ninety-nine."), say("player", "One hundred! Found you!")],
    close: n("The Counting Man puts its face to the wall of its cell and starts again from one, very quietly."),
  },
  {
    // 8: the picture is the Beast chalking one mark on the Counting Man's door, and Ruth crossing a class out on his page.
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Ninety-Nine to Go", fight: false,
    names: { people: ["boss-1", "villain"], objects: ["obj.hook", "obj.book"] },
    lines: [
      say("player", "That's day one. Ninety-nine to go."),
      say("keeper", "Keter means it gets out. You keep putting things in."),
      n("The stair door at the end of the block is standing open. The Porter has been through it already."),
    ],
  },

  // Act 1's pool (16). Ruth is with him from day 3 on, so a piece of that day or later may give her a line; Gus is met at
  // the midpoint and no piece has him. A piece names only what the spine has shown by its day, or shows it itself.
  find("a1-tenant", 1, 2, "The Tenant",
    n("A man in a dressing gown sits in his open cell with a newspaper. \"I've lived here eleven years,\" he says. \"I'm not going out in that.\"", { dates: [{ since: "tenant.in", years: 11 }] }),
    n("You shut his door for him, and he waves."),
    { lines: [say("player", "You're my favourite.")], optional: { name: "Stay for tea", pays: [{ kind: "heal" }] } }),
  fight("a1-coat-rack", 1, 2, "The Coat Rack", n("A coat rack is following you down the block, one step behind."), n("It stands in its cell, one step back from the door."),
    { optional: { name: "Cage it with the coats still on", pays: [{ kind: "card" }] } }),
  fight("a1-laundry", 1, 2, "The Laundry", n("Every dryer in the laundry is still turning, and moths are fluttering out of each one."), n("The dryers stop, one by one."),
    { optional: { name: "Go through the pockets", pays: [{ kind: "gold" }] } }),
  fight("a1-drains", 1, 3, "The Drains", n("The drains are full of rats, and they all move together, like one animal."), n("They all go into one cage, and not one of them will keep still."),
    { optional: { name: "Count every one of them", pays: [{ kind: "card" }] } }),
  fight("a1-chairs", 1, 3, "Two Chairs", n("Two office chairs roll after you down the block, side by side."), n("You wheel them into a cell and shut the door."),
    { optional: { name: "Ride one to its cell", pays: [{ kind: "gold" }] } }),
  { ...fight("a1-third-chair", 1, 6, "The Third Chair", n("There were three chairs. This one is angry about the other two."), n("It gets the cell opposite, where it can glare at them.")), slot: "follow-up", follows: "a1-chairs" },
  fight("a1-guard-post", 1, 3, "The Guard Post", n("Four night guards have barricaded the guard post, and every net they have is pointed at you."), n("You give each of them a cell of his own, and one asks if he can keep his helmet on."),
    { optional: { name: "Leave them an enormous tip", pays: [{ kind: "tip" }] } }),
  find("a1-prizes", 1, 3, "The Prize Cupboard", n("A cupboard of things nobody wanted: forty left shoes, a box of keys to nothing, and a trophy for second place."), n("You take the trophy. Somebody down here is going to win it."),
    { optional: { name: "Take the lot", pays: [{ kind: "card" }] } }),
  fight("a1-showers", 1, 4, "The Showers", n("Every shower in the staff block is running, and grey hands are coming up through the plugholes."), n("You turn the taps off, one by one."),
    { optional: { name: "Wash the night off", pays: [{ kind: "heal" }] } }),
  find("a1-fire-door", 1, 4, "The Room With No Door", n("A room with four blank walls, and in one of them a brand-new fire door, standing open under a green sign."), n("You shut the fire door. It swings open again behind you."),
    { names: { people: ["villain"] },
      lines: [say("keeper", "We kept the Porter in a room with no door. Last month somebody fitted it with a fire door. Every room has to have one.")],
      optional: { name: "Read the notice on the door", pays: [{ kind: "tip" }] } }),
  find("a1-padded", 1, 4, "The Padded Cell", n("Something is tapping from inside the wall of an empty cell, very softly. \"Could I have the one with the felt on the walls?\" it asks."), n("You give it the padded cell. It taps once, and goes quiet."),
    { optional: { name: "Fetch it a blanket", pays: [{ kind: "heal" }] } }),
  fight("a1-crates", 1, 5, "A Thousand Crates", n("The deep store holds a thousand crates, and something is hiding in one of them."), n("It was in the last crate you looked in."),
    { optional: { name: "Count to ten before you start looking", pays: [{ kind: "card" }] } }),
  find("a1-mirror", 1, 5, "The Mirror", n("In the mirror at the end of the block, you are already in a cell."), n("You turn it to face the wall."),
    { lines: [say("player", "Looks good on me.")], optional: { name: "Have a proper look first", pays: [{ kind: "tip" }] } }),
  elite("a1-monitor", 1, 6, "The Hall Monitor", n("Something in a guard's cap is walking the block, shutting doors on anyone it finds."), n("It goes into a cell, and shuts the door itself."),
    { lines: [say("player", "Hey. That's my job.")] }),
  elite("a1-pair", 1, 7, "Side by Side", n("Two cells next to each other, both open, and the same thing standing in both doorways."), n("You shut them in together. They seem happier.")),
  fight("a1-gym", 1, 8, "The Gym", n("Something in the gym is doing push-ups, and it hasn't stopped once in years."), n("It goes on doing them in a cell, and you chalk its count on the door."),
    { names: CHALK, lines: [say("player", "What number are you on?")], optional: { name: "Count them with it", pays: [{ kind: "card" }] } }),
];

// ---- 7.2 Act 2, the Offices -----------------------------------------------------------------------------------------

const act2: Scene[] = [
  {
    // 8: the opening cutscene. The picture is the top of the stair: an office under flat strip lights, guards with nets, and a
    // steel shutter down over the lift at the far end.
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "The Offices", fight: false,
    states: ["boss-2.orders"],
    lines: [
      say("boss-2", "The Beast is on the office floor. Anyone who has been near it is to be held.", { when: "on the speakers" }),
      say("keeper", "That means me."),
    ],
  },
  {
    key: "a2-call", act: 2, day: 0.5, slot: "call", title: "The Microphone", fight: false,
    names: { people: ["villain"] }, states: ["boss-2.tie"],
    lines: [
      n("The Director has left her microphone on."),
      say("boss-2", "Thirty years I've kept this place shut. I have two hundred people in the shelters, and I'm taking them home.", { dates: [{ since: "boss-2.came", years: 30 }] }),
      say("villain", "I'll hold the gate for them myself, Director. The shutters I leave to you."),
      say("boss-2", "And everything else walks out behind them."),
      say("villain", "Everything that wants to."),
      say("player", "Nobody's going home. Everybody's going in a cell."),
    ],
  },
  {
    key: "a2-home", act: 2, day: 0.7, slot: "office", title: "The Block, Busier", fight: false,
    names: CHALK,
    lines: [
      n("Most of the doors on your block are shut now, each with a chalk mark on it. Gus's locker is open and empty."),
      say("guard", "Don't look at me. I got out.", { when: "running past the end of the block" }),
      say("trader", "Prices have gone up, dear. There's a breach on."),
      say("keeper", "They'll come for me up there. I've been with you all night."),
    ],
  },
  // Act 2's cold opens: a run sees one.
  { key: "a2-first-nets", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Nets", fight: true,
    opening: n("Guards with nets are waiting at the top of the stair."), close: n("They go down the stair in cages, still holding their nets.") },
  { key: "a2-first-rats", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Lab Rats", fight: true,
    opening: n("The rats from Lab Two have got out, and they're the size of cats."), close: n("Every rat in the corridor is in a cage, and not one of them looks sorry.") },
  {
    // The rule that caged Gus takes Ruth, and the cell is the Beast's own. She is held from here to the act's close.
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "Held", fight: true,
    names: { objects: ["obj.book"], people: ["trader"] }, states: ["boss-2.holds"],
    opening: say("boss-2", "The junior with the binder has been near the Beast all night. She is off my staff. Hold her.", { when: "on the speakers" }),
    lines: [
      say("keeper", "Six years, and she doesn't know my name.", { dates: [{ since: "keeper.came", years: 6 }] }),
      say("player", "Nobody puts Ruth in a cell but me."),
      say("keeper", "You didn't mean that.", { when: "after the fight" }),
      say("player", "It's a very nice cell. It's next to Nan's."),
    ],
    close: n("You shut Ruth in the cell next to Nan's. She pushes the book out through the bars at you."),
  },
  {
    key: "a2-late", act: 2, day: 10, slot: "late", title: "The Board", fight: true,
    names: { people: ["boss-2"] }, states: ["boss-2.key"],
    opening: n("The last guards stand three deep outside the control room. Through the glass, every light on the big board is red."),
    close: n("Through the glass the Director turns her key, and the light for the front gate goes green."),
  },
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", title: "The Director", fight: true,
    opening: n("The Director stands at the lift to the yard with her coat on and her key in her hand."),
    lines: [say("boss-2", "Stand aside. My people are going home."), say("player", "Congratulations, Director. You've won a hundred days in a cell!")],
    close: n("The Director sits in a cell with her coat still on."),
  },
  {
    // 8: the picture is the Beast holding a cell door open, Ruth stepping out, and the book changing hands.
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "The Only Door", fight: false,
    names: { objects: ["obj.book"], facts: ["rule.held"] }, states: ["rule.turned"],
    lines: [
      say("boss-2", "You can't hold me. I'm the Director."),
      n("For the first time in your life, you open a cell and let someone out."),
      say("keeper", "Thank you."),
      say("player", "Don't tell anyone."),
      say("keeper", "Anyone who has been near an anomaly is held for observation. It's your book, Director."),
    ],
  },

  // Act 2's pool (11). No piece gives Ruth or Gus a line: she is held from the midpoint on, and a pool piece can come
  // on any day past its own. In every act a way out is true whether or not the run takes the optional step: it leaves
  // the step to do and never says it was done.
  fight("a2-typing", 2, 2, "The Typing Pool", n("Forty typewriters are all typing the same page by themselves."), n("They stop, all on the same letter."),
    { optional: { name: "Read the page", pays: [{ kind: "tip" }] } }),
  find("a2-filing", 2, 2, "The Filing Room", n("Clerks are hiding in the filing cabinets, one to a drawer."), n("You chalk a mark on every drawer."),
    { names: CHALK, lines: [say("player", "Alphabetical. I love it.")], optional: { name: "Shut every drawer", pays: [{ kind: "gold" }] } }),
  fight("a2-meeting", 2, 2, "The Meeting", n("A meeting has gone on in this room since the doors opened, and nobody at the table has stood up."), n("The meeting is over."),
    { optional: { name: "Take the minutes", pays: [{ kind: "tip" }] } }),
  fight("a2-overtime", 2, 3, "Overtime", n("A whole office is still at its desks, because nobody told them to stop. They look up, and every one of them reaches for the alarm."), n("Every one of them gets a cell, and goes on working in it."),
    { optional: { name: "Give every one of them a prize", pays: [{ kind: "card" }] } }),
  fight("a2-lab", 2, 3, "Lab Four", n("Lab Four's small things are out, and every one of them is terrified of you."), n("Every one of them has a cell of its own, and is hiding at the back of it."),
    { optional: { name: "Give each of them a nicer cell than the lab did", pays: [{ kind: "card" }] } }),
  { ...fight("a2-lab-last", 2, 5, "The Last One in Lab Four", n("One of Lab Four's small things got away, and it isn't small any more."), n("It's in a cell, and it's still growing.")), slot: "follow-up", follows: "a2-lab" },
  find("a2-white-room", 2, 4, "The White Room", n("A white room with the lights on full, and a tally on the wall up to ninety-nine. Something inside is waiting for one more day."), n("You shut the door for it. It still has one day to go."),
    { lines: [say("player", "One more day. I can do one more day.")], optional: { name: "Give it its hundredth day", pays: [{ kind: "gold" }] } }),
  find("a2-desk", 2, 4, "Her Desk", n("A desk in the corner of the typing pool, with six years of notes about you pinned over it, all in Ruth's handwriting.", { dates: [{ since: "keeper.came", years: 6 }] }), n("You put everything back where it was."),
    { names: { people: ["keeper"] }, optional: { name: "Read what she wrote about you", pays: [{ kind: "tip" }] } }),
  fight("a2-burned", 2, 5, "Burned Open", n("A cage you filled an hour ago has been burned open, and there is nothing left in it. Men in masks are walking away."), n("They go into the cage next to it."),
    { lines: [say("player", "That one was mine.")] }),
  elite("a2-copier", 2, 5, "The Copier", n("In the dark print room the copier is running, and wrong copies of you are walking off the tray."), n("The copier jams. The last wrong Beast goes into a cell, and it's sulking.")),
  elite("a2-burn-team", 2, 7, "The Burn Team", n("Men in masks with flamethrowers have come down to burn whatever is loose, and that includes you. \"We don't do cages,\" their captain says."), n("They do now.")),
];

// ---- 7.3 Act 3, the Yard --------------------------------------------------------------------------------------------

const act3: Scene[] = [
  {
    // 8: the opening cutscene. The picture is the yard at night in the rain, the gate held open, the town's lights below.
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "The Yard", fight: false,
    names: { people: ["villain"] }, states: ["villain.gate"],
    lines: [
      say("player", "Hello, everybody. This is the Beast. Please go back to your cells.", { when: "on the yard's speakers" }),
      n("Nothing in the yard turns round. They are all walking to the front gate, and the Porter is holding it open."),
      say("villain", "Everyone's leaving. You could go too."),
    ],
  },
  {
    key: "a3-home", act: 3, day: 0.7, slot: "office", title: "The Block, Full", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("trader", "Much quieter. I haven't heard it this quiet in sixty years.", { dates: [{ since: "trader.in", years: 60 }] }),
      n("Gus is sitting on the floor outside his locker, with his arm in a sling."),
      say("guard", "I've hidden in six rooms tonight, and he's opened every one. Lock me in something. Please."),
      say("player", "Gladly."),
    ],
  },
  // Act 3's cold opens: a run sees one.
  { key: "a3-first-dogs", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Loose Dogs", fight: true,
    opening: n("Three of the Site's dogs are loose in the yard, and each has far too many teeth."), close: n("Three dogs, three cages, and one of them is wagging.") },
  { key: "a3-first-dock", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "The Loading Dock", fight: true,
    opening: n("Things are coming up under the loading dock's shutters."), close: n("The shutters are down again, and you've parked a truck against them.") },
  {
    // The one time he stands outside the gate, and what he does there (LN8).
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "First One Out", fight: true,
    names: { people: ["villain"] },
    opening: n("Something gets through the gate, and the Porter waves it off down the road toward the town."),
    lines: [n("You catch it halfway down the hill, and carry it back up in your arms.", { when: "after the fight" }), say("player", "Nobody leaves early.")],
    close: n("It goes into a cage with a view of the gate."),
  },
  {
    key: "a3-late", act: 3, day: 10, slot: "late", title: "The Queue", fight: true,
    names: { people: ["villain"] },
    opening: n("Everything left in the yard has lined up at the gate, and the Porter is letting it out one at a time."),
    lines: [say("player", "Excuse me. Sorry. Coming through.")],
    close: n("The front of the queue is in cages, and the rest have gone very quiet."),
  },
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "The Front Gate", fight: true,
    states: ["villain.left", "villain.stakes"],
    opening: n("The Porter stands in the open gate with the town's lights behind him, and everything still loose in the Site is coming across the yard."),
    lines: [
      say("villain", "Do come through, all of you."),
      say("keeper", "If they get through that gate, all of it goes down my street."),
      say("player", "Nobody's leaving. Everybody back in!"),
    ],
    close: n("The yard is empty. The Porter stands alone in the gateway, still holding the gate."),
  },
  {
    // 8: the ending. The last picture is his own cell: the door open, the Porter holding it, the Beast on his bunk,
    // saying his count up at the same camera.
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "Day One", fight: false,
    names: { people: ["villain", "keeper"], objects: ["obj.hook", "obj.book"], facts: ["villain.first"] },
    lines: [
      n("You shut the front gate from the inside, and walk him back down through the Site. Every cell you pass is full, and every shelter door has a chalk mark on it."),
      say("player", "After you.", { when: "at the door of your own cell" }),
      n("He can't say no to that. He steps into your cell, and you follow him in and sit down."),
      say("villain", "After you.", { when: "holding your cell door open, from the inside" }),
      say("player", "Oh, I'm not going anywhere."),
      n("He is still waiting."),
      say("keeper", "There's a word for the one that holds all the rest. I never thought I'd write it.", { when: "in the morning, writing on your page" }),
      say("keeper", "Morning. Same rules as always. No boxes, no locks, and no counting."),
      say("player", "Day one."),
    ],
  },

  // Act 3's pool (10). The watchtower shows what the run left loose before the last fight asks for it.
  fight("a3-fence", 3, 2, "Over the Fence", n("Long thin things are stepping over the fence as if it were a garden wall."), n("Nothing tall is left on the fence."),
    { optional: { name: "Close the gap", pays: [{ kind: "card" }] } }),
  fight("a3-floodlights", 3, 3, "The Floodlights", n("Moths as big as cars are battering the floodlights."), n("The floodlights come back on, one pole at a time."),
    { optional: { name: "Leave one light on for them", pays: [{ kind: "tip" }] } }),
  fight("a3-kennels", 3, 3, "The Kennels", n("The tracking dogs are out, and one of them is walking on its back legs."), n("You count them back in. There's one more than the chart says."),
    { optional: { name: "Read the kennel chart", pays: [{ kind: "tip" }] } }),
  { ...fight("a3-extra-dog", 3, 5, "The Extra Dog", n("The dog that isn't on the chart is sitting in the yard, waiting for you."), n("It walks into a kennel of its own and lies down.")), slot: "follow-up", follows: "a3-kennels" },
  fight("a3-storm-drains", 3, 4, "The Storm Drains", n("Out by the motor pool, hands are coming up out of a storm drain as wide as a car."), n("The drain gurgles, and gives up something shiny."),
    { optional: { name: "Feel down the drain for it", pays: [{ kind: "gold" }] } }),
  fight("a3-gatehouse", 3, 4, "The Gatehouse", n("The last guards are holding the gatehouse, and they've been told you are the worst thing in the yard."), n("The guards are in cages. From there they can see who is holding the gate."),
    { optional: { name: "Drink their tea while it's hot", pays: [{ kind: "heal" }] } }),
  elite("a3-motor-pool", 3, 4, "The Motor Pool", n("In the motor pool, a Site van has started its own engine, and it's pointed at the gate."), n("The van idles in its cage. It seems very disappointed.")),
  find("a3-radio", 3, 5, "The Radio Room", n("The gatehouse radio is on, and a voice from the town keeps asking what all the noise is."), n("You switch the radio off."),
    { optional: { name: "Tell the town it's a storage company having a busy night", pays: [{ kind: "tip" }] } }),
  find("a3-watchtower", 3, 5, "The Old Watchtower", n("An old watchtower stands by the fence, with its searchlight dark."), n("From up here you can see the whole yard, and everything heading for the gate."),
    { optional: { name: "Turn the searchlight on", pays: [{ kind: "tip" }] } }),
  elite("a3-bottom", 3, 8, "The Thing from the Bottom", n("The biggest thing from the bottom of the Deep Cells has climbed all the way up, and it's standing in the yard."), n("It goes into its cage like a dog into its basket.")),
];

export const story: Bible = {
  game: "beast",
  spine: {
    villain: "villain",
    bosses: [
      { act: 1, boss: "boss-1", scene: "a1-boss", why: ["boss-1.tie", "boss-1.harm", "boss-1.hunts"] },
      { act: 2, boss: "boss-2", scene: "a2-boss", why: ["boss-2.shut", "boss-2.orders", "boss-2.tie", "boss-2.holds", "boss-2.key"] },
      { act: 3, boss: "villain", scene: "a3-boss", why: ["hook.doors", "villain.gate", "villain.left", "villain.stakes"] },
    ],
    must: ["hook.cell", "hook.doors", "hook.want", "villain.first", "rule.held", "rule.turned"],
    // 7.5: no genre turn. Comedy against horror is on the screen from the first picture (LN11).
    turn: null,
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3],
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts. The heal's share is A6's; the story asks for full on Regular and near-full on Hard.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The Offices" }, { kind: "opening", scene: "a2-open" }, { kind: "safe", place: "the Beast's own block" }, { kind: "case", scene: "a2-first-nets" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: The Yard" }, { kind: "opening", scene: "a3-open" }, { kind: "safe", place: "the Beast's own block" }, { kind: "case", scene: "a3-first-dogs" }] },
  ],
  // 1 and 8: the chalk carries the hook from the first picture (ninety-nine marks) to the last (one). The book is the
  // Site's own, with a page a thing; Ruth carries it, and the Beast holds it only while she is in a cell.
  objects: [
    { id: "obj.hook", name: "the Beast's chalk", hook: ["chalk"], held: { "1-2": "the Beast", "2-3": "the Beast", end: "the Beast, who makes one mark with it" } },
    { id: "obj.book", name: "the Site's book of procedures", held: { "1-2": "Ruth", "2-3": "Ruth, handed back as she steps out of her cell", end: "Ruth" } },
  ],
  // 7.4: no kit. What the run walked past is at the gate, so the run's own leavings are the last fight.
  collectible: null,
  // The story's spans, in years before tonight: Nan's sixty in Cell One, the Director's thirty, the tenant's eleven,
  // Ruth's six. No line gives a year or an age.
  chronology: { now: 60, events: { "trader.in": 0, "boss-2.came": 30, "tenant.in": 49, "keeper.came": 54 } },
  limits: { cutsceneWords: 48 },
  method: {
    "2": { taken: false, because: "the clash of comedy and horror is the tone from the first picture (LN11); a turn would be a third tone" },
    "3": { taken: true },
    "4": { taken: true },
    "5": { taken: true },
    "6": { taken: false, because: "what the run walks past goes up ahead of it and is the last fight (7.4): the leavings do the kit's work, with a price on them, and a kit that took the Porter's doors off would pay the same thoroughness twice" },
    "7": { taken: false, because: "no turn" },
    "8": { taken: true },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: false, because: "four refrains are kept on purpose: Ruth's rules open and end the run, the book's rule cages Gus and then the Director, the title's words start the run and the last fight, and the thing in the white room says the Beast's own \"one more day\" back to him" },
  },
  // 8: the loss. One picture, the report and one line; the joke turns on him here and nowhere else.
  strings: [
    { path: "loss/report", text: "Incident closed. The Beast is back in his cell, and this time it has a lock.", story: true },
    { path: "loss/line", text: "Hey! Who locked this?", story: true },
  ],
};
