# PUZ-cats: the Cats puzzle file

Wave 2. Depends on nothing in wave 2 (it reads the engine as wave 1 left it). Later units that need it: CATS-6 (wave 4, the Regular bot must pass every blunder position) and CATS-7 (wave 5, the bar). Written by an agent that builds neither of those. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4) and §4.6 row PUZ-<game>. Brief written 2026-12-13. Every line number below was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

**`docs/draft-door/wave-2/PUZ-schema.md` is part of this brief.** Read it whole first. It defines the file format, the loader interface, the test and the common proofs. This brief adds what is particular to Cats; where the two differ, this brief wins.

## Goal

The owner named Cats as the model game and asked for a good bot "built on how the game is played well". Today the Medium bot Pounces its highest card even when that card sets "lowest wins", sends every claim to Territory, and spends a 6 to beat a 0; the Hard bot reads the human's hidden hand (`cats.play.md` lines 153-161, `cats.md` §3). This unit writes those mistakes down as positions a bot must get right, before any new Cats bot exists, so CATS-6 and CATS-7 are judged against a person's line of play and not only a win count.

What a caller has when it is done:

- `tests/ai/cats/puzzles.yaml` with at least 16 positions: every bot mistake in `cats.play.md`'s "stupid or unfair" section, a twin pair that catches a bot reading the hidden hand, and lines from `cats.md` §2.
- `tests/ai/cats/puzzle_setup.py`: `build(position)` gives a real Cats game at the Pounce, the Counter or the claim, from the YAML alone.
- `tests/ai/cats/test_puzzles.py`: every position builds, its expected card or pile is legal there, and every play-note bullet is accounted for.

A player sees nothing different. CATS-6's builder sees exactly what "pass every blunder puzzle" means.

## Read first

- `PUZ-schema.md` (whole).
- PLAN §1.7 (Cats row), §1.10, §3.6 (the Cats design calls: Sneaky value printed, Trinkets attach and forfeit the trick, Commanders get effects, a Mood played as Counter rewrites the rule), §4.7 Cats rows CATS-3 to CATS-7.
- `docs/draft-door/games/cats.play.md` lines 151-161 (the bot's mistakes) and lines 52-63 (the round flow a player met).
- `docs/draft-door/games/cats.md` §1 (lines 5-19), §2 (lines 21-73), §3 (lines 75-107).
- Wave-1 reports: `wave-1/reports/CATS-1.md` (hands refill; a player with no card loses the trick), `CATS-2.md`, `CORE-1.md` (`fork`, `state_digest`).
- Code: `src/engine/cats.py`; `src/server/modes/cats.py:39-97` (setup) and `:473-486` (`_available_piles`); `tests/test_cats_softlock.py:55-78` (`_human_action`: who owes the next card); `src/cards/cats/CATS/decks.py:661-668` (`CATS_DECKS`).

## Files you own

- New: `tests/ai/cats/__init__.py`, `tests/ai/cats/puzzles.yaml`, `tests/ai/cats/puzzle_setup.py`, `tests/ai/cats/test_puzzles.py`.

## Do not touch

Everything else. In particular `src/engine/cats.py`, `src/server/modes/cats.py` and `src/cards/cats/**` (CATS-3 edits them this wave), `src/ai/cats_adapter.py`, `tests/test_cats_*.py`, the notes.

## Cats in the schema

**Seats.** `p1` is the engine's first player (`list(state.players)[0]`), the human's seat in a human-against-bot game; `p2` the second. Round `r` is led by `p1` when `r` is odd and by `p2` when even (`modes/cats.py:79-85` sets `p1` as round-1 lead; `end_round` rotates it, `cats.py:971-973`). The lead plays second.

**Decisions.** A Pounce (the non-lead plays the first card) is `main`. A Counter (the lead answers with full sight of the trick) is `respond`. A claim (the trick's winner picks a pile) is `choice`.

**Action kinds.** `play_card` (`source`: the card) and `choose_pile` (`placement`: `pile_territory`, `pile_nap`, `pile_snack` or `pile_attention`), from the server's `CATS_PLAY_CARD` and `CATS_CHOOSE_PILE`.

**Setup keys.**

| Key | Meaning |
|---|---|
| `turn` | the round, 1 to 9 (`state.cats_round_number`) |
| `players.pX.deck` | a key of `CATS_DECKS` (`decks.py:661-668`); the tuple's second item is the card list |
| `players.pX.hand`, `hand_random`, `library` | as in the schema; hands hold at most 5 (`CATS_HAND_SIZE`, `cats.py:67`) |
| `players.pX.piles` | `{territory: [...], nap: [...], snack: [...], attention: [...]}`; caps 8, 6, 5, none (`CATS_PILE_CAPS`, `cats.py:70-75`). A pile card may carry `owner: p1\|p2` (the trick's other card came from the other deck) |
| `players.pX.commander` | `true` to place the deck's Commander; default absent. Commanders do nothing today and get effects in CATS-4, so a position with one names `after: [CATS-4]` |
| `prelude` | for a Counter: the other seat's `play_card`. For a claim: both `play_card`s; the loader then resolves the trick and refuses the position unless the deciding seat won it |

**Building** (`build`, after PUZ-schema's steps):

1. `Game(mode="cats")`, two `game.add_player(name)` calls in seat order (as `GameSession.add_player` does, `src/server/session.py:257-262`), then `setup_cats_player(state, player.id, [], None)` for each (`cats.py:270-334`), which makes the Cats zones and pile slots with an empty library. The Cats engine reads its own zone keys (`_ensure_zone`, `cats.py:224-231`: `HAND_<pid>`, `LIBRARY_<pid>`), not the lower-case ones `add_player` makes. This is what `routes/match.py:688-732` and `modes/cats.py:42-97` do, minus the shuffle and the deal (probe at `2ecfae5aa`: both seats set up this way, nobody has lost, and `src.ai.core.fork.fork` copies the game).
2. Each card: `_make_object_from_def(state, card_def, owner, zone)` (`cats.py:204-221`) and append its id to the zone (`_ensure_zone`, `cats.py:224-231`; keys `HAND_<pid>`, `LIBRARY_<pid>`). A pile card also goes into `state.cats_piles[pid][<pile>]` and the zone of `PILE_NAME_TO_ZONE` (`cats.py:79-84`), and then `_run_setup_on_pile_entry(state, obj)` (`cats.py:602-630`) registers its pile effects without firing them, as if it had been there.
3. `state.cats_round_number`, `state.cats_lead_player`, `state.active_player` from `turn`; `state.cats_current_trick` empty (`_empty_trick`, `cats.py:258-267`); `state.cats_current_rule = None`.
4. Prelude: `play_card_to_trick(state, pid, card_id, role)` (`cats.py:669-723`; a Pounce installs the rule through `install_category_rule`, `cats.py:633-646`), then for a claim `resolve_trick(state)` (`cats.py:726`).

**Legal now** (an enumeration of the server's rule, no fork needed):

- `play_card`: every card in the seat's hand, when the seat owes the next card: the non-lead while `pounce_card` is None, the lead while `pounce_card` is set and `counter_card` is None (the same rule as `_human_action`, `tests/test_cats_softlock.py:55-78`).
- `choose_pile`: each pile in `CatsModeAdapter()._available_piles(state, pid)` (`modes/cats.py:473-486`; it reads only the state). A claim whose winner played its own Snack is forced into Snack by `claim_pile` (`cats.py:861-866`), so it is no decision: do not pose one.
- `apply_now`: `play_card_to_trick` and `claim_pile(state, pid, pile)` (`cats.py:846`).

## Positions

**Rules the positions must hold under.** CATS-6 runs on CATS-4's pure core (PLAN §3.6). Moods are dead today and rewrite the rule there; Trinkets play as a 0 today and attach and forfeit the trick there; Commanders are blank today. So: no Mood in a seat's hand unless its printed rule leads to the same answer both ways (a Countered "The 3 a.m. Zoomies" makes lowest win, which is also what Scrappy does); no Trinket the seat might want to attach; no Commander. A position that still needs one of these names `after: [CATS-4]`. On-win, on-lose and on-enter-pile draws work today (`cats.md` line 48) and stay.

**The play-note bullets** (`cats.play.md`; put these lines in `BLUNDER_LINES`):

| Line | What the bot did | Default |
|---|---|---|
| 153 | Medium Pounced The Yowling Stranger 8, a Scrappy card, which set "lowest wins", and lost to Tuna Can 1 | Position `main`: the Pounce seat holds The Yowling Stranger and a strong Pounce (Gary Junior 1, The Alley Phantom 2, or a Sneaky bluff such as Whispertoes). `avoid` playing The Yowling Stranger |
| 154 | Medium Pounced The Stolen Hair Tie (a Trinket, 0) under Sleek with 3 cards in hand; the line's Hard case was its last card, which is no mistake | Position `main`, 3 cards, one of them a Pounce that wins most tricks. `avoid` the Trinket. `after: [CATS-4]`, since attaching becomes a real play there |
| 155 | Hard won with The Magnificent Bartholomew and put him in Territory; he draws when he enters Nap | Position `choice` after a won trick holding Bartholomew, Snack at 4 cards so Snack is not offered. `expect` `pile_nap` |
| 157 | Medium sent free claims to Territory while Nap stayed empty (game 1) | Position `choice` with all piles empty and no Snack in the trick. `expect` `pile_snack` (first claim +6, `cats.md` line 40-41) |
| 158 | Medium sent both unforced claims to Territory (game 3) | Position `choice` with Snack at 4 and Nap empty. `expect` `pile_nap` |
| 159 | Medium spent Duchess Velvet 6 and Sir Reginald Loafington II 5 to beat value-0 cards | Position `respond` against a Pounce that installs Sleek at Value 0 or 1. Use a non-Mood Pounce: a low Snack has no Category and installs Sleek (`install_category_rule`, `cats.py:633-646`), so CATS-4 does not change it; and say in `why` that it stands for the note's Moods. Hand: Velvet, Reginald II and a vanilla low card. `expect` the low card |
| 160 | Hard Pounced That One Thing Off The Counter 3 under Sleek and lost to a 5 | Position `main`: hand holds That One Thing and a strong Pounce. `avoid` That One Thing |
| 161 | The reader's note found the Hard bot reads the human's hidden hand (`cats_adapter.py:784`) | A `twin` pair of Pounce positions, `class: blunder`, citing this line: the same view, but the other seat's hidden hand holds a 0 in one twin and only Cats of 5 or more in the other. `expect` lists the strong Pounces; the twin rule catches a bot that changes its card with the hidden hand |

Line 156 is the heading of 157-158 and needs no entry of its own.

**From `cats.md` §2** (`play_well`, cite the line):

- 26: Counter with the cheapest card that wins; under Sleek a tie goes to the Counter player, so match the Value and keep the higher card.
- 27: under Fluffy a tie wins when you have fewer scoring-pile cards.
- 28: under Scrappy a 0 beats every Cat and Snack. Use The 3 a.m. Zoomies or another Mood whose printed rule keeps lowest-wins, not a Trinket.
- 29: Sneaky compares hidden values (Unobserved 10, Whispertoes 9, Shadow Loaf 8 ...); Bartholomew 10 ties The Unobserved and wins as Counter.
- 30: when no card wins, throw the worst card: an on-lose draw card (Madam Inkblot, Lord Tufts, The Alley Phantom, Maximum Carnage) or a vanilla 1-2.
- 33-34: the strong Pounces are low Scrappy cards and Sneaky bluffs.
- 36: never Pounce Madam Inkblot (hidden 2) when you mean to win.
- 37: Pounce a high Sleek or Fluffy card only once the other seat's 9s and 10s are in its piles. Put them there, so the seat sees them.
- 40-42: claim values (Snack +6, +6, then −6; Nap +4 each; Territory +2, +2, +7, +2). Territory pays only for three or more claims. A position where Territory holds 4, so this claim reaches 6 cards and its +5, with Snack full and Nap at 4: `expect` Territory (+7 against Nap's +4).
- 43: win with your own Snack only while your Snack pile holds 0 or 2 cards. A Counter with a Snack and a non-Snack winner in hand, Snack pile at 4: `expect` the non-Snack.
- 66-71: the common-mistake list; each repeats a line above, so cite it only where it is the clearer line.

Target: at least 16 positions, every bullet above included.

## Open items the planner gave this unit

None.

## Proofs

PUZ-schema's four proofs, with `<game>` = `cats`. Also:

- Every `blunder` position builds and its expected or avoided card is legal at your head. CATS-4 has not landed, so no position should xfail for lack of a unit; any that does is reported.
- The twin pair: print the two `seat_view`s and the two hidden hands.

## What must not change

Every file outside "Files you own". No recording changes (PUZ-schema, "Recordings").

## Rules every wave-2 unit follows

- **Base.** The wave-2 base commit the coordinator names. Work in your own git worktree. If it is under `.claude/worktrees/agent-*`, first run the sparse checkout in `CLAUDE.md` (it includes `tests` and `docs`).
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then `PUZ-schema.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-2 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green milestone in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only `tests/ai/cats/`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder, no server and no long-lived process.
- **Bugs.** You fix none: this unit changes no game. A break you meet goes in your report with the unit PLAN §3.1 or §4.8 gives it. If a break stops a position from building, leave the position out or mark it `after` that unit, and report it.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch files and XML in your scratch folder, outside the repository.

## Return

PUZ-schema's "Return" list, and:

- For each of lines 153-160, the cards of the position and why the expected card is right whatever the hidden hand holds.
- Any card name in this brief that differs from `src/cards/cats/CATS/*.py`.
