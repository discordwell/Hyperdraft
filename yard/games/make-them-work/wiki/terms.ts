// The words of the game, each marked wherever a card or a page says it. What each means for a newcomer is plain.ts.

import type { GameTerm, GameTerms } from "../../../packages/wiki/src/registry.ts";
import { HERO } from "../content/who.ts";
import { MOVING, NIGHT, TOP } from "../fight/rules.ts";

const word = (id: string, name: string, forms: readonly string[], short: string, ...page: readonly string[]): GameTerm => ({ id, name, kind: "keyword", forms, short, page: [short, ...page], rules: [], makes: [], reads: [] });

/** The game by its name, which is not read as words of its own. */
export const TITLE = "Make Them Work!";

export const terms: GameTerms = {
  game: "make-them-work",
  terms: [
    word("hours", "Hours", ["hours?"], "How much of their week somebody still has free. Whoever has none left works for you.", "Your cards and your row hand hours to somebody in the room. Hours they hand to you cost you as much patience.", "They can't say no to work."),
    word("patience", "Patience", ["[Pp]atience"], "How much more of these people you can take.", "The people in the room cost you some of it at the end of each turn. At 0 you give in, and the run is over."),
    word("shrug", "Shrug", ["[Ss]hrug(?:s|ging)?"], "Keeps that much of what they do off your patience, until your next turn.", "They shrug too: so many of the hours you hand over do not count."),
    word("energy", "Energy", ["energy"], "Pays for the cards you play, and for whoever you relocate. It comes back each turn."),
    word("relocate", "Relocate", ["[Rr]elocat(?:es?|ing)", "[Rr]elocated", "relocation"], `Somebody takes another place in their row. Drag them there: it costs ${MOVING} energy, however far.`, "It goes for your row and for the room, as often as you can pay for it. The boss stays where he is."),
    word("row", "Your row", ["[Yy]our row"], `Everybody who works for you, with ${HERO} at the left to begin with. Each of them works once when you end your turn, from left to right.`),
    word("sign", "Sign", ["[Ss]igns?", "[Ss]igned"], "Somebody whose week is full signs: they sit down in your row, and what they did to you they now do for you."),
    word("boss", "Boss", ["[Bb]oss", "BOSS"], "Has the longest week in the building. When it is full, the fight is won.", "He costs you patience from upstairs too, before he comes down.", "Some buildings have more than one, and some of them come down only on a later day."),
    word("can", "Can", ["an? can", "one more can", "cans"], "A drink that keeps them awake. In OVERTIME somebody works once more for each can they have saved.", "Everybody in your row gets one each morning, and keeps it until they drink it. On the day somebody sits down they have none, and whoever sleeps gets none that morning.", "Where a card speaks of whoever has most cans, and two have as many, it means the one further left."),
    word("overtime", "Overtime", ["[Oo]vertime", "OVERTIME"], "Ends your turn like END TURN, but your row does not stop: each works once more for every can they have.", `First everybody works as on END TURN. After that there are as many rounds as the most cans anybody has who works in it, ${NIGHT} at most, and each of them costs a can. Whoever is out of cans is asleep: nobody can have them work that night, and they sleep through the next day too.`, `${HERO} gets cans like everybody else, but he is never asleep the next day.`),
    word("step", "Step", ["steps?"], "How far up somebody is. On step 2 they do twice as much, on step 3 three times as much.", `Step ${TOP} is the highest. The Team Lead, the Brand Coach and the Chief Efficiency Officer do theirs twice on step 1 already, and once more for each step after it: 2, 3, 4.`, `Where a card speaks of whoever is highest and two of yours are level, it is the one further left. Where the highest goes up a step and is on step ${TOP} already, the next one goes up. ${HERO} only when nobody else is.`),
    word("email", "Email", ["emails?"], "Some people write them, and some people and cards hand over more hours the more there are.", `Yours stay until the fight is over, for ${HERO} never answers one.`),
    word("call", "Call", ["calls?"], "A phone that rings until somebody in your row picks up, overnight too.", "Whoever picks up picks up every phone, and does their whole job once more for each.", "Your row works from left to right, so whoever makes calls has to sit further left than whoever picks up. Otherwise the phones ring until tomorrow."),
    word("outdo", "Outdo", ["outdoes", "outdone", "outdo"], "Whoever outdoes somebody works each time the other one does. A card of yours decides who outdoes whom.", "It lasts until the fight is over. One can only outdo one other, and nobody with the same job: an Intern never outdoes an Intern.", "The Intern does not join in when the Lawyer is only joining in with somebody else, or when it was the Intern who made the Lawyer work. Joining in costs no can, but in OVERTIME nobody joins in who is out of cans.", "With Healthy Competition you choose two: first the one who outdoes, and then whom. With Open Plan and The Seating Plan it is always somebody further left."),
    word("underline", "Underline", ["[Uu]nderlined?"], "Makes that card better, for good. Its name gets a +."),
    word("list", "Your list", ["[Yy]our list"], "All the cards you have, a line each.", "New ones are written under the others in another pen. What you got rid of stays on it, crossed out."),
  ],
};
