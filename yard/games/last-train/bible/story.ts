// The story as data (DESIGN 6.2, 8.1): what stage T2 decided, written from
// `docs/yard/last-train/story/synthesis.md`. The story checks of `packages/lint/src/story` read it. Section numbers are synthesis.md's.
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `villain`, `stoker`, `ox`, `yokemate`, `trader`, `boss-1`), facts are the part they play
// (`hook.stole`, `world.guard`, `turn.mask`), and scenes are act and slot. `test/story.test.ts` reads the title from
// the manifest and fails on any key that carries one of its words or a word of a cast member's name.
//
// 2026-12-23, the owner's: words that mean nothing go, and a story is best invisible, told by what happens. So a line
// stays here only where it tells something true that a player needs and cannot see: who somebody is, what they want, what
// a foe is about to go for, what a stop is; one line where one will do. Silence is the default: a fight, a rider aboard,
// an answer at a stop says nothing. No line is added for its sound. Every line is held to docs/yard/harness/WORDS.md.
//
// A scene's `states` is what its picture or its talk makes plain; section 8 gives the pictures. A line with no words is
// one a picture carries: its `when` says what the picture shows.
//
// A scene's `day` is its row on the chart of the line (6.2): 0 where the act's line comes in, 1 the first switch, 6
// the junction every line crosses, 10 the last junction, 11 the station, 12 the end of the line. A pool scene's
// row is the lowest it can stand on. A run can deal it on any later row before the boss, after that row's scene, so a
// piece says nothing that a later row makes untrue (LN275; `test/story.test.ts`, "the rows a run deals"). Who is away
// for a while, and between which scenes, is the cast's `away`. A piece's kind on the chart, and for a fight the mark
// that says where its trouble comes from, are in `chart` at the foot of this file.
//
// 2026-12-23, the owner's wording: she was eaten "by the worst fucking people in the world", which "caused you to be sent
// to Human Hell", where the Devil asks what he is going to do with her; and it is "more of a throwaway joke than
// something I want to be a major part of the game", the rest of which is "mostly cowboy themed". So the intro and what
// the Devil says himself are all that is left of Hell: everywhere else this is a western, with a cow, a stolen train,
// riders and saloons. It took the place of his sentence of 2026-12-13 (LN210), whose end "And then you stole a train"
// is the last picture's.
//
// 2026-12-13, LN213, the owner's example, loose, built first exactly as given: "Keep the boiler hot, pick up damned
// souls, and don't stop for anything." It is the stoker's advice to a new driver, the first thing said in the cab. The
// ending pays it back: the riders step down, and the train stops.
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
// railway Daisy stole her engine from, and CowTrans the authority over the roads and rails. The people who would
// say so name them where such a body shows itself: its gate crews, rail gangs, notices, signs and inspectors
// (CowTrans), its engines, its scrip and its repossessions (CowTrain). The hands still call the Devil the Boss.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
/** What a picture carries, with no words. */
const shown = (when: string): Line => ({ by: "narrator", text: "", when });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));

/** A pool piece with a fight: nobody opens it and nobody closes it; what comes at the train, and what is left of it, is seen. On the chart it is a Fight. */
const fight = (key: string, act: number, day: number, title: string, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening: shown("the foes, where the chart's mark said they are"), close: shown("the line behind the train, with nobody left on it"), fight: true, ...more,
});
/** On the chart it is a Hard fight. */
const hard = (key: string, act: number, day: number, title: string, more: Partial<Scene> = {}): Scene => ({ ...fight(key, act, day, title, more), slot: "elite" });
/** An act's first fight, of which a run sees one. */
const first = (key: string, act: number, title: string, more: Partial<Scene> = {}): Scene => ({ ...fight(key, act, 1, title, more), slot: "cold-open", group: `a${act}-first` });
/** A pool piece with nobody to fight: its place, its choices and what each costs and gives. One line at most, as the train comes to it, where it says what the place is. On the chart it is a Pick-up or an Unknown (`chart`). */
const stop = (key: string, act: number, day: number, title: string, opening: Line = shown("the place, and who is at it"), more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close: shown("the train rolls on"), fight: false, ...more,
});

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "Daisy", role: "detective", want: "to stand in a field that nobody owns", fear: "a gate shutting behind her", voice: ["I'm not stopping. I'm catching up."] },
  // Away (LN275): the intro leaves him on foot in the yards, and he rides up beside the train at Act 1's midpoint.
  { id: "villain", name: "the Devil", role: "villain", want: "his engine back, and every head on it back in his book", fear: "being shut in on his own side of his own fence", voice: ["It was never personal, ma'am. Heaven was full, and I had a room."], away: [{ from: "a1-intro", back: "a1-mid" }] },
  // 2026-12-27: he was a small black imp who helped her for no reason anybody gave. He is the bull demon of the opening now: he
  // had to bully people in Losertown from nine to nine, six days a week, fell for her at the door, and shovels the coal of the
  // engine they took. What he wants and what she wants is one picture, and it is the last.
  { id: "stoker", name: "Clinker", role: "ally", want: "to eat grass and smoke weed, and never have another shift", fear: "being asked to come in", voice: ["Do you have any idea how hard it is working 996?", "I'm remote now."] },
  // Away (LN275): the hook lifts him off with the back car, and he climbs back over the tender as the boss's fight closes.
  { id: "ox", name: "Buck", role: "recurring", want: "to be yoked beside Bright again", fear: "hoping, since he has watched every runaway hauled back", voice: ["I'm Buck. I laid this track."], away: [{ from: "a1-late", back: "a1-boss" }] },
  // Away: walking a wheel in the Steerworks from before the run, until he is seen in it by the line.
  { id: "yokemate", name: "Bright", role: "recurring", want: "to stop walking and lie down beside Buck", fear: "the wheel", voice: ["You took your time, Buck."], away: [{ back: "a2-late" }] },
  { id: "trader", name: "the Cash Cow", role: "recurring", want: "a good deal, always", fear: "running short of customers", voice: ["The first one's free, dear."] },
  // The Hangman drives the Hangman Express and keeps a ledger of everything he has hooked.
  { id: "boss-1", name: "the Hangman", role: "boss", gone: "a1-close", want: "never once to go back empty", fear: "an empty hook", voice: ["I'll just take the train, one carriage at a time."] },
  // A gambling boat, and the other one who may wait at the end of the first act.
  { id: "boss-1b", name: "the Riverboat Queen", role: "boss", want: "one more hand", fear: "somebody who can count", voice: ["Double or nothing, sugar."] },
  // A quack with a wagon show, and another who may wait there.
  { id: "boss-1c", name: "Doctor Sulfur", role: "boss", want: "a crowd", fear: "his own medicine", voice: ["On the house, folks! What you leave, I drink."] },
  // The Company Town speaks for itself, through loudspeakers on poles all over the works.
  { id: "boss-2", name: "the Company Town", role: "boss", gone: "a2-close", want: "output", fear: "stopping", voice: ["Every model is an improvement on the last."] },
  // A furnace on wheels, and the other one who may wait at the end of the Steerworks.
  { id: "boss-2b", name: "Old Bessemer", role: "boss", want: "more to melt", fear: "going cold", voice: ["Are you going to finish that?"] },
  // A foundry on wheels, and another who may wait there.
  { id: "boss-2c", name: "the Copy Works", role: "boss", want: "one of everything", fear: "an original", voice: ["Lovely train. We'll take one of each."] },
  // Who stands in one scene alone, each met in it: some say what the place is, the rest are seen.
  { id: "checker", name: "the Brand Inspector", role: "minor" },
  { id: "filer", name: "the clerk", role: "minor" },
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
  { id: "grocer", name: "the storekeeper", role: "minor" },
  { id: "pourer", name: "the barman", role: "minor" },
  { id: "organiser", name: "the steward", role: "minor" },
  { id: "oiler", name: "Nell", role: "minor" },
  { id: "parson", name: "the preacher", role: "minor" },
  // One of the men the demon had to bully for liking trains. They are happy there; without them nobody gets the engine out.
  // From the theft on all six ride in her caboose (its picture): they are the souls she picks up who are no cows, and at the end they have the engine.
  { id: "timekeeper", name: "the man with the watch", role: "minor" },
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.died", says: "Daisy is a cow who was eaten at a company barbecue and sent to Human Hell." },
  { id: "villain.bought", says: "Cow Heaven was full, so the Devil took her in, wrote her into his book and took her name: she is number nine hundred and four.", harm: { by: "villain", to: "player" } },
  { id: "hook.stole", says: "She took the Devil's own engine out from under his hand and is driving it out of his country." },
  { id: "hook.road", says: "The stoker's rules of the road: keep the boiler hot, pick up whoever waits by the line, and never stop." },
  { id: "world.guard", says: "The line runs up and out over the Devil's cattle guard." },
  { id: "boss-1.tie", says: "The Hangman Express is the Devil's, and he sends it after her.", tie: { from: "boss-1", to: "villain", how: "serves" } },
  { id: "boss-1b.tie", says: "The Riverboat Queen is the Devil's own gambling boat, and he sends her after the train.", tie: { from: "boss-1b", to: "villain", how: "serves" } },
  { id: "boss-1c.tie", says: "Doctor Sulfur's medicine show is on the Devil's payroll, and he sends it after the train.", tie: { from: "boss-1c", to: "villain", how: "serves" } },
  { id: "boss-1.harm", says: "The Hangman Express took the back carriage with Buck in it.", harm: { by: "boss-1", to: "ox" } },
  { id: "boss-2.tie", says: "The Company Town is the Devil's works, and he sets it on her.", tie: { from: "boss-2", to: "villain", how: "serves" } },
  { id: "boss-2b.tie", says: "Old Bessemer is the Devil's own furnace, and he sets it on her.", tie: { from: "boss-2b", to: "villain", how: "serves" } },
  { id: "boss-2c.tie", says: "The Copy Works is the Devil's own foundry, and he sets it on her.", tie: { from: "boss-2c", to: "villain", how: "serves" } },
  { id: "yokemate.toils", says: "Buck's partner Bright walks a wheel in the Steerworks, and comes aboard as the train goes by." },
  { id: "boss-2.makes", says: "The Company Town builds what is sent after the train, and each model is worse than the last." },
  { id: "turn.mask", says: "In the last act the Devil drops the cattleman: no joke, no offer and no \"ma'am\". He rides beside the train without a word, as tall as the engine, until he comes for the cab." },
  { id: "world.rim", says: "At the rim the cows who walked all the way up stand at the cattle guard, and not one will step on it." },
  { id: "villain.herd", says: "He wants the herd aboard back as well as the engine." },
  { id: "end.guard", says: "The train rolls out over the cattle guard, and the Devil can't cross it, on his horse or on foot." },
];

// ---- 7.1 Act 1, the Low Country -------------------------------------------------------------------------------------

const act1: Scene[] = [
  // 8.1: seven pictures, one after another without a gap: she is eaten, she is told where she is, she meets somebody who hates it
  // there as well, he says why, he throws it all down, they take the engine, its owner comes after it. A line with a `when` opens a picture.
  // 2026-12-27, the owner: she is "a ghost, at best, in the beginning. You're not alive, you're hamburger!"; and "a little bit
  // more color around the whole 'you got sent to human hell and then you stole a train' thing".
  // How they take it is shown: the men of that room know everything about trains, and one of them has the time.
  {
    key: "a1-intro", act: 1, day: 0, slot: "intro", title: "Human Hell", fight: false,
    meets: meet(["player", "narrator"], ["villain", "villain"], ["stoker", "player"], ["timekeeper", "timekeeper"]),
    objects: ["obj.hook", "obj.book", "obj.coat"], states: ["hook.died", "hook.stole"],
    lines: [
      // 2026-12-23, the owner's wording: keep it.
      say("narrator", "You are a cow and you were eaten by the worst fucking people in the world.", { when: "the first picture: a company's barbecue, and her ghost coming out of the hamburger" }),
      // 2026-12-27, the owner's wording, both lines: keep them.
      say("villain", "You're in hell. Human Hell, to be precise. Cow Heaven was too crowded and, well, you are what you eat.", { when: "the second picture: the Devil's desk before his motel" }),
      say("villain", "Though in your case it's kinda the other way round."),
      // 2026-12-23, the owner: "a shot of the Devil asking what he's going to do with you". The next picture is his answer.
      say("villain", "Now, what am I going to do with you?"),
      // 2026-12-27, the owner's wording, hers and his three: keep them.
      say("player", "Hey big guy. Wanna blow this popsicle stand?", { when: "the third picture: the room for whoever was bullied for enjoying trains, and the demon who has to do it, hearts for eyes" }),
      say("stoker", "Do you have any idea how hard it is working 996?", { when: "the fourth picture: he pours his heart out, and behind him the men go on telling him things" }),
      say("stoker", "As a dom?"),
      say("stoker", "I wanna eat grass and smoke weed, not be forced to learn about the politics of Napoleonic-era Sweden and what a Touhou is!"),
      shown("the fifth picture: he has thrown his harness off, and all six men put up a hand with something in it that one needs for a train"),
      // 2026-12-13, the owner's wording: keep it.
      say("narrator", "And then you stole a train.", { when: "the sixth picture: the engine rolls out of the Devil's shed, and everybody from that room has a hand in it" }),
      say("timekeeper", "Nobody's in the shed from 2:14 to 2:16. We've timed it."),
      say("villain", "That's my engine, ma'am. Step down, and we'll say no more about it.", { when: "the seventh picture: he rides up beside it" }),
    ],
  },
  // 7.1: the first rider, picked up at the first switch out of the yards on every run, at a walk. It plays before the
  // first fight, so the card he brings is on the train in it. The first thing said in the cab is the stoker's, to a new driver.
  {
    key: "a1-switch", act: 1, day: 1, slot: "office", title: "The First Switch", fight: false,
    meets: meet(["ox", "ox"]), states: ["hook.road", "world.guard"],
    lines: [
      // Where the Devil of the picture before has gone, and what she is called (a stranger's look, 2026-12-27: her name came for
      // the first time in the last fight, and was taken for the horse's).
      say("stoker", "He'll be back, Daisy."),
      // LN213 (2026-12-13): the owner's line, exactly as given: keep it.
      say("stoker", "Keep the boiler hot, pick up damned souls, and don't stop for anything."),
      // He asks for a lift: nobody had seen him before.
      // The rim is named here, for the Lookout sees it in Act 3.
      say("ox", "Room for one more? I'm Buck. I laid this track. It goes up to the rim, and out over the Devil's cattle guard."),
      // Over the three cards he holds out, of which she takes one (mechanics/train/runstate.ts `BUCKS_CARDS`).
      say("ox", "These were lying by the switch. Take one, couple it on and see what it does."),
    ],
  },
  // The cold opens: a run sees one. The dogs are the first fight every run meets (content/fights.ts), and the one fight
  // beside the bosses' that is opened with a word: what the two of them do on turn 1 and by turns after it is what a
  // carriage at the back is for (a player's run, 2026-12-22: "They always go for the back carriage." was said as both of
  // them bit Daisy). Short enough for the smallest phone.
  first("a1-first-dogs", 1, "Heelers", { opening: say("stoker", "CowTrans heelers! One for you, one for the back carriage.") }),
  first("a1-first-irons", 1, "The Brand Crew"),
  // 6.3: the trader. No page of the game plays this scene since Buck's cards took its place before the first fight.
  {
    key: "a1-free", act: 1, day: 1.5, slot: "office", title: "First One's Free", fight: false,
    meets: meet(["trader", "trader"]),
    lines: [say("trader", "The first one's free, dear.")],
  },
  // The first offer. It plays as the train reaches the junction, whichever stop it takes there.
  {
    key: "a1-mid", act: 1, day: 6, slot: "midpoint", title: "The Devil Rides Up", fight: false,
    meets: meet(["boss-1", "villain"], ["boss-1b", "villain"], ["boss-1c", "villain"]), states: ["boss-1.tie", "boss-1b.tie", "boss-1c.tie"],
    opening: shown("he rides up beside the engine on the black horse, in no hurry"),
    lines: [
      say("villain", "Pull in at the next pen, ma'am, and I'll give you the best one I've got."),
      say("player", "No."),
      say("villain", "Then I'll send my Hangman Express.", { boss: "a1-boss" }),
      say("villain", "Then I'll send the Riverboat Queen.", { boss: "a1-boat" }),
      say("villain", "Then I'll send Doctor Sulfur.", { boss: "a1-show" }),
    ],
    close: shown("he touches his hat and drops back"),
  },
  // The harm, before the fight: the hook lifts the back car off the rails with Buck in it, and the black train runs
  // on ahead up the next track.
  {
    key: "a1-late", act: 1, day: 10, slot: "late", title: "The Back Carriage", fight: false,
    names: { people: ["boss-1"] }, states: ["boss-1.harm"],
    // His alone: that is what a hook does (the owner, 2026-12-24).
    boss: "a1-boss",
    opening: say("stoker", "That's the Hangman Express. It always takes the back carriage first."),
    lines: [say("ox", "I'm in the back carriage.")],
    close: say("player", "I'm not stopping. I'm catching up."),
  },
  {
    key: "a1-boss", act: 1, day: 12, slot: "boss", group: "boss-1", title: "The Hangman Express", fight: true,
    names: { people: ["boss-1"] },
    opening: say("boss-1", "I'll just take the train, one carriage at a time."),
    close: shown("the black train in the ditch"),
  },
  // She bets on what the train can do, and says her last word as she falls. Her two lines, and the Devil's for her at the
  // midpoint, are given word for word (2026-12-24).
  {
    key: "a1-boat", act: 1, day: 12, slot: "boss", group: "boss-1", title: "The Riverboat Queen", fight: true,
    names: { people: ["boss-1b"] },
    opening: say("boss-1b", "Double or nothing, sugar."),
    lines: [say("boss-1b", "I'm broke.")],
    close: shown("the paddle boat aground on the bank, her lamps going out"),
  },
  // He hands out free bottles, and his first line says what becomes of one that is left.
  {
    key: "a1-show", act: 1, day: 12, slot: "boss", group: "boss-1", title: "Doctor Sulfur's Medicine Show", fight: true,
    names: { people: ["boss-1c"] },
    opening: say("boss-1c", "On the house, folks! What you leave, I drink."),
    close: say("stoker", "He fell off the wagon."),
  },
  // 8.2: the closing.
  {
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Till the Cows Come Home", fight: false,
    // The one short scene of the act for the two in the cab: his old boss has found him.
    lines: [say("villain", "I can ride beside you till the cows come home, ma'am."), say("villain", "Clinker, your shift started at nine."), say("stoker", "I'm remote now.")],
  },

  // ---- the pool (16) ----
  // The gate comes once there is a train to lose: its keeper puts the brake on every carriage at the back.
  fight("a1-gate", 1, 4, "The Yard Gate"),
  // LN275: any piece here can be dealt on rows 10 and 11, after the hook has lifted Buck and the back car away, so none
  // has him speak or names the back car (T2 referee finding 1, its second way).
  fight("a1-fences", 1, 2, "Fence Riders"),
  fight("a1-thieves", 1, 2, "Rustlers"),
  fight("a1-tipping", 1, 7, "Cow Tippers"),
  fight("a1-notice", 1, 3, "Pasture Due"),
  fight("a1-gap", 1, 3, "Steer Clear"),
  fight("a1-paint", 1, 7, "Rodeo Clowns"),
  hard("a1-mark", 1, 5, "The Brand Inspector", { meets: meet(["checker", "narrator"]) }),
  hard("a1-drive", 1, 7, "The Ramrod"),
  // The owner's tip (B5.14-optional-list): it names a harder fight ahead, which pays more. That is all it says, and only to one who asked.
  stop("a1-desk", 1, 3, "Lost and Herd", undefined, {
    meets: meet(["filer", "filer"]),
    answers: { ask: [say("filer", "You want Right of Whey, up the line. The milk train's due through, and it's carrying its takings.")] },
  }),
  hard("a1-crossing", 1, 4, "Right of Whey", { follows: "a1-desk" }),
  // The riders: each stands by the line at a Pick-up, beside another, and the train slows for one of the two. The one it
  // passed has caught it up by the act's second. A rider calls out once, as the train slows, where who she is can't be seen.
  stop("a1-next", 1, 2, "Lot Nine Hundred and Five", say("runner", "Wait for me!"), { meets: meet(["runner", "runner"]) }),
  stop("a1-pair", 1, 3, "Two Old Milkers", say("elder", "Is this the train out, dear?"), { meets: meet(["elder", "elder"]) }),
  stop("a1-line", 1, 2, "A Cow on the Line", say("stoker", "There's a cow on the line.")),
  // The Unknown stops of the act, each with two ways to answer it (content/events/act1.ts).
  stop("a1-form", 1, 2, "The Tally Office", say("penman", "Sign here, please, for one CowTrain engine, stolen."), { meets: meet(["penman", "penman"]) }),
  stop("a1-points", 1, 2, "The Bum Steer", say("liar", "Left track's clear all the way. You can trust a steer."), { meets: meet(["liar", "liar"]) }),
  { ...stop("a1-sorry", 1, 7, "A Sorry Steer", say("liar", "The Boss paid me to send you the wrong way. Let me tell you the right one."), { meets: meet(["liar", "liar"]), follows: "a1-points" }), slot: "follow-up" },
  stop("a1-trough", 1, 3, "The Feed Trough"),
  stop("a1-yard", 1, 4, "The Dead Yard", say("stoker", "Every engine the Devil ever wore out is in here.")),
  // The Devil with an offer, from the row after he first rides up. What he wants for it is `offer/price` in the strings.
  stop("a1-deal", 1, 7, "The Offer"),
];

// ---- 7.2 Act 2, the Steerworks --------------------------------------------------------------------------------------

const act2: Scene[] = [
  // 8.2: the opening. Buck says where they are, and who of his is there. Whichever boss waits at the act's end, nobody
  // speaks of it here, and Bright is no prisoner of its (the owner, 2026-12-24).
  {
    key: "a2-open", act: 2, day: 0, slot: "cutscene", title: "Slag Flats", fight: false,
    meets: meet(["yokemate", "ox"]), states: ["yokemate.toils"],
    showsBoss: true,
    lines: [say("ox", "This is the Steerworks. My partner Bright's here somewhere, walking a wheel."), say("stoker", "They sent us here for team building.")],
  },
  first("a2-first-model", 2, "Model One"),
  first("a2-first-gang", 2, "The Rail Gang"),
  // The second offer. What he wants is the herd.
  {
    key: "a2-mid", act: 2, day: 6, slot: "midpoint", title: "The Second Offer", fight: false,
    meets: meet(["boss-2", "villain"], ["boss-2b", "villain"], ["boss-2c", "villain"]), states: ["boss-2.tie", "boss-2b.tie", "boss-2c.tie", "villain.herd"],
    opening: shown("he comes up beside the train again"),
    lines: [
      say("villain", "Set the herd down at the next siding, ma'am, and I'll take you out myself.", { only: "!billed" }),
      say("player", "No.", { only: "!billed" }),
      // To one who has taken an offer of his, whose card has his bill of sale on it.
      say("villain", "Set the herd down at the next siding, ma'am, and I'll tear your bill up.", { only: "billed" }),
      say("player", "Not them.", { only: "billed" }),
      say("villain", "My Company Town will see to you.", { boss: "a2-boss" }),
      say("villain", "Old Bessemer will see to you.", { boss: "a2-furnace" }),
      say("villain", "My Copy Works will see to you.", { boss: "a2-copies" }),
    ],
    drawn: [{ what: "Seen from straight above, he rides level with the carriages the herd stands on, and nothing of his face shows under his hat.", hint: { cover: "a cattleman counts his herd" } }],
    close: shown("he spurs ahead toward the smoke"),
  },
  // Bright in the wheel by the line, with the other half of Buck's yoke on. He gets out of it and climbs aboard.
  {
    key: "a2-late", act: 2, day: 10, slot: "late", title: "Company Property", fight: false,
    meets: meet(["yokemate", "ox"]), states: ["yokemate.toils"],
    showsBoss: true,
    lines: [
      say("ox", "Bright. I had to wait for a train. Come and sit at the back with me."),
      say("yokemate", "You took your time, Buck."),
      // The act's short scene for the two in the cab, who look on.
      say("stoker", "You wanna sit at the back sometime, Daisy?"),
      say("player", "Who'd shovel?"),
    ],
    close: shown("the two oxen side by side on the last carriage"),
  },
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", group: "boss-2", title: "The Company Town", fight: true,
    names: { people: ["boss-2"] }, states: ["boss-2.makes"],
    opening: say("boss-2", "Every model is an improvement on the last."),
    close: shown("the wheels stopped, and its windows dark"),
  },
  // It eats what her fire leaves, and says its last word as it falls. Its two lines, and the Devil's for it at the midpoint,
  // are given word for word (2026-12-24).
  {
    key: "a2-furnace", act: 2, day: 12, slot: "boss", group: "boss-2", title: "Old Bessemer", fight: true,
    names: { people: ["boss-2b"] },
    opening: say("boss-2b", "Are you going to finish that?"),
    lines: [say("boss-2b", "Well done.")],
    close: shown("the pot tipped over beside the line, going cold"),
  },
  // It casts one of all she has, and at the last one of itself. Its first line and the Devil's for it are given word for word (2026-12-24).
  {
    key: "a2-copies", act: 2, day: 12, slot: "boss", group: "boss-2", title: "The Copy Works", fight: true,
    names: { people: ["boss-2c"] },
    opening: say("boss-2c", "Lovely train. We'll take one of each."),
    lines: [say("boss-2c", "Out of order.")],
    close: shown("the works sunk to its eaves beside the line, and its great wheel rolling on ahead"),
  },
  // 8.3: the closing: he watches his town go dark and says nothing.
  {
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "Shift's Over", fight: false,
    names: { people: ["boss-2"] },
    boss: "a2-boss",
    lines: [say("boss-2", "The Company Town is closed until further notice.")],
    drawn: [{ what: "He sits his horse on the ridge and watches the Town go dark without a word, and his shadow reaches all the way down the slag to the line.", hint: { cover: "it was his town" } }],
  },

  // ---- the pool (12) ----
  fight("a2-vote", 2, 2, "The Steering Committee", { meets: meet(["chair", "narrator"]) }),
  // LN276 (T2 referee finding 7): was "Bob Wire", a working country musician's stage name. Haywire is baling wire and
  // a wire-stringer gone wrong, a word of the trade and the hayfield; the key stays a2-wire.
  fight("a2-wire", 2, 2, "Haywire"),
  fight("a2-paper", 2, 3, "Repossession", { meets: meet(["bailiff", "narrator"]) }),
  fight("a2-slag", 2, 2, "The Slag Run"),
  fight("a2-band", 2, 7, "The Company Band"),
  // The one cold day.
  fight("a2-cold", 2, 3, "The Ice Car"),
  // The Town makes worse as she gets closer (LN220): a run that met Model One can meet Model Two.
  hard("a2-second", 2, 7, "Model Two", { follows: "a2-first-model", names: { people: ["boss-2"] } }),
  // A price on the long train: he charges for every car.
  hard("a2-sums", 2, 5, "The Auditor", { meets: meet(["assessor", "narrator"]) }),
  // It turns the train and the cars come off in another order; what that does in the fight is T3's.
  hard("a2-table", 2, 7, "The Turntable"),
  stop("a2-whistle", 2, 3, "Shift Change", say("hand", "Is there really a way out?"), { meets: meet(["hand", "hand"]) }),
  stop("a2-heap", 2, 4, "Out to Pasture", say("retired", "Out to pasture, they said. There isn't any pasture."), { meets: meet(["retired", "retired"]) }),
  stop("a2-axles", 2, 3, "The Axle Pit", undefined, { meets: meet(["oiler", "narrator"]) }),
  // The Unknown stops of the act (content/events/act2.ts).
  stop("a2-wages", 2, 2, "The Pay Window"),
  stop("a2-store", 2, 3, "The Company Store", say("grocer", "Put it on your tab. Everybody does."), { meets: meet(["grocer", "grocer"]) }),
  stop("a2-grill", 2, 4, "The Steakhouse"),
  stop("a2-bar", 2, 3, "The Milk Bar", say("pourer", "You don't pay till you stop."), { meets: meet(["pourer", "pourer"]) }),
  stop("a2-union", 2, 4, "The Union Meeting", say("organiser", "We'd down tools tonight, if anybody fed us."), { meets: meet(["organiser", "organiser"]) }),
  // The Devil with an offer again.
  stop("a2-deal", 2, 3, "The Offer"),
];

// ---- 7.3 Act 3, Over the Moon ---------------------------------------------------------------------------------------

const act3: Scene[] = [
  // 8.3: the opening, and the turn. The last offer, the third "No", and then no joke, no offer and no "ma'am" until
  // the cattle guard. From here he is drawn as tall as the engine.
  {
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "The Last Offer", fight: false,
    states: ["villain.bought", "turn.mask"],
    lines: [
      // As he said it at his desk: Cow Heaven was too crowded (a stranger's look, 2026-12-27: until then it was "You came up for sale, and I bought you.").
      say("villain", "It was never personal, ma'am. Heaven was full, and I had a room."),
      say("villain", "Now give me back what's mine."),
      say("player", "No."),
      // The carriages with his bills on them let go by themselves and roll away down the line.
      say("stoker", "Those had his bill of sale on them.", { only: "billed" }),
    ],
    drawn: [
      { what: "He stops smiling, settles his hat and rides on beside the train without a word.", hint: { cover: null } },
      { what: "He and his horse are as tall as the engine.", hint: { cover: null } },
    ],
  },
  first("a3-first-riders", 3, "Outriders"),
  first("a3-first-ties", 3, "Burning Ties"),
  // The guard, shown before it is used, from the junction: the rim is the end of the line, far off and high up. LN276 (T2 referee finding 5): it was titled "At the Rim", six rows short of it.
  {
    key: "a3-mid", act: 3, day: 6, slot: "midpoint", title: "The Rim in Sight", fight: false,
    states: ["world.rim"],
    opening: say("ox", "That's the cattle guard. A cow won't step on one."),
    // So that the end is understood: the Devil stands behind it, and can't follow.
    lines: [say("stoker", "How about a horse?"), say("ox", "Nor a horse.")],
    close: shown("the cows who walked all the way up, standing at it"),
  },
  // The act's short scene for the two in the cab: he has never enjoyed a job before.
  {
    key: "a3-late", act: 3, day: 10, slot: "late", title: "The Burning Trestle", fight: false,
    // It has burnt since the act's first picture, and behind its fights (a reader of a whole run, 2026-12-28: "He's set the trestle alight" came ten stops late).
    opening: say("stoker", "The trestle's still burning. We'll have to go across flat out."),
    lines: [say("player", "Then shovel.")],
    close: shown("the train going out onto the burning trestle"),
    drawn: [{ what: "He sits his horse at the canyon's edge with the fire behind him, as tall as the trestle's towers, and says nothing.", hint: { cover: null } }],
  },
  // He has said nothing since the last offer. He says one thing as he comes alongside, and the train runs only once he
  // has (client/said.ts), and one as he falls: her name, for the first time, and what he has wanted all along. (A
  // player's look, 2026-12-21: "He said nothing that I saw... no defeat, no last word.")
  {
    key: "a3-boss", act: 3, day: 12, slot: "boss", group: "boss-3", title: "The Devil Himself", fight: true,
    opening: say("villain", "End of the line, nine hundred and four.", { when: "as he comes alongside, his hand out for the cab" }),
    lines: [say("villain", "Daisy. Stop the train.", { when: "as he goes off the front of the train, thrown from the carriage he stood on" })],
    close: shown("the rim ahead"),
  },
  // The same man at his dinner, on the track beside hers. He says the same two things.
  {
    key: "a3-table", act: 3, day: 12, slot: "boss", group: "boss-3", title: "The Devil on the Midnight Special", fight: true,
    opening: say("villain", "End of the line, nine hundred and four.", { when: "as his table stops beside her, over an empty plate" }),
    lines: [say("villain", "Daisy. Stop the train.", { when: "as his own train leaves without him and he falls back past the caboose" })],
    close: shown("the rim ahead"),
  },
  // The same man in the moon over her train, putting it out and lighting it by its cord. He says the same two things.
  {
    key: "a3-night", act: 3, day: 12, slot: "boss", group: "boss-3", title: "The Devil in the Moon", fight: true,
    opening: say("villain", "End of the line, nine hundred and four.", { when: "as he stands in the full moon, before he puts it out" }),
    lines: [say("villain", "Daisy. Stop the train.", { when: "as he hangs from its cord before her engine, one hand held out flat" })],
    close: shown("the rim ahead"),
  },
  // 8.4: five pictures, no fight. The guard is carried over, the owner's line for a new driver is paid back ("don't stop for
  // anything"), the Devil's cows have come home, a phrase of the owner's first message is the Devil's last word, and the last
  // picture is what two of them wanted: a field that nobody owns, grass to eat and something to smoke. The men have the engine.
  {
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "You Can Stop Now", fight: false,
    states: ["end.guard"],
    lines: [
      shown("the first picture: the train rolls out over the guard, with the cows aboard who would not step on it, the six men wave, and the Devil runs after it on his hooves, out of his boots, for his coat hangs on the caboose's lamp"),
      say("retired", "That's a pasture.", { when: "the line ends in a field", only: "ezra" }),
      say("stoker", "You can stop now.", { when: "the second picture: the line ends in a field, and she has a hoof in the grass" }),
      say("ox", "Well, the cows came home.", { when: "the third picture: the herd steps down, and the brands fade in the sun" }),
      say("villain", "Ma'am, that is adding insult to injury.", { when: "the fourth picture: before the bars, which no hoof can cross; on the far post hang the rags of his coat, and she chews on a sleeve of it and looks at him" }),
      // He was forced to learn it, and now that nobody makes him he can't stop. (Bernadotte, a marshal of Napoleon's, was chosen in 1810.)
      say("stoker", "And then Sweden picks one of Napoleon's guys to be king. And he's good at it!", { when: "the last picture: the two of them in the grass, he on his back with a smoke, the men all over the cold engine behind them, and up the hill the shut gate of Cow Heaven with a long line before it" }),
    ],
  },

  // ---- the pool (13) ----
  fight("a3-pack", 3, 2, "Coyotes"),
  fight("a3-hounds", 3, 3, "The Hounds"),
  fight("a3-herd", 3, 4, "The Night Herd"),
  fight("a3-birds", 3, 3, "Vultures"),
  fight("a3-post", 3, 5, "The Night Mail"),
  // The riders of the first picture (LN221's enormous silhouettes).
  hard("a3-smoke", 3, 7, "The Drovers"),
  stop("a3-rock", 3, 2, "The Lookout", say("watcher", "I can see the rim from up here. Can you get me to it?"), { meets: meet(["watcher", "watcher"]) }),
  hard("a3-saws", 3, 5, "The Trestle Gang", { follows: "a3-rock" }),
  hard("a3-veil", 3, 6, "The Widow"),
  stop("a3-lamp", 3, 2, "The Lamplighter", undefined, { meets: meet(["holder", "narrator"]) }),
  // The one price the story does not refund.
  stop("a3-pen", 3, 4, "The Top Pen"),
  // The Unknown stops of the act (content/events/act3.ts).
  // That she was eaten, touched once and lightly.
  stop("a3-wait", 3, 3, "Hello Again", say("reaper", "Hello again."), { meets: meet(["reaper", "reaper"]) }),
  stop("a3-moon", 3, 3, "The Big Moon", say("yokemate", "A cow jumped over that once.")),
  stop("a3-auction", 3, 3, "The Auction"),
  stop("a3-tent", 3, 3, "The Revival Tent", say("parson", "Repent of that train, sister!"), { meets: meet(["parson", "parson"]) }),
  stop("a3-wreck", 3, 4, "The Wreck of the 4:15", say("stoker", "Somebody tried this before us. He got this far.")),
  stop("a3-camp", 3, 2, "The Riders' Camp"),
];

/** The whole story is told aboard the engine, so every scene carries it (default 11: the hook's word names only it). */
const onTheEngine = (s: Scene): Scene => ({ ...s, names: { ...s.names, objects: [...new Set([...(s.names?.objects ?? []), "obj.hook"])] } });

export const story: Bible = {
  game: "last-train",
  spine: {
    villain: "villain",
    bosses: [
      { act: 1, boss: "boss-1", scene: "a1-boss", why: ["boss-1.tie", "boss-1.harm"] },
      { act: 1, boss: "boss-1b", scene: "a1-boat", why: ["boss-1b.tie"] },
      { act: 1, boss: "boss-1c", scene: "a1-show", why: ["boss-1c.tie"] },
      { act: 2, boss: "boss-2", scene: "a2-boss", why: ["boss-2.tie"] },
      { act: 2, boss: "boss-2b", scene: "a2-furnace", why: ["boss-2b.tie"] },
      { act: 2, boss: "boss-2c", scene: "a2-copies", why: ["boss-2c.tie"] },
      // The last boss is the villain himself (LN220).
      { act: 3, boss: "villain", scene: "a3-boss", why: ["villain.bought", "villain.herd"] },
      { act: 3, boss: "villain", scene: "a3-table", why: [] },
      { act: 3, boss: "villain", scene: "a3-night", why: [] },
    ],
    must: ["hook.died", "hook.stole", "hook.road", "villain.bought", "world.guard", "world.rim", "turn.mask", "end.guard"],
    // 7.4: one turn, of tone. The courteous cattleman of two acts stops joking, and what rides beside her is the
    // Devil himself. It is teased twice in Act 2, in what its pictures show, each time with its plain reading in the scene.
    turn: { fact: "turn.mask", scene: "a3-open" },
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3].map(onTheEngine),
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts, as the shell plays it. The heal's share is A6's; the story asks for full on Regular and
  // near-full on Hard. The safe place is the cab, before any stop is chosen.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The Steerworks" }, { kind: "opening", scene: "a2-open" }, { kind: "safe", place: "the cab, rolling, with the act's chart pinned up" }, { kind: "case", scene: "a2-first-model" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a2-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Three: Over the Moon" }, { kind: "opening", scene: "a3-open" }, { kind: "safe", place: "the cab, rolling, with the act's chart pinned up" }, { kind: "case", scene: "a3-first-riders" }] },
  ],
  // 1 and 8: the engine carries the hook from the third picture to the last, where it stands cold in a field. The book
  // is where he wrote her number. His coat hangs in the cab from the theft, and ends on the guard's last post.
  objects: [
    { id: "obj.hook", name: "the Devil's engine", hook: ["engine"], held: { "1-2": "Daisy, at the throttle", "2-3": "Daisy, at the throttle", end: "the men from Losertown, who have wanted nothing else: it stands cold in the field past the cattle guard" } },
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
    "3": { taken: false, because: "a boss stands in its own act only and nobody tells what wrong it did: the one villain is the Devil (the owner, 2026-12-24)" },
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
    // Said once, under both of the Devil's offers (content/events/offers.ts), whatever the two are.
    { path: "offer/price", text: "I'll collect before you get out.", story: true },
    // A fitting on a carriage somebody left by the line (client/find.tsx); one had anywhere else comes up under that stop's own name.
    { path: "find/title", text: "Left on a siding", story: false },
    // The Slag Run opened by itself (content/starts.ts; client/start.tsx): the page it waits on, what the crew say as fire,
    // cows and the lever's last pull are first there to see, for a player who has read nothing else of the game, and the page after it.
    { path: "start/slag/who", text: "You're a cow who stole the Devil's train. Every card you couple is a carriage, and activates each turn.", story: true },
    { path: "start/slag/fire", text: "An alight carriage activates twice each turn, then burns up.", story: true },
    { path: "start/slag/cows", text: "Each cow adds 1 to every number on her carriage.", story: true },
    { path: "start/slag/wide", text: "Pull that lever all the way and the whole train burns.", story: true },
    { path: "start/slag/run", text: "This train was a loan. A run starts with four bare carriages, and you build your own all the way out.", story: false },
    // 6.1: the chart's key, the game's own plain words for the kinds of stop. T7 sets the final words.
    { path: "chart/key/fight", text: "Fight", story: false },
    { path: "chart/key/hard-fight", text: "Hard fight", story: false },
    { path: "chart/key/pick-up", text: "Pick-up", story: false },
    { path: "chart/key/unknown", text: "Unknown", story: false },
    { path: "chart/key/wreck", text: "Wreck", story: false },
    // 2026-12-23, the owner: "The rest stops are Cowtrain stations". The railway's name is written as in the rest of the game.
    { path: "chart/key/water", text: "CowTrain station", story: false },
    { path: "chart/key/shop", text: "Shop", story: false },
    // LN276 (T2 referee finding 4): his hands call the Devil the Boss, the cattle trade's word for the owner and an old
    // call for a cow (`a1-sorry`), so the chart names its last stop by the line's end, and the boss there by name.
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
