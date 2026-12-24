# Playtests

Model players play the game here (bible part 3 section 4, Tier 2). Each
batch is a folder holding the manual its players read and one folder per run.

```
playtests/
  <batch>/
    manual.md          the manual every player in the batch read
    triage.md          pnpm play:triage output: results per player tier, observations by kind
    triage.json
    <run>/
      session.json     seed, difficulty and content hash
      state.json       the current game state
      log.jsonl        one line per action: the command, the action, state hashes before and after, what happened
      rejects.jsonl    commands the game refused (not replayed)
      player.json      who played: runner, model, brief (written by the runner, never the player)
      notes.md         the player's notes
      report.json      the player's report (packages/players/briefs/report.md)
      transcript.jsonl the model's transcript (Codex runs)
      DONE             written when the runner ends; holds why it ended
```

## Running a batch

From `yard/`:

1. Write the batch's manual:

   ```
   pnpm wiki:manual --out playtests/<batch>/manual.md
   ```

2. Start one Codex player per run. Each plays a whole run and stops at the end,
   or after 3 hours:

   ```
   packages/players/bin/codex-player.sh playtests/<batch>/codex-seed-<N> <N>
   ```

   `PLAYER_MODEL`, `PLAYER_EFFORT`, `PLAYER_TIME_LIMIT`, `PLAYER_HARD` and
   `PLAYER_SMOKE_TURNS` change the defaults; the script's header lists them.
   Rerunning on a run folder continues its run.

3. Triage the batch once every run folder holds `DONE`:

   ```
   pnpm play:triage --runs playtests/<batch>
   ```

   Every result comes from replaying the run's log, not from the report. Each
   observation is printed beside the screen the player chose from at the line
   it cites. A run whose log does not replay has its claims quarantined.

## The session driver

A player sees the game only through `pnpm play:session`:

| Command | What it does |
|---|---|
| `new --dir D --seed N [--hard]` | Starts a run in D. |
| `act --dir D [--brief] "c1; c2"` | Applies the commands in order and prints what happened, then the screen. Stops at the first command that is not legal, and after an action that revealed something the later commands could not have seen: the turn ended, the screen changed, a new case began, or a scry revealed a card. |
| `show --dir D [--brief] [--all]` | Prints the screen. `--all` adds the relics with their text, the deck, and the discard and exhausted piles. |
| `replay --dir D [--to LINE]` | Rebuilds the state from the seed and the log, checking every hash, and prints the screen after LINE. Exits 1 on a mismatch. |
| `summary --dir D` | The result so far as JSON, from a replay: HP, deck, relics, and HP lost and turns per encounter. |
| `check --dir D` | Validates `report.json` against the schema and the log. |

## Readings

`playtests/readings/<game>.md` says what the test players found in the build a game hosts, in at most ten plain lines:
what the last change did (told run by run on the same seeds), new foes and what a fight takes by act beside the build
before, the dearest fights and the hard ones that are hardly a fight, how often each player wins and where its runs end, whether choosing cards well pays and a card nobody chose
costs anything, how often each kind of deck wins when it is forced (three must), and a card to always take or leave. The
kinds are those the game states in `Game.deckKinds`; where it states none they are guessed from how its cards are marked
or filed, and the page ends by asking for them.
`<game>.json` beside it holds the numbers, and what each run came to by its seed, so the next reading plays none of them
again. A reading advises; nothing waits for it.

A line a reading had no time to ask anew stays, with the build it was read on. Where a build plays as the one before did,
its page stays word for word, lines a person wrote too, under one that says so. So it does where a build was read
for too few runs to say anything of it, which a full machine can do: then the first line names that build, and what broke
in those few runs. To take back what a page says, begin a line on it with `PUT RIGHT`: the next build's page, which is set
beside that one, says it again. A page a person pushes for a build while it is being read is left as it is.

Nobody asks for one. `packages/sim/bin/readings-watch.ts` sees a release move on `main`, plays the build for about 35
minutes, and pushes the page to the trunk. A build that differs only in what is seen or heard is not played: the page gets
a line that it stands for that one too. To read one build by hand:

```
node packages/sim/bin/reading.ts --game <game> --minutes 35 --rows <a folder for its runs> --to <a folder for the page>
```

## Acts, turn by turn

`acts/slow-ahead/` counts what each side of the battleship game gets done: one
command plays a build's own players, books every act, takes each card and part
away in the same fight, turns single choices round, and prints it in tables.

```
node playtests/acts/slow-ahead/acts.mjs <commit> --out <folder>
```

It needs about fifteen minutes on a machine of its own. The head of `acts.mjs`
lists the flags, the head of `ledger.mjs` says what an act is. Its tests run on
a laid build: `SHIP=<build>/yard node --test playtests/acts/slow-ahead/*.test.mjs`
(those of the tables, `tables.test.mjs`, need none). A table that cannot be told of a
new build says so in its place, and the others stand.
What was read from a build stands beside the tool on one page named by its commit.

One captain alone: `door.mjs` begins his matches again from his door, with the
deck, parts, hull and dice that whole runs came to him with (`doors/`, one line
a match), on whatever build is being tuned. Half a minute for 36 matches:

```
node playtests/acts/slow-ahead/door.mjs play <build> playtests/acts/slow-ahead/doors/other-1a08ca6d0.jsonl
```

## Pairs: a list for a game's builders

`packages/sim/bin/pairs.ts` tries every two things a run can own together, on a build, and lists the pairs that do together
what neither does alone: next to nothing is lost however long the fight, the fight is won in a turn or two, health or plays
never run out, or damage grows without end. It is played by quick players that look one turn ahead, against single foes and
bosses. The page says what they cannot see.

```
node packages/sim/bin/pairs.ts --game <game> --out <file>.jsonl --page <file>.md
```

There are two lists. PLAYS ITSELF holds the pairs with which a fixed order, blind to the foe, does as well as thinking, on
boards drawn before anybody knew who would win on them: those are worth a change. ABSURD AND FUN holds the strong pairs with
which there is still something to decide: a strong pair is no fault, and being on that list is no reason to weaken one. Each
line says what the fights cost from the first turn on, and in which acts the starting deck did it. `--tell <file>.jsonl`
prints a fight on those boards that did what the line says and one that did not, turn by turn. The same command with
`--shuffles 1` says how sure a list is.
