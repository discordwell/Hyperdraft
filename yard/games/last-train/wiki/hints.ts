// What we tell a player of Last Train beside the rules, in the one form every game's wiki reads (packages/wiki/src/hints.ts,
// docs/yard/shell/wiki.md "Hints"): how to play, ways to win, what beginners get wrong, what helps against each foe, what
// goes well together. The words a player types for a page are terms.ts's `asks`.
//
// - Every line is true of the rules as they are, and test/hints.test.ts holds it: a number is read from the pack here where
//   it can be, a turn is held there to the foe's own moves, and a pair is played there. A new foe with no line is named by it.
// - The first sentence of a mistake stands as its head, so it is whole alone.
// - `play` is the steps of the page How to play (entries.ts `how`), which are drawn there with their pictures: one text.
// - `play`, `ways` and `mistakes` name no foe of Act 2 or 3, which the wiki keeps back until a run gets there. They say what
//   kind of foe it is.
// - A pair is written once, under one of its two things: the wiki sets it on the pages of both. Written under both, a card
//   with several partners would show the same pair twice.

import { bare } from "../../../packages/wiki/src/entries.ts";
import type { Hints, Way } from "../../../packages/wiki/src/hints.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FOES } from "../content/foes.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey, FoeKey } from "../content/keys.ts";
import { ashTuning } from "../mechanics/ash/tuning.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { entries } from "./entries.ts";
import { actOn, numberOn } from "./reads.ts";

const t = trainTuning(game);
const ash = ashTuning(game);
const BURSTS = FOES.bessemer.data.bursts!;
const { handCap } = game.content.economy;
const { turn, hard = [], run = [] } = entries.how!;
const c = (k: CardKey): string => KINDS[k].name;
const fit = (k: FittingKey): string => FITTINGS[k].name;
/** A foe's name inside a sentence, where its article is no capital: "the Hook Car". */
const foe = (k: FoeKey): string => `the ${FOES[k].name.replace(/^The /, "")}`;
/** The first number of a kind on a card's side. */
const played = (k: CardKey, kind: "hit" | "heat" | "block" | "spend"): number => numberOn(k, "played", kind);
const coupled = (k: CardKey, kind: "hit" | "heat" | "block" | "spend"): number => numberOn(k, "coupled", kind);
/** What a coupled card gives each time the thing it waits for happens. */
function eachTime(k: CardKey, kind: "hit" | "block" | "energy"): number {
  const a = actOn(k, "coupled", "on").then.find((x) => x.do === kind) as { readonly n?: unknown } | undefined;
  if (typeof a?.n !== "number") throw new Error(`wiki/hints.ts: a coupled ${c(k)} gives no ${kind} for what it waits for`);
  return a.n;
}

/** The form with our own ids in it, which their types hold. That no foe is without a line is the test's to say, so a new one does not stop the build. */
type Told = Omit<Hints, "ways" | "helps" | "pairs"> & {
  readonly ways: readonly (Way & { readonly cards: readonly CardKey[]; readonly relics: readonly FittingKey[] })[];
  readonly helps: Readonly<Partial<Record<FoeKey, string>>>;
  readonly pairs: Readonly<Partial<Record<CardKey | FittingKey, { readonly cards?: readonly CardKey[]; readonly relics?: readonly FittingKey[]; readonly line: string }>>>;
};

/** Said of both of two that are one kind to a player. */
const BRAND_HANDS = "One climbs onto your front carriage and one onto the back. Put your best card between two you can spare, and fell them one at a time.";
const OUTRIDERS = `Each Outrider goes for the first carriage of its own colour, and for you if there is none. Most carriages that hit are blue, so fell the ${FOES.outrider.name} first.`;
/** What a Cinder thrown with a Slingshot deals. */
const THROWN = (actOn("slingshot", "played", "while") as { readonly n?: number }).n;
/** How often a coupled Buckshot hits. */
const SHOTS = actOn("buckshot", "coupled", "hit").times;
/** The Block a Straw Cow played gives once a carriage has been destroyed. */
const STRAW = (() => {
  const a = actOn("straw_cow", "played", "if").then[0];
  if (a?.do !== "block") throw new Error("wiki/hints.ts: a Straw Cow played gives no Block for a carriage destroyed");
  return a.n;
})();
const TURN_DRAG = FOES.turntable.cycle.flatMap((m) => m.does).flatMap((d) => ("train" in d && d.train === "drag" ? [d.n] : []))[0];
const HERD = FOES.night_herd.data.herd!;

export const hints = {
  play: [...turn, ...hard, ...run].map((step) => `${step.head}. ${bare(step.text)}`),
  // Best told first: a page with room for five shows the five a new player can follow. The turn each takes off was counted,
  // 2026-12-24: the damage of each turn on a foe with health to last, nine starters and seven cards of the way on five
  // carriages, 40 shuffles, with a Highball every turn and with none.
  ways: [
    {
      name: "Cows",
      lines: [
        `Every cow aboard adds 1 to each hit and each Block its carriage makes. ${c("cowhand")} and ${c("cattle_car")} bring them. ${c("buckshot")} hits ${SHOTS} times and counts each cow every time, and ${c("stock_pen")} turns them into Block.`,
        "It grows a little with every pass, and is strong from about turn 4.",
        "It is weak to a foe that goes for the carriage that hits hardest, for that is where your cows are. The cows themselves move to the next carriage.",
      ],
      cards: ["cowhand", "cattle_car", "buckshot", "stock_pen"],
      relics: ["salt_lick", "open_gate"],
    },
    {
      name: "Heat",
      lines: [
        `${c("coal_shovel")} and ${c("hot_box")} generate Heat every pass, and ${c("steam_hammer")} spends ${coupled("steam_hammer", "spend")} of it on one big hit. Let the rest pile up for a ${c("firebox_blast")} or a ${c("well_done")}, which turn each Heat into ${played("firebox_blast", "hit")} damage.`,
        `A ${c("slow_roast")} behind them hits for all the Heat your train generated in the pass, and spends none of it.`,
        "It takes off about turn 3, when the first big Blast is ready.",
        `It is weak to three small foes, unless you have a ${c("scalding_jet")}, and to a foe that halves your Heat.`,
      ],
      cards: ["coal_shovel", "hot_box", "steam_hammer", "slow_roast", "firebox_blast", "well_done", "scalding_jet"],
      relics: ["breakfast_shovel", "superheater"],
    },
    {
      name: "Wrecking your own train",
      lines: [
        `${c("powder_car")}, ${c("ghost_car")} and ${c("dead_mans_switch")} pay when they are destroyed, so you set them off yourself with ${c("kerosene")}, ${c("cut_loose")} or ${c("loose_coupling")}. ${c("udder_destruction")} ends a fight with a full train.`,
        `A ${c("powder_car")} with ${c("kerosene")} behind it, both coupled on turn 1, goes off as turn 2 ends. Its card is back in your hand on turn 3.`,
        `It is weak when the pieces come one at a time: a ${c("powder_car")} with nothing to set it off just sits there.`,
      ],
      cards: ["powder_car", "kerosene", "ghost_car", "dead_mans_switch", "cut_loose", "loose_coupling", "udder_destruction"],
      relics: ["crash_helmet", "salvage_hook"],
    },
    {
      name: "Block that hits",
      lines: [
        `${c("cowcatcher")}, ${c("buffer_stop")} and ${c("brace")} give you Block every pass. ${c("bull_bar")}, ${c("cow_tipping")} and ${c("ram")} turn that Block into damage.`,
        "It has no one big turn. It works from about turn 3 and then goes on evenly, while little gets through to you.",
        "It is weak to foes with a lot of health that grow fast, and late in the run to foes that carry off your best Block carriage.",
      ],
      cards: ["cowcatcher", "buffer_stop", "bull_bar", "cow_tipping", "ram"],
      relics: ["shock_absorber", "horn_caps"],
    },
    {
      name: "Repeats",
      lines: [
        `A few good carriages, made to go again and again. ${c("double_shift")} and ${c("coupling_rod")} do it, ${fit("brass_bell")} does it to your front carriage, and a ${c("flywheel")} at the back hits for all of it.`,
        `It takes off about turn 3, the first time you Highball with a ${c("flywheel")} in place.`,
        `It is weak to Drag, which holds the back of the train where the ${c("flywheel")} rides, and to foes that stand on the one carriage everything leans on.`,
      ],
      cards: ["double_shift", "coupling_rod", "trip_hammer", "flywheel", "ratchet"],
      relics: ["brass_bell", "loose_screw"],
    },
    {
      name: "Cinders",
      lines: [
        `Highball often, and burn what it leaves in the ash pan. ${c("ash_hopper")} hits one foe for each Cinder, ${c("spark_shower")} hits them all, and ${c("ash_blanket")} gives you Block for each.`,
        "It takes off the turn after your first Highball with three or more carriages.",
        "It is weak in the first turns, with no train to make Cinders, and in a deck where the cards that burn them don't come.",
      ],
      cards: ["ash_hopper", "spark_shower", "ash_blanket", "clinkers_rake"],
      relics: ["bigger_whistle", "asbestos_gloves"],
    },
    {
      name: "A big hand",
      lines: [
        `${c("mail_car")} and ${c("hot_lunch")} draw more cards, a coupled ${c("dining_car")} gives you ${eachTime("dining_car", "energy")} energy every turn to play them, and ${c("whistle_stop")}, ${c("kitchen_car")} and ${c("ticket_punch")} turn a busy turn into damage.`,
        `It takes off about turn 3, with ${c("mail_car")}, ${c("dining_car")} and one that hits all riding.`,
        `It is weak early in the run: drawing more ${c("headbutt")}s wins nothing, so find the cards that hit first.`,
      ],
      cards: ["mail_car", "dining_car", "whistle_stop", "kitchen_car", "ticket_punch", "hot_lunch"],
      relics: ["mailbag", "dinner_triangle"],
    },
  ],
  mistakes: [
    `You play every card and couple none. Couple one or two a turn from the start. What you play works once, and what you couple works every turn for free. A ${c("headbutt")} deals ${played("headbutt", "hit")} when you play it. Coupled it deals ${coupled("headbutt", "hit")} each time, so after three times it has done as much, and it goes on.`,
    `You never pull the lever. A Highball is worth its ${t.highball} energy when your carriages together do more than the card you would have played for it, and always when it fells a foe, for that foe never makes its move. In your first fights that is mostly the last turn. Later, with a good train, it is often.`,
    "You pull Highball on the turn a foe puts Drag on you. The Highball clears your Drag first, and then the foe adds new Drag. Pull it the turn after, and your next pass runs whole.",
    `You stand your best card at the back. The back carriage is what the ${FOES.heeler.name}s bite and what ${foe("hook_car")} takes, and later foes go for it too. Put a ${c("brace")}, a spare ${c("headbutt")} or a Cinder there.`,
    `You couple the card that spends ahead of the one that makes. ${c("coal_shovel")} goes ahead of ${c("steam_hammer")}. The other way round the Hammer has nothing to spend the first time.`,
    `You end the turn with Cinders in your hand and energy left. Each one burns you for ${ash.burn}, and Block doesn't stop it. Couple one for ${t.layFloor} energy on an empty carriage at the back: it no longer burns, and it takes the next bite, hook or Drag for you.`,
    `You take cards that need a partner you don't have. ${c("runaway_boiler")} and ${c("condenser")} do little alone. A dashed sign on an offered card means nothing in your deck goes with it yet. Early on take cards that hit or guard by themselves, such as ${c("cowhand")} or ${c("cowcatcher")}.`,
    `You take a ${c("mail_car")} early. It draws you more ${c("headbutt")}s and ${c("brace")}s, and leaves no energy to play them. Take cards that hit first, such as ${c("trip_hammer")} or ${c("cowhand")}, and a ${c("mail_car")} once there is something worth drawing.`,
    "You go Wide open to get a fight started. You have the train for one more turn, and then you pay to couple it all again while the foes go on. Build first, and pull it when the two big passes finish the job.",
    "You sit behind Block to wait it out. Nearly every foe gains Strength as it moves, so the hit you stop now gets through later. Block the big turns, and let your train do the hitting meanwhile.",
  ],
  helps: {
    // ---- Act 1 ----
    yard_bull: "His third move is the big one, and it is bigger each time round. Couple your best cards on turn 1. On turn 2 he puts Drag on you: Highball on turn 3 to clear it, and Block what you can of the big hit.",
    heeler: `From turn 2 one of them bites your back carriage every turn. Couple the good card in front and a ${c("brace")} or ${c("headbutt")} behind it.`,
    brand_hand: BRAND_HANDS,
    brand_hand_rear: BRAND_HANDS,
    fence_rider: `Three of them, with little health. A card that hits every foe is best, such as ${c("powder_car")} or ${c("scalding_jet")}. One big hit on a single Rider is mostly wasted.`,
    rustler: "They climb onto the card you coupled last, one on turn 1 and one on turn 2. Couple the good card first and a cheap one after it.",
    cow_tipper: `One climbs onto your middle carriage on turn 1 and the other on turn 3. Two turns after climbing on, he tips the carriage off the train. Leave them a ${c("headbutt")} in the middle, or fell him before that.`,
    notice_imp: `He charges you damage for every loaded carriage. On turn 1 he climbs onto your third one, or your back one if you have fewer, and stays there. Give him a ${c("headbutt")} to stand on, and couple nothing weak besides it.`,
    gandy_dancer: "Every third turn each of them makes them both stronger. Put everything into one until it falls.",
    rodeo_clown: `Your carriages can't reach past the clowns, but a card you play can. Let the train deal with the clowns, and play your hand at ${foe("bronc_rider")}, who does the real damage.`,
    bronc_rider: "Your carriages can't reach him past the clowns, but a card you play can. Play your hand at him, for he does the real damage, and let the train deal with the clowns.",
    brand_inspector: `He climbs onto your front carriage and stops it. On turn 3 he hits it, and on turn 4 he climbs onto whatever is in front by then. Keep a ${c("brace")} or a ${c("headbutt")} in front, put another there when it is gone, and stand your best cards behind.`,
    ramrod: `On turns 2 and 5 he hits your front carriage and your back one. Stand spares at both ends and the good ones between. Every third turn he calls a ${FOES[FOES.ramrod.data.calls!.foe as FoeKey].name}, who falls quickly.`,
    milk_train: "Every third turn it hits you very hard, and the turns between are light. Hit it on the light turns, and on turns 3 and 6 play your Block first.",
    hangman: `Beat the engine and you have won, whether the hook still stands or not. The ${FOES.hook_car.name} takes your back carriage every other turn, and he hits harder for each one it holds, so keep a Cinder or a spare card at the back.`,
    hook_car: `It has little health, and your carriages go for it by themselves until you set your sight on ${foe("hangman")}. Fell it if it holds a card you need: the card drops into your discard pile, and the Strength it gave him is gone.`,
    riverboat_queen: "She bets you can't deal her as much damage as she says this turn. Do it, and she loses that much more and doesn't hit you, but the next bet is double. Meet the low bets, and let a high one go when you have the Block for it: she starts low again. From two thirds of her health she bets on your Block, so keep Block cards for then.",
    medicine_show: "Each turn he gives you a free bottle. Drink it and he does this turn's act once more; leave it and he gets stronger for good. Look at his act before you decide, and don't let the fight get long: he gives you two a turn from turn 2, and three from turn 4.",
    // ---- Act 2 ----
    model_one: "It hits harder with every move, so don't let the fight run long. Couple all you can on turns 1 to 3, Highball from turn 2, and have it down by turn 4 or 5. On Hard it hits hard from turn 1, and it moves before a Highball: Block first.",
    rail_gang: "They put Drag on you one turn and hit hard the next. Highball on turns 2, 4 and 6, when the big hit comes: that clears the Drag.",
    committee_man: `He goes for your front carriage, and ${foe("chair")} for your third. Put ${c("brace")}s in those two places and the good cards elsewhere.`,
    chair: `The Chair goes for your third carriage, and ${foe("committee_man")} for your front one. Put ${c("brace")}s in those two places and the good cards elsewhere.`,
    wire_stringer: `${FOES.fence.name} stands in the way of your carriages, so play your cards past it at her. She calls another when it falls.`,
    fence: `It stands in the way and pricks you for ${FOES.fence.data.pricks} each time you hit it, and Block doesn't stop that. Use one big hit on it, not many small ones, and play your cards past it at ${foe("wire_stringer")}.`,
    bailiff: "On turns 1, 3 and 5 he takes money if any of his hit gets through. Block all of it on those turns.",
    repo_man: "On turn 1 it climbs onto your third carriage, and on turn 2 it hits that carriage. Stand a spare there.",
    slag_ladle: "They set your front carriage and your hardest hitter alight. An alight carriage activates twice in every pass, so Highball before it burns up. Its card comes back to your hand, and you can couple it again.",
    tuba: `Fell ${foe("drum")} first. It has less than half the Tuba's health, and it is what makes them both hit harder. The Tuba climbs onto your back carriage and the Drum onto your front one, so your spares go there. On Hard the Tuba moves before a Highball: Block first.`,
    drum: "Fell it first. It has less than half the Tuba's health, and it is what makes them both hit harder. The Drum climbs onto your front carriage and the Tuba onto your back one, so your spares go there. On Hard the Tuba moves before a Highball: Block first.",
    cold_front: "On turns 1, 4 and 7 it halves your Heat, and the card you coupled last sits out the next pass. Spend your Heat before you end those turns, and couple your least important card last.",
    model_two: `On turns 3 and 6 it rolls through your train from the front, three carriages deep or more. Put ${c("brace")}s in front and the good cards at the back, and play Block on those turns. A ${c("straw_cow")} in front stops the whole hit.`,
    auditor: "On turn 1 he climbs onto your third carriage and stays there, so stand a spare in that place. On turns 2, 4, 5 and 7 he charges you damage for every loaded carriage. Couple what hits hard, and play the weak cards or leave them.",
    turntable: `On turn 2 it turns your train round, and on turn 5 it turns it back. Build one that works both ways, such as a ${c("double_shift")} with a good card on each side. On turn 3 it adds ${TURN_DRAG} Drag: Highball on turn 4.`,
    bessemer: `Fill your ash pan until it bursts. With ${BURSTS.at} Cinders or more in the pan as its turn comes, it loses ${BURSTS.per} health for each and doesn't attack, so Highball from the first turn. Every Cinder short of that gives it 1 Strength. If your train doesn't Highball much, burn them with ${c("clinkers_rake")} or ${c("ash_hopper")} instead.`,
    copy_works: `On turns 1, 3 and 5 it casts its copies, and nothing you deal comes back to you: Highball then. On turns 2, 4 and 6 the copies hit you for half the damage your carriages deal, so play Block, and hit it with cards from your hand: only what your carriages deal counts.`,
    company_town: `It builds models out of its own health and mends them out of it too, so what your carriages do to them is not wasted. Your cards can hit it past them: finish it that way. It shells your back carriage every turn, so a ${c("brace")} goes there. The turn after it is down to half its health its house lands: have Block or hard hits for it.`,
    company_house: "It hits you once, for the health it has left. Damage takes that down and Block stops it, one for one, so use what your hand has. It lands after the pass, so your carriages hit it only if you Highball.",
    town_model: "Put everything into one of them until it falls. A model that falls stops hitting, and one left standing is mended and hits on.",
    // ---- Act 3 ----
    outrider: OUTRIDERS,
    outrider_white: OUTRIDERS,
    outrider_yellow: OUTRIDERS,
    tie_burner: "He sets your front carriage alight, so have a hard hitter there to activate twice. On turn 2 comes his biggest hit: Highball that turn, and put the rest of your energy into Block.",
    coyote: "When one falls the other goes mad and hits enormously hard. Wear them both down evenly and drop them in the same turn. Hits on every foe do that by themselves.",
    hound: "Each bites harder for every hound still standing. Put everything into one, before their hard bite on turn 2 if you can, and all the others bite less. On Hard more wait behind them, and as one falls the next takes its place at once. There the others bite less only when none waits, so Block on turn 2.",
    night_rider: "Hit the two riders and leave the herd alone, so play no cards that hit every foe. The riders sing on turn 2 and both hit hard on turn 3: Highball that turn, and Block. On Hard they can't fall while they sing, and the song brings them back to half their health: couple cards then, and hit them after it.",
    night_herd: `Leave the cows alone, and play no cards that hit every foe. If they fall you are trampled for ${HERD.stampede}, and if you spare them ${HERD.spared} join you for the rest of the run.`,
    vulture: `The cards you play do them only half damage, so couple your hitters and let the train shoot. On Hard each moves before it falls, so fell the one whose move costs you least. Each in turn carries off the carriage that gave you the most Block. Let it have a ${c("brace")}, and Block the turn after, when that bird hits hardest.`,
    mail_engine: `On turns 2, 4 and 6 it hits very hard: Block then. Fell ${foe("gun_car")} before it.`,
    gun_car: `Fell it first. It hits many times, so it gains most from the Strength ${foe("mail_van")} gives all three.`,
    mail_van: `It stops your third carriage, so stand a ${c("brace")} there. It gives all three of them Strength, which does most for ${foe("gun_car")}: fell that one first.`,
    drover: "Smoke hides their move until you hit them that turn. The order never changes, so count: a hit, then Drag and a hit, then a hit on your middle carriage. Highball on turns 3 and 6.",
    trestle_foreman: "While both Sawyers stand, each Highball or Wide open costs you your back carriage. Keep something cheap at the back and pay with it. Set your sight on the Foreman and leave the Sawyers for last: he hits far harder than they do. On Hard his Strength gets past your Block, so don't try to sit him out.",
    sawyer: `One of the two saws every turn, and if you Highball or go Wide open then, your back carriage is gone. Keep something cheap at the back and pay with it. Set your sight on ${foe("trestle_foreman")} and leave the Sawyers for last.`,
    hangmans_widow: "The two hooks take your back carriage by turns, and she hits harder for each one they hold. Keep two spares at the back. Your carriages go for the hooks by themselves: let them, for the fight is not over until the hooks have fallen too.",
    her_hook: "The two hooks take your back carriage by turns, so keep two spares there. Your carriages go for them by themselves: let them. Each drops the cards it holds as it falls, and the Strength they gave the Widow is gone.",
    devil: "He makes two moves a turn. On odd turns he hits you and adds Drag, on even turns he destroys your hardest hitter and hits you again. Highball on the even turns to clear the Drag, and fill every carriage. On Hard his Strength gets past your Block, so each turn costs you more than the last.",
    devil_table: "What hits belongs at the front of your train: only your front carriages reach him. Block and Heat can stand at the back. Highball to bring up one more, but think twice when his dinner is served, for it hits for each place beside him. At half his health he drops back along your whole train, so load every carriage by then. On Hard his Strength gets past your Block, so each turn costs you more than the last.",
    devil_aboard: `He climbs on at the back and kicks off one carriage after another on his way to the cab. Every carriage between you and him is time, so couple spares and don't go Wide open early. A ${c("cowlossus")} belongs at the very back: there it takes two kicks. Stand it further forward and he comes aboard there, past every carriage behind it. On Hard his Strength gets past your Block, so each turn costs you more than the last.`,
    devil_moon: "While the moon is dark nothing can hurt him: couple carriages, and save your energy, for you keep what you don't use. Spend it at full moon, when your damage counts double. At half his health he puts the moon out and your next turn is dark, so save the rest. He hits harder for each card you keep, so hold only what you need. On Hard his Strength gets past your Block, so each turn costs you more than the last.",
  },
  pairs: {
    buckshot: { cards: ["cattle_car"], line: `Couple ${c("cattle_car")} behind ${c("buckshot")}: a cow climbs onto it every pass, and each cow counts for all ${SHOTS} of its shots.` },
    double_shift: { cards: ["cowhand"], line: `Couple ${c("double_shift")} behind the carriage with the most cows, such as a ${c("cowhand")}: it goes twice, and every cow aboard counts both times.` },
    cowcatcher: { relics: ["brass_bell"], line: `With ${fit("brass_bell")}, a ${c("cowcatcher")} in front gives its Block twice. Every hit that Block stops completely puts a cow aboard, and the next Block is bigger.` },
    ratchet: { relics: ["brass_bell"], line: `${fit("brass_bell")} repeats your front carriage every pass, and a coupled ${c("ratchet")} deals ${eachTime("ratchet", "hit")} each time.` },
    governor: { relics: ["brass_bell"], line: `The first repeat each turn gives you energy with a coupled ${c("governor")}, and ${fit("brass_bell")} makes sure there is one in every pass.` },
    flywheel: { relics: ["bigger_whistle"], line: `In a Highball every carriage ahead of a ${c("flywheel")} has just repeated, and it hits for each. With ${fit("bigger_whistle")} that costs no energy.` },
    perpetual_mootion: { cards: ["open_her_up"], line: `Play ${c("open_her_up")} and you Highball in the middle of your turn. With ${c("perpetual_mootion")} coupled, every carriage that repeats draws a card you can still play.` },
    barn_dance: { cards: ["double_shift"], line: `With ${c("barn_dance")} coupled, the carriage a ${c("double_shift")} sends again takes on a cow each time, so it hits harder every pass.` },
    salvage_crew: { cards: ["trip_hammer"], line: `A coupled ${c("trip_hammer")} hits in the pass and again on the first card you play, and with ${c("salvage_crew")} each hit draws a card.` },
    kerosene: { cards: ["powder_car"], line: `Couple ${c("kerosene")} right behind a ${c("powder_car")}: the ${c("powder_car")} burns up as your next turn ends, and that sets it off at every foe. Then the ${c("kerosene")} lights the next carriage ahead, so don't stand your best card there.` },
    dead_mans_switch: { cards: ["cut_loose"], line: `Take a ${c("dead_mans_switch")} off the back with ${c("cut_loose")}: that counts as destroying it, so every other carriage activates. You get the card back in your hand, and the energy to couple it again.` },
    loose_coupling: { cards: ["powder_car"], line: `Play ${c("loose_coupling")} with a ${c("powder_car")} at the back: you gain ${played("loose_coupling", "block")} Block, and the ${c("powder_car")} goes off at every foe.` },
    ghost_car: { cards: ["kerosene"], line: `Couple ${c("kerosene")} behind a ${c("ghost_car")}: it burns up, couples again by itself the next turn, and hits harder each time.` },
    spare_parts: { cards: ["wrecking_crane"], line: `A ${c("wrecking_crane")} smashes the carriage ahead of it for damage, and ${c("spare_parts")} couples that carriage again next turn, for the Crane to smash once more.` },
    scrap_heap: { cards: ["rolling_blaze"], line: `After a ${c("rolling_blaze")}, or after going Wide open, every carriage that burned up counts for the rest of the fight, so a ${c("scrap_heap")} you draw later hits for all of them.` },
    twice_cooked: { cards: ["rolling_blaze"], line: `Couple ${c("twice_cooked")} at the back and play ${c("rolling_blaze")}. Your train burns up from the front, and every card ahead of it comes back upgraded and costs nothing to couple.` },
    all_change: { cards: ["dead_mans_switch"], line: `Stand a ${c("dead_mans_switch")} in front and play ${c("all_change")}: it comes off first, so every other carriage activates once more before it is back in your hand.` },
    carry_on: { cards: ["till_the_cows_come_home"], line: `With ${c("carry_on")} coupled, energy you don't use is there next turn. Save it up, and ${c("till_the_cows_come_home")} makes one more pass for each.` },
    fire_drill: { cards: ["rolling_blaze"], line: `With ${c("fire_drill")} coupled, a train set alight by ${c("rolling_blaze")} or Wide open burns up a turn later, so you get one more pass with everything activating twice.` },
    go_down_swinging: { cards: ["straw_cow"], line: `A hit that destroys a ${c("straw_cow")} stops there. With ${c("go_down_swinging")} coupled it does its Play line as it goes, and you gain ${STRAW} Block against the hits that follow.` },
    moove_over: { cards: ["straw_cow"], line: `With ${c("moove_over")} coupled, move a ${c("straw_cow")} to the place a foe is going for: the hit that destroys it goes no further.` },
    emergency_brake: { cards: ["powder_car"], line: `${c("emergency_brake")} makes the carriage behind it sit out. Couple a ${c("powder_car")} there: it goes off when it is destroyed, whether it sits out or not.` },
    whistle_stop: { cards: ["mail_car"], line: `Couple ${c("whistle_stop")} right behind a ${c("mail_car")}: the card the ${c("mail_car")} draws is an extra one, so ${c("whistle_stop")} hits in the same pass.` },
    porter: { cards: ["mail_car"], line: `A coupled ${c("mail_car")} draws in every pass, and with ${c("porter")} each extra card is ${eachTime("porter", "block")} Block for that turn.` },
    baggage_car: { cards: ["ticket_punch"], line: `With ${c("baggage_car")} coupled you keep your hand from turn to turn, up to ${handCap} cards, and ${c("ticket_punch")} hits for every card in it.` },
    deja_moo: { cards: ["cowlossus"], line: `With ${c("deja_moo")} coupled, play a ${c("cowlossus")} last: each turn starts with that hit again, for no energy, until you play another card.` },
    youre_hired: { cards: ["double_shift"], line: `Couple a ${c("double_shift")} right behind a foe that ${c("youre_hired")} put on your train, and he deals his blow twice each pass.` },
    look_no_hooves: { cards: ["perpetual_mootion"], line: `Coupled, ${c("look_no_hooves")} gives you a hand only after a Highball, but in its extra passes every carriage repeats, and with ${c("perpetual_mootion")} coupled each repeat draws a card.` },
    return_ticket: { cards: ["steam_hammer"], line: `Play ${c("return_ticket")}, then a ${c("steam_hammer")}: the Hammer comes back to your hand for a second hit. Have Heat for both.` },
    pressure_cooker: { cards: ["firebox_blast"], line: `${c("pressure_cooker")} costs nothing and turns all your Block into Heat, and ${c("firebox_blast")} turns each Heat into ${played("firebox_blast", "hit")} damage. Do it on a turn no foe hits hard, or when it wins the fight.` },
    runaway_boiler: { cards: ["firebox_blast"], line: `Play ${c("runaway_boiler")} just before a ${c("firebox_blast")}: the Boiler doubles your Heat and the Blast spends it all, so none is left to burn you.` },
    slow_roast: { cards: ["stokers_pride"], line: `With ${c("stokers_pride")} coupled your train generates twice as much Heat, and a ${c("slow_roast")} at the back hits for all of it without spending any.` },
    branding_iron: { cards: ["buckshot"], line: `Couple ${c("branding_iron")} right behind a ${c("buckshot")}: each of its ${SHOTS} shots generates a Heat.` },
    iron_hide: { cards: ["cow_tipping"], line: `With ${c("iron_hide")} coupled your Block stays from turn to turn, and a coupled ${c("cow_tipping")} hits for half of it every pass without using it up.` },
    ash_blanket: { cards: ["ash_hopper"], line: `Couple both: ${c("ash_hopper")} burns every Cinder in your ash pan in the pass, and with ${c("ash_blanket")} each one gives you ${eachTime("ash_blanket", "block")} Block for that turn.` },
    slingshot: { cards: ["shake_the_grate"], line: `${c("shake_the_grate")} puts Cinders in your hand and ${c("slingshot")} puts in more. This turn you can throw them all, and those in your ash pan, for ${THROWN} damage each.` },
    rivet_gun: { cards: ["milk_it"], line: `Play ${c("milk_it")}, couple a ${c("rivet_gun")} and then two more cards. As your turn ends the ${c("rivet_gun")} does its Play line too, and that hits once more for each card you coupled: four times.` },
    mad_cow: { cards: ["cowcatcher"], line: `A hit your Block stops completely puts a cow on both a coupled ${c("cowcatcher")} and a coupled ${c("mad_cow")}, and the ${c("mad_cow")} hits back as well.` },
  },
} satisfies Told;
