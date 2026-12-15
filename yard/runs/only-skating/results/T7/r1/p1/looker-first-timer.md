# T7 r1 p1: looker-first-timer

Stage T7 (the slice) of `only-skating`, round 1, part 1. Lane: graphics, at df9abd44e with the p0 fixer's uncommitted
work. Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`. I changed no file of the lane.

**My lens.** A first-time player who has read nothing: what is unclear, what is hidden.

**How I played.** `pnpm yard play --game only-skating --build`, by mouse in the browser slot (Playwright, clicks, drags
and hovers at screen points), screenshots read after each step. Shots are in my scratch folder, named below as `shot NN`.

- Run 1, Hard, 1440 by 900 (log `r-94354e84`, seed 4122034445). Title, the three intro screens, the cold open
  (Troopers), the reward, the opening stash and the gods' offer (took Luck), then the Pressed Men (rode with a debt and
  bailed), two Wright fights, a Stash, a Rest (took Air), the Unbending Sentry (a ridden 720 let Air's debt go).
- The same run at 1024 by 768. A Shop, two Rests, the Pay Wagon (won at 40 of 70), and the step into Act 2's first fight.
- Run 2, Regular, 1024 by 768. The Sisters of the Stair and the Wrights. I ended every turn until I lost.

**In one line.** The slice plays from title to an ending at both sizes with no page error and no dead control. A
first-timer learns the turn only by hovering, and the run hides several of the things that matter most: the price of
riding with a debt, what a 720 did, which gift went where, and the story between Act 1 and Act 2. The biggest moment
of a fight, a 720 that ends it, is cut to the reward in about a second.

## Found

Worst first. Each has where it shows and how to see it again.

1. **Riding with a debt hides its real price.** In the Pressed Men with Luck's debt owed, Ride on's tooltip said: "Their
   turn takes 22 of your health and 22 coin. Trooper 1's hit gets past your Block: you bail, and the line is lost." The
   numbers were right. It said nothing of what the bail brought in: a Bailiff came for the debt, Luck was switched off
   while he stood, and Scuff was Winded for the rest of the fight. The debt's chip says a bail brings a Bailiff; the
   button that makes the choice does not. (Shot 42, then 47. To see it again: take any gift, open a line, and hover Ride
   on where a foe's hit gets past Block.) Worst 2.

2. **A 720 that ends a fight is never shown.** A landing that fells the last foe cuts to the reward in about a second.
   There is no pose and no gods' line. The ridden 720 that let Air's debt go (Unbending Sentry) showed Scuff in front of
   the Sentry at 0 of 40, then the card reward. The debt chip had gone from the bar, with no word on screen. The same
   cut came at the two other fight-ending landings (shots `sheet-720`, `sheet-letoff`; shot 104-01). A 720 landed
   mid-fight on the Pay Wagon does show its pose and "-44" (shot `sheet-boss720`). The owner's rows LN263 and LN264
   (the trick that lets a debt go, and the gods' shrug) are the game's best moment, and a first-timer misses it. It
   is also the turn where the slice is dull: the payoff is skipped. Worst 2.

3. **A click on a card that needs no target does nothing a first-timer can finish.**
   - Its hover tip says only "PLAY OLLIE", which invites a click (shot `check-ollie`).
   - A click rings the card in rose. A click on the stage then does nothing, and neither does a second click on the
     card (shots 09, 11, 12). Only a drag plays it.
   - `fight.tsx` lets a press pick up a card only so that a foe's plate is pressed next. A card with no foe has no next
     press.
   - Nothing on screen says "drag". (To see it again: at 1440 by 900, click Ollie, then click the stage.)

   Worst 2.

4. **An intent's tooltip is headed by the name of its glyph, not by what it does.**
   - The Troopers' Rifle Butt reads "TAKES COIN" and takes no coin (shot `hover-sheet-4`). So does the Pay Wagon's
     Armour Plates hit (shot `hover-sheet-19`).
   - The Wrights' seize chip reads "WHEELS", the name of Scuff's friend (shot `hover-sheet-15`).
   - The Wrights' hit reads "BLAST", and the Greedygut's Grab reads "BITE".

   In `table.tsx chipOf`, a hit's glyph is the party's want (`WANT`: the conscripts' sack). The tip's title is that
   glyph's name. Worst 2.

5. **One foe's intent number rises when a card is played, and the same foe beside it does not.**
   - Three Troopers showed Bayonet 7. After one trick, Trooper 1 read 9 and the others 7 (shot `hover-sheet-2`).
   - Two Sisters showed Penance 3. After two tricks, Sister 1 read 5 and Sister 2 read 3 (shot 150).

   The tip says only "Bayonet: 9 damage." A first-timer cannot tell that the higher number is what riding would cost,
   for the foe whose hit would bail the line. Worst 2.

6. **A debt is explained in two halves, and the offer gives neither.**
   - The offer says "LUCK 1 more card each turn. +1 DEBT".
   - The DEBT keyword's tip says a debt costs a card while you owe and that a 720 lets it go. It says nothing of
     Bailiffs.
   - The debt chip under Scuff says a bail brings a Bailiff, and one comes for each debt at the boss. It says nothing
     of the lost card.

   Nothing on the offer says that a Bailiff switches the gift off while he stands, or that beating him takes the gift
   away. That is the cost a player weighs when taking a gift (LN262; shots `hover-sheet-5`, `-8`, `-13`, and the
   Bailiff's chip in `hover-sheet-10`). Worst 2.

7. **The Bailiff's end takes the gift with no word.** When I beat Luck's Bailiff, the debt chip and the Luck chip left
   the bar. Nothing on screen said the debt was paid or that Luck was gone (shots 68 and 69). Worst 2.

8. **The story between Act 1 and Act 2 is not played.**
   - After the Pay Wagon's reward comes a bare panel, "+22 / YOU REST. GO ON.". It is laid over a Greedygut fight in
     a new place (shots 132 to 135).
   - The story's Act 1 close, a1-close "Through the Gate" in `bible/story.ts`, never plays, and neither does Act 2's
     opening.
   - `content/act1.ts` and `act2.ts` give their acts no `closing` or `opening` (core `ActDef`, rule 186).

   A first-timer arrives somewhere new, facing a new kind of foe, with no word of where or why. Worst 2.

9. **The villain is named but never seen in Act 1.**
   - The intro's three screens show the city, the Deep End and Wheels's warning. None shows Lord Alabaster, so the
     brief's "the villain as the first scene has it" is missing.
   - At the a1-mid scene, Lord Alabaster and an Attendant speak, but the picture shows the skyline and Scuff alone. The
     same is true of every scene I met (Grimshaw and a Trooper; the stash scene).
   - So "Lord Alabaster" and "Colonel Grimshaw" are only names to a player who has not seen them (shots 91, 92, 117).

   Worst 2.

10. **A Bailiff who has just come in shows a hit he will not make.** He came in on a bail during the foes' turn and
    showed "Hook: 6 damage" over his head (shot 47). He sat out the next turn: I took 6, which is 8 + 8 − 10 Block,
    with nothing from him. The landing's forecast was right. The intent drawn over him was not this turn's (core rule 54:
    a foe that is just in shows the move after next). Nothing marks it as not this turn. Combat is read by eye from the
    intents (L74), so this one reads wrong. Worst 2.

11. **The stash scene plays after the stash.** The opening stash, its two parts and the gods' offer come first. Then a
    scene plays in which Scuff is told the stash is under the rail and Velvet says to take the wrapped one, though
    nothing wrapped is on screen (shots 28 to 32). The p0 builders saw this at T5 and it still stands. Worst 2.

12. **The Sisters' Penance draws two Bell chips for two different things.** "Bell 1" is 1 more per trick played, and
    "Bell 3" is the hit (shots 148, `hover-sheet-22`). With Names on, both are labelled "Bell" in small dark type over
    the backdrop. A first-timer reads two hits. Worst 1.

13. **A stash reached on a one-way road looks like part of the fight's reward.** After the Wrights' card reward, two
    parts and "Leave" came up on a bare page with no title and no map, because the road had one way on (shot 90; a
    Stash at row 5 of the map in shot 93). Worst 1.

14. **"Can't ride now" shows at the moment of a win.** While the winning landing plays, the sticker is greyed with a
    "Can't ride now" tag for about a second before the reward (shots 68-0800, 80, 130-01). Worst 1.

15. **A fight's early turns are all one turn.** In the Pressed Men, the Wrights and the Sisters, turns 1 to 3 went the
    same way: play every Ollie and Brace, then land on the nearest foe (shots 15, 23, 25). Riding was only worth it when
    no foe's hit got past Block, which a first-timer meets only after being punished for it. The turn is readable. It
    becomes interesting only once a spin card is in the hand. Worst 1.

16. **Bare pages around the fight.** The title, New run, the card reward, the Stash, the Rest and the losing ending are
    flat slate with words, and none has a picture of the game. The ending reads "YOU LOST" and TITLE. Its one line,
    "Wright 1 hits for 5 and you take 5. You go down. The run is over.", is behind a hover (shot 144). The stand-ins
    (the Sergeant, Bailiff and Wrights, and every scene's picture) are flat beside the painted Scuff and Troopers. LN372
    gives the pictures to Codex. I list it so the stop page names the stand-ins. Worst 1.

17. **Smaller words:**
    - Pebble's tip says "It can't be played now", but it can never be played.
    - Both Rests have the gods say the same line.
    - The map's "again" stops show a plain fight star and "Fight: 15 coin and a card", with no party (ask
      `T4-follow-marks`, open).
    - The fight's map drawer draws the run top to bottom; the run page draws it left to right.
    - At 1024 by 768, buying a card adds "Ends your visit" under the remove price, and the new card's row is cut at the
      window's foot (shot 114).

    Worst 1.

What reads well cold:
- The spot's tip ("Where this fight is skated. Grinds add 2 more here").
- The landing mark's forecast ("Wright 1 takes 9 and falls, then Wright 2 takes 10").
- The spin's multiplier on the line.
- The map's legend and the struck-through stops behind her.
- The Rest's "+21".
- "Starting a new run gives up the run you have saved".
- The Greedygut, Troopers and Sentry, each known at a glance.

## The owner's rows read as a judge

- **LN267** (the fan film's finish). This is not met yet.
  - The fight has the dark ground and the paper rim that T6's finding 1 asked for.
  - The figures are clean ink with flat fills under an even, bright light. The backdrop is light grey stone and
    yellow windows.
  - There is no weight, grit or film light. That waits on the owner's pick (`T6-finish-pick`) and on Codex (LN372).
- **LN269** (each party known by its trope at a glance).
  - Read at once: the Troopers (conscripts), the Greedygut (a green brute who wants to eat her), the Unbending Sentry
    (a bell-helmed armoured knight), the Sisters (nuns with bells) and the Pay Wagon (a war wagon).
  - Weak: the Wrights read as green-robed monks, not as any party of the theme. The Sergeant stand-in is a coat with
    no face.
  - The collector and his metal dead are never drawn in Act 1 (finding 9).
- **LN271, LN272** (the 1980s style, no Games Workshop design copied). I saw no copied picture or design, and no cue
  that LN281 forbids on the Unbending.
- **LN372** (the slice gives the visuals to Codex). Met as far as a player sees. The 2D painted stage plays, with stand-ins in the
  packet's palette and no new picture batch that I could tell. What Codex needs from the slice includes findings 2 and
  9: the 720's pose and line on a final landing, and the speakers drawn in scenes.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Each fight-ending landing that skips its beats is one finding (2), not one per fight | List each fight | The same cut at three fight ends, 720 or not | Split finding 2 |
| Finding 8 is filed against the content's acts, not as a missing picture | Call it the art's | `content/act1.ts`/`act2.ts` give no `closing`/`opening`; the story has a1-close | Drop it if Act 1's close is meant to wait for A1 |
| I lost run 2 by ending every turn, to see the ending | Play to a win | An ending either way is in the slice's list; I reached the Act 2 start on run 1 | none needed |

## Done and open

**Done.** I played two runs by mouse, at 1440 by 900 and at 1024 by 768, from the title to Act 2's first fight and to
a lost ending. I read each finding against the rule text and the owner's rows. I closed my browser and stopped my play
server.

**Open, for the fixer.** Findings 1 to 17, all of them. None waits on an ask except the "again" stops' party in
finding 17 (`T4-follow-marks`, already open to the harness).
