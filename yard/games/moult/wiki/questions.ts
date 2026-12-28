// What a player asks of Moult that no card and no sign says outright, each with its answer in one line
// (packages/wiki/src/registry.ts `Question`), by the page that answers it: `t:` a word, a status or a stop, `c:` a card or a
// jar, `r:` a relic, `e:` a foe. They stand on that page, the likeliest first, and the ask box answers one asked in other
// words at once.
//
// - Every answer is played: test/wiki.test.ts holds a proof for each id here, a fight or a run of the pack through
//   the real `step`, and fails for a question with none. Change an answer and its proof together.
// - An answer is whole without the page round it, and opens with "Yes." or "No." where the question can be answered so.
// - `also` are other ways to say the question. Nothing shows them, and the same answer must fit each: none that wants a "Yes"
//   under one that says "No".
// - Every number is read from the pack (reads.ts).
// - A page that is open from the start names no foe of a later act (index.ts `foldsFrom`).

import type { Question } from "../../../packages/wiki/src/registry.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { DRAGS, HITS_MORE } from "../mechanics/beasts.ts";
import { FINDS } from "../mechanics/moult.ts";
import { N, Said, amid, blowOf, blowsOf, card, foe, hitOf, mightFor, relic, ruleOf, said } from "./reads.ts";

const { economy: eco } = game.content;
const { holds, wears, per, limbs, twoPlates } = N;

const crusher = hitOf("crusher"), better = hitOf("crusher", true), four = hitOf("four");
const [carried, carriedPast] = blowsOf("hornet", "carries") as [number, number];
const lid = ruleOf("wallfish", "lid").shell;
/** For how many fights the stag's shell stands in front of her: an event that lasts as long as any does. */
export const FOR_FIGHTS = EVENTS.flatMap((e) => e.choices).flatMap((c) => c.gets).flatMap((g) => ("stands" in g && typeof g.lasts === "number" ? [g.lasts] : []))[0]!;

export const QUESTIONS: Readonly<Record<string, readonly Question[]>> = {
  // ---- the moult ------------------------------------------------------------------------------------------------------
  "t:moult": [
    { id: "moult-cannot", q: "Why can't I moult?", a: `With no Shell on there is nothing to climb out of, so put some on first. By yourself it also takes ${N.cost} energy, and you can do it once a turn.`, also: ["moult button does nothing", "moult is greyed out"] },
    { id: "moult-smell", q: "Why did it attack me when it wasn't going to?", a: "You moulted, and it smelled that. Every foe that wasn't going to attack comes for you this turn instead, if it can smell you.", also: ["why did the foe change its move", "foes smell a moult", "I moulted and the whole group attacked me", "how many foes come when I moult"] },
    { id: "moult-when", q: "When can I moult without bringing a foe down on me?", a: "When every foe is going to attack anyway. They hit no harder for it, though you have no Shell on then. A foe that lies on its back can't smell you either.", also: ["when is it safe to moult", "do foes that were attacking anyway hit harder when I moult", "which foes can't smell me"] },
    { id: "moult-overnight", q: "Why is the number on Moult higher than it was last turn?", a: `Shell that is still on from last turn counts double. The ${wears} you walk in with make ${mightFor(wears)} Might on turn 1, and ${mightFor(0, wears)} on turn 2 if no foe has knocked any off.`, also: ["the moult button said 3 and now it says 6", "I played nothing and the number on Moult went up", "how much Might is a moult on the first turn", "when does my Shell count double"] },
    { id: "might-left-over", q: `Why do ${twoPlates} Shell give me only ${mightFor(twoPlates)} Might?`, a: `You get 1 Might for every ${per} Shell, and nothing for what is left over. ${twoPlates} make ${mightFor(twoPlates)}, the same as ${mightFor(twoPlates) * per}.`, also: ["how much Might does a moult give", "what happens to the Shell left over when I moult", "does a moult round up or down", "I took off 9 Shell and got 1 Might"] },
    { id: "winds-and-moult", q: "If I moult while it winds up, does the big hit still come?", a: "Yes. It comes next turn, as it said, and this turn the foe smells the moult and hits you as well.", also: ["do I still get hit next turn if it smells me", "does the charge still come after a moult"] },
    { id: "moult-twice", q: "Can I moult twice in one turn?", a: `Yes, with a card that moults you, or with the ${relic("shoehorn")}, which asks 2 health for each after the first. By yourself you can do it once a turn, and a moult from a card doesn't use that up.`, also: ["can I moult more than once a turn", "can I still moult after Split the Back"] },
    { id: "moult-broken", q: "If the foes break all my Shell, do I get Might for it?", a: "No. Shell that foes knock off you gives no Might and leaves no old shell, unless a card says so.", also: ["does Shell that is knocked off count as a moult", "do I get strength when my armour breaks", "does a broken shell become my old shell"] },
    { id: "moult-takes-off", q: "Does a moult take Cracked or Numb off me?", a: "No, and it doesn't take Leaking off you either. Each of them goes down by 1 every turn by itself.", also: ["can I moult off Leaking", "does a new shell clean me up"] },
  ],
  "t:holds": [
    { id: "shell-stays", q: "Do I keep my Shell when the turn ends?", a: "Yes. What the foes leave of it is still on you next turn, and then it counts double when you moult.", also: ["does Shell stay on", "does block carry over", "does my Shell carry over to the next turn", "do I keep my armour"] },
    { id: "shell-most", q: `How do I hold more than ${holds} Shell?`, a: `Moult. Your shell holds ${N.grows} more after each one, until the fight ends. ${card("bigger")} makes it hold any amount.`, also: ["maximum Shell", "Shell limit", "max Shell", "how do I get a bigger shell"] },
    { id: "past-shell-stays", q: "When a hit goes past my Shell, do I lose the Shell as well?", a: "No. The whole hit comes off your health, and your Shell stays on as it was.", also: ["does a hit that ignores armour break the armour", `does ${card("chin")} cost me my Shell`] },
    { id: "shell-on-foes", q: `My Cut says ${N.cutWith}. Why did the foe lose only ${N.cutWith - N.digs}?`, a: `It had ${N.digs} Shell on, and that stops your hit first. A foe's Shell stays on it from turn to turn until you break it.`, also: ["when does a foe's Shell go away", "why did my hit do less than it said"] },
    { id: "shell-next-fight", q: "Is the Shell I have left still on me in the next fight?", a: `No. You start every fight with ${wears} Shell on, in a shell that holds ${holds}. What you had left is gone.`, also: ["does my armour carry over to the next fight", "does my shell stay bigger after the fight"] },
    { id: "shell-triple", q: "Does Shell count triple if I keep it on for two turns?", a: "No. Shell from last turn counts double and never more, however long you keep it on.", also: ["does my Shell get better every turn I wait", "does old Shell double again next turn"] },
    { id: "new-shell-goes-first", q: "Which Shell do I lose first, the new or the old?", a: "The new. Shell that is still on from last turn is the last to go, so a small hit doesn't cost you the double.", also: ["which Shell do foes knock off first", "when do I lose the Shell that counts double"] },
  ],
  "t:grit": [
    { id: "hit-harder", q: "How do I hit harder?", a: `Moult. Every ${per} Shell you take off give you 1 Might, and each Might adds 1 to every hit you make until the fight ends.`, also: ["how do I get Might", "how do I do more damage", "what do I get for a moult", "is moulting worth it"] },
    { id: "might-on-card", q: "Is my Might already in the number on the card?", a: `Yes. With ${N.might} Might a ${card("cut")} no longer says ${N.cut} but ${N.cut + N.might}, and ${N.cut + N.might} is what it does.`, also: ["is the damage on the card with my Might", "does the number on my cards change with Might"] },
    { id: "might-next-fight", q: "Is my Might gone when the fight ends?", a: "Yes. You keep it until the fight is over, and you start the next one with none.", also: ["do I lose my Might after the fight", "is my strength back to nothing in the next fight"] },
    { id: "might-each-hit", q: "Do I get my Might on every hit of a card that hits more than once?", a: `Yes, all of it on every hit. With ${N.might} Might and all your limbs, ${card("four")} does ${four.n + N.might} ${said(limbs)} times, ${limbs * (four.n + N.might)} damage.`, also: ["does strength count for each hit", "does Might count for all the hits of one card"] },
    { id: "long-fight", q: "Why do the foes have Might all of a sudden?", a: `The fight has gone on too long. From turn ${DRAGS.from} the foes gain Might as each turn starts: ${DRAGS.might[0]} in the first act, ${DRAGS.might[1]} in the second and ${DRAGS.might[2]} in the third. Against a boss it begins on turn ${DRAGS.boss}. On Hard it begins on turn ${DRAGS.hard[2]} in the third act, and against the last boss on turn ${DRAGS.loy}. The last boss keeps it from one shell to the next there.`, also: ["what does a long fight mean", "what is Dragging on", "why do they hit harder every turn"] },
  ],
  "t:limb": [
    { id: "limb-back", q: "How do I get a limb back?", a: "Moult. The first moult of a turn grows them all back, even if you have only 1 Shell on and get no Might for it.", also: ["I lost an arm", "how do I get my arm back", "grow back a limb", "regrow limbs", "how much Shell do I need to grow my limbs back"] },
    { id: "limb-cards", q: "Why do I draw fewer cards?", a: "You lost a limb. You draw one card fewer each turn for every limb you are missing.", also: ["why is my hand smaller", "only four cards"] },
    { id: "limb-then-moult", q: "If I lose a limb and moult in the same turn, do I still draw fewer cards?", a: "No. A missing limb costs you a card when you draw for your next turn, and the moult has grown it back by then. Lose it after the moult and you do draw one fewer.", also: ["do I lose a card from my hand right away when I lose a limb", `does ${card("eatone")} make my hand smaller now`] },
    { id: "limb-next-fight", q: "Are my lost limbs back for the next fight?", a: `Yes. You start every fight with all ${said(limbs)}, unless you gave one away for good.`, also: ["do limbs grow back after a fight", "do I get my arms back when the fight ends"] },
  ],
  "t:soft": [
    { id: "soft-hurts-more", q: "Do I take more damage while I'm Soft?", a: "No, a hit does no more than before. You have no Shell on, so all of it comes off your health, and you are Soft only until you put some on.", also: ["does Soft mean hits hurt more", "is Soft like vulnerable", "am I Soft for the whole turn after a moult", `am I still Soft after I play a ${card("plate")}`] },
  ],
  "t:cast": [
    { id: "cast-for", q: "What is the old shell for?", a: `It lies there until a card uses it. ${card("stand")} puts it in front of you to take the hits, ${card("climb")} puts it on you again, and ${card("topple")} drops it on the foes.`, also: ["what does the old shell do", "empty shell", "what do I do with my old shell"] },
    { id: "cast-replaced", q: "What happens to my old shell if I moult again?", a: "It is gone, and the shell you just took off lies there instead, even if that one is smaller. An old shell that stands in front of you stays.", also: ["can I have two old shells", "does a small moult replace my big old shell", "do old shells add up"] },
    { id: "old-shell-breaks", q: "If a hit breaks the old shell in front of me, does the rest hit me?", a: `Yes. With ${N.over.left} Shell left in it, a hit for ${N.over.blow} breaks it and ${N.over.blow - N.over.left} come on to you. The Shell you are wearing stops what it can of that.`, also: ["does damage go through the standing shell", "does the damage left over hit me when my old shell breaks"] },
  ],
  "t:exposed": [
    { id: "cracked-number", q: "Does Cracked 2 do more damage than Cracked 1?", a: "No. A Cracked foe takes half as much again from every hit, whatever the number is. The number only says how long it lasts.", also: ["does more vulnerable stack", "is Cracked 3 three times as much"] },
    { id: "cracked-and-might", q: "Does Cracked count on my Might too?", a: `Yes. The whole hit is half as much again, Might and all. With ${N.cracked.might} Might, a ${card("cut")} on a Cracked foe does ${N.cracked.now} instead of ${N.cracked.plain}.`, also: ["does Cracked make my whole hit bigger", "is Might added before Cracked"] },
    { id: "cracked-one-on-me", q: "I'm Cracked 1. Do the foes still hit me harder this turn?", a: `No. It goes down by 1 as you end your turn, before the foes hit. After a ${card("nut")} you are Cracked ${N.headbutt}, so they hit you harder this turn, but not the next.`, also: ["am I still Cracked when the foes hit", "do they hit me harder at Cracked 1"] },
  ],
  "t:shaken": [
    { id: "numb-and-might", q: "Does Numb cut my Might as well?", a: `Yes. The whole hit is a third less, Might and all. With ${N.numb.might} Might, a ${card("cut")} does ${N.numb.now} instead of ${N.numb.plain}.`, also: ["does Numb take a third off my Might", "does weak lower my strength"] },
  ],
  "t:bleeding": [
    { id: "leaking-past-shell", q: "Does Shell stop Leaking?", a: "No. Leaking comes straight off your health, and your Shell stays as it is. A foe's Shell doesn't stop it either.", also: ["does a foe's Shell stop my Leaking", "can I block Leaking"] },
  ],

  // ---- a fight, and the road ------------------------------------------------------------------------------------------
  "t:stop-fight": [
    { id: "end-turn-number", q: "What does the number on End turn mean?", a: "It is the health you lose if you end your turn now, and with no number there you lose none. Point at the button and it says how much Shell you wake with.", also: ["what is the minus on End turn", "why does End turn say nothing when I am being hit"] },
    { id: "more-to-come", q: "I killed everybody. Why isn't the fight over?", a: "On Hard, some fights have more foes on the way. The sign at the edge of the picture shows how many, and which turn they come after. They come in even if nobody is left.", also: ["what is the 2 at the top right", "where did the extra foe come from", "how many more foes are coming"] },
    { id: "jar-is-no-card", q: "Does a jar count as a card I played?", a: `No, and neither does a moult. A foe that counts your cards or eats one takes no notice of either, except that the ${foe("death_watch")} counts a moult. A hit from a jar is a hit like any other, though.`, also: ["does a jar set off a foe that waits for my first card", `does a jar stop ${card("stool")} landing twice`, "does moulting count as playing a card"] },
    { id: "hard-what-changes", q: "What is different on Hard?", a: `The foes in ordinary fights have more health. From the second act on more foes come into many fights. In the third every foe hits once more with each attack from stop ${HITS_MORE.from[0]} on, and twice more from stop ${HITS_MORE.from[1]}. The last boss's blows are heavier and hit once more each turn, up to ${HITS_MORE.loy} times more, and the first ${FINDS.hard} hits each turn can't miss. You heal nothing after a won fight and less after a boss, and your deck starts with a ${card("grit_in")}, a card you can't play. You can't undo past anything new you have seen.`, also: ["Regular or Hard, what changes", "what is the difference between Regular and Hard"] },
    { id: "undo-far", q: "How far back can I undo?", a: "On Regular, back to where the fight began, even after you have died in it, or to when you came to the stop you are at. On Hard, only back to where you last saw something new.", also: ["how do I play the last fight again", "what can I do after I died"] },
    { id: "undo-hard", q: "Why won't it let me undo on Hard?", a: "You have seen something new since: a card you drew, the foes' turn, or the next stop. What showed you nothing new can be taken back.", also: ["undo is greyed out", "why can I undo some cards and not others"] },
    { id: "who-waits", q: "Can I see who is waiting at a fight before I go there?", a: "No. The map says only Fight or Hard fight until you are there. It does name the boss, from the start of the act.", also: ["does the map tell me which enemies are there", "do I know what the hard fight will be"] },
    { id: "next-act", q: "What do I lose when I get to the next act?", a: `Nothing. Your cards, relics, jars and pearls come with you, and when the boss falls you heal all the health you have lost, or ${eco.bossHealMissing.hard / 100}% of it on Hard.`, also: ["what carries over to the next act", "what happens after a boss"] },
  ],
  "t:stop-rest": [
    { id: "upgrade-one-copy", q: `If I upgrade ${card("cut")} at a rest, do all four get better?`, a: `No. You upgrade one ${card("cut")}, and the others in your deck stay as they are.`, also: ["does an upgrade change every copy", "do I upgrade all my Cuts at once"] },
  ],
  "t:stop-shop": [
    { id: "one-card-a-shop", q: "Can I take out more than one card at the same shop?", a: `No. Each shop takes out one card. Every card you have had taken out makes the next one ${eco.removal.step} pearls dearer, for the rest of the run.`, also: ["does the price for removing go down again at the next shop", "can I remove two Cuts at once"] },
    { id: "undo-shop", q: "Can I take back something I bought at the shop?", a: "Yes. Undo gives you the pearls back until you set out for the next stop.", also: ["can I undo what I bought", "can I give back the wrong card"] },
  ],
  "t:stop-event": [
    { id: "limb-for-good", q: "If I sell a limb for good, can a moult still grow it back?", a: "Yes, for that fight. You walk into the next one a limb short again.", also: ["does a moult give me back the arm I sold", "can I grow back a limb I sold"] },
    { id: "next-fights", q: `If an event says "in your next ${FOR_FIGHTS} fights", does that go on in the next act?`, a: "Yes. It counts fights and not acts. A hard fight and a boss each use up one.", also: ["does a boss use up one of the fights", "do hard fights count as one of my next fights"] },
  ],
  "t:stop-chest": [
    { id: "relic-left-behind", q: "If I leave a relic behind, can I find it again later?", a: "Yes, from the next act on, but not in this one. You never find one you already have.", also: ["do the other two relics come back", "can I still get the relic I didn't take"] },
  ],

  // ---- the wood -------------------------------------------------------------------------------------------------------
  "e:watchman": [
    { id: "pale-sign", q: "What do the pale, open jaws over a foe mean?", a: "Its blow comes next turn, not this one. A blow that comes this turn has its number beside it. Point at the jaws and they say how hard it will be.", also: ["why did it not hit me", "I blocked and nothing happened", "why is there no number over it"] },
  ],
  "e:trapjaw": [
    { id: "trapjaw-bites-now", q: "Why did the ant bite me in the middle of my own turn?", a: `Your hit set off its jaws. While the ${foe("trapjaw")} shows Jaws, your first hit on it makes it bite at once. Then it does nothing when you end that turn.`, also: ["the foe attacked when I played Cut", "why did I lose an arm on my own turn"] },
  ],
  "e:corpse_carrier": [
    { id: "corpse-no-damage", q: `Why does my ${card("crusher")} do nothing to the ${foe("corpse_carrier")}?`, a: `A body on its back takes the hit. Every hit knocks one off and does no damage, however hard it is. It starts with ${ruleOf("corpse_carrier", "bodies").n}, and every third turn it sticks on another. Once the other foes are dead it drops them all, and every hit counts.`, also: ["my attack did 0 damage", "how do I hurt the bug with the dead ants on it"] },
  ],
  "e:ked": [
    { id: "ked-drinks", q: `Why do I lose ${ruleOf("ked", "stays").n} health every turn although I have Shell on?`, a: `A ${foe("ked")} is on you. Once its bite has reached your health it clings to you and takes ${ruleOf("ked", "stays").n} health a turn, past your Shell. Moult, or kill it.`, also: ["what is the fly on me", "something hits me through my armour each turn", "how do I get the fly off me"] },
    { id: "ked-moulted-off", q: `If I moult the ${foe("ked")} off me, is it dead?`, a: "Yes, it is out of the fight for good. A Ked that hasn't got hold of you yet stays, though.", also: ["does a moult kill the fly", "is the fly gone for good when I moult"] },
  ],
  "e:sexton": [
    { id: "sexton-dies-digging", q: `If I kill the ${foe("sexton")}, do the ${foe("grub").toLowerCase()}s still come up?`, a: "No. If he dies before his second turn of burying ends, nothing comes out of that grave. A moult only puts it off by a turn.", also: ["is it too late to kill him once he is burying", "do the grubs come if he is dead"] },
  ],
  "e:squire": [
    { id: "squire-and-standing", q: `Is my old shell safe from the ${foe("squire")} if I stand it up?`, a: "Yes. He only gets into one that is lying there. One that stands in front of you is yours until the hits have broken it.", also: [`does ${card("stand")} save my shell from the Squire`] },
  ],
  "e:annis": [
    { id: "annis-and-moult", q: `What does ${foe("annis")} do if I moult?`, a: "She goes over to the blow she has for you when you are Soft, and nothing more, because she can't smell you. Put Shell on again before you end the turn and she changes back.", also: ["how do I change which blow Annis uses", "what if I go Soft at the last moment against Annis"] },
  ],
  "e:slater": [
    { id: "slater-heals", q: "Why did the Slater's health go up?", a: "It ate. When it sheds its front half, it eats that and your old shell. It heals for all the Shell in its own half, and for half of what is in yours.", also: ["the boss healed and I don't know why", "how do I stop the Slater healing"] },
  ],
  "e:stag": [
    { id: "stag-throw", q: "What stops the Stag's throw?", a: `Taking your Shell off. The fall takes as much health as you are wearing Shell, and from turn ${DRAGS.boss} the Stag's Might on top. An old shell standing in front of you doesn't stop it.`, also: ["why did the Stag's throw do nothing to me", "the throw said 0", "how does the Stag's throw work"] },
  ],
  "e:wallfish": [
    { id: "kill-before-the-door", q: `Can I kill ${amid("wallfish")} before it shuts its door?`, a: `No. The hit that would take it below half its health stops there, and it shuts itself in with ${lid} Shell. The hit that breaks the lid goes no further either. It shuts the door only once, so the hit after that can kill it.`, also: ["can I skip the snail's lid", "can one big hit kill the snail"] },
    { id: "vinegar-and-lid", q: `Can I take the lid off ${amid("wallfish")} with ${card("jar_vinegar")}?`, a: `Yes. All ${lid} of its Shell is gone at once and the door is open. It Rolls over you as you end that turn.`, also: ["does vinegar work on a boss", "does vinegar open the snail's door"] },
  ],
  "e:hornet": [
    { id: "carried-off", q: "What happens if the Hornet carries me off?", a: `It hits you for ${carried}, which Shell stops, and for ${carriedPast} past your Shell. It does that in place of its Sting while you have only one limb left. Moult before you end that turn and it can't, because your limbs are back.`, also: ["do I die if the Hornet carries me off", "how do I stop the wasp carrying me away", "I have one limb left against the Hornet"] },
  ],
  "e:forty_legs": [
    { id: "leaking-and-legs", q: `Does Leaking take legs off ${foe("forty_legs")}?`, a: `No. Leaking hurts it, but only a hit takes off a pair of legs. ${card("jar_lime")} is a hit, so that jar takes a pair.`, also: ["does all damage knock its legs off"] },
  ],

  // ---- Hasp -----------------------------------------------------------------------------------------------------------
  "e:spitter": [
    { id: "glue-stays", q: "Are the glued cards gone when I end my turn?", a: "No. They stay in your hand, and you draw one card fewer for each of them, until a moult frees them all.", also: ["do I lose glued cards at the end of the turn", "do glued cards go to my discard pile"] },
  ],
  "e:blackbeetle": [
    { id: "last-headless", q: `I killed the last ${foe("blackbeetle")} and it's still walking. Have I won?`, a: `No, not yet. It kicks you once more as you end the turn, for ${blowOf("blackbeetle", "kicks")}, and then the fight is won. Nothing can hit it before that.`, also: ["can I hit the headless beetle", "is the beetle without a head harmless"] },
  ],
  "e:earwig": [
    { id: "earwig-smells", q: `Can I moult next to the ${foe("earwig")} without waking it?`, a: `No. It smells the moult and hits you this turn, for ${blowOf("earwig", "lunge")}. Next turn it is back at its eggs, as long as you haven't hit it.`, also: ["can I moult and be left alone by the Earwig", "is it safe to moult beside the eggs"] },
  ],
  "e:thumb_splitter": [
    { id: "arm-comes-once", q: `If the ${foe("thumb_splitter")}'s arm comes down on my first card, does it hit me again when I end my turn?`, a: "No. That was its move for this turn, and it does nothing when you end it.", also: ["does it attack twice in one turn", "do I need Shell again after the arm came down"] },
  ],
  "e:queue_1": [
    { id: "queue-two-at-once", q: "What happens if I kill two of the Queue at once?", a: "One always dies first. A card that hits all of them starts at the front. When one falls, those behind it get into the next bigger suit with full health, and only then does the hit reach them.", also: ["how do I kill the whole Queue with one card", "why did only one of the Queue die"] },
  ],
  "e:death_watch": [
    { id: "ceiling-kills", q: "If the falling ceiling kills us both, have I won?", a: `No. It hits you first, so if it kills you, you have lost. If you live through it and the ${foe("death_watch")} doesn't, you have won.`, also: ["does it count as a win if the ceiling kills both of us", "is it a draw if we both die"] },
  ],
  "e:number_nine": [
    { id: "counted-after-moult", q: `If I moult while ${foe("number_nine")}'s door is shut, do the cards I played still count?`, a: `Yes, but not for the blow it comes at you with this turn. Next turn it Comes out as it said, and each of its hits does ${ruleOf("number_nine", "door").each} more for every card it has counted.`, also: ["does it still hit harder if I make it come out", "does Number Nine remember my cards after a moult"] },
  ],
  "e:robber": [
    { id: "robbed-cards-back", q: "Do I get my cards back from the Robber after the fight?", a: "Yes. Every card it still has when it falls is in your deck again.", also: ["are my stolen cards back in my deck after the fight"] },
  ],
  "e:upholsterer": [
    { id: "measured-first", q: "Does the Upholsterer measure my Shell before or after she hits me?", a: "Before. She measures as you end your turn, and you lose 1 health for each Shell too many or too few. Then she hits you.", also: ["when does she check how much Shell I have", "how much health do I lose if I miss her number"] },
  ],
  "e:porter": [
    { id: "porter-relics", q: "Do I get all my relics back after the Porter?", a: "Yes. When he falls, everything he still has on is yours again.", also: ["are the relics I didn't take back mine again after the fight"] },
  ],

  // ---- the King -------------------------------------------------------------------------------------------------------
  "e:barber_surgeon": [
    { id: "sewn-and-moult", q: `Can I still moult after the ${foe("barber_surgeon")} has sewn me up?`, a: "Yes, for 1 health for each Might it gives you, and that can kill you. After it you are free, and he doesn't sew you up again.", also: ["can moulting kill me when I'm sewn up", "does a moult get me unsewn"] },
  ],
  "e:taster": [
    { id: "eaten-card", q: `Do I get back the card the ${foe("taster")} ate?`, a: "Yes. It is on your discard pile, and you can draw it again in the same fight. The energy you paid for it is lost.", also: ["can I draw the eaten card again", "does the card the Taster eats still cost energy"] },
  ],
  "e:sac": [
    { id: "only-the-sac", q: "If I only kill the Sac, do I still get the relic?", a: "Yes. Sir Aubrey gives up as the Sac dies, and you are paid as for any hard fight.", also: ["do I win if I only kill the Sac", "do I still get paid if Sir Aubrey gives up"] },
  ],
  "e:dowager_1": [
    { id: "dowager-sizes", q: "How many times does the Dowager get up again?", a: "Twice. Each time the Dowager is a size larger and has full health, and the third one is the last.", also: ["how often does the Dowager climb out", "I killed her and she came back bigger"] },
  ],

  // ---- relics ---------------------------------------------------------------------------------------------------------
  "r:wedge": [
    { id: "fence-what", q: "What is the fence that came down in front of me?", a: `It is the ${relic("wedge")}, the relic you start with. The first time in a fight that you end your turn Soft, every hit on you does half until your next turn.`, also: ["what is the hurdle", "why did it hit me for only half", "why did the foe's number halve when I moulted"] },
    { id: "fence-spent", q: `Is the ${relic("wedge")} used up if nothing hits me that turn?`, a: "Yes. The first turn you end Soft uses it up for that fight, whether anything hits you or not.", also: ["did I waste the fence", "is the fence gone after one turn"] },
  ],
  "r:steel": [
    { id: "steel-crusher", q: `How many times does the ${card("crusher")} count Might with the ${relic("steel")}?`, a: `${Said(crusher.might + 1)} times, if it is your first attack that turn. The Steel adds one to the ${said(crusher.might)} and doesn't double them. An upgraded ${card("crusher")} goes from ${said(better.might)} to ${said(better.might + 1)}.`, also: ["how does \"counts Might once more\" work", "I expected twice the Might from the Steel"] },
  ],
  "r:sledge": [
    { id: "sledge-goes-by-print", q: `Does the ${relic("sledge")} still double a ${card("crusher")} that costs me nothing?`, a: "Yes. It goes by the cost printed on the card, not by what you pay for it.", also: ["does Sledgehammer go by the printed cost", "does Sledgehammer work if my attack is cheaper"] },
  ],
  "r:gaff": [
    { id: "gaff-paid-in-shell", q: `If I pay for an attack with Shell, does the ${relic("gaff")} count it as free?`, a: `Yes, if you put no energy into it at all. Then it does the ${N.hook} more, and so does an attack you pay for with a limb.`, also: ["does an attack I pay for with Shell cost nothing", `do I get the ${N.hook} more damage if I pay with a limb`] },
  ],
  "r:cord": [
    { id: "cord-from-now", q: `Does the ${relic("cord")} count the hard fights I won before I had it?`, a: "No. It counts only those you win with it on you, so not the fight that gave it to you. A boss doesn't count either.", also: ["does the fight that gave me the Cord count", "does a boss count for the Trophy Cord"] },
  ],

  // ---- cards that hit -------------------------------------------------------------------------------------------------
  "c:crusher": [
    { id: "crusher-three-times", q: `What does "Might counts ${said(crusher.might)} times" mean on the ${card("crusher")}?`, a: `Each Might adds ${crusher.might} damage to it, where it adds 1 to other hits. With ${N.might} Might the ${card("crusher")} does ${crusher.n} and ${crusher.might * N.might} more, ${crusher.n + crusher.might * N.might} in one hit.`, also: [`how much damage does the ${card("crusher")} do with ${N.might} Might`, `why is the ${card("crusher")} so strong after a moult`] },
  ],
  "c:backout": [
    { id: "backout-twice", q: `If ${card("backout")} hits twice, does the second hit still have my Might?`, a: "Yes. Both hits land with all your Might in them, and only then do you lose it.", also: ["does the second hit count my Might too"] },
  ],
  "c:same": [
    { id: "same-place-each-hit", q: `Does ${card("four")} count as ${said(limbs)} hits for ${card("same")}?`, a: `Yes, while you have ${said(limbs)} limbs. It counts every hit on that foe this turn, not every card.`, also: [`does ${card("same")} count each hit of one card`] },
  ],
  "c:grip": [
    { id: "grip-lets-go", q: `Does a hit from ${card("busy")} make me let go with ${card("grip")}?`, a: `No, nor does any hit from a card that stays in play. You let go when you play another attack, and a second ${card("grip")} is one.`, also: ["does hitting back count as another attack", `can I hold two foes with two ${card("grip")}`] },
  ],
  "c:slab": [
    { id: "slab-order", q: `What order does ${card("slab")} play my cards in?`, a: "From left to right, as they lie in your hand, each at the nearest foe it can be aimed at. Cards you draw on the way stay in your hand. Upgraded, it plays each card twice at the same foe, and if the first kills it, the second is lost.", also: [`who do the cards from ${card("slab")} hit`, `what happens to cards I draw during ${card("slab")}`] },
  ],

  // ---- twice ----------------------------------------------------------------------------------------------------------
  "c:after": [
    { id: "hits-or-happens", q: "Is \"hits twice\" the same as \"happens twice\"?", a: `No. If a card hits twice, only its damage comes twice. If it happens twice, everything on it does: a ${card("nut")} then makes you both Cracked ${2 * N.headbutt} instead of ${N.headbutt}.`, also: [`does ${relic("trap")} double everything on the card`] },
  ],
  "c:arm": [
    { id: "arm-twice", q: `If ${card("arm")} happens twice, do I lose two limbs?`, a: `Yes, while you have them to spare. With ${card("after")} that makes three, because it takes one of its own.`, also: ["do I pay the limb again when the card repeats", `does ${card("after")} take another limb with ${card("arm")}`] },
  ],
  "c:milk": [
    { id: "milk-waits", q: `If I moult and don't attack, does ${card("milk")} wait for next turn?`, a: "Yes. It waits for the next attack you play, however many turns that takes.", also: [`can I use ${card("milk")} a turn after I moulted`] },
  ],
  "c:jar_pepper": [
    { id: "pepper-stays-in-play", q: `What does ${card("jar_pepper")} do with a card that stays in play?`, a: "Nothing, and the pepper is kept for the next card. The card goes into play once and does what it always does.", also: [`what does ${card("spall")} do with the pepper`, "how does the pepper work with a power"] },
  ],

  // ---- cards that moult -----------------------------------------------------------------------------------------------
  "c:eyes": [
    { id: "eyes-wait", q: `Is ${card("eyes")} wasted if I don't moult this turn?`, a: `No. It waits for your next moult, this turn or later in the fight. Play two, and that one moult puts ${2 * N.eyes} Shell back on you.`, also: [`is ${card("eyes")} gone when the turn ends`, "is it a waste to play two of them"] },
  ],
  "c:spall": [
    { id: "burst-no-might", q: `Does Might count for ${card("spall")}?`, a: `No. It does ${N.burst} to every foe, however much Might you have. A card that stays in play gets your Might only if it says that Might adds to it.`, also: ["does Might help cards that stay in play"] },
  ],
  "c:half": [
    { id: "half-is-no-moult", q: `Does ${card("half")} count as a moult?`, a: "No. You get the Might, but no limb grows back, no old shell is left lying there, and cards that wait for a moult go on waiting. You can still moult this turn.", also: [`do my limbs grow back with ${card("half")}`, `does shedding half set off ${card("spall")}`] },
  ],
  "c:halfway": [
    { id: "halfway-next-turn", q: `Does the moult from ${card("halfway")} count for this turn or the next?`, a: `The next. In that turn you count as having moulted already, so ${relic("trap")} lets your attacks hit only once. You can still moult yourself.`, also: [`when does ${card("halfway")} moult me`, `why do my attacks hit only once with ${relic("trap")} after ${card("halfway")}`] },
    { id: "halfway-double", q: `Does ${card("halfway")} count my Shell double?`, a: "Yes, what the foes left of it. What they knocked off you counts once, or twice when the card is upgraded.", also: [`does the Shell left on me count double in ${card("halfway")}`] },
  ],
  "c:lot": [
    { id: "lot-counts", q: `What counts as shed for ${card("lot")}?`, a: `The Shell you moult out of, and the half you shed with ${card("half")}. What foes knock off you counts only if ${card("halfway")} moults you.`, also: [`how do I make ${card("lot")} bigger`, `how much damage does ${card("lot")} do`] },
  ],
  "c:setting": [
    { id: "setting-new-shell", q: `With ${card("setting")}, does the Shell I put on this turn stop twice as much too?`, a: "No, only what is still on you from last turn. A hit goes through the new Shell first, one for one, and then through the old.", also: ["does it work on the first turn"] },
  ],
  "c:backswing": [
    { id: "backswing-where", q: `Where do I see the blow that ${card("backswing")} adds?`, a: "Over the foe, as open jaws with a number: that is what it does next turn. A foe without them has nothing to add.", also: ["it only did 6 damage", "why does it add nothing"] },
  ],
  "c:newone": [
    { id: "newone-twogrew", q: `Does the limb from ${card("twogrew")} give Might with ${card("newone")}?`, a: "No. That one is a new limb. Only a limb you had lost and grow back counts.", also: [`does ${relic("splint")} count`] },
  ],
  "c:twomoves": [
    { id: "twomoves-moult", q: "If a foe has had its two moves and I moult next turn, does it come for me?", a: "No. It makes no move that turn, whatever it smells.", also: ["does it smell me while it rests"] },
  ],
  "c:missedme": [
    { id: "missedme-counts", q: "What counts as damage that did not hurt?", a: `All that was thrown at you, less the health it cost you. That is a hit that misses, one that your old shell takes, one that costs a limb, and the half that ${relic("wedge")} keeps off you.`, also: ["does a miss count", "does the old shell count"] },
  ],
  "c:plenty": [
    { id: "plenty-twice", q: `Do two ${card("plenty")} add up?`, a: "Yes. With both in play you draw two cards more for each limb you are missing.", also: ["is a second one any use"] },
  ],
  "c:windback": [
    { id: "windback-later", q: `What if the moult comes after my turn, with ${card("halfway")}?`, a: "The energy and the cards come with your next hand, on top of what you get each turn.", also: [`does ${card("holdit")} waste it`] },
  ],
  "c:cant": [
    { id: "cant-and-eyes", q: `Does the Shell from ${card("eyes")} set off ${card("cant")}?`, a: "No. That Shell comes from the moult and not from a card you play, so it stays on you.", also: [`does ${relic("stone")} make me moult again with ${card("cant")}`] },
  ],
  "c:tomorrow": [
    { id: "tomorrow-deadly", q: `Can ${card("tomorrow")} save me from a blow that would kill me?`, a: "Yes. The damage waits until the end of your next turn. Moult before that, or win the fight, and it never comes. Otherwise it kills you then.", also: ["can I live through a deadly hit with it"] },
  ],
  "c:set": [
    { id: "set-second", q: `What does a second ${card("set")} do while the first is out?`, a: `The limit begins at ${N.most} again and rises from there. It's worth keeping one back for a long fight.`, also: [`do two ${card("set")} add up`, "does the limit start over"] },
  ],
  "c:miss": [
    { id: "miss-new-shell", q: `If I moult while an old shell lies there, does ${card("miss")} draw?`, a: `Yes. The shell you have just shed takes its place, so you have lost an old shell, and you draw ${N.drawn} cards.`, also: ["does a second moult count as losing an old shell"] },
  ],

  // ---- Shell ----------------------------------------------------------------------------------------------------------
  "c:plate": [
    { id: "plate-full", q: `Why can't I play my ${card("plate")}?`, a: `Your shell is full. It holds ${holds} Shell at first, and a ${card("plate")} puts on only as much of its ${N.plate} as still fits.`, also: [`${card("plate")} is greyed out`, `my ${card("plate")} gave only 3 Shell`, "it says my shell is full"] },
  ],
  "c:pay": [
    { id: "pay-took-shell", q: "I played a card and some of my Shell was gone. What took it?", a: `${card("pay")} did. Your energy goes first, and each energy you are short costs ${N.pays} Shell. A card that costs 0 takes none.`, also: ["my Shell disappears when I attack", `when does ${card("pay")} take my Shell`, "why did my card cost Shell"] },
  ],
  "c:rivet": [
    { id: "rivet-no-double", q: `Does Shell from last turn count double for ${card("rivet")}?`, a: `No. It gives 1 Might for every ${per} Shell you are wearing, new or old. Old Shell counts double only when you shed it.`, also: [`does ${card("rivet")} use the double`] },
  ],
  "c:isthat": [
    { id: "isthat-on-a-miss", q: `Does ${card("isthat")} hit back when a hit misses me?`, a: "Yes. Any hit that takes no health off you counts: one that misses, one that lands on your old shell, and one that your Shell stops.", also: ["does a miss count as a hit that costs no health", "do I hit back if my old shell takes the hit"] },
  ],
  "c:grit_in": [
    { id: "grit-remove", q: `How do I get rid of ${card("grit_in")}?`, a: `You can't, because no shop takes it out of your deck. In a fight ${card("pad")} can stuff it into your Shell, and then it is gone until that fight ends.`, also: ["what is the grit card for", "why is there a card I can't play in my deck"] },
  ],
  "c:grub_in": [
    { id: "grub-for-good", q: `Is the ${card("grub_in")} in my deck for good?`, a: "No, only until the fight ends. Moult with it in your hand and you are rid of it sooner.", also: ["does the Grub stay after the fight", "do I need a shop to take the Grub out"] },
  ],

  // ---- old shells -----------------------------------------------------------------------------------------------------
  "c:stand": [
    { id: "stand-how-long", q: "How long does my old shell stay standing in front of me?", a: "Until the foes break it or a card of yours uses it. It is still there when a turn ends, and when you moult again.", also: ["when does the standing shell go away", "what happens to the standing shell when I moult again"] },
  ],
  "c:loaded": [
    { id: "loaded-what", q: `What does the attack I leave in there do?`, a: "It deals its damage to the foe that breaks the shell, with the Might you have at that moment, and Cracks it or makes it Leak if the card does. Nothing else on the card happens. The card itself is in your discard pile.", also: ["does Might count for the attack in the old shell", "what happens to the card I leave in it", "do I get the attack back"] },
  ],
  "c:climb": [
    { id: "climb-moult-again", q: `Does the Shell from ${card("climb")} count double if I moult again?`, a: "No, not this turn, because it goes on as new Shell. What is still on you next turn counts double.", also: ["does putting my old shell back on count as old Shell"] },
  ],

  // ---- limbs ----------------------------------------------------------------------------------------------------------
  "c:better": [
    { id: "better-and-shell", q: `Do I lose a limb to ${card("better")} if my Shell stops the hit?`, a: "No. It waits for the first hit this turn that would get through to your health. If none does, you keep the limb and the card has done nothing.", also: [`does ${card("better")} take a limb for a hit that doesn't hurt me`] },
  ],
  "c:holding": [
    { id: "holding-after-moult", q: `When my limb grows back, does ${card("holding")} let go?`, a: "No. The one you lost stays on the foe and hurts it at the end of every turn until the foe is dead.", also: [`does a moult end ${card("holding")}`] },
  ],
  "c:twogrew": [
    { id: "five-limbs-draw", q: "Do I draw more cards if I have five limbs?", a: `Yes. You draw one card more each turn for every limb past ${said(limbs)}, until the fight ends.`, also: ["can I have more than four limbs", `does ${card("twogrew")} give me more cards`] },
  ],
  "c:jar_clove": [
    { id: "clove-then-moult", q: `If I drink ${card("jar_clove")} and then moult, do I get all my limbs back?`, a: `Yes, if it is your first moult this turn. You keep the energy and the cards the jar gave you, and next turn you draw ${said(N.draw)} again.`, also: [`can I grow back the limbs ${card("jar_clove")} took`] },
  ],

  "c:drag": [
    { id: "nobody-dead-yet", q: `Who does ${card("drag")} stand up if nobody has died yet in this fight?`, a: "The last one you killed in the fight before. So kill the one with the most health last, and you have it with you in the next fight.", also: ["do I need to kill a foe first", `which foe does ${card("drag")} use`] },
  ],

  // ---- hits that miss -------------------------------------------------------------------------------------------------
  "c:slip": [
    { id: "slip-three-hits", q: `If a foe hits three times, does ${card("slip")} dodge all of it?`, a: "No. One hit misses you, and the other two land.", also: [`does ${card("slip")} stop the whole attack`, `does ${card("holdit")} stop every hit`] },
    { id: "slip-unused", q: `If nothing hits me this turn, do I keep the miss from ${card("slip")}?`, a: "Yes. It waits for the next hit on you, whichever turn that comes in, and putting Shell on afterwards doesn't end it.", also: [`does ${card("slip")} carry over to next turn`] },
  ],
};
