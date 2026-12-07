# scry: one panel for the whole window (BRIEF 5.12, 2026-12-06)

Step: the rule and the engine, gameplay loop only. Notes appended as I go.

## Progress
- [start] notes file created; reading rules 85-90 and core scry.

## 1. Today, reproduced (real engine, content-noir verify helpers; throwaway test, output below)

Deck: 1, 2 = Scry 3; 3..12 blanks; hand 1..5, unseen 6..12.
- First Scry 3 reveals 6, then 7, then 8, **one at a time**: each is placed (`scryPlace:<index>` or `scryPlace:discard`)
  before the next shows. Placed 6 at 0, 7 at 0 (in front of 6), discarded 8 -> window [7, 6], discard [8, 1].
- Second Scry 3 shows **only card 9**, with window [7, 6]; the legal answers are `scryPlace:0`, `:1`, `:2`,
  `:discard` for card 9 alone. The two cards the first scry kept cannot be moved or discarded: no answer names them.
  Then 10, then 11, each alone. So a second scry only slots new cards into an order already made (the owner's
  "anti-synergistic"). The discarded 8 never comes back (that part the owner wants kept).
- Rule 90: unseen [6], discard [7, 8]: Scry 3 reveals 6 only, then ends; no shuffle (`shuffles` stays 1).
- Spend staging ("the symbol box") is the client's, not the state's (core plan.ts: "The staged spend is the
  client's"), so the engine cannot move a staged card: that half of the ask is the client step's. The one core
  tie: Ahead of the Story (spendFromWindow) lets the window's front be spent, so a scry that changes the front changes
  what a staged window card means; the client must re-check its staged window card after a scry.

## 2. Design (as built)

- State: `Choice` `{ choice: "scryPlace", revealed: CardUid[], shuffledAt: number | null }`; the window stays in
  `piles.window` until the answer. SCHEMA 9 -> 10 (yard-core2 also took 10 for justIn: at merge take 11, list both).
- Action: `{ t: "scryPlace", window: CardUid[] }`, the window as it is to be, front first; every shown card left out is
  discarded. Key `scryPlace:7,6,9` (`scryPlace:` discards all). Any order of any subset is legal: `legalActions` lists a
  menu (shown order; each card discarded alone; each card moved to the front, at most 2k entries) and `step` takes any
  answer `scryAnswerProblem` allows. `legalAction(game, state, key)` (core) finds the legal action for any key, listed
  or not; every harness, the replay and the client session now look keys up there, not in `obs.legal`.
- Default places: the window first, in order, then the revealed cards in the order revealed: that is where they lie in
  the draw pile, so confirming unchanged changes nothing (and the owner's "the next 3 ... move them in between the
  first few").
- Rule 90: out of unseen cards, the scry shuffles the discard pile in below (shuffle n+1 of rule 129's stream, the
  window and revealed cards stay on top) and reveals on; once only (its own discards wait for the answer); with
  nothing anywhere it reveals what there was; revealing nothing, it does nothing (no panel, no `scried`).
- A later scry may discard a card an earlier scry kept (decided yes: the bolder reading, BRIEF 5.10).
- Window counts read the window when the card's text reaches them, after the scry is answered (unchanged mechanism),
  so discarding window cards now lowers them: a real choice for Paper Trail / Stakeout / Eyes Open / Case Board.
- Events: reveal `cardMoved unseen->revealed index i` (and `shuffled` between when rule 90 shuffles); answer:
  discards `window|revealed -> discard` in shown order, then each card not already at its place
  `window|revealed -> window index i`, front first (folds into the answered window).
- Bots: T2/G1 `scryChoice`: the window kept, each revealed card at its best place or out (what one-at-a-time chose),
  then single-card moves while the window objective rises; never below the old answer by that objective. Fork 10's
  alternative (`--exact-scry 1`) now tries every answer of up to 7 shown cards (13,700). Expectimax code deleted.
- Text game: lists the window and new cards numbered, names menu answers "scry: keep A #1, B #2; discard C #3", and
  parses any "scry: keep #7, #6, Snoop #9" (or the key) as one answer.
- Client (minimal compile bridge only): ScryTray places the first revealed card and keeps the rest after the window in
  one answer (`scryBridgeKey`); session.act/isLegal use `legalAction`. The panel itself is the next step's.

## 3. Rules, tests, wiki (progress)

- Rules 85-90 reworded in the bible (numbers kept) in 109 words, the old four took 111: the manual stood at 11,999 of
  its 12,000 (base wiki:check), so the new rules could not add a word. Rules data regenerated.
- Tests ported to the one-answer scry (core fakes, content-noir verify, 4a, cards, relics, protocol truth, sim tier0).
  New: the owner's example on fakes and on the real engine; a later scry moving and discarding earlier kept cards;
  discards final (no answer may name one); rule 90's shuffle (window kept on top, the scry's own discards not shuffled,
  the played card not shuffled); nothing anywhere does nothing; the menu; key parsing (legalAction); Eyes Open counting
  a window a later scry shrank.
- Wiki examples: scry-and-the-window, scry-stacks (now the owner's case: the second scry shows the first one's two
  cards and discards one of them) and empty-piles (rule 90's shuffle) rewritten; a `scry` check (window + revealed +
  shuffledAt) added to the example vocabulary.
- Found on the way (pre-existing, content): Mayor Hale with Dot talked down kept "Harrow Endures, Alone" on show when
  the lamp was smashed, where the lamp makes Harrow Endures "Harrow Remembers" (the code comment says its swaps cover
  the case form). The wiki's simulated fights reached that order for the first time once scries changed the random
  play. Fixed with a lamp swap from the case form; regression test in content-noir acts-2-3; the wiki's swap check
  now starts a chain from a case swap's form too, and two swaps into one action map back to the first.

## 4. Measured (bots no weaker)

Paired by seed, old rule (base 17a6f39b, a snapshot) against the new, expert T2 on Hard, dev[0..200):
- expert: wins 3 / 3 (discordant 1 and 1); encounters played B-A -0.07 [-0.31, 0.16]; act ended -0.04 [-0.07, 0.00]
  (ended in act 1/2/3: 62/118/20 -> 65/119/16); HP as the boss starts +0.48 [-0.56, 1.53] over 168 pairs; HP over the
  first six fights' ends +1.14 [-1.15, 3.42].
- legwork-forced (`--archetype lens`): wins 0 / 0; encounters +0.17 [-0.09, 0.43]; HP as the boss starts +1.74
  [-1.75, 5.23] over 73 pairs; first six fights +1.75 [-2.24, 5.74].
- Fork 10 (`forks-search --runs 60 --archetype lens`): 2,713 scries; T2's answer loses 0.03% of the window objective
  to the best of every answer (any loss 1.4%, worst 11.7%): passes its 2% (the old one-at-a-time lost 3.46%). Its turn
  value line (T2 loses 7.0 HP-eq to the best answer, worst 1173) is a hindsight bound: each answer's turn is searched
  on the sample's own unseen order and the max over up to 150 answers of a noisy value is biased up.
- The trace gate re-recorded (all 101 items moved: every starter deck holds Snoop, so every run scries; the state's
  pending scry changed shape).

## 5. For the client step: what the scry panel draws (contract, core at 3169ccba and after)

The observation's `screen.pending` while a scry waits:
`{ choice: "scryPlace", window: CardView[], revealed: CardView[], shuffledAt: number | null }`.
- `window`: the cards a scry kept before (the window as it stands, same as `screen.window`), front first.
- `revealed`: this scry's new cards, in the order revealed. `shuffledAt`: index in `revealed` of the first card that
  came after the discard pile was shuffled in (rule 90), or null; draw a small shuffle mark before it.
- One panel shows ALL of them at once, in one row, left = drawn first: the window's cards, then the new cards (the
  default places; mark the new ones, e.g. a NEW tab or a fresh-card glint, and the earlier ones as already placed).
  Confirming unchanged leaves the draw pile as it is.
- The player rearranges freely (drag; tap a card then a slot; keyboard: arrows move a selected card, a key sends it to
  the discard tray and back) and discards any card, earlier ones too. A discard tray in the panel; a discarded card
  can be pulled back until the confirm (nothing moves until then); after the confirm it is gone for good.
- One confirm sends `{ t: "scryPlace", window: <uids of the kept cards, front first> }`; everything left out is
  discarded. Build the key with core's `actionKey`; `session.act(key)` already accepts any such answer
  (`legalAction`), though `obs.legal` lists only a menu (as shown; each card discarded alone; each card moved to the
  front). Use `obs.legal` only to know a scry is pending, never to enumerate answers.
- Nothing else may move while the panel is open: the hand's staged spends (the "symbol box") stay staged through the
  scry and after it (BRIEF 5.12 item 4; the staging is the client's, core never touches it). One core tie: with Ahead
  of the Story (spendFromWindow) a staged window card is the window's FRONT card; if the answer changes the front,
  re-read it (the end-of-turn spend sets are recomputed from the new state).
- The events of the answer: discards `cardMoved window|revealed -> discard`, then each kept card not already in place
  `cardMoved window|revealed -> window index i`, front first; the reveal was `cardMoved unseen -> revealed index i`
  (with `shuffled` between when rule 90 shuffles). `undo.ts` treats a reveal as not undoable (as before).
- Today's bridge (only so the client compiles): ScryTray shows the first revealed card and places it, keeping the other
  revealed cards after the window in one answer (`scryBridgeKey` in ScryTray.tsx, used by keys.ts). Replace it.
- The frames tag stays `choice:scryPlace`. The text game's wording for reference: "Scry: your window and the cards this
  scry revealed, in the order you would draw them now:" then "1. window: Jab #3", "2. new: Snoop #6 ...".

## 6. Loops and the rest

- `pnpm game` green (3,084 tests); `pnpm game:soak` green (trace gate included). Random-policy volume runs with the
  deep Tier 0 checks (event fold, JSON round trip): 300 encounters and 20 runs, 0 problems.
- leaf.soak's draw-value bound: its 100-turn mean had a standard error near 4, so the re-rolled random turns moved it
  over 5.5 (old rule over three blocks: 4.69, -0.59, 6.22). It now pools 300 turns: old rule 4.32, new 5.90 (se ~2.6);
  bound 6.5, still below the 7.9 it guards. The new answer is fitted to each sample's whole reveal, so a little more
  winner's curse is expected; outcomes did not move (section 4).
- Speed: 12 legwork runs side by side on one thread, old 2.78 s a run, new 3.10 (87 and 90 encounters: about 8% more
  a fight). scryChoice recomputes each card's hand value per window tried; a per-choice cache is the lever if it matters.
- The hand-run recorder stopped at a won run, which now means all three acts; it records to Act 2's cold open as its
  test reads, and seed 16 still meets every situation (recorded again: 152 actions).
- The client compiles and its unit tests pass (controls test: a scry's answers are checked by `isLegal`, not the menu);
  the graphics loop was not run (no client work in this step).

# Client step (the panel, staged spends, the move-on button)

## Progress (client)
- [start] reading the client: ScryTray (bridge), keys.ts, plan.ts (staging), the session, gfx/input.
- [panel] Reproduced (2): staging is the client's; while a choice waits no end of turn is legal, so the store's
  reconcile (`s.endTurnKey(spend) === null` loop) returned every staged card the moment a card opened a choice, each
  "returned: spend limit N". test/shared/staging-choices.test.ts failed on it (`expected [] to equal [4, 5]`).
  Fixed in reconcileStaging: while a choice is pending only a card the step took from the hand is dropped; after,
  a card no end of turn spends goes back with why ("Jab is no longer staged: it went on top of your draw pile.").
  The hand-choice banner moved off the spend slots (it hid the staged cards) to over the stage above the hand.
- [panel] fixtures.ts examplePlay found a run example's scry answer among `obs.legal` (now a menu): it takes the
  window the step left instead (scry-stacks failed to load at step 6).
- [panel] ScryPanel.tsx + scry.ts (arrangement, its store, geometry) replace ScryTray/caret. session.nameOf names an
  unlisted scry answer as the text game does. checks.ts holds every shown card in the panel (inside, >= 80 px,
  uncovered, numbered 1..n) and DONE. Fixtures client-scry-eight (8 cards) and client-scry-shuffle (shuffledAt 2).
  gfx/input/scry.spec.ts: 6 tests green; choices/verify-fixes/words ported.
- [move-on] Every control that moves the game on carries `data-move-on` (END TURN, scry DONE, a hand choice's DONE,
  a reward's cards, SKIP and relics, LEAVE, Study's DONE, FOLLOW, the map's/district's/file's way back, the office
  door, a passage's page, a day off's BACK and REST, NEW RUN/AGAIN/TITLE, Room 9's GO ON). checks.ts `moveOn` holds
  each enabled one whole in the window and uncovered (middle and four near-corner points), skipping one under an
  `inert` screen and any while a press-anywhere card covers the screen; it runs on every frame of `pnpm gfx`.
- [move-on] Swept (shots/sweep.ts, then gfx/input/move-on.spec.ts: widths 1024..1920 x heights 600..1200 x zoom
  100/110/125%, 76 distinct sizes, 14 screens). Causes found on today's code:
  1. frameFor: a viewport wider than 1440 and shorter than 768 (1920x720, 1680x720) took a design box 720 high,
     shorter than any layout; the app box clipped the bottom of every screen (the hand, the piles; plates over cards).
  2. frameFor: under 700 high (1024x600; 1440x900 at 125% is 1152x720 ok, 1280x720 at 125% is 1024x576) only the
     landscape ask showed: no game at all.
  3. Reward: a boss's three relics at fixed 300 px in a nowrap row overran the `1fr` column between 1280 and ~1300
     wide; the third relic stood 4 px past the window's right edge.
  Fixes: frameFor is one rule (each side clamped to 1024..1440 x 768..900, then scaled to fit; the ask only below
  60%); relic offers flex to their share (`flex: 0 1 <w>px`), the grid column `minmax(0, 1fr)`. The office picture
  is `inert` under the case file and the place under a day off's look (their controls were behind a screen and Tab
  still reached them). SPEC §5.4 updated.
- [proof] The new specs on today's code (4653ad4d's client, only the new fixtures laid over so they load): all 21
  fail (no panel; staging emptied; no move-on control marked). With only the causes put back on this branch
  (frameFor, the relic row, reconcileStaging), the panel's 6 pass and the rest fail: every move-on sweep ("1024x600:
  no control to move on" ... the landscape ask under 700; "1280x768: relic stands outside the window (984,271 to
  1284,495 in 1280 by 768)") and the staged-spends test. Unit: staging-choices failed `expected [] to equal [4, 5]`;
  layout.test's fit failed on 1920x720 (box 720 high) and 1024x600 (ask).

## Client step: what was built (as it stands)

- The panel (src/encounter/ScryPanel.tsx; arrangement, its store and geometry in scry.ts): over the stage, clear of
  the hand (veiled) and of the spend clip; one row of every shown card, numbered in draw order (1 is drawn next): the
  cards placed before on paper badges with the window's eye, the new ones on spot badges; a header of symbols and
  numbers (eye N placed, +N new, discard>deck when rule 90 shuffled; the cards it turned up after the shuffle carry
  the discard glyph on their numbers), one line "Drag to order: 1 is drawn next.", a reset glyph and DONE. Drag,
  tap a card then a place (a card's left or right half, or the row's end) or the tray, keys (a number picks; Left
  and Right move the picked card; Up and Down pick the one before or after; Backspace to the tray and back; Enter is
  DONE; Esc puts the picked card down). The tray takes any card and gives it back until DONE. One answer:
  actionKey({ t: scryPlace, window: kept }). Cards as large as fit up to a hand card (8 at 1024x768: one row, 88 px;
  more: two or three rows), the row's size fixed for the scry. Right-click and long-press peek (the Card's own).
- Staging (store.ts reconcileStaging): kept through every choice; after it, a staged card the step took, or one no
  end of turn spends now (Ahead of the Story's front moved back), goes back with a status line saying why.
- Move-on (see the [move-on] lines above): frameFor's one fit rule, the relic row, data-move-on + checks.ts moveOn on
  every frame, gfx/input/move-on.spec.ts's sweep (14 screens x 76 sizes, ~15 s on four workers).
- Loops: `pnpm game` ok (3,084 tests); `pnpm gfx` green (373 frames, 721 pictures, 0 failing; known findings moved
  with the re-recorded frames, three of the stage's new ones held to their frames); `pnpm gfx:input` green (116);
  client unit tests 333.
- Photographs: packages/client/shots/scry/ (first-scry and second-scry-stacks and -arranged at 1440x900 and
  1024x768, eight-1024x768, staged-through-topdeck-1440x900, second-scry-1440x900).
- Open: the per-card shuffle mark stands for "a mark before revealed[shuffledAt]" (cards move, so the mark rides on
  them). The hand-choice banner moved off the spend slots onto the stage's foot. Below 1024x768 the whole box scales
  down (0.625 at 1024x600 zoomed 125%): nothing is cut, but text is small there.

# Fix step: the look's defects (notes/scry-look.md, b6187de3)

## Progress (fixes)
- [start] reading ScryPanel.tsx, scry.ts, keys.ts, Tip.tsx; defects 1 (dead tap after drag), 2 (panel tooltips under
  the panel), 3 (the scrying card not on screen), 4 (keys stop at 10), 5 (a scry with only a window does nothing).
- [d1,d2,d4] 5543e5f9. d1: shared/ui/click.ts swallowReleaseClick (the release's click only; a new press or 1 s ends
  it), used by the panel's drag and Peek; d2: skin layer `tip` 55 over dialog 50 and peek 51, TipLayer on --z-tip;
  d4: typedNumber (two digits within 800 ms past the 10th), digits name kept cards only, Backspace with none picked
  restores the tray's last. Fixture client-scry-twelve. The three new specs fail on the old files (picked 0; "2 placed
  before" under the scry-panel; 12 -> 2) and pass on the new. YARD_GFX_PORT added: yard-ux's gfx held 4831, 4841 busy.
- [d5] core beginScry: a scry that reveals nothing pauses when the window holds cards (rule 86 orders the window);
  rule 90's "one revealing nothing does nothing" dropped (rule 86 already says it: nothing to order), 5 words fewer;
  rules.json regenerated; bible 11.24 says so. Tests: core scry.test (window-only shows, answer discards, scried
  fires; no window does nothing), verify drink-scry-pairs, scry-hidden property. Trace gate identical (101 items: no
  traced run meets a window-only scry), so no re-record.
- [d3] observation: pending scry carries `by` (the paused frame's source card or Habit, else null). Panel draws it
  first, apart behind a dashed rule, chevron mark with tooltip "Scrying"; geometry `rowX`/`by` (and the rows refitted
  beside the tray they finally take: 16 cards + by at 1440 put a slot under the tray). Frame check holds the by card
  whole and uncovered. Fixtures client-scry-window-only (Crime Scene over an empty draw pile; the test makes the four
  topdeck choices by keys). +N new hidden at 0.
- [seen] a 10-card window's chips wrap to a third row under the pile counters (WindowList in the left column):
  pre-existing, likelier now that scries stack; left (twelve-1440x900.png).
- [gfx] first `pnpm gfx` after d3: one frame failed words at rest, run/greedy/regular/1057655/211 (Pour Night, a
  Shoe Leather scry of 3 with 3 in hand): 31 > 30, the by card's "Shoe Leather attack" (+3 on 28). Its state is the
  same under the old rule (replayed: no window-only scry in the run). The by card's name and type are now the
  choice's prompt (`data-words="prompt"`, as SCRY and its line), its rules stay rules: 28 again.
- [loops] `pnpm game` ok (3,085 tests, 603 s on the loaded machine); trace gate identical; `pnpm game:frames` ok;
  `pnpm gfx` green (373 frames, 721 pictures, 0 failing); `pnpm gfx:input` green (121, was 116). Both on
  YARD_GFX_PORT=47311 (yard-ux's loop held 4831). Photographs in packages/client/shots/scry/: scrying-card-1440x900
  and -1024x768, window-only-1440x900, tooltip-over-panel-1440x900, twelve-1440x900, and the earlier set re-taken.
