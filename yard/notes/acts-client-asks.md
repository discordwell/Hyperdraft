# Acts 2 and 3: what the screen must now draw

From the acts build (branch `yard-acts`, 2026-12-05/06). The gameplay side made the contract changes below and the
smallest client edits that keep `tsc -p packages/client` compiling; everything here is the graphics side's to draw.
Sources: `docs/yard/noir/bible/acts/run-whole.md` (R1 to R13), `act2-staged.md` sections 10 and 13,
`act3-staged.md` sections 8 and 9.

## Contract changes (all additive)

| Where | What | What the client does with it today |
|---|---|---|
| `HowDone` | `earth` (Act 2's Section Four fall), `reach` (Act 3's Tenants, Hollow Man, Hale's Shadow, the Landlord) | `HOW_SYMBOL` maps them to `club` and `fist` (the designs' named fallbacks) |
| `GameEvent` | `actStarted { act, name, line }`: a new act begins, emitted in `endDay` before Act N's day 1 | silent in every cue table (`audio`, `encounter`, `run`, `stage`, `durations`, `cue-rows`→`day`) |
| `GameEvent` | `told { case, says }`: a case's close told in the log (Act 2's twist at Sluice Gate Nine; the Reading Room's "Dot kept page eleven. A gentleman walked her up the Hill.") | silent |
| `GameEvent` | `ending { panels }`: the won run's ending pictures, emitted just before `runEnded: won` | silent |
| `OverView` | `ending: EndingPanel[]` (`{ panel, line: { name, says } \| null }`), empty when lost | not read |
| `beatOpened` | optional `panel` (a wordless still as the beat opens; only the Ball's beat 2, `panel.ball`) | not read |
| `Place` | optional `dark` (the plate with its lights out: the Ball's beats 2 and 3) | not read |
| `Way` | optional `overlay` (`fx.mirror_door` on the Ball's, Ashworth's study's and the chamber's mirror) | not read |
| `StageView.people[]` | optional `figure` (`person.dot_league`: Dot on the dais in the League's coat, both boss forms) | not read |
| `RewriteStepOp.to` | may be `{ grow, orDefeat? }`: "asks N more", optionally "or defeat him" (Bouncer, Bookkeeper, Usher). The observation's parts still give the rewritten step whole (`part: "rewrite"`), so the screen needs no change | unchanged |

## Screens and moments to draw

1. **The act card** (R8). On `actStarted`: full bleed `bg/act/2` or `bg/act/3`, Augie's idle standing in it in the new act's tie colour, laid out like `Title.tsx`: a kicker (ACT TWO / ACT THREE), the act's name in display type (DRY WORK / THE LONG NIGHT), and `line` as one quoted line. A press continues to day 1's `IntroCard`. No frame carries it as a screen (it is an event, not a state); `game:frames` tags the first state of each later act `act-card:2` / `act-card:3` (that state is the cold open's turn 1, with the event in the step that led to it).
2. **The won Over screen is Room 9's win** (R9). Before it, the ending's pictures in order, each 2.5 s or until input: `panel.ledger` (the headline is code: MAYOR HALE DEAD AT 71 / HEART FAILURE, below the fold LEAGUE NAMES NEW CHAIRMAN), then `panel.doorstep_home` with Dot's line or `panel.doorstep_shut`, then `panel.last_image` or `panel.last_image_alone` (all from `OverView.ending`). Then `panel.ending` and Strand's line with the run count ("Seven tellings, Mr. Sloane. This is the one we'll keep."), the stenographer's shorthand drawn in code as a line of hobo chalk. Fenn's line leaves the won screen: it is Act 2's act card now (`Over.tsx`'s `FENN`).
3. **The last boss pays nothing** (rule 102 reworded): closing Under Crown Hill goes straight from the encounter to the won Over screen; no reward screen follows it.
4. **Strand's Act 2 warning by profile** (R2, rule 150): Act 2's cold open opens on Strand's voice with `bust.strand`: "Raid at midnight, Sloane. Be somewhere else." After a death in Act 2 the profile shows "Raid at midnight. And stay out of the Cut." instead. The engine says the first; the second is the profile's, the screen's to swap.
5. **New hows**: an `earth` glyph (a fall of earth and timber) and a `reach` glyph (arms too long, reaching), replacing the fallbacks in `HOW_SYMBOL`.
6. **The water as a level** (Sluice Gate Nine, `act2-staged.md` 10.6): the rival meter of 3 drawn as a translucent teal plane over the floor band at ankles, knees, waist, chest (meter 0 to 3), never as boxes; after *Close it* it drains to the ankles over the next enemy turn. The Scene's chip reads "The Flood 4 + 3 per level"; the number shown is the engine's.
7. **The concrete in the forms** (Pour Night): Gus's meter of 3 as grey rising in the forms around `person.men_in_the_forms`.
8. **The reading lamps** (the Reading Room's rival of 3): each box lights one of the five table lamps in the picture. **The office lamps** (Every Death, meter 2) likewise on the wall brackets.
9. **The Long Night** (Hale's rival of 5, beside the case): when it fills, every painted light in the chamber goes out but the black lamp and the Landlord's windows.
10. **The rupture** (the Ball, beat 2): `beatOpened.panel` = `panel.ball` for 2.5 s or until input, then the same plate under a lights-out grade (`Place.dark`), with `fx.mirror_door` laid over the mirror way (`Way.overlay`). Hale moves to the mirror (people) and says his line; the Guest from Below and the Masked Guest walk out of the glass.
11. **Overlays and figures**: `fx.mirror_door` on every way that names it; `person.dot_league` where `people[].figure` says so; `scene.landlord` for the Landlord Scene at the mirror (it grows a step each time it Leans Closer); the Guest from Below's window brightening with its Grit; Hale's Shadow derived from Hale's poses (flat plum-black).
12. **A plate alias**: `bg/case/ashworths_gate` is the painting `bg/act/3` (Ashworth's Mirrors, beat 1).
13. **Grade by act** (R12, 7.2): every reused Act 1 plate shown under its act's grade (Act 2 teal and violet, Act 3 chartreuse and plum), painted plates too, not only stand-ins; `resolve.ts` `plateKeyOf` falls back to the act's painting for an unpainted case plate.
14. **Augie's tie by act** (R12): 16 tie masks cut by script, the hue swapped by act (red, bottle green, lamp gold).
15. **Bystanders new to the run**: `dot` (Act 2's coat-check figure holding the black book; also the Reading Room), `rosa`, `benny` at the Bell's door (his elite idle at bystander scale, no line), `chairman`, `inspector` (Ostrow), `men_in_the_forms`, `trapped_sandhog` (painted into the Section Four plate), `old_sandhog` (the Sandhog's idle at bystander scale), `hale` (Act 3's ball figure; in Act 2 a voice), `foreman`. Voices with busts: `strand`, `hale` (the radio in Rosa's back room), `shift_boss`, `chairman`.
16. **The Choir's Forty-First** waits on the risers as a waiting figure (`waits`), the Guest from Below in a choir robe.

## What the frames now hold

`pnpm game:frames` tags every case of all three acts (`case:<id>`), each act's first state (`act-card:<n>`), the
ending (`screen:won` with `OverView.ending`), and `act:<n>` on every frame. See `loops/README.md`'s vocabulary.
