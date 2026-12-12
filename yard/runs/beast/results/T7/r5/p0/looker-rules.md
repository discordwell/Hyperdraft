# T7 r5 p0: looker-rules

Stage T7 (the slice) of `beast`, round 5. Lens: the rules and the owner's rows. Lane: graphics
(`yard-trunk-lanes/graphics`, head `fe52350b7`: round 4's fixer, the trunk's merge `4a13432c4` and its records). I changed
nothing in the lane. Paths are from the lane's `yard/` unless they start with `docs/`. Shots, tools and replays are in my
scratch folder, `yard-trunk-lanes/beast/scratch/T7/r5/p0/looker-rules/`.

## In one line

The owner's soft lock is mended: a thing frightened far past its nerve bursts the pen once, comes out at half its nerve
and does not run back in, and Duck says on the page that it calms such a thing. The build does not pass its own gate.
After the trunk's merge, three gate checks fail at this head: `screen.tip-every-control`, `screen.words-at-rest-fight`
and `screen.clipping`. LN160's client half is not done. Two rules defects are new this round: the Read page cuts a card's
words, and the forfeit words ignore the Stunt Mat.

## What I played

The build: a copy of the lane's `packages/shell/dist/beast` (`build.json` `4a13432c`, the post-merge gate's own build),
served from my scratch by `tools/play-server/serve.ts`. Every action was a mouse gesture: a click, or a drag of a card onto
its thing.

- **Run 1, Regular, won.** At 1440 by 900: the cover, NEW RUN, START, the intro's three pictures, then the Hall Moths. I
  over-frightened one moth on purpose (18 of 8 against 2 bars), let the pen burst, and won on turn 4. I took I Bet I
  Can, then went through Nan's scene to the plan and plotted a course. At 1024 by 768:
  - The Tenant (an Unknown): its dare cannot be won with one thing, and the forfeit landed in the next fight.
  - The Prize Cupboard, then the Rest and the Stores (the Old Padlock), then the Lockers, where I held the door.
  - Side by Side (Hard): dare won, and I took The One with the High Ceiling on purpose.
  - The Laundry: I over-frightened a moth under the Ceiling and recovered.
  - The Hall Monitor (Hard): Stunt Mat. Then Cell Nine (dare won), the Read (Duck made better), and the Counting Man,
    caged on turn 4.
  - The won ending: "Locked up: 21, in 15 cells". This matches my count.
- **Run 2, Hard, lost, 1440 by 900, motion LIVELY.** SKIP on the intro. Two Night Guards, with Dead Air in hand. I resized
  the fight to 1920, 1280, 1024 and 2560, then lost on turn 4 by passing. Then the lost ending.
- **Run 3, Regular.** The Drain, won on turn 3. The reward page, and the deck and map drawers.
- **Replays.** `pnpm sim:runlog` replays my three runs to won, lost and unfinished: 190 decisions, 0 refused. It refuses
  the owner's run `r-df8d1870` on this build, because the content hash changed (the replay needs `3c759ab2`).

## Findings

Worst first. Weight 1 to 3. Nothing here stops play: no 4.

1. **`screen.tip-every-control` fails at this head (2).** Rows B5.4-tip-every-control and LN160. 150 faults. These
   controls show no tooltip when hovered (I checked the first three by hand):
   - every aimed hand card ("Pick a thing" scares such as Surprise!): `client/fight.tsx` line 920, `UiButton control="aim"`
     with no `tip`;
   - the cover's NEW RUN and SETTINGS (`client/cover.tsx` lines 76 and 85);
   - the ending's CONTINUE and TITLE SCREEN.
   Played cards carry a tip ("Play Duck").
2. **`screen.words-at-rest-fight` fails at this head (2).** Row L108. The frame `fight-hand-9` reads 33 words at rest, over
   the owner's 30, at 1280, 1440, 1920 and 2560, because all nine names show. The cause is `client/table.tsx` line 315,
   `handSlots`. It calls the shell's `handRow` with no rule, so the shell lays nine cards side by side. LN160 asks for
   `wholeLeast 96, wholeMost 7`. Where nine cards fit at full size (handRow's rule 1), `wholeMost` may not stop it either:
   if so, the shell needs an ask.
3. **`screen.clipping` fails at this head (2).** Row L140. 29 faults.
   - 25 are on trophy offers (`reward-trophy`, `example-reward`, and `stores` at every size). The words that "are cut"
     are the hidden ":" in the shell's `ThingOffer` (`packages/shell/src/ui/Offer.tsx` line 24, `UNSEEN`, 1 by 1 px). On
     the screen nothing is cut: my scan of the Padlock offer at 1024 finds only that span. Both parts are the harness's,
     so this needs an ask.
   - 4 are "A Week Goes By", 0.58 to 0.78 px past its box on the reward at 1920 and 2560. At 1024 its last line meets
     the card's foot (shot `32`).
4. **The Read page cuts a card's words (2).** Row L140. At 1024 by 768, "Make one card better" draws I Bet I Can+ wider
   than its face. The title's "I" and the text's "lose" and "per" are cut at the left edge, and "more" and "6." meet the
   right edge (shot `59-read-ibet-zoom`). The gate's frames do not reach this page.
5. **LN160's client half is not done (2).** The parts beside findings 1 and 2:
   - `words` in `client/index.tsx` has no `kinds`. A card's kind tag (SKILL, SCARE) anchors no tooltip of its own:
     hovered, it says "Take Hold the Door".
   - The client still passes its own `quiet` to `PlayDisc` (`client/fight.tsx` line 959) and keeps its own wells
     removal (line 878). The shell does both now.
   - The style's screens floor has not been recorded again: `docs/yard/beast/style/references.json` was last written in
     round 1.
6. **The forfeit words ignore the Stunt Mat (2).** Row B5.29-page-says. With the Stunt Mat held:
   - The dare chip says "You lose 7 health when it ends".
   - The press forecast says "a forfeit of 7 health is owed at your next fight".
   - The bar says "You take 7 at the start of your next fight's first turn".
   The engine takes the first forfeit to land each fight for nothing (`mechanics/dare/index.ts` lines 305 to 318). On the
   run's last fight the forecast names a next fight that does not exist, and the won ending's bar still shows 7 owed
   (shot `63-end1`).
7. **The One with the High Ceiling brings back the state LN156 removed, and nothing has read it (2).** Rows LN152,
   LN154 and LN156.
   - What happens: under this Hard-room trophy, a pen short of its push never bursts. The thing keeps its moves, rattles
     twice as hard, and when the last bar goes it "walks out with its Fright kept" (`mechanics/pen/press.ts` lines 216
     to 248). It then runs back in at the next press: the old `stays` relapse.
   - Live, in the Laundry: moth 18 of 8 against 2 bars. Short, it hit me, rattled 2, walked out, and ran back in. I
     recovered because bars pile under the Ceiling and Duck calmed it to 8. So it is no lock in my play.
   - Not read: round 4's sweep used the starter with no trophies, so no reading shows that no fight is left in this state.
   - The forecast at that press is titled "END TURN: HOLD THE DOOR" while the door reads "Door stays open". It does not
     say that the moth will walk back out with its Fright (LN156 (3), on the Ceiling's equivalent of a burst).
8. **The dare forecast is silent at a press that meets the dare without clearing the room (1).** On the boss's turn 1 I
   shut on two moths, and the forecast said nothing of the dare. The chip said "Dare met" only on the next turn. A
   clearing press now says "You win the dare", so round 4's item is half mended.
9. **Plan tips (1).** Rows L20 and LN22.
   - A named room's tip runs into the next sentence with no full stop: "Win a card. The Night Shift's Lockers Click to
     plot your course through it." (6a), and "... Cell Nine Click to plot ..." (10a).
   - Room 10a is titled "Guard post" but drawn with the Fight mark, and the key has no Guard post.
10. **Small words (1 each).** Row B5.21-words.
   - The reward tip "TAKE TAKE COVER".
   - The burst's calm is told as "Hall Moth 1 mends 4, to 4.", which is ask T7-health-forms' class.
   - At 1024, the Hall Monitor's caption wraps in a narrow box and covers the Beast's raised fingers (shot `52`), which
     is T7-caption-wrap's class. Row L61-dress asks that a caption stand clear of the fight's parts.
   - Cell Nine's scene says "The Counting Man. Do not hide from it.", but the fight there deals a Rat Swarm, Drain Hands
     and a Hall Moth. This is ask T7-room-lines' class, which is gameplay's.
   - The bar's "Hard rooms walked past: 1 ... is waiting further on" stands on the run's last fight and its ending, where
     nothing waits.
   - At 1024 a hand of eight fans into spines with no names: 70 px in sight, against the shell's `NAME_IN_SIGHT` of 72
     (shot `52`). T7-fan-names is closed, so this is the shell's rule.

## What holds

- **The soft lock (LN152 to LN156).** The Hall Moth at 18 of 8 against 2 bars:
  - The forecast said "The bars go to none, and everything in it gets out riled, back down to half its nerve".
  - After the press it was at 4 of 8, with one riled hit, and it did not run back in.
  - Duck is in every starter and in the first hand drawn. Its preview draws the calm, and the plate tip of a thing past
    its nerve says "Duck calms it back down to its nerve" (LN153).
- **The intro (LN119, B5.24-intro-pictured).** Three pictures with a line or two each. The call is told once, and SKIP
  works.
- **Round 4's mends.**
  - A course stayed plotted through two Unknowns.
  - At 1024, hands of six and seven show each card's name and numbers.
  - Hello, Everybody!'s name is clear of its Loud chip.
  - "The Stores: a trophy" heads a page with one trophy.
- **The forecasts.** Every press I read matched its forecast: 16 / 2 (burst), 14 / 10, 16 / 12, 20 / 10, 16 / 13,
  37 / 22, 39 / 25, 30 / 28 and 88 / 42.
  - Hits and Block matched, for example "17, and 6 gets past", and I took 6.
  - Held doors rattled and chalked as told, and the Padlock kept its bars.
  - The forecast says when a dare cannot be won, and when a cleared room loses it.
- **The run (LN21, LN22, LN23, B5.27, B5.24-harder-shown).**
  - The plan is the Site's drawing, with its key.
  - Every stop's kind is marked and tipped, and the Hard rooms show their trophy.
  - The plan draws the way taken, the rooms walked past, and the doors shut.
  - A row with one way on is passed without a page.
  - Cards taken show up in the next fight's hand.
- **Scenes, endings, records.** Each row's scene is drawn with its picture. Both endings were reached by play. Every run
  replays to its end.
- **Alive and sized.** At LIVELY the stage's frames change over 450 ms. At 1920, 1280, 1024 and 2560 no control is cut or
  off the screen.
- **Words (LN124, LN17, LN24, LN27).** "Prize money" and "trophy" are on the screen. END TURN keeps its words, with "Like
  & subscribe" in chalk beside it.

## The gate

`run/verdicts/T7.json` (07:01:48Z, at `4a13432c47a4`): **FAIL.** The blocking gates are `screen.clipping`,
`screen.tip-every-control` and `screen.words-at-rest-fight` (findings 1 to 3). The band `art.screens` fails, as in round 4
(LN151). The advisory `words.cold-read-list` examined nothing: no cold read has been run on the merged build.

## Open

These wait on an ask or a band. The fixer cannot close them in the lane alone:

- `art.screens`, a band: the figure band holds more edges than the accepted screens (14.9% at 1024).
- Nan says "Take one." and nothing is offered (T5-nan-take; LN125, LN126).
- A Hard fight's trophy offer has no leave (T5-trophy-leave).
- "Gus is back in his locker" before Gus is met (T5-gus-early).
- The Tenant's lines name a man with a paper, but the room deals a moth (T7-tenant-moth). One Wish and Cell Nine are the
  same class (T7-room-lines).
- The won ending's speaker is met cold (T7-won-speaker).
- The lost ending has no count (T7-lost-cells).
- The Rest and the travel after it happen in one step (T7-rest-seen).
- "loses 2 to Bleeding" (T7-pen-source), "Relic:" (T7-relic-word), Shaken's "1" (T7-shaken-count) and "loses 5 nerve
  left" (T7-health-forms).
- The rarity pins stand over titles (T7-rarity-pin).
- The bar's counts have no tooltips (T7-dress-tips).
- No SCP credits in the client (T1-credits, G1's).

## Left

- I did not run the gate, the loops or the cold read. I read the post-merge gate's verdicts.
- The owner's run does not replay on this build. I read the burst live instead (finding 7 and What holds).
- I did not watch the Counting Man's attack frames (LN28) or the fight at motion OFF this round.
- I did not try a pending choice by click-to-aim (L100). The gate's `screen.pending-choice` passes.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Served a copy of the post-merge gate's build (`4a13432c`) | Rebuild in the lane | A looker writes nothing in the lane | Rebuild and play again |
| 2 | No finding weighs 4 | Weigh the Ceiling 4 | The burst no longer relapses; under the Ceiling I recovered in two turns (bars pile, Duck) | Weigh finding 7 at 4 |
| 3 | Took The One with the High Ceiling on purpose | Take the trophy the reference player takes | A first-time player takes "the pen never bursts" after LN152; round 4's sweep read no trophy | Ask for a sweep with each trophy instead |
| 4 | Counted the gate's 25 trophy clip faults as the harness's | Count them as the lane's | The ":" is `UNSEEN` in the shell's `ThingOffer`; nothing is cut on the screen | Mend it in the client |
| 5 | Weighed the Stunt Mat words at 2 | 1 | Three page claims of 7 health that the engine does not take (B5.29) | Weigh it 1 |

## Late notes

Read at the start, at each append to my notes, and before finishing. The file held 54 rows the whole time (LN6 to LN44,
LN115, LN116, LN119, LN124 to LN127, LN151 to LN156, LN160, LN161). None was added while I worked. The result lists each
row.

## Done and open

Done:
- Run 1, Regular, by mouse at 1440 by 900 and 1024 by 768, to the won ending, with the burst, the Ceiling, dares, the
  Padlock, a held door and the Read played.
- Run 2, Hard, to the lost ending, at five sizes and motion LIVELY.
- Run 3, Regular, one fight.
- The replays, and this report.

Open: findings 1 to 10 for the fixer, the three gate failures first. The asks and the band are listed under Open.
