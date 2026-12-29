// What is said in the rooms, over the figures (the coordinator's script of 2026-12-25; until then a fight said nothing but
// a boss's one line). An exchange is told once on a device, beside his cards, which never wait for it (client/room-says.tsx);
// what is said as the last door shuts holds the room as it was won, and a press goes on.

import type { EnemyId } from "../../../packages/core/src/index.ts";
import { foeId as one } from "./act1/index.ts";
import { foeId as two } from "./act2/index.ts";
import { foeId as three } from "./act3/index.ts";
import { O5 } from "./her-name.ts";

/** Who says a line: him, Ruth, somebody on the Site's loudspeakers, or a thing of the room. */
export type Voice = "player" | "keeper" | { readonly loud: string } | { readonly thing: EnemyId; /** All there are of its kind, at once. */ readonly all?: true };
export type RoomLine = { readonly by: Voice; readonly text: string };
/**
 * When an exchange is said. `in`: as the first hand is dealt. `comes`: when the thing that says its first line has come in
 * later. `shut`, `changed` and `helped`: the first door is shut on the Doorman, he has let himself out changed, and his help
 * is in. `won`: the last door is shut. `dark`: a boss's name has gone dark, the same in every room (`NAME_DARK`).
 */
export type Moment = "in" | "dark" | "comes" | "shut" | "changed" | "helped" | "won";
export type RoomLines = Readonly<Partial<Record<Moment, readonly RoomLine[]>>>;

const he = (text: string): RoomLine => ({ by: "player", text });
const ruth = (text: string): RoomLine => ({ by: "keeper", text });
const loud = (text: string): RoomLine => ({ by: { loud: O5 }, text });
const it = (thing: EnemyId, text: string, all?: true): RoomLine => ({ by: { thing, ...(all === undefined ? {} : { all }) }, text });

const GUARD = one("guard"), SHIELD = one("hands"), RESEARCHER = two("chair");
const GREY = one("grey"), DOG = one("scp_939"), JUMPS = one("scp_2006"), GORILLA = one("gorilla");
const DIRECTOR = two("director"), DOCTOR = two("scp_049");
const COMPUTER = three("scp_079"), MASK = three("scp_035"), REPTILE = three("scp_682");
const DOORMAN = three("gate_one");

/** Once the last fight before the stairs is won, whichever it was. */
const SIGNS: RoomLines = { won: [he("What do you keep writing down?"), ruth("What you do."), he("Like a fan page!"), ruth("Like a containment file."), he("Can I sign it?")] };
/** The second act's first room, on the loudspeakers. */
const OUT: RoomLines = { in: [loud("SCP-9538 is out of his cell. I want everybody back where they belong, and him first."), he("She's good at this!")] };
/** Its middle room: they lead Ruth off as it is won. */
const HELD: RoomLines = {
  in: [loud("Anybody who has been near SCP-9538 is to be held for observation."), ruth("That's me."), he("Ruth! You're in the challenge!")],
  won: [he("Day one, Ruth! You can do it!")],
};
/** Once its last fight before the boss is won: he has her binder. */
const READS: RoomLines = { won: [he("\u201cSubject put six more of them back. Nobody asked him to.\u201d I like Subject!")] };

/** The Doorman's fight, with what stands there by the way he fights it. */
const gate = (...helped: readonly RoomLine[]): RoomLines => ({
  in: [it(DOORMAN, "There you are, sir. I've been holding it for you."), he("All night? Your arm must be killing you!"), it(DOORMAN, "One gets used to it, sir.")],
  shut: [he("There. Put your feet up.")],
  changed: [he("So you're free tomorrow!")],
  helped,
  won: [it(DOORMAN, "You could have left at any time, sir."), he("And lose?")],
});

/** The first time a boss's name goes dark over the door (mechanics/cage/off-air.ts), whoever it is. The coordinator's words, 2026-12-28. */
export const NAME_DARK: readonly RoomLine[] = [he("You're off the air! Sit this one out!")];

/** By a room's key, its case id without the pack's prefix. */
export const ROOM_LINES: Readonly<Record<string, RoomLines>> = {
  // Act 1.
  catcher: { in: [it(one("moth"), "Run! There's a house after me!"), he("How big?"), it(one("moth"), "Two bedrooms!")] },
  drains: { comes: [it(one("guard"), "I wasn't asleep."), he("You were snoring!")] },
  // Why somebody of the Foundation stands beside an SCP is seen in the room and never said (2026-12-27, the owner: "invisible lore"
  // that doesn't "force the lore onto the player"). So this line, The Wish's, The Meeting's and The Open Box's are jokes and no reasons.
  guards: { in: [it(GUARD, "It thinks I'm its mother.")] },
  wish: { in: [it(SHIELD, "I read most of it.")] },
  wheels: { in: [he("Hi, Doctor! Your legs just growled at me!")] },
  gorillas: { in: [it(GORILLA, "This is a revolution!"), he("I love it! Who's in charge?"), it(GORILLA, "I am.", true)] },
  cell_nine: SIGNS,
  third_chair: SIGNS,
  years: SIGNS,
  boss: {
    in: [it(GREY, "Don't mind me."), he("Okay!"), ruth("No. Mind him.")],
    won: [it(GREY, "I was never here."), ruth("I've been after him for six years."), he("He was right there!")],
  },
  boss_939: {
    in: [it(DOG, "It's my first day."), he("No it isn't!"), ruth("That wasn't me. Don't talk.")],
    won: [he("Can I talk now?"), ruth("You never stopped.")],
  },
  boss_2006: {
    in: [it(JUMPS, "FEAR ME, MORTAL!"), he("Do it again!"), ruth("Scream."), he("Why?"), ruth("Just scream."), he("AAAAAH!")],
    won: [it(JUMPS, "I got you pretty good, didn't I?"), he("That's not going in the video.")],
  },
  // Act 2.
  a2_nets: OUT,
  a2_rats: OUT,
  a2_meeting: { in: [he("Hi, kitty!"), it(RESEARCHER, "That is the auditor.")] },
  a2_mid: HELD,
  a2_white_room: HELD,
  a2_quiet_room: HELD,
  a2_late: READS,
  a2_desk: READS,
  a2_burned: READS,
  a2_lab_last: READS,
  a2_boss: {
    in: [he(`Hi, ${O5}!`), it(DIRECTOR, "That name is classified."), he("You subscribed with it!")],
    won: [he(`Congratulations, ${O5}! You've won a hundred days in a cell!`), it(DIRECTOR, "I don't want it.")],
  },
  a2_boss_1471: { in: [he("Who's that behind me? Come closer, you're out of focus!")] },
  a2_boss_3199: { in: [he("Excuse me. Is this your egg?")] },
  // Act 3.
  a3_dogs: { in: [ruth("Whatever you do, don't throw anything."), he("FETCH!")] },
  // Three of the Yard's places lie outdoors, each in a season of its own: the Foundation hands them out (2026-12-29).
  a3_parking: { in: [he("It's lovely out here!"), ruth("Visitors get the summer.")] },
  a3_first_out: { in: [he("It snowed!"), ruth("Staff get the winter.")] },
  a3_extra_dog: { in: [ruth("It's always October here. The dogs liked it."), he("Good dogs!"), ruth("One of them isn't bronze.")] },
  a3_dock: { in: [ruth("There's nothing behind that door."), he("Then who's that?")] },
  a3_pole: { in: [it(three("hands"), "He's on our side."), he("Does he know?")] },
  a3_gate: gate(ruth("You told me that was everybody."), he("They looked busy!")),
  a3_gate_chains: gate(ruth("It's all right. It's on seven chains."), he("I can see one.")),
  a3_gate_fire: gate(he("Sir! You're on fire!"), ruth("He knows.")),
  // 2026-12-27, the owner on whoever sees SCP-3125 whole: "Not for you, … you're built different!" It is seen whole once, as ENTER goes down
  // (client/script-stage.tsx `SeenWhole`).
  a3_last: { in: [ruth("Whoever sees all of it dies."), he("I'm built different.")] },
  // The famous ones.
  room_173: { in: [ruth("Keep looking at it. Don't blink."), he("What happens if I blink?"), ruth("You won't have time to ask.")] },
  room_096: { in: [ruth("Don't film its face. It kills anybody who sees it."), he("How many viewers have we got?"), ruth("Turn it off.")] },
  room_1048: { in: [he("Aww! It's making more of them!"), ruth("Out of ears."), he("Can I have one?"), ruth("No.")] },
  a2_clockworks: { in: [he("Great costumes! Is that meant to be me?")] },
  a2_surgery: { in: [it(DOCTOR, "The Pestilence. I can smell it on you."), he("That's the hoodie. It's day ninety-nine.")] },
  // Before the middle room alone: after it she is held, and nobody speaks for her (room-says.tsx).
  a2_rot: { in: [ruth("I put out a wet floor sign."), he("Did it help?"), ruth("He came up through it.")] },
  a3_machine_room: { in: [he("Have you seen my videos?"), it(COMPUTER, "Insult. Deletion of unwanted file.")] },
  a3_mask: { in: [it(MASK, "What a magnificent body. May I borrow it?"), he("Sorry! I'm using it.")] },
  a3_reptile: {
    in: [ruth("There's a list of everything we've tried on it."), he("What worked?"), ruth("It's not that kind of list.")],
    won: [it(REPTILE, "Disgusting."), he("He writes that under every video!")],
  },
};
