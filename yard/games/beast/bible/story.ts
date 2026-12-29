// What is said in the Beast's story between the rooms, what every room is called, and the words of his that belong to no
// fight. `docs/yard/beast/story/synthesis.md` tells the story whole; section numbers here are its own.
//
// Every key here names a role, never the title, the hook or a person's name, so a name changes in one place: people
// are roles (`player`, `villain`, `keeper`, `runner`, `boss-1`), and scenes are act and place. `test/story.test.ts` reads
// the title from the manifest and fails on any key that carries one of its words or a word of a cast member's name.
//
// No line is the narrator's: each is the Beast's or somebody's of the cast. Every line is held to
// docs/yard/harness/WORDS.md: what its speaker would say, in whole sentences, and no line written so that a fact is in it.
//
// A scene's `day` is its row on the floor's plan (6.1): 0 the foot of the stair, 6 the middle room, 10 the last guard
// post, 12 the stair up. A room of the pool stands on its row or above it. Whether it is a Fight or an Unknown room, and who
// is in it, is its piece's (content/act1 to act3). Lockers, Rest and Shop rooms hold no scene.
//
// 2026-12-10, beast LN7, the owner's example, loose, kept as given: "Because like half of his videos are about 'you
// know what happens if I lock this guy in a cage for 100 days.'" The story carries it as the Beast's own count: day
// ninety-nine in the first picture, "Day one" as the last words.
//
// 2026-12-10, beast LN18, the owner's example, loose, built first as given: "You could make it look like a video and
// your protagonist is the beast of [the video site]." The screen is his video as it is watched, and he is its host
// (5.4). The camera is his own, by the rule on his page.
//
// The client draws the next-video mark. The story says one thing about subscribing (LN17), on the yard's speakers.
//
// 2026-12-23, the coordinator, on the owner's inquiry into the story, for every scene here: "no line that is not needed
// to play; a scene is painted whole and clear with the words covered, or there is none". So a room has no way in and no way
// out that is told (2026-12-25): what is said in a room stands in content/room-lines.ts.
//
// 2026-12-12, beast LN196, the owner's direction, kept: "for Act 2 and 3, I want the final boss to be the enemy from
// 'There is no Antimemetics Division.'" The last boss is SCP-3125 as the SCP Wiki's own page writes it (by qntm, CC
// BY-SA 3.0; LN198: names and facts from the wiki's text, never from the 2025 book edition). It is `boss-3`, Act 3's
// boss; the Doorman stays the villain and stays at the gate. Its credit is in `strings`.
//
// 2026-12-12, beast LN197, the owner's direction, kept: "you basically overwhelm it by forcing it to use its
// antimemetic properties on everyone at once by putting it on video and that's the ending. I mean you have to beat it
// obviously". The fight is real and ends with it under a cage; the ending opens with the Beast holding his camera on it
// for everybody watching. (BRIEF 5.170: whoever sees it, it can see; it takes cards, never memories.)

import type { Bible, Line, Scene, Slot, Speaker } from "../../../packages/lint/src/story/types.ts";
import { O5 } from "../content/her-name.ts";

/** The Beast. */
const host = (text: string, more: Pick<Line, "when"> = {}): Line => ({ by: "player", text, ...more });
const say = (by: Speaker, text: string, more: Pick<Line, "when"> = {}): Line => ({ by, text, ...more });

const on = (slot: Slot, day: number) => (key: string, act: number, title: string): Scene => ({ key, act, day, slot, title });
/** One of the rooms an act opens on, one a run. */
const open = on("cold-open", 1);
/** One of the rooms the middle row deals from, one a run: every path runs through it. */
const middle = on("midpoint", 6);
/** One of the rooms the last guard post deals from, as `middle`. */
const post = on("late", 10);
/** One of an act's bosses. No room's title is an entry's title on the wiki. */
const boss = on("boss", 12);
/** A room of the pool, from this row on. */
const room = (key: string, act: number, day: number, title: string): Scene => ({ key, act, day, slot: "pool", title });
/** A Hard room, from this row on: left behind, its thing is at the gate (6.2). */
const hard = (key: string, act: number, day: number, title: string): Scene => ({ key, act, day, slot: "elite", title });

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  { id: "player", name: "the Beast", role: "detective" },
  // 2026-12-21, LN696, the owner: the Doorman is Act 3's boss, in the Porter's place, and the villain all night. LN709: he
  // is our own figure, a tall, formal hotel doorman in livery, with a corridor inside his coat and a door of his own.
  { id: "villain", name: "the Doorman", role: "villain" },
  { id: "keeper", name: "Ruth", role: "ally" },
  // 5.5: the biggest and oldest thing in the Site, and the one that runs from the Beast (LN19).
  { id: "runner", name: "SCP-2662", role: "recurring" },
  // 2026-12-21, beast LN701, the owner: "I would like the Act 1 boss to be the Grey Man (also from there is no
  // anti-memetics division)".
  { id: "boss-1", name: "the Grey Man", role: "boss" },
  // 2026-12-21, LN702, the owner: "The Act 2 boss is still the site director but is renamed O-5". Every line a player reads
  // names her as the owner wants her named (content/her-name.ts).
  { id: "boss-2", name: O5, role: "boss" },
  // LN196: the last boss, the SCP Wiki's entry by qntm. The Site's book gives it a number and no name.
  { id: "boss-3", name: "SCP-3125", role: "boss" },
];

// ---- 7.1 Act 1, the Deep Cells --------------------------------------------------------------------------------------

const act1: Scene[] = [
  // The story told anew (2026-12-25, S/script-2). His words: "More like Beast is locked up and Ruth is researching him (as far
  // as he is concerned he is doing a challenge video and Ruth is just someone he knows)". A run opens on two pictures.
  {
    key: "a1-day-99", act: 1, day: 0, slot: "intro", title: "Ninety-Nine",
    lines: [
      host("Day ninety-nine locked in a top-secret facility! One more day and I win!", { when: "up at the camera in the corner of his cell" }),
      say("keeper", "Win what?", { when: "at the door, with his breakfast" }),
      host("That's Ruth! She works here!"),
    ],
  },
  {
    // The Doorman holds his cell door, everybody runs, and a boot comes down on the chalk he counts his days with. How all the doors came
    // open is seen and not said (2026-12-27): on the page before this one his arm, much too long, pulls the one lever for all of them down
    // behind Ruth's back, and on this one she hangs on it. No keys (BRIEF 5.165).
    key: "a1-open", act: 1, day: 0.5, slot: "call", title: "After You",
    lines: [
      host("Why did you open the doors?"),
      say("villain", "They were shut, sir. After you.", { when: "holding the door of his cell" }),
      host("No, after you!"),
      host("Hey! You can't leave! There's one day left! Everybody back in!"),
    ],
  },
  {
    // After the first room, before the plan of the floor is seen for the first time: it is hers.
    key: "a1-plan", act: 1, day: 1.5, slot: "office", title: "The Plan of the Floor",
    lines: [
      say("keeper", "You put them back."),
      host("They quit! On day ninety-nine!"),
      say("keeper", "There are about sixty more."),
      host("SIXTY people quit?"),
    ],
  },
  {
    // On the way to the middle room, whichever it is: he holds a microphone in her face, and she says who she is (its picture: the same list).
    key: "a1-camera", act: 1, day: 5.5, slot: "office", title: "Say Hi",
    lines: [
      host("Say hi to everybody, Ruth!"),
      // 2026-12-25, BRIEF 5.167, the owner's words: "Ruth, Antimemetics. It's my first day."
      say("keeper", "Ruth, Antimemetics. It's my first day."),
      // 2026-12-25, BRIEF 5.167, the owner's words: "No it isn't. Why do you all say that, anyways?"
      host("No it isn't. Why do you all say that, anyways?"),
      // 2026-12-25, BRIEF 5.167, the owner's words: "Sorry. Inside joke/occupational hazard, I guess."
      say("keeper", "Sorry. Inside joke. Occupational hazard, I guess."),
    ],
  },
  // The first fight, on his own block, before there is a plan to choose on.
  open("a1-first-catcher", 1, "The Runaway"),
  open("a1-first-drains", 1, "The Drains"),
  open("a1-first-wheels", 1, "One White Coat"),
  open("a1-first-gorillas", 1, "No Hard Feelings"),
  middle("a1-mid", 1, "The Night Shift's Lockers"),
  middle("a1-barricade", 1, "The Barricade"),
  middle("a1-crates", 1, "A Thousand Crates"),
  // The Grey Man's own cell, empty of him. Its walls are his old guards' tally of the times they forgot him (LN701), so the
  // drawing's tally marks stand.
  post("a1-late", 1, "Cell Nine"),
  post("a1-third-chair", 1, "Knock, Knock"),
  post("a1-years", 1, "Click, Click"),
  boss("a1-boss", 1, "The Grey Man"),
  // The act's other two (2026-12-24): each stands there, and nobody names it before or after.
  boss("a1-boss-939", 1, "Quiet, Please"),
  boss("a1-boss-2006", 1, "Something New"),
  {
    // Whichever boss it was is in the cage, Ruth sits on the floor with her pen, and he holds out the prize money to
    // SCP-2662, which is stuck in the stairwell.
    key: "a1-close", act: 1, day: 13, slot: "cutscene", title: "Ninety-Nine to Go",
    lines: [
      say("runner", "I'm not joining anything.", { when: "stuck in the stairwell" }),
      host("You haven't heard the prize!"),
      say("runner", "What do I have to do?"),
      host("Nothing! For a hundred days!"),
      say("runner", "...Nothing?"),
    ],
  },
  room("a1-tenant", 1, 2, "The Tenant"),
  room("a1-guards", 1, 2, "House Arrest"),
  room("a1-moths", 1, 2, "D Block"),
  room("a1-drain", 1, 2, "Behind the Shields"),
  // 2026-12-22: the rooms one hand long (content/one-hand.ts), three or four an act. Feeding Time shares the second row with
  // the lift: alone there, it was the first Unknown room of 84 runs in a hundred. Room for One More waits for a fuller deck:
  // on that row nearly half the hands won nothing in it.
  room("a1-feeding", 1, 2, "Feeding Time"),
  room("a1-lift", 1, 2, "The Service Lift"),
  room("a1-coat-rack", 1, 3, "The Coat Rack"),
  room("a1-laundry", 1, 2, "The Laundry"),
  // The small fry's rooms (2026-12-24, as asked for: "some fodder SCPs as well"): lesser-known numbers for the first hallways,
  // credited in `strings` as every number is.
  room("a1-balloons", 1, 2, "Party Leftovers"),
  room("a1-huts", 1, 2, "New Neighbours"),
  room("a1-change", 1, 3, "Loose Change"),
  room("a1-league", 1, 3, "League Night"),
  room("a1-good-time", 1, 3, "Is Now a Good Time?"),
  room("a1-chairs", 1, 3, "The Escort"),
  room("a1-prizes", 1, 3, "The Prize Cupboard"),
  room("a1-lost", 1, 3, "Lost Property"),
  room("a1-showers", 1, 4, "The Showers"),
  room("a1-small-arms", 1, 4, "Small Arms"),
  room("a1-hold-these", 1, 4, "Hold These for Me"),
  room("a1-fire-door", 1, 4, "The Room With No Door"),
  room("a1-padded", 1, 4, "The Padded Cell"),
  room("a1-more", 1, 4, "Room for One More"),
  room("a1-mirror", 1, 5, "The Mirror"),
  room("a1-wish", 1, 5, "One Wish"),
  // The probe's two Hard fights and three rooms where the wiki's examples are played (2026-12-24): no map deals these five.
  hard("a1-isolation", 1, 6, "A Thousand Eyes"),
  hard("a1-monitor", 1, 6, "The Hall Monitor"),
  room("a1-one-prisoner", 1, 2, "One Prisoner"),
  room("a1-three-prisoners", 1, 2, "Three Prisoners"),
  room("a1-two-guards", 1, 2, "Two Guards"),
  room("a1-pair", 1, 7, "Side by Side"),
  // Who got out of a Hard room he walked past (2026-12-25, BRIEF 5.161). A Fight like any other: nobody says that it was seen before.
  room("a1-out-173", 1, 5, "Eyes Front"),
  room("a1-out-096", 1, 8, "The Surprise Party"),
  room("a1-out-1048", 1, 8, "Show and Tell"),
  // 2026-12-21, LN703, the owner: "The elites really should be famous/popular SCPs! Why am I fighting some rando when I
  // could be fighting SCP-173 or 682! Obviously these should scale in power"; LN729, "one elite before the midpoint choke /
  // then 2 after"; LN730, "maybe like 1-2 steps before". So every act has three well-known entries of the SCP Wiki, credited in
  // `strings`, one on row 4 and two on row 7. LN716: "SCP-173 early".
  hard("a1-statue", 1, 4, "Keep Looking"),
  hard("a1-sobbing", 1, 7, "Don't Look"),
  hard("a1-bears", 1, 7, "Bear Hugs"),
  room("a1-gym", 1, 8, "The Gym"),
];

// ---- 7.2 Act 2, the Offices -----------------------------------------------------------------------------------------

const act2: Scene[] = [
  open("a2-first-nets", 2, "Nets"),
  open("a2-first-rats", 2, "Have We Met?"),
  // The Site's rule takes Ruth, because she has been near him, and the cell is the Beast's own. She is held from
  // here to the act's close, which shows: her place behind him is empty, the Rest room's page has her in her cell, and
  // `a2-close` opens it.
  middle("a2-mid", 2, "Held"),
  middle("a2-white-room", 2, "The White Room"),
  middle("a2-quiet", 2, "The Quiet Room"),
  post("a2-late", 2, "The Control Room"),
  post("a2-desk", 2, "Her Desk"),
  post("a2-burned", 2, "Off Its Hinges"),
  post("a2-lab-last", 2, "Heart to Heart"),
  boss("a2-boss", 2, O5),
  // The act's other two (2026-12-24), as Act 1's.
  boss("a2-boss-1471", 2, "In Every Picture"),
  boss("a2-boss-3199", 2, "One Egg Each"),
  {
    // He holds her cell's door open over her, a finger on his lips, and whoever was the boss stands in the cage behind.
    key: "a2-close", act: 2, day: 13, slot: "cutscene", title: "The Only Door",
    lines: [
      host("How's it going?"),
      say("keeper", "I'm not in the challenge."),
      host("Oh! Then I'll let you out!"),
      host("Don't tell the others. They'd all want out.", { when: "whispering, a finger on his lips, the door in his hand" }),
    ],
  },
  {
    // The page after it, once O5 is in the cage: Ruth has the binder open before her.
    key: "a2-close-book", act: 2, day: 13, slot: "cutscene", title: "Held for Observation",
    lines: [
      say("boss-2", "You can't keep me in here."),
      say("keeper", "You've been near him. You're held for observation."),
      say("boss-2", "Says who?"),
      say("keeper", "You did."),
    ],
  },
  {
    // The same in a run that ended on SCP-1471, which stood behind him in every picture he took, and stands in the cage behind the two of them in the one he takes now.
    key: "a2-close-1471", act: 2, day: 13, slot: "cutscene", title: "Only the Old Ones",
    lines: [say("keeper", "SCP-1471 was in every picture you took."), host("Not any more! Smile!")],
  },
  {
    // The same in a run that ended on SCP-3199.
    key: "a2-close-3199", act: 2, day: 13, slot: "cutscene", title: "How Many",
    lines: [say("keeper", "How many of them were there?"), host("One, when I came in!")],
  },
  room("a2-typing", 2, 2, "Surround Sound"),
  room("a2-lunch", 2, 2, "Lunch Break"),
  room("a2-filing", 2, 2, "The Filing Room"),
  room("a2-canteen", 2, 2, "The Canteen"),
  room("a2-lift", 2, 2, "The Goods Lift"),
  room("a2-copies", 2, 2, "Two of Everything"),
  room("a2-meeting", 2, 3, "The Meeting"),
  room("a2-overtime", 2, 3, "Overtime"),
  room("a2-casual", 2, 3, "Casual Friday"),
  // 2026-12-25: six more, for a run meets each SCP once now, but for those of whom there are several (content/canon.ts).
  room("a2-cash", 2, 2, "Petty Cash"),
  room("a2-birthday", 2, 2, "Somebody's Birthday"),
  room("a2-front-desk", 2, 2, "Front Desk"),
  room("a2-waiting", 2, 3, "The Waiting Room"),
  room("a2-hot-desk", 2, 3, "Hot Desk"),
  room("a2-sign-in", 2, 3, "Sign In, Please"),
  // Who got out (2026-12-25), as Act 1's.
  room("a2-out-173", 2, 2, "Stocktaking"),
  room("a2-out-096", 2, 2, "Exit Interview"),
  room("a2-out-1048", 2, 2, "Arts and Crafts"),
  room("a2-out-914", 2, 5, "Returns"),
  room("a2-out-049", 2, 8, "Sick Leave"),
  room("a2-out-106", 2, 8, "Rising Damp"),
  room("a2-lab", 2, 3, "Lab Four"),
  room("a2-post", 2, 3, "The Post Room"),
  // LN198, the lead-up, for the runs that pass its door: the division that visits SCP-3125's room (the wiki's entry).
  room("a2-department", 2, 4, "No Such Department"),
  hard("a2-clockworks", 2, 4, "One to One"),
  hard("a2-surgery", 2, 7, "The Plague Doctor"),
  hard("a2-rot", 2, 7, "Through the Walls"),
];

// ---- 7.3 Act 3, the Way Out -----------------------------------------------------------------------------------------

const act3: Scene[] = [
  {
    // The yard at night in the rain: he stands on a van with a microphone, everybody runs for the gate, and the Doorman holds it.
    key: "a3-open", act: 3, day: 0, slot: "cutscene", title: "The Way Out",
    lines: [
      say("villain", "After you. After you. After you, madam."),
      host("Come back! You can all still win!", { when: "on the yard's loudspeakers" }),
      say("keeper", "They've seen your videos.", { when: "they run faster" }),
    ],
  },
  {
    // On the way to the middle room: from behind, the two of them on the edge of a roof, with a bucket of popcorn.
    key: "a3-roof", act: 3, day: 5.5, slot: "office", title: "On the Roof",
    lines: [
      host("Tomorrow I win! And then I go home!"),
      say("keeper", "Beast..."),
      host("What?"),
      say("keeper", "Nothing. Good luck tomorrow."),
    ],
  },
  // 2026-12-28: the act was The Yard until each of its rooms showed what was kept in it; its name and eleven of its fights' are after the places they stand in now.
  open("a3-first-dogs", 3, "Loose Dogs"),
  open("a3-first-dock", 3, "Too Many Doors"),
  middle("a3-mid", 3, "First One Out"),
  middle("a3-pole", 3, "The Open Box"),
  middle("a3-watchtower", 3, "The Bigger Boat"),
  post("a3-late", 3, "The Queue"),
  post("a3-gatehouse", 3, "The Control Hall"),
  post("a3-extra-dog", 3, "The Extra Dog"),
  // A4 r3, the act-three author (2026-12-21, LN696, LN697): the gate's fight is the Doorman's, in two forms, and then, if the
  // Beast goes on, SCP-3125's room. What is said there is content/act3/script.ts, and so is the owner's scene after the
  // Doorman, `AFTER_THE_DOORMAN`, letter for letter.
  boss("a3-boss", 3, "The Front Gate"),
  {
    // After "Enter with Ruth": the hatch lets one in at a time, and he is wider than one.
    key: "a3-hatch", act: 3, day: 12.4, slot: "cutscene", title: "One at a Time",
    lines: [
      say("keeper", "Breathe in. I'm right behind you."),
      say("keeper", "And if you can see it, it can see you."),
      host("Like a video call!"),
    ],
  },
  {
    // Between the two fights: walls and ceiling are gone, and what he has in the cage is one hand of it.
    key: "a3-all-of-it", act: 3, day: 12.6, slot: "cutscene", title: "All of It",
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
    key: "a3-end", act: 3, day: 13, slot: "ending", title: "Famous",
    lines: [
      host("Everybody, this is SCP-3125! Say hi!", { when: "holding his camera on the cage" }),
      say("boss-3", "Stop looking at me.", { when: "on every screen in the yard" }),
      host("Congratulations! You're famous!"),
    ],
  },
  { key: "a3-end-kept", act: 3, day: 13, slot: "ending", title: "High Five", lines: [host("High five!", { when: "with a limb of it in a cell" })] },
  {
    // After "Take the W": they stroll off, and in the hatch behind them are five dents, pushed out from the inside.
    key: "a3-end-w", act: 3, day: 13, slot: "ending", title: "On Monday",
    lines: [say("keeper", "I'll do that one on Monday."), host("Monday's good!")],
  },
  {
    // Every cell of his block is shut and has somebody in it, and one stands open and empty (2026-12-27). It is his. Nobody says so.
    key: "a3-end-last", act: 3, day: 13.05, slot: "ending", title: "One Left",
    lines: [say("keeper", "There's still one out there.", { when: "her list ticked off, looking up at him" }), host("Where?")],
  },
  {
    key: "a3-end-inside", act: 3, day: 13.1, slot: "ending", title: "After You",
    lines: [say("villain", "After you, sir.", { when: "behind his own bars across the corridor, his arm holding the Beast's door open" }), host("Oh, I'm not going anywhere.")],
  },
  // Later that night, without a word: he looks at the sole of his sneaker, and there is wet grass on it, and a daisy.
  { key: "a3-end-grass", act: 3, day: 13.2, slot: "ending", title: "A Daisy", lines: [] },
  {
    // In the morning, only where an SCP he walked past was never shut in: it is named there (content/act3 `STILL_OUT`).
    key: "a3-end-one-out", act: 3, day: 13.3, slot: "ending", title: "Part Two",
    lines: [say("keeper", "Something is still out there."), host("That's part two!")],
  },
  {
    key: "a3-end-morning", act: 3, day: 13.3, slot: "ending", title: "Day One Hundred",
    lines: [
      say("keeper", "Day one hundred. You did it."),
      host("I went outside. It doesn't count."),
      say("keeper", "Nobody would know."),
      host("You would!"),
    ],
  },
  {
    key: "a3-end-page", act: 3, day: 13.4, slot: "ending", title: "His File",
    lines: [say("keeper", "Subject has returned to his cell. Nobody asked him to.", { when: "writing" })],
  },
  { key: "a3-day-one", act: 3, day: 13.5, slot: "ending", title: "Day One", lines: [host("Day one!", { when: "up at the camera in the corner of his cell" })] },
  room("a3-fence", 3, 2, "The Boathouse"),
  room("a3-parts", 3, 2, "Spare Parts"),
  room("a3-bowls", 3, 2, "Four Bowls"),
  room("a3-kept", 3, 2, "Personal Effects"),
  room("a3-floodlights", 3, 3, "Speed Check"),
  room("a3-assembly", 3, 3, "Some Assembly Required"),
  room("a3-kennels", 3, 3, "The Kennels"),
  // 2026-12-25: four more, of whom there are several.
  room("a3-parking", 3, 2, "Visitor Parking"),
  room("a3-marquee", 3, 2, "Low Tide"),
  room("a3-cash", 3, 3, "Coins Only"),
  room("a3-raining", 3, 3, "It's Been Raining"),
  // Who got out (2026-12-25), as Act 1's.
  room("a3-out-173", 3, 2, "Not Where I Left It"),
  room("a3-out-096", 3, 2, "No Photographs"),
  room("a3-out-1048", 3, 2, "Jumble Sale"),
  room("a3-out-914", 3, 2, "Part Exchange"),
  room("a3-out-049", 3, 2, "House Call"),
  room("a3-out-106", 3, 2, "Underpass Closed"),
  room("a3-out-079", 3, 5, "Low Battery"),
  room("a3-out-035", 3, 8, "Dress Rehearsal"),
  room("a3-out-682", 3, 8, "Walkies"),
  // 2026-12-22: from the third row, where Left at the Gate was: a kind of room he has not met comes first, and on the second
  // row that made the van Act 3's first Unknown room in half the runs.
  room("a3-more", 3, 3, "The Last Wagon"),
  room("a3-storm-drains", 3, 3, "The Storm Drains"),
  hard("a3-machine-room", 3, 4, "The Machine Room"),
  // A4, the act-three author (2026-12-19; ask G2-act3-unknown): on row 2, so that the plan's Unknown rooms, which stand from
  // row 2, have a room of Act 3 from there.
  room("a3-radio", 3, 2, "The Crossroads"),
  hard("a3-mask", 3, 7, "The Mask"),
  // LN716: SCP-682 late.
  hard("a3-reptile", 3, 7, "Hard to Destroy"),
];

export const story: Pick<Bible, "cast" | "scenes" | "strings"> = {
  cast,
  scenes: [...act1, ...act2, ...act3],
  strings: [
    // 8: the loss. One picture, the report and one line; the joke turns on him here and nowhere else.
    // Act 2, the Rest page while Ruth is held: he has her binder, upside down.
    { path: "rest/reading", text: "\"Subject is loud and cannot be reasoned with.\" Who's Subject?", story: true },
    { path: "loss/report", text: "SCP-9538 is back in its cell.", story: true },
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
    { path: "credits/entries/scp-1507", text: "\"SCP-1507\" (\"Pink Flamingos\") by an unknown author, rewritten by Rex Atlas, from the SCP Wiki, page scp-1507, licensed under CC BY-SA 3.0. Fights of Acts 1 and 2 are based on it.", story: false },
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
