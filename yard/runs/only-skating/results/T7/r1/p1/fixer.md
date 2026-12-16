# T7 r1 p1: fixer

Stage T7 (the slice) of `only-skating`, round 1, part 1. Lane: graphics, at df9abd44e with the p0 fixer's uncommitted
work. Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`. Nothing is committed: the stage's
end commits. The machine was restarted three times while I worked (19:11Z, 19:36Z, 20:53Z), so every loop ran one at a
time, at two workers.

**In one line.** The lookers' findings that sit in the client are fixed, each held by `client/test/looked.test.tsx`:
the owner's line is now drawn over the stage at a let-off, the sticker always says "End turn", the intents, the debt's
price and the hand say what they do, offered cards drop ATTACK, a part's name fits its tile, and every scene draws who
speaks in it. What only another lane can mend is asked.

## Fixed

| Finding | Cause | Fix |
|---|---|---|
| Rules 1, first-timer 2 and 7: the owner's line at a let-off, and every debt moment, never drawn | The let-off beat held the replay with nothing drawn; event words reach only the shell's screen-reader region | `slice.tsx saidAt` (onCue) starts a line on a debt cue (let-off, Bailiff told, debt paid) and ends it when the light moves or the page cuts; `fight.tsx` draws it with the shell's `Captions` in `table.tsx saidRect`, clear of every intent and plate. The let-off says the owner's line to the letter, by "The dark gods" (LN264); a debt paid names the gift the Bailiff takes. Cleared on settle, so it is never a word at rest |
| Rules 4 (L61-dress): the sticker read "Ride on" with a line open | The builders' kept choice | `line.tsx Sticker`: "End turn" always (the bible's `fight/end-turn`), the ride drawn beside it by its glyph and named in its tooltip |
| First-timer 14: "Can't ride now" while the winning landing replays | The newest state holds no fight, so the sticker read as refused | The sticker says "Fight over" then |
| First-timer 1: riding with a debt hid what a bail brings | The tooltip priced health and coin only | `line.tsx BAIL_OWING` on a bailing end while she owes |
| First-timer 4: intent tooltips headed "Takes coin", "Bite", "Blast", "Wheels" | A chip's title is its glyph's; a party's want glyph was titled for one of its uses | Plain hits wear `sack_hit`, `broom_hit`, `bell_hit` (drawn as before) and `jaw`, `hammer`, `burst`, each titled "Hit"; a loot keeps "Takes coin"; `wheel` is "Seize", `broom` "Polish" |
| First-timer 12: the Sisters' Penance drew two "Bell" chips | Same cause | The hit is "Hit"; the penance bell is "Per trick" |
| First-timer 5: one foe's number rose when a card was played | The pack forecasts the turn ended now: the first hit on a riding line counts the Ridden a ride stamps (`byThen`), the others come after the bail | `table.tsx byThenWords`: "9 damage, 2 of it because your line is riding" |
| First-timer 10: a Bailiff just in showed a hit he would not make | A foe just in shows its move after the coming turn (core rule 54) | Its intent opens with a waiting mark (`table.tsx WAITS_CHIP`, the shell's `waits` glyph) and each chip's tip with `JUST_IN`. A faint row would not do: the shell's presence style sets a standing figure's intent to full opacity |
| First-timer 6: the debt explained in halves | Each place said part of it | `offer.tsx DEBT_PRICE` on each gift; the `debt` keyword names the Bailiff; the debt chip says the card a hit costs |
| First-timer 3: a click on Ollie did nothing a first-timer could finish | Its tip said only "Play Ollie"; the shell's hand plays no card by a press | `fight.tsx PlayButton`: "Drag it up onto the stage to play it." Pebble: "Nothing plays it." (first-timer 17) |
| Screen 2: a card picked up marked no target | The plates were drawn as at rest | Each target plate is ringed (`AIMED_LOOK`) and its tip says "Press to play Pressure Flip on Trooper 1" |
| Rules 2: ATTACK and SKILL on offered cards | `views.tsx Offered` drew the kind word the hand hides | `kindWord={false}` on every offered card |
| Rules 3, screen 1 (L140): "PATCHWOR" at the cart | A fixed 168 tile, a long word, no fit | `views.tsx partNamePx`: the name's size keeps its longest word whole, at the widest face it can fall back to |
| First-timer 17: at 1024 by 768 the deck's last row ran under the window with "Ends your visit" | The deck's height did not count that line | The Shop leaves it room (`ENDS_H`) |
| Rules 5, screen 7, first-timer 9: scenes name people they never draw | `standins.tsx scenePicture` drew the skyline and Scuff alone | It draws each one who speaks in the scene across from her (`CAST_FIGURE`, `sceneSpeakers`), never the dark gods; the intro's second screen draws Wheels behind her counter |
| Screen 9: parts look alike | A part's stand-in was its class's shape alone | `partPicture` tints and marks it by what it is made of (marble, bell metal, hook, shrine, patchwork) |
| First-timer 13: a map Stash read as the fight's reward | The page had no title | A Stash met on the map is titled with its glyph and the page key's word |
| Rules 8, screen 8, first-timer 16: the ending bare | No picture, no line | `views.tsx Ending` draws the act's plate under the page's ground, and on a loss Wheels's line from the bible (`loss/line`) |
| Screen 4: the key named Fight by a star most fights do not wear | The key listed kinds only | The key's Fight shows a party's face beside its star |
| Rules 9: the gods' answers never shown | No view read them | After a gift is taken with the offer still open, the offer's line is the gods' answer (`offer.tsx godsAnswer`, slice `answer`) |

Tests (each fails with its fix taken out): `client/test/looked.test.tsx`, 20 tests. Changed beside them for the new
words: `client/test/fight.test.tsx` (the sticker says "End turn" with the ride's glyph), `client/test/engine.test.tsx`
(the slice's state holds `said` and `answer`), `client/test/seen.test.tsx` (a hit part's fixture gives its `byThen`).

## Asked

- `T7-home-order` to gameplay: the home scene plays after the opening stash it speaks of (rules 6, first-timer 11).
- `T7-act-seams` to gameplay: no act places its closing or opening scene (rules 7, first-timer 8).
- `T7-map-drawer` to harness: the shell's drawer is too narrow to keep the map's direction (screen 5).
- `T7-clip-in-tile` to harness: `screen.clipping` missed the cut part name (screen 1).
- `T7-button-face` to harness: a card in a button takes the display face (screen 3).
- `T7-front-pages` to harness: the title and new-run pages are the shell's and draw nothing of the game (rules 8).

## The loops and the gate

Each run one at a time, at two workers (logs in my scratch folder).

- `pnpm gfx:input --game only-skating`: green in 1023 s, on a build made after the last client edit: 42 pass, 15 skip,
  the stage contract ("a replay draws the same twice") passes.
- `pnpm gfx --game only-skating`, run twice. The first, before the last client edit (the just-in mark), green in 204 s.
  The second, on the final client: typechecks, the shell's tests, 136 frames and 152 pictures with none failing, and
  the facts at five sizes green; its client-tests lane failed one test of mine (`fight.test.tsx` "draws only glyphs the
  look draws" knew the closed list and the faces, not the shell's names the look also draws, here `waits`). The test now
  reads the look's own glyph table. I did not run the loop a third time: it waited 100 minutes for another game's
  browser slot on the second run.
- The client suite alone after that fix: 177 of 178 pass, and `sweep-sample.test.tsx`, which timed out at 332 s under
  load, passes alone in 214 s.
- The gate, `pnpm yard check --stage T7`: run whole once, while the facts were still of the build before the last edit,
  so every `screen.*` check refused them; its other checks pass (`page.every-card-renders` 27337, `page.says-true`
  100782, `page.credits-shown`, `content.card-words`, `page.look-alike`, `research.names-list`, `screen.resize-sweep`).
  Then each `screen.*` check alone (`--check`) on the second loop's facts, the final build: every gate passes but
  `screen.glyphs`, which fails 75 on/off status chips as at p0 (ask `T7-onoff-count`); `screen.covered` and
  `screen.words-at-rest` pass. `art.screens` examines nothing under `yard check`, as at p0: the stage's end files
  which build the screens are of.
- The stage sample, written again: `run/results/T7/r1/p1/stage-sample.json`, equal to p0's.
- Not run: the cold read (`words.cold-read-list`, advisory). It photographs the pages and asks the model readers again
  of every line whose page changed, a long browser job, and the machine froze three times today. p0's list stands,
  asked as `T7-cold-words` and `T7-tip-cut`; the new words (the said lines, the tips) are not yet read cold.

## For Codex (LN329, LN331, LN343, LN369, LN372)

No picture painted, no picture batch: every new picture is a stand-in drawn in code from the packet's inks. The content
did not change this part, so the art handoff of p0 stands (`run/results/T7/r1/p0/fixer-handoff/art-handoff.json`). The
beats, poses and layout did not change; the only new part over the stage is the said line, which stands in
`table.tsx saidRect`. `RENDERER` stays null.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The sticker says "End turn" always, the ride drawn by its glyph | Keep "Ride on" with a line open (p0's choice) | L61-dress keeps the control that ends the turn its plain words; the bible's `fight/end-turn` is "End turn"; two of three cold readers did not read "Ride on" as an end | `line.tsx Sticker` `label` |
| The owner's line is drawn in lower case, as written, by "The dark gods" | A capital, or no speaker | LN264 keeps it to the letter; the cast names the gods "the dark gods" | `fight.tsx saidLine` |
| A scene's speakers are drawn by stand-ins, the Colonel as the Provost's marshal | Wait for Codex | LN372 forbids a picture batch, not a stand-in; the Colonel has no figure of his own | `standins.tsx CAST_FIGURE` |
| Act seams and the home scene's order are asked, not placed from the client | Place them in content/index.ts, which this lane may write | They are the story's placement (A1's, as the content says) and change the pack's hash under the runs recorded | the asks |

## Late notes

Read at the start, after each cut, at each append to my notes and before finishing: 59 rows, LN257 to LN398. LN396,
LN397 and LN398 came in while I worked (placed at A6, F3 and A6: tuning and simulation readings, not mine). How each
is taken is in my result: taken, 26 rows (LN258, LN259, LN260, LN261, LN262, LN263, LN264, LN266, LN267, LN268, LN269, LN270, LN271, LN272, LN273, LN274, LN281, LN282, LN314, LN317, LN329, LN331, LN343, LN358, LN369, LN372); not mine, 33 rows, each placed at
another stage.

## Done and open

**Done.**
- The lookers' findings that sit in the client are fixed, each held by a test (`client/test/looked.test.tsx`, 20).
- The asks the client cannot answer are filed (six, above).
- The input loop is green on the final build; the drawing loop's frames and facts are green on it, and the client suite
  after one test's fix; every screen gate passes on its facts but `screen.glyphs` (ask). The stage sample is written again.

**Open**, worst first:
- `screen.glyphs` (gate): the on/off chips the walker reads as missing a count (ask `T7-onoff-count`, p0's).
- The home scene after the stash (ask `T7-home-order`); no act seam scenes (ask `T7-act-seams`).
- The title and new-run pages (ask `T7-front-pages`); the Map drawer's direction (ask `T7-map-drawer`); a card's two
  faces (ask `T7-button-face`); the clipping check's blind spot (ask `T7-clip-in-tile`).
- Mine, not reached: the fight's place as a strip at 16:9 sizes (screen 6); the sticker live beside a line still drawn
  open during a landing's replay (screen 11, the gate needs it live); the gods' refused answer after Walk on; both
  Rests saying one offer line.
- Not the slice's: the early turns all alike (first-timer 15, the mechanic's); the follow-up stops' party (ask
  `T4-follow-marks`); the film finish (LN267, ask `T6-finish-pick`); the home's hues (`art.screens`, p0's reading).
