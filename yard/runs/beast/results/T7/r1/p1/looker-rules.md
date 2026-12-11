# T7 r1 p1: looker-rules

Stage T7 (the slice) of `beast`, round 1. Lens: the rules and the owner's rows. Lane: graphics
(`yard-trunk-lanes/graphics`, `b23743e62` with the fixer's uncommitted changes). I changed nothing in the lane. Paths
are from the lane's `yard/` unless they start with `docs/` or `art-runs/`. Pictures, logs and the browser tools are in
my scratch folder, `yard-trunk-lanes/beast/scratch/T7/r1/p1/looker-rules/` (`shots/`, `runlogs/`, `runlog-report/`).

## In one line

The slice plays from the title to an ending by mouse at 1440 by 900 and 1024 by 768, and the plan, the dress, the
door and the cages do what the rows ask. Sixteen defects remain. The worst five: the call scene plays twice before
the first fight, a control's words are cut in the shop, a caged stand-in stands free, the thousand eyes attacks with
every eye shut, and no fight's way-in or way-out line is ever on screen.

## What I played

The build: a copy of the lane's `packages/shell/dist/beast` (`b23743e6-dirty`, built 11:03, after the last client
edit at 10:52), served from my scratch by `tools/play-server/serve.ts`. Every action was a mouse gesture: a click, or
a drag of a card onto its thing.

- **Run 1, Regular, 1440 by 900, the player's page.** The cover, NEW RUN, the intro's three screens, then the call
  scene, then the Hall Moths. Lost on turn 5. The run log replays: `pnpm sim:runlog` read 13 decisions, 0 refused.
- **Run 2, Hard, 1024 by 768.** The opening fight only, to read the fanned hand and Dead Air.
- **Run 3, Regular, seed 1, the hooks page.** The player's page ignores `?seed` (`packages/shell/src/main.tsx:30`). The
  first two fights followed the play plan's keys (`loops/play-plan.ts`), each made by its gesture. After that the play
  was mine. Seven fights, a reward taken twice, the Shop, a save and CONTINUE, and a Hard room. Lost at row 7. Played
  at 1440 by 900, then at 1024 by 768 from the fifth fight.
- A resize across five sizes in a fight. No frame blanked.

## Findings

Worst first. Weight 1 to 5.

1. **The call scene plays twice, so a run opens on five screens (3).** The intro's third screen says "No, no. After
   you." and "I had one day to go! Right, everybody back in." Then the map's scene `a1-call` plays the same lines
   again over a stand-in, with only "One. Two. Three." new. Rows: B5.24-intro-pictured (two or three screens),
   B5.21-words. Cause: `client/intro.ts` takes `a1-call` as screen 3, and `content/map.ts` `SCENE_SOURCES` also plays
   the call on the cold open's row. To see it: NEW RUN, START, CONTINUE three times. `data-page-over` is `scene:1` and
   the picture is `scene/a1-call` (`shots/06-afterintro-1440.png`, `07-scene1b-1440.png`). SKIP lands in the same scene.
2. **A control's words are cut in the Shop (3).** In the Shop's take-a-card-out row, *I Bet I Can* loses its last
   line, "Loud 4.", at 1440 by 900. Its rules box clips: overflow hidden, scrollHeight 101 against clientHeight 96. Its
   picture window shrinks to the kind chip. Row L140. No scripted frame has this card in the Shop. To see it: take
   *I Bet I Can* as a reward and reach a Shop (`shots/54-crop-bet.png`).
3. **A caged stand-in stands free (3).** The press shut the Office Chair in. The stage put it in `defeat`, but the
   stand-in has no caged drawing, so the chair still stands there like a fighter, with no cage and no tag. Rows: L74,
   packet section 9. The Rat Swarm and the Hall Monitor are drawn the same way. To see it: the Day Room's fight
   (`beast_lockers`). Frighten the chair past its nerve and press with the door shut (`shots/68-lockers-t2-1024.png`).
4. **LN28: the thousand eyes attacks with every eye shut (3).** In
   `art-runs/yard-beast/final/gloss/char.thousand_eyes.attack.webp`, the thing bends and reaches, and every lid is
   still shut, as in its idle. Packet section 5 says "Its attack opens every eye at once", "every eye a glare". The
   Counting Man's attack looms. Its face is still the idle's: small round startled eyes and an "o" mouth (2). Sheet:
   `shots/80-ln28-sheet.png`.
5. **No fight's way in or way out is ever on screen (3).** Each fight's opening line is the case's `opening`, such as
   "There are moths as big as dogs on my block, and they're going for every light." Its closing line is its `close`,
   such as "Every moth's in a cage, and they're all still looking at the light." These reach only the hidden log.
   `client/dress.tsx` `FIGHT_LINES` reads a scene's `lines` and drops `opening` and `close`. 19 scenes in
   `bible/story.ts` have both. Only the Day Room's and the guard post's openings reach the screen, said at their rows,
   and no close is drawn anywhere. Rows: B5.14-scene-shown, packet section 2 ("what anyone says is the video's
   captions"), LN11. To see it: win the Hall Moths. The reward page shows no line, and the log holds the close.
6. **The dare's slip is covered at 1024 by 768 (3).** With three things in a fight, the open dare's slip (x 304 to
   423) runs under the first thing's plate (x 412 to 572). Its pay "10" reads as "1". Packet section 16 puts the slip
   under the pen's plate. To see it: play *I Bet I Can* in a fight of three at 1024 by 768
   (`shots/67-crop-dare.png`).
7. **Danger is drawn in his pink (2).** A burst coming, a push past the bars and a thing's panic ("+4") are drawn in
   his chalk: `client/pen.tsx` `Count` `hot` uses `CHALK`, and there is no hazard-yellow chip. Packet section 16's two
   rules say his pink is what he has done, and danger is a hazard-yellow chip. To see it: the first fight's first turn,
   two *Surprise!* on one moth (`shots/13-crop-pen.png`, `13-crop-moth.png`).
8. **The Beast's lines in scenes carry no name (2).** `client/views.tsx:532` drops the name of a narrated line. The
   intro and the fight's captions say THE BEAST. In *Cell One*, "I told him to go first." reads as nobody's, or as
   Nan's. In the call scene, "No, no. After you." reads the same. Row B5.21-words.
9. **The scene stand-ins are unnamed and show the wrong person (2).** Every scene panel that has no painting draws the
   Beast's doll in the hall (`client/art.tsx` `panel`): `a1-call`, `a1-home`, `a1-shut-out` and the Day Room's
   scene. In those scenes Nan, the Director or Ruth speaks. No report lists these as stand-ins. The call has a
   painting: the intro's third.
10. **"Night Guard and Night Guard run into the pen" (2).** The play disc's tooltip names two things of one kind by
    saying the name twice (`client/pen.tsx` `namesSaid`). A person says "Both night guards". Row B5.21-words. To see
    it: frighten two guards past their nerve in one turn.
11. **One money, two names in this lane (2).** The dare's words pay "10 gold" (`mechanics/dare/index.ts` `payText`).
    The bar, the Shop and the dare's own note (`client/index.tsx`) say prize money. The log's "+5 gold" is the
    harness's (ask T4-money-words).
12. **At 1024 by 768 a hand of six is a fan of spines (2).** Five of the six cards show a glyph and a Loud disc and no
    name. *Put Up Bars*, *Lean on It* and *I Bet I Can* all wear the bars glyph, and *Surprise!* and *Room for One
    More* both show the Loud 1 disc and the burst glyph. The hand is half the deck, so this is every hand once one
    card is taken, and every hand on Hard. The pen's column leaves the hand about 600 px. Row L74 (read by eye). The
    fan is the template's. The card size and the pen's column are this lane's (`shots/23-crop-hand.png`).
13. **The loss's picture says the opposite of its words (2).** "The Beast is back in his cell. This time it has a
    lock." stands under his block with his door wide open and no Beast (`shots/19-after-1440.png`). The integrator
    leaves the loss's own picture. Until it exists, the stand-in should not contradict the joke.
14. **Mid-turn, an intent drops with no cause shown (1).** A *Surprise!* takes a moth to half its nerve, and its
    intent drops from 5 to 3 at once. No Shaken chip shows until the press, and the tooltip says "Batter: it hits you
    for 3." with no reason. Row L74.
15. **The plotted course cannot start where he stands (1).** The key promises "Your route" in dashes. Pressing a
    room ahead plots it, but every room open now travels when pressed. So the dashes start only from the second row
    ahead.
16. **Small ones (1).**
    - Cards that frighten are labelled ATTACK on the reward and the Shop, in a game that cages and never attacks
      (LN12 (3), B5.22).
    - The ending shows "13 subscribed" beside "Locked up: 9 cells" and does not say that one counts things and the
      other cells.
    - On the boss screen the Counting Man ("huge, humped and heavy", packet sections 5 and 7) stands shorter than the
      Beast (`final/gloss/screens/boss-1440x900.png`).

A play note for the play lookers: in the first fight of a run, the plain way to fill a moth's nerve of 8 is two
*Surprise!*. That takes it to 12 or 13, a push of 10 or 11 that no starting hand's bars meet. The moth keeps its
panic, the pen bursts every turn and harder each time, and the fight is lost by turn 5. The forecast says so and
undo is there, so I count it as a lesson, not a defect (run 1, turn 1).

## What holds

- The cover is his video's cover. The intro's pictures say who he is and what he is doing.
- The plan is the Site's drawing. It shows every kind ahead with a key, the way taken in his chalk, the ways open
  highlighted and the ways shut washed grey, with a chalk bar on each.
- The play disc says END TURN, with "Like & subscribe" in his chalk beside it. The dress is not a control.
- The door's two settings work. A lone setting gives its reason when hovered.
- The forecast matched the press on every turn I checked.
- Cages persist after a save: reload, then CONTINUE.
- Taken cards came up in the next fight.
- Bursts escalate: Riled went 3, then 7, then 13 (LN43, S21).
- No name from the belongs list is in any shown string. The two matches in the bundle are code: pixi's user-agent
  check and the core's hero key.
- LN29's and LN34's readings are in `docs/yard/beast/style/references.json`.

## Open

All sixteen findings above are open, each for the fixer. These also stay open, each waiting on a filed ask:

- Nan says "Take one." and nothing is offered (T5-nan-take).
- `screen.harder-way`: a Hard room's trophy is said only in its tooltip, and the check cannot count it
  (T7-harder-pay-words, T7-harder-near).
- `screen.truth`, `screen.text-size` and `screen.words-at-rest-fight` fail on the moment frames (T7-moment-truth,
  T7-fx-words).
- The `caged` screen draws its moth standing (T7-snap-down).
- No SCP credits anywhere in the client (T1-credits, assigned to G1).

## Left

- I did not finish a Hard run or reach the Act 1 boss. I read the boss from the composed screens.
- I did not run the gate, the loops or the cold read. I read the fixer's gate verdicts (`p0/fixer/gate-runs`).
- I did not look at motion OFF or LIVELY. I watched LIGHT only.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Run 3 played seed 1 on the hooks page, every action by its mouse gesture | Player-page runs on random seeds only | The player's page ignores `?seed` (`main.tsx:30`). The plan's seed reaches the reward, the plan and the Shop | Replay on the player's page |
| 2 | Served a copy of the lane's last build from my scratch | Rebuild in the lane | The build postdates every client edit. A looker writes nothing in the lane | Rebuild and play again |
| 3 | Read the fixer's gate verdicts, not a new gate run | Run the gate | The machine's load was near 40. Nothing changed since that run | Run `pnpm yard check --stage T7 --game beast` |
| 4 | The first-fight trap is a play note, not a defect | Count it as a defect | The forecast and undo tell it, and a first run that loses is accepted | Move it into the findings |

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN44, LN115 and LN116 (41 rows). No row
was added while I worked. The result lists each row.
