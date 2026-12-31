// What helps: ways to win, what one gets wrong at first, and a line against each boss. All of it is what players met (hands.md,
// told.md, players/notes/) and what the programs in players/ have counted under the rules of 30 December 2026 (next.md, "Fights that bite"); each
// line says where it is from. Whoever changes a rule reads them again.
//
// - A line about cards that go together names two or three of them as an example, and never all: finding out is the player's.
//   Of the clothes and the card that are good for anybody (own.md) no line says what they go with.
// - Numbers are read from the rules. `[c:lawn]` says a thing's name and leads to it.

import type { Hints } from "../../../packages/wiki/src/hints.ts";
import { HERO, PARTNER } from "../content/who.ts";
import { STOPS } from "../content/words.ts";
import { TUNE, inWords } from "../fight/joins.ts";
import { FOLLOW } from "../fight/act4.ts";
import { MONEY_LASTS, PEOPLE } from "../fight/people.ts";
import { LETTER } from "../fight/rules.ts";
import { numbers } from "./numbers.ts";

/** `people`: whom a way begins with, by who they are. */
export type OurHints = Omit<Hints, "ways" | "play"> & { readonly ways: readonly (Hints["ways"][number] & { readonly people: readonly string[] })[] };

export function hints(): OurHints {
  const n = (who: string): number => PEOPLE[who]!.n, { lying } = numbers();
  return {
    ways: [
      // players/bites.ts: of 200 runs on Hard the Senior Partner did most of the hours in 80, the Lawyer in 30.
      { name: "Emails, and somebody who lives on them", lines: ["One of yours writes them, another one hands over more the more of them there are. Yours stay until the fight is over, so every day is worth more than the one before."], cards: ["urgent"], people: ["banker", "lawyer"] },
      // The same count: the Thought Leader in 33.
      { name: "Many people in your row", lines: ["Some hand over more for everybody who sits there. Interns take one seat each and come by a card, and whoever signs counts too."], cards: ["agency"], people: ["poster", "runclub"] },
      // players/table.ts: Fast Track and Employee of the Month save more than nearly any other card.
      { name: "One who is higher up than all the others", lines: ["On step 3 somebody does their whole job three times over. Give your steps to one of yours who does a lot already, and not a step to each."], cards: ["fasttrack", "month"], people: [] },
      // players/table.ts: whoever has others work is worth most in a row.
      { name: "Have the best one work again", lines: ["An Accountability Partner makes whoever sits right before him work once more. So put your best one there, and mind who sits down after them."], cards: ["hotdesk"], people: ["partner"] },
      // players/notes/ways.md: a run built round it wins as often as a mixed one since 30 December 2026.
      { name: "People who outdo each other", lines: ["Whoever outdoes somebody works each time the other one does, in every round of OVERTIME too. Link whoever does most to whoever works most often, and do it on the first day."], cards: ["groupchat", "seating"], people: [] },
      // next.md: 98 of 100 fights end with a night.
      { name: "Save up for one OVERTIME", lines: ["Press END TURN while the room costs you little, and let the cans add up. Then press OVERTIME once: what the room would have done the day after no longer matters if the boss is full."], cards: ["nightshift", "treadmill"], people: [] },
    ],
    mistakes: [
      // F137: pressing the boss turned "113 h left" into WINS.
      "You try to fill everybody in the room. Only the boss counts. Once he is down, press him, and your whole row works for him first.",
      // F86, F92: "the best trick I have found, and no page has told me of it".
      `You let ${HERO} work through the night. Each time costs him patience, and no shrug helps against that. Press him, and he sits down.`,
      // The round of 30 December: whoever knows the game wins more with five to eight people than with four.
      `You take nobody along after a fight. ${inWords(TUNE.certain).replace(/^./, (c) => c.toUpperCase())} of your own people start each fight for nothing, and one more comes up every morning. With six or more you can also choose who suits the room.`,
      // players/notes/act4-hard.md: the day off is what made three of three players win in another way.
      "You build everything round one person. Whoever started a fight has the day off in the next one, and of three people it is the one who did the most. Take a second one along who can carry a fight without the first.",
      // players/notes/act4-hard.md, 7: the Networker and the Newsletter Editor "were the two best people in the act".
      "You pass over somebody because they would hand over nothing today. Whoever writes emails or makes calls is worth what the others in your row make of it, and their note says who that is.",
      // Rules: whoever signs sits down last, and a row works from the left.
      "You leave whoever makes calls at the end of your row. Whoever signs sits down there, and if the one who picks up sits further left, the phones ring until tomorrow. Drag one of them past the other, and the red line shows who picks up today.",
      // F59, and the lesson's fourth step.
      "You press OVERTIME every evening. Whoever has no can left sleeps all of the next day, and the room goes on without them. Save up for a few days, then do it once.",
      // F195, and the great turn on Regular, act 2: +97, +122, +132 "from the order alone".
      "You never press anybody up there. Whoever you press goes first, and the numbers on both buttons change with it. Try one after the other before you end the turn.",
      // The second round of 30 December: "28 coming and no shrug in hand".
      "You only hand over hours. From the second city on a single evening can cost more than all the shrugs you have, so look at what END TURN says of tomorrow and keep one in your hand.",
      // Rules: `again` with nobody before it does nothing.
      "You leave an Accountability Partner in the first place. He makes whoever sits before him work again, and there is nobody. Drag him behind the one who does most.",
      // F96, F144.
      "You win as fast as you can. Only somebody who has signed by then can go on your list. If the room costs you little, one more day may bring you somebody you want.",
      // told.md: "nor did I know that the bus fills the patience up again".
      `You lie down in every bed. It gives back ${lying}% of your patience, and ${PARTNER}'s bus gives you all of it after each city. If you lack little, underline a line of your list.`,
      // next.md: in the last act dollars buy nothing once its sale is behind one.
      `You save your money to the end. After the last ${STOPS.shop.name.toLowerCase()} on your way it buys nothing any more.`,
    ],
    helps: {
      // Counted: he takes four to six days, and is one step higher on each.
      rival: `He does ${n("rival")} more every day than on the day before. Shrug more on the later days, and press OVERTIME on the fourth or fifth.`,
      // fight/rules.ts `besides`: whoever signs a harmless one last has found the answer to him.
      retired: "He does whatever the last one to sign was doing. So mind whom you sign last.",
      founder: `On his ${["", "first", "second", "third"][MONEY_LASTS]} day with money half of his week is about to be free again. His tag says how much. Fill somebody else that day, or all of it.`,
      carwash: "All of them have to be full on the same day. Bring them down evenly, and fill none of them alone.",
      survey: "Answer her yourself. The gnome stands beside the answer that hurts more, and in OVERTIME he answers at once.",
      fund: "He begins again on each day on which one of the seven days of his week gets full. The next one has a red edge, and his note says how many hours it still takes.",
      angel: "Three energy and two cards are a lot for one day, and he wants his hours back every evening from the next one on. Take it on a day that ends the fight. A no is dearer the more people stand around him, for all of them go up a step: send some of them down to you first.",
      father: "He is one step higher every morning, and he has two weeks. Don't spend every can on the first.",
      // players/notes/open-range-hard.md: "I had not expected each single Assistant of mine to count as a name", and one was sent home to save a name. Whoever
      // came from his list does not come back with him (rules.ts `remembers`).
      cameback: `Every name under his letter is ${LETTER} more hours. On the day you let him go, send home whoever of your own list does little for you: that is a name less, and they don't come back with him. After that only those up there count, so clear the room before you fill him again.`,
      // players/notes/act4-hard.md: three of three won with one person pushed up the steps, and his NO is for that one.
      onething: "On a day he says no, two or three who hand over about as much as each other lose you half or a third of it, and one who does it all loses you everything. Hand him all you can before the day that says YOU: no shrug helps, but the less is left of his weeks, the less it costs.",
      // players/notes/careful-hard.md, and next.md: he works also on a day on which his week is full.
      worried: "Everything gets larger on your side too, so say no when it wins you a day, and yes when it only makes his worry larger. Before you fill a week of his look at what END TURN says: the people for the next one come that same evening. Keep your shrugs for it, or leave the week open for a day.",
      // players/notes/careful-hard.md: the one fight in which somebody was afraid.
      // Players of 31 December 2026 (players/notes/rooms.md): the one room that cost every one of four lists something.
      rulekeeper: "He counts how often each of yours works, and nobody else is as dear as one whom others have work again and again. Let two or three do it in place of one, or fill his week before your great turn: then nobody counts.",
      // next.md: they double every morning. And players/notes/rooms.md: whoever pressed them first was never followed.
      assistant: `Every one that is left has another one in the morning. Fill more than half of them today, and there are fewer tomorrow than there were. With fewer than ${FOLLOW} by the evening nobody of yours is followed around.`,
      // players/notes/rooms-r1-b.md: "I put a Promotion on the Brand Coach so the Host would sign that same evening", and calls piled up for whoever slept.
      podcast: "Fill him on the day he comes down, and he has no guest. If you can't, let somebody else hand over the most that day, or let your best one sleep and pile up emails and calls until they wake.",
      // players/notes/rooms-r1-c.md: one energy put Bryce back in front of the Team Lead.
      coach: "Your row will sit the other way round tomorrow. So leave it tonight as it should not be, and in the morning it is right.",
      // players/notes/rooms.md, round 2.
      lobbyist: "He asks for whoever is highest. Give somebody who does little today a step more, and let him take that one: you get the energy for it.",
      // players/notes/late.md: two of three won room after room by one person in one day, before anybody up there had done a thing.
      press: "Nothing is lost by her: what one person does too much of today is there tomorrow evening. If you want it all today, let two or three hand over about as much as each other. What your cards hand over she does not count.",
      kinder: "What she has planned comes whatever you shrug off, and it adds up. Once she signs all of it is off, so fill her on one of the first two days.",
      headofno: `He stops the first ${PEOPLE["headofno"]!.n} hours of each day, and they come back to you. Either hand over next to nothing that day, or so much that they don't matter.`,
      // players/notes/act4-hard.md, and round 1: she was filled last, or not at all.
      recruiter: "Everybody who signs while she is there brings you more Assistants. Fill her first, or fill nobody but the boss.",
      // players/notes/rooms-r1-c.md.
      copyowner: "What he copies is whoever is highest in your row as the morning begins. The copy has a week like anybody up there, and once it is full it works for you.",
      passive: `He hands you ${n("passive")} hours for everybody in your row, and ${HERO} counts. Whoever does nothing for you today can be sent home before you end the turn.`,
      philanthropist: `He takes back whoever is highest in your row, and of several the one furthest to the right. He can't take ${HERO}.`,
      admissions: `She takes whoever is highest in your row, and of several the one furthest to the right. She can't take ${HERO}.`,
      club: "He has two of them work together. Once one of the two has signed, the other one works alone again.",
      mail: "She does little herself. Everybody who is still up there works twice, so sign the others first.",
      investor: "He gives you a good first day, and every day after that is dearer than the one before. Don't wait.",
      twelve: "All of them have to be full on the same day, and there is one more every third day. Bring them down evenly.",
    },
  };
}
