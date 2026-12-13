# Harness unit HV, builder C: the shell plays a game's sound, shows its credits, and mends what the games met

You want to one-shot these games. A new game drawn by the shell is now heard and credited, and 33 of the 42 rows the
plan gave this builder are mended in the shell, its words or its checks:

1. **Sound.** The shell plays a game's own sound: the sound its table names for each moment of a fight, and a bed of
   music under every page, chosen by the page, the act and a boss's fight, crossfaded. Nothing sounds before your
   first press. The settings have sound on or off and a volume for music and for effects, each with a tooltip. A gate
   fails a game whose page does not play its table, and a census lists any page left with no music.
2. **Credits.** A credits page, reached from the title and the settings, says in whole sentences what the game takes
   from elsewhere, who made it, its licence and its page; the wiki draws the same page. A gate holds every source the
   story and the music name to both pages.
3. **The asks.** The second game's map round (one key order, no key, a downward map, a game's own marks on a stop, a
   plotted stop's tooltip, the page still under a drawer, a won ending lost on a reload, hints shown again, a tooltip
   left after Escape) and the third game's screens (dress tooltips, Hard's line, a rarity tag over a name, a keyword cut
   from its number, captions, a last blow never seen, tooltips over the numbers they change, counts on a state that has
   none) are mended. A style's screens are now read in two parts, where the figures stand and under their feet.

Not done: names squeezing card pictures, figures that clump when they strike in turn, a seed and a run history on the
title, a card's amount now, an offer's gloss, the text game's intro, an old hook left after a story change.

---

## For the maintainer

Branch `yard-hv-c` (from the trunk at `34dd8a378`, which the trunk still holds at the end). Notes:
`yard/notes/harness-HV-c.notes.md`. Each item was reproduced on the frame fixture (`games/stub-frame`) or a
fixture's planted copy before it was mended, and each mend has its test, red before and green after.

### What was built, with its commits

| Item | What | Commit |
|---|---|---|
| 1 Sound | `GameAudio` (shell `game.ts`): `sounds` drawn by the game's synth and levelled in the page as `renderPatch` levels them (`audio/level.ts`, held sample for sample to the shared renderer by `harness/test/audio-level.test.ts`), `beds` (built files or a drawn loop), `mix`, and `event(e)`, `beat(b)`, `at(obs)`, `bed(page, at)`, so delve's `soundOf`, `beatSound` and `bedFor` are given as they are. `audio/player.ts`, `audio/install.ts`, `audio/pick.ts`; settings `sound`, `music`, `effects`; `window.__yard.audio` (page.ts `AudioProbe`); `node/audio-world.ts` records the graph. The first shape, `AudioTable`, is still exported so delve's client typechecks; the shell does not play it. | `cce8a0d78` |
| 1 Checks | `audio.heard` (gate, G5 and J1, row L47 beside `audio.report`; plant `audio.shell-deaf`, a shell that ignores the table): on the game's page in Node, no context before a press, the table's own take started and heard for each cue it voices, the table's bed under each page. `audio.beds-under` (advisory, LN202; plant `audio.bed-missing`). The frame fixture gives a table (`games/stub-frame/client/audio.ts`); the template exports `bedAt`. `pnpm gfx:input` spec `audio.spec.ts`. | `cce8a0d78` |
| 2 Credits | protocol `credits.ts` (`CreditLine`, `creditOf`: a share-alike licence says what is made from it is shared under the same licence); `GameWords.credits`; the shell's credits drawer (`ui/Credits.tsx`) from the title and the settings; the wiki's `credits.html` (`WikiGame.credits`, `PackWikiData.credits`); the template's `credits.ts` read by its client, its frames (a `drawer:credits` frame) and its wiki data. `page.credits-shown` (gate, row B5.26-licence; plant `page.credit-missing`): every `credits/` string of the bible and every bed of the audio table on the game's page (graphics stages) and the wiki's (words stages), both at a join. | `cce8a0d78` |
| 3 | T7-band-under-feet: `screen.py band_split` reads the band in two parts at the lowest figure's feet; a band fault names both in points; `T6.draft.md` asks a style's fight screens to lay the shell's furniture | `f7384e48c` |
| 3 | T7-dress-tips, T7-hard-healing, G2-drawer-inert, G2-tip-escape, G2-plot-tip, G2-map-key-order, G2-map-key, G2-map-down, A1-map-marks, T7-rarity-pin, T7-title-align, T7-keyword-break, T7-caption-wrap, T7-tips-parser | `95176e649` |
| 3 | T7-relic-word, T7-health-forms, A1-foe-hit-words, T5-close-speaker, T7-unknown-ahead and the HU check's not held 4 | `b9bf1817b` |
| 3 | A1-map-module-pay (`MapStopFacts.modules`, `stopPay`) | `844706bb2` |
| 3 | A1-says-unclaimed (`sweep.tsx unclaimedOn`, `page.says-unclaimed`; the template's hand choice claims `leaves`) | `9b34c446f` |
| 3 | T5-status-count, T7-shaken-count (`Words.statusCounts`, `StatusChip.shown`) | `a34a022bf` |
| 3 | G2-won-reload (`Envelope.won`) | `16bd7029f` |
| 3 | G2-device-flags (`Slice.device`, `yard.<ns>.device`) | `dfadb46ca` |
| 3 | T7-last-blow-hold (`LAST_BLOW_HOLD_MS`, giving way to a felled figure's going) | `e0a898fec`, `f8b411d33` |
| 3 | T7-narrow-fit (the walker reads a label's and a name's words past both sides) | `169ff63f9` |
| 3 | T7-tip-clear (`placeTip`, `data-tip-clear`) | `6643029c5` |
| 3 | A1-foe-hit-words made a word a game states (`Words.hitOnce`): the second game's own probe test pins the old line | `726b9ec18` |
| 1 | A drawer scrolls under its title with the shell's cue while more is below: the settings, longer with sound and credits, stood past the window's foot at 1024 by 768 (my own, caught by `screen.clipping` on the fixture) | `71a0a705a` |
| 4 | The template carries each general mend: `credits.ts`, `hard.ts`, `audio.ts` (`bedAt`), the hand choice's claims, status chips by `statusCounts`, the tips parser, the credits frame | in the commits above |

### Each ask, answered in one sentence (from `yard/` on the trunk after the merge)

- `pnpm yard ask --game delve --answer G5-shell-plays --by "harness HV-c" --how "harness HV-c (cce8a0d78): packages/shell/src/audio plays a game's GameAudio: each cue's sound as the replay lays it, each page's bed with a crossfade, sound on or off and the music and effects volumes in the settings, nothing before the first press; audio.heard (G5, J1) fails a page that does not play its table, audio.beds-under lists a page with no bed (LN202)"`
- `pnpm yard ask --game delve --answer G5-shell-audio-shape --by "harness HV-c" --how "harness HV-c (cce8a0d78): GameAudio hands event(e) the cue's event, beat(b) each beat where the event names none, at(obs) the act and a boss's fight and bed(page, at) the bed, so cues.ts soundOf, beatSound and bedFor are given as they are; sounds are drawn in the page by the game's synth and levelled as renderPatch levels them"`
- `pnpm yard ask --game delve --answer G5-shell-credits --by "harness HV-c" --how "harness HV-c (cce8a0d78): GameWords.credits is drawn on the shell's credits page, reached from the title and the settings, and WikiGame.credits on the wiki's credits.html; page.credits-shown holds every bed of the audio table and every credits/ string of the bible to both"`
- A1-says-unclaimed: page.says-true fails a scripted frame's control whose own action changes a truth field or a `where` place that no claim on its page names (`9b34c446f`).
- A1-map-module-pay: `MapStopFacts.modules` carries a stop's module pay and `screen.harder-way` counts it (`844706bb2`).
- A1-foe-hit-words: where a game's words state `hitOnce`, a hit nothing stopped is said once in the reached form (`b9bf1817b`, `726b9ec18`).
- A1-map-marks: `mapGeometry` says where each stop stands and RunMap's `under` draws a game's marks under a stop (`95176e649`).
- G2-drawer-inert: the page, its stage and a panel are inert under an open drawer (`95176e649`).
- G2-won-reload: a won run's save is offered and CONTINUE opens its ending (`16bd7029f`).
- G2-device-flags: `Slice.device` keeps flags across runs under `yard.<ns>.device` (`dfadb46ca`).
- G2-tip-escape: a closing drawer gives focus back with `focusQuietly`, opening no tooltip (`95176e649`).
- G2-plot-tip: a stop ahead says a press marks it on the way planned, and a marked one that a press takes it off (`95176e649`).
- G2-map-key-order: the key keeps the content's order of its kinds on every page (`95176e649`).
- G2-map-key: RunMap takes `legend: false` (`95176e649`).
- G2-map-down: RunMap takes `direction: "down"` (`95176e649`).
- T7-band-under-feet: the band fault names the points where the figures stand and under their feet, and T6's style screens lay the shell's furniture (`f7384e48c`).
- T5-status-count, T7-shaken-count: `Words.statusCounts` says and draws a state by its name and a bonus as "+N" (`a34a022bf`).
- T7-dress-tips: `DressItem.tip` (`95176e649`).
- T7-hard-healing: `GameWords.hard`, which the template says from its pack's economy (`95176e649`).
- T7-narrow-fit: a title on one alignment and the walker reading words past both sides (`95176e649`, `169ff63f9`).
- T7-tips-parser: the template's parser pops nothing on an svg leaf's close (`95176e649`).
- T7-unknown-ahead and HU-NH4: `Words.unknownHolds`, `Words.ahead`, `Words.harderMark` (`b9bf1817b`).
- T5-close-speaker: `Words.toldBy: "hero"` (`b9bf1817b`).
- T7-last-blow-hold: a cut after a blow waits a beat at every level unless a going runs past it (`e0a898fec`, `f8b411d33`).
- T7-rarity-pin: `CardSlots.rarityRoom` (`95176e649`).
- T7-keyword-break: a keyword and its number are joined by a no-break space (`95176e649`).
- T7-health-forms: `Words.healthLost` (`b9bf1817b`).
- T7-relic-word: the narration says `Words.relic` (`b9bf1817b`).
- T7-caption-wrap: a caption's lines set from the speaker's side (`95176e649`).
- T7-tip-clear: `placeTip` keeps a tooltip off `[data-tip-clear]` (`6643029c5`).
- T7-title-align: every title of a face left-aligned whatever its lines (`95176e649`).
- beast T1-credits, T2-credit-3125 (to graphics) and T2-credit-wiki (to words) are lane asks: the page they wanted exists now; each lane gives its list (below).

Each sentence above goes in as `pnpm yard ask --game <its game> --answer <id> --by "harness HV-c" --how "<the sentence>"`.

### What the checker merges (lines in files this builder does not own)

- `yard/harness/stages/G5.md`: "Give the client's `audio` as the shell plays it (packages/shell/src/game.ts `GameAudio`): your patches as `sounds`, each drawn by the shared synth, your built beds' files as `beds`, and `event`, `beat`, `at`, `bed`; and a line for each bed in the client's `words.credits`."
- `yard/harness/stages/W1.md`: "Give the wiki data `credits`, the list the client's credits page draws (the template's `client/credits.ts`)."
- Builder B: if `StatusDef` gains a flag for a count with no number, protocol `narrate.ts`, `text.ts byThen` and the template's `statusChips` read it beside `Words.statusCounts`; LN172's other part (a fight's count anchoring a tooltip from `CountDef.says`) is not built here and wants B's `CountDef` merged first.
- Builder A: G5-bed-build carries the built beds into the play copy; `audio.heard` needs no built file (it reads the graph, not the sound).
- `harness/intake/test/apply.test.ts` line 227: the W1 brief no longer carries `B5.26-licence` as a line, since the row is held by `page.credits-shown` (its `needs` is printed in W1's gate section): the expected list is `["B5.14-tone", "L112", "L84", "P17"]`. It is the one red test of `pnpm game` at this head.
- `harness/ledger/rows.json`: this branch binds LN202 (to `audio.beds-under`) and B5.26-licence (to `page.credits-shown`), and touches no other row; B's branch also edits rows, so take both sides' rows.

### What is not built

G2-names-art (with Names on the fit squeezes a card's picture before it drops names), G2-seed, G2-run-history,
T5-card-now (it wants B's module member for a card's amount now), T5-offer-gloss, A1-text-intro (it wants the intro as
data a pack exports, B's part), T7-step-clump, T7-unseen-spec, the rest of T4-cage-words, HU-NH5 (a frame on a step that
ends an act, in the template), B5.17-hook-swept (`harness/checks/story` is no builder's), and LN172's tooltip part. A
style stage that composes its screens on the shell's own page is asked in T6's text and has no tool behind it yet. The
by-then clause of `statusCounts` is tested through the narration's line, not on an intent of its own.

### What each live game meets, and must change

- **The second game (delve).** Its next graphics stage and J1 meet `audio.heard`: its client gives `audio` as a
  `GameAudio` (`sounds` from PATCHES with `draw: (ctx, v) => p.draw(new Synth(ctx, hashString(id) + v * 7919))`, `beds`
  from `audio/built` by an import glob, `mix` from the shared skin's audio, `event: soundOf`, `beat: beatSound`, `at`,
  `bed: bedFor`) and `words.credits` from `audio/credits.ts`; `page.says-true` now fails a control with no claim; its own
  copies can go: `client/grid.tsx`'s downward rows, its stop centres and its key ledge (RunMap `direction`, `legend`,
  `under`, `mapGeometry`), `PAGE_BEDS`, and its hints kept in the save (`Slice.device`). Its words state `hitOnce: true`
  with its probe test's line `"  > Starving Wolf 1 takes 16."` (`games/delve/test/probes-r3.test.ts` line 181) at its
  next gameplay stage. Its client suite passes on this shell as it stands: 554 and 1 expected fail.
- **The third game (beast).** Its words (T4, A1) state `statusCounts` (Shaken "none", Riled "adds"), `healthLost`,
  `toldBy: "hero"` and `unknownHolds`; its client, built again from the template at T7, gives `words.credits` with the
  bible's `credits/entries/scp-3125` line, `words.hard` (the template's `hardLine`), a `rarityRoom` for its tag,
  `DressItem.tip` on its bar counts and `data-tip-clear` on the counts a card changes; its wiki data at W1 gives the same
  credits. Its lane's own fix of the tips parser can go: the template has it.
- **The first game.** Nothing changes; the trace gate and `pnpm game --game four-dollars --workers 2` are in the suites
  below.

### Suites at the final head (`71a0a705a`, the trunk at `34dd8a378` merged, load 45 to 57 from the live runs)

- `pnpm typecheck`: 38 projects clean. `pnpm yard ledger check`: ok.
- `harness/test`: 535 of 535 (2 workers). `harness/test/dryrun`: 43 of 43 (988 s). `harness/checks/screen/test`: 258.
  `harness/checks/story/test`: 53 and 1 skipped. `harness/brief/test`: 91. `harness/intake/test` at one worker: 136 of 137,
  the one the checker's line above mends.
- The shell's suite: 391. The client template's: 18 (`unclaimed.test.tsx` among them). protocol: 280. wiki: 147. The
  art check tests: 72 and 15 skipped. `packages/lint` has no tests of its own (the story checks hold it).
- `pnpm game --game four-dollars --workers 2` (970 s): 35 of 38 steps ok; red were the briefs' page length (T6's text,
  mended in `726b9ec18`, 91 of 91 after), the intake list above, and the second game's probe test pinning a hit's old line
  (mended in `726b9ec18`, 16 of 16 after). The story checks timed out once under load and passed alone. The fast tests'
  text digest is among their 4 expected fails, as at the trunk, and no engine file changed, so the trace cannot move.
- On the frame fixture, port 5310: `pnpm gfx` green (43 frames at 5 sizes, 26 of 26 plants shown), `pnpm gfx:input` 53 of
  53 (the sound spec among them), and the screen gates on its facts: clipping, tip-every-control, text-contrast pass.
- The second game's client suite on this shell, read only: 554 passed, 1 expected fail.
