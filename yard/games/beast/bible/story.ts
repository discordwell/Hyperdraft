// Beast's story as data (DESIGN 6.2, 8.1): what stage T2 decided, written from
// `docs/yard/beast/story/synthesis.md`. The story checks of `packages/lint/src/story` read it. Section numbers are synthesis.md's.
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
// room. Lockers, Rest and Shop rooms hold no scene.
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
// The client draws the next-video mark. The story says one thing about subscribing (LN17), on the yard's speakers.
//
// 2026-12-23, the coordinator, on the owner's inquiry into the story, for every scene here: "no line that is not needed
// to play; a scene is painted whole and clear with the words covered, or there is none". What plays is the intro, the
// call, `a1-close`, `a2-close`, `a3-open`, `a3-home`, the front gate's own lines and the ending. Everything else a room
// holds here, its way in and out and its lines, is the reason it stands there, and nobody says it. What is said in a room (2026-12-25) stands in content/room-lines.ts.
//
// 2026-12-12, beast LN196, the owner's direction, kept: "for Act 2 and 3, I want the final boss to be the enemy from
// 'There is no Antimemetics Division.'" The last boss is SCP-3125 as the SCP Wiki's own page writes it (by qntm, CC
// BY-SA 3.0; LN198: names and facts from the wiki's text, never from the 2025 book edition). It is `boss-3`, Act 3's
// boss; the Doorman stays the villain and stays at the gate. Its credit is in `strings`.
//
// 2026-12-12, beast LN197, the owner's direction, kept: "you basically overwhelm it by forcing it to use its
// antimemetic properties on everyone at once by putting it on video and that's the ending. I mean you have to beat it
// obviously". The fight at the gate is real and ends with it under a cage; the ending opens with the Beast holding
// his camera on it for everybody watching, and it cannot make all of them forget it at once.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";
import { O5 } from "../content/her-name.ts";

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
/** One of the rooms the middle row deals from, one a run: every path runs through it, so the pool holds it no more. */
const middle = (key: string, act: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, 6, title, opening, close, more), slot: "midpoint", group: `a${act}-middle`,
});
/** One of the rooms the last guard post deals from, as `middle`. */
const post = (key: string, act: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  ...fight(key, act, 10, title, opening, close, more), slot: "late", group: `a${act}-post`,
});
/**
 * A row's rooms, one a run, each with what happens on that row whichever of them stands there, on the way in (`lines`) and
 * once the fight is over (`after`): every run sees one of them, so every run sees that.
 */
const onRow = (row: Pick<Scene, "meets" | "names" | "states" | "lines"> & { readonly after?: readonly Line[] }, rooms: readonly Scene[]): Scene[] =>
  rooms.map((s) => ({
    ...s,
    meets: [...(row.meets ?? []), ...(s.meets ?? [])],
    names: {
      people: [...new Set([...(row.names?.people ?? []), ...(s.names?.people ?? [])])],
      objects: [...new Set([...(row.names?.objects ?? []), ...(s.names?.objects ?? [])])],
      facts: [...new Set([...(row.names?.facts ?? []), ...(s.names?.facts ?? [])])],
    },
    states: [...(row.states ?? []), ...(s.states ?? [])],
    lines: [...(row.lines ?? []), ...(s.lines ?? []), ...(row.after ?? [])],
  }));
/** A pool piece with nobody to fight. On the plan it is Unknown. */
const find = (key: string, act: number, day: number, title: string, opening: Line, close: Line, more: Partial<Scene> = {}): Scene => ({
  key, act, day, title, slot: "pool", opening, close, fight: false, ...more,
});

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "the Beast", role: "detective", want: "to win: a hundred days locked in, and nobody in the building quits before him", fear: "somebody who leaves on day ninety-nine", voice: ["Everybody back in!"] },
  // 2026-12-21, LN696, the owner: the Doorman is Act 3's boss, in the Porter's place, and the villain all night. LN709: he
  // is our own figure, a tall, formal hotel doorman in livery, with a corridor inside his coat and a door of his own. His keys stay `villain`.
  { id: "villain", name: "the Doorman", role: "villain", want: "every door open, and everything out through it ahead of him", fear: "a room with no door", voice: ["After you."] },
  { id: "keeper", name: "Ruth", role: "ally", want: `to get through the night, and to see ${O5} answer for shutting her out`, fear: "the day somebody tells him that there is no day one hundred", voice: ["Nothing. Good luck tomorrow."] },
  // 5.5: the biggest and oldest thing in the Site, and the one that carries the fear through every act (LN19).
  { id: "runner", name: "SCP-2662", role: "recurring", want: "to be as far from the Beast as the Site goes", fear: "the Beast, and a hundred days as his contestant", voice: ["Not him. Please, not him."] },
  // It is caged at Act 1's end, not gone.
  // 2026-12-21, beast LN701, the owner: "I would like the Act 1 boss to be the Grey Man (also from there is no
  // anti-memetics division)". He is in the Counting Man's place (LN716), and his keys stay `boss-1`. He is the one you
  // forget while you look at him, so what he fears is somebody who will not forget: a camera that is always on.
  { id: "boss-1", name: "the Grey Man", role: "boss", want: "to go where he likes, with nobody remembering he was there", fear: "somebody who looks at him and does not forget", voice: ["Don't mind me."] },
  // 2026-12-21, LN702, the owner: "The Act 2 boss is still the site director but is renamed O-5". She is still the site
  // director, and every line a player reads names her as the owner wants her named (content/her-name.ts); her ids stay `boss-2`.
  { id: "boss-2", name: O5, role: "boss", gone: "a2-close", want: "her two hundred staff out of the shelters and home, whatever walks out behind them", fear: "a cell of her own", voice: [`This is ${O5}.`] },
  // LN196: the last boss, the SCP Wiki's entry by qntm. The Site's book gives it a number and no name. It is the one
  // thing all night that comes for him, and the last to be afraid of him: of his camera (LN19, LN197).
  { id: "boss-3", name: "SCP-3125", role: "boss", want: "nobody left who knows what it is", fear: "everybody looking at it at once" },
  // The voices of one scene (5.5): the old things that answer him, a wrong copy of him, and one guard. Each is met in
  // its own scene, by him.
  { id: "dread-1", name: "the thing in gold", role: "minor", fear: "a wish it has to grant" },
  { id: "dread-2", name: "the thing with a thousand eyes", role: "minor", fear: "being looked at" },
  { id: "dread-3", name: "the thing in the old wing", role: "minor", fear: "a count of its days" },
  // 2026-12-21, LN703: Act 2's Hard room after the middle, SCP-049, in place of the thing behind every warning.
  { id: "dread-4", name: "SCP-049", role: "minor", fear: "the one with the cages" },
  // 2026-12-21, LN703, LN738: Act 3's first Hard room after the middle, SCP-035, in place of the tall thing.
  { id: "dread-5", name: "SCP-035", role: "minor", fear: "being taken off" },
  { id: "dread-6", name: "the thing up the flagpole", role: "minor", fear: "coming down" },
  { id: "double", name: "a wrong copy", role: "minor", fear: "the real one" },
  { id: "sentry", name: "office security", role: "minor" },
];

// ---- 3. The facts every run must see, each boss's reasons and the ties ---------------------------------------------

const facts: Bible["facts"] = [
  { id: "hook.cell", says: "The Beast thinks he is on day ninety-nine of a hundred-day challenge, and that everybody else in the building is in it too. There is no day one hundred." },
  { id: "hook.doors", says: "On his ninety-ninth night the Doorman held his door open, and every door in the Site opened.", harm: { by: "villain", to: "player" } },
  { id: "hook.want", says: "Whoever leaves now loses, so the Beast puts everybody back, for their own good." },
  { id: "frame.camera", says: "He films all of it for his video, with a camera he took off the wall." },
  { id: "frame.watched", says: "Ruth studies him: she follows him with her binder and writes down what he does, because tonight he is doing what the whole Site cannot." },
  { id: "fear.runs", says: "The biggest thing in the Site runs from the Beast, up every stair ahead of him." },
  { id: "fear.yard", says: "Everything in the yard hears his voice and runs for the gate." },
  { id: "villain.first", says: "Told \"after you\", the Doorman goes first. The Beast told him, and he has been ahead ever since." },
  { id: "boss-1.tie", says: "The Doorman stopped to hold one more door, and the Grey Man came out of it.", tie: { from: "boss-1", to: "villain", how: "serves" } },
  { id: "boss-1.harm", says: "The Grey Man took the whole night shift: their lockers hang open, and nobody remembers them." },
  { id: "boss-1.hunts", says: "He goes after whoever remembers him, and Ruth has written him on her hand so that she will.", harm: { by: "boss-1", to: "keeper" } },
  { id: "rule.held", says: "The Site's own rule: anyone who has been near an anomaly is held for observation." },
  { id: "boss-2.shut", says: `${O5} shut the shelters with Ruth outside.`, harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.orders", says: `${O5} orders anyone who has been near the Beast held, and that means Ruth.`, harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.tie", says: `${O5} will lift the shutters, and the Doorman will hold the gate for her staff.`, tie: { from: "boss-2", to: "villain", how: "answers to" } },
  { id: "boss-2.holds", says: `${O5} saw Ruth on his camera, puts her off her staff and orders her held, and the Beast shuts her in himself.`, harm: { by: "boss-2", to: "keeper" } },
  { id: "boss-2.opens", says: `${O5} puts her hand on the panel, and the way to the front gate is open.` },
  { id: "rule.turned", says: `The Beast lets Ruth out, and the rule holds ${O5} by her own book.` },
  // The last boss (LN196). Its page is the turn: the first thing nothing explains. The Doorman's open doors are the tie.
  { id: "boss-3.page", says: "One page of the Site's book has a number where its name should be, SCP-3125, and tells only of a room: nothing learned in that room is to leave it." },
  { id: "boss-3.tie", says: "The Doorman's open doors took the lock off that room, the one place it was safe to know about it, so whoever walks out of it now walks out remembering.", tie: { from: "boss-3", to: "villain", how: "serves" } },
  { id: "boss-3.comes", says: "It comes for whoever has seen it, and to look after its cell is Ruth's own work.", harm: { by: "boss-3", to: "keeper" } },
  { id: "boss-3.sees", says: "If you can see SCP-3125, it can see you." },
  { id: "villain.gate", says: "The Doorman holds the front gate open, and everything loose is making for it." },
  { id: "villain.left", says: "Everything still loose in the Site is at the gate, and the hard rooms the Beast left behind are in the fight." },
  { id: "villain.stakes", says: "The town is at the bottom of the hill, and Ruth's street is the first one." },
];

// ---- 7.1 Act 1, the Deep Cells --------------------------------------------------------------------------------------

const act1: Scene[] = [
  // The story told anew (2026-12-25, S/script-2). His words: "More like Beast is locked up and Ruth is researching him (as far
  // as he is concerned he is doing a challenge video and Ruth is just someone he knows)". A run opens on two pictures.
  {
    key: "a1-day-99", act: 1, day: 0, slot: "intro", title: "Ninety-Nine", fight: false,
    meets: meet(["player", "player"], ["keeper", "player"]),
    objects: ["obj.hook", "obj.book", "obj.camera"], states: ["hook.cell"],
    lines: [
      host("Day ninety-nine locked in a top-secret facility! One more day and I win!", { when: "up at the camera in the corner of his cell" }),
      say("keeper", "Win what?", { when: "at the door, with his breakfast" }),
      host("That's Ruth! She works here!"),
    ],
  },
  {
    // The Doorman holds his cell door, everybody runs, and a boot comes down on his camera.
    key: "a1-open", act: 1, day: 0.5, slot: "call", title: "After You", fight: false,
    meets: meet(["villain", "villain"]), names: { objects: ["obj.camera"] },
    states: ["hook.doors", "hook.want", "villain.first", "boss-1.tie", "frame.camera"],
    lines: [
      say("villain", "After you.", { when: "holding the door of his cell" }),
      host("No, after you!"),
      host("Hey! You can't leave! There's one day left! Everybody back in!"),
    ],
  },
  {
    // After the first room, before the plan of the floor is seen for the first time: it is hers.
    key: "a1-plan", act: 1, day: 1.5, slot: "office", title: "The Plan of the Floor", fight: false,
    meets: meet(["keeper", "keeper"]), states: ["frame.watched"],
    lines: [
      say("keeper", "You put them back."),
      host("They quit! On day ninety-nine!"),
      say("keeper", "There are about sixty more."),
      host("SIXTY people quit?"),
    ],
  },
  {
    // On the way to the middle room, whichever it is. From here on he has a camera again.
    key: "a1-camera", act: 1, day: 5.5, slot: "office", title: "Say Hi", fight: false,
    names: { objects: ["obj.camera"] },
    lines: [
      host("We're back, everybody! Say hi, Ruth!"),
      // 2026-12-25, BRIEF 5.167, the owner's words: "Ruth, Antimemetics. It's my first day."
      say("keeper", "Ruth, Antimemetics. It's my first day."),
      // 2026-12-25, BRIEF 5.167, the owner's words: "No it isn't. Why do you all say that, anyways?"
      host("No it isn't. Why do you all say that, anyways?"),
      // 2026-12-25, BRIEF 5.167, the owner's words: "Sorry. Inside joke/occupational hazard, I guess."
      say("keeper", "Sorry. Inside joke. Occupational hazard, I guess."),
    ],
  },
  // Act 1's cold opens: a run sees one. Each is the first fight, on his own block, before there is a plan to choose on.
  { key: "a1-first-catcher", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "The Runaway", fight: true,
    opening: host("There's a prisoner running down my block, and there's a house on two legs running after him."), close: host("They're both shut in, and the house has put its lights out.") },
  { key: "a1-first-drains", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "The Drains", fight: true,
    opening: host("Somebody's been dropping coins down the drain, and something's come up after them. The guard who's meant to be watching it has nodded off."), close: host("The lizard's shut in, two doors down from the guard, who's asleep again.") },
  { key: "a1-first-wheels", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "One White Coat", fight: true,
    opening: host("There's a very short doctor outside my cell. His coat goes all the way down to the floor, and there's a paw sticking out of it."), close: host("Both halves of the doctor are shut in, and I've kept the coat.") },
  { key: "a1-first-gorillas", act: 1, day: 1, slot: "cold-open", group: "a1-first", title: "No Hard Feelings", fight: true,
    opening: host("Two stuffed gorillas have built a camp at the end of my block, and they've declared war on me."), close: host("They're both shut in, and I've got two cards that say sorry.") },
  // Row 6, the middle room of the floor, one of three a run (2026-12-23): every path runs through it, along the row of
  // lockers the night shift hid in from the Grey Man.
  ...onRow({ names: { people: ["boss-1"] }, states: ["boss-1.harm"], lines: [host("Every locker in the night shift's row is hanging open and empty.")] }, [
  middle("a1-mid", 1, "The Night Shift's Lockers", host("There's a desk in with the lockers that wasn't there last night. The man behind it says I only have to sign, and his lizards are going through everybody's coats."), host("They're all shut in, and nobody has come back for the coats.")),
  // The boiler room, held by two squads of a very small army against one stuffed gorilla.
  middle("a1-barricade", 1, "The Barricade", host("Somebody's barricaded the boiler room. It comes up to my ankle, and there's a gorilla on this side of it."), host("They're all shut in, and the war's going on in there."),
    { optional: { name: "Leave them an enormous tip", pays: [{ kind: "tip" }] } }),
  middle("a1-crates", 1, "A Thousand Crates", host("The deep store has a thousand crates, and there's a penguin standing on one of them. There are two more things in here that only my camera can see."), host("They're all shut in, and most of the crates are still crates."),
    { optional: { name: "Count to ten before you start looking", pays: [{ kind: "card" }] } }),
  ]),
  // Row 10, the last guard post below the stair, one of three a run (2026-12-23). Ruth has the Grey Man's page open.
  ...onRow({ names: { people: ["boss-1"], objects: ["obj.book"] }, states: ["boss-1.hunts"], lines: [
    say("keeper", "The Grey Man's page says he goes after anyone who remembers him.", { when: "reading it" }),
    say("keeper", "I've just written him on my hand."),
  ] }, [
  // The cell beside the post: the Grey Man's own, empty of him, with the room's things moved in (content/fights.ts
  // `cell_nine`; ask T7-cell-nine-line). Its walls are his old guards' tally of the times they forgot him (A4 r3, LN701),
  // so the drawing's tally marks stand.
  post("a1-late", 1, "Cell Nine", host("Cell Nine's open, and every wall is covered in tally marks, one for each time somebody forgot him. A house has moved in, and something red has moved in with it."), host("Everything in Cell Nine is shut in, and it's gone very quiet out there.")),
  post("a1-third-chair", 1, "Knock, Knock", host("Somebody's knocking at both ends of this block, and it's the same somebody. The guard won't open either door, and a soldier with a shield's sent a prisoner to look."), host("They're all shut in, and one of them's still knocking.")),
  post("a1-years", 1, "Click, Click", host("Something at the back of the old wing is clicking. It's as tall as the ceiling, and it's turning its neck one bone at a time. Somebody behind it is crying."), host("It's folded itself up in its cell, and it's stopped clicking."),
    { meets: meet(["dread-3", "player"]),
      lines: [say("dread-3", "I have waited in the dark for ten thousand years."), host("Then a hundred days will fly by!")],
      optional: { name: "Sit in with it for a minute", pays: [{ kind: "heal" }] } }),
  ]),
  {
    // A4 r3 (LN701): the Grey Man. The camera is the answer to him, as it is to SCP-3125 at the end (LN197).
    key: "a1-boss", act: 1, day: 12, slot: "boss", title: "The Grey Man", fight: true,
    opening: host("The Grey Man is at the end of the block, and I keep forgetting he's there.", { when: "whispering" }),
    lines: [say("boss-1", "Don't mind me."), host("I do mind! You're out of your cell!"), say("boss-1", "You won't remember I was here."), host("I won't have to. It's all on camera.")],
    close: host("He's back in his cell. I can't remember his face, but it's all on camera."),
  },
  {
    // The act's other boss (2026-12-24): it stands there, and nobody names it before or after. No entry's title for the room.
    key: "a1-boss-939", act: 1, day: 12, slot: "boss", title: "Quiet, Please", fight: true,
    opening: host("SCP-939 is at the end of the block. It's blind, and it's listening.", { when: "whispering" }),
    close: host("SCP-939 is in its cell. You can talk again."),
  },
  {
    // And its third (2026-12-24).
    key: "a1-boss-2006", act: 1, day: 12, slot: "boss", title: "Something New", fight: true,
    opening: host("SCP-2006 is at the end of the block. It wants to be the scariest thing in the world, and it learns from you.", { when: "whispering" }),
    close: host("SCP-2006 is in its cell."),
  },
  {
    // Whichever boss it was is in the cage, Ruth sits on the floor with her pen, and he holds out the prize money to
    // SCP-2662, which is stuck in the stairwell.
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Ninety-Nine to Go", fight: false,
    meets: meet(["runner", "runner"]), names: { people: ["boss-1", "villain"], objects: ["obj.hook", "obj.book"] }, states: ["fear.runs"],
    lines: [
      say("runner", "I'm not joining anything.", { when: "stuck in the stairwell" }),
      host("You haven't heard the prize!"),
      say("runner", "What do I have to do?"),
      host("Nothing! For a hundred days!"),
      say("runner", "...Nothing?"),
    ],
  },

  // Act 1's pool (21). Ruth is with him from row 3 on, so a piece of row 4 or later may give her a line. A piece
  // names only what the spine has shown by its row, or shows it itself. A way out is true whether or not the run takes the
  // optional step, and however the fight is won: it claims no cell shared or kept apart, no days on a door, and nothing
  // got away, for a fight is won only by shutting every thing in (A1 r1,
  // 2026-12-17: ask T7-close-true; the verifier's finding 3). A room's lines name what it deals (asks
  // T7-tenant-moth, T7-room-lines, T5-room-story; content/fights.ts `PIECES`).
  find("a1-tenant", 1, 2, "The Tenant",
    host("This man's been reading the paper in his cell for eleven years, and he hasn't slept in any of them. There's something behind his chair that only my camera can see.", { dates: [{ since: "tenant.in", years: 11 }] }),
    host("It's in a cage. I've shut his door for him, and he's fallen asleep."),
    { lines: [host("You're my favourite.")], optional: { name: "Stay for tea", pays: [{ kind: "heal" }] } }),
  fight("a1-guards", 1, 2, "House Arrest", host("A guard's come to arrest a house, and the house won't stand still for it."), host("They're both shut in, and he says that counts."),
    { lines: [host("You first.")], optional: { name: "Keep the nets", pays: [{ kind: "gold" }] } }),
  fight("a1-moths", 1, 2, "D Block", host("There's a prisoner on D Block who hasn't slept for a week. He says there's somebody breathing in there with him, and my camera says there's two."), host("They're all shut in, and he's asleep already."),
    { optional: { name: "Count them twice", pays: [{ kind: "gold" }] } }),
  fight("a1-drain", 1, 2, "Behind the Shields", host("The Foundation has sent soldiers. Two of them are standing behind shields, and there's a prisoner hiding behind them."), host("They're all shut in, and nobody's hiding behind anybody."),
    { optional: { name: "Keep the shields", pays: [{ kind: "card" }] } }),
  // 2026-12-22: the rooms one hand long (content/one-hand.ts), three or four an act. What is in them is asleep, and each
  // way out is true whatever he shut in, an empty cage too. Feeding Time shares the second row with the lift: alone there,
  // it was the first Unknown room of 84 runs in a hundred. Room for One More waits for a fuller deck: on that row nearly
  // half the hands won nothing in it.
  find("a1-feeding", 1, 2, "Feeding Time", host("Somebody was feeding a small bear, a house, a gorilla and something only my camera can see, and all four have nodded off round the bowl. I get one hand, and then the door shuts."), host("Whoever's still asleep can have breakfast.")),
  find("a1-lift", 1, 2, "The Service Lift", host("The service lift won't move unless whatever's in it pushes, and there's something I want on every floor. A house, a very small army and a stuffed gorilla have dozed off waiting for it. I'll have one go."), host("I'm taking the stairs.")),
  fight("a1-coat-rack", 1, 3, "The Coat Rack", host("There's one coat too many on the coat rack, and a lizard's going through the pockets of all the others."), host("They're both shut in, and all the coats that are left are coats."),
    { optional: { name: "One hook each", pays: [{ kind: "card" }] } }),
  fight("a1-laundry", 1, 2, "The Laundry", host("Two stuffed gorillas have taken a prisoner in the laundry, and they've tied him up with the washing line."), host("They're all shut in, and the dryers are stopping, one by one."),
    { optional: { name: "Go through the pockets", pays: [{ kind: "gold" }] } }),
  // The small fry's rooms (2026-12-24, as asked for: "some fodder SCPs as well"): lesser-known numbers for the first hallways,
  // credited in `strings` as every number is.
  fight("a1-balloons", 1, 2, "Party Leftovers", host("Somebody's had a party down here. The balloons are still going round the room, and there isn't a string on any of them."), host("They're all shut in, and my ears are ringing.")),
  fight("a1-huts", 1, 2, "New Neighbours", host("Three houses have moved onto my block since this morning. They've all got legs."), host("All three houses are shut in, and somebody's left the lights on.")),
  fight("a1-change", 1, 3, "Loose Change", host("Three lizards have got the snack machine open, and they aren't after the snacks."), host("They're all shut in, and I've counted my change twice.")),
  fight("a1-league", 1, 3, "League Night", host("There's a bowling ball in the staff bowling alley that isn't waiting for anybody to throw it, and four of its pins have come down off the lane."), host("The ball's shut in, and I'm calling that a strike.")),
  fight("a1-good-time", 1, 3, "Is Now a Good Time?", host("There's a penguin in here asking everybody whether it's a good time. The prisoner won't tell it what for, and the balloons are keeping very still."), host("Everybody's shut in, and the penguin said thank you.")),
  fight("a1-chairs", 1, 3, "The Escort", host("Two little bears are being walked out of the block, and the guard walking them has a net."), host("Both bears are shut in, and so's the guard who was looking after them."),
    { optional: { name: "Bears first", pays: [{ kind: "gold" }] } }),
  find("a1-prizes", 1, 3, "The Prize Cupboard", host("This cupboard's full of things nobody wanted: forty left shoes, a box of chargers that fit nothing, and a cup for second place. There's nobody else in here, but only my camera can see that that's not true."), host("I'm taking the cup. Somebody down here is going to win it."),
    { optional: { name: "Take the lot", pays: [{ kind: "card" }] } }),
  find("a1-lost", 1, 3, "Lost Property", host("There's a black statue lying on the lost property, something red that breathes, and a lizard on somebody's purse, and they're all asleep. I get one hand, and then the door shuts."), host("Nobody's coming back for the rest tonight.")),
  fight("a1-showers", 1, 4, "The Showers", host("Every shower in the staff block is running. Somebody's crying in two of them, and the guard says it isn't him."), host("They're all shut in, and I've turned the taps off."),
    { optional: { name: "Wash the night off", pays: [{ kind: "heal" }] } }),
  fight("a1-small-arms", 1, 4, "Small Arms", host("A soldier with a shield's in my way, and somebody very small behind him is shooting at the backs of his knees."), host("The soldier's shut in, and so's everybody in the little cars.")),
  fight("a1-hold-these", 1, 4, "Hold These for Me", host("A guard's been told to look after the balloons until the party's over, and he's holding his net as if it might be."), host("He's shut in, and he's still looking after them.")),
  find("a1-fire-door", 1, 4, "The Room With No Door", host("There's a fire door standing open with a bucket on top of it, and a prisoner who won't go first."), host("I've shut the fire door. It swung open again behind me."),
    { names: { people: ["villain"] },
      lines: [say("keeper", "We kept the Doorman in a room with no door. Last month somebody put in a fire door. Every room has to have one.")],
      optional: { name: "Read the notice on the door", pays: [{ kind: "tip" }] } }),
  find("a1-padded", 1, 4, "The Padded Cell", host("This cell's got felt on the walls, and a black statue in it. I looked away, and it's standing somewhere else."), host("It's got the padded cell. I didn't see it go in."),
    { optional: { name: "Fetch it a blanket", pays: [{ kind: "heal" }] } }),
  find("a1-more", 1, 4, "Room for One More", host("The isolation room's for one. Somebody's shut a guard in it with a gorilla and a house, and left the cage open, and there are two more asleep on the floor. I've got time for one hand."), host("I'm leaving a note for whoever runs the isolation room.")),
  // The mirror shows whoever looks what is behind them. His answer is the joke.
  find("a1-mirror", 1, 5, "The Mirror", host("There's a mirror at the end of the block, and in it there's a black statue right behind me. There's a soldier with a shield here too, and he hasn't seen it either."), host("They're both shut in, and I've turned the mirror round to face the wall."),
    { lines: [host("Can I have that one?")], optional: { name: "Have a proper look first", pays: [{ kind: "tip" }] } }),
  fight("a1-wish", 1, 5, "One Wish", host("There's a man at a desk in this cell who can give me anything I want, and a soldier with a shield who doesn't want me to ask."), host("He has to give me what I wished for. He's back in a cell, and the desk stays out."),
    { meets: meet(["dread-1", "player"]),
      lines: [say("dread-1", "Name your wish, and I go free."), host("I wish you were back in your cell.")],
      optional: { name: "Ask for a second wish", pays: [{ kind: "card" }] } }),
  elite("a1-isolation", 1, 6, "A Thousand Eyes", host("There's something in the isolation room with about a thousand eyes, and every one of them just shut."), host("It's in its cell, with every eye shut tight."),
    { meets: meet(["dread-2", "player"]),
      lines: [say("dread-2", "If I can't see him, he isn't there."), host("I'm right here!")] }),
  elite("a1-monitor", 1, 6, "The Hall Monitor", host("Something in a guard's cap is walking the block, shutting doors on anyone it finds."), host("It's gone into a cell and shut the door itself."),
    { lines: [host("Hey. That's my job.")] }),
  // Three rooms no map deals (2026-12-24), where the wiki's examples are played (content/act1, kind `probe`).
  fight("a1-one-prisoner", 1, 2, "One Prisoner", host("There's a prisoner on my block, and he hasn't seen me yet."), host("He's shut in.")),
  fight("a1-three-prisoners", 1, 2, "Three Prisoners", host("There are three prisoners on my block, and as soon as one of them runs, they all run."), host("All three of them are shut in, sitting down with their hands on their heads.")),
  fight("a1-two-guards", 1, 2, "Two Guards", host("Two guards have come round the corner with nets, and they want me back in my cell."), host("Both guards are shut in, and one of them wants his net back.")),
  // A4 r3: a plain fight now; the Hard rooms are famous SCPs (LN703).
  fight("a1-pair", 1, 7, "Side by Side", host("Two cells next to each other, both open, and the same thing's standing outside both of them. It's got a stuffed gorilla by the hand."), host("They're all shut in, and they seem happier.")),
  // Who got out of a Hard room he walked past (2026-12-25, BRIEF 5.161). A Fight like any other: nobody says that it was seen before.
  fight("a1-out-173", 1, 5, "Eyes Front", host("SCP-173 is standing next to the snack machine, and two lizards have got the back off it."), host("They're all shut in, and I've turned it to face the wall.")),
  fight("a1-out-096", 1, 8, "The Surprise Party", host("SCP-096 is sitting in the corner with its face in its hands, and somebody's tied balloons to the chairs."), host("They're all shut in. I don't think it likes parties.")),
  fight("a1-out-1048", 1, 8, "Show and Tell", host("SCP-1048's got hold of a sewing box, and there's a stuffed gorilla holding very still for it."), host("They're all shut in, and I've kept the scissors.")),
  // The Hard rooms (A4 r3, the act-one author, 2026-12-21; LN703, the owner: "The elites really should be famous/popular
  // SCPs! Why am I fighting some rando when I could be fighting SCP-173 or 682!"; LN729, "one elite before the midpoint
  // choke / then 2 after"). Three well-known entries of the SCP Wiki, credited in `strings`, each with what it is known
  // for as its rule in the fight (content/act1/things.ts): SCP-173 moves only while nobody looks at it, SCP-096 must not
  // be looked at, SCP-1048 builds bears. SCP-173 stands before the middle room (LN716: "SCP-173 early"; LN730: its own
  // row the bible's 4, one or two rows before the middle room's 6), the other two after it. A Thousand Eyes and The
  // Hall Monitor stay above as the probe's two Hard fights, which no map deals. No room's title is an entry's title
  // (research.names: "Builder Bear" and "The Shy Guy" are the wiki's); each says what the player does there.
  elite("a1-statue", 1, 4, "Keep Looking",
    host("SCP-173 is standing in the corridor. It's a statue, and it only moves when nobody's looking at it. Three prisoners have been sent to clean its cell."),
    host("It's in its cell, and my camera's on it. It isn't going anywhere."),
    { lines: [say("keeper", "Its page says to keep looking at it."), host("Easy. I look at everything.")] }),
  elite("a1-sobbing", 1, 7, "Don't Look",
    host("SCP-096 is out of its cell, sobbing, and two guards are backing away from it. One of them looked at its face."),
    host("It's in its cell with a bag over its head. The guards are shut in too, and they're facing the wall."),
    { lines: [say("keeper", "Its page says never look at its face. One look, and it runs at you."), host("Then I won't look. I'll just be very loud.")] }),
  elite("a1-bears", 1, 7, "Bear Hugs",
    host("There's a teddy bear out of the toy cupboard, SCP-1048, and it's building more bears. One's already done."),
    host("Every bear is shut in, and the big one still wants a hug."),
    { lines: [host("Can I have one?"), say("keeper", "No.")] }),
  fight("a1-gym", 1, 8, "The Gym", host("There's a guard in the gym having a rest from his push-ups. There are two more things in here with him, and only my camera can see them."), host("They're all shut in. He's still doing push-ups, and he still can't see who's in there with him."),
    { lines: [host("What number are you on?")], optional: { name: "Count them with him", pays: [{ kind: "card" }] } }),
];

// ---- 7.2 Act 2, the Offices -----------------------------------------------------------------------------------------

const act2: Scene[] = [
  // Act 2's cold opens: a run sees one.
  { key: "a2-first-nets", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Nets", fight: true,
    opening: host("There's a man in black at the top of the stairs with a net, and there's a gull in it."),
    close: host("They're going down the stairs in cages, and I've got all my cards back.") },
  { key: "a2-first-rats", act: 2, day: 1, slot: "cold-open", group: "a2-first", title: "Have We Met?", fight: true,
    opening: host("Somebody very small has just introduced himself to me for the third time. He's declared war on a brass cat, and it hasn't noticed."),
    close: host("They're all shut in, and he's just introduced himself again.") },
  // Row 6, the hall outside the shelters, one of three rooms a run (2026-12-23). The Site's rule takes Ruth, because O5
  // has watched her on his camera, and the cell is the Beast's own. She is held from here to the act's close, which shows:
  // her place behind him is empty, the Rest room's page has her in her cell, and `a2-close` opens it.
  ...onRow({
    meets: meet(["boss-2", "boss-2"]), names: { objects: ["obj.book", "obj.camera"] }, states: ["boss-2.shut", "boss-2.orders", "boss-2.holds", "frame.watched"],
    lines: [
      say("boss-2", "The junior with the binder has been on the Beast's camera all night. She is off my staff. Hold her.", { when: "on the speakers" }),
      say("keeper", "Six years, and she doesn't know my name.", { dates: [{ since: "keeper.came", years: 6 }] }),
      host("Nobody puts Ruth in a cell but me."),
    ],
    after: [
      say("keeper", "You didn't mean that.", { when: "after the fight" }),
      host("It's a very nice cell."),
      host("It's next to mine. She's pushed the book out through the bars to me."),
    ],
  }, [
  middle("a2-mid", 2, "Held", host("A man in black with a net and a soldier with a battering ram have come to take Ruth away."), host("They came to put somebody in a cell, and now they're both in one.")),
  middle("a2-white-room", 2, "The White Room", host("The sign on this door says the White Room. It isn't any more, and somebody's in there reading out what that's going to cost."), host("I've shut the door for both of them."),
    { lines: [host("Send me the bill.")], optional: { name: "Get it off the walls", pays: [{ kind: "gold" }] } }),
  middle("a2-quiet", 2, "The Quiet Room", host("The sign on this lab door asks for silence. Whatever's in there eats every sound it hears. There are two heaps of balloons in there with it, and they've got a lot to say."), host("It's at the back of its cell with every hand it's got over its ears."),
    { lines: [host("Hello, everybody!", { when: "as loud as he can" })], optional: { name: "Sit in the quiet for a minute", pays: [{ kind: "heal" }] } }),
  ]),
  // Row 10, the last guard post, by the control room's door, one of four rooms a run (2026-12-24).
  ...onRow({
    names: { people: ["boss-2", "runner", "villain"] }, states: ["boss-2.tie", "boss-2.opens", "fear.runs"],
    lines: [say("runner", "Don't let him near me.", { when: "from behind the control room's glass" })],
    after: [host("She's put her hand on the panel, and the front gate's light just went green. The big one's already gone up the lift shaft.", { when: "after the fight, at the control room's glass" })],
  }, [
  // Through the glass every monitor shows him. Her guard has put the biggest thing in the Site behind him, to keep it from the Beast.
  post("a2-late", 2, "The Control Room", host("There's one man in black at the control room door, and every monitor in there shows him with two cats."), host("They're all shut in, and there's nobody left on the door."),
    { meets: meet(["sentry", "player"]),
      lines: [say("sentry", "Get behind me!")],
      // LN198, the lead-up, drawn and never spoken of: in Act 2 it sits in one corner of his picture, larger each day.
      drawn: [{ what: "a smudge in one corner of his picture", hint: { cover: "a dirty lens" } }] }),
  post("a2-desk", 2, "Her Desk", host("Two of me are at Ruth's desk, reading out what she wrote about me, and there's a hawk on the lamp that says it all again."), host("I've put everything back where it was."),
    { names: { people: ["keeper"], objects: ["obj.camera"] }, optional: { name: "Read what she wrote about you", pays: [{ kind: "card" }] } }),
  // 5.3: the one thing in this act his cheer does not undo. Nothing is left in the cage.
  post("a2-burned", 2, "Off Its Hinges", host("A cage I filled an hour ago has lost its door, and something long's just gone round the corner with it."), host("They're all in the cage next to it."),
    { lines: [host("That one was mine.")] }),
  post("a2-lab-last", 2, "Heart to Heart", host("There's something with a very nice voice up in the vents of Lab Four, and it hasn't stopped talking."), host("It's in a cell, and it's still talking.")),
  ]),
  {
    key: "a2-boss", act: 2, day: 12, slot: "boss", title: O5, fight: true,
    // 2026-12-22: no guard is named here. Her first move calls him, and a prize can take that move.
    opening: host(`${O5}'s at the lift to the yard, with her coat on and her hand on the panel.`),
    lines: [say("boss-2", `This is ${O5}.`), say("boss-2", "Stand aside. My people are going home."), host(`Congratulations, ${O5}. You've won a hundred days in a cell!`)],
    close: host("She's in a cell with her coat still on."),
  },
  {
    // The act's other boss (2026-12-24): it stands there, and nobody names it before or after. No entry's title for the room.
    key: "a2-boss-1471", act: 2, day: 12, slot: "boss", title: "In Every Picture", fight: true,
    opening: host("SCP-1471 is at the far end of the room. It's in every picture I've taken tonight."),
    close: host("SCP-1471 is in its cell. It isn't in the new pictures."),
  },
  {
    // The third (2026-12-24), as SCP-1471: nobody names it before or after.
    key: "a2-boss-3199", act: 2, day: 12, slot: "boss", title: "One Egg Each", fight: true,
    opening: host("SCP-3199 is in the middle of the room, as tall as I am and wet all over. There's only one of it so far."),
    close: host("Every SCP-3199 is in a cell, and there isn't an egg left on the floor."),
  },
  {
    // He holds her cell's door open over her, a finger on his lips, and whoever was the boss stands in the cage behind.
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "The Only Door", fight: false,
    states: ["rule.turned"],
    lines: [
      host("How's it going?"),
      say("keeper", "I'm not in the challenge."),
      host("Oh! You're crew!"),
      host("Don't tell the others.", { when: "whispering, the door in his hand" }),
    ],
  },
  {
    // The page after it, once O5 is in the cage: Ruth has the binder open before her.
    key: "a2-close-book", act: 2, day: 13, slot: "cutscene", title: "Held for Observation", fight: false,
    names: { objects: ["obj.book"] }, states: ["rule.held"],
    lines: [
      say("boss-2", "You can't keep me in here."),
      say("keeper", "You've been near him. You're held for observation."),
      say("boss-2", "Says who?"),
      say("keeper", "You did."),
    ],
  },
  {
    // The same in a run that ended on SCP-1471, which stood behind him in every picture he took.
    key: "a2-close-1471", act: 2, day: 13, slot: "cutscene", title: "Only the Old Ones", fight: false,
    lines: [say("keeper", "Is it still in your pictures?"), host("Only the old ones! Smile!")],
  },
  {
    // The same in a run that ended on SCP-3199.
    key: "a2-close-3199", act: 2, day: 13, slot: "cutscene", title: "How Many", fight: false,
    lines: [say("keeper", "How many of them were there?"), host("One, when I came in!")],
  },

  // Act 2's pool. No piece gives Ruth a line: she is held from the midpoint on, and a pool piece can stand on
  // any row past its own.
  fight("a2-typing", 2, 2, "Surround Sound", host("There's a hawk on the loudspeaker in the typing pool, and everything I say comes back out of it. The balloons don't like it either."), host("They're all shut in, and nobody's said anything back."),
    { optional: { name: "Do it in one take", pays: [{ kind: "tip" }] } }),
  fight("a2-lunch", 2, 2, "Lunch Break", host("A gull's got into the staff canteen and it's had everybody's sandwiches, and something very big and pink is reading it the rules."), host("The gull's in a cell, with every gull that came out of it.")),
  find("a2-filing", 2, 2, "The Filing Room", host("There's a doctor in with the files writing everything down, and as soon as he's written it, it's gone again."), host("They're both shut in, and every file in here's gone white."),
    { names: { objects: ["obj.hook"] }, lines: [host("Alphabetical. I love it.")], optional: { name: "Shut every drawer", pays: [{ kind: "gold" }] } }),
  find("a2-canteen", 2, 2, "The Canteen", host("There's a queue for lunch, and everybody in it's asleep: a brass cat, a lizard, a stuffed gorilla, and something at the back that thinks I can't see it. I get one hand, and then the door shuts."), host("Whoever's still asleep can have the pudding.")),
  find("a2-lift", 2, 2, "The Goods Lift", host("The goods lift says it's out of order, but it still goes up if enough of them push. A house on two legs, a stuffed gorilla and somebody's coat stand with claws are asleep in front of its doors. One go."), host("I've put the sign back. It says Out of Order.")),
  find("a2-copies", 2, 2, "Two of Everything", host("Somebody's left the photocopier on, and there's a copy of me asleep next to it. Whatever I do last in here, I get two of. A brass cat and a lizard were ahead of me in the queue."), host("It's out of paper.")),
  fight("a2-meeting", 2, 3, "The Meeting", host("There's a meeting in here that's been going since the doors opened. The doctor's taking the minutes, and he hasn't put down what's standing behind him."), host("The meeting's over."),
    { lines: [host("Any other business? No? Great!")], optional: { name: "Take the minutes", pays: [{ kind: "tip" }] } }),
  fight("a2-overtime", 2, 3, "Overtime", host("There's a doctor working late in here. He's writing down the name of a very small robot, and he's on his eleventh."), host("They're all shut in, and the doctor's asked me how to spell the last one."),
    { optional: { name: "Give every one of them a prize", pays: [{ kind: "card" }] } }),
  fight("a2-casual", 2, 3, "Casual Friday", host("There are two men in suits in here, and neither of them can take his eyes off the hawk. On my camera they're a lot shorter than that, and they've got tails."), host("They're all shut in, and one of the suits is asleep on the radiator.")),
  // 2026-12-25: six more, for a run meets each SCP once now, but for those of whom there are several (content/canon.ts).
  fight("a2-cash", 2, 2, "Petty Cash", host("They've put a doctor in charge of the petty cash. He's writing down everything the two lizards eat."), host("They're all shut in, and we're four pounds up.")),
  fight("a2-birthday", 2, 2, "Somebody's Birthday", host("There are balloons tied to the cake, and two brass cats who weren't invited."), host("They're all shut in, and I've blown the candles out.")),
  fight("a2-front-desk", 2, 2, "Front Desk", host("There's a copy of me on reception with its hands up. Whoever's holding it up comes to about my ankle."), host("They're all shut in, and I've signed myself out.")),
  fight("a2-waiting", 2, 3, "The Waiting Room", host("Two patients are waiting to be seen again, and there's somebody between them that only my camera can see."), host("They've all been seen, and they're all shut in.")),
  find("a2-hot-desk", 2, 3, "Hot Desk", host("There's a house on two legs at each of the desks in here, and what's behind them thinks I can't see it."), host("They're all shut in, and there's still an egg on the chair.")),
  fight("a2-sign-in", 2, 3, "Sign In, Please", host("A man in black with a net is signing a stuffed gorilla in at the side door, and it's brought a bucket."), host("They're both shut in, and he's got glitter on him for life.")),
  // Who got out (2026-12-25), as Act 1's.
  fight("a2-out-173", 2, 2, "Stocktaking", host("SCP-173 is standing in the stationery cupboard, and two men in suits are counting it."), host("They're all shut in. There's one of it, for the record.")),
  fight("a2-out-096", 2, 2, "Exit Interview", host("Two doctors have sat SCP-096 down at a desk, and they're asking it what it'd change about working here."), host("They're all shut in, and nobody's looked up from the form.")),
  fight("a2-out-1048", 2, 2, "Arts and Crafts", host("SCP-1048's found the stationery, and a stuffed gorilla's passing it the glue."), host("They're all shut in, and I'm stuck to the table.")),
  fight("a2-out-914", 2, 5, "Returns", host("Somebody's wheeled SCP-914 up to the returns desk, and what's behind it thinks I can't see it."), host("They're all shut in, and I never kept the receipt.")),
  fight("a2-out-049", 2, 8, "Sick Leave", host("SCP-049's seeing the staff one at a time, and there's a man in a suit at the front of the queue with a tail."), host("They're all shut in, and the rest of the queue's feeling much better.")),
  fight("a2-out-106", 2, 8, "Rising Damp", host("The wall's gone black from the floor up, and a man in black with a net is watching SCP-106 step out of it."), host("They're both shut in, and I'd get somebody to look at that wall.")),
  fight("a2-lab", 2, 3, "Lab Four", host("There are four brass cats in Lab Four, and they weren't in here a minute ago."), host("They're all shut in, and I haven't seen one of them move."),
    { optional: { name: "Give each of them a nicer cell than the lab did", pays: [{ kind: "card" }] } }),
  find("a2-post", 2, 3, "The Post Room", host("A lizard's gone to sleep on the parcels, and so have the rest who came to collect theirs. Some of them came in a very small car. I get one hand, and then the door shuts."), host("Everything else can go back to whoever sent it.")),
  // LN198, the lead-up, for the runs that pass its door: the division that visits the room by the gatehouse every
  // six weeks (the wiki's entry). One desk is left. The cover is an out-of-the-way office on a floor of them.
  find("a2-department", 2, 4, "No Such Department",
    host("The sign on this door says Antimemetics Division. There's one doctor in here, and he says there's no such department. Whatever's growing on the walls has heard of it.", { hint: { cover: "an out-of-the-way office on a floor of them" } }),
    host("There's one desk, one coat on the hook, and a calendar with every sixth week ringed. I've shut the door."),
    { optional: { name: "See what's ringed for tonight", pays: [{ kind: "tip" }] } }),
  // 2026-12-21, LN703 and LN729, the owner: "The elites really should be famous/popular SCPs! Why am I fighting some
  // rando when I could be fighting SCP-173 or 682! Obviously these should scale in power"; "one elite before the midpoint
  // choke / then 2 after". Act 2's three Hard rooms are three well-known entries of the SCP Wiki, each credited in
  // `strings`, each with what it is known for as its rule in the fight (content/act2/things.ts): SCP-914's dial, SCP-049's
  // cure, SCP-106's rot. They replace The Copier, Every Warning and The Burn Team (A4 r1). SCP-914 stands before the
  // middle room and the other two after it: LN730, "maybe like 1-2 steps before", so its own row is the bible's 4, which
  // lets its stop stand one or two rows before the middle room's 6. The copy only says his words back to
  // him (2026-12-22, the coordinator: "the jokes are the people's and never the monsters'"); LN17's like joke is his alone.
  // A4 r3 (the integrator, 2026-12-21): the room titles "The Clockworks" and "The Old Man" were the two entries' own wiki
  // titles, which the research's titles list keeps out of the game's names (research/titles/scp-entries.json); the
  // credits below still quote them.
  elite("a2-clockworks", 2, 4, "One to One",
    host("Somebody's left SCP-914 running. It's a machine the size of a room, with a dial that goes from Rough to Very Fine, and wrong copies of me are walking out of it."),
    host("It's stuck on Rough, in a cage. The last wrong me is in a cell, sulking."),
    { meets: meet(["double", "player"]),
      lines: [say("double", "Everybody back in. Right."), host("That's not how it goes."), say("double", "That's not how it goes.")] }),
  elite("a2-surgery", 2, 7, "The Plague Doctor",
    host("SCP-049's set up in the infirmary. He says the office staff had the Pestilence, and the ones he's cured are up and walking about."),
    host("He's in a cell, washing his hands. His patients are in the one next door, lying very still."),
    { meets: meet(["dread-4", "player"]),
      lines: [say("dread-4", "Stay back. I sense the Pestilence in you."), host("Doctor! Do you want to be in my video?"), say("dread-4", "No. You are the Pestilence.")] }),
  elite("a2-rot", 2, 7, "Through the Walls",
    host("There's black rot spreading across the wall of the records office, and SCP-106 is stepping out of it. Everything he touches rots, cage bars too."),
    host("He's in a cell lined with steel, still trying to sink through the floor to get away from me."),
    { lines: [host("Sir, you're dripping on my cage.")] }),
];

// ---- 7.3 Act 3, the Yard --------------------------------------------------------------------------------------------

const act3: Scene[] = [
  {
    // The yard at night in the rain: he stands on a van with a microphone, everybody runs for the gate, and the Doorman holds it.
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "The Yard", fight: false,
    names: { people: ["villain"] }, states: ["villain.gate", "fear.yard"],
    lines: [
      say("villain", "After you. After you. After you, madam."),
      host("Come back! You can all still win!", { when: "on the yard's loudspeakers" }),
      say("keeper", "They've seen your videos.", { when: "they run faster" }),
    ],
  },
  {
    // On the way to the middle room: from behind, the two of them on the edge of a roof, with a bucket of popcorn.
    key: "a3-roof", act: 3, day: 5.5, slot: "office", title: "On the Roof", fight: false,
    lines: [
      host("Tomorrow I win! And then I go home!"),
      say("keeper", "Beast..."),
      host("What?"),
      say("keeper", "Nothing. Good luck tomorrow."),
    ],
  },
  // Act 3's cold opens: a run sees one.
  { key: "a3-first-dogs", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "Loose Dogs", fight: true,
    opening: host("Three of the Site's dogs are loose in the yard. Somebody threw a stick."), close: host("All three of them are in cages, and one of them is wagging.") },
  { key: "a3-first-dock", act: 3, day: 1, slot: "cold-open", group: "a3-first", title: "The Loading Dock", fight: true,
    opening: host("There are three doors standing on the loading dock with nothing behind them. One of them's just knocked."), close: host("They're all shut in, and every one of them is knocking to be let out.") },
  // Row 6, the middle of the yard, one of three rooms a run (2026-12-23). He stands outside the gate for once, and this is
  // what he does there (LN8).
  ...onRow({
    names: { people: ["villain", "runner"] }, states: ["fear.runs"],
    lines: [say("runner", "I won't fit in any of your rooms.", { when: "from down the road" })],
    after: [host("Nobody leaves early.", { when: "after the fight, looking down the road to the town" })],
  }, [
  // The fight is on the road: the street lights go out in a row, and in each dark window there is the same enormous eye.
  middle("a3-mid", 3, "First One Out", host("The big one from the bottom's lying across the road, and there's somebody behind it leaning on his horn."), host("It's in a cage with a view of the gate."),
    { lines: [host("I brought the one with the high ceiling.")] }),
  middle("a3-pole", 3, "The Flagpole", host("There's a soldier with a shield by the flagpole, and he's shaking. The man behind him has a very black sword and all night."), host("He's in a cage. He says it's the most fun he's had in years."),
    { meets: meet(["dread-6", "player"]),
      lines: [host("Do you want to be in my video?"), say("dread-6", "Is that all? Do it again.")] }),
  middle("a3-watchtower", 3, "The Old Watchtower", host("There's a fishing boat halfway up the old watchtower. It's got legs, and it's looking for something bigger."), host("From up here I can see the whole yard, and everything heading for the gate."),
    { optional: { name: "Turn the searchlight on", pays: [{ kind: "tip" }] } }),
  ]),
  // Row 10, the last stretch below the gate, one of three rooms a run (2026-12-23). The page Ruth reads is pinned by the gate.
  ...onRow({
    meets: meet(["boss-3", "keeper"]), names: { people: ["villain"], objects: ["obj.book"] }, states: ["boss-3.page", "boss-3.tie", "boss-3.comes"],
    after: [
      // The turn (7.5): as in Act 1's late scene, Ruth reads the boss's page, and this one says nothing of its thing.
      say("keeper", "This one's got a number where its name should be. SCP-3125. It's a page about a room by the gatehouse, and it doesn't say what's kept in it.", { when: "after the fight, reading the page pinned by the gate", hint: { cover: null } }),
      say("keeper", "Nothing learned in that room is to leave it."),
      host("A room with nothing on its page. Then there's one I've missed."),
    ],
  }, [
  // The plan of the yard draws the queue: one mark for each hard room the run left behind.
  post("a3-late", 3, "The Queue", host("Everything left in the yard has got into a queue for the gate. The statue at the front of it's having a look at my bars."), host("The front of the queue is in cages, and the rest have gone very quiet.")),
  post("a3-gatehouse", 3, "The Gatehouse", host("They sent a soldier with a shield after me, and then one with a ram. The man who sent them's in the gatehouse with both of them."), host("They're all in cages. From there they can see who's holding the gate."),
    { optional: { name: "Drink their tea while it's hot", pays: [{ kind: "heal" }] } }),
  post("a3-extra-dog", 3, "The Extra Dog", host("There's one dog too many out here. It's black, its eyes are on fire, and the big one keeps bringing it a tree."), host("It's walked into a kennel of its own and lain down.")),
  ]),
  {
    // A4 r3, the act-three author (2026-12-21, LN696, LN697): the gate's fight is the Doorman's, in two forms, and then,
    // if the Beast goes on, SCP-3125's room. Lines 0-2 play under the first form, 3 and 4 when he lets himself
    // out. The script in the room is content/act3/script.ts.
    key: "a3-boss", act: 3, day: 12, slot: "boss", title: "The Front Gate", fight: true,
    states: ["villain.left", "villain.stakes"],
    names: { people: ["villain", "boss-3"], objects: ["obj.camera"] },
    opening: host("The Doorman's standing in the open gate with the town's lights behind him, and everything still loose in the Site is coming across the yard. Behind the gatehouse, the door of the room nobody remembers is standing open."),
    lines: [
      say("villain", "Do come through, all of you."),
      say("keeper", "If they get through that gate, all of it goes down my street."),
      host("Nobody's leaving. Everybody back in!"),
      // 2026-12-21, LN696, the owner's words, exact (content/act3/script.ts UNLOCKED_SAYS is the same line).
      say("villain", "I am the key and guardian of the gate. Past, present, future, all are one in me.", { when: "the turn after he is shut in, unlocking his own cell" }),
      host("He's let himself out, and he isn't a doorman any more. Get the bars on him!"),
    ],
    close: host("He's in a cage he can't open from the inside. The yard's empty, and the gate's shut."),
  },
  // The owner's scene after the Doorman is content/act3/script.ts `AFTER_THE_DOORMAN`, letter for letter.
  {
    // After "Enter with Ruth": the hatch lets one in at a time, and he is wider than one.
    key: "a3-hatch", act: 3, day: 12.4, slot: "cutscene", title: "One at a Time", fight: false,
    names: { people: ["boss-3"] }, states: ["boss-3.sees"],
    lines: [
      say("keeper", "Breathe in. I'm right behind you."),
      say("keeper", "And if you can see it, it can see you."),
      host("Like a video call!"),
    ],
  },
  {
    // Between the two fights: walls and ceiling are gone, and what he has in the cage is one hand of it.
    key: "a3-all-of-it", act: 3, day: 12.6, slot: "cutscene", title: "All of It", fight: false,
    names: { people: ["boss-3"] },
    lines: [
      host("And that's everybody!"),
      say("keeper", "That's a hand."),
      host("Whose?"),
      say("keeper", "Don't look up."),
      host("HI!"),
    ],
  },
  // The endings (content/act3 `ENDING` chooses): what became of SCP-3125, then the night, the morning and the last page, which
  // every won run has.
  {
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "Famous", fight: false,
    names: { people: ["boss-3"], objects: ["obj.camera"] },
    lines: [
      host("Everybody, this is SCP-3125! Say hi!", { when: "holding his camera on the cage" }),
      say("boss-3", "Stop looking at me.", { when: "on every screen in the yard" }),
      host("Congratulations! You're famous!"),
    ],
  },
  { key: "a3-end-kept", act: 3, day: 13, slot: "ending", title: "High Five", fight: false, lines: [host("High five!", { when: "with a limb of it in a cell" })] },
  {
    // After "Take the W": they stroll off, and in the hatch behind them are five dents, pushed out from the inside.
    key: "a3-end-w", act: 3, day: 13, slot: "ending", title: "On Monday", fight: false,
    lines: [say("keeper", "I'll do that one on Monday."), host("Monday's good!")],
  },
  {
    key: "a3-end-inside", act: 3, day: 13.1, slot: "ending", title: "After You", fight: false,
    names: { people: ["villain"], facts: ["villain.first"] },
    lines: [say("villain", "After you, sir.", { when: "holding the cell door open, from the inside" }), host("Oh, I'm not going anywhere.")],
  },
  // Later that night, without a word: he looks at the sole of his sneaker, and there is wet grass on it, and a daisy.
  { key: "a3-end-grass", act: 3, day: 13.2, slot: "ending", title: "A Daisy", fight: false, lines: [] },
  {
    // In the morning, only where an SCP he walked past was never shut in.
    key: "a3-end-one-out", act: 3, day: 13.3, slot: "ending", title: "Part Two", fight: false,
    lines: [say("keeper", "There's still one out there."), host("That's part two!")],
  },
  {
    key: "a3-end-morning", act: 3, day: 13.3, slot: "ending", title: "Day One Hundred", fight: false,
    names: { people: ["keeper"], objects: ["obj.hook"] },
    lines: [
      say("keeper", "Day one hundred. You did it."),
      host("I went outside. It doesn't count."),
      say("keeper", "Nobody would know."),
      host("You would!"),
    ],
  },
  {
    key: "a3-end-page", act: 3, day: 13.4, slot: "ending", title: "His File", fight: false,
    names: { objects: ["obj.book"] },
    lines: [say("keeper", "Subject has returned to his cell. Nobody asked him to.", { when: "writing" })],
  },
  { key: "a3-day-one", act: 3, day: 13.5, slot: "ending", title: "Day One", fight: false, names: { objects: ["obj.camera"] }, lines: [host("Day one!", { when: "up at the camera, back on its bracket" })] },

  // Act 3's pool.
  fight("a3-fence", 3, 2, "Over the Fence", host("Two very tall men in yellow shirts have stepped over the fence like it's a garden wall, and they want to know if they can help me."), host("There's nothing tall left on the fence."),
    { optional: { name: "Close the gap", pays: [{ kind: "card" }] } }),
  fight("a3-parts", 3, 2, "Spare Parts", host("Something's been at the helicopter on the pad. There's half of it left, and the other half's flying round the lamp with an eye in it."), host("They're all shut in, and I've got some screws left over.")),
  find("a3-bowls", 3, 2, "Four Bowls", host("There's a dog as big as a van asleep behind the kennels, and three more things that came for its dinner. I get one hand, and then the door shuts."), host("I've left the bowls where they were.")),
  find("a3-kept", 3, 2, "Left at the Gate", host("Two things are asleep on what the gate took off people, and there's an alligator lying across the rest of it. I get one hand, and then the door shuts."), host("They can have the rest back when they ask nicely.")),
  fight("a3-floodlights", 3, 3, "The Floodlights", host("They've put the floodlights on to look for me, and two of them aren't floodlights. They're idling."), host("They're all shut in, and I've got a truck now."),
    { optional: { name: "Leave one light on for them", pays: [{ kind: "heal" }] } }),
  fight("a3-assembly", 3, 3, "Some Assembly Required", host("Somebody's put a statue up in the motor pool, and it's just looked at my cage."), host("They're all shut in, and nobody's touched the bars since.")),
  fight("a3-kennels", 3, 3, "The Kennels", host("There's a soldier in the kennels with a battering ram, and two dogs the size of vans who'd like him to throw it."), host("I've counted them all back in, and I've kept the ram."),
    { optional: { name: "Read the kennel chart", pays: [{ kind: "tip" }] } }),
  // 2026-12-25: four more, of whom there are several.
  find("a3-parking", 3, 2, "Visitor Parking", host("A house on two legs has parked across two spaces, and there's a statue with a goat's skull standing in the third."), host("They're all shut in, and I've left a ticket on the house.")),
  fight("a3-marquee", 3, 2, "The Marquee", host("They've put a tent up on the grass for somebody's leaving do. There are balloons on it, and a dog the size of a van's got the rope."), host("They're all shut in, and nobody's leaving.")),
  fight("a3-cash", 3, 3, "The Cash Machine", host("There's a cash machine in the wall by the gate. Two lizards have got the front off, and something's flying away with the screws."), host("They're all shut in, and it's still asking me if I want a receipt.")),
  find("a3-raining", 3, 3, "It's Been Raining", host("There's a puddle by the fence with two alligators in it, and a pig's crying it deeper."), host("They're all shut in, and I've put a sign up about the floor.")),
  // Who got out (2026-12-25), as Act 1's.
  fight("a3-out-173", 3, 2, "Not Where I Left It", host("SCP-173 is standing on the helicopter pad, and there are bits of helicopter flying round it."), host("They're all shut in, and I've drawn round its feet.")),
  fight("a3-out-096", 3, 2, "No Photographs", host("A soldier with a shield is standing in front of SCP-096, and he's been told not to turn round."), host("They're both shut in, and he still hasn't turned round.")),
  fight("a3-out-1048", 3, 2, "Jumble Sale", host("SCP-1048's got a table out on the grass, and it's selling bears. A house on two legs has come to look."), host("They're all shut in, and I've bought the lot.")),
  fight("a3-out-914", 3, 2, "Part Exchange", host("SCP-914's standing in the car park, and a dog as big as a van keeps bringing it things."), host("They're all shut in, and the dog's got my other glove.")),
  fight("a3-out-049", 3, 2, "House Call", host("SCP-049's come out to the kennels to see about a dog, and the dog's very pleased to see him."), host("They're all shut in. There was nothing wrong with the dog.")),
  fight("a3-out-106", 3, 2, "Underpass Closed", host("SCP-106's coming up through the road, and a statue with a goat's skull is having a look at my bars."), host("They're both shut in, and I wouldn't drive over that bit.")),
  fight("a3-out-079", 3, 5, "Low Battery", host("Somebody's left SCP-079 on a trolley in the yard, and a house has moved in on either side of it."), host("They're all shut in, and I've got the plug.")),
  fight("a3-out-035", 3, 8, "Dress Rehearsal", host("SCP-035's asking two guards which of them would like to try it on."), host("They're all shut in, and it didn't suit either of them.")),
  fight("a3-out-682", 3, 8, "Walkies", host("SCP-682's out on the grass, and two dogs the size of vans think it's here to play."), host("They're all shut in, and I'm not throwing that stick again.")),
  // 2026-12-22: from the third row, where Left at the Gate was: a kind of room he has not met comes first, and on the second
  // row that made the van Act 3's first Unknown room in half the runs.
  find("a3-more", 3, 3, "The Last Van", host("There's a cage on the back of the last van. Somebody's shut a soldier in it with a dog and a door, and there's nobody driving. Another door and an alligator have fallen asleep waiting for it to leave. One hand, and then I'm shutting the back."), host("That van's not going anywhere.")),
  fight("a3-storm-drains", 3, 3, "The Storm Drains", host("There's a puddle by the motor pool about as deep as a plate, and three alligators have come out of it."), host("They're all shut in, and I've hung the telephone up."),
    { optional: { name: "Feel down the drain", pays: [{ kind: "gold" }] } }),
  // A4 r3, the act-three author (2026-12-21, LN703, LN716, LN738): Act 3's Hard rooms are famous SCPs, each with its
  // known trait as its rule: one before the middle (LN729, LN730) and two after it, on day 7 as Acts 1 and 2 have theirs
  // (a plan's two rooms after the middle may share a row), SCP-682 last in the bible's order.
  elite("a3-machine-room", 3, 4, "The Machine Room", host("There's a computer in the machine room older than the gatehouse, and it can only remember three things."), host("It's put a big X on its screen and won't talk to me. That means it's in the cage.")),
  // A4, the act-three author (2026-12-19; ask G2-act3-unknown): the radio comes on as the yard's noise starts, on row 2,
  // so the plan's Unknown rooms, which stand from row 2, have a room of Act 3 from there (was row 5).
  find("a3-radio", 3, 2, "The Radio Room", host("An officer with a fox on his arm's telling the radio where I am, and somebody's knocking."), host("I've switched the radio off."),
    { optional: { name: "Tell the town it's a storage company having a busy night", pays: [{ kind: "tip" }] } }),
  elite("a3-mask", 3, 7, "The Mask", host("There's a white mask on the guardroom floor, smiling and crying at once, and somebody very tall without a face has just picked it up."), host("The mask's in a cage, face down. Nobody's picking it up again."),
    { meets: meet(["dread-5", "player"]),
      lines: [host("Put that down. It isn't your face."), say("dread-5", "It could be yours.")] }),
  // 5.3: the one thing in this act his cheer does not undo. The guards in the tank room are not saved.
  elite("a3-reptile", 3, 7, "Hard to Destroy", host("The big reptile from the acid tank is out in the yard, and every time I hurt it, it grows back something worse."), host("It's in a cage, still growing back what I took off it. The guards in the tank room aren't.")),
];

export const story: Bible = {
  game: "beast",
  spine: {
    villain: "villain",
    bosses: [
      { act: 1, boss: "boss-1", scene: "a1-boss", why: ["boss-1.tie", "boss-1.harm", "boss-1.hunts"] },
      { act: 2, boss: "boss-2", scene: "a2-boss", why: ["boss-2.shut", "boss-2.orders", "boss-2.tie", "boss-2.holds", "boss-2.key"] },
      // LN196: Act 3's last boss is SCP-3125. The Doorman, the villain, holds the gate in the fight's first two forms
      // (LN696) and opens the doors the hard rooms come through (6.2), so his three facts are still why it must be won.
      { act: 3, boss: "boss-3", scene: "a3-boss", why: ["boss-3.page", "boss-3.tie", "boss-3.comes", "villain.gate", "villain.left", "villain.stakes"] },
    ],
    // The frame (LN18) and the fear (LN19) are facts every run must see, beside the hook and the rule.
    must: ["hook.cell", "hook.doors", "hook.want", "frame.camera", "frame.watched", "fear.runs", "fear.yard", "villain.first", "rule.held", "rule.turned", "boss-3.page"],
    // 7.5: one turn, of the plot and not of the tone (LN11): the last thing to cage is one nobody may know about. It
    // is teased from Act 2 (B5.14-tease), and the first thing nothing explains is its page, read at the gate.
    turn: { fact: "boss-3.page", scene: "a3-late" },
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3],
  // Rule 9's table waits for G1: no person or kind has a picture yet.
  pictures: [],
  // 8: the order between acts, as the shell plays it. The heal's share is A6's; the story asks for full on Regular and
  // near-full on Hard.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1-boss" }, { kind: "rewards" }, { kind: "closing", scene: "a1-close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "Act Two: The Offices" }, { kind: "safe", place: "the Beast's own block" }, { kind: "case", scene: "a2-first-nets" }] },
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
  // The story's spans, in years before tonight: O5's thirty, the tenant's eleven,
  // Ruth's six. No line gives a year or an age.
  chronology: { now: 60, events: { "boss-2.came": 30, "tenant.in": 49, "keeper.came": 54 } },
  limits: { cutsceneWords: 48 },
  method: {
    "2": { taken: true },
    "3": { taken: true },
    "4": { taken: true },
    "5": { taken: true },
    "6": { taken: false, because: "the hard rooms the run leaves behind go up ahead of it and are the last fight (6.2): the leavings do the kit's work, with a price on them, and a kit that took the Doorman's doors off would pay the same thoroughness twice" },
    "7": { taken: true },
    "8": { taken: false, because: "Act 2 opens on its card alone: its opening was an order on a loudspeaker, a picture that said nothing with its words covered (the coordinator, 2026-12-23). Every act still closes on a scene, heals and has his own block before the next fight" },
    "10": { taken: true },
    "11": { taken: true },
    "12": { taken: false, because: "two refrains are kept on purpose: Ruth's rules open and end the run, and the thing in the white room has the Beast say his own \"one more day\" again" },
  },
  strings: [
    // 8: the loss. One picture, the report and one line; the joke turns on him here and nowhere else.
    // Act 2, the Rest page while Ruth is held: he has her binder, upside down.
    { path: "rest/reading", text: "\"Subject is loud and cannot be reasoned with.\" Who's Subject?", story: true },
    { path: "loss/report", text: "Incident closed. SCP-9538 is back in its cell.", story: true },
    { path: "loss/line", text: "Who locked this? I want to talk to the producer!", story: true },
    { path: "loss/ruth", text: "Subject wants to talk to the producer.", story: true },
    // 6.1: the plan's key, the game's own plain words for the kinds of stop (LN22). T7 sets the final words.
    { path: "plan/key/fight", text: "Fight", story: false },
    { path: "plan/key/hard-fight", text: "Hard fight", story: false },
    { path: "plan/key/unknown", text: "Unknown", story: false },
    { path: "plan/key/stores", text: "Lockers", story: false },
    { path: "plan/key/rest", text: "Rest", story: false },
    { path: "plan/key/shop", text: "Shop", story: false },
    { path: "plan/key/boss", text: "Boss", story: false },
    // 5.4: the next-video disc ends the turn and says so (LN6002, LN24).
    { path: "fight/end-turn", text: "End turn", story: false },
    // 10: the credit the licence asks for the one entry the game takes (LN12 (2), LN198; research/licence.md 5). The
    // Credits drawer and the wiki's credits page show it beside the line for the SCP Wiki and its authors.
    { path: "credits/entries/scp-3125", text: "\"SCP-3125\" (\"The Escapee\") by qntm, from the SCP Wiki, page scp-3125, licensed under CC BY-SA 3.0. A fight of Act 3 is based on it.", story: false },
    // A4 r3, the act-one author (LN709: the Grey Man credits There Is No Antimemetics Division; each SCP's name its entry).
    // The act-three author, 2026-12-21 (LN709: SCP-3125 credits it too): the last fight is named beside the Grey Man.
    { path: "credits/entries/antimemetics-division-hub", text: "\"There Is No Antimemetics Division\" by qntm, from the SCP Wiki, page antimemetics-division-hub, licensed under CC BY-SA 3.0. The Grey Man, Act 1's boss, and SCP-3125, in Act 3, are based on it.", story: false },
    // 2026-12-23: the Shop is a vending machine in the corridor, after this entry's (its name as the wiki's list has it).
    { path: "credits/entries/scp-261", text: "\"SCP-261\" (\"Pan-Dimensional Vending\") by Dr Gears, from the SCP Wiki, page scp-261, licensed under CC BY-SA 3.0. The Shop is based on it.", story: false },
    { path: "credits/entries/scp-173", text: "\"SCP-173\" (\"The Sculpture - The Original\") by Moto42, from the SCP Wiki, page scp-173, licensed under CC BY-SA 3.0. Fights of Acts 1, 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-096", text: "\"SCP-096\" (\"The Shy Guy\") by Dr Dan, from the SCP Wiki, page scp-096, licensed under CC BY-SA 3.0. Fights of Acts 1, 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-939", text: "\"SCP-939\" (\"With Many Voices\") by Adam Smascher and EchoFourDelta, from the SCP Wiki, page scp-939, licensed under CC BY-SA 3.0. A boss of Act 1 is based on it.", story: false },
    { path: "credits/entries/scp-2006", text: "\"SCP-2006\" (\"Too Spooky\") by weizhong, from the SCP Wiki, page scp-2006, licensed under CC BY-SA 3.0. A boss of Act 1 is based on it.", story: false },
    { path: "credits/entries/scp-1048", text: "\"SCP-1048\" (\"Builder Bear\") by trennerdios, from the SCP Wiki, page scp-1048, licensed under CC BY-SA 3.0. Fights of Acts 1, 2 and 3 are based on it.", story: false },
    // 2026-12-21, LN709: each famous SCP the game takes is credited as SCP-3125 is, its authors as the research read them
    // (docs/yard/beast/research/entries/entries.json). Act 2's Hard rooms (LN703).
    { path: "credits/entries/scp-914", text: "\"SCP-914\" (\"The Clockworks\") by Dr Gears, from the SCP Wiki, page scp-914, licensed under CC BY-SA 3.0. Fights of Acts 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-049", text: "\"SCP-049\" (\"Plague Doctor\") by Gabriel Jade, rewritten by djkaktus and Gabriel Jade, from the SCP Wiki, page scp-049, licensed under CC BY-SA 3.0. Fights of Acts 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-106", text: "\"SCP-106\" (\"The Old Man\") by Dr Gears, from the SCP Wiki, page scp-106, licensed under CC BY-SA 3.0. Fights of Acts 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-1471", text: "\"SCP-1471\" (\"MalO ver1.0.0\") by LurkD, from the SCP Wiki, page scp-1471, licensed under CC BY-SA 3.0. A boss of Act 2 is based on it.", story: false },
    { path: "credits/entries/scp-3199", text: "\"SCP-3199\" (\"Humans, Refuted\") by bittermixin, from the SCP Wiki, page scp-3199, licensed under CC BY-SA 3.0. A boss of Act 2 is based on it.", story: false },
    // A4 r3, the act-three author (2026-12-21, LN709): Act 3's Hard rooms (LN703, LN738), authors as the research read them.
    { path: "credits/entries/scp-079", text: "\"SCP-079\" (\"Old AI\") by Unknown author, from the SCP Wiki, page scp-079, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    { path: "credits/entries/scp-035", text: "\"SCP-035\" (\"Possessive Mask\") by Kain Pathos Crow, from the SCP Wiki, page scp-035, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    { path: "credits/entries/scp-682", text: "\"SCP-682\" (\"Hard-to-Destroy Reptile\") by Dr Gears and Epic Phail Spy, from the SCP Wiki, page scp-682, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    // 2026-12-24: one of the three ways the Doorman fights at the end (content/act3/ways.ts).
    { path: "credits/entries/scp-2317", text: "\"SCP-2317\" (\"A Door to Another World\") by DrClef, from the SCP Wiki, page scp-2317, licensed under CC BY-SA 3.0. One of the three ways the boss of Act 3 fights is based on it.", story: false },
    { path: "credits/entries/scp-457", text: "\"SCP-457\" (\"Burning Man\") by agatharights, from the SCP Wiki, page scp-457, licensed under CC BY-SA 3.0. One of the three ways the boss of Act 3 fights is based on it.", story: false },
    // 2026-12-24: the numbers that took the places of Act 1 to 3's odd creatures, the soldiers' units, Dr. Gears and D-9341.
    { path: "credits/entries/scp-966", text: "\"SCP-966\" (\"Sleep Killer\") by Enma Ai, from the SCP Wiki, page scp-966, licensed under CC BY-SA 3.0. Fights of Acts 1 and 2 are based on it.", story: false },
    { path: "credits/entries/scp-650", text: "\"SCP-650\" (\"Startling Statue\") by Dr Talson, from the SCP Wiki, page scp-650, licensed under CC BY-SA 3.0. Fights of Act 1 are based on it.", story: false },
    { path: "credits/entries/scp-610", text: "\"SCP-610\" (\"The Flesh that Hates\") by NekoChris, from the SCP Wiki, page scp-610, licensed under CC BY-SA 3.0. Fights of Acts 1 and 2 are based on it.", story: false },
    { path: "credits/entries/scp-738", text: "\"SCP-738\" (\"The Devil's Deal\") by Le Blue Dude, from the SCP Wiki, page scp-738, licensed under CC BY-SA 3.0. Fights of Act 1 are based on it.", story: false },
    { path: "credits/entries/scp-303", text: "\"SCP-303\" (\"The Doorman\") by AJAlkaline, from the SCP Wiki, page scp-303, licensed under CC BY-SA 3.0. Fights of Act 1 are based on it.", story: false },
    { path: "credits/entries/scp-4975", text: "\"SCP-4975\" (\"Time's Up\") by Scented_Shadow, from the SCP Wiki, page scp-4975, licensed under CC BY-SA 3.0. A fight of Act 1 is based on it.", story: false },
    { path: "credits/entries/scp-058", text: "\"SCP-058\" (\"Heart of Darkness\") by Unknown author, from the SCP Wiki, page scp-058, licensed under CC BY-SA 3.0. A fight of Act 2 is based on it, and its line there is the entry's own.", story: false },
    { path: "credits/entries/scp-2521", text: "\"●●|●●●●●|●●|●\" by LurkD, from the SCP Wiki, page scp-2521, licensed under CC BY-SA 3.0. A fight of Act 2 is based on it.", story: false },
    { path: "credits/entries/scp-3008", text: "\"SCP-3008\" (\"A Perfectly Normal, Regular Old IKEA\") by Mortos, from the SCP Wiki, page scp-3008, licensed under CC BY-SA 3.0. A thing of the game that no run meets any more is based on it.", story: false },
    { path: "credits/entries/scp-023", text: "\"SCP-023\" (\"Black Shuck\") by Pig_catapult, from the SCP Wiki, page scp-023, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    { path: "credits/entries/scp-076", text: "\"SCP-076\" (\"Able\") by Kain Pathos Crow, rewritten by DrClef, from the SCP Wiki, page scp-076, licensed under CC BY-SA 3.0. A fight of Act 3 is based on it.", story: false },
    { path: "credits/entries/scp-2662", text: "\"SCP-2662\" (\"cthulhu f'UCK OFF!\") by SoullessSingularity, from the SCP Wiki, page scp-2662, licensed under CC BY-SA 3.0. A fight of Act 3 is based on it.", story: false },
    // 2026-12-24: the small fry of the first hallways. Titles as the wiki's own list has them; the page of SCP-6409 names no
    // authors, and the wiki's list of authors names these two.
    { path: "credits/entries/scp-4743", text: "\"SCP-4743\" (\"A Proud Product of Vandelay Industries\") by DrChandra, from the SCP Wiki, page scp-4743, licensed under CC BY-SA 3.0. Fights of Acts 1, 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-3168", text: "\"SCP-3168\" (\"House Chickens\") by Voct, from the SCP Wiki, page scp-3168, licensed under CC BY-SA 3.0. Fights of Acts 1, 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-3092", text: "\"SCP-3092\" (\"Gorilla Warfare\") by HunkyChunky, from the SCP Wiki, page scp-3092, licensed under CC BY-SA 3.0. Fights of Acts 1, 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-6409", text: "\"SCP-6409\" (\"Sovereign Reign, Memory Lane\") by Boogey_Man23 and Nickthebrick1, from the SCP Wiki, page scp-6409, licensed under CC BY-SA 3.0. A thing of the game that no run meets any more is based on it.", story: false },
    { path: "credits/entries/scp-1779", text: "\"SCP-1779\" (\"Dime Consumers\") by Dexanote, from the SCP Wiki, page scp-1779, licensed under CC BY-SA 3.0. Fights of Acts 1, 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-7598", text: "\"SCP-7598\" (\"Splodey the Penguin\") by daveyoufool, from the SCP Wiki, page scp-7598, licensed under CC BY-SA 3.0. Fights of Act 1 are based on it.", story: false },
    { path: "credits/entries/scp-3198", text: "\"SCP-3198\" (\"Miniature Task Force\") by ChrisAKAPiefish, from the SCP Wiki, page scp-3198, licensed under CC BY-SA 3.0. Fights of Acts 1 and 2 are based on it.", story: false },
    { path: "credits/entries/scp-3586", text: "\"SCP-3586\" (\"Gourmet Gull\") by IAmTheOoga, from the SCP Wiki, page scp-3586, licensed under CC BY-SA 3.0. Fights of Act 2 are based on it.", story: false },
    { path: "credits/entries/scp-4723", text: "\"SCP-4723\" (\"Reservoir Cats\") by JackalRelated, from the SCP Wiki, page scp-4723, licensed under CC BY-SA 3.0. Fights of Act 2 are based on it.", story: false },
    { path: "credits/entries/scp-1661", text: "\"SCP-1661\" (\"Gremlins\") by Adam Henderson, rewritten by S D Locke, from the SCP Wiki, page scp-1661, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    // 2026-12-24: fourteen more, for more of the wiki in the rooms. Titles as the wiki's own list has them; the page of SCP-1568 names
    // no author, and the wiki's list of authors names this one.
    { path: "credits/entries/scp-9192", text: "\"SCP-9192\" (\"A Squonk Hunt\") by UnstableStrafe, from the SCP Wiki, page scp-9192, licensed under CC BY-SA 3.0. Fights of Acts 1 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-1370", text: "\"SCP-1370\" (\"Pesterbot\") by Sorts, from the SCP Wiki, page scp-1370, licensed under CC BY-SA 3.0. Fights of Act 2 are based on it.", story: false },
    { path: "credits/entries/scp-531", text: "\"SCP-531\" (\"Paired Brass Guard Cats\") by BeeDee, from the SCP Wiki, page scp-531, licensed under CC BY-SA 3.0. Fights of Act 2 are based on it.", story: false },
    { path: "credits/entries/scp-2303", text: "\"SCP-2303\" (\"Inkblot\") by TheDesk, from the SCP Wiki, page scp-2303, licensed under CC BY-SA 3.0. Fights of Act 2 are based on it.", story: false },
    { path: "credits/entries/scp-7416", text: "\"SCP-7416\" (\"Lawbert\") by IAmTheOoga, from the SCP Wiki, page scp-7416, licensed under CC BY-SA 3.0. Fights of Act 2 are based on it.", story: false },
    { path: "credits/entries/scp-4384", text: "\"SCP-4384\" (\"Thunderbird\") by Krelavoth and Zyn, from the SCP Wiki, page scp-4384, licensed under CC BY-SA 3.0. Fights of Act 2 are based on it, and so is a trophy.", story: false },
    { path: "credits/entries/scp-9404", text: "\"SCP-9404\" (\"Hidebehind\") by Dino--Draws and Rosyfox2002, from the SCP Wiki, page scp-9404, licensed under CC BY-SA 3.0. Fights of Acts 2 and 3 are based on it.", story: false },
    { path: "credits/entries/scp-8647", text: "\"SCP-8647\" (\"Jailsnake\") by Akumeoy, from the SCP Wiki, page scp-8647, licensed under CC BY-SA 3.0. A fight of Act 2 is based on it.", story: false },
    { path: "credits/entries/scp-7566", text: "\"SCP-7566\" (\"Door Squid\") by Placeholder McD, HarryBlank, nightbellows and Gabriel Kero, from the SCP Wiki, page scp-7566, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    { path: "credits/entries/scp-3097", text: "\"SCP-3097\" (\"A Game Of Fetch\") by Penton, from the SCP Wiki, page scp-3097, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    { path: "credits/entries/scp-1175", text: "\"SCP-1175\" (\"Bovine Icon and Guards\") by ChazzK, from the SCP Wiki, page scp-1175, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    { path: "credits/entries/scp-3579", text: "\"SCP-3579\" (\"Insta-Gator\") by Beeso3, from the SCP Wiki, page scp-3579, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    { path: "credits/entries/scp-3899", text: "\"SCP-3899\" (\"The Night Hauler\") by CadaverCommander, from the SCP Wiki, page scp-3899, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    { path: "credits/entries/scp-1568", text: "\"SCP-1568\" (\"Kingston the Crab\") by Flower on the Wall, from the SCP Wiki, page scp-1568, licensed under CC BY-SA 3.0. Fights of Act 3 are based on it.", story: false },
    // The trophies that are SCPs (2026-12-25; content/relics.ts), titles and authors as the wiki's series lists and its attribution page have them.
    { path: "credits/entries/scp-999", text: "\"SCP-999\" (\"The Tickle Monster\") by ProfSnider, from the SCP Wiki, page scp-999, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-131", text: "\"SCP-131\" (\"The Eye Pods\") by Unknown author, from the SCP Wiki, page scp-131, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-529", text: "\"SCP-529\" (\"Josie the Half-Cat\") by Unknown author, from the SCP Wiki, page scp-529, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-458", text: "\"SCP-458\" (\"The Never-Ending Pizza Box\") by Palhinuk, from the SCP Wiki, page scp-458, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-662", text: "\"SCP-662\" (\"Butler's Hand Bell\") by Rick Revelry, from the SCP Wiki, page scp-662, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-1867", text: "\"SCP-1867\" (\"A Gentleman\") by Djoric, from the SCP Wiki, page scp-1867, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-066", text: "\"SCP-066\" (\"Eric's Toy\") by Unknown author, rewritten by Akumeoy, from the SCP Wiki, page scp-066, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-2295", text: "\"SCP-2295\" (\"The Bear with a Heart of Patchwork\") by K Mota, from the SCP Wiki, page scp-2295, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    // SCP-117's page names no author, and the wiki's list of authors has him as unknown.
    { path: "credits/entries/scp-117", text: "\"SCP-117\" (\"Complete Multitool\") by Unknown author, from the SCP Wiki, page scp-117, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-159", text: "\"SCP-159\" (\"The Perfect Lock\") by regedit, from the SCP Wiki, page scp-159, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-184", text: "\"SCP-184\" (\"The Architect\") by Dr Gears, from the SCP Wiki, page scp-184, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-262", text: "\"SCP-262\" (\"A Coat of Many Arms\") by The Administrator, from the SCP Wiki, page scp-262, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-465", text: "\"SCP-465\" (\"Party in a Box\") by Lumancer, from the SCP Wiki, page scp-465, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-649", text: "\"SCP-649\" (\"Matchbox Full of Winter\") by AsmodeusDark, rewritten by Anonymous and Sirslash47, from the SCP Wiki, page scp-649, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-2980", text: "\"SCP-2980\" (\"Devil's Nightlight\") by djkaktus, from the SCP Wiki, page scp-2980, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-4602", text: "\"SCP-4602\" (\"The Money-ki Neko\") by Mistopheles, from the SCP Wiki, page scp-4602, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/scp-8042", text: "\"SCP-8042\" (\"Certified Platypus Accountant\") by Mister_Toasty, from the SCP Wiki, page scp-8042, licensed under CC BY-SA 3.0. A trophy is based on it.", story: false },
    { path: "credits/entries/task-forces", text: "\"Mobile Task Forces\" by Anonymous and various authors, from the SCP Wiki, page task-forces, licensed under CC BY-SA 3.0. The names of the Mobile Task Forces come from it.", story: false },
    // The one of the ten forces with a page of its own there (looked for 2026-12-24).
    { path: "credits/entries/mtf-theta-90-hub-page", text: "\"MTF Theta-90 Hub Page\" by Mr Carbon, from the SCP Wiki, page mtf-theta-90-hub-page, licensed under CC BY-SA 3.0. The Angle Grinder, in Act 3, comes from it.", story: false },
    { path: "credits/entries/personnel-and-character-dossier", text: "\"Personnel And Character Dossier\" by Staff, from the SCP Wiki, page personnel-and-character-dossier, licensed under CC BY-SA 3.0. Dr. Gears, in Act 2, comes from it.", story: false },
    { path: "credits/game-containment-breach", text: "\"SCP - Containment Breach\" by Joonas Rikkonen, a game, licensed under CC BY-SA 3.0. D-9341, in Act 2, comes from it.", story: false },
  ],
};
