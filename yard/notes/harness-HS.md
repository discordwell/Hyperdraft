# Harness unit HS: players that play smart, cards weighed for their place, a boss that threatens, a page that tells the truth

You said a bad card "is good data", to "figure out why it's bad", to "Play smart", and that a boss "has to do things
to threaten you". What the harness now catches before you play, in every game:

- Each card it can offer is played in whole runs against a do-nothing card in its place. A card that doesn't earn its
  space fails, with the reason measured. On the build you played it calls Light the Room a dud by itself (it pays
  only after turn three, when half the fights are over), and Struck Lode stands because its ore buys upgrades.
- Its players put the Cairn first: 143 times in 143. The old search kept it in hand a third of the time.
- Before it trusts a card number, a search five times as wide replays its player's turns. If that often does better,
  the number is held and nothing is changed from it.
- With a player that uses the forge, it says taking cards doesn't pay on your second game: taking the first card
  offered each time drops wins from 12 in 100 to under 1. It prints what each extra card costs.
- Each boss is read turn by turn. One that does nothing after two turns of set-up fails; one you sometimes beat on
  turn one passes.
- Your screen may only say what the game does, every card must draw (the blank Drive Home page now stops at the screen
  stage), and two cards that look alike but act differently get listed. A weak card no longer throws a round out.

What it still misses: on your second game its own players are weak (its best wins 9 runs in 100, the game's own good
player 45), so it holds its card numbers there instead of acting on them. And it passes Aldous Stowe, the boss you
called idle: it counts his wall-breaking and getting stronger as threats.

---

## For the maintainer

Branch `yard-hs-a`: builders A (its own commits), B (merged `a8aee74d8`) and C (merged `a697a654b`), the checker's
changes, and `origin/yard-trunk`. The independent check and every reading: `yard/notes/harness-HS-check.md`. The
builders' reports: `yard/notes/harness-HS-a.md`, `harness-HS-b.md`, `harness-HS-c.md`.

### What was built, with its commit

| Item | What | Commits |
|---|---|---|
| A1 | The search lays a card in every place: the contract gives growth to the module (`grow` in every order); `growthOrderFaults` (`search.one-order`) fails a one-order module, now inside `mechanic.contract` (T4) | `1cafb493d`, `e2062f6f6` |
| A2 | Whether a measure's player is the cause: `PlayerCause`, `BotSpec.watch`, `pnpm sim:cause`, `pnpm discover:strength --cause`; the reading carries its content | `93efc19c3`, `b30e242a3`, `bde290160`, `195dc59be`, `8f165722c` |
| A3 | The measuring player uses the run's growth: `pnpm sim:growth`; `Tuning.runWorth` through `Mechanic.value` | `60723f205` |
| A4 | Drafters: `--draft none|first|random|lift` | `b7e5c11ca` |
| A5 | A stall is not a loss | `3fbbf26fd` |
| A6 | `--card` deals the starter at its tier | `b9363c0ac` |
| A7 | Lost health names its card (`loseHp` `by`), credited by the strength measure and the balance page | `c55625db1`, `7643530d2` |
| A8 | Each reward card's work in the starter, worded as a reward's | `bde290160`, `0705898dc` |
| B1 | The dud census, `content.dud-census` (band; LN79, LN81, LN85, LN86, LN88) | `d1164d93c`, `ad8b40a8d`, `2cb4cb7b4`, `14b3b23dc`, `9c2f49b9a`, `256bc5e0a`, `fc9122fa2`, `85db7a4dc`, `54bc07239`, `d4db93dee`, `f5e8d4a77`, `16721f0d5`, `b506dc30b`, `178d07ac6` |
| B2 | Two players on every card number | `d1164d93c`, `ad8b40a8d` |
| B3 | Whether taking cards pays, `balance.growth-pays` (band; LN75, LN77) | `9adf789b8`, `8bf4c6aa9`, `635f5503d` |
| B4 | A rule that deals cards first names its cards (`content.first-hand-rule` inside the census) | `d1164d93c`, `9c2f49b9a`, `509a7e8c2` |
| B5 | A boss threatens, `content.boss-threatens` (band; LN74); a foe's raise of its own strength is booked | `267b6ebdd`, `fc9122fa2`, `a6f19b5a4`, `f32e9a1af` |
| B6 | The player's trust, `content.player-cause` (advisory; LN90); read in T5's job and made at the gate | `d3a93cef4`, `d400c2555`, `36c8b5d75`, `739101aba` |
| B7 | Stage texts T1, T3, T4, T5, A2, A3, A4 | `fb051177d`, `31340b4b7`, `2857715d9` |
| C1 | The page keeps no copy of an engine rule, `page.says-true` (gate; B5.29-page-says) | `cddf84a1d`, `6df4e9279`, `0b38b5280` |
| C2 | Every card renders, `page.every-card-renders` (gate; B5.29-renders); the client suite at a stage's end, carried forward from a stage that cannot write the client | `cddf84a1d`, `da4c5c3bf`, `97111132f` |
| C3 | Look-alike cards, `page.look-alike` (advisory; B5.29-look-alike) | `cddf84a1d`, `3c4dcb509` |
| C4 | A judgment that carries tuning forward (`--unmet`, `--carry`; B5.29-round-kept); a referee marks each finding `of: gate|tuning` | `645888ade`, `e9372d051`, `5014e6fc3` |
| C5 | One counter for note ids | `645888ade` |
| C6 | A send-back's older round carried as a patch | `332481e31`, `f94f4868e` |
| C7 | `yard note --maintainers` | `691b757f7` |
| Check | `pnpm typecheck` names every project outside the games; dry-run tests of three carries and two tuning fails; LN106, LN87, LN107 bound | `eec22df0b`, `7ba662a1f`, `67f3302e8` |

### Each ask, answered by id

The second game (`--game delve`):

- **T3-greedy-turn**: the greedy player grows the turn's end a card at a time, a beam of 1 on the module's own growth (`94b3187ed`), so on a game whose turn is one payload it is a rung below the search.
- **LN74-holder**: held by `content.boss-threatens` (band at T5, A4, F1, F3; `pnpm discover:boss`): every boss and elite read turn by turn over the census's player's fights and people's boards, two turns of set-up allowed, a first-turn kill never failed and printed by route.
- **LN75-holder** and **LN77-holder**: held by `balance.growth-pays` (band at T5, A3, A6, F3; `pnpm discover:growth`): taking none, every first offer, at random and by the census's table, each against taking none by act 2's boss, with the next cards' cost and where the starter's engine meets; it never reads copies of a route's card.
- **LN79-holder**, **LN81-holder**, **LN85-holder**, **LN86-holder**, **LN88-holder**: held by `content.dud-census` (band at T5, A3, A6, F3; `pnpm discover:census`): each offered card in whole runs against a dead card in its place, a card that does not pay for its place failed unless it feeds the run, with its cause measured, and its fix keeps the card and the round.
- **LN87-holder**: held by `page.says-true` (gate at T7, A1, A3, G2, G4, J1, F1, F6): a claim the page draws that the engine's step does not bear out fails, as the page's own copy of which light leaves its block did.
- **LN90-holder**: held by `content.player-cause` (advisory at T5, A2, A3, A6, F3): the census's player replayed by a search five times as wide; while it names the player the cause, the census, growth and boss readings are untrusted and no card moves; and `mechanic.contract` fails a module whose search grows in one order.

The third game (`--game beast`):

- **T4-leaf-statuses**: the leaf reads a status the game's table lacks as none (`94b3187ed`), so a table without the classic four needs no stand-ins.
- **T5-credit-fright**: core `loseHp` names its source on the `hp` event, and the strength measure and the balance page credit a named loss to its card (`c55625db1`, `7643530d2`); the pen's press passes its card for the work to be credited (the note below).

Not answered: delve's T3-rides-by-damage, T3-routes-tier, T3-wave-leaf, LN73-holder, LN76-holder, LN78-holder,
LN80-holder, LN89-holder, T4-routes-copies, T5-unless-held, T5-take-partial, T5-strength-tier; beast's T3-map-rules and
every T4 and T5 ask of words, names and money. LN89 (the Cairn first) is what `search.one-order` holds for every
game, but `mechanic.contract` holds no game's rows, so the row stays pending; LN78 and LN80 wait on a census that
holds game rows.

WHY.md's asks: 1 (player change and check) A1, A2, defect 6; 2 A3, as a command no check reads; 3 B1; 4 B2; 5 B3 and
A4; 6 B4; 7 C1; 8 C2; 9 C3; 10 A5; 11 A6.

### What is not built

1. **A harness player as strong as the second game's own.** Bare starter, Hard, 200 runs: the lane's strong player
   wins 91, the harness's best 18, the census's player 0. The sim's run policy forges in the module's order (10 forge
   acts a run against the owner's 16.4), and at a narrow beam the search lays no card where a wider one lays a row
   (12.5% of turns). Every census, growth and boss reading of that game is held until it is built.
2. **A boss reading that fails Aldous Stowe**: on the owner's own boards it reads 0% idle (20% without his raises);
   only `fights.boss-acts` fails him.
3. **`sim:growth` as a check** (WHY ask 2): a command today.
4. **Stalls in harvest's whole runs and the lab's `playOut`** (A's note).
5. **The census for card parts** (beside its block, silent) where a game states none, and a first-hand rule outside a
   module's `init` (B's list).
6. **LN76, LN78, LN80, LN89 holders**.
7. **A census that reads a card in the deck it is meant for when the game has no routes measure.** On the first game
   (100 runs an arm, the strongest only, 2.6 thread-hours; the full census is about 10) three card-finding cards fail
   by a few hundredths under the proposed line, read in the bare starter: Night Shift, Follow the Trail and Stack the
   Deck. None is defensible to the owner as a dud on that reading. Its growth reading (40 runs an arm) passes: the
   census's table wins 12.5% of runs where taking nothing wins none.

### What each live game's next stages meet, and must change

- **The second game, T5** (running, round 9): its gate makes the player-cause reading and finds the player the cause,
  so the census (8 cards that fail by its player), the growth measure and the boss reading read untrusted and are
  listed; no card is retuned from them. Its end merges with its client red carried as a note to T7 (42 tests). It
  changes: the course's `value` passes `runWorth` and the content sets `tuning.runWorth` to 3; Raise the Fold is
  dealt as any other card.
- **The second game, T7** (pending): `page.says-true` and `page.every-card-renders` gate it. It changes: claim
  attributes, `pack.enter`, `facts.where`, the template's page test, the 44 red tests and the carried 42, and the two
  lights' looks.
- **The third game, T5** (running, round 3): the same readings at its gate. Its player-cause reading on 10 runs names
  the player (3.5% of turns beaten, line 2%, runs won 0.80 both ways), so its bands may read untrusted too; the
  200-run reading costs about 38 minutes there. It changes: the pen's press names its card in `loseHp`; the census's
  cause is found for I Bet I Can and for the four cards that play alike (B's reading).
- **The third game, T7** (pending): it copies the client template again, which declares a cost claim on every hand
  card and carries the page test, and gives its facts a `where` for a cage.

### The commands, from `yard/` on the trunk after the merge, in order

- `node_modules/.bin/vitest run --config harness/test/vitest.config.ts --maxWorkers=2`
- `node_modules/.bin/vitest run --config harness/test/dryrun/vitest.config.ts --maxWorkers=2`
- `pnpm yard ledger check`
- `pnpm yard ask --game delve --answer T3-greedy-turn --by "harness HS" --how "harness HS (94b3187ed): the greedy player grows the turn's end a card at a time, a beam of 1 on the module's own growth, so on a game whose turn is one payload it is a rung below the search"`
- `pnpm yard ask --game delve --answer LN74-holder --by "harness HS" --how "harness HS: LN74 is held by content.boss-threatens (band at T5, A4, F1, F3; pnpm discover:boss), every boss and elite read turn by turn, two turns of set-up allowed, a first-turn kill never failed"`
- `pnpm yard ask --game delve --answer LN75-holder --by "harness HS" --how "harness HS: LN75 is held by balance.growth-pays (band at T5, A3, A6, F3; pnpm discover:growth), which never reads copies of a route's card"`
- `pnpm yard ask --game delve --answer LN77-holder --by "harness HS" --how "harness HS: LN77 is held by balance.growth-pays (band at T5, A3, A6, F3; pnpm discover:growth): four drafters against taking none by act 2's boss, with the next cards' cost and where the starter's engine meets"`
- `pnpm yard ask --game delve --answer LN79-holder --by "harness HS" --how "harness HS: LN79 is held by content.dud-census (band at T5, A3, A6, F3; pnpm discover:census): each offered card in whole runs against a dead card in its place"`
- `pnpm yard ask --game delve --answer LN81-holder --by "harness HS" --how "harness HS: LN81 is held by content.dud-census: a card that does not pay for its place passes when it feeds the run (more raises by the act's end, not its own, standing no weaker)"`
- `pnpm yard ask --game delve --answer LN85-holder --by "harness HS" --how "harness HS: LN85 is held by content.dud-census, whose fix retunes the card from the cause it measured and keeps the card and the round"`
- `pnpm yard ask --game delve --answer LN86-holder --by "harness HS" --how "harness HS: LN86 is held by content.dud-census, which prints each failing card's cause as measured (the first hand, the turn it pays, the act its runs are lost in)"`
- `pnpm yard ask --game delve --answer LN88-holder --by "harness HS" --how "harness HS: LN88 is held by content.dud-census: a place's price is the dead card's cost, and a card that pays no more than census.pay-line for it fails"`
- `pnpm yard ask --game delve --answer LN87-holder --by "harness HS" --how "harness HS: LN87 is held by page.says-true (gate at T7, A1, A3, G2, G4, J1, F1, F6), which fails a claim the page draws that the engine's step does not bear out"`
- `pnpm yard ask --game delve --answer LN90-holder --by "harness HS" --how "harness HS: LN90 is held by content.player-cause (advisory at T5, A2, A3, A6, F3; read in T5's job and made at the gate): while it names the player the cause, the census, growth and boss readings are untrusted; mechanic.contract fails a search that grows in one order"`
- `pnpm yard ask --game beast --answer T4-leaf-statuses --by "harness HS" --how "harness HS (94b3187ed): the leaf reads a status the game's table lacks as none, so a table without the classic four needs no stand-ins"`
- `pnpm yard ask --game beast --answer T5-credit-fright --by "harness HS" --how "harness HS (c55625db1, 7643530d2): loseHp names its source on the hp event, and the strength measure and the balance page credit a named loss to its card; the press passes its card (a late note at T5)"`
- `pnpm yard note --game delve --by maintainer --placed T5 "The course's value passes the run's price to its ore (value: (es, s, runWorth) => courseValue(es, s, runWorth ?? 1)) and the content sets tuning.runWorth to 3, so every harness player prices ore as the lane's strong player does: with it the census's player wins 25 of 200 bare Hard runs, where it wins none."`
- `pnpm yard note --game delve --by maintainer --placed T5 "Raise the Fold is dealt as any other card, as LN98 dealt Light the Room and Struck Lode: the first-hand rule deals it first in every fight, where an even deal gives 52%, and the census reads it 0.87 fights a run under a dead card dealt so and 0.50 over one dealt as any other card."`
- `pnpm yard note --game delve --by maintainer --placed T7 "The fight page declares what it says with the shell's claim attributes (cost marks, the forecast's words, what stays or leaves), the engine gives pack.enter and its facts a where for laid and standing cards, and client/test/pages.test.tsx comes from the template, so page.says-true and page.every-card-renders can read the page, which today declares no claim and throws on every Drive Home page."`
- `pnpm yard note --game beast --by maintainer --placed T5 "The pen's press names its card as loseHp's source (mechanics/pen/port.ts loseNerve, { src: card, card, attack: false }), so the strength measure and the balance page credit the press's work to its card and bold.far-stronger stops reading the starter's work as untrusted."`
- `pnpm yard note --game beast --by maintainer --placed T7 "The client is copied from the template again, which declares a cost claim on every hand card and carries test/pages.test.tsx, and its facts give a where for anything its page says stays or leaves, such as a cage."`
