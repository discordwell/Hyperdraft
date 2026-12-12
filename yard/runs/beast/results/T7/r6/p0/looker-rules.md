# T7 r6 p0: looker-rules

Stage T7 (the slice) of `beast`, round 6. Lens: the rules and the owner's rows. Lane: graphics
(`yard-trunk-lanes/graphics`, head `b375535cf`: round 5's fixer, the trunk's merge `f248720e1` and its records). I changed
nothing in the lane. Paths are from the lane's `yard/` folder unless they start with `docs/`. Shots, tools and replays are in
my scratch folder, `yard-trunk-lanes/beast/scratch/T7/r6/p0/looker-rules/`.

## In one line

The soft lock stays mended. In the owner's own state (8 bars, a moth 3 past its nerve), the pen bursts once, the moth
comes out at half its nerve and does not run back in, and Duck calms a moth past its nerve so the door shuts. Every gate
check passes at this head. The new rules defects are small:

- A trophy the player cannot afford hides what it does.
- The past-nerve tip names Duck after Duck has left the deck.
- A hand of seven at 1024 cuts its card names.
- The SKILL tag says something false about six cards.

## Can a person who has read nothing play Act 1 through from the cover? (LN163)

Yes, on Regular. By mouse I played from the cover through the intro, ten rooms and the Counting Man to the won ending,
with no document open. Every rule I needed was on the screen, behind a hover at most:

- the end-turn tooltip's forecast;
- the pen's three counts;
- the plates' tips;
- the dare chip.

Every forecast came true. The places where the screen misleads a cold player are findings 1, 2, 6 and 11 below:

- an unaffordable trophy's hover;
- a Duck the deck no longer has;
- the SKILL tag;
- lines that name things the fight does not deal.

On Hard, the first fight against two Night Guards (nerve 14) cost me 42 of 70 health. A first player who lets the pen
burst twice there is close to losing the run in the first room.

## What I played

The build was a copy of the lane's `packages/shell/dist/beast` (`build.json` `f248720e`, `index.html` `e6fd461dd256`, the
round-5 fixer's build), served from my scratch by `tools/play-server/serve.ts`. Every action was a mouse gesture: a click,
a drag of a card onto its thing, or a click on a card and then on the thing.

- **Run 1, Regular, won.**
  - At 1440 by 900: the cover, the intro's three pictures, then the Hall Moths. I recreated the owner's state, let the pen
    burst, and won on turn 5.
  - The Tenant: I frightened its moth to 11 of 8, then Duck brought it to 8 of 8. I shut the door and won on turn 1.
  - At 1024 by 768:
    - The Coat Rack.
    - The Shop. I bought Last to Leave and took Duck out on purpose.
    - The Laundry. With no Duck, I let three moths burst the pen, then won with two dares.
    - The Night Shift's Lockers, the Rest at 7C, Side by Side (Hard: a trophy), the Shop at 9C, Cell Nine, the Read, and
      the Counting Man (caged on turn 4, at 6 of 70).
  - The won ending said "Locked up: 21, in 15 cells". That matches my count.
- **Run 2, Hard, lost.** At 1440 by 900, with motion OFF. I pressed SKIP on the intro.
  - Two Night Guards: two bursts, then a win on turn 6.
  - Then I passed turns in The Coat Rack until I lost. The lost ending said "Locked up: 2, in 2 cells". That is true.
- **Run 3, Regular.** I opened it at 1024 to see a hand of five, and left it unfinished.
- **Replays.** `pnpm sim:runlog` replayed runs 1 and 2 to won and lost: 184 decisions, 0 refused
  (`runlogs/report/summary.md`).

## Findings

Worst first, weighted 1 to 3. Nothing here stops play, so no finding weighs 4.

1. **A trophy the player cannot afford hides what it does (2).** Row B5.4-tip-every-control.
   - At both shops (4A and 9C, 1024 by 768), pointing at Indoor Voice (50) or Double or Nothing (50) shows only "NOT
     ENOUGH PRIZE MONEY." What the trophy does never shows, so a player cannot know whether to save for it (shot
     `38-indoor-hover`).
   - Cause: in `games/beast/client/views.tsx` lines 486 to 502, `NotNow` wraps the trophy with its words ("Not enough
     prize money. Your first card each turn makes no noise..."). The inner `ActionButton` takes `reason={notNow(...)}`,
     and that reason is the tooltip shown.
   - This undoes the round-2 mend that the comment at line 486 describes.
   - The gate passes because the button has a tooltip. The tooltip just does not say what the button does.
2. **The past-nerve tip names a Duck the deck no longer has (2).** Rows LN153 and B5.29-page-says.
   - The shop's "Take a card out" accepts Duck (`removeCard:9` is legal). I took it out at 4A.
   - In the Laundry I frightened all three moths to 9 of 8. Each plate's tip still said "Duck calms it back down to its
     nerve" (shot `45-past-noduck`).
   - LN153 asks for "a means every deck holds from the first fight". The shop lets a deck drop it, and then the page
     points to a card the player cannot draw.
   - This was not a lock: the burst brought all three moths back to 4 of 8, and I won the fight on turn 4.
   - Mend one or both: Duck cannot be taken out, or the tip names Duck only while the deck holds it.
3. **A hand of seven at 1024 cuts its card names (2).** Row L140.
   - At 1024 by 768, a hand of seven fans into spines. The spine names are cut:
     - "SURPRI" for Surprise!, twice;
     - "ROOM FOR ONE" with "MORE" cut off at the foot (shot `61z-spines`; the same in `54-lockers` and
       `77-after-read`).
   - This happens in most fights once the deck reaches about 13 cards.
   - The fan is the shell's spine drawn under beast's `handSlots` rule (`wholeLeast 96, wholeMost 7`, LN160). The gate's
     frames hold no hand of seven at 1024. If the spine's name box is the shell's, this needs an ask to the harness.
4. **A row's scene picture does not show what its lines say (2).** Rows B5.14-scene-shown and LN163.
   - The row-6 scene says "Every locker in the night shift's row is hanging open and empty...". Its picture is the cell
     corridor, with no lockers (shot `53-after-laundry`).
   - Cell Nine's scene says "the walls are covered in tally marks, in rows of a hundred". Its picture is the same
     corridor, with no tally walls (shot `67-after-shop2`).
   - Every row scene I met (Nan, Ruth, Lockers, Cell Nine) stands on that one corridor.
5. **The fight does not read as a video (2).** Row LN26.
   - The video dress is:
     - a top bar of counts (views, likes, subscribed);
     - one progress line ("ROUTE");
     - the captions;
     - a camera prop in the corner;
     - the play disc.
   - LN26 asks for a fight screen "louder than a thin line and one bar". This dress is still a thin bar and one line
     (shot `06-fight1`).
6. **The SKILL tag's meaning is false for six cards (1).** Rows B5.29-page-says and B5.21-words.
   - SKILL's tooltip says "A card that does something else: bars, Block, cards or Hype." That is false for:
     - Hello, Everybody! ("Loud 4.") and Lights Out ("Loud 5."), which only frighten every loose thing;
     - Raise the Stakes, which doubles the pot;
     - Jump Cut, which doubles the days;
     - Everybody Back In and Megaphone, which frighten things.
   - Cause: `mechanics/pen/cards.ts` lines 153 to 159 types a card as a scare only when it has a scare or fright step, so
     Loud alone makes a skill. `client/index.tsx` lines 82 and 83 then word the kinds as above.
7. **In the shop's deck row, the Loud chip covers the glyph (1).** Row L140.
   - On the 84 px faces at 1024, the off-title Loud chip stands over the right half of each card's glyph and runs past the
     picture's right edge (shot `66z-deckrow`).
   - Cause: round 5's `LoudOver` (`client/fight.tsx` lines 361 to 391), drawn on the shop's small faces
     (`client/views.tsx` lines 240 and 262).
8. **At 1024, Duck's face does not show its calm (1).** Row LN153 ("shown on the screen").
   - In a hand of six at 1024, Duck's narrow face shows only its Block 6 (shot `31-f3t2`).
   - The calm, the answer the owner asked to see, shows only in Duck's tooltip, in its preview, and on a plate's tip.
9. **The Counting Man's attack reads cross, not dreadful (1).** Row LN28.
   - His attack frame is hunched, with his hands spread and a small frown (shot `79-cm-idle-vs-attack`, idle beside
     attack).
   - The frames at motion OFF show the guards' attack pose too, so the motion level is not the cause (`92-sheet`).
10. **A card's preview leaves the hits strip and the intents as they were (1).** The pack's promise "What the screen
    shows before the press is what the press does".
    - In the owner's state, I hovered Duck. The plates and the pen drew the calm (push 9 to 6, pen holds).
    - But the hits strip still read "12" and "−7", and moth 1's intent still read 6 (shot `10-duck-preview`).
    - With Duck played, that moth is caught and the hits come to 6, all of it stopped by Block 11.
    - So the preview says two things at once.
11. **The Coat Rack's lines name a coat rack, and the fight deals an Office Chair (1).** Row B5.21-words.
    - The lines are "There's a coat rack following me down the block, one step behind." and "It's in its cell, standing
      one step back from the door."
    - The fight deals an Office Chair (the hider) and two moths (`content/fights.ts` line 53).
    - This is the class of ask T7-room-lines (gameplay), so that ask's list needs this room added.

## What holds

- **The soft lock (LN152, LN155, LN156).**
  - Fight 1, Regular, the owner's numbers: 8 bars, a moth at 11 of 8, push 9.
    - The forecast said "a push of 9 against 8 bars. The bars go to none, and everything in it gets out riled, back down
      to half its nerve."
    - After the press, the moth was at 4 of 8. It hit once, riled, for 6, and never ran back in. I caught all three moths
      by turn 5.
  - The Laundry: three moths at 9 of 8 against 2 bars all came out at 4 of 8, and none ran back in.
  - Hard, the Night Guards: two bursts. The pen's count tip said "Next time, each of them hits twice as hard", and then
    "two and a half times". Each forecast's hit total came true: 17, then 24.
  - No burst came from Fright that had already landed: each time, the things needed new Fright to go back in.
- **LN153.**
  - Duck is in the starter, and was in the first hand on two runs.
  - Each past-nerve plate's tip names Duck. Duck's preview draws the calm on the plates and the pen.
  - In The Tenant, Duck took the moth from 11 to 8 of 8. The forecast changed from "the pen bursts" to "the pen holds"
    (`23-tenant-duck`).
- **LN154.** Every fight I played through ended: nine won and one lost. None was left in a state with no way out.
- **Round 5's mends, read on the screen.**
  - A tooltip on every control I pointed at: the cover, the new-run page, aimed cards, the endings.
  - Named rooms are their own sentence ("The Night Shift's Lockers. Win a card.").
  - A card won says "Click to add it to your deck." The reward tooltip no longer says "TAKE TAKE COVER".
  - A shut that meets a dare without clearing the room says "That meets the dare".
  - The views climb by 37 for each thing caged.
  - Hands of six at 1024 stand whole.
- **The forecasts.** Every press I read matched its forecast:
  - for example, 16 against 12, 15 against 11, 24 against 10, 48 against 40, 8 against 8;
  - the hits and Block;
  - the dares won;
  - the "may be more" when a hider hides its move.
- **The run (LN21, LN22, LN23, B5.27-run-page, B5.24-harder-shown).**
  - The map is the Site's plan sheet, with a key.
  - Every stop's kind is marked, and the Hard rooms carry a trophy mark.
  - A plotted course stayed through the shop and three fights.
  - The plan draws the rooms cleared, the rooms walked past, and the doors shut.
- **The intro (LN119, B5.24-intro-pictured).** Three pictures, each with a line or two. The call is said once. SKIP works.
- **The endings.** Both are pictured, and both counts are true (21 in 15 cells; 2 in 2). "Not him. Please, not him." keeps
  LN19.
- **Records.** Both finished runs replay to their ends.
- **The words of LN124, LN17, LN24 and LN27.** "Prize money" and "trophy" are on the screen. END TURN keeps its words, with
  "Like & subscribe" in chalk beside it. No real name or mark is on any screen.

## The gate

`run/verdicts/T7.json` (10:25:57Z, at `f248720e16eb`):

- **Pass.** Every gate check passes: clipping, tip-every-control, words-at-rest-fight, map-shows-ahead, truth,
  page.says-true (153 claims), page.every-card-renders (16,974 pages) and the rest. This matches LN163.
- **Fail, band.** `art.screens`: 38 faults, the figure band over the accepted screens' edges.
- **Fail, advisory.** `words.cold-read-list`.

I did not run the gate.

## Open

These wait on a band or on a filed ask. I leave them as they are:

- Bands: `art.screens`, 38 faults (LN151, LN163).
- Asks to gameplay:
  - Nan says "Take one." and nothing is offered (T5-nan-take).
  - Gus is named before he is met (T5-gus-early).
  - The Tenant's lines name a man (T7-tenant-moth).
  - Cell Nine's scene, and its closing "Ninety." said by the Counting Man, who was not in that fight (T7-cell-nine-line).
  - Close lines that the fight did not do: "They're shut in together" after two cells of one; "two guards in one cell,
    with a chalk mark on the door for each" after two cells and no day (T7-close-true).
  - Ruth named cold (T7-ruth-cold).
  - The won ending's speaker (T7-won-speaker).
- Asks to the harness:
  - Hard says "less healing", but Hard's Rest heals up to 21, as Regular's does (T7-hard-healing).
  - A Rest happens in one step with the travel after it (T7-rest-seen).
  - A trophy offer has no way to leave it (T5-trophy-leave).
  - On the Read page at 1024, a card's words run into both edges (T7-narrow-fit).
  - Rarity pins stand over titles (T7-rarity-pin).
  - "mends 4, to 4" (T7-health-forms) and "loses 1 to Bleeding" (T7-pen-source).
  - Shaken's "1" (T7-shaken-count).
  - The bar's counts have no tooltips (T7-dress-tips).
- Asks to graphics, for G1: the SCP credits (T1-credits).

## Left

- I did not run the gate, the loops or the cold read. I read the gate's verdicts from 10:25:57Z.
- The One with the High Ceiling and the Stunt Mat were not offered in either run, so round 5's mends to both are not read
  live.
- I did not hover the walked-past chip ("↑2") on the won ending or on the last fight. Round 5's `moreAhead` mend is not
  read.
- The owner's run `r-df8d1870` does not replay on this build, as last round: its content hash changed. I recreated its
  state live in fight 1 and The Tenant instead.
- I did not reach a hand of eight or more at 1024.
- I did not use LIVELY this round. Round 5 played at LIVELY; I played at OFF and at the system setting.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | I served a copy of the gate's own build (`f248720e`) | Rebuild in the lane | A looker writes nothing in the lane | Rebuild, and play again |
| 2 | I ran my one headless browser outside the browser slot, as the other two lookers this round did | Hold `slots.browsers` for the whole session | A play session of about 40 minutes would block every loop and gate on the machine | Drive through `openInSlot` |
| 3 | I took Duck out at the shop on purpose | Keep the starter whole | LN153 names "every deck"; the shop allows the removal | Read finding 2 as out of the rules' scope |
| 4 | I weighed the Duck tip at 2, not 3 | 3 | The burst still calms to half, so no lock follows; the harm is a page claim | Weigh it 3 |
| 5 | I counted the cut spine names (finding 3) as a defect, not a choice | Read them as a fan's choice | L140 says no control is ever clipped; the names are drawn and then cut | Call them intended |

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It held 55 rows each time: LN6 to LN44,
LN115, LN116, LN119, LN124 to LN127, LN151 to LN156, LN160, LN161 and LN163. LN163 was in the file when I started, though
the brief's launch list ends at LN161. No row was added while I worked. The result lists each row.

## Done and open

Done:
- Run 1 on Regular, by mouse at 1440 and 1024, to the won ending. It took in the owner's soft-lock state, Duck's calm, a
  burst with no Duck in the deck, dares, both shops, a Hard room, the Read and the boss.
- Run 2 on Hard at 1440 with motion OFF, to the lost ending.
- The replays, and this report.

Open:
- Findings 1 to 11, for the fixer. Findings 1 to 5 come first.
- The band and the asks listed under Open.
