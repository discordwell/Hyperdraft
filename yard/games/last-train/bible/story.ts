// The story as data (DESIGN 6.2, 8.1): what stage T2 decided, written from
// `docs/yard/last-train/story/synthesis.md`. The story checks of `packages/lint/src/story` read it
// (harness/checks/story/). Section numbers are synthesis.md's.
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `villain`, `stoker`, `ox`, `yokemate`, `trader`, `boss-1`), facts are the part they play
// (`hook.stole`, `world.guard`, `turn.mask`), and scenes are act and slot. `test/story.test.ts` reads the title from
// the manifest and fails on any key that carries one of its words or a word of a cast member's name.
//
// Every line is held to docs/yard/harness/WORDS.md: what its speaker would say, in whole sentences, and no line written
// so that a fact is in it. A scene's `states` is what its picture or its talk makes plain; section 8 gives the
// pictures. A way out with no words is one its picture carries: its `when` says what the picture shows.
//
// A scene's `day` is its row on the chart of the line (6.2): 0 where the act's line comes in, 1 the first switch, 6
// the junction every line crosses, 10 the last junction, 11 the water towers, 12 the end of the line. A pool scene's
// row is the lowest it can stand on. A run can deal it on any later row before the boss, after that row's scene, so a
// piece says nothing that a later row makes untrue (LN275; `test/story.test.ts`, "the rows a run deals"). Who is away
// for a while, and between which scenes, is the cast's `away`. A piece's kind on the chart, and for a fight the mark
// that says where its trouble comes from, are in `chart` at the foot of this file.
//
// 2026-12-13, LN210, the owner's words, kept as he wrote them (WORDS rule 10): "You are a cow and you died in a
// slaughterhouse and then, to add insult to injury, went to Cow Hell. And then you stole a train and now you're
// escaping Cow Hell." They are the intro's three captions, split at the end of a clause, every word his.
//
// 2026-12-13, LN213, the owner's example, loose, built first exactly as given: "Keep the boiler hot, pick up damned
// souls, and don't stop for anything." It is the stoker's advice to a new driver, a line of its own in the call. The
// ending pays each clause back: the damned step down, the fire is let out, and the train stops.
//
// 2026-12-13, the pitch (BRIEF 5.37), the owner's words, kept: "You stole a locomotive from the Devil. He's noticed."
// It is the title screen's one line, in `strings`.
//
// 2026-12-13, LN220, the owner's instruction, kept: "The Hangman Express: A rival train that steals your rearmost
// carriage. The Company Town: A mobile industrial city that manufactures increasingly dangerous enemies. The Devil
// Himself: Riding a magnificent black horse alongside your train at sixty miles an hour." The three bosses keep his
// names and do what he said.
//
// The lines the owner worded are listed in `bible/owner-words.json`.
//
// 2026-12-15, LN304, LN308, LN310 and LN313 (the owner: "we need Caltrain and Caltrans references"): CowTrain is the
// railway Daisy stole her engine from, and CowTrans the authority over Cow Hell's roads and rails. The people who would
// say so name them where such a body shows itself: its gate crews, rail gangs, notices, signs and inspectors
// (CowTrans), its engines, its scrip and its repossessions (CowTrain). The hands still call the Devil the Boss.

import type { Bible, Line, Optional, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
/** A way in or out that the picture carries, with no words. */
const shown = (when: string): Line => ({ by: "narrator", text: "", when });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));
/** An optional step at a stop where the damned climb aboard: they board whether or not it is taken. */
const aboard = (name: string, kind: Optional["pays"][number]["kind"]): Optional => ({ name, pays: [{ kind }], sets: ["herd"] });
/** What a choice of a stop is answered with, by its key in content/events/. Its way out is said where a choice has no answer. */
const answers = (by: Readonly<Record<string, Line>>): Pick<Scene, "answers"> => ({ answers: Object.fromEntries(Object.entries(by).map(([k, l]) => [k, [l]])) });
/** A rider's way in at the act's second Pick-up, where she was left at its first. */
const again = (line: Line): Pick<Scene, "answers"> => answers({ again: line });
const step = (name: string, kind: Optional["pays"][number]["kind"]): Optional => ({ name, pays: [{ kind }] });

/** A pool piece with a fight: its way in and its way out (L111). On the chart it is a Fight. */
const fight = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: true, ...more,
});
/** On the chart it is a Hard fight. */
const hard = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, day, title, opening, close, more), slot: "elite",
});
/** A pool piece with nobody to fight. On the chart it is a Pick-up or an Unknown (`chart`). */
const stop = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: false, ...more,
});

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "Daisy", role: "detective", want: "to stand in a field that nobody owns", fear: "a gate shutting behind her", voice: ["I'm not stopping. I'm catching up."] },
  // Away (LN275): the intro leaves him on foot in the yards, and he rides up beside the train at Act 1's midpoint.
  { id: "villain", name: "the Devil", role: "villain", want: "his engine back, and every head on it back in his book", fear: "being shut in on his own side of his own fence", voice: ["It was never personal, ma'am. You came up for sale, and I bought you."], away: [{ from: "a1-intro", back: "a1-mid" }] },
  { id: "stoker", name: "Clinker", role: "ally", want: "to see the engine run flat out, just once", fear: "the fire going out", voice: ["I shovel. Who drives isn't my department."] },
  // Away (LN275): the hook lifts him off with the back car, and he climbs back over the tender as the boss's fight closes.
  { id: "ox", name: "Buck", role: "recurring", want: "to be yoked beside Bright again", fear: "hoping, since he has watched every runaway hauled back", voice: ["I laid this track, and I never thought I'd get to ride on it."], away: [{ from: "a1-late", back: "a1-boss" }] },
  // Away: walking the Company Town's wheel from before the run, until he is seen in it by the line.
  { id: "yokemate", name: "Bright", role: "recurring", want: "to stop walking and lie down beside Buck", fear: "the wheel", voice: ["Buck? You took your time."], away: [{ back: "a2-late" }] },
  { id: "trader", name: "the Cash Cow", role: "recurring", want: "a good deal, always", fear: "Cow Hell running short of customers", voice: ["You'll be paying later, I expect, so the first one's free."] },
  // The Hangman drives the Hangman Express and keeps a ledger of everything he has hooked.
  { id: "boss-1", name: "the Hangman", role: "boss", gone: "a1-close", want: "never once to go back empty", fear: "an empty hook", voice: ["In this country we hang horse thieves, and that goes for the iron horse."] },
  // The Company Town speaks for itself, through loudspeakers on poles all over the works.
  { id: "boss-2", name: "the Company Town", role: "boss", gone: "a2-close", want: "output", fear: "stopping", voice: ["Every model is an improvement on the last."] },
  // The voices of one scene, each met in its own scene.
  { id: "checker", name: "the Brand Inspector", role: "minor" },
  { id: "filer", name: "an imp at the counter", role: "minor" },
  { id: "runner", name: "Mabel", role: "minor", want: "her name back" },
  { id: "elder", name: "an old milker", role: "minor", want: "the seat with the view" },
  { id: "penman", name: "a tally clerk", role: "minor" },
  { id: "liar", name: "the Bum Steer", role: "minor" },
  { id: "chair", name: "a committee man", role: "minor" },
  { id: "bailiff", name: "a company man", role: "minor" },
  { id: "assessor", name: "the Auditor", role: "minor" },
  { id: "hand", name: "a cow off the shift", role: "minor" },
  { id: "retired", name: "Ezra", role: "minor", want: "to see a pasture" },
  { id: "watcher", name: "the lookout", role: "minor" },
  { id: "holder", name: "the lamplighter", role: "minor" },
  { id: "reaper", name: "Death", role: "minor" },
  { id: "grocer", name: "an imp at the till", role: "minor" },
  { id: "pourer", name: "the barman", role: "minor" },
  { id: "organiser", name: "the steward", role: "minor" },
  { id: "oiler", name: "Nell", role: "minor" },
  { id: "parson", name: "the preacher", role: "minor" },
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.died", says: "Daisy is a cow who died in a slaughterhouse and then, to add insult to injury, went to Cow Hell." },
  { id: "villain.bought", says: "The Devil buys every head that comes up for sale. He wrote her into his book and took her name: she is lot nine hundred and four.", harm: { by: "villain", to: "player" } },
  { id: "hook.stole", says: "She took the Devil's own engine out from under his hand and is driving it out of Cow Hell." },
  { id: "hook.road", says: "The stoker's rules of the road: keep the boiler hot, pick up the damned, and never stop." },
  { id: "world.guard", says: "The line runs up and out over the Devil's cattle guard, and nobody has ever gone out that way but him, on this engine." },
  { id: "boss-1.tie", says: "The Hangman Express is the Devil's, and he sends it after her.", tie: { from: "boss-1", to: "villain", how: "serves" } },
  { id: "boss-1.harm", says: "The Hangman Express took the back carriage with Buck in it.", harm: { by: "boss-1", to: "ox" } },
  { id: "boss-2.tie", says: "The Company Town is the Devil's works, and he sets it on her.", tie: { from: "boss-2", to: "villain", how: "serves" } },
  { id: "boss-2.harm", says: "The Company Town has had Bright walking one of its wheels since the day he and Buck came down.", harm: { by: "boss-2", to: "yokemate" } },
  { id: "boss-2.makes", says: "The Company Town builds what is sent after the train, and each model is worse than the last." },
  { id: "turn.mask", says: "In the last act the Devil drops the cattleman: no joke, no offer and no \"ma'am\". He rides beside the train without a word, as tall as the engine, until he comes for the cab." },
  { id: "world.rim", says: "At the rim the cows who walked all the way up stand at the cattle guard, and not one will step on it." },
  { id: "villain.herd", says: "He bought every head aboard, and if he gets his engine back they all go back." },
  { id: "end.guard", says: "The train rolls out over the cattle guard, and the Devil's horse will not cross it." },
];

// ---- 7.1 Act 1, the Low Country -------------------------------------------------------------------------------------

const act1: Scene[] = [
  // 8.1: three pictures. The captions are the owner's sentence (LN210, 2026-12-13), every word his. The Devil's first
  // words to her take her name; his next give her a title she did not ask for.
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "Lot Nine Hundred and Four", fight: false,
    meets: meet(["player", "narrator"], ["villain", "villain"]),
    objects: ["obj.hook", "obj.book", "obj.coat"], states: ["hook.died", "villain.bought", "hook.stole"],
    lines: [
      say("narrator", "You are a cow and you died in a slaughterhouse", { when: "the first picture: the road down" }),
      say("narrator", "and then, to add insult to injury, went to Cow Hell.", { when: "the second picture: the Devil's desk at the foot of the road" }),
      say("villain", "Name?"),
      say("player", "Daisy."),
      say("villain", "Not down here. Down here you're lot nine hundred and four."),
      say("narrator", "And then you stole a train and now you're escaping Cow Hell.", { when: "the third picture: the engine pulling out, his hand on the cab rail" }),
      say("villain", "That's my engine, ma'am. Step down, and we'll say no more about it."),
    ],
  },
  // LN213 (2026-12-13): the owner's line, exactly as given, a line of its own.
  {
    key: "a1-call", act: 1, day: 0.5, slot: "call", title: "Who's Driving?", fight: false,
    meets: meet(["stoker", "stoker"]), states: ["hook.road"],
    lines: [
      say("stoker", "You're not the Boss.", { when: "climbing over the coal with his shovel" }),
      say("player", "No. I stole his engine. Are you getting off?"),
      say("stoker", "I shovel. Who drives isn't my department. If you're taking her out, here's how."),
      say("stoker", "Keep the boiler hot, pick up damned souls, and don't stop for anything."),
    ],
  },
  // 7.1: the first of the damned, picked up at the first switch out of the yards on every run, at a walk. It plays before
  // the first fight, so the card he brings is on the train in it.
  {
    key: "a1-switch", act: 1, day: 1, slot: "office", title: "The First Switch", fight: false,
    meets: meet(["ox", "ox"]), states: ["world.guard"],
    lines: [
      say("stoker", "Slow's all right. Slow's not stopped.", { when: "as she eases the throttle for the old ox at the switch" }),
      say("ox", "I'm Buck. I laid this track, and I never thought I'd get to ride on it."),
      say("player", "Where does it go?"),
      say("ox", "Up, and out over his cattle guard. Nobody's ever gone out that way but him. I'd like to see it done once."),
      // 2026-12-22: Buck's line over the card he brings (mechanics/train/runstate.ts `BUCKS_CARDS`), the words asked for: keep them.
      say("ox", "This was lying by the switch. Couple it on and see what it does."),
    ],
  },
  // The cold opens: a run sees one. The dogs are the first fight every run meets (content/fights.ts): what they go for is
  // what a carriage at the back is for, so the stoker says it.
  { key: "a1-first-dogs", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "Heelers", fight: true,
    // What the two of them do on turn 1 and by turns after it (a player's run, 2026-12-22: "They always go for the back
    // carriage." was said as both of them bit Daisy), short enough for the smallest phone.
    opening: say("stoker", "CowTrans heelers! One for you, one for the back carriage."),
    close: say("stoker", "They've never chased anything that didn't stop.") },
  { key: "a1-first-irons", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "The Brand Crew", fight: true,
    opening: say("stoker", "Brand crew on the roof! They'll put the Boss's iron on every carriage we've got."),
    close: shown("The brand crew walk home along the line with their irons gone cold.") },
  // 6.3: the run's opening choice, after the first fight. She trades from a handcar on the next track.
  {
    key: "a1-free", act: 1, day: 1.5, slot: "office", title: "First One's Free", fight: false,
    meets: meet(["trader", "stoker"]),
    lines: [
      say("stoker", "That's the Cash Cow. She'll sell to anybody."),
      say("trader", "Anybody who pays, dear. You'll be paying later, I expect, so the first one's free."),
      say("player", "You could come with us."),
      say("trader", "And leave Cow Hell? Dear, I've never had so many customers."),
    ],
  },
  // The first offer. It plays as the train reaches the junction, whichever stop it takes there. The first hint at the
  // turn: he goes quiet for a moment, and covers it.
  {
    key: "a1-mid", act: 1, day: 6, slot: "midpoint", title: "The Devil Rides Up", fight: false,
    meets: meet(["boss-1", "villain"]), states: ["boss-1.tie"],
    opening: say("stoker", "That's the Boss coming up on the black horse. He's in no hurry."),
    lines: [
      say("villain", "Evening, ma'am. You're livestock, you know, not rolling stock."),
      say("villain", "Pull in at the next pen and I'll give you the best one I've got. There's grass in it."),
      say("player", "No."),
      say("stoker", "He's gone quiet. He's never quiet.", { hint: { cover: "The Devil: \"Just thinking of a good one.\"" } }),
      say("villain", "Just thinking of a good one. I'll send my Hangman Express, then."),
    ],
    close: shown("He touches his hat and drops back."),
  },
  // The harm, before the fight: the hook lifts the back car off the rails with Buck in it, and the black train runs
  // on ahead up the next track.
  {
    key: "a1-late", act: 1, day: 10, slot: "late", title: "The Back Carriage", fight: false,
    names: { people: ["boss-1"] }, states: ["boss-1.harm"],
    opening: say("stoker", "That's the Hangman Express coming up on the next track. It always takes the back carriage first."),
    lines: [
      say("ox", "I'm in the back carriage."),
      say("ox", "Keep going! Don't stop for me!", { when: "from the back rail, as the hook lifts the carriage away" }),
    ],
    close: say("player", "I'm not stopping. I'm catching up."),
  },
  {
    key: "a1-boss", act: 1, day: 12, slot: "boss", title: "The Hangman Express", fight: true,
    names: { people: ["boss-1"] },
    opening: say("boss-1", "In this country we hang horse thieves, and that goes for the iron horse."),
    lines: [
      say("player", "I'm already dead."),
      say("boss-1", "Then I'll just take the train, one carriage at a time."),
    ],
    // It answers what Daisy told him as the fight began. Regression (a player's run, 2026-12-22): it was "That'll be
    // 'empty'. He's never had to write that before.", to a line of Buck's that the fight never says.
    close: say("stoker", "All those hangings, and he never had one who was dead already."),
  },
  // 8.2: the closing. It names what ended, in his mouth.
  {
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Till the Cows Come Home", fight: false,
    names: { people: ["boss-1"] },
    lines: [
      say("villain", "That was my Hangman Express you put in the ditch, ma'am."),
      say("villain", "I can ride beside you till the cows come home. And they don't come home."),
    ],
  },

  // ---- the pool (16) ----
  // The gate comes once there is a train to lose: its keeper puts the brake on every carriage at the back.
  fight("a1-gate", 1, 4, "The Yard Gate",
    say("stoker", "That's the CowTrans yard bull, and he's shutting the gate on us. Don't you dare stop!"),
    say("player", "Tell him it was open.")),
  // LN275: any piece here can be dealt on rows 10 and 11, after the hook has lifted Buck and the back car away, so none
  // has him speak or names the back car (T2 referee finding 1, its second way).
  fight("a1-fences", 1, 2, "Fence Riders",
    say("stoker", "Those are the fence riders. They ride the Boss's fences all night looking for strays, and we're the biggest stray they've ever seen."),
    shown("They turn back along their fence."),
    { optional: step("Cut the Boss's wire as you pass", "gold") }),
  fight("a1-thieves", 1, 2, "Rustlers",
    say("stoker", "Rustlers, climbing aboard. They'll take anything that isn't bolted down."),
    say("stoker", "They've jumped off with our fire bucket. They always get something."),
    { lines: [say("player", "So did I.")], optional: step("Chase them off the carriages", "gold") }),
  // The Devil names his own crews as they come, in Acts 1 and 2: he thinks each name is a kindness. In Act 1 they come
  // from row 7, once he has ridden up beside the train (LN275, T2 referee finding 2, its first way).
  fight("a1-tipping", 1, 7, "Cow Tippers",
    say("villain", "My Cow Tippers, ma'am. I'd hold on to something."),
    say("stoker", "Nobody tips this engine's carriages."),
    { optional: step("Right the leaning carriage", "heal") }),
  fight("a1-notice", 1, 3, "Pasture Due",
    say("stoker", "That imp's sticking CowTrans notices on the carriages. They say we're pasture due. Nobody's shown us a pasture yet."),
    shown("The notices peel off the carriages and blow away down the line.")),
  fight("a1-gap", 1, 3, "Steer Clear",
    say("stoker", "They've lifted a rail up ahead and left a CowTrans sign that says Steer Clear. That's the Boss's idea of a warning."),
    say("stoker", "They've put the rail back. Buck would have laid it straighter.")),
  fight("a1-paint", 1, 7, "Rodeo Clowns",
    say("villain", "I've hired some clowns, ma'am. I thought you could use a laugh."),
    shown("The clowns sit in the dust, and the riders who came in behind them go home."),
    { lines: [say("stoker", "Don't look at the clowns.")] }),
  hard("a1-mark", 1, 5, "The Brand Inspector",
    say("checker", "CowTrans brand inspection. Every head on this train shows me the Boss's mark."),
    say("stoker", "He's off the train, and he's written every one of us up."),
    { meets: meet(["checker", "checker"]), lines: [say("player", "I haven't got one."), say("checker", "Then I shall have to give you one.")] }),
  hard("a1-drive", 1, 7, "The Ramrod",
    say("stoker", "That's the Ramrod on the big grey. He runs the Boss's hands, and he's never lost a head."),
    say("stoker", "The Ramrod's gone back to explain himself to the Boss.")),
  // The owner's tip (B5.14-optional-list): it names a harder fight ahead, which pays more.
  stop("a1-desk", 1, 3, "Lost and Herd",
    say("stoker", "They sent me to Lost and Herd once. I stood at the counter all day, and nobody found me."),
    shown("The imp at the counter goes back to his filing."),
    { meets: meet(["filer", "filer"]), ...answers({
      ask: say("filer", "You want Right of Whey, up the line. The milk train's due through, and it's carrying its takings."),
      claim: say("filer", "Somebody handed these in. Nobody ever comes back for them."),
    }) }),
  hard("a1-crossing", 1, 4, "Right of Whey",
    say("stoker", "That crossing's Right of Whey. The Boss's milk train comes through it and doesn't slow for anybody."),
    shown("The milk train lies on its side, and the crossing runs white."),
    { follows: "a1-desk", lines: [say("player", "Neither do we.")] }),
  // The riders: each stands by the line at a Pick-up, beside another, and the train slows for one of the two. The one it
  // passed has caught it up by the act's second. Mabel was behind Daisy at the desk. Daisy asks her name, and that is all she asks.
  stop("a1-next", 1, 2, "Lot Nine Hundred and Five",
    say("runner", "You were right in front of me in the line! Wait for me!"),
    say("runner", "Mabel. They had me down as nine hundred and five."),
    { meets: meet(["runner", "runner"]), lines: [say("player", "What's your name?")], ...again(say("runner", "It's me again! I ran!")) }),
  stop("a1-pair", 1, 3, "Two Old Milkers",
    say("elder", "Is this the train out, dear? We've been waiting by this line since before they laid it."),
    say("stoker", "They've found a seat on the tender, and they're already arguing about who gets the side with the view."),
    { meets: meet(["elder", "elder"]), ...again(say("elder", "We walked, dear. It's very good for the hips.")) }),
  stop("a1-line", 1, 2, "A Cow on the Line",
    say("stoker", "There's a cow on the line."),
    say("stoker", "She's sitting on the cowcatcher. That's the first cow it ever caught."),
    { lines: [say("player", "I see her.")], ...again(say("stoker", "It's the same cow. She must know a short cut.")) }),
  // The Unknown stops of the act, each with two ways to answer it (content/events/act1.ts).
  stop("a1-form", 1, 2, "The Tally Office",
    say("penman", "Sign here, please, for one CowTrain engine, stolen."),
    shown("The clerk leans out of his signal box, waving the form after the train."),
    { meets: meet(["penman", "penman"]), ...answers({
      sign: say("penman", "That's not a lot number."),
      strike: say("penman", "You can't cross that out. That's in ink."),
    }) }),
  stop("a1-points", 1, 2, "The Bum Steer",
    say("liar", "Left track's clear all the way. You can trust a steer."),
    say("stoker", "Never trust a steer at a switch."),
    { meets: meet(["liar", "liar"]), ...answers({ rob: say("liar", "Those are my wages!") }) }),
  // LN276 (T2 referee finding 5): "Here's a true one." had nothing before it for "one", and the title read as a label.
  {
    ...stop("a1-sorry", 1, 7, "A Sorry Steer",
      say("liar", "The Boss paid me scrip to send you the wrong way. Let me tell you the right one."),
      say("stoker", "It takes all kinds."),
      { meets: meet(["liar", "liar"]), follows: "a1-points", ...answers({
        right: say("liar", "These fell off one of the Boss's trains. I pushed them."),
        hat: say("liar", "That hat belongs to a fence rider. He'll want it back."),
      }) }),
    slot: "follow-up",
  },
  stop("a1-trough", 1, 3, "The Feed Trough",
    say("stoker", "That's the good feed. They only bring out the good feed for one reason."),
    shown("The herd watches the trough go by until it's out of sight."),
    answers({
      eat: say("player", "There was a tag in it."),
      kick: say("stoker", "That's the first time anybody ever said no to the good feed."),
    })),
  stop("a1-yard", 1, 4, "The Dead Yard",
    say("stoker", "Every engine the Boss ever wore out is in here."),
    shown("The dead engines stand in rows with weeds growing out of them."),
    answers({
      haul: say("stoker", "There are crows living in this one, and they're not getting off."),
      strip: say("stoker", "Somebody will have heard us doing that."),
    })),
  // The Devil with an offer, from the row after he first rides up. What he offers, two of five, is `offer/` in the strings.
  stop("a1-deal", 1, 7, "The Offer",
    say("villain", "I've been through my pockets for you, ma'am."),
    shown("He touches his hat and rides on ahead.")),
];

// ---- 7.2 Act 2, the Steerworks --------------------------------------------------------------------------------------

const act2: Scene[] = [
  // 8.2: the opening. The Town says whose it is, and Buck says who is in it.
  {
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "Slag Flats", fight: false,
    meets: meet(["boss-2", "boss-2"], ["yokemate", "ox"]),
    lines: [
      say("boss-2", "Good morning from the Company Town, a proud division of CowTrans. A cow is loose on the line with the Boss's engine."),
      say("ox", "That's the Company Town. My partner Bright's in there."),
    ],
  },
  {
    key: "a2-call", act: 2, day: 0.5, slot: "call", title: "A Week Off", fight: false,
    names: { people: ["boss-2", "yokemate"] }, states: ["boss-2.harm"],
    lines: [
      say("boss-2", "The worker who stops that engine gets a week off."),
      say("player", "Do you want the week off?"),
      say("stoker", "More than anything in Hell. But I'd have to stop a train to get it, and I don't stop trains. I fire them."),
      say("ox", "They've had Bright walking one of its wheels since the day we came down."),
    ],
  },
  { key: "a2-first-model", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Model One", fight: true,
    names: { people: ["boss-2"] },
    opening: say("boss-2", "The Company Town is proud to present Model One. Please stand clear of the line."),
    close: say("stoker", "It was still glowing. They'd only just made it.") },
  { key: "a2-first-gang", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "The Rail Gang", fight: true,
    opening: say("stoker", "There's a CowTrans rail gang up ahead, tearing up the line! Faster, before they get the next one up!"),
    close: say("stoker", "They've put it all back faster than they took it up. They get paid either way.") },
  // The second offer, and the second hint: he counts the herd on the roofs and is not smiling.
  {
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "The Second Offer", fight: false,
    names: { people: ["boss-2"] }, states: ["boss-2.tie"],
    opening: say("stoker", "Here he comes again."),
    lines: [
      say("villain", "Ma'am, I'm not trying to butter you up. Set the herd down at the next siding, and I'll take you out myself the next time I go up.", { only: "!billed" }),
      say("player", "No.", { only: "!billed" }),
      // To one who has taken an offer of his, whose card has his bill of sale on it.
      say("villain", "We've done business before, ma'am. Set the herd down at the next siding, and I'll tear the bill up.", { only: "billed" }),
      say("player", "Not them.", { only: "billed" }),
      say("stoker", "He's counting us."),
      say("villain", "They say the cream rises to the top. Not down here, it doesn't. My Company Town will see to you."),
    ],
    drawn: [{ what: "He looks along the carriages at the cows on the roofs, and he is not smiling.", hint: { cover: "Clinker: \"He's counting us.\" A cattleman counts his herd." } }],
    close: shown("He spurs ahead toward the smoke."),
  },
  // The harm, seen: Bright in the wheel by the line, with the other half of Buck's yoke on.
  {
    key: "a2-late", act: 2, day: 10, slot: "late", title: "Company Property", fight: false,
    meets: meet(["yokemate", "ox"]), names: { people: ["boss-2"] }, states: ["boss-2.harm"],
    opening: say("boss-2", "Attention, please. Everything on that train is company property. Kindly return it."),
    lines: [
      say("ox", "That's Bright, in the wheel by the line. He's still got the other half of my yoke on."),
      say("yokemate", "Buck? You took your time."),
      say("ox", "I had to wait for a train."),
    ],
    close: say("boss-2", "The Company Town is pleased to announce a new model."),
  },
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", title: "The Company Town", fight: true,
    names: { people: ["boss-2", "yokemate"] }, states: ["boss-2.makes"],
    opening: say("boss-2", "The Company Town is pleased to present its newest model, built for you. Every model is an improvement on the last."),
    lines: [
      say("player", "Then stop building."),
      // LN276 (T2 referee finding 5): Bright stops at the question; the rest was Buck's line from the call.
      say("yokemate", "Is it over?", { when: "as it closes, stepping out of the stopped wheel" }),
    ],
    close: say("ox", "Come and sit at the back with me."),
  },
  // 8.3: the closing, and the third hint: he watches his town go dark and says nothing.
  {
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "Shift's Over", fight: false,
    names: { people: ["boss-2"] },
    lines: [
      say("boss-2", "The Company Town is closed until further notice."),
      say("stoker", "He's sore about his town."),
    ],
    drawn: [{ what: "He sits his horse on the ridge and watches the Town go dark without a word, and his shadow reaches all the way down the slag to the line.", hint: { cover: "Clinker: \"He's sore about his town.\"" } }],
  },

  // ---- the pool (12) ----
  fight("a2-vote", 2, 2, "The Steering Committee",
    say("villain", "Ma'am, my Steering Committee would like a word."),
    say("ox", "They've adjourned."),
    { meets: meet(["chair", "villain"]), lines: [say("chair", "All in favour of the third carriage?")] }),
  // LN276 (T2 referee finding 7): was "Bob Wire", a working country musician's stage name. Haywire is baling wire and
  // a wire-stringer gone wrong, a word of the trade and the hayfield; the key stays a2-wire.
  fight("a2-wire", 2, 2, "Haywire",
    say("stoker", "That's a wire-stringer. It'll have the line fenced off before we get there."),
    say("ox", "I never saw a fence lose before.")),
  fight("a2-paper", 2, 3, "Repossession",
    say("bailiff", "I'm from CowTrain repossessions. I have a paper here for the third carriage back."),
    say("ox", "Tell him the third carriage's full."),
    { meets: meet(["bailiff", "bailiff"]), optional: step("Take his ledger", "gold") }),
  fight("a2-slag", 2, 2, "The Slag Run",
    say("stoker", "They're pouring slag across the line ahead, and it's still white-hot."),
    shown("The train comes through with its wheels hissing."),
    { optional: step("Scoop up the cold slag for ballast", "card") }),
  fight("a2-band", 2, 7, "The Company Band",
    say("villain", "A little moosic for the journey, ma'am."),
    say("player", "They've stopped playing. The tuba's still on the back carriage."),
    { lines: [say("stoker", "He's been saving that one.")], optional: step("Keep the tuba", "gold") }),
  // Hell's own cold day, and the wages he was promised on it (The Pay Window).
  fight("a2-cold", 2, 3, "The Cold Front",
    say("stoker", "They always told me I'd get paid on a cold day in Hell. Well, it's snowing."),
    say("stoker", "He's melted, and I still haven't been paid.")),
  // The Town makes worse as she gets closer (LN220): a run that met Model One can meet Model Two. One that opened on the
  // Rail Gang can too, so his line is true whether or not she has met the first.
  hard("a2-second", 2, 7, "Model Two",
    say("boss-2", "The Company Town has heard every complaint about Model One. Here is Model Two."),
    say("stoker", "If there's a Model Three, I don't want to see it."),
    { follows: "a2-first-model", names: { people: ["boss-2"] } }),
  // A price on the long train: he charges for every car.
  hard("a2-sums", 2, 5, "The Auditor",
    say("assessor", "There's a charge on every carriage, ma'am."),
    shown("The Auditor sits on the slag, still adding up the train as it goes."),
    { meets: meet(["assessor", "assessor"]) }),
  // It turns the train and the cars come off in another order; what that does in the fight is T3's.
  hard("a2-table", 2, 7, "The Turntable",
    say("stoker", "Turntable! Hold on to something!"),
    say("ox", "I was at the back when we went on.")),
  stop("a2-whistle", 2, 3, "Shift Change",
    say("hand", "Is it true? Is there really a way out?"),
    shown("The whole shift rides on the roofs."),
    { meets: meet(["hand", "hand"]), lines: [say("player", "Get on and see.")], ...again(say("hand", "We went back for our coats. Is it still true?")) }),
  stop("a2-heap", 2, 4, "Out to Pasture",
    say("ox", "That's old Ezra up on the slag heap. They put him out to pasture."),
    say("ox", "Ezra's on the back carriage with us. He says it's the best seat he's ever had."),
    { meets: meet(["retired", "ox"]), lines: [say("retired", "Out to pasture, they said. There isn't any pasture.")], ...again(say("retired", "I had another look. There still isn't any pasture.")) }),
  stop("a2-axles", 2, 3, "The Axle Pit",
    say("oiler", "I've greased every axle in these works, and nobody ever said where they were going."),
    say("stoker", "She says we squeak."),
    { meets: meet(["oiler", "oiler"]), lines: [say("player", "This one's going out.")], ...again(say("oiler", "I heard you coming. You want to see to that axle.")) }),
  // The Unknown stops of the act (content/events/act2.ts).
  stop("a2-wages", 2, 2, "The Pay Window",
    say("stoker", "That's the pay window. I've fired this engine as long as I can remember, and I've never once been paid."),
    shown("The pay clerk leans out of his window, shouting after the train."),
    answers({
      hand: say("stoker", "All those wages, and it's all in scrip."),
      shovel: say("stoker", "That's my notice handed in. From here on I'm only doing it because I like it."),
    })),
  stop("a2-store", 2, 3, "The Company Store",
    say("grocer", "Put it on your tab. Everybody does."),
    shown("The imp turns the sign round in the window. It says Open on both sides."),
    { meets: meet(["grocer", "grocer"]), ...answers({
      tab: say("grocer", "There's no hurry. We'll send somebody."),
      rob: say("grocer", "I'll have to write that down."),
    }) }),
  stop("a2-grill", 2, 4, "The Steakhouse",
    say("ox", "Don't look at the menu."),
    shown("The lights of the Steakhouse go by, and nobody on the train says a word."),
    answers({ burn: say("stoker", "That's the first thing in there that was ever well done.") })),
  stop("a2-bar", 2, 3, "The Milk Bar",
    say("pourer", "You don't pay till you stop."),
    shown("The barman wipes down a counter as long as the train."),
    { meets: meet(["pourer", "pourer"], ["elder", "elder"]), ...answers({
      short: say("player", "Just the one. I'm driving."),
      bottle: say("stoker", "Don't look at me. I only shovel."),
      // Where the Old Milkers were left by the line in Act 1.
      treat: say("elder", "Put that away, dear. You can have it on the house."),
    }) }),
  stop("a2-union", 2, 4, "The Union Meeting",
    say("organiser", "We'd down tools tonight, if anybody fed us."),
    shown("The gang goes back to work, slowly."),
    { meets: meet(["organiser", "organiser"]), ...answers({
      feed: say("organiser", "All in favour? That's the first thing we've ever agreed on."),
      borrow: say("organiser", "Take it. It'll slow us all down, and we're paid by the hour."),
    }) }),
  // The Devil with an offer again. What he offers, two of five, is `offer/` in the strings.
  stop("a2-deal", 2, 3, "The Offer",
    say("villain", "Here's a brand-new deal, ma'am."),
    say("villain", "I'll see you up the line, ma'am.")),
];

// ---- 7.3 Act 3, Over the Moon ---------------------------------------------------------------------------------------

const act3: Scene[] = [
  // 8.3: the opening, and the turn. The last offer, the third "No", and then no joke, no offer and no "ma'am" until
  // the cattle guard. From here he is drawn as tall as the engine.
  {
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "The Last Offer", fight: false,
    states: ["villain.bought", "turn.mask"],
    lines: [
      say("villain", "It was never personal, ma'am. You came up for sale, and I bought you."),
      say("villain", "Now give me back what's mine."),
      // LN276 (T2 referee finding 5): Clinker no longer says the turn here; the picture shows it, and he says it once,
      // in the call that follows.
      say("player", "No."),
      // The carriages with his bills on them let go by themselves and roll away down the line.
      say("stoker", "He wasn't asking.", { only: "billed" }),
    ],
    drawn: [
      { what: "He stops smiling, settles his hat and rides on beside the train without a word.", hint: { cover: null } },
      { what: "He and his horse are as tall as the engine.", hint: { cover: null } },
    ],
  },
  // When he stops, the train starts: from here the jokes are the crew's.
  {
    key: "a3-call", act: 3, day: 0.5, slot: "call", title: "Somebody Has To", fight: false,
    lines: [
      say("stoker", "It's too quiet. He's always had a joke for everything."),
      say("yokemate", "Then somebody else had better make them. Buck, you're the funny one."),
      say("ox", "I'm an ox."),
    ],
  },
  { key: "a3-first-riders", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Outriders", fight: true,
    opening: say("stoker", "Those are his outriders. Keep them off the carriages."),
    close: say("yokemate", "They ride well. He rides better.") },
  { key: "a3-first-ties", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Burning Ties", fight: true,
    opening: say("stoker", "The ties are on fire ahead of us. If we go fast enough, we'll be over them before they go."),
    close: shown("The line burns behind the back carriage.") },
  // The guard, shown before it is used, from the junction: the rim is the end of the line. Nobody says what it does to
  // a horse. LN276 (T2 referee finding 5): it was titled "At the Rim", six rows short of it.
  {
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "The Rim in Sight", fight: false,
    states: ["world.rim"],
    opening: say("player", "They're just standing there."),
    close: say("ox", "Every one of them walked all the way up there, and not one will step on it."),
  },
  // Clinker's want, paid on the spine.
  {
    key: "a3-late", act: 3, day: 10, slot: "late", title: "The Burning Trestle", fight: false,
    opening: say("stoker", "He's set the trestle alight. We'll have to go across flat out."),
    lines: [say("player", "Then open her up.")],
    close: say("stoker", "I've waited my whole life to hear that."),
    drawn: [{ what: "He sits his horse at the canyon's edge with the fire behind him, as tall as the trestle's towers, and says nothing.", hint: { cover: null } }],
  },
  // He has said nothing since the last offer. He says one thing as he comes alongside, and the train runs only once he
  // has (client/said.ts), and one as he falls: her name, for the first time, and what he has wanted all along. LN220's
  // number is in talk. (A player's look, 2026-12-21: "He said nothing that I saw... no defeat, no last word.")
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "The Devil Himself", fight: true,
    states: ["villain.herd"],
    opening: say("villain", "End of the line, nine hundred and four.", { when: "as he comes alongside, his hand out for the cab" }),
    lines: [
      say("stoker", "Sixty miles an hour, and that horse isn't even breathing hard."),
      say("ox", "He bought every one of us. Don't let him have us back."),
      say("villain", "Daisy. Stop the train.", { when: "as he goes off the front of the train, thrown from the carriage he stood on" }),
    ],
    close: say("stoker", "There's the rim!"),
  },
  // 8.4: five pictures, no fight. The owner's line is paid back clause by clause, and his own phrase is the Devil's
  // last word.
  {
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "You Can Stop Now", fight: false,
    states: ["end.guard"],
    lines: [
      say("stoker", "Slow her down. Don't stop.", { when: "the rim: the cows at the guard climb aboard at a walk" }),
      say("retired", "That's a pasture.", { when: "the line ends in a field", only: "ezra" }),
      say("stoker", "You can stop now.", { when: "the third picture: the line ends in a field" }),
      say("ox", "Well, the cows came home.", { when: "the fourth picture: the herd steps down, and the brands fade in the sun" }),
      say("stoker", "The fire's going out. I've never once let it go out."),
      say("player", "Let it."),
      say("villain", "Ma'am, that is adding insult to injury.", { when: "the last picture: across the guard, on foot, looking at his coat on its last post" }),
    ],
  },

  // ---- the pool (13) ----
  fight("a3-pack", 3, 2, "Coyotes",
    say("yokemate", "There are coyotes on the roof of the back carriage, and they're the size of ponies."),
    say("player", "I didn't know coyotes could ride a train.")),
  fight("a3-hounds", 3, 3, "The Hounds",
    say("stoker", "Those are his own hounds. They're faster than his horse."),
    shown("The hounds go back to him with their tails down, and he does not look at them.")),
  fight("a3-herd", 3, 4, "The Night Herd",
    say("yokemate", "He's driving his own herd across the line to block us."),
    say("yokemate", "That's the first herd I ever saw round up the riders."),
    { optional: aboard("Slow down for the ones who'll jump", "card") }),
  fight("a3-birds", 3, 3, "Vultures",
    say("yokemate", "There are vultures over the back carriage, and they've brought napkins."),
    say("player", "Tell them the kitchen's closed.")),
  fight("a3-post", 3, 5, "The Night Mail",
    say("stoker", "That's the Night Mail. Nobody's ever sent it back."),
    say("player", "Return to sender.")),
  // The riders of the first picture (LN221's enormous silhouettes).
  hard("a3-smoke", 3, 7, "The Drovers",
    say("player", "I know them. They drove us down the road the night I came."),
    shown("The great riders sink back into the smoke under the trestle."),
    { lines: [say("ox", "They drove every one of us down here.")] }),
  stop("a3-rock", 3, 2, "The Lookout",
    say("watcher", "I can see the rim from up here. Can you get me to it?"),
    shown("She stands on the roof of the first carriage, looking up the line."),
    { meets: meet(["watcher", "watcher"]), ...again(say("watcher", "I could see where you were going, so I got here first.")) }),
  hard("a3-saws", 3, 5, "The Trestle Gang",
    say("ox", "They're cutting the trestle out from under us."),
    shown("The gang's saws go down into the canyon, and the trestle holds."),
    { follows: "a3-rock" }),
  hard("a3-veil", 3, 6, "The Hangman's Widow",
    say("yokemate", "That's the Hangman's widow. We put her husband in a ditch."),
    say("ox", "She's in the ditch next to his.")),
  stop("a3-lamp", 3, 2, "The Lamplighter",
    say("holder", "I've held this lamp up for every train that's gone by, and not one of them stopped."),
    shown("She rides on the front with her lamp held up, and the rails show ahead."),
    { meets: meet(["holder", "holder"]), lines: [say("player", "We won't either. Jump on.")], ...again(say("holder", "You're the first train that ever came by twice.")) }),
  // The one price the story does not refund.
  stop("a3-pen", 3, 4, "The Top Pen",
    say("stoker", "That's the top pen, and it's full."),
    say("player", "We can't take them all."),
    again(say("stoker", "They've broken their fence down, and they're running alongside."))),
  // The Unknown stops of the act (content/events/act3.ts).
  // The slaughterhouse, touched once and lightly: four words.
  stop("a3-wait", 3, 3, "Hello Again",
    say("reaper", "Hello again."),
    shown("He lifts his hat and waits at the crossing for the train to go by."),
    { meets: meet(["reaper", "reaper"]), lines: [say("player", "We've met.")], ...answers({
      favour: say("reaper", "I'll look the other way. Once."),
      shake: say("reaper", "I'll go on ahead and have a word."),
    }) }),
  stop("a3-moon", 3, 3, "The Big Moon",
    say("yokemate", "A cow jumped over that once."),
    say("ox", "Somebody tells that one in every herd."),
    answers({ jump: say("ox", "Don't tell the herd. They'll all want a go.") })),
  stop("a3-auction", 3, 3, "The Auction",
    say("trader", "Everything goes, dear. Everything."),
    shown("The hammer comes down behind the train, on nothing."),
    answers({
      sell: say("trader", "Sold, dear. To me."),
      bid: say("trader", "Sold, to the cow with no money left."),
    })),
  stop("a3-tent", 3, 3, "The Revival Tent",
    say("parson", "Repent of that train, sister!"),
    shown("The singing goes on a long way behind the train."),
    { meets: meet(["parson", "parson"]), ...answers({
      repent: say("parson", "Don't you feel lighter, sister?"),
      plate: say("parson", "You're meant to put it in, sister!"),
    }) }),
  stop("a3-wreck", 3, 4, "The Wreck of the 4:15",
    say("stoker", "Somebody tried this before us. He got this far."),
    shown("His train lies in the grass with its lamp still pointing at the rim."),
    answers({
      boiler: say("stoker", "It's still lit."),
      bury: say("yokemate", "He can see the rim from here."),
    })),
  stop("a3-camp", 3, 2, "The Riders' Camp",
    say("yokemate", "The coffee's still hot."),
    shown("The fire burns down with nobody sitting at it."),
    answers({ coffee: say("stoker", "That's terrible. Is there any more?") })),
];

/** The whole story is told aboard the engine, so every scene carries it (default 11: the hook's word names only it). */
const onTheEngine = (s: Scene): Scene => ({ ...s, names: { ...s.names, objects: [...new Set([...(s.names?.objects ?? []), "obj.hook"])] } });

export const story: Bible = {
  game: "last-train",
  spine: {
    villain: "villain",
    bosses: [
      { act: 1, boss: "boss-1", scene: "a1-boss", why: ["boss-1.tie", "boss-1.harm"] },
      { act: 2, boss: "boss-2", scene: "a2-boss", why: ["boss-2.tie", "boss-2.harm", "boss-2.makes"] },
      // The last boss is the villain himself (LN220).
      { act: 3, boss: "villain", scene: "a3-boss", why: ["villain.bought", "villain.herd"] },
    ],
    must: ["hook.died", "hook.stole", "hook.road", "villain.bought", "world.guard", "world.rim", "turn.mask", "end.guard"],
    // 7.4: one turn, of tone. The courteous cattleman of two acts stops joking, and what rides beside her is the
    // Devil himself. It is teased once in Act 1 and twice in Act 2, each time with its plain reading in the scene.
    turn: { fact: "turn.mask", scene: "a3-open" },
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3].map(onTheEngine),
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts, as the shell plays it. The heal's share is A6's; the story asks for full on Regular and
  // near-full on Hard. The safe place is the cab, where the act's call plays before any stop is chosen.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The Steerworks" }, { kind: "opening", scene: "a2-open" }, { kind: "safe", place: "the cab, rolling, with the act's chart pinned up" }, { kind: "case", scene: "a2-first-model" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: Over the Moon" }, { kind: "opening", scene: "a3-open" }, { kind: "safe", place: "the cab, rolling, with the act's chart pinned up" }, { kind: "case", scene: "a3-first-riders" }] },
  ],
  // 1 and 8: the engine carries the hook from the third picture to the last, where it stands cold in a field. The book
  // is where he wrote her number. His coat hangs in the cab from the theft, and ends on the guard's last post.
  objects: [
    { id: "obj.hook", name: "the Devil's engine", hook: ["engine"], held: { "1-2": "Daisy, at the throttle", "2-3": "Daisy, at the throttle", end: "nobody: it stands cold in the field past the cattle guard" } },
    { id: "obj.book", name: "the Devil's tally book", held: { "1-2": "the Devil, in his saddlebag", "2-3": "the Devil, in his saddlebag", end: "the Devil, on his own side of the guard" } },
    { id: "obj.coat", name: "the Devil's black coat", held: { "1-2": "its hook in the cab", "2-3": "its hook in the cab", end: "the last post of the cattle guard, where Daisy hung it" } },
  ],
  // 7.5: no kit. The herd aboard is already what a run picked up, and it stands in the last picture.
  collectible: null,
  // No line gives a year, an age or a span, so the story keeps no chronology.
  chronology: null,
  limits: { cutsceneWords: 50 },
  method: {
    "2": { taken: true },
    "3": { taken: true },
    "4": { taken: true },
    "5": { taken: true },
    "6": { taken: false, because: "the herd a run picked up is already its count of what it found, seen on the train and standing in the ending's field (7.5); a kit beside it would be two counts for one job" },
    "7": { taken: true },
    "8": { taken: true },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: true },
  },
  strings: [
    // The pitch's own line (BRIEF 5.37, 2026-12-13), the owner's words, kept: the title screen's one line.
    { path: "title/line", text: "You stole a locomotive from the Devil. He's noticed.", story: true },
    // 8.5: the loss. One picture: the engine cold in the yards, and Daisy at the front of the line at his desk.
    { path: "loss/line", text: "Back in line, nine hundred and four.", story: true },
    { path: "loss/answer", text: "I'll take it again.", story: true },
    // 6.3: the trader at her stops, one line an act, and the stoker at a water tower.
    { path: "shop/act-1", text: "What'll it be, dear? I take CowTrain money, and I don't ask whose it was.", story: true },
    { path: "shop/act-2", text: "Prices are up in the works, dear. Everything's dearer in a company town.", story: true },
    // LN276 (T2 referee finding 5): said at every Shop stop of Act 3, so it is true at each, not only the last.
    { path: "shop/act-3", text: "Cash only up here, dear. Nobody comes back down to pay.", story: true },
    // Said at a Wreck, by the crew.
    { path: "wreck/act-1", text: "That one took the bend too fast. The good part's underneath.", story: true },
    { path: "wreck/act-2", text: "They never clear a wreck in the works. They lay the new line round it.", story: true },
    { path: "wreck/act-3", text: "Whoever that was, they packed well.", story: true },
    // The Devil's offers, two at a time (content/events/offers.ts), and what he says of his price each time.
    { path: "offer/siding", text: "Leave me one card on that siding, and I'll pay you what it's worth twice over.", story: true },
    { path: "offer/carriages", text: "You're short a carriage or two, ma'am. I've got plenty.", story: true },
    { path: "offer/fire", text: "That fire's too small for that boiler.", story: true },
    { path: "offer/shelf", text: "Something off my own shelf.", story: true },
    { path: "offer/rest", text: "You look worn, ma'am.", story: true },
    { path: "offer/price", text: "No hurry, ma'am. I'll have it back before the rim.", story: true },
    { path: "water/line", text: "Water tower coming up. I'll swing the spout across, and you get a drink.", story: true },
    // A Find: two fittings on a carriage somebody left. One may be taken (content/map.ts).
    { path: "find/title", text: "Left on a siding", story: false },
    { path: "find/line", text: "Nobody's coming back for these. I can bolt one on.", story: true },
    // A fight a run comes to a second time: its opening line is not said twice (client/said.ts). (A player's look,
    // 2026-12-21: "the one personal moment became a repeat.") A third time nobody says anything.
    { path: "again/a1-gate", text: "Another gate, and the same bull leaning on it.", story: true },
    { path: "again/a1-thieves", text: "It's the same rustlers. They've come back for the rest.", story: true },
    { path: "again/a1-mark", text: "This is your second inspection. You failed the first one.", story: true },
    { path: "again/a2-vote", text: "The committee has voted to try that again.", story: true },
    { path: "again/a2-paper", text: "I've come back with a bigger piece of paper.", story: true },
    { path: "again/a3-first-ties", text: "He's lit the ties again. He's burning up his own line to stop us.", story: true },
    { path: "again/a3-pack", text: "The coyotes are back. I think they like it up there.", story: true },
    { path: "again/a3-smoke", text: "Them again. I'm not going back down that road.", story: true },
    // The Slag Run opened by itself (content/starts.ts; client/start.tsx): the page it waits on, what the crew say as fire,
    // cows and the lever's last pull are first there to see, and the page after it.
    { path: "start/slag/who", text: "You're a cow who stole the Devil's train. Every card you lay is a carriage, and activates each turn.", story: true },
    { path: "start/slag/fire", text: "An alight carriage activates twice each turn, then burns up.", story: true },
    { path: "start/slag/cows", text: "Each cow adds 1 to every number on her carriage.", story: true },
    { path: "start/slag/wide", text: "Pull that lever all the way and the whole train burns.", story: true },
    { path: "start/slag/won", text: "That's the slag behind us, and it wasn't even our train.", story: true },
    { path: "start/slag/run", text: "This train was a loan. A run starts with four bare carriages, and you build your own all the way out of Cow Hell.", story: false },
    // 6.1: the chart's key, the game's own plain words for the kinds of stop. T7 sets the final words.
    { path: "chart/key/fight", text: "Fight", story: false },
    { path: "chart/key/hard-fight", text: "Hard fight", story: false },
    { path: "chart/key/pick-up", text: "Pick-up", story: false },
    { path: "chart/key/unknown", text: "Unknown", story: false },
    { path: "chart/key/wreck", text: "Wreck", story: false },
    { path: "chart/key/water", text: "Water", story: false },
    { path: "chart/key/shop", text: "Shop", story: false },
    // LN276 (T2 referee finding 4): his hands call the Devil the Boss, the cattle trade's word for the owner and an old
    // call for a cow, so the chart names its last stop by the line's end, and the boss there by name.
    { path: "chart/key/boss", text: "End of the line", story: false },
    // 6.1: where a fight's trouble comes from (L23, LN219), said whose (T7 r1's cold read: "Alongside" alone did not read).
    { path: "chart/mark/ahead", text: "Foes ahead", story: false },
    { path: "chart/mark/alongside", text: "Foes alongside", story: false },
    { path: "chart/mark/aboard", text: "Foes aboard", story: false },
    { path: "fight/end-turn", text: "End turn", story: false },
  ],
};

/** What a pool scene or a cold open is on the chart (6.1), and for a fight where its trouble comes from. */
export type ChartStop = { readonly stop: "fight" | "hard-fight" | "pick-up" | "unknown"; readonly trouble?: "ahead" | "alongside" | "aboard" };

export const chart: Readonly<Record<string, ChartStop>> = {
  "a1-gate": { stop: "fight", trouble: "ahead" },
  "a1-first-dogs": { stop: "fight", trouble: "alongside" },
  "a1-first-irons": { stop: "fight", trouble: "aboard" },
  "a1-fences": { stop: "fight", trouble: "alongside" },
  "a1-thieves": { stop: "fight", trouble: "aboard" },
  "a1-tipping": { stop: "fight", trouble: "aboard" },
  "a1-notice": { stop: "fight", trouble: "aboard" },
  "a1-gap": { stop: "fight", trouble: "ahead" },
  "a1-paint": { stop: "fight", trouble: "alongside" },
  "a1-mark": { stop: "hard-fight", trouble: "aboard" },
  "a1-drive": { stop: "hard-fight", trouble: "alongside" },
  "a1-crossing": { stop: "hard-fight", trouble: "ahead" },
  "a1-desk": { stop: "unknown" },
  "a1-next": { stop: "pick-up" },
  "a1-pair": { stop: "pick-up" },
  "a1-line": { stop: "pick-up" },
  "a1-form": { stop: "unknown" },
  "a1-points": { stop: "unknown" },
  "a1-sorry": { stop: "unknown" },
  "a1-trough": { stop: "unknown" },
  "a1-yard": { stop: "unknown" },
  "a1-deal": { stop: "unknown" },
  "a2-first-model": { stop: "fight", trouble: "alongside" },
  "a2-first-gang": { stop: "fight", trouble: "ahead" },
  "a2-vote": { stop: "fight", trouble: "alongside" },
  "a2-wire": { stop: "fight", trouble: "ahead" },
  "a2-paper": { stop: "fight", trouble: "aboard" },
  "a2-slag": { stop: "fight", trouble: "ahead" },
  "a2-band": { stop: "fight", trouble: "aboard" },
  "a2-cold": { stop: "fight", trouble: "alongside" },
  "a2-second": { stop: "hard-fight", trouble: "alongside" },
  "a2-sums": { stop: "hard-fight", trouble: "aboard" },
  "a2-table": { stop: "hard-fight", trouble: "ahead" },
  "a2-whistle": { stop: "pick-up" },
  "a2-heap": { stop: "pick-up" },
  "a2-axles": { stop: "pick-up" },
  "a2-wages": { stop: "unknown" },
  "a2-store": { stop: "unknown" },
  "a2-grill": { stop: "unknown" },
  "a2-bar": { stop: "unknown" },
  "a2-union": { stop: "unknown" },
  "a2-deal": { stop: "unknown" },
  "a3-first-riders": { stop: "fight", trouble: "alongside" },
  "a3-first-ties": { stop: "fight", trouble: "ahead" },
  "a3-pack": { stop: "fight", trouble: "aboard" },
  "a3-hounds": { stop: "fight", trouble: "alongside" },
  "a3-herd": { stop: "fight", trouble: "ahead" },
  "a3-birds": { stop: "fight", trouble: "alongside" },
  "a3-post": { stop: "fight", trouble: "alongside" },
  "a3-smoke": { stop: "hard-fight", trouble: "alongside" },
  "a3-saws": { stop: "hard-fight", trouble: "ahead" },
  "a3-veil": { stop: "hard-fight", trouble: "alongside" },
  "a3-rock": { stop: "pick-up" },
  "a3-lamp": { stop: "pick-up" },
  "a3-pen": { stop: "pick-up" },
  "a3-wait": { stop: "unknown" },
  "a3-moon": { stop: "unknown" },
  "a3-auction": { stop: "unknown" },
  "a3-tent": { stop: "unknown" },
  "a3-wreck": { stop: "unknown" },
  "a3-camp": { stop: "unknown" },
};
