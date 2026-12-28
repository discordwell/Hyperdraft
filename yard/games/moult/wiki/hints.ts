// What a friend who knows Moult would tell you. The wiki's pages read it from here; nothing here draws anything.
//
//   play      how to play: what you do in a turn, what makes it hard, how a run goes. Read in this order.
//   ways      ways to win. `cards` and `relics` are ids of content/cards and content/relics.ts, the ones each is built on.
//   mistakes  what beginners get wrong: what they do, and what comes of it.
//   helps     by the id of the foe (content/foes): what to do about it. Its rule stands beside it on its page, and is not said again.
//
// Every number is taken from the game, so that none can be wrong after the game has changed (test/wiki.test.ts). A boss of the first
// two acts is named on its own line and nowhere else. The man on the floor after the last fight, `loy`, has no line: it would tell the end.

import type { ActionDef, CardId, EnemyDef, EnemyId, RelicId } from "../../../packages/core/src/index.ts";
import { opsIn } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { BeastData, Rule } from "../mechanics/beasts.ts";
import { DRAGS } from "../mechanics/beasts.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { FINDS, TUNING } from "../mechanics/moult.ts";

export type Way = { readonly name: string; readonly lines: readonly string[]; readonly cards: readonly string[]; readonly relics: readonly string[] };
export type Hints = { readonly play: readonly string[]; readonly ways: readonly Way[]; readonly mistakes: readonly string[]; readonly helps: Readonly<Record<string, string>> };

const { content } = game, { economy: eco, tuning } = content;

const card = (id: string): string => content.cards[id as CardId]!.name;
const relic = (id: string): string => content.relics[id as RelicId]!.name;
const foe = (id: string): EnemyDef => content.enemies[id as EnemyId]!;
const beast = (id: string): BeastData => foe(id).mech![MOULT] as unknown as BeastData;
/** A foe's rule, for the numbers in it. */
function rule<K extends Rule["is"]>(id: string, is: K): Extract<Rule, { readonly is: K }> {
  const found = beast(id).rules.find((r) => r.is === is);
  if (found === undefined) throw new Error(`${id} has no rule ${is}`);
  return found as Extract<Rule, { readonly is: K }>;
}
const moveOf = (id: string, move: string): ActionDef => {
  const found = foe(id).pattern.actions.find((a) => (a.id as string) === move);
  if (found === undefined) throw new Error(`${id} has no move ${move}`);
  return found;
};
/** What a move hits for the first time it comes, all its hits together, and on Hard where that is another number: Loy's page had Regular's with Hard lit (a player, 2026-12-28). */
function hits(id: string, move: string): string {
  const { effect, hardEffect = effect } = moveOf(id, move);
  const all = (of: ActionDef["effect"]): number => opsIn(of).reduce((n, o) => n + (o.op === "attack" && typeof o.amount === "number" && typeof o.times === "number" ? o.amount * o.times : 0), 0);
  return all(effect) === all(hardEffect) ? `${all(effect)}` : `${all(effect)} (${all(hardEffect)} on Hard)`;
}
/** The number of what a move does besides hitting. */
function deed(id: string, move: string, ev: string): number {
  const found = opsIn(moveOf(id, move).effect).find((o) => o.op === "mech" && o.ev === ev);
  if (found === undefined || found.op !== "mech" || typeof found.n !== "number") throw new Error(`${id} does no ${ev} in ${move}`);
  return found.n;
}

const { holds, wears, per, cost, limbs } = TUNING;
/** An example of the double: this much Shell. */
const some = 4 * per;

const sextons = "Bring both Sextons down in the same turn. If one is left and starts burying, moult to stop it for that turn, or kill it by the end of the next turn, before the grubs come up.";
const empty = "Break it in the turn it is left standing, with small hits. You cannot reach the Dowager past it, and what is left of it when your turn ends goes on the Dowager as Shell.";

export const hints: Hints = {
  play: [
    `Each turn you have ${eco.energy} energy and draw ${tuning.draw} cards. Every foe shows what it will do this turn, so look at what is coming before you play anything.`,
    `Shell stops damage. What the foes leave of it stays on you for the next turn. You walk into a fight wearing ${wears}, and your shell holds ${holds} at first. What goes over that is lost.`,
    `You hit harder by moulting. Once a turn, for ${cost} energy, you throw off all your Shell and gain one Might for every ${per} of it. Each Might adds one damage to every hit you make for the rest of the fight.`,
    `Shell still on from last turn counts double when you moult. If you put on ${some} Shell and moult in the same turn, it gives ${some / per} Might. If it is still on you next turn, it gives ${(2 * some) / per}. So every turn you decide whether to moult now or wait.`,
    "After a moult you are Soft, which means you have no Shell, and the foes smell it. One that was not going to attack attacks you this turn. One that is attacking already does what it shows, so moulting then usually brings no extra damage.",
    `You have ${limbs} limbs. For each one you lose you draw a card fewer, and you never lose the last. The first moult of a turn grows them all back.`,
    "Your old shell lies behind you until your next moult. Cards can stand it up in front of you, push it over on the foes or put it back on you. Some foes use it too.",
    `A run has ${content.acts.length} acts. In each you choose your road over ${eco.daysPerAct - 1} rows of stops and fight a boss at the end. The last stop before a boss is a rest, where you heal ${eco.restHeal / 100}% of your full health or upgrade a card.`,
    `After a fight you may take one of ${eco.offerSize} cards, or none. Take what works with the cards you have. Decks that win often mix two of the ways below.`,
  ],

  ways: [
    {
      name: "One great moult",
      lines: [`Put on Shell, keep it on for a turn so that it counts double, moult once, and use the Might on one or two big attacks. ${card("bigger")} lets your shell hold any amount, and ${card("scraps")} puts what goes over in front of you. ${card("crusher")} and ${card("backout")} count Might several times over.`],
      cards: ["bigger", "scraps", "brace", "takedoor", "skin", "crusher", "backout"],
      relics: ["cuirass", "cover", "cord", "steel", "bed"],
    },
    {
      name: "Several moults a turn",
      lines: [`You can moult once a turn by yourself. ${card("split")} and ${relic("key")} give you more, and ${card("paper")} and ${relic("shoehorn")} as many as you like, for some health each. You need Shell on again before each one, and ${card("eyes")} puts some on straight after a moult. ${card("first")} comes back from your discard pile with every moult, and ${card("spall")} and ${card("skinoff")} do something to every foe each time. ${card("windback")} makes one of them pay in energy and cards, and ${card("attention")} pays when a foe comes for you because of one. Some of the extra moults cost health.`],
      cards: ["split", "attention", "paper", "cant", "eyes", "first", "spall", "skinoff", "windback"],
      relics: ["key", "shoehorn", "stone", "jack", "aniseed"],
    },
    {
      name: "Staying Soft",
      lines: [`Moult early for the Might, then wear no Shell and leave the ${card("plate")}s in your hand. ${card("slip")} and ${card("under")} make hits miss while you are Soft. ${card("teneral")}, ${card("count")} and ${card("stripped")} let you play more each turn for being Soft. ${card("missedme")} gives Might for what did not hurt you. ${card("set")} keeps every hit on you small, though they grow each turn.`],
      cards: ["slip", "under", "teneral", "count", "stripped", "left", "missedme", "set"],
      relics: ["silk", "blanket", "shirt", "grease"],
    },
    {
      name: "Throwing limbs",
      lines: [`Pay for strong cards with limbs, and moult in the same turn to grow them back. Play ${card("one")} before you moult, because it counts the limbs you are missing, and ${card("four")} after it, because it hits once for each limb you have. With ${card("plenty")} the missing limbs bring you cards, and then a moult can wait. Keep some Shell on, or you cannot moult.`],
      cards: ["arm", "eatone", "after", "plenty", "one", "four", "miss"],
      relics: ["peg", "splint", "moss", "bud", "nippers"],
    },
    {
      name: "Using the old shell",
      lines: [`A big moult leaves a big old shell. ${card("topple")} does all the Shell in it as damage to every foe, ${card("stand")} puts it in front of you to take the hits, and ${card("climb")} puts it back on you. Use it before you moult again, because the next one takes its place. ${relic("kettle")} and ${relic("lodger")} both use it up, so one of them is enough.`],
      cards: ["topple", "stand", "climb", "rope", "clout", "claw", "inside", "loaded"],
      relics: ["broom", "kettle", "lodger"],
    },
  ],

  mistakes: [
    "Playing as if Shell were gone next turn. It stays on, so on a turn when nothing hits you it is worth putting some on for the next one.",
    "Putting Shell on and moulting straight away every time. If the foes leave most of it on you, the same Shell gives twice the Might next turn.",
    "Moulting while a foe is winding up. It attacks you this turn because it smells you, and the blow it was preparing still comes next turn.",
    "Attacking first and moulting afterwards. Might only counts on hits you make after the moult, so moult first, unless the foe's own rule gives you a reason to hit it before.",
    `Playing a ${card("plate")} after the first moult when a big blow is coming. ${relic("wedge")}, which you start with, halves what foes do to you the first time you end a turn Soft. With any Shell on you are not Soft.`,
    "Running out of Shell while limbs are missing. With no Shell you cannot moult, and without a moult the limbs do not grow back. Save a card that gives Shell for the next turn.",
    `Feeding a foe and then moulting. ${card("chew")} and ${card("worry")} keep a foe busy for the turn, but when it smells a moult it comes for you after all. Moult first, then feed it.`,
    "Hitting a foe before reading its rule. Some answer a hit at once, in the middle of your turn. Read what stands on a new foe before your first attack.",
    `Drawing a fight out behind your Shell. From turn ${DRAGS.from} on every foe gains Might each turn, and in a boss fight from turn ${DRAGS.boss} on. On Hard the fights of the third act drag on sooner, and the last boss keeps that Might from one shell to the next.`,
    "Upgrading a card at the last rest while badly hurt. The boss is the next stop, and those who lose the last fight walk into it with less health than those who win it.",
  ],

  helps: {
    // ---- Act 1 ----
    watchman: `Have enough Shell on for the whole Charge. It is ${hits("watchman", "charge")} the first time and ${beast("watchman").grows["charge"]!} more each time after. Then it lies on its back for a turn and cannot smell you. Moult and hit it then, because it is Cracked too.`,
    trapjaw: "When it shows Jaws, put on Shell before your first attack, because that attack sets off the bite. On the turns when it stings you can hit it freely.",
    corpse_carrier: `Knock the bodies off with cheap attacks, or with one that hits several times, and keep ${card("crusher")} until they are gone. Or kill the others first: it drops the bodies by itself, but have more Shell on for its next stab.`,
    bombardier: "Hit it as often as you like on the turn it Refills. On a turn when it shows Spray, one hard hit is better than several small ones.",
    sexton: `${sextons} With other foes, kill the Sexton first and nobody is buried.`,
    sexton_hen: sextons,
    grub: `They are weak and come up together. ${card("swing")}, or anything else that hits every foe, clears them.`,
    ked: "Have enough Shell on that its bite does not reach your health. If one is on you already, moult and you are rid of it.",
    pismire: "Don't kill them one at a time. Wear them all down first and finish them in one turn.",
    snail_hunter: "Kill it first if you can. If not, moult on the turn it Reaches in, because Shell does not stop that bite. Don't moult while it Squeaks, or it bites you this turn and the next.",
    squire: `Don't end a turn with your old shell lying there. Kill him before you moult, or use it up in the same turn, with ${card("topple")} for instance.`,
    antlion: "Hit it hardest when you are far down, where your hits do most. Then moult on the turn it shows its Jaws. You are back at the top and it only flings sand.",
    slater: "Break its Shell before each turn in which it sheds a half, because only what is left of it turns into Might, and what it kept on from its last turn counts double. Leave no old shell lying when it sheds the front half, or it eats that and heals.",
    annis: "She shows two blows each turn, one for if you end in Shell and one for if you end Soft. Read both and end the turn in the way that costs you less.",
    stag: "Moult on the turn it Throws you, and the fall takes nothing. Then put on all you can for the next turn, when it comes down on you.",
    wallfish: "Do not bring it to half its health before you can break the lid soon after, because each turn it stays in there it shoots one dart more. The hit that breaks the lid is spent on it, so break it with a small card and keep the large one. Moult while it is in there, since it cannot smell you, but have some Shell on again before you end the turn.",
    hornet: `Have ${rule("hornet", "limbs").left} Shell more on than it hits you for, and you keep your limbs. A moult gives back every limb it has taken, so moult while you still have one to spare.`,
    dor: "Hit it every turn, even if only a little, because what you do not roll away comes back heavier. On a turn when the ball will reach you, have Shell on for its whole weight.",
    forty_legs: "Hit it as often as you can, because a small hit takes off a pair of legs just as a big one does. Moult when most of them are off: when it smells you it also attacks once for each pair.",

    // ---- Act 2 ----
    victuallers_man: `Keep some Shell on while they sharpen. Have as much as you can on turn ${rule("victuallers_man", "waits").until}, and in the turn you kill the first of them, because that is when the others cut.`,
    sabre_wasp: `End the turn when it shows Drill in less than ${rule("sabre_wasp", "lays").shell} Shell and it leaves no Grub. If you have a Grub in your hand, moult and it is gone.`,
    chinch: `Let its bite reach your health once and keep your big attacks until then. For the next ${rule("chinch", "gorges").turns} turns it does nothing and your hits do double.`,
    dubber: "A moult does your straps up again. Do it on a turn when he stabs you anyway, so that the moult brings no extra blow.",
    spitter: "On the turn it Spits, play your hand down to one card you can do without, because it glues what you are still holding. A moult frees glued cards.",
    long_legs: `Its plate says if the next hit lands or misses. Waste a cheap attack on the miss and use ${card("crusher")} on the hit that lands.`,
    blackbeetle: "Kill it while another foe is still standing, because it may walk into that one instead of you. If it is the last, keep Shell on for one more kick.",
    chucker_out: `Give it one hit of ${rule("chucker_out", "sham").tells} or more early on, and you know if the claw is real. When there are two of them, one claw is real and the other is empty. Keep your Shell for the real one.`,
    earwig: `Leave it alone, and don't moult beside it, until you are ready to kill it fast. If it is dead before turn ${rule("earwig", "broods").turns} ends, no young come out.`,
    earwig_young: `They are weak and come out together. ${card("swing")}, or anything else that hits every foe, clears them.`,
    thumb_splitter: "Wear more Shell than the fist hits for, or none. A little is worst, because the bang then does double. If you want to moult on the turn its arm is folded back, do it before your first card, because a moult does not set the arm off.",
    queue_1: "Kill this one last. If it dies while smaller ones are standing, each of them gets into a bigger suit with full health.",
    queue_2: "Kill the two behind it first, and then this one.",
    queue_3: "Kill the last one first and this one second. If you want to moult, do it before you have hurt the smallest one standing, because a moult puts that one in a bigger suit with full health.",
    queue_4: "Start with this one. When the last in the Queue dies, nobody moves up, but the one in front of it hits once more that turn.",
    death_watch: `Count your cards, and a moult as one of them. Have ${rule("death_watch", "knocks").falls} Shell on when you play the one that brings the ceiling down the first time, and ${rule("death_watch", "knocks").more} more each time after. Then it hurts only the Death-watch.`,
    number_nine: "While its door is shut, play as few cards as you can. Or moult, because then it comes out at you and you can hit it that turn.",
    robber: `Make the last card you play each turn a cheap one, a ${card("cut")} for instance. When it has several, keep your strongest turn for taking ${rule("robber", "robs").drops} health off it, and you get them all back.`,
    upholsterer: "She tells you this turn how much Shell she wants on you at the end of the next. Moult on a turn when she wants little, and put the rest of your Shell on for a turn when she wants much.",
    porter: "Hit hard on the first turns: every relic you get back makes the rest easier. First take one that helps you do damage, and take one for the moult only when you are about to moult.",
    victualler: "Put on Shell for the blow that is coming and not much more, because Shell you still have on as your turn ends makes you Red faster. Moult on the turn it would sit down to eat, and not sooner than you must.",

    // ---- Act 3 ----
    vinegaroon: "Moult first and hit it afterwards. If you want to keep your Shell on for a bigger moult next turn, don't hit it this turn. On a turn when its tail is up, what you keep does not count double anyway.",
    seam_louse: `Hit each of them once before you moult. ${card("swing")}, or anything else that hits every foe, does it with one card.`,
    courser: `When it stops to look, end that turn in ${rule("courser", "courses").under} Shell or hit it once for ${rule("courser", "courses").least} or more. It does not come for you when it smells a moult, so you can moult on that turn for the Might and then hit it.`,
    doorhead: `Keep each hit on it under ${rule("doorhead", "doors").least} and it stays open, so you can reach the foe behind it. On a turn when its blow would hurt too much, shut it with one hit of ${rule("doorhead", "doors").least} or more.`,
    master_gunner: "What you throw off, he throws back. Use up your old shell or stand it in front of you before the turn ends, and he has nothing but his own to load. Moult on the turn after he has fired, when there is least in his claw. Kill him on a turn when he loads. On a turn when he fires, have Shell on before you kill him.",
    barber_surgeon: "Every limb you grow back is one more for him to sew on, so kill him first and be quick. Make your big moult before you end a turn in Shell. If he has sewn you up, make the next moult a small one, or kill him first and the moult costs you nothing.",
    taster: "Play the card you need least first each turn. A moult is no card, so you can moult before that.",
    headsman: "When he Sways, see that another foe has lost more health than you have. Then he cuts that one.",
    petitioner: `Leave it alone until you can kill it in one turn. Until then don't moult, and end your turns in less than ${rule("petitioner", "begs").deep} Shell. It gains health every turn, so don't leave it long.`,
    sir_aubrey: "Go for the Sac and leave Sir Aubrey alone. Don't be slow about it, because Sir Aubrey strikes more often the longer the Sac lives.",
    sac: `Wear it down early, but look at what it bursts for before you finish it. That is ${rule("sac", "roots").bursts} less each turn and nothing from turn ${rule("sac", "roots").ripe} on. Finish it as soon as you can pay the price.`,
    bet_hannaway: "Go for the Stingers first and kill both in one turn. Then your hits do full damage, and her own blows are much weaker.",
    stinger: "Wear one down without killing it, then the other, and finish both in the same turn.",
    lord_left: `On the turn it Pours vinegar, put on ${deed("lord_left", "pours", "pours")} Shell more than you need. It takes that much before the others hit you.`,
    lord_right: "Keep Shell for the turn after the leg has come down. It and the Lord of the Left Seam then hit you three times each.",
    lord_nape: "Hit the other two first, because this one cannot fall before the leg has come down once.",
    kings_leg: "On the turn it comes down, make no hit harder than the hardest blow the Lords show. Then it lands on one of them.",
    kings_tongue: "Each order holds for two turns, so from the second turn on there are always two. The guards come only once a turn. If you have to break one, do it first and with Shell on, and after that do all you like.",
    dowager_1: "When it climbs out, break the empty one in front of it in the same turn, with small hits. Then use your biggest hits on the Dowager, because it is Cracked.",
    dowager_2: "Do the same again when this one climbs out. Break the empty one first and it gets no Shell and stays Cracked.",
    dowager_3: `This one cannot fall before it has struck you once. That is ${hits("dowager_3", "stick")} in all, in the turn after it has climbed out, so have Shell for it before you break the one before. If you moult in the turn it climbs out, it comes for you at once instead, for ${hits("dowager_3", "lunge")}.`,
    dowager_empty_1: empty,
    dowager_empty_2: empty,
    king_at_nineteen: "Break the suit's Shell and you can reach the Lords. Moult on the turn the claw falls, and keep cards that give Shell for after the moult, because all of them pull. Hit them the turn after, when they are on their knees and Cracked.",
    lord_claw: "Have Shell for the turn the claw falls. Once it is lifted it falls next turn, even if you moult and the others are on their knees.",
    lord_legs: "Kill the Lord in the Head before this one, or the suit keeps getting new Shell and you cannot reach it.",
    lord_head: `Kill this one first. As long as it lives it gives the suit ${deed("lord_head", "visor", "visor")} Shell every second turn, and you have to break that before you can hit a Lord.`,

    // ---- the last fight ----
    loy_king: `Have Shell on for the turn after Loy lifts the arm. Have some on when you break the shell as well, because it comes down on you that same turn, for ${hits("loy_open", "tumbles_king")}. If you keep Loy from moving then, it only comes a turn later.`,
    loy_number_nine: "Play few cards while the door is shut. Or moult, because then Loy comes out at you and you can hit the shell that turn.",
    loy_robber: "Make the last card you play each turn a cheap one. Put on all the Shell you can for the turn after Loy climbs.",
    loy_victualler: "Put on Shell for the blow that is coming and not much more. Moult on the turn Loy would sit down to eat, and not sooner than you must.",
    loy_stag: "Moult on the turn Loy Throws you, because without Shell the fall takes nothing. Then put on all the Shell you can for the next turn.",
    loy_wallfish: "Wear little Shell on the turn Loy Rasps, because Loy puts on what comes off you. Put on all you can for the Dart, which comes the turn after it is drawn back.",
    loy_hornet: "Moult while you still have a limb to spare, or Loy carries you off, and Shell does not stop all of that. On the turn Loy Circles, put on Shell for the Sting that comes next.",
    loy_dor: "Hit Loy hard every turn, or the ball comes over you, and it is heavier each time. On a turn when it will reach you, have Shell on for the whole weight of it.",
    loy_forty_legs: "Hit Loy as often as you can, because a small hit takes off a pair of legs just as a big one does. Moult when most of them are off.",
    loy_upholsterer: "End your turn with as near the Shell Loy named as you can. When it is little, take the turn to moult.",
    loy_porter: "You have no relics as long as Loy has them on, so play the cards that do it alone. Hit hard, and take back the one first that helps you hit harder.",
    loy_her: `Make your first hit each turn a small one. On the turn Loy is about to climb out, knock Loy's Shell off, because what is left of it makes the ${card("crusher")} hit harder.`,
    loy_you: "Win with a few great attacks, because each one you play is one more hit on you. Knock Loy's Shell off before you moult, or Loy moults it into Might.",
    loy_squire: "Hand over what the turn’s blow would not need, for energy that gets you ahead. Before you take off the first third of Loy’s health, have your most Shell on for the turn after, because all of it comes back at once.",
    loy_dressed: "Put on all the Shell you have for the first turn. After it Loy only Cuts, and what you handed over is Shell that you have to break.",
    loy_cast: "Break it quickly. This one does not come down on you, and Loy is out in the open again. Leave no other old shell lying.",
    loy_open: `Hit as hard as you can now. What Loy loses here is missing from the next shell, down to a quarter of its health. Have Shell on for Loy's first hit each turn (on Hard, the first ${FINDS.hard}), since no limb and no old shell takes it for you. Leave no old shell and don't moult, or Loy gets into the old shell and hits you on the way.`,
  },
};
