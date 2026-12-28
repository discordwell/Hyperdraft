# Moult: the page everybody works from

You're a knight whose armour is her own shell, and the only way to get stronger is to climb out of it in the middle of the
fight, soft as butter, while something is trying to eat you.

**The one line, as a player would say it:** *My shell stays on from turn to turn and it is what keeps me alive, but the only
way I hit harder is to throw all of it away. Do I climb out now, or after this blow?*

It is a traditional deckbuilder: one hero on the left, foes on the right who show what they will do, a hand of five, three
energy, a deck that starts weak and becomes absurd, three acts on a map with every stop in sight, pearls to pay with, shops, relics,
potions, rests, hard fights, bosses. Nothing else is new. No board, no second hand, no new screen.

## The rules that are ours

1. **Shell** stops damage, and what is left of it stays on from turn to turn. A shell holds **30** at most; what would go over
   is lost. She walks into every fight wearing **15**.
2. **Moult**: once a turn, for 1 energy, she sheds all her Shell. **1 Might for every 5 Shell shed.** Shell still on from last
   turn counts double (since 2026-12-23): what was on her when the foes' turn ended has hardened, what she put on since has
   not. Her shell holds **5 more** for the rest of the fight. Limbs she has lost grow back, with the first moult
   of a turn and not with a second.
3. **Might**: each hit of hers deals that much more, for the rest of the fight.
4. **They smell it.** When she moults, any foe that was going to do something other than attack drops it and goes for her this
   turn. It is seen at once, over its head. So no moult is free, and a moult into a foe's wind-up breaks the wind-up and
   brings the bite instead.
5. **Soft** means she has no Shell. Some foes wait for it. Some of her cards do too.
6. **Limbs.** She has four and can spare three. Each one lost is a card fewer drawn each turn. The first moult of a turn grows them all back.
7. **The cast** is the last shell she shed, with the Shell that was in it. It lies there until a card uses it: it can be stood
   up in front of her, pushed over on them, or eaten. A standing cast takes the hits first.

Marks, few of them: **Cracked** (hits on it deal half as much again, falls by 1 a turn), **Numb** (its hits deal a third less,
falls by 1 a turn), **Leaking** (loses that much health as its turn starts, then 1 less). They can stand on her too.

What the rule comes to: Shell kept on through a blow pays twice, Shell the blow takes pays nothing, so what the foe is about to
do says whether to go now or wait. Without the double the first moult was right on turn 1 in 83 of 100 late hands and waiting
in 4, whatever the foe did (82 hands, each dealt on four times, with the moult forced and forbidden). With it 40 and 12, the
rest no odds. Tried and left: a moult that leaves her bare until her next turn (54 and 7), foes that answer a moult (83 and 2:
an answer that always costs the same is a tax), double after a turn without a moult (45 and 12).

## The five shells

Whoever has broken a boss of Act 1, in any run, can begin the next run in its shell. A moult then goes by another rule for the whole
run (`mechanics/shells.ts`; what else a shell changes and which cards it leaves out: `deals/`). The first run shows nothing of it.

- **The Stag's**: the old shell hits the nearest foe for three times the Shell in it, and gives no Might. It counts once where Might
  counts on every later hit, so at the same number it was worth half a moult of her own.
- **The Wallfish's**: it holds 15 and does not grow in a fight; she walks in with it full. Each fight won makes it hold 1 more for
  good, a hard one or a boss 3: about 29, 42 and 54 as she meets the three bosses. At 10, 2 and 6 it was 37, 63 and 89, and the strongest player won 38 of 40 on Regular in it.
- **The Hornet's**: every card costs 1. She has three limbs, and her energy each turn is as many as she has.
- **The Dor's**: what she sheds goes on to a pile in front of her that takes the hits, and gives its Might as well. The shell she
  wears holds 20 and does not grow, and she walks into each fight without one. Until 28 December she walked in with 15 on, and first runs won twice as often in it as in her own. Loy, whose hits go past every old shell, stops at the pile, and gets into one shell off it.
- **Forty-legs'**: 10 health (15 until 28 December), and no hit takes more than 1 of it. What heals her on the road or costs her health there is a quarter.

What a shell must not become: a moult every turn without a thought, a fight she can stand still in to grow, a turn without an end.

## Words

Shell, Moult, Might, Soft, limb, cast, Cracked, Numb, Leaking. A card never explains a word it uses. Cards say what they do in as
few words as they can: "Deal 14 damage. Might counts three times."

**Silence is the default.** A line stays only if it tells the player something true that they need or want and cannot see: a name, a
rule, a cost, a choice, a fact of the plot. If its only work is to sound, it goes. And a thing whose reason cannot be given in one
plain sentence is changed or cut; no words are added to explain it.

Names and lines are things a person in this place would really say or hold or do. Real anatomy, real behaviour, armourer's and
fishmonger's and kennel words. No puns, no alliteration for its own sake, nothing solemn, nobody wise. Ask what another copy of
you would write first, and write something else. **Never** dreams or light, nor lanterns, memory, echoes, whispers, tides,
stars, clockwork, mirrors, weaving, ink, forgotten gods, keepers, archives, gardens, ash, embers, bells, masks, salt, tolls, debts.

## World

The kingdom of Ley. Nothing here has bones. Everything wears its skeleton on the outside, people too: human faces, human hands on
most of them, grown plate from the neck down. Plate does not stretch. To get bigger you split it down the back, climb out, and
lie soft for three days behind a locked door. Most do it nine times in a life. Big people rule, since nobody can make them stop.

The beasts are the real animals, at the size of dogs, boars and oxen, and they behave as they do under a stone in your yard. **What
they do is true**; look it up. **Nothing is goofy.** No friendly bugs. Every beast is drawn from the real animal and moves like it,
every face is a tired adult's. What is funny is what people say, with a straight face.

**Dame Gunnora Tull**, 43. She opens things: show her any shell and she can tell you where it splits. Her right arm is a crusher
claw. Her left was bitten off eleven years ago and grew back small, so she guards low on that side. She can cast standing up, in
the open, in seconds, and go on fighting. She was the King's champion until her squire unlocked the door while she lay soft, put
on her cast armour, and walked out as her. She will not sleep in a room with a door.

**Perkin Loy**, bareborn (born with no plate), her old squire. He has been Dame Gunnora Tull for eleven years and is better at it
than she was. He wants to be too big for anyone ever to hit him again, and like a hermit crab he does it by moving into a larger
shell. He cannot kill big things. She can. **Whatever boss she breaks, he is wearing it an act later. She has been doing his
shopping.** He calls her ma'am, and his advice about her guard is correct.

**The King** is the size of a cathedral and casts in six weeks, which is the road: 45 stops, a stop
a day. By law his champion stands inside the door while he is soft.

- **Act 1, Hanger Wood.** Steep beechwood on chalk, hunting country, where dealers buy plate by the cartload.
- **Act 2, Hasp.** A town of four hundred rented rooms, thick walls and good locks, let by the three days to people who need to cast.
- **Act 3, the King.** The palace is built over him; by the second floor you are walking on his back. His lice have titles, and they
  are pouring vinegar down his seams.
- **The last fight: Perkin Loy**, in the King's shell, then the boss of Act 2, then the boss of Act 1, then her own from eleven years
  ago, then a small man on the floor. So each act has several bosses, and no two last fights are the same.

## Five ways to win, named nowhere in the game

- **The long shell.** One enormous moult: everything into Shell and into how much a shell holds, 60 shed at once, one blow.
- **Quick change.** Two or three moults a turn, each small, and everything that happens whenever she moults.
- **Butter.** Never wear a shell at all: blows miss, attacks are cheaper while Soft. The deck that ignores the rule.
- **Short-handed.** Throw the limbs at them, draw more the fewer there are, and grow them back next turn to throw again.
- **Empty suits.** What she sheds stays useful: a wall, a weight to push over, a meal.

Each strong enough that a player thinks they broke the game. Then a foe that asks whether they did.

## Look

Dürer's nature studies: watercolour and body colour on a pale chalk ground, cold north daylight, every hair on every leg, one hard
cast shadow, a lot of bare space. Fluted German plate that looks grown. Lobster blue, verdigris, horn yellow, rose-chafer green.
**Nothing alive is red.** Bright and exact, where most games are dark.
