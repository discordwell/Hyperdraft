# T3 r1 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat ran it and judged nothing.

## The draft

- **Path:** `docs/yard/pelagic/mechanic/draft-codex.md` in the gameplay lane. It is 559 lines and 16,599 words. It
  is not committed: the integrator or the stage's end commits it. Its sections:
  - a title, the scarcity sentence and the defining-mechanic sentence;
  - §1 The table (a round, what a card player will recognise, the kept floor);
  - §2 A whole fight;
  - §3 Sources and the Gang page (the starter, Balance mana, finding another colour);
  - §4 Three ways to grow (three routes, the joins and the share, what the second colour buys);
  - §5 The hunter (the shown foe built first, the deck opponent, how to choose);
  - §6 Down the slope (the page, choices and goods, deeds, who comes to the whale);
  - §7 What the player sees (the counts, the terms);
  - §8 What has to be built (the plan for T4, fit to the contract, search, sizes and asks);
  - §9 The throwaway fight test;
  - §10 Copy checks;
  - The gate.
- **Its two sentences,** word for word from the draft:
  - **Scarcity.** A ready follower can go after the card sinking past the fight, attack the hunter or stay to block,
    and you need the same fish for all three.
  - **Defining mechanic.** Send a follower down after the face-up top card of your deck and the hunter's guard
    follows it out of both battles, leaving the way open above while the two fight for the card below.

## The gate, part by part

No check is registered for this stage. The gate's words are the `T3` line of `yard/harness/graph.ts`. The draft ends
with a section, `The gate`, that answers each part. This list says where each part is answered. It does not say
whether the answer holds.

| Part of the gate | What the draft does, and where |
|---|---|
| The module's contract fits (DESIGN 6.1; `docs/yard/harness/X4-contract.md`) | §8 "Fit to the contract" names a defining module `fall` and a risk module `pressure`, with their state, writes, hook order, one end-turn payload, public events, terms, checks, counts and search. §§1 and 5 settle combat before the engine runs the foe's turn. |
| Three or more growth systems (L9) | §4 multiplies recruitment and selection, practice and keepsakes. §§3 and 6 price them. §9 reads three routes alone, with partners, blank and among random cards. |
| The risk module writes none of the defining module's state (L62) | §8: only `pressure` holds the bill, which it collects from the run's health at the next opening. A public event goes one way, and both defining records stay under the engine's guard. |
| What is judged here | The draft says this is a document review, and that T4 writes the plan, modules and examples and runs `mechanic.contract`. |

## The simulation, as the draft reports it

- **File:** this seat's scratch folder (`pnpm yard stage scratch T3 --game pelagic --round r1 --part p0 --seat
  draft-codex`), `codex-work/sim/fall.mjs`. Its SHA-256 is `dbb6b40921a03ecc35cd90ebd9f15dd675a633738a1ea4105b73ccd5de7f0224`. This
  seat checked that digest against the file on disk. The draft cites the digest's first 16 characters.
- **Command:** from `yard/`, with `seat` set to that scratch folder: `node "$seat/codex-work/sim/fall.mjs" dev
  confirm`. It runs in one worker-lock slot (`withSlots(1, ...)`, `what` = `pelagic T3 draft-codex sim`). It is one
  process and starts no pool.
- **Population (LN315):** the first 48 dev seeds and the first 48 confirm seeds, each crossed with all 36 fight scenes
  in `yard/games/pelagic/bible/story.ts`. That is 1,728 fights per arm per seed set. No frozen seeds.
- **Players, dev / confirm, as §9's table gives them:**

| Player | Win rate | Mean health lost | Blocks per fight |
|---|---|---|---|
| Random | 26.50% / 26.97% | 22.89 / 22.92 | 2.61 / 2.69 |
| Greedy | 63.72% / 63.31% | 17.94 / 18.04 | 2.73 / 2.73 |
| Search | 69.97% / 69.91% | 16.28 / 16.33 | 3.65 / 3.72 |

- The draft gives the search's paired gain over the greedy player as +6.25 / +6.60 points. Its 90% intervals, from
  1,500 resamples of the 48 seed groups, are +5.15 to +7.41 and +5.44 to +7.64. The three players' rows above match
  `codex-work/sim/final.txt`, the run's saved output.
- Codex's last message adds four more results. Each scaler gives zero bonus damage alone. Arranged, the largest
  confirm bonuses are 60, 72 and 72. The searching player paid Pressure 78 times on confirm. A forced wait cut its
  confirm win rate to 45.25%. The route readings (alone, with partners, among random cards) and the slow line are in
  §9.

## The asks it raised

Codex gave four asks in its last message, each a change it sizes under `yard/packages/core`, as LN2057 (b) allows.
This seat filed them in `run/asks.jsonl` word for word, all to the harness:

- `T3-settings` (M): a repeatable basic-source setting between fights (`yard/packages/core/src/mechanic.ts`).
- `T3-weights` (S): a positive reward weight per card from the pack (`yard/packages/core/src/run/rewards.ts`).
- `T3-ways` (M): events with two or three priced choices, including immediate fights and keepsake choices
  (`yard/packages/core/src/content.ts`).
- `T3-page` (M): counted stop placement by row range, scene availability by route history, and a fight in the next
  row opened by a tip (`yard/packages/core/src/run/map.ts`).

Each says to tell the measuring trunk before T4. They serve this draft only, and matter only if the pick takes it.

## The run

- **Model:** `gpt-6.3-astra` at reasoning effort `xhigh`, Codex CLI 0.179.0, as LN2036 says. It is the `codex` block's
  `strongest` in the installed pstack `models.json`. The sandbox was `workspace-write`, rooted at the lane. Network was
  off for commands, because the research is done and nothing needed the web. Approval was set to never. The writable
  roots were this seat's `codex-work` scratch folder and the worker lock's folder.
- **Smoke test** first at low effort with the same flags. It read the run folder, took one worker-lock slot and wrote
  in `codex-work`. Its file was removed.
- **One turn,** thread `01a28efe-b82c-7d33-baaf-d202f6fd14a5`, from 15:49:47Z to 16:31:58Z. It ended on its own with
  exit 0. The exit marker carries the run's own process id. The stream ends with that thread's `turn.completed`. The
  turn ran 99 commands, none with a nonzero exit. It used 15.0 M input tokens (14.6 M cached) and 86.4 k output
  tokens, 32.0 k of them reasoning. The error stream is empty. No follow-up turn was sent.
- **The brief** is in `run/notes/T3-r1p0-draft-codex.md`, word for word, with this machine's folders written as
  placeholders. It states this seat's task: the stage text with this stage's rows and lines and the T3-placed late
  notes (LN2028 to LN2031, LN2041 to LN2043, LN2057), the gate's words, and the simulation's rules (one population,
  dev and confirm seeds, one lock slot). It also holds blind rules and names one file to write.
- **Its outputs** (the brief, the event stream, the error stream, the last message, and the start and exit markers)
  are in this seat's own scratch folder, outside every checkout. They hold machine paths, so they are not in the
  repository.

## What the transcript shows

These are facts read from the event stream. None of them judges the draft.

- **Writes:** in the repository, only `docs/yard/pelagic/mechanic/draft-codex.md`, as one heredoc, then appends, then
  in-place edits by script. Its simulations went to `codex-work/sim/` (six versions of the sim and their outputs).
  The lane's `git status` shows nothing but the untracked `mechanic/` folder. Git ran five times, all read-only
  (`status` four times and `diff` once).
- **Blind:** no command opened, listed or searched another file in `docs/yard/pelagic/mechanic/`, `run/briefs/`,
  `run/notes/`, `run/results/T3/`, `run/verdicts/` or `run/asks.jsonl`, or any other seat's scratch folder.
- **Reads:** worker.md came first. `run/late-notes.md` was read 13 times, the last as its final command, and it then
  held LN2001 to LN2061. It also read the T3 stage texts, `graph.ts`, X4-contract, `core/src/mechanic.ts`, the
  contract check, the research and `reference-mechanic-share.md`. It read the story and the T6 result. It counted the
  lines of six games' mechanic syntheses and read the opening and parts of four (beast, delve, last-train,
  only-skating).
- **Late notes during the run:** LN2058 to LN2061 were added at 16:01Z. The stream's commentary says it then wrote
  the splash trade and the cost of going lower into the draft. It replayed the fights with a counter of bills paid.
  The sim folder keeps the version from before that note (`before-ln2059.mjs`). The draft says every earlier result
  field matched on the replay.
- **Lock and processes:** the worker lock held none of this seat's slots after the run. No Codex or sim process was
  left running. No browser or server was started.
- **Public:** the draft holds no address, hostname, account name or home-folder path.

## Late notes

As `run/late-notes.md` stood at this seat's last read: LN2001 to LN2061. Each row's "how" is Codex's line from its
last message, shortened. This seat differs from Codex on one row. LN2036 is taken here, because this seat ran Codex
as that row says. Codex marked it "not mine".

| Row | | How |
|---|---|---|
| LN2001 | taken | Pelagic is the title. |
| LN2002 | taken | Fighting down through the deep sea drives the run. |
| LN2003 | taken | A card player's sources, creatures and combat, with Pelagic's own words. |
| LN2004 | taken | §3 gives the starter deck. |
| LN2005 | taken | Free basic additions and removals. |
| LN2006 | taken | Balance mana sets the source mix. |
| LN2007 | taken | The button uses T1's mana mathematics. |
| LN2008 | taken | Positive reward weights favour held colours. |
| LN2009 | taken | Touch reaches every control and fact. |
| LN2010 | taken | In-game wiki pages given. |
| LN2011 | taken | §7 gives keywords, popouts and page rules. |
| LN2012 | not mine | The hosted tutorial is W1's. |
| LN2013 | taken | Common makers start each core count from zero. |
| LN2014 | taken | Three cards made to join the colours. |
| LN2015 | taken | Random events with two or three choices and no free card. |
| LN2016 | taken | Each helper shown by itself. |
| LN2017 | taken | An effect that marks everything covers later arrivals. |
| LN2018 | taken | Keeps Pelagic's own picked look. |
| LN2019 | not mine | The King Below's, per LN2022. |
| LN2020 | not mine | The King Below's, per LN2022. |
| LN2021 | not mine | The King Below's, per LN2022. |
| LN2022 | taken | Those three left to their coordinator. |
| LN2023 | taken | §3 covers source totals, colours, small decks and exceptions. |
| LN2024 | taken | Both foe designs use the research. |
| LN2025 | not mine | T1's visual comparison. |
| LN2026 | taken | §10 applies the belongs list. |
| LN2027 | taken | Own mana colours, cards, symbols and frame. |
| LN2028 | taken | §1 says which combat rules are kept and how answers are armed. |
| LN2029 | taken | §5 designs both foes; the shown foe is built first, with the reason. |
| LN2030 | taken | Free editing, one line on screen, and an overrule. |
| LN2031 | taken | Reward weights the tuning owns, always above zero. |
| LN2032 | taken | Terms given to the shared wiki route. |
| LN2033 | not mine | T6's look in code. |
| LN2034 | not mine | T6's look measures. |
| LN2035 | not mine | T7's slice. |
| LN2036 | taken | This seat ran Codex on gpt-6.3-astra at xhigh with `--skip-git-repo-check`, and signed in or out of nothing. |
| LN2037 | not mine | T6's treatment and renders. |
| LN2038 | not mine | T7's renderer. |
| LN2039 | taken | §7 uses the GameTerms fields, as LN2046 corrects them. |
| LN2040 | not mine | The graphics lane's paths. |
| LN2041 | taken | Heat appears from Act 1 and weighs more later. |
| LN2042 | taken | Deeds, the squid's early gain, combat words and the last keepsake answered. |
| LN2043 | taken | Two Unknown stops a page, each with its own window. |
| LN2044 | not mine | Leaving moves are the graphics lane's. |
| LN2045 | taken | Rewards reached by touch, plain gain buttons, shorter scene lines. |
| LN2046 | taken | Terms found by path, one rule a sentence. |
| LN2047 | taken | Keeps the picked look and the story's three depths. |
| LN2048 | not mine | T7's frame time. |
| LN2049 | not mine | T7's flat stage. |
| LN2050 | not mine | G1's hues. |
| LN2051 | not mine | G1's models. |
| LN2052 | taken | §1 names the shell's custom cost slot and the test it needs. |
| LN2053 | taken | The scaffold card is left out of the design. |
| LN2054 | taken | Drift keeps its cluster and trail. |
| LN2055 | taken | This seat's Codex sandbox follows its setting (no browser was needed, so network was off). The draft keeps Heat a colour with `clockWords: []`. |
| LN2056 | taken | Keeps the lime floor, depth and shadows. |
| LN2057 | taken | The Fall is the descent's own rule. The fight is Magic-like, the engine needs are sized, and the floor is kept. |
| LN2058 | taken | §4 gives T5 the Hard colour comparison and the one-card removal test. |
| LN2059 | taken | What the splash gives, what an even mix costs, a paid risk measured, scaler controls. |
| LN2060 | taken | Short card text, keyword explanations kept apart, strength risks named. |
| LN2061 | taken | Both targeting gestures, legal targets marked, the shared wiki, the risk's price shown. |

## Done

- Wrote Codex a brief that states this seat's task.
- Ran it once on the model LN2036 names, after a smoke test.
- Kept what it wrote as the draft, unedited.
- Filed its four asks in `run/asks.jsonl`.

## Open

- The draft is not committed in the lane until the integrator or the stage's end commits it.
- The draft's own open list, worst first, in Codex's words, shortened:
  1. Boss survival and the slow line need whole-run tests. The sim played single fights from 25 health, and many
     paired hard and boss fights ended in death on both sides.
  2. The deck opponent is designed but not simulated.
  3. Whether a splash beats mono and even decks on Hard, and whether one card leads, is untested. The draft names
     Heavy Claw.
  4. Paying Pressure at full price mattered but was rare. It needs testing once wounds carry between fights.
  5. The four core changes, the pool's real shares and the touch preview wait for T4 and later stages.
- The four asks `T3-settings`, `T3-weights`, `T3-ways` and `T3-page` are open with the harness.
