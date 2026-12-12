# CATS-1 report: Cats softlock

Branch `hd-w1/CATS-1`, base `7fdc571e67599f7c97b07503807635ac48429d84`.

## What changed for a player

A human-against-bot Cats game no longer hangs when one hand runs out first. At
the end of each round, any empty hand is refilled to 5 cards. Play then goes on to
round 9 and the final scores. Before this change, a hand was refilled only when
both hands were empty. A draw effect left one player with no cards while the
other still held some, and the server then waited forever.

For a caller, `end_round` now refills every empty hand. A player can still have
an empty hand after the refill only when their library and discard are empty
too. In that case the next trick goes to the other player, no card moves, and
`end_round` ends that round as well. It repeats this until both players hold a
card or the game is over. A caller only has to check `check_game_over` after
`end_round`, so the server needs no change. With the 30-card decks this cannot
happen within 9 rounds: a player plays at most 8 cards before round 9, and no
Cats effect puts a card in the discard.

## Commits

- `0bf22122b` fix(cats): refill every empty hand at end of round so games reach round 9
- `808479e30` test(cats): number card ids in the softlock games so a seed replays its game
- this report

## Files changed

- `src/engine/cats.py` +32 −16 (`end_round` only)
- `tests/test_cats_softlock.py` +218 (new)
- `docs/draft-door/wave-1/reports/CATS-1.md` (this file)

## Proofs

**1. 200 seeded human-against-bot games reach round 9.** Each game goes through
`create_match`, then `session.start_game`, `run_until_human_input` and
`session.handle_action`, which sends the action to `CatsModeAdapter.handle_action`.
A scripted human plays its first card and claims the first pile with room. The
games cycle through all 36 deck pairs on easy, medium and hard. Every game must
finish with 9 rounds played and 18 cards claimed, so every round was a real
trick and not a forfeit.

At the base: pytest's `pythonpath = .` puts the worktree first on the path, so the
test file was copied to a scratch folder and run against the base code.

```
cd <scratch>/basecheck && PYTHONPATH=/Users/discordwell/.paradev/worktrees/HYPERDRAFT/hd-bots python3 -m pytest -p no:cacheprovider -q test_cats_softlock.py
E  AssertionError: 146 of 200 games stuck; at round: {6: 99, 7: 41, 8: 4, 9: 2}; first: [{'seed': 0, ... 'waiting': "waiting on the human's card, hands [0, 1]"}, ...
E  AssertionError: {'cards_claimed': 10, 'finished': False, 'rounds_played': 5, 'seed': 7, ...}
E  AssertionError: assert 0 == 5
E  AssertionError: assert [] == ['p2', 'p2', ...2', 'p2', ...]
4 failed in 3.25s
```

At the head (run five times, with the same result each time):

```
PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_cats_softlock.py
4 passed in 2.27s
```

**Stuck games at the base.** Over three runs, 146 to 148 of the 200 games stuck:
98 or 99 at round 6, 41 or 42 at round 7, 4 or 5 at round 8 and 2 at round 9.
Earlier runs with random card ids stuck 148 to 155 games, with the same spread of
rounds. Some games stuck waiting on the human's card and some on the bot's. The
count changes from run to run because of an engine fault (see Breaks below).

**2. A player with no card loses the trick, on the server path.** In
`test_bot_with_no_card_loses_the_trick_and_the_game_ends`, the bot's library is
emptied before the start. The bot plays its last card in round 5, rounds 6 to 9
go to the human, the game finishes, and 10 cards are claimed. At the base the
game stuck at round 6, waiting on the bot's card.

**3. Engine checks.** One test shows that `end_round` refills one empty hand while
the other player still holds cards. The other shows that a player with a 1-card
deck loses each of the 8 remaining tricks in one `end_round` call, after which
`check_game_over` is true. Both fail at the base, as shown above.

**4. `pytest -q tests/test_cats*.py`**

```
base: cd hd-bots && PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_cats*.py
56 passed in 2.70s
head: PYTHONPATH=. python3 -m pytest -p no:cacheprovider -q tests/test_cats*.py
60 passed in 5.23s
```

**5. suite_diff** (the coordinator's `run_suite.py` at `808479e30`, then `suite_diff.py`; no test file was deleted, so there is no `--deleted`):

```
NEW      tests.test_cats_softlock::test_200_human_vs_bot_games_reach_round_9: passed
NEW      tests.test_cats_softlock::test_bot_with_no_card_loses_the_trick_and_the_game_ends: passed
NEW      tests.test_cats_softlock::test_end_round_refills_one_empty_hand_while_the_other_holds_cards: passed
NEW      tests.test_cats_softlock::test_player_with_no_card_at_all_loses_each_remaining_trick: passed
12418 base ids, 12422 after, 4 differences
```

`suite_diff.py` exits 1 only because new ids exist. The direct-run files match
the base exactly. Pytest at the head reported `253 failed, 12145 passed, 24 skipped`.
All 253 failures fail the same way at the base. The four new ids do not exist at
the base, and they passed in both reruns at the head.

## Tests deleted

None.

## Outcomes changed

None. Only the four new ids differ. No existing Cats test changed outcome. Their
drivers stopped a game early when a hand emptied, and they still pass now that
games play all 9 rounds.

## Not done

- A player with an empty deck at round 1 is not covered. `end_round` does the
  forfeit, and round 1 has no `end_round` before it. This cannot happen today:
  `match.py` accepts only the six `CATS_DECKS`, and each has 30 cards.

## Breaks for others

- CATS-4 / CATS-8: `_process_cats_effect_events` (`src/engine/cats.py:433-464`, the key at `:445`)
  marks handled DRAW events by `id(ev)` in a set that lasts the whole game.
  CPython reuses the addresses of freed events, so a later draw can match a stale
  id and be skipped without any error. Proof: with every event kept alive, the
  200 seeds replay identically; without that, 2 of the 200 seeds replay
  differently each time. The draw-skip is not fixed here, because it is outside
  this brief.
- SRV-1: its recorder plays a seeded Cats game through `GameSession`. A snapshot
  recorded at the base will differ once CATS-1 merges, because games now run past
  round 6 instead of stopping there. Record it on top of CATS-1, or merge CATS-1
  first.
- CATS-3: `scripts/play/cats_tournament.py:148` and `:155` end a game when a
  hand is empty at round start. After this fix that never happens, so tournament games
  now play all 9 rounds. The `cats_turn.py` docstring still says "hand refills
  when both hands are empty". CATS-3 deletes that file.
