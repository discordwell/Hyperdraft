// Beast's story as data (DESIGN 6.2, 8.1): what stage T2 decided, written from
// `docs/yard/beast/story/synthesis.md`. The story checks of `packages/lint/src/story` read it
// (harness/checks/story/). Section numbers are synthesis.md's.
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `villain`, `keeper`, `runner`, `boss-1`), facts are the part they play (`hook.doors`,
// `frame.camera`, `fear.runs`), and scenes are act and slot. `test/story.test.ts` reads the title from the manifest and
// fails on any key that carries one of its words or a word of a cast member's name.
//
// The Beast tells the run to his camera, in the first person, from the first picture to the last (5.3). No line is the
// narrator's. What a person in a room says, he reports, as a host does. The things that are afraid of him answer in
// their own voices: each is a person of the cast, introduced in its own scene. Every line is held to
// docs/yard/harness/WORDS.md: what its speaker would say, in whole sentences, and no line written so that a fact is in
// it. A scene's `states` is what its picture or its talk makes plain; section 8 gives the pictures.
//
// A scene's `day` is its row on the floor's plan (6.1): 0 the foot of the stair, 6 the middle room, 10 the last guard
// post, 12 the stair up. A pool scene's row is the lowest it can stand on. Its kind on the plan follows from its data:
// an `elite` stands in a Hard fight room, a pool scene with a fight in a Fight room, and one without in an Unknown
// room. Stores, Rest and Shop rooms hold no scene.
//
// 2026-12-10, beast LN7, the owner's example, loose, kept as given: "Because like half of his videos are about 'you
// know what happens if I lock this guy in a cage for 100 days.'" The story carries it as the Beast's own count: day
// ninety-nine in the first picture, a chalk mark on every door he shuts, "Day one" as the last words. T3 builds the
// hundred days in a fight first exactly as given, with this comment, and L75's no-clock variant beside it; a number
// that moves heads that stage's change list with its cause table.
//
// 2026-12-10, beast LN18, the owner's example, loose, built first as given: "You could make it look like a video and
// your protagonist is the beast of [the video site]." The screen is his video as it is watched, and he is its host
// (5.4). The camera is his own, by the rule on his page; `frame.camera` and `frame.watched` hold it on every run.
//
// 2026-12-10, beast LN17, the owner's example, loose, built first as given: "You could make the next turn button look
// like a [video site's] play, with references to like and subscribe." The control is T6's. The story's share is three
// jokes in his mouth: the sign-off after Act 2's first fight, the yard's speakers, and the copier's wrong copies.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

/** The Beast, to his camera: every way in and way out, and his own lines. */
const host = (text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by: "player", text, ...more });
const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));

/** A pool piece with a fight: its way in and its way out (L111). On the plan it is a Fight. */
const fight = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: true, ...more,
});
/** On the plan it is a Hard fight: left behind, its thing is at the gate (6.2). */
const elite = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, opening, close, more), slot: "elite",
});
/** A pool piece with nobody to fight. On the plan it is Unknown. */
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
  // 5.5: the biggest and oldest thing in the Site, and the one that carries the fear through every act (LN19).
  { id: "runner", name: "the Thing from the Bottom", role: "recurring", want: "to be as far from the Beast as the Site goes", fear: "the Beast, and a hundred days as his contestant", voice: ["Not him. Please, not him."] },
  // It is caged at Act 1's end, not gone: it asks after him through its door in Act 3.
  { id: "boss-1", name: "the Counting Man", role: "boss", want: "to finish its count and find whoever is hiding", fear: "something that will not hide", voice: ["Ninety-nine."] },
  { id: "boss-2", name: "the Director", role: "boss", gone: "a2-close", want: "her two hundred staff out of the shelters and home, whatever walks out behind them", fear: "a cell of her own", voice: ["This is the Director."] },
  // The voices of one scene (5.5): the old things that answer him, a wrong copy of him, and one guard. Each is met in
  // its own scene, by him.
  { id: "dread-1", name: "the thing in gold", role: "minor", fear: "a wish it has to grant" },
  { id: "dread-2", name: "the thing with a thousand eyes", role: "minor", fear: "being looked at" },
  { id: "dread-3", name: "the thing in the old wing", role: "minor", fear: "a count of its days" },
  { id: "dread-4", name: "the thing behind every warning", role: "minor", fear: "the one with the cages" },
  { id: "dread-5", name: "the tall thing", role: "minor", fear: "being seen" },
  { id: "dread-6", name: "the thing up the flagpole", role: "minor", fear: "coming down" },
  { id: "double", name: "a wrong copy", role: "minor", fear: "the real one" },
  { id: "sentry", name: "office security", role: "minor" },
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.cell", says: "The Beast's cell has no lock: he stays in because he likes it there, and he is one day short of a hundred." },
  { id: "hook.doors", says: "On his ninety-ninth night the Porter held his door open, and every door in the Site opened.", harm: { by: "villain", to: "player" } },
  { id: "hook.want", says: "The Beast will put everything in the Site back in a cell rather than leave." },
  { id: "frame.camera", says: "The camera is his own: his page in the Site's book says to keep a camera on him at all times, so he took it off the wall and brought it." },
  { id: "frame.watched", says: "Everyone left in the Site is watching his camera tonight, and Ruth has been on it all night." },
  { id: "fear.runs", says: "The biggest thing in the Site runs from the Beast, up every stair ahead of him." },
  { id: "fear.yard", says: "Everything in the yard hears his voice and runs for the gate." },
  { id: "villain.first", says: "Told \"after you\", the Porter goes first. The Beast told him, and he has been ahead ever since." },
  { id: "boss-1.tie", says: "The Porter stopped to hold one more door, and the Counting Man came out of it.", tie: { from: "boss-1", to: "villain", how: "serves" } },
  { id: "boss-1.harm", says: "The Counting Man found the whole night shift, Gus's own, and Gus is the only one it missed.", harm: { by: "boss-1", to: "guard" } },
  { id: "boss-1.hunts", says: "It finds whoever hides from it, and Ruth has been hiding all night.", harm: { by: "boss-1", to: "keeper" } },
  { id: "rule.held", says: "The Site's own rule: anyone who has been near an anomaly is held for observation." },
  { id: "boss-2.shut", says: "The Director shut the shelters with Ruth outside.", harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.orders", says: "The Director orders anyone who has been near the Beast held, and that means Ruth.", harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.tie", says: "The Director will lift the shutters, and the Porter will hold the gate for her staff.", tie: { from: "boss-2", to: "villain", how: "answers to" } },
  { id: "boss-2.holds", says: "The Director saw Ruth on his camera, puts her off her staff and orders her held, and the Beast shuts her in himself.", harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.key", says: "The Director turns her key, and the way to the front gate is open." },
  { id: "rule.turned", says: "The Beast lets Ruth out, and the rule holds the Director by her own book." },
  { id: "villain.gate", says: "The Porter holds the front gate open, and everything loose is making for it." },
  { id: "villain.left", says: "Everything still loose in the Site is at the gate, and the hard rooms the Beast left behind are in the fight." },
  { id: "villain.stakes", says: "The town is at the bottom of the hill, and Ruth's street is the first one." },
];

// ---- 7.1 Act 1, the Deep Cells --------------------------------------------------------------------------------------

const act1: Scene[] = [
  // 8: the intro is three pictures. These are the first two; the call is the third. In the first a small camera sits on
  // a bracket in the corner of his cell, and he talks up at it. His page, with its camera rule, is in Ruth's binder.
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "Ninety-Nine", fight: false,
    meets: meet(["player", "player"], ["keeper", "keeper"], ["villain", "villain"]),
    objects: ["obj.hook", "obj.book", "obj.camera"], states: ["hook.cell", "hook.doors"],
    lines: [
      host("Hi, everybody! I'm the Beast. My cell's got no lock, because I've never once wanted to leave it.", { when: "up at the camera in the corner of his cell" }),
      say("keeper", "Morning. Same rules as always. No boxes, no locks, and no counting."),
      host("Ninety-nine. One more day."),
      host("Every door in the Site just opened at once, and there's a little old man holding mine.", { when: "that night, whispering" }),
      say("villain", "After you."),
    ],
  },
  {
    // 8, the third picture: the Porter walks away up the block and holds one more door; a big stooped shape shuffles out of
    // it and puts its face to the wall. In the front, the Beast's hand lifts the camera off its bracket.
    key: "a1-call", act: 1, day: 0.5, slot: "call", title: "After You", fight: false,
    meets: meet(["boss-1", "boss-1"]), names: { people: ["villain"], objects: ["obj.camera"] },
    states: ["villain.first", "boss-1.tie", "hook.want"],
    lines: [
      host("No, no. After you."),
      say("boss-1", "One. Two. Three.", { when: "at the door the Porter is holding, with its face to the wall" }),
      host("I had one day to go!"),
      host("Right. Everybody back in.", { when: "into the camera, in his fist" }),
    ],
  },
  // Act 1's cold opens: a run sees one. Each is the first fight, on his own block, before there is a plan to choose on.
  { key: "a1-first-moths", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Hall Moths", fight: true,
    opening: host("There are moths as big as dogs on my block, and they're going for every light."), close: host("Every moth's in a cage, and they're all still looking at the light.") },
  { key: "a1-first-guards", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Two Guards", fight: true, names: CHALK,
    opening: host("Two night guards have come round the corner with nets, and they want me back in my cell."),
    lines: [host("You first.")],
    close: host("That's two guards in one cell, with a chalk mark on the door for each of them.") },
  { key: "a1-first-drain", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "The Drain", fight: true,
    opening: host("There are grey hands coming up out of the drain in my floor, and they're feeling for ankles."), close: host("They found my ankle and let go. The grate's back on, and I'm standing on it.") },
  {
    // 9, the reference's run start: the run's opening choice, three things Nan has kept. It is the one home scene between
    // the first fight and the plan. The guard post at the end of his block is empty, and its plan comes off the wall.
    key: "a1-home", act: 1, day: 1.5, slot: "office", title: "Cell One", fight: false,
    meets: meet(["trader", "player"]), names: { people: ["villain"], facts: ["villain.first"] },
    lines: [
      host("This is Nan. She's had Cell One for sixty years, and she hasn't got up all night.", { dates: [{ since: "trader.in", years: 60 }] }),
      say("trader", "Shut the door behind you, dear. There's a draught."),
      say("trader", "That was the Porter at your door. Never tell him to go first."),
      host("I told him to go first."),
      say("trader", "Then he'll be ahead of you all night. I've kept these for sixty years. Take one.", { dates: [{ since: "trader.in", years: 60 }] }),
    ],
  },
  {
    // It plays when he reaches row 3, before that room's own scene. Ruth walks with him from here on, and she is in the
    // shot: the camera is in his fist, or set down on whatever is near.
    key: "a1-shut-out", act: 1, day: 3, slot: "office", title: "Shut Out", fight: false,
    meets: meet(["boss-2", "boss-2"]), names: { objects: ["obj.book", "obj.camera"] }, states: ["boss-2.shut", "frame.camera"],
    lines: [
      say("boss-2", "This is the Director. The shelters are shut, and they stay shut. If you are not in one, I'm sorry.", { when: "on the speakers" }),
      host("Ruth! You came back."),
      say("keeper", "She shut the shelter with me outside it."),
      say("keeper", "And you took the camera off the wall."),
      host("Your book says to keep a camera on me at all times."),
    ],
  },
  {
    // Row 6, the middle room of the floor: every path runs through it.
    key: "a1-mid", act: 1, day: 6, slot: "midpoint", title: "The Night Shift's Lockers", fight: true,
    meets: meet(["guard", "player"]), names: { people: ["boss-1"], objects: ["obj.book"] }, states: ["boss-1.harm", "rule.held"],
    opening: host("Every locker in the night shift's row is hanging open and empty, except the one on the end, and things are crowding round it."),
    lines: [
      say("guard", "We all hid in these. It counted to a hundred, and then it found everyone but me.", { when: "after the fight, through the locker door" }),
      host("Gus! My biggest fan! There's a cell free next to mine."),
      say("guard", "I'm paid to watch you. And you can't put me in a cell. I'm staff."),
      say("keeper", "Anyone who has been near an anomaly is held for observation.", { when: "reading from the book" }),
      host("You've been near me."),
      say("guard", "So has she!"),
      host("She's got the book."),
    ],
    close: host("Gus is back in his locker, and he's holding the door shut from the inside."),
  },
  {
    // Row 10, the last guard post below the stair, and the cell beside it.
    key: "a1-late", act: 1, day: 10, slot: "late", title: "Cell Nine", fight: true,
    names: { people: ["boss-1"], objects: ["obj.book"] }, states: ["boss-1.hunts"],
    opening: host("Cell Nine's open, and the walls are covered in tally marks, in rows of a hundred. It's been counting in here for years. I like it already."),
    lines: [
      say("keeper", "The Counting Man. Do not hide from it.", { when: "reading its page" }),
      say("keeper", "I've been hiding behind you all night."),
    ],
    close: say("boss-1", "Ninety.", { when: "close by, in the dark" }),
  },
  {
    key: "a1-boss", act: 1, day: 12, slot: "boss", title: "The Counting Man", fight: true,
    opening: host("It's at the end of the block with its face to the wall, and it's nearly done.", { when: "whispering" }),
    lines: [say("boss-1", "Ninety-nine."), host("One hundred! Found you!"), say("boss-1", "No. You're meant to hide.")],
    close: host("It's back in its cell with its face to the wall, starting again from one, very quietly."),
  },
  {
    // 8: the picture is the Beast chalking one mark on the Counting Man's door, his camera set on top of the cage, and Ruth
    // crossing a class out on his page. Beyond them the stair door stands open, and something enormous, all grey hide and
    // eyes, is jammed in the stairwell, trying to get up it. The Porter has been through already.
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Ninety-Nine to Go", fight: false,
    meets: meet(["runner", "runner"]), names: { people: ["boss-1", "villain"], objects: ["obj.hook", "obj.book"] }, states: ["fear.runs"],
    lines: [
      host("That's day one. Ninety-nine to go."),
      say("keeper", "Keter means it gets out. You keep putting things in."),
      say("runner", "Not him. Please, not him.", { when: "jammed in the stairwell" }),
      host("Wait! You haven't heard the prize!"),
    ],
  },

  // Act 1's pool (19). Ruth is with him from row 3 on, so a piece of row 4 or later may give her a line; Gus is met at
  // the midpoint and no piece has him. A piece names only what the spine has shown by its row, or shows it itself. A way
  // out is true whether or not the run takes the optional step.
  find("a1-tenant", 1, 2, "The Tenant",
    host("This man's been in his cell for eleven years. He's reading the paper, and he says he's not going out in that.", { dates: [{ since: "tenant.in", years: 11 }] }),
    host("I've shut his door for him, and he waved."),
    { lines: [host("You're my favourite.")], optional: { name: "Stay for tea", pays: [{ kind: "heal" }] } }),
  fight("a1-coat-rack", 1, 2, "The Coat Rack", host("There's a coat rack following me down the block, one step behind."), host("It's in its cell, standing one step back from the door."),
    { optional: { name: "Cage it with the coats still on", pays: [{ kind: "card" }] } }),
  fight("a1-laundry", 1, 2, "The Laundry", host("Every dryer in the laundry is still going round, and moths are coming out of all of them."), host("The dryers are stopping, one by one."),
    { optional: { name: "Go through the pockets", pays: [{ kind: "gold" }] } }),
  fight("a1-drains", 1, 3, "The Drains", host("The drains are full of rats, and they all move together, like one animal."), host("They're all in one cage, and not one of them will keep still."),
    { optional: { name: "Count every one of them", pays: [{ kind: "card" }] } }),
  fight("a1-chairs", 1, 3, "Two Chairs", host("Two office chairs are rolling after me down the block, side by side."), host("They're in a cell with the door shut."),
    { optional: { name: "Ride one to its cell", pays: [{ kind: "gold" }] } }),
  { ...fight("a1-third-chair", 1, 6, "The Third Chair", host("There were three chairs. This one's angry about the other two."), host("It's got the cell across from them, where it can glare at them.")), slot: "follow-up", follows: "a1-chairs" },
  // The plan's guard posts are its first row and its tenth, so these guards hold the boiler room. Three, as the room
  // holds (content/fights.ts: four hit 44 a turn, past Act 1's rooms; T5 r1, F7).
  fight("a1-barricade", 1, 3, "The Barricade", host("Three night guards have barricaded themselves in the boiler room, and every net they've got is pointed at the door."), host("They've each got a cell of their own, and one of them asked if he could keep his helmet on."),
    { optional: { name: "Leave them an enormous tip", pays: [{ kind: "tip" }] } }),
  find("a1-prizes", 1, 3, "The Prize Cupboard", host("This cupboard's full of things nobody wanted: forty left shoes, a box of keys to nothing, and a cup for second place."), host("I'm taking the cup. Somebody down here is going to win it."),
    { optional: { name: "Take the lot", pays: [{ kind: "card" }] } }),
  fight("a1-showers", 1, 4, "The Showers", host("Every shower in the staff block is running, and grey hands are coming up through the plugholes."), host("The hands have gone back down, and the taps are off."),
    { optional: { name: "Wash the night off", pays: [{ kind: "heal" }] } }),
  find("a1-fire-door", 1, 4, "The Room With No Door", host("This room's got four blank walls, and a brand-new fire door standing open in one of them."), host("I've shut the fire door. It swung open again behind me."),
    { names: { people: ["villain"] },
      lines: [say("keeper", "We kept the Porter in a room with no door. Last month somebody put in a fire door. Every room has to have one.")],
      optional: { name: "Read the notice on the door", pays: [{ kind: "tip" }] } }),
  find("a1-padded", 1, 4, "The Padded Cell", host("Something's tapping inside the wall of this empty cell, very softly. It wants to know if it can have the one with the felt on the walls."), host("It's got the padded cell. It tapped once, and it's gone quiet."),
    { optional: { name: "Fetch it a blanket", pays: [{ kind: "heal" }] } }),
  fight("a1-crates", 1, 5, "A Thousand Crates", host("The deep store has a thousand crates, and something's hiding in one of them."), host("It was in the last crate I looked in."),
    { optional: { name: "Count to ten before you start looking", pays: [{ kind: "card" }] } }),
  // The mirror shows whoever looks what they are most afraid of. Nobody says so: his answer is the joke.
  find("a1-mirror", 1, 5, "The Mirror", host("In the mirror at the end of the block, I'm already locked in a cell."), host("Whatever's in there has gone to hide behind my reflection. I've turned it round to face the wall."),
    { lines: [host("Can I have that one?")], optional: { name: "Have a proper look first", pays: [{ kind: "tip" }] } }),
  find("a1-wish", 1, 5, "One Wish", host("There's something very old in a cell lined with gold, and it hasn't come out."), host("It has to give me what I wished for. It's back in its cell, holding the door shut."),
    { meets: meet(["dread-1", "player"]),
      lines: [say("dread-1", "Name your wish, and I go free."), host("I wish you were back in your cell.")],
      optional: { name: "Ask for a second wish", pays: [{ kind: "card" }] } }),
  elite("a1-isolation", 1, 6, "A Thousand Eyes", host("There's something in the isolation room with about a thousand eyes, and every one of them just shut."), host("It's in its cell, with every eye shut tight."),
    { meets: meet(["dread-2", "player"]),
      lines: [say("dread-2", "If I can't see him, he isn't there."), host("I'm right here!")] }),
  elite("a1-monitor", 1, 6, "The Hall Monitor", host("Something in a guard's cap is walking the block, shutting doors on anyone it finds."), host("It's gone into a cell and shut the door itself."),
    { lines: [host("Hey. That's my job.")] }),
  elite("a1-pair", 1, 7, "Side by Side", host("Two cells next to each other, both open, and the same thing's standing in both doorways."), host("They're shut in together, and they seem happier.")),
  fight("a1-gym", 1, 8, "The Gym", host("Something in the gym is doing push-ups, and it hasn't stopped once in years."), host("It's still going, in its cell, and I've chalked its count on the door."),
    { names: CHALK, lines: [host("What number are you on?")], optional: { name: "Count them with it", pays: [{ kind: "card" }] } }),
  find("a1-years", 1, 8, "Ten Thousand Years", host("At the back of the old wing there's a cell older than the Site, and something's sitting very still in it."), host("I've chalked its first day on the door, and it's backed away from the bars."),
    { meets: meet(["dread-3", "player"]), names: CHALK,
      lines: [say("dread-3", "I have waited in the dark for ten thousand years."), host("Then a hundred days will fly by!")],
      optional: { name: "Sit in with it for a minute", pays: [{ kind: "heal" }] } }),
];

// ---- 7.2 Act 2, the Offices -----------------------------------------------------------------------------------------

const act2: Scene[] = [
  {
    // 8: the opening cutscene. The picture is the top of the stair: an office under flat strip lights, guards with nets, a
    // steel shutter down over the lift, and the shelter doors shut along the far wall, each with a small screen beside it
    // that shows him.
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
      host("The Director's left her microphone on."),
      say("boss-2", "Thirty years I've kept this place shut. I have two hundred people in the shelters, and I'm taking them home.", { dates: [{ since: "boss-2.came", years: 30 }] }),
      say("villain", "I'll hold the gate for them myself, Director. The shutters I leave to you."),
      say("boss-2", "And everything else walks out behind them."),
      say("villain", "Everything that wants to."),
      host("Nobody's going home. Everybody's going in a cell."),
    ],
  },
  {
    key: "a2-home", act: 2, day: 0.7, slot: "office", title: "The Block, Busier", fight: false,
    names: { objects: ["obj.camera"] }, states: ["frame.watched"],
    lines: [
      host("Most of the doors on my block are shut now, and every one has my mark on it."),
      say("guard", "Don't look at me. I got out.", { when: "running past the end of the block" }),
      say("trader", "Prices have gone up, dear. There's a breach on."),
      say("keeper", "They'll come for me up there. I've been on your camera all night."),
    ],
  },
  // Act 2's cold opens: a run sees one. After either he signs off to the shelters' screens: the like joke (LN17).
  { key: "a2-first-nets", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Nets", fight: true,
    opening: host("There are guards with nets waiting at the top of the stairs."),
    lines: [host("If you liked that, please shut the door behind you.", { when: "after the fight, to the camera" })],
    close: host("They're going down the stairs in cages, still holding their nets.") },
  { key: "a2-first-rats", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Lab Rats", fight: true,
    opening: host("The rats from Lab Two are out, and they're the size of cats."),
    lines: [host("If you liked that, please shut the door behind you.", { when: "after the fight, to the camera" })],
    close: host("Every rat in this corridor is in a cage, and not one of them looks sorry.") },
  {
    // Row 6, the hall outside the shelters. The rule that caged Gus takes Ruth, because the Director has watched her on his
    // camera, and the cell is the Beast's own. She is held from here to the act's close.
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "Held", fight: true,
    names: { objects: ["obj.book", "obj.camera"], people: ["trader"] }, states: ["boss-2.holds", "frame.watched"],
    opening: say("boss-2", "The junior with the binder has been on the Beast's camera all night. She is off my staff. Hold her.", { when: "on the speakers" }),
    lines: [
      say("keeper", "Six years, and she doesn't know my name.", { dates: [{ since: "keeper.came", years: 6 }] }),
      host("Nobody puts Ruth in a cell but me."),
      say("keeper", "You didn't mean that.", { when: "after the fight" }),
      host("It's a very nice cell. It's next to Nan's."),
    ],
    close: host("Ruth's in the cell next to Nan's. She's pushed the book out through the bars to me."),
  },
  {
    // Row 10, the last guard post: the control room's door. Through the glass every monitor shows him. The guards put the
    // biggest thing in the Site behind them, to keep it from him.
    key: "a2-late", act: 2, day: 10, slot: "late", title: "The Control Room", fight: true,
    meets: meet(["sentry", "player"]), names: { people: ["boss-2", "runner"] }, states: ["boss-2.key", "fear.runs"],
    opening: host("The last guards are three deep outside the control room, and the big one from the bottom is hiding behind them."),
    lines: [
      say("runner", "Don't let him near me."),
      say("sentry", "Get behind us!"),
    ],
    close: host("She's turned her key, and the front gate's light just went green. The big one's already gone up the lift shaft.", { when: "after the fight, at the glass" }),
  },
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", title: "The Director", fight: true,
    opening: host("The Director's at the lift to the yard, with her coat on and her key in her hand."),
    lines: [say("boss-2", "Stand aside. My people are going home."), host("Congratulations, Director. You've won a hundred days in a cell!")],
    close: host("She's in a cell with her coat still on."),
  },
  {
    // 8: the picture is the Beast holding a cell door open, Ruth stepping out, and the book changing hands. It is the only
    // door he ever opens, and no line says so.
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "The Only Door", fight: false,
    names: { objects: ["obj.book"], facts: ["rule.held"] }, states: ["rule.turned"],
    lines: [
      say("boss-2", "You can't hold me. I'm the Director."),
      say("keeper", "Thank you."),
      host("Don't tell anyone."),
      say("keeper", "Anyone who has been near an anomaly is held for observation. It's your book, Director."),
    ],
  },

  // Act 2's pool (13). No piece gives Ruth or Gus a line: she is held from the midpoint on, and a pool piece can stand on
  // any row past its own.
  fight("a2-typing", 2, 2, "The Typing Pool", host("Forty typewriters are all typing the same page, all by themselves."), host("They've all stopped on the same letter."),
    { optional: { name: "Read the page", pays: [{ kind: "tip" }] } }),
  find("a2-filing", 2, 2, "The Filing Room", host("There are clerks hiding in the filing cabinets, one to a drawer."), host("Every drawer with a clerk in it has my mark on it now."),
    { lines: [host("Alphabetical. I love it.")], optional: { name: "Shut every drawer", pays: [{ kind: "gold" }] } }),
  fight("a2-meeting", 2, 2, "The Meeting", host("There's a meeting in here that's been going since the doors opened, and the thing at the head of the table says it isn't over."), host("The meeting's over."),
    { lines: [host("Any other business? No? Great!")], optional: { name: "Take the minutes", pays: [{ kind: "tip" }] } }),
  fight("a2-overtime", 2, 3, "Overtime", host("This whole office is still at its desks, because nobody told them to stop. They've seen me, and every one of them is reaching for the alarm."), host("They've each got a cell, and they're all still working in it."),
    { optional: { name: "Give every one of them a prize", pays: [{ kind: "card" }] } }),
  // The close says "every one I found", so its follow-up can find one more.
  fight("a2-lab", 2, 3, "Lab Four", host("Lab Four's small things are out, and every one of them is terrified of me."), host("Every one I found has a cell of its own, and is hiding at the back of it."),
    { optional: { name: "Give each of them a nicer cell than the lab did", pays: [{ kind: "card" }] } }),
  { ...fight("a2-lab-last", 2, 5, "The Last One from Lab Four", host("There was one more from Lab Four up in the vents, and it isn't small any more."), host("It's in a cell, and it's still growing.")), slot: "follow-up", follows: "a2-lab" },
  // The close holds whether or not the step gave the thing its hundredth day.
  find("a2-white-room", 2, 4, "The White Room", host("This room's all white, with the lights on full and a tally on the wall up to ninety-nine. Something in here is waiting for one more day."), host("I've shut its door for it."),
    { lines: [host("One more day. I can do one more day.")], optional: { name: "Give it its hundredth day", pays: [{ kind: "gold" }] } }),
  find("a2-desk", 2, 4, "Her Desk", host("There's a desk in the corner of the typing pool with six years of notes about me pinned over it, all in Ruth's writing. I'm on its monitor right now.", { dates: [{ since: "keeper.came", years: 6 }] }), host("I've put everything back where it was."),
    { names: { people: ["keeper"], objects: ["obj.camera"] }, optional: { name: "Read what she wrote about you", pays: [{ kind: "card" }] } }),
  find("a2-quiet", 2, 4, "The Quiet Room", host("The sign on this lab door asks for silence. Whatever's in there eats every sound it hears, and nothing on this corridor has made one in years."), host("It's at the back of its cell with every hand it's got over its ears."),
    { lines: [host("Hello, everybody!", { when: "as loud as he can" })], optional: { name: "Sit in the quiet for a minute", pays: [{ kind: "heal" }] } }),
  // 5.3: the one thing in this act his cheer does not undo. Nothing is left in the cage.
  fight("a2-burned", 2, 5, "Burned Open", host("A cage I filled an hour ago has been burned open, and there's nothing left in it. There are men in masks walking away."), host("They're in the cage next to it."),
    { lines: [host("That one was mine.")] }),
  elite("a2-copier", 2, 5, "The Copier", host("The copier in the print room is running in the dark, and wrong copies of me are walking off the tray."), host("The copier's jammed. The last wrong me is in a cell, sulking."),
    { meets: meet(["double", "player"]),
      lines: [say("double", "Subscribe and like!"), host("That's not how it goes."), say("double", "Oh no. It's the real one.")] }),
  elite("a2-choir", 2, 6, "Every Warning", host("This door's got every warning the Site has on it, and something behind it is singing like a whole choir."), host("It's in a cell with every warning on the door, and it's facing the wall."),
    { meets: meet(["dread-4", "player"]),
      lines: [say("dread-4", "Look on me and lose your mind."), host("Do you want to be in my video?"), say("dread-4", "Is that him? The one with the cages?")] }),
  elite("a2-burn-team", 2, 7, "The Burn Team", host("Men in masks with flamethrowers have come down to burn whatever's loose, and that includes me. Their captain says they don't do cages."), host("They do now.")),
];

// ---- 7.3 Act 3, the Yard --------------------------------------------------------------------------------------------

const act3: Scene[] = [
  {
    // 8: the opening cutscene. The picture is the yard at night in the rain, the gate held open, the town's lights below,
    // and everything in the yard running for the gate, looking back over its shoulder at the speakers.
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "The Yard", fight: false,
    names: { people: ["villain"] }, states: ["villain.gate", "fear.yard"],
    lines: [
      host("Hello, everybody. This is the Beast. Please go back to your cells, and don't forget to subscribe.", { when: "on the yard's speakers" }),
      say("villain", "Everyone's leaving. You could go too."),
    ],
  },
  {
    key: "a3-home", act: 3, day: 0.7, slot: "office", title: "The Block, Full", fight: false,
    names: { people: ["villain"] },
    lines: [
      say("trader", "Much quieter. I haven't heard it this quiet in sixty years.", { dates: [{ since: "trader.in", years: 60 }] }),
      say("boss-1", "Is he gone?", { when: "very quietly, through its door" }),
      say("trader", "No, dear. He lives here."),
      say("guard", "I've hidden in six rooms tonight, and he's opened every one. Lock me in something. Please.", { when: "on the floor outside his locker, with his arm in a sling" }),
      host("Gladly."),
    ],
  },
  // Act 3's cold opens: a run sees one.
  { key: "a3-first-dogs", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Loose Dogs", fight: true,
    opening: host("Three of the Site's dogs are loose in the yard, and every one of them has far too many teeth."), close: host("All three of them are in cages, and one of them is wagging.") },
  { key: "a3-first-dock", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "The Loading Dock", fight: true,
    opening: host("Things are coming up under the loading dock's shutters."), close: host("The shutters are down again, and I've parked a truck against them.") },
  {
    // Row 6, the middle of the yard. The one time he stands outside the gate, and what he does there (LN8). The fight is on
    // the road: the street lights go out in a row, and in each dark window there is the same enormous eye.
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "First One Out", fight: true,
    names: { people: ["villain", "runner"] }, states: ["fear.runs"],
    opening: host("The big one from the bottom just got through the gate, and the Porter's waving it off down the road."),
    lines: [
      say("runner", "I won't fit in any of your rooms."),
      host("I brought the one with the high ceiling."),
      host("Nobody leaves early.", { when: "after the fight, carrying it back up the hill" }),
    ],
    close: host("It's in a cage with a view of the gate."),
  },
  {
    // Row 10, the last stretch below the gate. The plan of the yard draws the queue: one mark for each hard room the run
    // left behind.
    key: "a3-late", act: 3, day: 10, slot: "late", title: "The Queue", fight: true,
    names: { people: ["villain"] },
    opening: host("Everything left in the yard has lined up at the gate, and the Porter's letting it out one at a time."),
    lines: [host("Excuse me. Sorry. Coming through.")],
    close: host("The front of the queue is in cages, and the rest have gone very quiet."),
  },
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "The Front Gate", fight: true,
    states: ["villain.left", "villain.stakes"],
    opening: host("The Porter's standing in the open gate with the town's lights behind him, and everything still loose in the Site is coming across the yard."),
    lines: [
      say("villain", "Do come through, all of you."),
      say("keeper", "If they get through that gate, all of it goes down my street."),
      host("Nobody's leaving. Everybody back in!"),
    ],
    close: host("The yard's empty. The Porter's standing alone in the gateway, still holding the gate."),
  },
  {
    // 8: the ending, eight panels. The last picture is his own cell: the door open, the Porter holding it, the camera back
    // on its bracket, and the Beast on his bunk saying his count up at it.
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "Day One", fight: false,
    names: { people: ["villain", "keeper"], objects: ["obj.hook", "obj.book", "obj.camera"], facts: ["villain.first"] },
    lines: [
      host("The gate's shut, from the inside. Come on. I'll walk you down."),
      host("After you.", { when: "at the door of his own cell" }),
      host("He can't say no to that.", { when: "whispering to the camera" }),
      say("villain", "After you.", { when: "holding the cell door open, from the inside" }),
      host("Oh, I'm not going anywhere."),
      host("He's still waiting.", { when: "later, whispering" }),
      say("keeper", "There's a word for the one that holds all the rest. I never thought I'd write it.", { when: "in the morning, writing on his page" }),
      say("keeper", "Morning. Same rules as always. No boxes, no locks, and no counting."),
      host("Day one.", { when: "up at the camera, back on its bracket" }),
    ],
  },

  // Act 3's pool (12). The watchtower shows the queue before the last fight asks for it.
  fight("a3-fence", 3, 2, "Over the Fence", host("Long thin things are stepping over the fence like it's a garden wall, and every one of them is looking back at me."), host("There's nothing tall left on the fence."),
    { optional: { name: "Close the gap", pays: [{ kind: "card" }] } }),
  fight("a3-floodlights", 3, 3, "The Floodlights", host("There are moths as big as cars battering the floodlights."), host("The floodlights are coming back on, one pole at a time."),
    { optional: { name: "Leave one light on for them", pays: [{ kind: "heal" }] } }),
  fight("a3-kennels", 3, 3, "The Kennels", host("The tracking dogs are out, and one of them is walking on its back legs."), host("I've counted them back in, and there's one too many."),
    { optional: { name: "Read the kennel chart", pays: [{ kind: "tip" }] } }),
  { ...fight("a3-extra-dog", 3, 5, "The Extra Dog", host("The extra dog's sitting in the middle of the yard, waiting for me."), host("It's walked into a kennel of its own and lain down.")), slot: "follow-up", follows: "a3-kennels" },
  fight("a3-storm-drains", 3, 4, "The Storm Drains", host("Out by the motor pool, there are hands coming up out of a storm drain as wide as a car."), host("The hands have let go of the grate."),
    { optional: { name: "Feel down the drain", pays: [{ kind: "gold" }] } }),
  fight("a3-gatehouse", 3, 4, "The Gatehouse", host("The last guards are holding the gatehouse, and they've been told I'm the worst thing in the yard."), host("The guards are in cages. From there they can see who's holding the gate."),
    { optional: { name: "Drink their tea while it's hot", pays: [{ kind: "heal" }] } }),
  elite("a3-motor-pool", 3, 4, "The Motor Pool", host("A Site van in the motor pool has started its own engine, and it's pointed at the gate."), host("The van's idling in its cage. It seems very disappointed.")),
  find("a3-radio", 3, 5, "The Radio Room", host("The gatehouse radio's on, and somebody in the town keeps asking what all the noise is."), host("I've switched the radio off."),
    { optional: { name: "Tell the town it's a storage company having a busy night", pays: [{ kind: "tip" }] } }),
  find("a3-watchtower", 3, 5, "The Old Watchtower", host("There's an old watchtower by the fence, with its searchlight dark."), host("From up here I can see the whole yard, and everything heading for the gate."),
    { optional: { name: "Turn the searchlight on", pays: [{ kind: "tip" }] } }),
  fight("a3-pole", 3, 6, "The Flagpole", host("Something with a hundred arms has wrapped itself round the top of the flagpole, and it's shaking."), host("It's come down the pole into its cage, one arm at a time."),
    { meets: meet(["dread-6", "player"]),
      lines: [host("Come on down! I've saved you a cell!"), say("dread-6", "I'll come down when you've gone.")] }),
  elite("a3-still", 3, 7, "Very Still", host("There's something standing between two floodlight poles, just as tall as they are, keeping very still."), host("It's keeping very still in its cage, too."),
    { meets: meet(["dread-5", "player"]),
      lines: [host("I can see you!"), say("dread-5", "No, you can't.")] }),
  // 5.3: the one thing in this act his cheer does not undo. The guards in the fog are not saved.
  elite("a3-fog", 3, 8, "Fog Over the Yard", host("A fog's come in over the yard, and the guards who walked into it are calling for help from very far away."), host("The fog's in a cage, packed in tight. The guards are still calling, from very far away.")),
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
    // The frame (LN18) and the fear (LN19) are facts every run must see, beside the hook and the rule.
    must: ["hook.cell", "hook.doors", "hook.want", "frame.camera", "frame.watched", "fear.runs", "fear.yard", "villain.first", "rule.held", "rule.turned"],
    // 7.5: no genre turn. Comedy against horror is on the screen from the first picture (LN11).
    turn: null,
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3],
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts, as the shell plays it. The heal's share is A6's; the story asks for full on Regular and
  // near-full on Hard.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The Offices" }, { kind: "opening", scene: "a2-open" }, { kind: "safe", place: "the Beast's own block" }, { kind: "case", scene: "a2-first-nets" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: The Yard" }, { kind: "opening", scene: "a3-open" }, { kind: "safe", place: "the Beast's own block" }, { kind: "case", scene: "a3-first-dogs" }] },
  ],
  // 1 and 8: the chalk carries the hook from the first picture (ninety-nine marks) to the last (one). The book is the
  // Site's own, with a page a thing; Ruth carries it, and the Beast holds it only while she is in a cell. The camera
  // is his by the rule on his page: off its bracket in the third picture, back on it in the last.
  objects: [
    { id: "obj.hook", name: "the Beast's chalk", hook: ["chalk"], held: { "1-2": "the Beast", "2-3": "the Beast", end: "the Beast, who makes one mark with it" } },
    { id: "obj.book", name: "the Site's book of procedures", held: { "1-2": "Ruth", "2-3": "Ruth, handed back as she steps out of her cell", end: "Ruth" } },
    { id: "obj.camera", name: "the Beast's camera", held: { "1-2": "the Beast, in his fist", "2-3": "the Beast", end: "its bracket in the corner of his cell" } },
  ],
  // 7.4: no kit. The hard rooms the run left behind are at the gate, so the run's own leavings are the last fight.
  collectible: null,
  // The story's spans, in years before tonight: Nan's sixty in Cell One, the Director's thirty, the tenant's eleven,
  // Ruth's six. No line gives a year or an age.
  chronology: { now: 60, events: { "trader.in": 0, "boss-2.came": 30, "tenant.in": 49, "keeper.came": 54 } },
  limits: { cutsceneWords: 48 },
  method: {
    "2": { taken: false, because: "the clash of comedy and horror is the tone from the first picture (LN11), and the video is on the screen from the first frame; a turn would be a third tone" },
    "3": { taken: true },
    "4": { taken: true },
    "5": { taken: true },
    "6": { taken: false, because: "the hard rooms the run leaves behind go up ahead of it and are the last fight (6.2): the leavings do the kit's work, with a price on them, and a kit that took the Porter's doors off would pay the same thoroughness twice" },
    "7": { taken: false, because: "no turn" },
    "8": { taken: true },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: false, because: "three refrains are kept on purpose: Ruth's rules open and end the run, the book's rule cages Gus and then the Director, and the thing in the white room has the Beast say his own \"one more day\" again" },
  },
  strings: [
    // 8: the loss. One picture, the report and one line; the joke turns on him here and nowhere else.
    { path: "loss/report", text: "Incident closed. The Beast is back in his cell, and this time it has a lock.", story: true },
    { path: "loss/line", text: "Hey! Who locked this?", story: true },
    // 6.1: the plan's key, the game's own plain words for the kinds of stop (LN22). T7 sets the final words.
    { path: "plan/key/fight", text: "Fight", story: false },
    { path: "plan/key/hard-fight", text: "Hard fight", story: false },
    { path: "plan/key/unknown", text: "Unknown", story: false },
    { path: "plan/key/stores", text: "Stores", story: false },
    { path: "plan/key/rest", text: "Rest", story: false },
    { path: "plan/key/shop", text: "Shop", story: false },
    { path: "plan/key/boss", text: "Boss", story: false },
    // 5.4: the play triangle ends the turn and says so (LN17, LN24).
    { path: "fight/end-turn", text: "End turn", story: false },
  ],
};
