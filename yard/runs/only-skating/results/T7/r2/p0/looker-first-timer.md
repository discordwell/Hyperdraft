# T7 r2 p0: looker-first-timer

Stage T7 (the slice) of `only-skating`, round 2, part 0. Lane: graphics, at 8dc80cc0c (the hand merge of the trunk,
LN404), tree clean when I built it. Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`. I
changed no file of the lane.

**My lens.** A first-time player who has read nothing: what is unclear, what is hidden.

**How I played.** The lane's client, built at 8dc80cc0c into my scratch folder and served there by the bundled play
server, by mouse in the browser slot (clicks, drags, hovers at screen points), screenshots read after each step. Shots
are in my scratch folder, named below. Both run logs replay through this build (`pnpm sim:runlog`: 2 runs, 195
decisions, 0 refused).

- Run 1, Hard, 1440 by 900 (log `r-7d1ef2c7`). Title, the three intro screens, the Troopers, the card reward, the
  opening stash (Slate Grip Tape, took Air), the home scene, the Sisters (rode twice), the Pressed Men, the Provost's
  Man, the Wrights, the midpoint scene, a map Stash, the Attendants, and a loss to the Unbending Sentry on day 8.
- Run 2, Regular, 1024 by 768 (log `r-c7d96093`). Skip on the intro, the Wrights, the stash (took Air before a part),
  the Shop, the Pressed Men (rode into a bail on purpose: Air's Bailiff came; I beat him), the Sisters. Stopped on
  day 5 to give the one browser slot to the next seat. The window resized through 1280x720, 1920x1080 and 900x680
  mid-fight with no blank.
- Not reached: a Rest, a boss, a 720, Act 2.

**In one line.** The slice plays with no page error and no dead end, and the turn reads well once hovered. What a
first-timer misses: every fight's last blow and the run's last blow are never drawn, the Troopers' Levy is never
shown, the gods' first offer comes from no one on screen and says its debt twice, and the numbers over a foe do not
add up with the chips under it.

## Found

Worst first. Each has where it shows and how to see it again.

1. **The step that ends a fight is never drawn, won or lost.** Pressing the landing mark that fells the last foe puts
   the card reward up within 100 to 300 ms. No landing, no fall, and the fight's 15 coin arrives with no word
   (shots `a15-win-0`, `a32-end-0`, `b07-win-0`).
   The loss is worse. At 8 health I landed on the Unbending Sentry and YOU LOST was on bare slate 300 ms later
   (shot `a63-death-0`). The Sentry's blow was never shown. Why I lost ("Unbending Sentry hits for 9 and you take 9.
   You go down.") is only in the screen reader's region. Mid-fight landings do play.
   This is r1's finding 2, which now covers every fight end. To see it again: land any line that fells the last foe,
   at Replay speed Normal. Worst 3.

2. **The Troopers' Levy is never shown.** The pack gives the Troopers and the Sergeant the trait "The Levy: its hits
   are 1 more for each other Trooper standing" (`content/act1.ts LEVY`, core rule 188, `EnemyView.traits`). The text
   game prints it. The browser draws it nowhere: no chip, no tip, no word in any intent.
   So Bayonet 7 drops to 5 and Shakedown 8 to 6 when a Trooper falls, with no reason given (shots `a11-turn2`,
   `a14-turn3`, `a38-pm-t4`). Which foe to fell first hangs on it (promise 30, L74). It came in with the merge (LN404),
   and `client/` reads no `traits`. To see it again: the first fight against the Troopers; fell one and watch the
   others' numbers. Worst 2.

3. **The gods' offer says its debt twice, in words a first-timer has not met.** Air's face holds 57 words at rest. Its
   second half is the debt: "The debt: a Bailiff (20 health, hits 6) comes for it at the boss, or after a bail, and
   each other debt you owe makes every Bailiff half again bigger; while you owe, a turn they hurt you leaves you
   Winded, a card short."
   Its tooltip repeats the whole face, then adds `client/offer.tsx DEBT_PRICE` (line 91), so the Bailiff is explained
   twice in 96 words (shot `a17-after-card`). The pack's `gives` carries the debt since the merge, and the client
   still adds its own.
   On the first offer of the run, the face uses six words the player has not yet met: riding, unwind, ridden, Bailiff,
   bail, Winded (L60, B5.21-words). Worst 2.

4. **At the first offer, nobody on screen is named, and the scene that explains it plays after.** At the opening
   stash, Wheels and Velvet stand at the sides unnamed, and hovering them shows nothing. The italic line ("We watched
   the first skater in this city fall...") has no speaker. "The dark gods" appears only in aria labels (shot
   `a17-after-card`). A first-timer reads the purple-coated Velvet as the one offering, and nothing says he is the
   gods' salesman.
   The scene that says who offers and what the 720 does ("Take the wrapped one. You can pay us later." / "They always
   collect, kid. Unless you land a seven-twenty, and nobody does.") plays only after a part is taken, over the map
   (shots `a18` to `a20`).
   In that scene Velvet is a grey robed stand-in, one page after his painted figure. The scene's order is r1's
   finding 11 (ask `T7-home-order`, open). The unnamed speakers are new. Worst 2.

5. **The number over a foe does not add up with the chip under it.** Two Sisters both wore "Ridden +4" ("its hits are
   2 more for each turn your line has ridden"). Their Hand Bells read 13 and 7 (shot `a27-sis-t3`; the same in
   run 2 with 11 and 7).
   On turn 1, before the line had ridden at all, Trooper 1 read "9 damage, 2 of it because your line is riding". The
   other two read 7 (shot `a08-after-ollie`).
   The intent shows what riding again would cost. A foe whose hit comes after the bail shows none of it. The chip
   shows the Ridden count now. Nothing on screen says either, so a player reading by eye cannot add them
   (`client/table.tsx byThenWords`; r1's finding 5, reworded and still standing). Worst 2.

6. **The Sisters' per-trick chip shows the rate, not the hit.** After three tricks the two bell chips over each Sister
   still read 1 and 3. Read by eye, that is 4 a Sister, 8 in all, 4 after my Block. The landing's tip said the turn
   takes 8 (shot `a24-sis-ready`). The 1 is "for each trick you played this turn", and the count of tricks is shown
   nowhere near it (L74). Worst 2.

7. **Whistled with a line open, END TURN goes grey and nothing says how to end the turn.** Its only tip is "You are
   Whistled: you can't ride on this turn". Pressing it does nothing. The only way on is to press a landing mark,
   which nothing points to (shot `a48-whistled`; L100, L61-dress: the control that ends the turn keeps its plain
   words). To see it again: fight the Provost's Man, take his Whistle, play a trick. Worst 2.

8. **A choice that ends the run is not flagged.** At 8 health, both the landing mark and Ride on said "Their turn
   takes 8 of your health". Neither said she goes down (Unbending Sentry, run 1, before shot `a63`). Worst 2.

9. **The debt's moments are not drawn.** I rode into a bail with Air owed. The line went from 18 to 0, and a purple
   horned figure stood at the right, all within about one second. No line was drawn: 8 samples of the page's
   `[data-said]` over the bail found none (shot sheet `b16-sheet`).
   I beat Air's Bailiff with a landing. The account says "The debt is paid, and he takes Air with him", but 25 samples
   over that landing found no drawn line. The Air and debt chips left the bar with no word (shot `b19-paid`).
   Taking a gift draws nothing either: "You take Air from the dark gods" is in the reader region only. When the offer
   closes, the stash's parts jump down the page (shot `b10-took-air-first`).
   r1's fixer drew these lines (`client/slice.tsx saidAt`). On this merged tree I could not catch one, and LN404 says
   the client's `looked` tests fail here. Worst 2.

10. **Cards that give no Block wear the Block shield.** These are Wind Up and Scout the Spot (first reward, shot
    `a16-reward`) and Ask Them in the Shop, which opens a debt (shot `b12-shop`). This is r1 looker-rules finding 2,
    still standing. Worst 2.

11. **Words a person would not say** (B5.21-words). Each is seen by hovering what is named:
    - A move's name said twice:
      - "Whistle: whistles: you cannot ride next turn", under the tip title WHISTLE.
      - "Seize: seizes", "Polish: polishes", "Rope Off: ropes off".
    - The Penance chip ends mid-sentence: "hits you 1 for each trick you played this turn, a hit of its own,."
      (`mechanics/line/foes.ts:170` writes a clause meant to run on).
    - "a bail in front of it costs 8 more" (Provost's Man) means nothing cold.
    - "until it falls" (Seize, Rope Off) reads as the card or the spot falling.
    - The spot's label is "a rail, roped off or eaten": both cases at once (`client/line.tsx:130`).
    - "Bless the Wheels: heals Wright for 5" is said with two Wrights standing.
    - New run's HARD says "Less healing after fights". No fight heals on either setting. Hard heals less between acts
      (`content/index.ts`: `healAfterCase` 0 and 0, `bossHealMissing`).
    - The debt chip's "A landing of 720 or more lets one go" reads as 720 damage.
    - Air's Bailiff's plate says "Next: Hook 6" while his waiting mark says he waits out their next turn.
    - A landing mark of 20 over a line of 16 with spin 0. Nothing on the mark says Air's quarter.
    - Pebble's face holds 26 words in about 8 px type.

    Worst 1.

12. **Pages that do not say what they are.**
    - The card reward is three cards and Skip, with no title. The fight's coin arrives silently.
    - The Shop has no title and no Wheels.
    - After a buy, the sold card stays in its slot with its price greyed. At 64 coin, "Remove a card: 75" still
      says "Pick a card of your deck", and the deck cards look pressable but do nothing (shot `b13-shop-after`).
    - A Stash on the map is titled "✕ STASH". An ✕ at a page's head reads as close.
    - Leaving a one-way road starts the next fight at once. Its name ("Pressed Men", "Spoken For") is only in the
      reader region.

    Worst 1.

13. **The intro shows no villain.** Its three screens show the city, Wheels and the zine, and a road with "DON'T"
    stamps that nothing explains. Screens 2 and 3 are flat stand-ins. Velvet, the bible's villain, first appears
    unnamed at the stash (r1's finding 9). Worst 1.

14. **A drag that misses a card selects the page.** Dragging from the empty end of the hand paints the numbers across
    the page in selection blue (shot `a42-select-repro`). While one such selection stood, three card drags in a row
    did not play. A click on the stage cleared it, and the next drag played. I could not make the failure happen again
    (the machine's load was 18), but the blue paint happens every time. Worst 1.

15. **Card pictures pop in.** On a reward, Kickflip's and Carve's picture boxes are empty dark slabs for the first
    100 ms, then the paintings appear (shots `a32-end-0`, `a33-reward2`). Worst 1.

16. **Riding pays only when the foes do not hit.** In both runs, a ride into a turn with a hit bailed, or cost more
    than the landing would have. A ride into a turn that only blocks or heals (Door Shields, Bless the Wheels, Fall
    In) was free. So the early turns were still "play everything, land on the nearest" (r1's finding 15, LN350). The
    turns that read best were rides into a Sister's shield turn. Worst 1.

**Fixed since r1, as a first-timer saw it.**
- Ride on's tip names the Bailiff a bail brings (r1's finding 1).
- Ollie's tip says "Drag it up onto the stage". An aimed card rings its targets, and Carve's tip says "Drag it onto the
  one it's for, or pick it up and then pick them" (finding 3).
- Intent tips are headed HIT, TAKES COIN and PER TRICK (finding 4).
- A Bailiff just in wears a waiting mark (finding 10).
- Scenes draw who speaks (finding 9, in part).
- The loss has Wheels's line over the act's plate (finding 16, in part).

## The owner's rows read as a judge

- **LN267** (the fan film's finish): not met. The fights are clean ink and flat fills under even, bright light. The
  scenes and intro screens 2 and 3 are flat stand-ins. This waits on `T6-finish-pick` and on Codex (LN372).
- **LN269** (each party known by its trope at a glance):
  - Read at once: the Troopers (conscripts), the Sisters (nuns with bells), the Unbending Sentry (a bell-helmed
    knight), and Lord Alabaster with his Attendants (skull-faced servants).
  - Not read: the Wrights are green robes and censers. The Sergeant, the Provost's Man and the Bailiff are faceless
    stand-ins.
- **LN271, LN272**: I saw no Games Workshop picture or design copied.
- **LN281**: the Sentry wears a bell helm and tabard, with none of the cues LN281 forbids.
- **LN372**: met as far as a player sees. The 2D painted stage plays with stand-ins and I saw no new picture batch. What
  Codex needs from this round is in findings 1 and 9 (the last blow, the debt's moments) and the stand-ins in findings
  4 and 13.

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built the lane's client into my scratch and served it there | `pnpm yard play --build`, which builds into one shared folder per checkout | Two other seats were building from the same lane at the same time | Rerun with `--build` |
| I stopped run 2 on day 5, before a Rest or the boss | Play to the boss | The machine has one browser slot. I waited 50 minutes for it, and the next seat was waiting | The next round's looker plays to the boss |
| Finding 1 is worst 3, where r1 rated it 2 | Keep 2 | It now covers every fight end and the run's loss, whose cause is never drawn | Set it to 2 |
| Finding 2 is filed against the client, not the shell | Ask the harness | The client draws its own plates and chips (`client/table.tsx`), and core already hands it `EnemyView.traits` | File an ask to `harness` |

## Done and open

**Done.**
- I played two runs by mouse, at 1440 by 900 (Hard, to a loss) and at 1024 by 768 (Regular, to day 5).
- I resized the window mid-fight across four sizes, and replayed both run logs.
- I read each finding against the rule text and the owner's rows.
- I closed my browser and stopped my play server.

**Open, for the fixer.** Findings 1 to 16, all of them. Finding 4's scene order waits on ask `T7-home-order`.

**Not reached by me:** a Rest page, a boss with its Bailiffs, a 720 and the owner's let-off line (LN263, LN264), and
Act 2.
