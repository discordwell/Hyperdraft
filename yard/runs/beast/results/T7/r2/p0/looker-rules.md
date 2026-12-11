# T7 r2 p0: looker-rules

Stage T7 (the slice) of `beast`, round 2. Lens: the rules and the owner's rows. Lane: graphics
(`yard-trunk-lanes/graphics`, `5977ef646`, clean tree: round 1's fixer, checkpointed, with the trunk merged in). I
changed nothing in the lane. Paths are from the lane's `yard/` unless they start with `docs/` or `art-runs/`. Shots,
tools, the run log and its replay are in my scratch folder, `yard-trunk-lanes/beast/scratch/T7/r2/p0/looker-rules/`.

## In one line

The slice plays from the title to both endings, and the plan, the pen, the door, the dress and the cages do what the
rows ask. Nine defects remain for the fixer, and a few small ones. The worst four: the call is still told twice
(LN119); hand card names are cut or split mid-word at 1024 by 768; a fight's way-in line is shown one fragment per
turn; and the won ending drops Act 1's close, its painting and its exchange.

## What I played

The build: a copy of the lane's `packages/shell/dist/beast` (`build.json` commit `5977ef64`, built after the merge),
served from my scratch by `tools/play-server/serve.ts`. Every action was a mouse gesture: a click, or a drag of a card
onto its thing.

- **Run 1, Regular, the player's page.** At 1440 by 900: the cover, NEW RUN, START, the intro, the call scene, the
  Drain (won on turn 3), the reward, the Cell One scene, the plan, a plotted course. At 1024 by 768: the Laundry (won on
  turn 3), the reward, a reload and CONTINUE into the chairs' fight. The run log replays: `pnpm sim:runlog` read 37
  decisions, 0 refused.
- **Run 2, Hard, 1024 by 768.** SKIP on the intro, the call scene, the opening hand, the deck drawer.
- **The hooks page** (`index.html?variant=as-decided&hooks=1`), with the scripted frames' saves loaded: the plan at
  row 7, a Hard fight's trophy offer and the card after it, the Shop at 1024 by 768, and the boss fight. I played the
  boss by mouse to a loss at 1440 by 900, then read the won ending's frame.

## Findings

Worst first. Weight 1 to 5.

1. **The call is told twice, so a run opens on five screens (4).** The intro's third screen says "No, no. After you."
   and "I had one day to go! Right, everybody back in." Then the call scene plays the same painting again, with "No, no.
   After you." / "One. Two. Three." and "I had one day to go!" / "Right. Everybody back in." (the same line, worded two
   ways). Rows: LN119 (mended this round), B5.24-intro-pictured. Cause: `content/map.ts` `SCENE_SOURCES` plays `a1-call`
   on the cold open's row, and `client/art.tsx` `PAINTED_AS` draws it as the intro's third. LN119 also asks that
   `games/beast/game.json`'s graphics lanes name `content/map.ts`; they do not yet. To see it: NEW RUN, START, CONTINUE
   three times; `data-page-over` reads `scene:1`, then `scene:2` (`shots/06-afterintro-1440.png`,
   `07-scene1b-1440.png`). SKIP lands in the same scene.
2. **Hand card names cut and split mid-word at 1024 by 768 (3).** In a hand of six, *Room for One More* shows "ROOM FOR
   ONE": its title box is 41 px high, its words 54, overflow hidden. *Surprise!* reads "SURPRI / SE!" and *Hello,
   Everybody!* reads "HELLO, EVERYB / ODY!": the title wraps anywhere in a 42 px box beside the Loud chip. Each card
   keeps half its height blank. Rows: L140, B5.21-words. Round 1's mend 21 fixed the same split in the Shop only. The
   gate's `screen.clipping` passes because no scripted frame holds these cards in a hand of six at 1024. To see it:
   take *Room for One More* as the first reward and start the next fight at 1024 by 768 (`shots/29c-hand.png`); a Hard
   run's opening hand (`shots/50-hard-1024.png`).
3. **A fight's way in is shown one fragment a turn (3).** The Drain's opening sentence is spread over three turns:
   "There are grey hands coming up", then "out of the drain in my floor,", then "and they're feeling for ankles." The
   Laundry: "Every dryer in the laundry is still going round," then "and moths are coming out of all of them." The
   boss: "It's at the end of the block", then "with its face to the wall, and it's nearly done.", and only on turn 3
   the Counting Man's "Ninety-nine." A fight won in two turns never finishes its first sentence, and the exchange with
   the old thing (LN19) waits behind it. A caption that starts in lower case and ends on a comma is not something a
   person says in that moment. Rows: B5.21-words, LN19. Cause: `client/dress.tsx` `captionsOf`, `piecesOf` and
   `cutAtLink` cut one sentence into captions, and the fight shows one caption per turn.
4. **The won ending drops Act 1's close (3).** The ending says only "That's day one. Ninety-nine to go." over his empty
   block. The bible's `a1-close` has three more lines: Ruth's "Keter means it gets out. You keep putting things in.",
   the Thing's "Not him. Please, not him." and his "Wait! You haven't heard the prize!" That is LN19's exchange.
   `art-runs/yard-beast/final/gloss/panel.act1_close.webp` is a kept painting of this scene (packet sections 5 and
   11), and nothing draws it. `final/gloss/scenes/` holds the intro's three and no Act 1 close, so `art.screens` never
   reads it. Rows: B5.14-scene-shown, LN19. Cause: `client/views.tsx` `endingLines` (won), and no use of
   `panel.act1_close` in `client/art.tsx`. To see it: the hooks frame `ending-won` (`shots/47-ending-won.png`).
5. **A Hard room's pay is not drawn on the choice (3).** On the plan a Hard room shows the guards' red-ringed cross and
   nothing else. "Win a trophy and a card" is only in its tooltip, as "win a card" is on a plain fight. The plan is the
   lane's own drawing (`client/grid.tsx`), so it can draw a trophy mark on the room, as the bar already draws one. Row:
   B5.24-harder-shown ("its pay is drawn on the choice before it is taken"). The gate's `screen.harder-way` fails on
   `run-6a` and `run-7c`. The asks T7-harder-pay-words and T7-harder-near cover the check's reading only; they do not
   draw the pay. To see it: the plan at row 7, open rooms 8a to 8d (`shots/40-run7c.png`).
6. **Scene stand-ins and the plan draw code dolls where paintings exist (2).** In the Cell One scene, Nan is a lilac
   trapezoid. In the Director's scene, Ruth is a blue trapezoid. The Beast is a flat code doll in both. Yet
   `char.trader.idle` (Nan in her armchair), `char.keeper.idle` (Ruth with the book) and `char.player.host` are kept
   finals. Packet section 7 gives the host pose "on the plan, at home and in scenes". The plan stands his waving idle,
   while packet section 4 has him "holding his camera on himself with a thumbs-up". Row: the slice's "the figures the
   style stage kept". Cause: `client/art.tsx` `panel`, `person`, `beast()`. To see it: the scenes after the first fight
   and at row 3 (`shots/23-map-1440.png`, `34-continue-scene.png`).
7. **The lost ending's stand-in grins (2).** The lost ending draws his code doll with a wide grin behind the padlocked
   cage. `lostPanel`'s comment says "sulking". The painted `char.player.defeat` ("sat on the floor, sulking") exists.
   "Hey! Who locked this?" reads against the grin (`shots/46-ending-lost.png`).
8. **LN28: the attacks read sleepy, not dreadful (2).** In `char.thousand_eyes.attack` every eye is half-lidded, with
   its pupil low under a heavy lid. Packet section 5 asks for "every eye snapped wide open and staring at him, under a
   flat frowning lid". In `char.boss_1.attack` the Counting Man's eyes droop half shut, with no lowered brow. In play,
   the Counting Man's attack pose shows for about one frame in ten of the press (`shots/45-sheet.png`). Round 1's fixer
   had the same doubt (decision 6). Shots: `61-eyes.png`, `62-cm-face.png`.
9. **The play disc's tooltip covers the press (2).** After END TURN is clicked the pointer is still on the disc, and
   its tooltip ("END TURN: SHUT THE DOOR ON ONE …") opens over the moth being caged at 1440 by 900. The turn's
   climax is hidden. Row: L74 (the fight read by eye). To see it: the first fight, shut the door on the moth and end
   the turn without moving the mouse (`shots/14-t1-press-a.png`).
10. **Small ones (1).**
    - The plan's wide rooms (rows 6 and 10) carry no names, and no boss page is pinned by the stair. Packet section 4
      prints "DAY ROOM" and "GUARD POST" and pins the page.
    - With two moths alike, the forecast says "Hall Moth runs into the pen" with no number. The log says "Hall Moth 2".
    - Drain Hands 1's hit tooltip gives Riled 5 as the reason for 10, and leaves out the Shaken chip under it
      ((9 + 5) × 0.75).
    - The intro's third painting draws what looks like a sweat drop by the Counting Man, with its arm across its face.
      Packet section 5 says no sweat drop, and its hands never cover its face.
    - Prize money's tooltip says two things: "Spent between fights." in a fight, and "Every door you shut pays it…" on
      the plan.
    - The map kind "Read" ("make one of your cards better") is a word a cold reader may not follow (B5.21).

## What holds

- The cover is his video's cover. NEW RUN offers Regular and Hard, and a save turns the disc into CONTINUE. Reload,
  then CONTINUE, resumes the run.
- The intro's three paintings say who he is and what he is doing, with his name on his lines.
- The fight reads as his video (LN18, LN26): the bar, the window, the captions, the camera on the floor. END TURN
  keeps its plain words, and "Like & subscribe" stands by it in his chalk (LN17, LN24, LN27). No site's name or red is
  on a fight.
- The pen follows section 16: bars over push, days in his pink, panic and a coming burst on hazard-yellow chips, the
  door's two settings with a lone setting drawn as a state, and a tick and a cage mark from the forecast. Every number
  I hovered has a sentence behind it. The forecast matched the press on every turn I played.
- Undo takes back a play. A reward card is in the next fight's hand. A Hard fight pays a trophy, then a card. The way
  out of a fight is said over its reward page.
- The plan is the Site's drawing (LN21, LN22, LN23, B5.27): every stop's kind is marked and keyed, with the way taken
  in chalk, a tally on each cleared room, the ways shut washed grey and barred, a hard room walked past with his arrow
  and the bar's count, and a plotted course in dashes. Hard rooms stand on rows 7 to 9 (LN33).
- A caught thing sits in its painted cage with his tag, and the press's last cage shows before the reward page.
- Captions name THE BEAST on his lines (round 1's mends 7 and 8 hold).

## Open

These wait on filed asks or a band, and the fixer cannot close them in the lane:

- `screen.truth`, `screen.text-size` and `screen.words-at-rest-fight` fail on the moment frames alone (asks
  T7-moment-truth, T7-fx-words).
- `screen.harder-way` cannot count a trophy as pay (asks T7-harder-pay-words, T7-harder-near). The drawing is
  finding 5.
- `art.screens`, a band: the fight screens' figure band is 12.0% to 19.8% edges against 10.5% to 12.1%, and the
  intro's first and third scenes hold 3.44 to 3.97 hues against 4.48.
- Nan says "Take one." and nothing is offered (T5-nan-take, to A4).
- Dead Air says only "Can never be removed." (T7-junk-words).

## Left

- I did not run the gate, the loops or the cold read. I read `run/verdicts/T7.json`, which the gate wrote at this same
  commit (`5977ef64`).
- I did not play a whole run to the boss. I reached the boss, the Shop and the Hard fight's offer from the scripted
  frames' saves on the hooks page, and played each from there by mouse.
- I watched motion at its default only, not OFF or LIVELY.
- I did not check that cages persist after a save in a fight mid-way. Round 1's looker did.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Served a copy of the lane's last build from my scratch | Rebuild in the lane | Its `build.json` names the lane's head, `5977ef64`. A looker writes nothing in the lane | Rebuild and play again |
| 2 | Reached the boss, the Shop and the Hard offer from scripted saves on the hooks page | Play one run through to the boss | Five fights a row on the plan; the saves are the frames runner's own | Play a run to row 12 on the player's page |
| 3 | Read the gate's verdicts, not a new gate run | Run the gate | The verdicts are at this commit, and nothing changed since | `pnpm yard check --stage T7 --game beast` |
| 4 | A pay said only in a tooltip counts as not drawn (finding 5) | Accept the tooltip as the pay shown | B5.24 says "drawn on the choice before it is taken"; L74 puts sentences behind a hover in combat only | Rule that a room's tooltip draws its pay |
| 5 | The LN28 attacks count as a finding | Leave them to the look round | LN28 says "dreadful"; the packet's words for both faces are not what is painted | Keep the paintings as they are |

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN44, LN115, LN116 and LN119 (42 rows).
LN119 was in the file when I started. No row was added while I worked. The result lists each row.
