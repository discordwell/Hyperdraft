// The questions a player asks of Put It Down that a page's lines leave to be worked out, how one thing meets another most of all, each with its
// answer in one line (packages/wiki/src/registry.ts `Question`), by the page it stands on (pages.ts `ask.pages`), the likeliest first. In the
// game's RULES and on the wiki's own page they stand under that page's lines, and the ask box gives the answer to one asked in other words.
//
// - Play an answer before you write it, and read those of a rule again when you change the rule: no test does it for you.
// - An answer is whole without the page round it, and opens with "Yes" or "No" where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them.
// - "You" is the player, "he" and "she" with an end are the two movers. Every name and number is read from where the rules read it.
// - Nothing here loads content/index.ts: that file hands out the wiki's pages, and the two would wait for each other. What both need is in
//   ../content/house.ts.
// - The wiki has no page for the open door, the stairs, the clock and the run: what is asked of them stands on The building (`u:map`).

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { EVENTS } from "../content/events.ts";
import { BOOK, HITS } from "../content/house.ts";
import { FLOORS, TO_AN_ACT } from "../content/says.ts";
import { GROUP_NAMES, STOPS, words } from "../content/words.ts";
import { BOX, BUMP, CLINGS, type Count, MID, OWN, PLACES, PLAYS, TIRE } from "../fight/beam.ts";
import { KEPT } from "../fight/cards.ts";
import { BREATH, comesTo, makes, wants } from "../fight/door.ts";
import { CAGE, CORNER, KINDS, MOST, NOON, RISES, TAKES, TRIPS, UPPER, WET, tiredOn } from "../fight/foes.ts";

/** The most keys a hand holds: ../fight/door.ts `drawCards`, which gives it no name. */
export const HAND = 9;

// ---- the numbers, as the rules have them ---------------------------------------------------------------------------------------------------------------

/** How much more the widow's playing makes them want it on a floor of the afternoon, on Regular as on Hard (`loud` in ../fight/door.ts). */
const loud = (floor: number, by = 1): number => Math.round(PLAYS * HITS.hard * wants(floor, true) * by);
/** The same in words, for each place that says it: in the morning it is one number for every floor. */
export const PLAYED = `${PLAYS} more, in the afternoon ${loud(NOON)} to ${loud(2 * TO_AN_ACT - 1, CORNER.want)}`;

/** A number in a key's words: of the verb that does it, by its name there. */
function num(id: string, v: string, of = "n", level = 0): number {
  const n = (words.face(id, level).does as readonly { readonly v: string; readonly [k: string]: unknown }[]).find((u) => u.v === v)?.[of];
  if (typeof n !== "number") throw new Error(`wiki/questions.ts: ${id} has no ${of} of ${v}`);
  return n;
}
/** The number of a thing on the lid. */
function lidNum(id: keyof typeof ARTIFACTS): number {
  const [use] = (ARTIFACTS[id] as { readonly always?: readonly { readonly n?: number }[] }).always ?? [];
  if (use?.n === undefined) throw new Error(`wiki/questions.ts: ${id} has no number`);
  return use.n;
}
/** What an offer on the stairs takes. */
const takes = (event: string, choice: string): number => Math.abs((EVENTS[event]!.choices.find((c) => c.id === choice)!.price[0] as { readonly n: number }).n);
/** A key, a thing or somebody on the stairs, by name. */
const name = (id: string): string => words.name(id);
const weighs = (id: string): number => KINDS[id]!.weight;
const places = (n: number): string => (n === 1 ? "1 place" : `${n} places`);
const listed = (xs: readonly string[]): string => `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`;
/** The keys that do this: the one a run begins with first, then all the others but `last`. */
const keysThat = (what: Count, first: string, last?: string): string => {
  const ids = KEPT.filter((id) => makes(id, 0).includes(what));
  if (!ids.includes(first)) throw new Error(`wiki/questions.ts: ${first} is none of the keys with ${what}`);
  return listed([first, ...ids.filter((id) => id !== first && id !== last)].map(name));
};
/** The keys that count the whole deck. */
export const DECK = KEPT.filter((id) => comesTo(id, 0, []) !== null);

const SHOVE = { far: num("shove", "push"), each: num("shove", "push", "push"), tuned: num("shove", "push", "push", 1) }, WAX = num("wax", "soap"), PLAY = num("play", "chorus"), SIT = 3;
const HUM = num("hum", "chorus"), ENCORE = { once: num("encore", "chorus"), each: num("encore", "chorus", "each") }, BEATS = 1 + lidNum("cage");
/** How many keys less one draws with the music stand. */
const LESS = ARTIFACTS.stand.always[0].less;
/** How many different things there are to be offered. */
const PLAIN = Object.values(ARTIFACTS).filter((a) => a.tier === "plain").length;
/** The rungs there are after the Lent Watch. */
const LEAST = BOOK.rungs - takes("soup", "watch");
/** How often one more gets out of the cage. */
const OUT = `${RISES.hard === 1 ? "every turn" : `every ${RISES.hard} turns`}, on Regular every ${RISES.regular} turns`;

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- a turn ----------------------------------------------------------------------------------------------------------------------------------------
  "u:fight": [
    { id: "a-new-one-comes", q: "I sent somebody home, so why is there a new one on the piano?", a: "From the second floor on, more people wait behind the doors: they are the small figures under the bar. Each time somebody goes home, the next one gets on when the turn ends. You win the floor when the last of them has gone home too.", also: ["where do the extra enemies come from", "who are the little figures under the bar", "why does the fight not end when they are all gone"] },
    { id: "winning-pull-is-free", q: "Do I pay for the pull that sends the last one home?", a: "No. Everywhere but at the lift you win with nobody left on the piano and nobody behind the doors, however low the end hangs. If somebody still waits behind the doors, the turn goes on, and you pay for the pull when it ends.", also: ["do I lose rungs for the pull that sends the last one home", "does the winning throw cost me hearts", "do I still have to lift it when everybody is gone", "can I pull all the way down if it wins the floor", "do I lose rungs when the fight is already won", "is a steep pull free if it wins the floor"] },
    { id: "numbers-are-exact", q: "Are the numbers I see before I let go exactly what will happen?", a: "Yes. There is no luck in a throw or at the end of a turn. What you see over their heads and on END TURN is what will happen.", also: ["is the preview always right", "is there any luck in a throw", "can I trust the number on END TURN"] },
    { id: "sign-kept", q: "If I shove somebody, does he still do what the sign over his head says?", a: `Yes. A shove changes where he stands, and so at which end he does it, not what he does. ${name("quiet")} stops everybody who is on the piano for one turn.`, also: ["can I make them change their mind by pushing them", "does their next move change when I shove them", "how do I stop them from doing what they're about to do"] },
    { id: "more-come", q: "Do more people come if I take too many turns?", a: `No. The next one comes out of the doors only when somebody goes home, however long you take. From floor ${UPPER + 1} on, where the stairs say ${STOPS.hard.name}, one more of them gets on as the first turn ends, and after that it is the same. At the lift it is different. In ${GROUP_NAMES["lift"]} one more gets out every turn, in ${GROUP_NAMES["step"]} ${OUT}, until there are ${MOST} of them.`, also: ["does waiting bring more enemies", "is there an end to the people who come out of the doors", "do they come faster if I wait"] },
    { id: "page-closed", q: "If I close the page in the middle of a fight, is it lost?", a: "No. The game saves after everything you do, and CONTINUE takes you back to the same turn of the same fight.", also: ["is my game saved", "can I go on later", "does reloading start the floor again"] },
  ],
  "u:key": [
    { id: "keys-after-the-pull", q: "Can I still play keys after I have pulled?", a: "Yes. The turn ends only when you press END TURN. After a pull you can go on playing keys as long as you have black keys to pay for them.", also: ["does my turn end when I tilt the piano", "can I play cards after the throw", "can I use Brace after I pulled too far"] },
    { id: "whose-black-keys", q: "I have black keys left. Why can't I play this one?", a: "They are the other one's. He pays for his keys and she pays for hers, and neither can pay for the other. The black keys at the left of a key are what it costs him, those at the right what it costs her.", also: ["can he pay for her keys", "not enough energy but I have two left", "why is my card greyed out"] },
    { id: "same-key-dearer", q: "Why does my Hum Along cost 1 now?", a: "You have played it this turn already. When a key comes back into your hand in the same turn, it costs 1 more for each time you played it.", also: ["my free card costs something now", "the same key came back and got more expensive", "can I play the same key twice in a turn"] },
    { id: "hand-full", q: "What happens if I draw when my hand is full?", a: `You hold ${HAND} keys at most. What you would draw beyond that stays on the pile, so you lose no key.`, also: ["how many keys can I hold", "is a key lost when there is no room in my hand", "why did I draw fewer keys than it said"] },
  ],
  "u:afternoon": [
    { id: "let-sleep", q: "How do I send a sleeper home without waking him?", a: "With music. It takes it off him and he sleeps on, and at 0 he goes home. Or with one throw that takes all of it off him: he goes before he could be cross.", also: ["does music wake them up", "what wakes a sleeper", "should I leave the sleeping one alone"] },
    { id: "sleepers-last", q: "Can I leave the sleepers for last?", a: "Yes. They do nothing as long as they sleep, you only carry them. When nobody else is left on the floor they wake by themselves and want no more than before.", also: ["do they wake up on their own", "what happens when only sleepers are left", "is a sleeper dangerous"] },
    { id: "wet-rope", q: `Why does he slide where it hardly slopes?`, a: `The stairs are wet on floors ${WET + 1} to ${2 * TO_AN_ACT - 1}, and everybody lets go one rung sooner. Somebody who slides from 1 on anyway still needs a slope of 1.`, also: ["what does the drop beside the number mean", "why do they all fall off so easily", "what do wet stairs do"] },
    { id: "corner-both", q: "Do both ends have to go down in the same turn at the corner?", a: "No. The disc beside an end stays lit until the other end has been down too, however many turns that takes. An end you only try and take up again doesn't count.", also: ["what are the discs beside the ladders", "how do I get round the corner", "how does the piano come round"] },
    { id: "corner-low", q: "Do I pay for the end that hangs low at the corner?", a: `No. The ${CORNER.awry} rungs it hangs lower by itself cost nothing, the next flight carries it. You pay for what you pull it down further, as everywhere.`, also: ["why is it never level at the corner", "does the corner cost rungs every turn"] },
    { id: "corner-home", q: "Do I win the corner by sending everybody home?", a: `Yes, or by bringing the piano round, whichever comes first. ${CORNER.takes.hard} bits and it is round, on Regular ${CORNER.takes.regular}.`, also: ["how do I beat the second boss", "what does the sign at the corner count", "how do I beat floor 26"] },
  ],
  "u:undo": [
    { id: "undo-turn", q: "Can I take back END TURN?", a: "On Regular yes, and the turns before it too, back to where the fight began. On Hard no: there UNDO stops as soon as you have seen something new, such as the keys you draw after END TURN.", also: ["how far back can I undo", "why can't I undo any more", "why can't I undo on Hard after I drew a card", "does undo go back over a whole fight on Regular", "can I undo the last turn"] },
    { id: "undo-lost", q: "Can I undo after I have lost the run?", a: "On Regular yes: UNDO on the last page takes back the END TURN that broke your last rung. On Hard the run is over.", also: ["can I take back the turn that killed me", "is the run over for good when the last rung breaks", "can I go back a turn after it stays here"] },
    { id: "undo-bought", q: "Can I take back something I bought or a key I took?", a: "Yes. On Regular until you choose the next door, on Hard until you see something new, such as the next fight.", also: ["can I undo in the shop", "can I undo tuning the wrong key", "I took the wrong card, can I go back", "can I undo a choice on the stairs"] },
  ],
  "t:end": [
    { id: "pull-further", q: "I let go too early. Can I pull the end down further?", a: "Yes, as long as that pull moved nobody and no crate. Once somebody or a crate has slid, it was your throw for this turn, and UNDO takes it back.", also: ["why can't I drag the end any more", "I tilted a little and now it is stuck", "can I tilt twice in one turn", "only a crate rolled off, was that my throw"] },
    { id: "pay-last-only", q: "If I throw twice, do I pay for the first pull too?", a: "No. You pay only for how low an end hangs when the turn ends. A key that lets you throw once more takes the first end up again for nothing.", also: ["if I throw twice in one turn, do I pay for both pulls", "does Foot Against It cancel what the first throw costs", "why did the loss on END TURN go away after my second throw", "does the first tilt cost hearts if I tilt again", "END TURN says I lose rungs but I still have a throw", "where did the lost rungs go after Get On Then"] },
    { id: "broken-rungs-and-the-pull", q: "Can I still pull an end all the way down when rungs are broken?", a: "Yes. However many rungs are broken, an end goes down as far as before, and they slide just as hard.", also: ["do broken rungs stop me from tilting", "does losing hearts make my pull weaker", "can a hurt mover still tip it as far"] },
  ],

  // ---- what weighs, and the rungs --------------------------------------------------------------------------------------------------------------------
  "t:weight": [
    { id: "fallen-weigh", q: "Why did rungs break when I had thrown everybody off the piano?", a: "Whoever fell is back before the two ends are weighed. So all of them weigh, the piano weighs too, and each rung an end hangs low comes on top. You see it under each end before you press END TURN.", also: ["I sent them all flying and still lost hearts", "why did I lose health with nobody on the piano", "do people on the floor still weigh something", "nobody stands at her end, so why is there weight on it", "why are there squares under an empty end"] },
    { id: "new-one-weighs", q: "Does a new one from behind the doors weigh on us in the turn he comes?", a: "Yes. When the turn ends he gets on first, and then both ends are weighed with him on it.", also: ["I sent him home and still lost a heart", "does the next enemy count for weight right away", "everybody was home, why did a rung break"] },
    { id: "piano-grows-heavier", q: "I do the same every turn, so why does it cost more rungs now?", a: `The piano grows heavier: after every ${TIRE} turns it weighs 1 more on each end, for as long as the fight lasts. The black square with +1 in the middle shows when. The next fight begins with ${OWN} on each end again, with ${OWN + 1} from floor ${UPPER + 1} on, and after the lift with ${OWN + tiredOn(NOON, false, false)}, on Hard ${OWN + tiredOn(NOON, true, false)}.`, also: ["what is the +1 with the black square in the middle", "why does the piano get heavier", "does the piano ever stop getting heavier", "what happens in a really long fight", "does the piano get lighter again on the next floor", "can I just wait"] },
    { id: "middle-weighs", q: `If I play ${name("middle")}, do they all weigh nothing?`, a: "No. Only one of them weighs nothing, the one on the middle seat. The others sit beside him, and each weighs on the end he is nearer to.", also: ["if I put everybody in the middle, do they weigh nothing", "they all sit in the middle, why is there still weight on both ends", "does On Three take all the weight off the ends", "who weighs nothing in the middle"] },
    { id: "heavy-hits-no-harder", q: "Does somebody heavy hit harder?", a: `No. A hit is the places he came times the slope, however heavy he is. His weight counts only when you have to carry him, and for the squares of the lift. Only ${name("heavier")} changes that: from then on a hit counts as many times as the one who hits weighs.`, also: ["does weight do more damage", "should I wait until the man with his lunch is heavy", "does a heavier one take more off the one he falls on"] },
  ],
  "t:strength": [
    { id: "strength-not-shared", q: "Why did a rung break at her end when he had strength to spare?", a: `He carries his end and she carries hers. What he has to spare is no help to her, unless you play ${name("gotit")}.`, also: ["can he help her carry", "only half his dots are used, why did I lose health", "do they share their strength"] },
  ],
  "t:rung": [
    { id: "rungs-between", q: "Do I get rungs back after a fight?", a: `No. What broke stays broken on the next floor. Where nobody is home you mend ${BOOK.rest.rungs} rungs in ${BOOK.rest.minutes} minutes, some people on the stairs mend a few, and the ${name("thermos")} mends ${ARTIFACTS.thermos.when[0].does[0].n} after each fight. Only after the lift the two sit down, and what was broken is whole again, on Hard three rungs of four.`, also: ["do I heal between fights", "does the next floor start with full rungs", "how do I heal", "where can I mend rungs before the lift"] },
    { id: "last-rung", q: "Can I lose the run by breaking my own rungs?", a: "No. A key never breaks your last rung, and the rest of the key still happens. Only weight that nobody carries breaks that one.", also: ["can Never Mind My Back kill me", "can I play Just for a Second with one rung left", "what if I have only one rung left", "is it safe to break a rung", "can All You've Got lose me the run"] },
    { id: "rung-for-good", q: "Can I get back a rung I lost for good?", a: `No. After ${name("watch")} you have ${LEAST} rungs at most for the rest of the run, however often you rest. No run ever has more than ${BOOK.rungs}, and the next one begins with all of them.`, also: ["does resting bring back the rung from the soup", "is for good only for this run", "can I get more rungs than 16"] },
  ],

  // ---- throws and hits -------------------------------------------------------------------------------------------------------------------------------
  "t:slide": [
    { id: "fallen-and-back", q: "I threw him off, so why is he back on the piano?", a: "Falling off sends nobody home. He goes home when the number over his head is at 0, and until then he is back when the turn ends.", also: ["why do they keep coming back", "he fell off but he is not dead", "do I have to knock them off more than once"] },
    { id: "falling-is-a-place", q: "Does falling off the end count as one more place?", a: `Yes. From right beside an end it is 1 place, from the middle seat ${MID + 1}, and from the other end ${PLACES}. The sum over his head is those places times the slope: ${PLACES} × 4 is the whole lid at a slope of 4.`, also: ["why does it say 8 × 4 when I count only 7 places", "how are the places counted", "what does 9 × 4 over his head mean"] },
    { id: "who-goes-first", q: "Who runs into whom when I pull?", a: "Crates go first, then whoever is nearest to the low end, then the next one. So the first one has fallen off before the next one comes, and that one falls on him. On the lid they run into whoever holds on.", also: ["who slides first", "in what order do they slide", "why did the boy not hit the widow"] },
    { id: "hit-lets-go", q: "If he was hit in the first throw, is he still loose for the second?", a: `No. Whoever is run into lets go for that one throw, and in the next he holds on again. With ${name("startle")} he lets go for the whole turn.`, also: ["does he hold on again after he was hit", "how long does somebody let go when he is run into", "does being hit work like Boo for the whole turn"] },
  ],
  "t:hit": [
    { id: "fell-on-nobody", q: "Why did he hit nobody when he fell off?", a: "Nobody stood on the floor at that end yet. The next one who falls off there falls on him, and both of them lose the same.", also: ["he fell off and nobody else lost anything", "how do I make them fall on each other", "who gets hit by somebody who falls off"] },
    { id: "falls-on-one", q: "If two stand on the floor at the same end, does he fall on both of them?", a: "No. He falls only on the one who stands nearest to the end, and that one loses as much as he does.", also: ["who does he land on when he falls off", "does falling hit everyone down there", "can one fall hit two people"] },
  ],
  "t:want": [
    { id: "want-higher", q: "Why do the same people have bigger numbers on the next floor?", a: `The higher the floor, the more everybody wants it put down: on floor ${BOOK.last} about ${Math.round(wants(BOOK.last - 1, true))} times as much as on floor 1, on Regular ${Math.round(wants(BOOK.last - 1, false))} times. After the lift they have eaten: there they want it less than on floor ${BOOK.last}, and then more again with every floor. What they weigh stays the same.`, also: ["do the enemies get stronger", "why does the boy have more health now", "do they have more health higher up", "do the same people get tougher higher up", "do the numbers go up on every floor"] },
    { id: "hits-at-zero", q: "If his number gets to 0 in the middle of a slide, does he still hit the next one?", a: "Yes. He goes home only when the whole throw is over. Until then he slides on, and whoever he runs into or falls on loses just as much.", also: ["does he vanish as soon as he is at 0", "is what is too much on him wasted", "does somebody who is going home still knock the others off", "when exactly does he go home", "does the slide stop when his number is 0"] },
  ],
  "t:swing": [
    { id: "swing-after-swap", q: `Does ${name("seesaw")} count as a swing by itself?`, a: "No. A swing is a throw to the other end than the last one. Who changed ends in between doesn't matter.", also: ["is it a swing if I throw to the same end after Seesaw", "why did Seasick not go up", "does changing ends count for Seasick"] },
  ],
  "t:crate": [
    { id: "where-a-crate-goes", q: "Where on the piano does my crate go?", a: `You choose his end or hers, and it goes on the first free place there. If somebody sits right at that end, the crate lands in front of him, on the side towards the middle seat, and takes ${BUMP} off him.`, also: ["where on the piano can I put a crate", "can I put the box right beside somebody", "why does my crate not stand at the end I chose", "why did my crate land in the middle", "where does my crate go when somebody already stands at that end", "does the crate go behind him or in front of him"] },
    { id: "crate-hit-nobody", q: "Why did my crate hit nobody?", a: `It rolls to the end you pull down, and one that stands there already just drops off. Put it on at one end and pull down the other, so that it rolls through everybody between. As it comes down it hits only somebody right beside it, for ${BUMP}.`, also: ["the box did nothing", "my crate just fell off", "how do I hit somebody with a crate"] },
    { id: "crate-falls-on", q: "What does a crate do to somebody on the floor when it falls on him?", a: `It takes off him the places it rolled times the slope, and what ${name("longway")} and ${name("through")} add. The ${BOX} more are only for those it hits on the lid.`, also: ["does a crate that falls off still take 20", "can I drop a crate on somebody's head"] },
  ],

  // ---- what more than one key does -------------------------------------------------------------------------------------------------------------------
  "t:music": [
    { id: "music-on-lid", q: "Does music reach somebody who fell off?", a: `No. Music, ${name("seasick")}, ${name("guilt")} and ${name("shake")} reach only those on the lid. Whoever stands on the floor or hangs from an end loses nothing.`, also: ["does music reach somebody who is on the floor or hangs from an end", "does Hum Along work on people on the floor", "does Seasick hit somebody who fell off", "can I hurt the caretaker while he hangs", "do my music cards hit everyone or only those on the piano"] },
  ],
  "t:stays": [
    { id: "stays-again", q: "Is a From now on key gone for good once I have played it?", a: "No. It holds until this fight is over, and lies on no pile till then. In the next fight it is in your first hand again, and you play it again.", also: ["where did my To and Fro go after I played it", "do I have to play my From now on cards again in the next fight", "does Keep Playing still work on the next floor", "why is my card not in the discard pile", "do the keys that stay last for the whole run"] },
    { id: "stays-unplayed", q: "What happens to a From now on key if I don't play it in the first turn?", a: "It goes on the discard pile with the rest of your hand. Later in the fight you draw it again like any other key.", also: ["do I lose Double Straps if I end the turn with it in my hand", "will To and Fro come back if I don't play it", "does a From now on key stay in my hand"] },
    { id: "stays-twice", q: "Do two of the same From now on key add up?", a: `Yes. With two ${name("straps")} he and she carry ${2 * num("straps", "straps")} more each, and a second ${name("rock")} adds its places again. But a second ${name("near")}, ${name("bestseat")}, ${name("whosnext")} or ${name("otherside")} can't be played while the first one holds, and a second ${name("round")} only brings one more crate.`, also: ["if I copy a From now on key, do the two add up", "do two Double Straps stack", "does a second To and Fro do anything", "does a second Near Enough do anything"] },
    { id: "tune-whole-deck", q: `Does a key have to be in my hand to count for ${name("tune")}?`, a: `No. ${listed(DECK.map(name))} count your whole deck, also the keys you haven't drawn yet and those you have played.`, also: ["do cards still in the draw pile count for To and Fro", "does Mind Your Heads count cards I haven't drawn", "do played cards still count for Already Scratched"] },
  ],
  "t:tune": [
    { id: "the-fork", q: "What is the little fork behind the name of a key?", a: `The fork and the + say that the key is tuned: it is better, for the rest of the run. ${name("shove")} takes ${SHOVE.each} off for each place, and ${name("shove")}+ takes ${SHOVE.tuned}.`, also: ["what does the red sign on the card mean", "what does the + on a card mean", "is a card with a fork better"] },
    { id: "copy-keeps-plus", q: "If I copy a tuned key, is the copy tuned too?", a: "Yes. The copy is just like the key you choose, with the + behind its name.", also: ["does the copy keep the plus", "does copying a + card give me a + card", "should I tune first and copy after", "does The Echo copy a tuned key"] },
  ],
  "t:lid": [
    { id: "left-thing", q: "If I leave a thing, can I still find it later?", a: `Only when there is nothing new left. Things this run has not shown you yet come first, and there are ${PLAIN} of them.`, also: ["does a relic I skipped come back", "I took the other one, will I see the Thermos again", "is it gone if I leave it"] },
  ],

  // ---- the keys --------------------------------------------------------------------------------------------------------------------------------------
  "c:shove": [
    { id: "shove-no-throw", q: `Does ${name("shove")} use up my throw?`, a: `No. You can still pull an end down in the same turn, before it or after it. A ${name("shove")} is no swing either.`, also: ["is a Shove a throw", "can I still pull after Shove", "does Shove count as a swing"] },
    { id: "somebody-before-him", q: `Why does ${name("shove")} pick somebody else than the one I point at?`, a: "Somebody sits right before him, on the side towards the middle seat, and that one goes instead.", also: ["I aimed at the aunt and the man was marked", "shove moves the wrong one", "can I push somebody who has another one in front of him"] },
  ],
  "c:wax": [
    { id: "wax-for-all", q: `Does ${name("wax")} count for ${name("shove")} and for crates too?`, a: `Yes. A ${name("shove")} that would take ${SHOVE.far * SHOVE.each} takes ${(SHOVE.far + WAX) * SHOVE.each}, and a crate's way counts ${places(WAX)} more too. The ${name("oil")} does the same with ${places(lidNum("oil"))}.`, also: ["why did my Shove do 24 and not 12", "does wax only work when I tilt", "does Floor Wax work on crates", "does the Oil Tin count for shoves and crates too", "does Oil Tin make Shove better", "is a push a slide", "what counts as a slide for the Oil Tin"] },
    { id: "wax-no-further", q: `Does ${name("wax")} make them slide further?`, a: `No. They stop where they would have stopped, but each slide takes off as much as if it had been ${places(WAX)} longer.`, also: ["do they really go 3 places more", "will Floor Wax push him off the end", "what does counts places more mean", "do crates roll further with the Oil Tin"] },
  ],
  "c:geton": [
    { id: "geton-before-after", q: `Does it matter if I play ${name("geton")} before my first throw or after it?`, a: "Yes. You can throw twice either way, but it picks up only those who are on the floor when you play it. Before the first throw that is mostly nobody.", also: ["can I play And Up first and then throw twice", "when should Get On Then be played", "why did nobody get on when I played Get On Then"] },
  ],
  "c:foot": [
    { id: "foot-before-or-after", q: `Do I play ${name("foot")} before the first throw or after it?`, a: "Before it, if you throw to her end: nobody falls off there, and all of them are still on the lid for the second throw. If you play it after the throw, those who fell are on the floor, and the second throw misses them.", also: ["when do I use foot against it", "is there anybody left for the second throw", "they all fell off, whom do I throw now"] },
    { id: "foot-crates", q: `Does ${name("foot")} hold crates on too?`, a: `Yes. Nothing falls off her end this turn, so a crate rolls to her end and stays there. It weighs ${weighs("crate")} there when the turn ends.`, also: ["why did my crate stay on her end", "do crates fall off with Foot Against It"] },
  ],
  "c:heave": [
    { id: "heave-and-the-weight", q: `${name("heave")} takes an end up for nothing. Why did a rung still break there?`, a: `${name("heave")} pays only for the rungs the end hangs low. The piano and whoever sits at that end still have to be carried, and what is too much for him or her breaks rungs.`, also: ["does Heave pay for the weight too", "I played Heave and still lost hearts", "does Heave work on her end"] },
  ],
  "c:rock": [
    { id: "what-rock-counts", q: `Which keys make ${name("rock")} count more?`, a: `Those that let you throw once more: ${keysThat("swing", "geton")}. The first of them adds nothing, and you start with ${name("geton")}, so each one you take adds ${num("rock", "fro", "each")} places.`, also: ["I have Get On Then, so why does To and Fro still say only 2 places", "does To and Fro need me to throw both ways", "what is a key that lets me throw once more", "what does after the first mean on To and Fro", "does To and Fro go up every time I throw them back"] },
  ],
  "c:again": [
    { id: "again-first", q: `What counts as the first slide for ${name("again")}?`, a: `Whatever slides first in the turn: a crate, somebody you shove, or the first one in a throw. Every slide after it counts ${places(num("again", "again"))} more, also in the same throw.`, also: ["does a crate count as the first slide", "does Shove set off And Again", "does And Again work with only one throw"] },
  ],
  "c:seesaw": [
    { id: "seesaw-order", q: `Does ${name("seesaw")} turn round the ones who fell off too?`, a: `Yes. They get on first, and then everybody changes ends, so whoever fell off her end sits at his.`, also: ["do they change ends before or after they get on", "where do they stand after Seesaw"] },
  ],
  "c:aswere": [
    { id: "aswere-not-back", q: `Does ${name("aswere")} bring back a crate that fell, or somebody who went home?`, a: "No. It only puts those who are still here back where they stood when the turn began. Nobody gets back what was taken off his number.", also: ["do they get their numbers back with As We Were", "does As We Were undo the whole turn", "is somebody I sent home back after As We Were"] },
  ],
  "c:whosnext": [
    { id: "whosnext-ends", q: `How often can I throw in one turn with ${name("whosnext")}?`, a: "As long as each throw sends somebody home. The first one counts as always, the next twice as much, then 4 times and 8 times. With the first throw that sends nobody home it is over, and in the next turn it begins again.", also: ["how long does Who's Next go on", "does it keep doubling", "when does Who's Next stop", "does the doubling carry over to the next turn"] },
    { id: "whosnext-by-throw", q: `Does ${name("whosnext")} go on when music or a push sends him home?`, a: `No, only when a throw does. Whoever a crate or somebody else hits in that throw counts too.`, also: ["Hum Along sent him home and I got no throw", "does Shove count for Who's Next", "do crates count for Who's Next"] },
    { id: "whosnext-lift", q: `Does ${name("whosnext")} work at the lift?`, a: `Yes. In ${GROUP_NAMES["lift"]} whoever goes down with the lift has gone home too, and in ${GROUP_NAMES["step"]} each throw more can be one more ride.`, also: ["does Who's Next count people in the lift", "is Who's Next any good against the boss"] },
  ],
  "c:prop": [
    { id: "prop-which", q: `Which crate goes under the end with ${name("prop")}?`, a: `The one that stands nearest to that end, yours or the aunt's. While none stands on that half of the piano the key can't be played there.`, also: ["why can't I play Crate Under It", "can I use the aunt's crate for Crate Under It", "does Crate Under It bring its own crate", "where does the crate come from"] },
  ],
  "r:chair": [
    { id: "chair-counts", q: `How much does the ${name("chair")} keep for him?`, a: "All that he could have carried and did not have to when the turn ended. A crate under his end carries first, and what he does not need the next time is kept again, so it adds up. If he puts his back into the pull there is nothing left over.", also: ["does the Deck Chair add up", "does the Deck Chair work for her", "how strong can he get with the Deck Chair"] },
  ],
  "r:stand": [
    { id: "stand-full", q: `How many keys can I hold with the ${name("stand")}?`, a: `${HAND}, as always. You draw ${BOOK.draws - LESS} each turn, or as many as there is still room for, and a ${name("stuck")} stays in your hand too.`, also: ["does the Music Stand keep a Stuck Key", "why did I draw nothing with the Music Stand", "do I still draw five with the Music Stand"] },
  ],
  "r:cushion": [
    { id: "cushion-who", q: `Who sits down on the ${name("cushion")}?`, a: "Whoever comes out of a door, or out of the lift, for the first time. Whoever fell off gets on at the end as always, and so does the next one while somebody has the middle seat.", also: ["does the Velvet Cushion work for those who fell off", "why did he not sit on the cushion", "does the cushion hold two"] },
  ],
  "c:longway": [
    { id: "prop-counts", q: `Which keys count for ${name("longway")}?`, a: `Every key with a crate: ${keysThat("crate", "toolbox", "prop")}. ${name("prop")} is one too, though it brings none. The first of them adds nothing, and you start with ${name("toolbox")}, so each one you take adds ${num("longway", "hit", "each")}.`, also: ["does Crate Under It count for Mind Your Heads", "is Crate Under It a crate card", "which cards count as a key with a crate", "why does Mind Your Heads still say 12"] },
    { id: "heads-any-crate", q: `Does ${name("longway")} work on crates that aren't mine?`, a: `Yes. Any crate that rolls into somebody takes that much more, also one from the aunt or the ${name("truck")}. ${name("through")} works on theirs too.`, also: ["do the aunt's crates hit harder with Mind Your Heads", "does Mind Your Heads help the Hand Truck", "does Coming Through work on the aunt's crates"] },
  ],
  "c:round": [
    { id: "round-same-turn", q: `With ${name("round")}, can I use the same crate twice in one turn?`, a: `Yes, with a key like ${name("geton")}: it has the crate get on at the other end at once, and you can throw again. Without one the crate gets on when the turn ends.`, also: ["when does the crate come back with Round Again", "does Get On Then bring the crate back", "is the crate back this turn or next turn"] },
  ],
  "c:play": [
    { id: "play-off-each", q: `Does ${name("play")} take the whole number off each of them?`, a: `Yes. With ${SIT} on the lid each of them loses ${SIT} times ${PLAY}, which is ${SIT * PLAY}, wherever they are on it. Crates and people on the floor don't count.`, also: ["is Play Something split between them", "do they have to be In the Middle for Play Something", "who counts as sitting", "do crates count for Play Something", "why did the one on the floor lose nothing"] },
  ],
  "c:encore": [
    { id: "encore-itself", q: `Does ${name("encore")} count itself?`, a: `No. It counts the music there was before it in this fight. But it is music too: if the first ${name("encore")} takes ${ENCORE.once}, a second one takes ${ENCORE.once + ENCORE.each}.`, also: ["does the second Encore count the first one", "does Encore count music from last turn", "is Encore music for the next Encore"] },
  ],
  "c:quiet": [
    { id: "quiet-fallen", q: `Does ${name("quiet")} stop somebody I threw off from getting back on?`, a: "No. It stops only those on the lid. Whoever fell gets on again, the aunt with another crate, and a caretaker who hangs goes on hanging.", also: ["does Lullaby keep them on the floor", "does Lullaby stop the aunt's crate if she fell off", "does Lullaby stop the caretaker who hangs from the end"] },
  ],
  "c:tune": [
    { id: "tune-after-weight", q: `If ${name("tune")} sends him home, do I still have to carry him that turn?`, a: "Yes. When the turn ends whoever fell gets on first, then the weight counts and rungs break, and the music comes last. It reaches everybody who is on the lid by then.", also: ["does Keep Playing play before the weight counts", "does Keep Playing reach somebody I threw off this turn", "what comes first, getting back on or the music", "I sent him home and still lost a rung", "what happens first when the turn ends"] },
    { id: "two-tunes", q: `Do two ${name("tune")}s play twice when the turn ends?`, a: `No. There is music once, and it takes off what the two of them come to together. ${name("encore")} counts it once.`, also: ["does a second Keep Playing do anything", "do two Keep Playing add up", "does Encore count two if I have two Keep Playings"] },
  ],
  "c:near": [
    { id: "near-rope", q: `Does ${name("near")} beat the sailor's rope?`, a: `Yes. The sailor slides at any slope then, also above ${CLINGS}, and the boy doesn't jump any more. ${name("startle")} does the same to one of them for this turn.`, also: ["can the sailor still hold on with Near Enough", "does Near Enough stop the boy from jumping", "does Boo work on the sailor when it is steep"] },
  ],
  "c:startle": [
    { id: "boo-after-pull", q: `Can I play ${name("startle")} after I've already pulled?`, a: "Yes, but he slides only when you pull again in the same turn. If your throw is used up, you need a key that lets you throw once more.", also: ["does he slide when I play Boo after the throw", "do they slide if I play Give It a Shake after I pulled", "does Near Enough do anything after my pull"] },
  ],
  "c:ease": [
    { id: "ease-odd", q: `What does ${name("ease")} do with an odd number?`, a: "It rounds down, for each end by itself. 1 weight too many breaks nothing, and 3 break 1 rung.", also: ["does Ease It Down round up or down", "does one weight too many still break a rung with Ease It Down", "is it half for each end or half of both together"] },
  ],
  "c:allgot": [
    { id: "allgot-next-floor", q: `If I win the floor with ${name("allgot")}, do I start the next floor with 1 less?`, a: `No. On every floor you begin with ${BREATH[0]} black keys of his and ${BREATH[1]} of hers. The ${num("allgot", "burst")} less is only for the next turn of the same fight.`, also: ["does All You've Got carry over to the next fight", "is the 1 less gone when the fight is over"] },
  ],
  "c:heavier": [
    { id: "heavier-crate", q: `Does ${name("heavier")} work on crates?`, a: "No. A crate weighs 1, so its hit counts once, as always. Tuned it counts twice, also where the crate comes down right beside somebody.", also: ["do crates hit harder with Heavier Than He Looks", "how much does a crate weigh for a hit", "Heavier Than He Looks with Mind Your Heads"] },
  ],
  "c:racket": [
    { id: "racket-itself", q: `Does ${name("racket")} count the crate that is falling?`, a: `Yes. The first crate that falls off has everybody on the piano want it ${num("racket", "racket")} less, and the second ${2 * num("racket", "racket")}. Other music before it counts too: play ${name("hum")} first, and every crate after it takes more.`, also: ["how much does the first crate take with What a Racket", "does music from other keys help What a Racket", "why does each crate take more than the last one"] },
  ],
  "c:nosaw": [
    { id: "nosaw-end", q: `Do rungs break at an end that is down on the floor when the turn ends?`, a: "No. The floor carries that end and everybody at it, and nobody has to lift it up again. The other end has to be carried as always.", also: ["what does it cost to put an end on the floor", "does an end on the floor weigh anything", "is Nobody Saw That free at the end of the turn"] },
  ],
  "c:thatlldo": [
    { id: "thatlldo-dots", q: `At which slope does ${name("thatlldo")} halve somebody?`, a: `At as many rungs as there are dots over his head, the sailor at the lower of his two numbers, and at no other. His face stands beside that rung while the key holds. With ${name("near")} it is 1 rung for everybody.`, also: ["what is the gentlest slope that moves him", "where do I have to stop for That'll Do", "why was he not halved with That'll Do", "what do the faces beside the rungs mean"] },
  ],
  "c:stuck": [
    { id: "stuck-out", q: `How do I get rid of a ${name("stuck")}?`, a: `Have it taken out like any other key: at the open door for ${BOOK.out} minutes, or by somebody on the stairs, such as ${name("dentist")} for ${takes("dentist", "pull")} rungs. Until then it stays in your deck from floor to floor.`, also: ["does the Stuck Key go away after the fight", "is a Stuck Key for ever", "can the dentist pull a Stuck Key", "can I throw away the dead card"] },
  ],

  // ---- on the lid ------------------------------------------------------------------------------------------------------------------------------------
  "r:cage": [
    { id: "cage-no-double", q: `Does the ${name("cage")} make my music take twice as much?`, a: `No. ${name("hum")} still takes ${HUM} off each of them. Only ${name("encore")} and ${name("racket")} gain by it, because they count how often there was music: after one ${name("hum")} ${name("encore")} takes ${ENCORE.once + BEATS * ENCORE.each} and not ${ENCORE.once + ENCORE.each}.`, also: ["does the Birdcage double my music cards", "does Birdcage double Hum Along", "what does counts as 2 times mean", "what does the Birdcage do without Encore", "does the Birdcage work with Keep Playing"] },
  ],
  "r:skate": [
    { id: "skateboard-lies", q: `Does the ${name("skate")} go back to its end after somebody rode it?`, a: "No. It stays at the end he rode it to, until somebody or a crate rides it back from there. Every fight begins with it at her end.", also: ["how do I get somebody onto the Skateboard", "how often does the Skateboard work", "where does the Skateboard lie next turn"] },
    { id: "crate-takes-skate", q: `Can a crate take my ${name("skate")}?`, a: `Yes. Crates roll first, so a crate on the two places next to it rides it to the other end before anybody slides. Somebody you shove away from there takes it too.`, also: ["can a crate use up the Skateboard", "why did he not ride the skateboard", "does a Shove ride the skateboard"] },
  ],

  // ---- the people ------------------------------------------------------------------------------------------------------------------------------------
  "e:sitter": [
    { id: "sitter-shoved", q: "Does a shove make the man with his lunch light again?", a: `No. He stays as heavy as he is, wherever you shove him. Throw him off, and he gets on again with the ${weighs("sitter")} he came with.`, also: ["how do I make the lunch man lighter", "does the heavy guy lose weight when I push him", "does he start eating over if I move him"] },
  ],
  "e:aunt": [
    { id: "aunt-stopped", q: "How do I stop the aunt from bringing more crates?", a: `Send her home. Until then ${name("quiet")} stops her for one turn while she is on the piano. So does throwing her off and getting her on again in the same turn, with a key like ${name("geton")}. If she is still on the floor when the turn ends, she brings a crate up with her.`, also: ["does throwing the aunt off stop her crates", "why did she put on another box after I threw her off", "can I keep her from putting a crate on"] },
  ],
  "e:crate": [
    { id: "crates-left", q: "Do I have to get the crates off to win the floor?", a: "No. You win when everybody has gone home and nobody waits behind the doors, however many crates still stand on the piano.", also: ["can I win with crates still on the piano", "do the aunt's crates go when she goes home", "do the boxes count as enemies"] },
  ],
  "e:boy": [
    { id: "only-the-boy-jumped", q: "The boy jumped and nobody moved. Is my throw gone?", a: "No. You can pull on, and he jumps again each time. Only a pull that moves somebody else or a crate is your throw, and the next throw of that turn takes him.", also: ["does the boy jump every time I tilt", "I tilted, the boy hopped, can I tilt again", "how do I throw the boy", "does a little pull use up the boy's jump", "can I make the boy jump first with a small pull"] },
  ],
  "e:widow": [
    { id: "numbers-went-up", q: "Why did their numbers go up?", a: `The widow has played. Each time a turn ends with her on the piano, everybody else wants it ${PLAYED}. The sign over her head says how much.`, also: ["why did he get health back", "do they heal", "why does everybody want it 12 more", "why does the widow count for more in the afternoon"] },
    { id: "widow-climbs-back", q: "If the widow gets on again when the turn ends, does she still play?", a: "No. In the turn in which she fell off she only gets on again. She plays when the next one ends, if she is on the piano then.", also: ["does throwing the widow off stop her music", "is she off in time if she climbs back on", "when does the widow make the others angry"] },
    { id: "widow-no-music", q: `Does the widow's playing count as music for ${name("encore")}?`, a: `No. ${name("encore")} counts only the music your own keys make.`, also: ["is it music when the widow plays", "does the old lady's playing help Keep Playing", "does Encore go up when the widow plays"] },
  ],
  "e:keeper": [
    { id: "geton-keeper", q: `Does ${name("geton")} get the caretaker off the end he hangs from?`, a: `Yes. ${name("seesaw")} does it too. He is on the lid again, and doesn't go back to hanging when this turn ends.`, also: ["how do I get the caretaker back up without pulling", "does Get On Then work on somebody who hangs", "does Seesaw pull the caretaker up"] },
    { id: "keeper-carried", q: `Does ${name("brace")} help against the caretaker's pull?`, a: `Yes. When he hangs from an end he weighs ${weighs("keeper") + 1} there and not ${weighs("keeper")}, and strength carries that like any weight: ${name("brace")} at his end, ${name("grip")} at hers.`, also: ["can I just hold the caretaker with more strength", "does carrying more help while he hangs on the end", "does block help against the caretaker", "is his pulling the same as weight"] },
  ],
  "e:sailor": [
    { id: "sailor-past", q: `If I drag an end down past ${CLINGS}, does the sailor slide on the way?`, a: `No. Only where you let go counts. From ${CLINGS + 1} rungs on he holds on by his rope, though the end came past ${KINDS["sailor"]!.grip} and ${CLINGS}.`, also: ["can I catch the sailor on the way down", "does only the height where I let go count", "why did the sailor stay when I pulled all the way"] },
  ],
  "e:night": [
    { id: "night-wakes", q: "When does the man off the night shift wake up?", a: `As soon as nobody else is on the piano or beside it, even if somebody still waits behind the doors. Then a slide takes it off him like off anybody, until the next one gets on. ${name("startle")} makes him slide, but it doesn't wake him.`, also: ["how do I wake the sleeper", "does Boo wake the man off the night shift", "is he awake if the others went home this turn", "why did he slide and lose nothing", "does Near Enough make a slide count for the sleeper"] },
  ],

  // ---- the lift --------------------------------------------------------------------------------------------------------------------------------------
  "e:lift": [
    { id: "lift-not-beaten", q: "I send everybody home and the lift still isn't beaten. Why?", a: `That wins nothing there, and others get out of it. In ${GROUP_NAMES["lift"]} the lift has to go down ${TRIPS.length} times, with a weight of exactly ${TAKES.hard} in it, on Regular ${TAKES.regular}. In ${GROUP_NAMES["step"]} it has to take her end up ${CAGE.squares} rungs in all.`, also: ["how do I beat the first boss", "does it help to send people home at the lift", "do I win the lift fight by getting everyone to 0", "where is the boss's health"] },
    { id: "lift-stays", q: "Do they stay in the lift if it isn't full yet?", a: `No. When the turn ends those who fell in get on again, and their squares go out. Only ${name("useful")} keeps them in it for a turn more.`, also: ["can I fill the lift over two turns", "why did they come out of the lift again", "do I have to fill the lift all at once"] },
    { id: "lift-too-full", q: "The lift is full. Why doesn't it go?", a: `It is too full: it takes ${TAKES.hard} and not one more, on Regular ${TAKES.regular}. The rungs of her end say what each pull would put into it. Somebody holds on at a gentler slope, or sits at his end by then. Or he goes home in that throw, and the rest are just enough. A crate lights no square, but whoever it hits lets go.`, also: ["there are more squares lit than the lift has", "how do I keep somebody out of the lift", "I'm always a few squares short at the lift", "do crates count in the lift", "how do I hit the exact number at the lift"] },
    { id: "lift-at-nothing", q: "If somebody hits 0 as he falls into the lift, does he still light his squares?", a: "Yes, until that throw is over. If the lift is just full then, it goes down with him. If not, he goes home and his squares go out, and if it was too full by him alone it goes now.", also: ["does a man who goes home count for the lift", "it showed a house, do his squares go out", "can I fill the lift with people who are at 0"] },
    { id: "lift-which", q: "Why was the lift different this time?", a: `There are two of them, ${GROUP_NAMES["lift"]} and ${GROUP_NAMES["step"]}. A run has one or the other from its beginning, and the map doesn't say which. Floor ${2 * TO_AN_ACT} is always the corner.`, also: ["which lift will I get", "are there two bosses", "can I see before floor 13 which lift it is"] },
    { id: "lift-late", q: "Does it matter at the lift if I am late?", a: "Yes. If your minutes are used up, the lift begins with one more of them on the piano too. With a minute left it doesn't. What is left over then is gone: after the lift you have five new hours.", also: ["should I save minutes for the lift", "is time left over good for anything at the end", "does noon make the last fight harder"] },
  ],
  "e:cage": [
    { id: "cage-nobody", q: "Do I have to throw somebody to light squares at the cage?", a: "No. Each rung her end hangs low lights a square when the piano is level again, whether anybody slid or not. But if you pull his end down while hers still hangs low, that takes hers up, and its rungs light none.", also: ["can I just pull her end down if nobody slides", "does an empty pull count at the broken lift", "do squares light up when nobody falls off"] },
  ],

  // ---- the way up ------------------------------------------------------------------------------------------------------------------------------------
  "u:map": [
    { id: "minutes-are-money", q: "What do I pay with at an open door?", a: "With minutes. The clock at the top is all the money you have, and the number on a key or a thing says how many minutes it takes.", also: ["where is my gold", "what is the clock at the top for", "how much money do I have"] },
    { id: "thinking-is-free", q: "Does the clock run while I think?", a: `No. It moves only when you do something: ${BOOK.turn} minutes for every turn of a fight, and at a stop the minutes that stand on what you choose.`, also: ["is there a time limit", "do I have to play fast", "is the clock real time", "do I lose minutes if I take a break", "what uses up my minutes"] },
    { id: "noon-in-a-fight", q: "What happens if it turns noon in the middle of a fight?", a: "Nothing in that fight, and you don't lose by it. From the next fight on there is one more of them on the piano from the start, up to the lift. After it you have five new hours, till five, and then it is the same.", also: ["is the run over at noon", "does somebody come in when the clock runs out", "do I lose when the time is up", "what happens when my minutes run out"] },
    { id: "not-all-forty", q: "Do I have to climb all forty floors?", a: `No. You win the run when the piano is round the corner, on floor ${2 * TO_AN_ACT}. The lift on floor ${TO_AN_ACT} is halfway there. The ${FLOORS - 2 * TO_AN_ACT} floors above the corner are not in the game yet.`, also: ["how long is a run", "when have I won", "does it go on after the lift", "is there a second act", "how do I get to floor 40", "why does my run end on floor 26"] },
    { id: "whole-floor-pays", q: "What do I get for a whole floor that I don't get from a normal fight?", a: "You choose one of two things for the lid, besides the new key you get after every fight. It stands on the piano from then on and helps you in every fight.", also: ["is the hard fight worth it", "what is the reward for the three faces", "do I get a relic for the elite"] },
    { id: "one-open-door", q: `Is there another open door after floor ${BOOK.door}?`, a: `Yes, one more, on floor ${TO_AN_ACT + BOOK.door}. You can't go back to either of them.`, also: ["how many shops are there", "should I save my minutes for the next shop", "can I go back to the shop later"] },
    { id: "stairs-once", q: "Can I meet the same person on the stairs twice?", a: "No. You meet each of them once in a run, even if you just walk on.", also: ["does the dentist come back later", "is he gone if I just walk on", "can I come back to the Echo with more time"] },
    { id: "lost-keeps", q: "What do I keep when I lose a run?", a: `Nothing that helps you: every run begins with the same ${BOOK.keys} keys, ${BOOK.rungs} rungs and ${BOOK.hours} hours. Only the last ${BOOK.lies} pianos you lost can be seen on the map.`, also: ["do tuned keys carry over to the next run", "can I get my old piano back", "what is the lost piano on the map good for", "do I unlock anything"] },
  ],
};
