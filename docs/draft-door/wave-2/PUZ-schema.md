# PUZ-schema: one puzzle format for the ten games

Wave 2. Part of every PUZ brief (PUZ-cats, PUZ-scp, PUZ-hs, PUZ-pkm, PUZ-ygo, PUZ-mtg, PUZ-clk, PUZ-dep, PUZ-fin, PUZ-mc): a PUZ builder reads this file whole before its own brief, and where the two differ the game's brief wins. The consuming bot units read it too. Plan: `docs/draft-door/PLAN.md` §1.10 (bar item 4, "Against a person's line of play") and §4.6 row PUZ-<game>. Written 2026-12-13. Every line number was read at `2ecfae5aa` (wave 1 merged on `hd-bots`).

## What a puzzle file is for

The owner asked for a good bot per game, "built on how the game is played well". A ladder number says a bot wins; it does not say the bot stopped making the mistakes a person saw. The puzzle file holds those mistakes as positions: a real game state, the seat to move, and the action a strong player takes there. A new Hard bot replaces the legacy bot only when it passes every position built from the play note's "stupid or unfair" list and at least 90% of the positions built from the reader's note §2 ("how it is played well") (PLAN §1.10, bar item 4).

The file is written in wave 2, before any bot of the new kind exists, by an agent that builds none of that game's bot units (PLAN §7, "A puzzle file written to fit its bot"). The bot unit that consumes it cannot loosen it to pass.

What a caller has when a PUZ unit is done:

- `tests/ai/<game>/puzzles.yaml`: at least 12 positions as data, each citing the note line it comes from.
- `tests/ai/<game>/puzzle_setup.py`: `build(position)` turns one position into a real engine game at the decision, from the YAML alone; `legal_now(built)` lists the actions the engine accepts there.
- `tests/ai/<game>/test_puzzles.py`: proves every position builds, its expected action is legal, its avoided actions are real, and every play-note blunder has a position or a written reason why it has none.

`<game>` is the package name PLAN §1.2 uses: `cats`, `scp`, `hearthstone`, `pokemon`, `yugioh`, `mtg`, `clankers`, `depths`, `finance`, `minecraft`.

## Files each PUZ unit owns

- `tests/ai/<game>/__init__.py` (empty). `tests/ai/` is a package (CORE-1's report), so a later `tests/ai/<game>/test_fork.py` would clash by basename without it.
- `tests/ai/<game>/puzzles.yaml`
- `tests/ai/<game>/puzzle_setup.py`
- `tests/ai/<game>/test_puzzles.py`

PLAN's row names only `puzzles.yaml`. The other three are the load-and-legal proof. No other wave-2 unit touches `tests/ai/<game>/` (checked against every row of PLAN §4.6 and §4.7 for wave 2), and the directory belongs to the game's track (§4.2).

Every other file is someone else's. In particular: nothing under `src/`, `frontend/`, `scripts/`; not `tests/ai/core/**`, `tests/conftest.py`, `pytest.ini`, `requirements-server.txt`; not the note files under `docs/draft-door/games/`. A PUZ unit changes no behaviour.

## The file: schema 1

Parse it with `yaml.safe_load`. PyYAML is installed by `uvicorn[standard]` (`requirements-server.txt:3`); nothing else in the repository imports `yaml` yet. Add no requirement.

### Top level

```yaml
schema: 1
game: hearthstone
notes:
  play: docs/draft-door/games/hearthstone.play.md
  reader: docs/draft-door/games/hearthstone.md
not_positions:                 # play-note blunder bullets that hold no bot decision
  - line: 112
    why: "The human's own breaks, not a bot choice; HS-2 and HS-4 own them."
positions:
  - ...
```

### One position

| Key | Required | What it holds |
|---|---|---|
| `id` | yes | `<game>-<kebab-words>`, unique and stable. Consuming units cite ids, so never rename one. |
| `class` | yes | `blunder`: from the play note's section "What the bot did that a person would find stupid or unfair" (the bar needs all of them). `play_well`: from the reader's note §2 (the bar needs 90%). The class follows the section the line is in, so a "not stupid" line in that play-note section is a `blunder` position the bot must pass. |
| `source` | yes | `{note: play \| reader, line: <int>, quote: "<text>"}`. `line` is the line number in the note file at `2ecfae5aa`. `quote` is copied from that line, at most 25 words, and the test finds it there. |
| `seat` | yes | `p1` or `p2`: the seat to move. Each game's brief says which engine player each name is. |
| `decision` | yes | One of the core's kinds (`src/ai/core/port.py:20`): `main`, `attack`, `block`, `respond`, `target`, `choice`, `rez`, `break`, `mulligan`. The game's brief maps its decisions onto these. |
| `why` | yes | One or two sentences a player would say aloud, 30 words at most: "Lowest wins under Scrappy, so a Pounced 8 loses to almost any card." |
| `setup` | yes | The position (below). |
| `expect` | one of `expect`, `avoid` | A list of action patterns. The seat's action must match at least one. |
| `avoid` | one of `expect`, `avoid` | A list of action patterns. The seat's action must match none. |
| `after` | no | Unit ids, such as `[HS-7]`. The expected action is right, or legal, only once these units land (a rule a later unit fixes, an action a later unit adds). See "Rules change before the bot runs". |
| `guarded` | no | A test id, `tests/<file>.py::<test name>`, proving the engine already refuses every `avoid` action. Use it when a wave-1 unit made the blunder impossible (for example MTG-3's No More Lies with an empty stack). The position stays as a record. |
| `twin` | no | A group name. All positions in a group give the deciding seat the same view and differ only in what it cannot see. The bot must choose the same action in each. This is how a bot that reads hidden cards is caught. |
| `tags` | no | Free words for consumers to filter on (`foundation`, `insurgency`, `combat`, `mulligan`). |

### The setup

```yaml
setup:
  seed: 7                 # required; fills unlisted libraries and seeds the state RNG
  turn: 5                 # the game's turn or round counter
  phase: <word>           # the game's phase, in the brief's vocabulary
  active: p2              # whose turn it is
  players:
    p1:
      deck: <served deck key>   # required; see "Cards"
      hand: [Card Name, {card: Card Name, label: mine}]
      hand_random: 0            # optional: deal N more hand cards from the deck rest, by seed
      library: [Card Name]      # optional: top first; the deck rest goes below, shuffled by seed
      graveyard: []
      board: []                 # cards in play; the brief names the game's zones and card fields
      # game scalars and game zones, as the brief lists them
    p2:
      deck: <served deck key>
  prelude:                # optional: actions applied through the engine before the decision
    - {seat: p2, kind: play_card, source: their-pounce}
```

- **Cards.** A card entry is a card name, or a mapping `{card: <name>, label: <ref>, ...state fields}` whose fields the game's brief lists (tapped, damage, counters, face down, attached Energy, and so on). Every card placed for a seat must be in that seat's served deck, counting copies. Where a brief allows an `owner: p1|p2` field (a Cats pile holds cards won from both decks), the card counts against that seat's deck instead. Name a deck by the key the server deals it under (each brief names the registry and the `src/server/routes/match.py` lines). A card the engine makes, such as a token, is written `{card: <name>, token: true}` and is exempt; the brief says where its definition lives.
- **Hidden cards are real cards.** The opponent's hand and both libraries exist in the built game. Write them out, or use `hand_random` and the library fill, which the seed makes deterministic.
- **The prelude** puts the game where the decision is: an opponent's Pounce in the trick, a spell on the stack, attackers already declared. Each entry is an action pattern plus `seat`. The loader applies each through the engine, in order, and each must be legal at its turn.

### References inside patterns

- A **label** given to a card in the setup.
- A **card name**, when exactly one card in the setup has it. The loader refuses an ambiguous name; give one of the cards a label.
- **`@p1`, `@p2`**: the seat itself (a hero, an avatar, a player as target).
- Game-specific references and placement words (piles, cells, bands, columns): each brief lists them.

### Action patterns

A pattern is a mapping. A key it leaves out is not constrained.

| Key | Matches when |
|---|---|
| `kind` | equal to the action's kind (each brief lists its game's kinds) |
| `source` | the reference names the action's source object |
| `targets` | the set of referenced objects equals the action's targets |
| `targets_include` | each referenced object is among the action's targets |
| `modes` | equal to the action's modes, in order |
| `placement` | equal to the action's placement word, after labels inside it are resolved (`cell:c1`) |
| `x` | equal |
| `attackers` | the set equals the declared attackers |
| `attackers_include`, `attackers_exclude` | each listed attacker is, or is not, declared |
| `blocks` | the mapping blocker → attacker equals the declaration; an unlisted creature does not block |
| `blocks_include` | each listed pair is in the declaration |

Any other key is game-specific; the game's brief defines it, and it matches by equality after references are resolved.

### The normalized action

`legal_now` returns, and a consuming bot unit maps its bot's choice to, one shape: a dict with `kind`, `source`, `targets` (a tuple), `modes` (a tuple), `placement`, `x`, `attackers` (a frozenset), `blocks` (a dict) and any game-specific key, holding engine object ids, `@p1`/`@p2`, or placement words. These are the fields of the core's `Action` (`src/ai/core/port.py:36-54`) plus `attackers` and `blocks`, so a port's action maps onto it field by field. `kind` is the server's action type for the move, lowercased, with the game prefix dropped (`MC_PLAY_CARD` → `play_card`), unless the game's brief says otherwise.

### How a bot passes a position (for the consuming unit)

Build the position, ask the bot for its action at the decision, normalize it, and check: it matches one `expect` pattern (when there is an `expect`), it matches no `avoid` pattern, and within a `twin` group every position got the same action (compared through labels). Only the first action counts. That is why positions are cut at the decisive choice (next section).

## Writing positions

- **Where they come from.** Every bullet of the play note's "stupid or unfair" section becomes at least one `blunder` position, or a `not_positions` entry whose `why` says why no decision is there (a results line, a rules break the bot did not choose, a guess with no screen evidence). Each game's brief lists the bullets by line with a default for each. Lines of the reader's note §2 become `play_well` positions. The brief marks which §2 lines fit and which do not.
- **At least 12 positions.** Every listed bullet that is a position, plus as many §2 lines as can be posed honestly. The brief sets the target.
- **One decision, decided by the first action.** Cut each position at the moment of choice and take away every other good move: the land already played, the Energy already attached, no unrelated playable card. Where another first action is as good, add it to `expect`.
- **Fair to the seat's view.** The expected action must be right whatever the hidden cards are, within the opponent's deck list minus what the seat has seen. Where it is right only on average, `why` says so. Put the cards that make it right in plain view.
- **Rules change before the bot runs.** The consuming bot unit runs waves later, on an engine that several units will have changed (the game's track in PLAN §4.7; the design calls in §3.6). The expected action must be right under the rules the game will have then. Prefer cards and lines those changes leave alone. Where a position depends on one, name the unit in `after`. Never write a position whose answer rests on a break PLAN §3.1 lists (a dead Mood, an armor that never absorbs, a discard that does not happen).
- **The loader runs on the merged head too.** Other wave-2 units edit the engines the loaders call, beside you (each game's brief names them under "Do not touch"). Call only the engine functions your game's brief names; it leaves out the ones another wave-2 unit deletes (for example `minecraft.legal_blockers_for`, MC-2, and Finance's activation path, FIN-3). The wave's integration reruns every `tests/ai/<game>/test_puzzles.py` on the merged head; a position that breaks there is fixed by the integration or reported for the game's next unit. (Added by the brief checker, 2026-12-13.)
- **Small.** Only the cards the idea needs, plus the deck rest in the library.
- **Plain words.** `why` names the cards and the numbers, as a person would say them.

## Setting a position up from data alone: the loader

`tests/ai/<game>/puzzle_setup.py` exposes this interface, with these names, in every game:

```python
PUZZLES: Path                                   # Path(__file__).with_name("puzzles.yaml")

def load_positions() -> list[dict]: ...
def build(position: dict) -> Built: ...
def legal_now(built: Built) -> list[dict]: ...  # normalized actions
def matches(action: dict, pattern: dict, built: Built) -> bool: ...
def apply_now(built: Built, action: dict) -> None: ...  # raises on refusal
def seat_view(built: Built) -> dict: ...        # id-free: what the deciding seat sees

@dataclass
class Built:
    game: Any                    # the engine's game object (a src.engine.game.Game in all ten)
    seats: dict[str, str]        # {"p1": player_id, "p2": player_id}
    labels: dict[str, str]       # label -> object id
    seat: str                    # deciding player id
    decision: str                # the position's decision kind
```

`build` does these steps, in this order. Each game's brief names the functions and fields, with their lines:

1. Make the game as the server makes it for that mode (`src/server/routes/match.py`, the mode's block, and the mode's setup), with the two players in seat order and no deck dealt yet. Run no turn manager loop.
2. Create every card the setup lists, in its zone, with the engine's own object factory. Fire no zone-change or enter-the-battlefield event. A card in play gets its standing effects registered as the factory or the engine registers them, as if it had been there.
3. Fill each library: the listed cards on top, in order, then the rest of the seat's deck (the deck's cards minus every card placed for that seat, by name and count), shuffled with `random.Random(seed)`. `hand_random` cards come off that rest first.
4. Set the scalars, the per-card state fields, the turn, the phase, the active seat and the turn manager's own flags directly, as the brief lists them.
5. Set `state.rng_seed = seed` and the state RNG from it (`_get_rng`, `src/engine/turn_state.py:125`).
6. Apply the prelude with `apply_now`, checking each step legal first.
7. Check invariants: every object is in exactly one zone and its own zone field agrees; every labelled card is where the setup put it; each zone holds the counts the setup implies; nothing raised.

Never load a pickle or a recording, never replay a seeded game to reach the position, and never patch engine code. A position the engine cannot represent is left out and reported, or marked `after` with the unit that adds what it needs.

### Legal now

Each brief names one of two forms for each kind of action:

- **List.** The engine's own legal-action list for the seat, normalized: Hearthstone, Pokémon, Yu-Gi-Oh and MTG have one in `src/engine/<game>_legal_actions.py` (the server's snapshot recorder drives those three and MTG the same way, `tests/server/snapshot_recorder.py:15-20`).
- **Accepted on a fork.** The action is legal when the engine's own function for it accepts it on a copy of the game: `src.ai.core.fork.fork(built.game)`, then the call; it returned success, raised nothing and made the change it should (a card left the hand, a resource fell). SCP, Clankers, Depths, Finance and Minecraft use this form for some or all of their moves; the brief lists the calls. Cats has neither a list nor a refusing function, so its loader enumerates the server's own rule (`PUZ-cats.md`).

Where the list cannot express a field of a pattern (a spell's target in Hearthstone or MTG today, for example), the brief names the check that can, or the position names in `after` the unit that adds it.

## The test: `tests/ai/<game>/test_puzzles.py`

Each of these is a test function (parametrized by position id where it says so):

1. **Shape.** The file parses; `schema` is 1; `game` is the directory's name; at least 12 positions; ids unique and of the form `<game>-...`; every required key present; `class`, `seat`, `decision`, `source.note` take allowed values; every pattern key is known (common or listed by the brief); every `after` id appears in `docs/draft-door/PLAN.md`; every `guarded` names a file that exists and a `def` of that name in it.
2. **Citations** (per position). The note file's line `source.line` contains `source.quote` (whitespace collapsed). A `blunder` line lies inside the play note's section from the heading `## What the bot did that a person would find stupid or unfair` to the end of the file. A `play_well` line lies inside the reader's note from its `## 2.` heading to its `## 3.` heading. Find both ranges by the headings, not by fixed numbers.
3. **Every blunder bullet is accounted for.** A constant `BLUNDER_LINES` in the test holds the bullet lines the game's brief lists. Each is the `source.line` of at least one `blunder` position, or a `not_positions` line with a non-empty `why`.
4. **Builds** (per position). `build` succeeds and the invariants hold.
5. **Deterministic.** Two builds of the same position give the same `src.ai.core.fork.state_digest` (it renumbers ids) and the same `seat_view`.
6. **Expected action is legal** (per position with `expect`). Every `expect` pattern matches at least one action in `legal_now`. A position with `after` whose pattern matches nothing is `xfail(strict=False, reason="needs <units>")`; the unit that makes it legal will see it turn to xpassed and name that in its own report.
7. **Avoided actions are real** (per position with `avoid`). Without `guarded`: every `avoid` pattern matches at least one action in `legal_now`. With `guarded`: none does. Either way, at least one action in `legal_now` matches no `avoid` pattern.
8. **Twins.** The positions of a group have equal `seat_view`s and differ in at least one zone the seat cannot see.
9. **The checks bite** (planted faults, made on copies in memory): removing the expected source card from the seat's hand or board makes check 6 fail for that position; changing one word of a quote makes check 2 fail; duplicating an id makes check 1 fail; adding a card that the seat's deck does not hold makes `build` raise.

Put the checks in functions the tests call, so check 9 can call them on mutated copies.

## Proofs every PUZ unit gives

Run from your worktree root with `PYTHONPATH=.`. Give each command and the last lines of its output.

1. `python3 -m pytest -q -p no:cacheprovider -rxX tests/ai/<game>/test_puzzles.py` passes. Each xfail names its `after` units. Run it twice; the outcomes are the same.
2. The position table and the bullet table of the "Return" list below, produced by a small script over `load_positions()` and `legal_now`, not typed by hand.
3. `git diff --stat <base> -- src frontend scripts tests/ai/core tests/conftest.py pytest.ini` prints nothing.
4. **suite_diff** (PLAN §2.1): the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The coordinator gives you the base files, made at the wave-2 base; the run's prompt names their paths. The only differences allowed are your new test ids under `tests.ai.<game>`, each passed or xfailed as check 6 says. Rerun any other differing id twice at the base and twice at your head; one that changes between runs of one commit is flaky, is listed, and does not count.

**Recordings.** A PUZ unit changes no game, so no recording changes (PLAN §4.2). If `tests/server/test_client_state_snapshots.py` or `tests/test_depths_event_log_unchanged.py` differs at your head, something is wrong: find it before you report.

## How a consuming bot unit uses the file

- It builds each position with `build` and asks its bot through its port. It writes the mapping from its port's `Action` to the normalized action, and runs check "How a bot passes a position" above.
- It runs every position whose `after` units have landed, and lists the ones it skipped.
- It may move `legal_now` onto its `port.legal` once the port exists. It does not change a position's `expect` or `avoid` to make its bot pass. A position it believes wrong is changed only with a reason from the notes or the rules, named in its report, so the coordinator can check that the file was not fitted to the bot.

## Return (every PUZ unit, on top of its brief's list)

- The commit hashes in order, one line each.
- Files changed, with lines added and removed.
- Each proof: the command and the last lines of its output.
- The position table: id, class, source line, decision, `after`, `guarded`, `twin`, and for each pattern whether a legal action matched it at your head.
- The bullet table: every play-note bullet line the brief lists, with the position ids that cover it or the `not_positions` reason.
- Every position the brief proposed that you left out or changed, and why.
- Breaks you met that belong to another unit, one line each, with the unit PLAN §3.1 or §4.8 gives them.
- Anything in this file or your brief that you found false at `2ecfae5aa`, with the right file and line.
