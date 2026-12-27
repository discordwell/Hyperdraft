# Count: one, two, three, lift

A turn is a bar of four beats with two rows: the one ABOVE, the one BELOW. You lay cards on beats; the bar then plays, beat by beat, exactly as it
stood there while you laid it. **You win when the piano is up the stairs, or when everybody on the floor has given up. You lose when their strength
is gone, and it is put down here.**

## The four questions

1. **What can I always do?** Hold it (an empty beat). Take one person's hands off for a beat (press the beat). Lay LIFT: both heave, 1 each for every
   quiet beat right before it, those of the last bar too. A beat is quiet when nothing lies on it and both only hold.
2. **What does the special thing cost?** Beats. LIFT needs beats left empty, on which no card can lie; a card with free hands leaves the other alone
   under the weight; two heaves on one beat are two hands that do not answer the people who act there.
3. **Why build a deck around it?** Three cards stay on the bar and grow by it: Swing whenever both heave on its beat, Refrain whenever somebody hears
   it, Stubborn for each bar in which he holds it alone. The bar slowly fills with a rhythm of your own, and you lay the rest around it.
4. **How do I read a foe?** His beats stand over yours, with what he does and how much. A thin line in his colour shows his beats of the next bar.
   Each moves by a fixed step. The Keeper alone goes by you: next bar he sits on every beat on which you heaved in this one.

Always: somebody holds it, and the people act on their beats. Never: hidden plans, dice in a bar, a card with a target to choose (the beat is the
target). All wins share: one beat a bar on which both do the same. Safe to wait: nowhere for long. The first bar costs nothing, then the weight counts.

## The bar

On each beat, in this order:

1. **Speak and push.** A word reaches everybody who acts on this beat and takes that much off his number. A push does that and his act does not happen.
2. **Heave.** The piano goes up that many stairs. **Both on one beat: double** (words and pushes too).
3. **The people act**, those who are still there.
4. **The weight.** Alone under it: the one below pays 1, then 2, then 4 for beats in a row; the one above 2, 4, 8. Nobody: it falls, 6 strength, 3 stairs.
5. Breathing gives strength back, never above 30.

After the bar the piano takes strength: nothing in the first, 1 in the second, 2 in the third, and so on. That is the one clause against waiting. All
cards go, five new ones come. Counted quiet beats and beats alone go on over the bar line.

Below heaves 1 more. Above speaks and pushes 1 more. Strength 30.

## The people

| | Number to wear down | On his beats |
|---|---|---|
| Sitter | 18 | two beats in a row: it cannot be heaved, and alone it costs 2 more |
| Grabber | 20 | 5 (Hard: 8, twice a bar) to one mover, unless that one's hands are off |
| Puller | 28 | 9 stairs down, unless both have their hands on it |
| Watcher | 28 | two beats a bar: a heave under his eyes costs 6 |
| Keeper | 95 | sits on the beats you heaved on last bar (on four at first), grabs for 9, pulls 9 |

`first`: Sitter and Grabber, 50 stairs. `hard`: Puller, Watcher, Grabber, 72 stairs. `boss`: Keeper, 84 stairs.

## The cards

Beats in brackets: `.` winds up with hands on, a star means hands off.

- **Plain (11):** 4 Heave [. 2], Up [1], 2 Say no [2], 2 Push [3*], Breathe [3* 3*], Brace [alone is free, no grab; two beats].
- **Step:** Heave-ho [2, both], Swing [1, stays], Run-up [. . 5]. Together on one beat, and nothing else matters.
- **Words:** Chorus [1, both], Refrain [1, stays], Swear [heave 1 and say 2]. Talk to them on the beat on which two of them act.
- **Alone:** Stubborn [1, stays], Strap [brace, one beat, stays], Dig in [. 1, and 2 for each beat held alone in this bar], Let go [*, he falls over:
  his act does not happen and he loses his own number]. One carries, so that the other can do as he likes.
- Bridges: Swear (step, words), Push (all), Swing beside Stubborn (step, alone). A card laid over one that stays covers it for that bar.

## How often each player wins

`node table.mjs`, twenty fights each. No player knows the cards to come. *Lift*: nothing but LIFT on its best beat. *Heave*: up as far as the bar gives, whoever is hurt.
*Safe*: as little hurt as can be. *One*: one of them does everything. *Near* weighs this bar only, *far* the next one as well.

| Won, of a hundred | Lift | Heave | One | Safe | Near | Far | Bars, far |
|---|---|---|---|---|---|---|---|
| Hard, plain | 0 | 0 | 0 | 25 | 85 | 95 | 7.0 |
| Hard, step | 0 | 5 | 5 | 65 | 80 | 95 | 5.1 |
| Hard, words | 0 | 0 | 0 | 30 | 100 | 100 | 4.0 |
| Hard, alone | 0 | 5 | 75 | 95 | 100 | 100 | 4.9 |
| Boss, plain | 0 | 5 | 0 | 50 | 75 | 90 | 8.6 |
| Boss, step | 0 | 45 | 0 | 55 | 95 | 100 | 5.3 |
| Boss, words | 0 | 0 | 0 | 5 | 90 | 100 | 6.0 |
| Boss, alone | 0 | 5 | 0 | 55 | 90 | 100 | 6.5 |

The first fight is soft (plain deck): Lift 0, One 80, Safe 95, Heave, Near and Far 100, in about six bars. *Safe* is not lazy, it weighs every bar; only what it wants is lazy.
Weak: with the deck Alone, Hard falls to *One* and to *Safe*, because Let go and Push answer the Grabber, and he is what hurts there.

## Cut, and why

- Paying for cards: the beats are the price. Choosing whom to talk to: the beat chooses. A second health bar for the second mover: two numbers to add.
- People who grow each bar: the weight does that with one number, and it is the piano that does it.

`build.mjs` writes `index.html` from `page.html`, `page.js` and `rules.mjs`. `test.mjs` proves the rules.
