// What helps against each hunter and each of its kin: what somebody who lost to it would want to have known, in a few plain
// sentences. The line stands on the foe's page in the wiki, with the other hints (./hints.ts).
//
// A hint that is not true is worse than none: test/wiki-hints.test.ts plays each line in the hunt it speaks of, on Regular
// and on Hard. Change a line and its proof together. A new hunter or kin takes a line here and a proof there. A number stands here
// only where it is the same on both, and no line names another hunter.

import type { FightKey, Kin } from "../content/foes.ts";
import { hunterOf } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";

/** By the key of its fight. */
export const HELPS: Readonly<Partial<Record<FightKey, string>>> = {
  // ---- Act 1
  "a1-first-stragglers": "It strikes two or three times a turn, so have several guards, however small. Until it frenzies its heaviest strike stops at any guard, even a fry.",
  "a1-first-threads": "Its Threads step in front of small strikers and leave them Stung. Strike with your biggest, or give Maren Heat ink first, which sinks every Thread.",
  "a1-first-fangs": "It swallows what it sinks, and gives one back for every 6 damage. Its heaviest strike stops at any guard, so let it swallow your smallest there and strike with the others until that one comes back out.",
  "a1-barracudinas": "They strike once for every 4 health they have left, and your followers strike first. So strike with all you have, for each 4 damage is one strike that never comes.",
  "a1-tiger": "You can win in two ways. Leave it the food: it eats 2 a turn, strikes harder for each, and swims away once it has had 7. Or let your followers eat the food first, so that it stays weak, and sink it.",
  "a1-gannets": "A new gannet comes every turn, and each strikes again every turn until you sink it. They have only 1 toughness, so any guard with some power sinks one. Give every bird a guard. A ghost has no power, so it only stops one.",
  "a1-mackerel": "On every odd turn it dives and nothing strikes you, so send everybody to strike. On the even turns it strikes hard and often, so keep everybody at home to guard.",
  "a1-long": "On every even turn one of its strikes leaves the guard Stung. Put somebody there whom you can spare. The Threads that come to it sting too, and Heat ink sinks them all.",
  "a1-shark": "On turn 4 it eats up to 2 food, and each makes its strikes harder for the rest of the fight. Your followers eat first, so see to it that nothing is left by then.",
  "a1-biggest": "More squid of the pack come on turns 1, 2, 4 and 6. A guard with 2 power sinks one that strikes, and Heat ink sinks all that are there. Its heaviest strike stops at any guard, even a fry, until it frenzies.",
  "a1-thresher": "On turns 3, 5 and 7 its tail is up, and whoever strikes then stays tired through your next turn, when its heaviest bite comes. Keep everybody at home on those turns, and strike on the turns between.",
  "a1-humpback": "Every turn you have one place less, down to three, and your smallest sinks for want of room. So don't fill your floor. Pick three followers, feed them from the start, and let the small ones go.",
  "boss-1": "Win his sword. From turn 3 it comes every turn, goes on past guards and is 3 stronger each time. The first guard that lives through it keeps the sword and strikes with all that power from then on. So put small guards before it first and your thickest last. On turn 3 a fry, a ghost and then a follower with 5 toughness are enough. Without his sword he strikes three times every turn, so keep some guards back.",
  "boss-1b": "His pack bites whoever has lost health this turn, you, him or both. So put a guard before each of his own strikes and hurt him every turn. Then his pack bites him and leaves you alone. Don't sink them, for every one of them works for you.",
  "boss-1c": "He takes the most expensive card you still hold when your turn ends. So cast that one first, or keep one that costs more than the card you need. At half his health he drops all he took, and those cards cost you nothing. Get him there with a Vent or a trick early in your turn, and you can cast them in the same turn.",
  "boss-1d": "Sink the brood early: as long as it lives, all the others strike harder every turn. Each one that falls makes the others 2 stronger, so wear them down side by side and sink the last two or three in one turn. The tentacle stings whoever strikes it. The mouth strikes hardest, but it stops at any guard, even a fry.",
  // ---- Act 2
  "a2-first-lamp": "Every card you ink here is one more strike at you next turn. Don't ink, except on the turn you win or when it stops something worse.",
  "a2-first-teeth": "Each follower that strikes it takes as much damage as there are strikers: two of them take 2 each, six take 6 each. Send two or three strong ones and let the small ones guard.",
  "a2-first-cold": "It eats its own dead and strikes once more a turn for each. So don't sink its squid. Put guards before them that are too weak to sink them, such as ghosts, use no Heat ink, and strike the hunter.",
  "a2-seal": "While it sleeps the seal does nothing, and it sleeps until turn 5 or until one hit takes 3 or more from it. Use those turns to cast followers and feed them, then wake it with all of them at once. But each turn it sleeps gives it 15 health and makes each of its strikes 2 harder.",
  "a2-oarfish": "No hit takes more than 4 health from it, so a giant does no more here than a follower with 4 power. Send as many as you can. One that strikes several times, such as Frilled Shark, counts each time.",
  "a2-cookies": "They bite your biggest follower, and it stays that much smaller until it leaves your floor. Put a guard before each of them. A ghost or a fry is enough.",
  "a2-blackfish": "It is strongest on turns 2 and 5 and weaker on each turn after. Keep your guards at home on those two, and send everybody on turns 4 and 7, when it is weakest.",
  "a2-fangtooth": "Each follower on your floor makes every strike of its 1 stronger, and ghosts and fry count too. So have a few good ones here and leave the other places empty.",
  "a2-red": "Nothing but Sting finds it while two Lightfish shine, and you can't send a striker at them. But they strike every turn, and a guard with 2 power sinks one. Heat ink sinks them all. Glow ink puts them all out for one turn, and in that turn your strikes find it.",
  "a2-giant": "It takes no more than 20 damage in a turn. Send just enough to do that, and let all the others guard.",
  "a2-swallower": "It swallows your biggest follower on turn 3, on turn 5 and on every turn from turn 7. Once it has 15 toughness inside, you win. So feed two up: one with 8 toughness by turn 3 and one with 7 by turn 5 are enough.",
  "a2-phronima": "Each turn it takes your smallest and makes a Pram of it, until it has two. Have a fry or a ghost there for it to take. Then leave both Prams alive, for when one sinks it takes the next of yours.",
  "boss-2": "Whoever hurts her with a strike stays in her mouth until her light goes out, and can't guard for you. So send a few strong ones and keep the others at home. Tricks, Vent and Sting hurt her and cost you nobody. On the turn her light goes out all of them come back, but she strikes three times more, so have your guards ready.",
  "boss-2b": "Each strike that reaches you is an arm round you, and for every arm all strikes are 1 stronger from the next turn on, hers and yours. No guard stops a squeeze, so guard against all the others, her small strikes too. With the fifth arm she frenzies and squeezes every turn. Don't let it come before you can end the fight.",
  "boss-2c": "Spend as much on one colour as on another, and she takes neither. All that a card costs counts for its colour, a card of two colours counts for both and one of no colour for none. If you can't, spend on one colour this turn and on another the next. At half her health she begins to take two colours a turn, so have your strikers on the floor by then.",
  "boss-2d": "Don't wear it down past half its health bit by bit, for each half has all that is left. Stop a little above half, and keep guards at home. Then strike with everybody and every trick in one turn, and what that turn takes off is gone from both halves. After that send all at one half first, for once it is down only the other strikes.",
  // ---- Act 3
  "a3-first-slime": "Whoever strikes it, or guards against it and lives, has half its power until it eats. So let one half strike while the other half eats, and change over next turn. Tricks and Vent don't mind the slime.",
  "a3-first-shells": "When a strike has hurt it, nothing hurts it through your whole next turn. So strike with everybody in one turn, and guard and eat in the next. Tricks don't make it curl up, so play them before you strike.",
  "a3-first-frozen": "Whoever guards against it and lives stays tired through your next turn. So guard with ghosts and fry, which would sink anyway, and keep your best strikers away from it.",
  "a3-rattails": "Each food that lies there makes all their strikes 1 stronger, and they dig up more every turn. Eat as much as you can every turn, or burn it with a Vent. Don't drop any that you can't eat at once.",
  "a3-lizardfish": "Your strikers don't find it in the mud, but every guard it strikes hits it back. So keep everybody at home and put your strongest before its strikes. Tricks, Vent and Sting find it as well.",
  "a3-wavers": "Each Waver takes 2 off every hit on it, and one more comes each turn until the fifth. Strike with your biggest, because small ones do nothing here, and put guards before the Wavers that are strong enough to sink them. Sting does all its damage in spite of them.",
  "a3-carrier": "It holds its Sponge before your biggest striker. The Sponge has 9 toughness. Sink it in one turn and strike with everybody in the next, when nothing stands in the way. The turn after that it has a new one.",
  "a3-unfed": "Each of yours that it sinks gives it 8 health, ghosts and fry too. Guard with followers thick enough to live. If you have none, let a small strike reach you and don't feed it.",
  "a3-spider": "On turn 2 only a strike of 4 or more reaches it, and 1 more is needed every turn after. Feed up one or two big ones, or send many together with Shoal. Tricks always reach it.",
  "a3-brisinga": "It strikes once more this turn for each follower you send at it. Send only the few that hurt it most, and let all the others guard.",
  "a3-goosebeak": "Don't try to sink it. Live through it: it runs out of breath after turn 7, and then you have won. Each turn that a guard lives through its first strike costs it one more breath, so put your thickest guard there and it leaves two or three turns sooner.",
  "a3-phantom": "Three of its arms strike you, and a fourth comes down for good after the first turn in which you don't ink. So ink from turn 1 on, as long as you can. Its second arm pulls your smallest follower to it, so have another for the third, which stops at any guard.",
  "boss-3": "Each turn he eats the smallest creature there is, yours or his, and all his strikes are harder by its power. So have a ghost there for him, for it has no power. As he falls he eats all of his pack that still stand, and rises with 10 health more for each. Sink them before you fell him.",
  "boss-3b": "He eats after your followers do, and what they eat or a Vent burns that turn comes off his share. Four of them that eat leave him nothing. But don't let the whale run out before you can end the fight, for then he frenzies. All that sinks is more of it, his pack too.",
  "boss-3c": "The two cards he will take lie open all through your turn. 30 damage to him saves the first of them, and 60 both. One that you draw is saved as well. If you can do without them, let them go and keep your guards at home. The more cards your deck has, the later he frenzies.",
};

/** A kin in the act whose body it has, as content/foes.ts `kinKey` writes it. */
type KinIn = `${Kin}-${1 | 2 | 3}`;

/** By the kin and its act. Its body is the same on Regular and on Hard. */
export const KIN_HELPS: Readonly<Partial<Record<KinIn, string>>> = {
  "kin-squid-1": "As long as it has eaten nothing, a guard with 2 power sinks it when it strikes. On the turn it wants to eat, let yours eat all the food, and it does nothing at all.",
  "kin-thread-1": "Heat ink sinks it, and nobody is stung. Put a ghost before it when it strikes. On the turn after that it is tired and can't step in front of yours, so strike then.",
  "kin-gannet-1": "It has only 1 toughness, so even a fry that guards against it sinks it. Heat ink sinks every bird that is there.",
  "kin-silky-1": "Don't sink it. It bites whoever has lost health this turn. So put a guard before each strike of the hunter's and hurt him, and it bites him and leaves you alone.",
  "kin-mouth-1": "It strikes hardest of the four, but any guard stops it, even a fry. Nobody who strikes it is hurt or stung.",
  "kin-tentacle-1": "Whoever strikes it or guards against it is Stung 2, and one with 3 toughness lives through that. Tricks hit it and nobody is stung. Any guard stops its strike, so put one there that you can spare.",
  "kin-brood-1": "Sink it first. It never strikes, and it neither hurts nor stings whoever strikes it. So send your small ones too. What it has lost stays lost.",
  "kin-squid-2": "Don't sink it, for the hunter eats it and strikes more often. Put a ghost before it, which has no power. On the turn it wants to eat, let yours eat all the food, and it does nothing at all.",
  "kin-light-2": "On the turn after it struck it is tired and can't step in front of yours, so strike then. A guard with 3 power sinks it.",
  "kin-drawn-2": "It strikes every turn, and whatever struck last turn is tired and can't step in front of yours. So only one that has just come can. A guard with 2 power sinks it, and Heat ink sinks all that are there.",
  "kin-cookie-2": "Put anybody before it, even a ghost, and your biggest is not bitten. Heat ink leaves it with 1 toughness for the turn, and then a fry that guards sinks it.",
  "kin-barrel-2": "Leave it alive. As long as there are two of them, none of yours is taken. It strikes only every other turn, for 3, and a guard with 4 toughness lives through that.",
  "kin-squid-3": "Whoever guards against it can do everything again next turn, and whoever guards against the hunter can't. So put your best guards here. One with 3 power sinks it, as long as it has eaten nothing.",
  "kin-hagfish-3": "On the turn it wants to eat, let yours eat all the food, and it does nothing at all. If no food lies there as your turn starts, it strikes instead. As long as it has eaten nothing, a guard with 4 power sinks it.",
  "kin-isopod-3": "It strikes for 2, and only every other turn, so a ghost stops it and lives. Don't spend much on sinking it, for every hit on it does 1 less. Strike on the turn after it struck, when it can't step in front of yours.",
  "kin-waver-3": "Each time it strikes it grows by 1, so sink it soon. The first time, a guard with 5 power is enough, and after Heat ink one with 2.",
  "kin-sponge-3": "It stops only one of your strikers, the biggest, and it hurts nobody. The others all reach the hunter. To sink it you need 9 damage in one turn, for its wounds close again.",
  "kin-pack-3": "It strikes for 2 every turn, so a ghost stops it and lives. After that it is tired and can't step in front of yours. A guard with 3 power sinks it, and Heat ink sinks all that are there.",
};

/** The same by the foe's id in the content. */
export const helps: Readonly<Record<string, string>> = Object.fromEntries([
  ...Object.entries(HELPS as Readonly<Record<string, string>>).map(([fight, line]) => [idOf(hunterOf(fight)), line]),
  ...Object.entries(KIN_HELPS).map(([kin, line]) => [idOf(kin), line]),
]);
