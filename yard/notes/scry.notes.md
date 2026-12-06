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
