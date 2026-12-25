// What the wiki tells a player beside the rules, in the form every game's wiki reads (packages/wiki/src/hints.ts): how a
// run goes, what decks win, what beginners get wrong, and what helps against each thing. Each line follows from the
// rules (mechanics/cage/words.ts `CAGE_RULES`, mechanics/cage/foes) or from what first-time players did; a rule that
// changes takes its line here with it. test/hints.test.ts holds every thing to a line, every id to a card or a trophy,
// and every number in a thing's line to its own.

import type { How } from "../../../packages/wiki/src/entries.ts";
import type { Hints } from "../../../packages/wiki/src/hints.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { trophyId } from "../content/keys.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { cardName, cardSays } from "./pack.ts";

const cards = (...keys: readonly KindKey[]): readonly string[] => keys.map(kindId);
const trophies = (...keys: readonly TrophyKey[]): readonly string[] => keys.map(trophyId);

/** How it is played, step by step, each with what it speaks of beside it. The first page of the wiki (entries.ts). */
export const HOW = {
  line: "Things have got out of their cells, and you are the Beast. You don't kill them. You frighten them into your cage and shut the door.",
  turn: [
    { head: "Look what is coming", text: "The signs over a thing say what it does as your turn ends, if it is still loose. Most moves hit you.", shows: ["e:beast_moth", "glyph:hit"] },
    { head: "Play what helps", text: "You draw five cards a turn, and every card is free. So a turn asks which to play, in which order, and which to leave.", shows: [`c:${kindId("hello")}`, `c:${kindId("take_cover")}`] },
    { head: "Frighten a thing", text: "The number on it is the Fright that breaks it. Then it runs into your cage.", shows: [`c:${kindId("surprise")}`, "glyph:scare"] },
    { head: "Put bars up", text: "What is in the cage pushes at the door. You need as many bars up as all of it pushes with.", shows: [`c:${kindId("put_up_bars")}`, "glyph:push"] },
    { head: "End your turn", text: "If your bars hold, the door shuts on everything in the cage. Shut the last thing in, and you win the fight.", shows: ["glyph:shut"] },
    { head: "Catch several at once", text: "One thing behind a door pays 1 prize money, two pay 4, three pay 9 and four pay 16.", shows: ["glyph:prize"] },
  ],
  hard: [
    { head: "Too much Fright", text: "Fright past a thing's number makes it push harder.", shows: ["glyph:scare"] },
    { head: "Noise", text: "Every loud card you play while a thing is in the cage makes it push harder too.", shows: ["glyph:loud"] },
    { head: "Too few bars", text: "You hold the door for 2 health a bar, or you let the cage burst, and everything in it is out again.", shows: ["glyph:short"] },
  ],
  run: [
    { head: "After a fight", text: "You take one of the cards it offers, or none.", shows: ["glyph:deck"] },
    { head: "On the way", text: "You choose the next stop on the map: a fight, a Shop, a Rest or an Unknown room.", shows: ["glyph:map"] },
    { head: "Three acts", text: "Each ends in a boss. Your health carries over from fight to fight.", shows: ["glyph:boss"] },
  ],
} as const satisfies How;

export const hints: Hints = {
  play: HOW.turn.map((s) => `${s.head}. ${s.text}`),
  ways: [
    { name: "The Show: build up Hype", cards: cards("turn_it_up", "hype_man", "reaction_shot", "live_stream", "unboxing", "crowd_barrier", "front_row"), relics: trophies("biscuit", "ring_light", "mixed_bag", "second_camera"), lines: ["Hype stays from turn to turn, so collect it from your first card on.", "Worth the Hype turns it into Fright and spends none. Crowd Barrier pays with it for the bars your door is short."] },
    { name: "The Volume: one very loud turn", cards: cards("lights_out", "encore", "louder", "make_noise", "air_horn", "wall_of_sound", "stampede"), relics: trophies("popper", "whistle", "padded", "boombox"), lines: ["Play your loud cards first, then the cards that count this turn's Loud. Echo stays in your hand until that turn comes.", "Your noise lands in the cage too, so end with a card that calms it, or play Wall of Sound first and turn it into bars."] },
    { name: "The Dread: Chills that grow", cards: cards("under_bed", "look_behind", "night_terrors", "overnight", "across_hall", "flicker", "cold_spot"), relics: trophies("creepy_doll", "glow_stick", "bedtime"), lines: ["Each Chill frightens its thing 1 every turn, so give them early and double them.", "Keep Lights Flicker in your hand until the Chills are many: it turns each into 3 Fright at once."] },
    { name: "The Crowd: everything behind one door", cards: cards("last_one", "domino", "bring_friend", "conga_line", "traffic_jam", "cage_match", "help_me_out"), relics: trophies("clicker", "folding_chairs", "name_tags", "velvet_rope"), lines: ["Bring several things close to breaking, then break them all in one turn.", "Four in one cell pay 16 prize money and let you choose from five cards."] },
    { name: "The Giveaway: use up your own cards", cards: cards("give_away", "free_samples", "bars_house", "bargain_bin", "giveaway", "bury_tape", "warehouse"), relics: trophies("gift_bag", "donation_box", "must_go"), lines: ["Cards used up come back for the next fight. Until then you draw your good ones sooner.", "Bars on the House, Bargain Bin and Biggest Giveaway Ever grow with each card used up."] },
  ],
  mistakes: [
    "You play every card because it is free. A loud card makes what is in the cage push harder, so stop once your bars hold it.",
    "You leave your bars in hand on a turn when nothing will break. An empty cage keeps its bars, so put them up, and they stand there next turn.",
    "You frighten two things evenly and end just short with both. Count your hand first. If it can't break both, break one and shut it in, and only one is left to hit you.",
    "You put your largest card on a thing that needed 2 more. What is over is extra push against your bars, so finish it with a small card.",
    "You play Duck early. It takes off half of the extra push that is there, and a loud card after it adds more, so play it last.",
    "You gain Block when nothing is about to hit you. It is gone as your next turn starts, so read the signs over the loose things first.",
    "You play on without pointing at the sign under a thing. Nearly every one has a rule of its own, and it is told there.",
    `You take a card that counts something your deck doesn't make. ${cardName("unboxing")} is only as good as your Hype, and ${cardName("look_behind")} with no Chills out is ${cardName("surprise")} again. Choose one way to win and take what feeds it.`,
    `You pass over a card that does little in the turn you play it. ${cardName("thumbnail")} gives you Hype with every later card that frightens the same thing, and ${cardName("wait_for_it")} sets up the whole next turn.`,
    `You take a dare for the bars or the Block on it, and lose the dare. ${cardName("last_to_leave")} needs two things or more behind your next door, and ${cardName("dont_flinch")} a cage without extra push. Lose, and it costs you health, so take one only when you see how that door will shut.`,
    "You make cards better at a Rest while your health is low. Rest heals 30% of your full health. A run is seldom lost to one blow: it's worn down on the way, most often in Act 2, so rest while you still can.",
  ],
  helps: {
    // ---- Act 1
    beast_moth: "He runs in behind anyone who runs in. Break whoever is easiest, have the bars for all of them, and one door takes the lot.",
    beast_chair: "He passes Fright past his number on to the next loose one, and none of it is extra push. Put your largest card on him while somebody else is loose.",
    beast_guard: "He shuts the door the moment anyone else runs in, so have your bars up first. With the last of them in the cage, the door is yours again.",
    beast_hands: "The one behind his shield can't run in before he does. Break them in the same turn, and both go in together.",
    beast_rats: "It pushes 2 harder for each card you've played this turn. Bring it close to breaking, then break it in the next turn with as few cards as you can.",
    beast_eyes: "It only hits and pushes, and no map holds it now. Have 11 bars up in the turn it breaks.",
    beast_monitor: "It only hits and pushes, and no map holds it now. Have 13 bars up in the turn it breaks.",
    beast_grey: "Every second card you play costs you another from your hand, so play the one you need most first. He pushes with 23: put bars up in the turns before he breaks, and the empty cage keeps them.",
    beast_third_chair: "He rams you each time a door shuts without him. Break him first, or take everyone with one door.",
    beast_captain: "He pushes 2 alone and 2 more for everyone in the cage with him, and the prize money grows with them too. Put up the bars for all of them, or let him go in alone.",
    beast_shoes: "Every second card you play misses it. The front one is hit by your first, third and fifth card, and a second one by the others.",
    beast_tapper: "Play only quiet cards for a turn and have 10 bars up as it ends: it is in the cage by itself, and the door shuts on it.",
    beast_gold: "He hands your first card back each turn and hits harder if you play that one again. Open with a card worth playing twice, and break him soon.",
    beast_twin: "A door on one of them alone doesn't hold. Bring both close to breaking, then break them in the same turn.",
    beast_old_wing: "Only bars that stood before this turn hold it. Put them up a turn before you break it: the empty cage keeps them.",
    beast_scp_173: "It can't move if the last card you play is aimed at it. Keep one scare for the end of every turn.",
    beast_scp_096: "It runs at you from the moment you aim a card at it. Use noise and cards that frighten every loose thing, and aim only in the turn that breaks it.",
    beast_scp_1048: "It builds a Little Bear, and a bear in the cage halves the push of the strongest in there. Shut them in with one door.",
    beast_bear: "In the cage it halves the push of whatever pushes hardest. Run it in together with something big.",
    beast_scp_939: "It bites once for each Loud card you play in a turn, however loud each is. Put up its 23 bars on quiet turns: the empty cage keeps them. But don't wait too long: from turn 12 it hears you breathe, and bites once more each turn.",
    // Read off twenty decks played against it on Hard (2026-12-24): the ten with the most different cards paid 17 health, the ten with the fewest 29, and two of those were lost.
    beast_scp_2006: "A card frightens it in full only once, and a copy counts as the same card, so in a fight this long many different cards do more than a few played twice. Chills always count in full. Every second turn it hits hardest: have your Block for that one.",
    beast_balloons: "Its scream frightens the others as it breaks. Bring them all close, then break one, and it can take the rest with it. What is in the cage hears it too and pushes harder.",
    beast_hut: "Every card after the one that breaks it costs you a bar for each house in the cage. Put up your bars and your Block first, and break them with your last card.",
    beast_gorilla: "A small hit of its own that you let through walks it into the cage for nothing. Then have 4 bars up on your next turn. Block a big one.",
    beast_king: "Every pin still loose falls over with it and pays nothing. Take the pins first if you want the prize money. If you want it over, break the ball.",
    beast_pin: "Break as many pins as you can before the ball runs in: each one behind the same door makes the whole cell pay more.",
    beast_lizard: "It eats three meals at most, and you get twice that back. Leave it loose as long as your Block holds, and have bars for what it has grown to.",
    beast_penguin: "Its explosion does your work on everyone else. Have Block up and let it go off once they are close to breaking. If you aren't ready, aim any card at it.",
    beast_scout: "While somebody big stands in front of it, it shoots at him and not at you. Leave him standing, take the small ones, and have the bars ready for the turn he breaks.",
    // ---- Act 2
    beast_a2_gull: "Once it is in the cage, each card brings another gull, three of them at most. Break it last to keep them out, or bring them all and shut four in with one door if you have the bars.",
    beast_a2_suit: "Aim at somebody else. Use noise and cards that frighten every loose thing: that finds the cat.",
    beast_a2_security: "While he is loose you hold four cards, and the rest wait in his net. Break him first, and they come to your hand.",
    beast_a2_clerk: "He shoots you for each card left in your hand as your turn ends. Play your hand empty, or break him first.",
    beast_a2_typewriter: "As your turn ends he plays the noise of your loudest card again. Count that in: it can run somebody else in, and what is in the cage pushes harder for it.",
    beast_a2_lab_rat: "He forgets all his Fright as your turn ends. Break him in one turn, or leave him alone until you can. Chills stay on him.",
    beast_a2_specimen: "He never goes in as the third. Plan for two behind each door.",
    beast_a2_masked: "He burns open the last cell you shut. Take him with your first door, or everything with one.",
    beast_a2_head: "You can't aim two cards in a row while he is loose. Play bars, Block or a card that frightens everything between two scares.",
    beast_a2_vents: "Only your first two cards of a turn reach it. Open with your two largest scares, then see to bars and Block.",
    beast_a2_white: "Once he breaks he waits for the first card of your next turn, and pushes with 14, or 15 on Hard. Put those bars up the turn before.",
    beast_a2_quiet: "It takes your noise. Use cards whose words frighten, not their Loud.",
    // Read off twenty decks played against it on Hard, each twice (2026-12-24): whoever was through by turn 5 lived, and of nine still in it on turn 8 seven were ended there.
    beast_a2_scp_914: "Be quick. On 1:1 it takes 8 Fright off itself, or lets out a Wrong Copy if you aimed at it, two at most in a fight. Bring your largest scares, and break it the first time round. On Fine and Very Fine aim a good card last, on Rough and Coarse a poor one.",
    beast_a2_copy: "It pushes 3 harder for each card you aim at anything else, from inside the cage too. Aim at it first, and give it a door of its own.",
    beast_a2_scp_049: "Play four cards in a row that fit his slip, quiet or Loud, and he makes no move. Read the slip before your first card.",
    beast_a2_patient: "It takes the card you aim at SCP-049, but your noise goes round it. In the cage only its extra push counts, so break it with no Fright to spare.",
    beast_a2_scp_106: "The card he is behind frightens him three times over. Each other card you play moves him on by one, so bring him behind your largest scare.",
    beast_a2_director: "Each time a move of hers gets past your Block, her later hits are 2 harder. Block all of it, or take the move with a prize.",
    beast_a2_scp_1471: "Watch the steps over its head. With one left, the next card you play brings the blow, and so does the end of your turn. Make that card one that gives Block: it works before the blow lands. Take its move with a prize, and no card costs a step that turn.",
    beast_a2_scp_3199: "All of them together need no more Fright and no more bars than the one did, but each one pecks. Let it lay while your Block holds, then shut as many as you can behind one door.",
    // ---- Act 3
    beast_a3_scrap: "While one of them flies, half of every card of bars is gone. Break them all first and build after, or use bars that no card puts up.",
    beast_a3_kennel_dog: "Your noise lands harder here, in the cage too, so run dogs in with quiet cards. The last of a pack comes in with your next turn's first card and needs bars then.",
    beast_a3_crawler: "He slips out if the door shuts with bars to spare: more than 4, or more than 1 on Hard. Put up just enough, or hold the door.",
    beast_a3_fence_walker: "It steps over a low wall however little it pushes. Have 12 bars up as the door shuts, or 14 on Hard.",
    beast_a3_big_moth: "While anything is in your cage, he pushes the bars from outside as well. Break him first, or have his bars ready too.",
    beast_a3_storm_arm: "As your turn ends he pulls out whoever ran in last. Break the Field Medics, or let the one you need least run in last.",
    beast_a3_gate_guard: "Once anything is in the cage he knocks down every bar you add. Put them all up before you break the first one.",
    beast_a3_extra_dog: "It only sits while anything else is loose. Bring it close to breaking meanwhile, and take it with the same door as the last of the others.",
    beast_a3_pole: "One card frightens him by 6 at most, or 5 on Hard. Play many small cards, and give him Chills, which come on top.",
    beast_a3_runner: "Every card you aim at something else lands on it. Break it first, and use noise and cards that frighten every loose thing for the others.",
    beast_a3_scp_079: "Every fourth card you play frightens it three times over, counted on from turn to turn. Its screen shows how many it has: keep your largest scare for the fourth.",
    beast_a3_scp_035: "It loses its next move each turn something runs in. Break one other thing a turn, not all of them at once.",
    beast_a3_scp_682: "40 Fright in one turn takes its bite away, but it grows 15 back. Go past it when the bite would hurt, or stay under it and break it in one large turn.",
    beast_a3_gate_one: "Block his whole hit, and his own door swings back on him for 65 Fright. Keep your Block for his hits, and your deck at 25 cards or fewer.",
    beast_a3_gate_two: "He lets in what you walked past. Shut any of it in, and he takes 75 Fright, on top of the 65 for blocking his whole hit. A door stands open in his coat for each card you have at work, and he hits harder with each one he reaches through.",
    beast_a3_gate_chains: "His big hit comes every second turn. Block the whole of it, and his own door swings back on him for 65 Fright. If that breaks him, he is shut in, whatever SCP-2317 pushes. On the turn between he only throws a lock: put up bars then, and a little Block.",
    beast_a3_scp_2317: "It breaks as many bars as it pushes, and the rest stay up, so put up more than this turn asks for. It pushes 3 harder each turn: break the Doorman early, since the door that takes him has to hold them both.",
    beast_a3_gate_fire: "He burns the last card you play each turn and hits harder by the biggest number on it. Play your large cards first and end on a small one you can do without. Play nothing, and he takes the largest from your hand.",
    beast_a3_scp_3125: "Each card you play costs you another from your hand and gives 2 Block. Of a hand of five you will play three, so start with the one you need most.",
    beast_a3_spider: "Every one that is loose hits you, every turn. You need not shut them all in: hold out until the terminal is done. A Hundred Days takes one, whatever the bars.",
    beast_a3_door: "You go in at full health, so your deck decides it. Once its part is shut in, what comes through hits you hard for five turns, so you need Block as much as Fright. Lose in there, and you lose the night you have already won.",
    beast_a3_terminal: "Nothing you play reaches it. Let it work: when it asks for permission, the spiders are gone.",
    beast_a3_portal: "Something comes through it as your next turn starts, and the first one hits you as that turn ends. An empty cage keeps its bars, so put some up now.",
  },
  pairs: {
    beast_wait_for_it: { cards: cards("unboxing", "crowd_barrier"), line: `It looks like a lost turn. Play it first: the four cards you keep give ${4 * cardSays("wait_for_it", "hypeByLeft")} Hype and ${4 * cardSays("wait_for_it", "blockByLeft")} Block, and next turn they stand beside five new ones.` },
    beast_thumbnail: { cards: cards("encore", "hello"), line: "Play it first on the thing that will be loose longest. Every later card that frightens that thing gives you Hype, and a card's Loud alone is enough." },
    beast_turn_it_up: { cards: cards("megaphone", "premiere"), line: `Each one you play in a fight gives twice as much as the one before it, whichever copy it is: ${cardSays("turn_it_up", "trend")} Hype, then ${2 * cardSays("turn_it_up", "trend")}, then ${4 * cardSays("turn_it_up", "trend")}. So a second copy helps the first.` },
    beast_lean_on_it: { cards: cards("encore", "give_away"), line: "Play it last: as the fifth card of a turn it gives 5 Block and 5 bars. A card that draws another makes it one more." },
    beast_behind: { cards: cards("put_up_bars", "double_up"), line: "An empty cage keeps its bars, so what you put up a turn ago is Block now, and those bars still hold the door." },
    beast_peekaboo: { cards: cards("over_shoulder", "thumbnail"), line: "Its own Fright is small. What it leaves on the thing pays with each later card you aim at that same thing, so keep it for one that takes many." },
    beast_crowd_barrier: { cards: cards("hype_man", "turn_it_up"), relics: trophies("mixed_bag"), line: "Play it on the turn you break one thing more than your bars hold, and hold the door. Your health pays only for the bars your Hype does not." },
    beast_reaction_shot: { cards: cards("take_cover", "crowd_barrier"), line: "Keep it for the turn when most of them mean to hit you. Hits your Block stops count too, so Block costs you none of the Hype." },
    beast_monster_vents: { cards: cards("under_bed", "foot_in_the_door"), line: "Chills don't count as a card's Fright, so what has only those is still left alone. What it breaks runs in as your turn ends and pushes at that very door." },
    beast_trick_or_treat: { cards: cards("night_terrors", "slam"), line: "In the cage it lasts one turn, and takes the extra push with it. Use it on the hardest pusher, on the turn you mean to shut the door." },
    beast_dinner_gong: { cards: cards("pile_in", "help_me_out", "contagious"), line: "It does most with a card down that answers whoever runs in: with Everybody Back In, all of them frighten what is loose a second time." },
    beast_final_round: { cards: cards("measure", "switcheroo"), line: "Play it when a small one too many is in there. The hardest pushers are shut in, and the small one goes out again, where the next small scare breaks it." },
    beast_stage_dive: { cards: cards("surprise", "hello"), line: "Bring somebody small into the cage first, and it costs nothing. It takes a thing no further than it breaks at, so what it breaks runs in calm." },
    beast_flicker: { cards: cards("look_behind", "night_terrors"), line: "Double the Chills first. It turns each one into 3 Fright, and they are gone." },
    beast_double_up: { cards: cards("put_up_bars", "crowd_barrier"), line: "It doubles the bars that are up, so play it after them." },
    beast_got_your_nose: { cards: cards("hello", "surprise"), line: "Small scares first: bring a thing to exactly 5 from breaking, and this card comes back to do the same to the next one." },
    beast_tug_of_war: { cards: cards("surprise", "slam"), line: "Run the small ones in and leave the largest outside: it holds the door on them. Once it is in the cage itself it pulls no more." },
    beast_switcheroo: { cards: cards("surprise", "put_up_bars"), line: "Run a small one in first, then change it for the one that is hardest to break: it asks for no Fright at all. With nobody in the cage, have bars up and play it on the turn of a big hit. A door that shuts takes its bars before you get any." },
    beast_encore: { cards: cards("lights_out", "mic_drop"), line: "Made better, play it after your loudest card. It goes by the Loud printed on that card, and leaves out what other cards add to it and what Hold It In lets out." },
    beast_foot_in_the_door: { cards: cards("triple_dog", "head_count", "group_photo"), relics: trophies("night_light"), line: "A dare is judged by your next door, so with this one kept open you have two turns to fill the cage. What waits in there is counted by your cards before you frighten anything. With nobody loose and nobody still to come it can't be played." },
    beast_traffic_jam: { cards: cards("lights_out", "mic_drop", "triple_dog"), line: "Fill the cage first. Every thing in there after the one that pushes hardest is free, and noise makes only that one harder to hold. With one thing inside it does nothing." },
    beast_stampede: { cards: cards("lights_out", "hello"), relics: trophies("feedback_loop", "catch_release"), line: `Play it when your bars can't hold the cage, and be as loud as you can: the harder the cage pushes, the more it frightens. It leaves everything at least 1 short of breaking, and next turn ${cardName("hello")} can bring them all in.` },
    beast_wall_of_sound: { cards: cards("lights_out", "encore"), line: "Play it before them. The room hears them as ever, and what is in the cage hears nothing: each Loud is a bar instead." },
    beast_group_photo: { cards: cards("traffic_jam", "foot_in_the_door"), line: "Shut things in one at a time, with a few bars for each, and play this before the last door. Their cells are empty then, and that one door pays for the whole crowd. They all push at once, so have the bars for it." },
    beast_house: { cards: cards("head_count", "conga_line"), line: "Send away the one you can't break in time. In your next fight its Fright is gone, and it is one more for a full door, which pays far more than a door on one. Made better, it's in the cage from the start, so it needs bars on the first turn." },
    beast_hold_it_in: { cards: cards("encore", "air_horn"), line: "Hold it while things are in the cage: your loud cards make none of them push harder. Play it when the cage is empty, and every loose thing takes all that Loud at once. Echo counts it too, if you play Echo after it." },
    beast_just_a_rehearsal: { cards: cards("found_you", "conga_line"), line: "Play the rest of your hand first. It gives back only what you have already played this turn, so keep it for the turn that holds your best cards, and play that turn twice." },
    beast_pay_you_to_get_in: { cards: cards("surprise", "traffic_jam"), line: "It asks for less the closer a thing is to breaking. Frighten the hardest one first and pay for the rest: it walks in without panic, so it pushes with its own number and no more." },
    beast_leave_the_light_on: { cards: cards("last_to_leave", "winner_takes", "peer_pressure"), line: "Play it when a bet asks for more things than the room has left. The ones who come are easy to break, but they push like any other: have the bars for them, or they hit you from the next turn on." },
    beast_deluxe_cage: { cards: cards("bars_house", "cage_match"), line: "It adds half again to every card that puts up bars, so the largest gain most." },
  },
};
