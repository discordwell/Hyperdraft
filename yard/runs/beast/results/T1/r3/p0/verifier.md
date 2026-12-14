# T1 r3 p0, verifier: the research read again

Stage T1 (research) of `beast`, round 3, shape `build`. Lane: words, branch `yard/beast/T1`, head `d90468eb0`, base
`0f4ef5a6b`. Paths are from the repository's root. "The folder" is `docs/yard/beast/research/`. My scratch folder is
the one `pnpm yard stage scratch T1 --game beast --round r3 --part p0 --seat verifier` prints; every fetched page,
copy and log is there.

## Result

The research holds. I re-opened 44 claims across the five new readers at their sources (one table row each, some holding several
quotes), and every one says what its source says. Three visual references measured again from an empty cache give the committed values exactly. My own
count finds no untagged claim in the five readers or in section 10. The names check, the titles list and the
question ids all reproduce. Nothing blocks the stage.

Six findings, none worse than 2. One is a source fault in `counts.md`. Two are small slips in `depth.md`. One is a
figure in `counts.md` that cannot be recounted. Two are breaks that still pass: one in the game's own files and one
in the harness's tools.

## Gate and tools at the head

| Run (from the lane's root unless it says `yard/`) | Exit | Result |
|---|---|---|
| `pnpm yard check --stage T1 --game beast` (in `yard/`) | 0 | `research.tags` pass, examined 2,322 |
| `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research --json` | 0 | 14 files, all five new readers among them; 2,281 blocks, 2,225 citations, 0 listed |
| `belongs.py lint --dir docs/yard/beast/research` | 0 | 12 files, 324 rows |
| `titles.py lint --dir docs/yard/beast/research` | 0 | 10,425 titles |
| `titles.py fill`, from the saved series pages into a scratch copy | 0 | the same bytes as `titles/scp-entries.json` |
| `titles.py check` on section 4.4's 31 names | 1 | 5 hits, all setting words: the Foundation, Site, Safe, Euclid, Special Containment Procedures. "the Beast" is not listed |
| `belongs.py check ... research.md --section "4.4"` | 0 | no hit over 324 rows |
| `pnpm yard check --check research.names-list --game beast` (in `yard/`) | pass | 254 names, 3 title hits (Dead Air, Ram, Ready or Not); 1 belongs hit (`content/fights.ts`, row `house-2`, the base's) |
| `unittest` on `entries/test_entries.py` and `references/test_measure_refs.py` (from the folder) | 0 | 34 and 28 tests |
| `unittest` on `yard/tools/research` | 0 | 47 tests |

## Sources re-opened

Each claim was fetched again today, by the page, the wiki's own API, or the Wayback Machine's copy where the page
refuses, and read against the claim. "Holds" means the source says what the claim says.

| Unit | Claim | Source | Result |
|---|---|---|---|
| depth | Snow is the commonest status; every tribe starts with a Snow card; Resist Snow holds one stack, so Companions take only half a foe's turns | Wildfrost Wiki, Snow; Resist Snow | holds |
| depth | Snowdwellers 89 cards, 10 on Snow; Shademancers 7 of 89; Clunkmasters 7 of 95; Resist Snow on 7 of 62 enemies, 10 of 17 minibosses, 6 of 13 bosses | Wildfrost Wiki, Module:Cards/data, recounted by me | holds, every number |
| depth | Snecko Skull adds 1 to each application (Bouncing Flask 3 or 4, Envenom doubled); Runic Pyramid keeps Catalyst for "the optimal turn"; Awakened One and Time Eater clear debuffs, Donu and Deca carry Artifact | Slay the Spire Wiki (Fandom), Snecko Skull; Catalyst | holds |
| depth | "If you get Dead Branch, all of a sudden your run is likely all about exhausting now"; Corruption "forces you to reevaluate cards" | PC Gamer, 2018-04-25 | holds |
| depth | "multipliers of snow do not work, but you can still snow them" | Chucklefish dev update, 2022-11-09 | holds |
| depth | the enemies were built to challenge different strategies, with no single dominant one | Game Developer, Road to the IGF, 2020-01-22 | holds |
| depth | Stars are kept between turns and not gained by themselves; Divine Destiny gives 7 after V0.111.1 | Slay the Spire Wiki, Slay the Spire 2:Stars; the V0.111.1 notes; the Relics table | holds (the Stars page still shows 6; the notes and the table give 7, as depth says) |
| depth | the share roles of the D1 tables for Poison, Shivs and exhaust | the share count, section 5 | holds, all 57 roles |
| threshold | Magic's poison counters were "mostly all or nothing", so poisoned and corrupted were added; counters cannot be removed; Leeches the one exception, "a severe mistake" | MTG Wiki (Fandom), Corrupted; Poison counter | holds |
| threshold | Morgana's "talking has a better chance of scoring something great"; Savage Shadows refuse above a quarter health in Royal; Down adds 25% damage in Persona 5 | Megami Tensei Wiki, Negotiation; Down | holds |
| threshold | Staggered: resistances Fatal (x2.0) to the Scene's end, refilled next Scene; staggering a target recovers 1 Light | Library of Ruina Wiki (Fandom), Stats | holds |
| threshold | surrender for 3 turns, then Rally with 25% more damage; panic threshold around 25%; sparing often better than killing | Griftlands Wiki, Battle | holds |
| threshold | stress 0 to 200; virtue resets to 40 or 45; heart attack at 200 | Darkest Dungeon Wiki, Stress | holds |
| threshold | Doom kills at the end of the foe's turn if HP is at or below it; ignores Block; Undying Sigil halves the damage of foes at their bar; End of Days | Slay the Spire Wiki, Slay the Spire 2:Doom (wikitext and rendered) | holds |
| threshold | Slay the Spire 2 early access on 2026-03-05 | English Wikipedia, Slay the Spire II | holds |
| waiting | stall conditions (two foes or fewer, one active skill or none), stress after three rounds, reinforcements on the fourth, the option, "nerfed the mechanic repeatedly" | Darkest Dungeon Wiki, Stalling | holds |
| waiting | "the source of much of the stalling and abuse meta"; "toying with monsters is against our philosophy"; the 2015-12-03 cut | Darkest Dungeon Wiki, 19 June 2018 and 3 December 2015 patches | holds |
| waiting | a stun's +50% resist, stacking | Darkest Dungeon Wiki, Stun | holds |
| waiting | "It discourages all tactics other than using direct damage" | Steam Community, app 262060, 2015-12-01 thread | holds |
| waiting | Fatigue limits games' length; a draw at the start of turn 90; the makers' story | Hearthstone Wiki, Fatigue | holds |
| waiting | Starvation "a countermeasure against soft-locking"; the fifth flies; the ninth adds a weight | Inscryption Wiki, Starvation | holds |
| waiting | "starvation is simply mean spirited" | Steam Community, app 1092790, the thread R40 names | holds |
| waiting | no random card made in combat heals since Weekly 44, "to avoid infinite healing" | Slay the Spire Wiki, Reaper | holds |
| waiting | Relentless: combat runs on; it cannot be Rooted | Monster Train Wiki, Status Effects | holds |
| waiting | 16.8 against 6.3 health, about 32 turns, nothing paid for days | beast's synthesis 14.10 at the tag `beast-v0.5` | holds |
| waiting | the rattle 1, 2, 4 bars by class; a day chalked for each bar | `beast-v0.5` `mechanics/pen/tuning.ts`, `client/pen.tsx` | holds |
| counts | "artificial memory barrier"; "drowning in information"; "worse and required more thinking"; "visible at a glance ... streamable" | Rock Paper Shotgun, 2018-02-19 | holds |
| counts | "we would sacrifice cool ideas for the sake of clarity every time"; weapons cut; "You could type out a hundred times" | Game Developer, 2018-03-05 | holds |
| counts | Joker text at most four lines and 20 words; very few tooltips "because I knew what every Joker did" | Game Informer, 2024-03-21 | holds |
| counts | "simplicity and consistency"; the skip-turn button refused as clutter; what counts as a hit | MCV/DEVELOP, 2023-06-27 | holds |
| counts | the days', the pot's and Hype's tooltips as quoted; the tally drawn with at most ten marks; the intro's "ninety-nine days" | `beast-v0.5` `client/pen.tsx`, `client/intro.ts` | holds |
| counts | the first-timer read "Safe" as harmless and met "knocks off" before "rattle" | `yard/runs/beast/results/T7/r7/p0/looker-first-timer.md`, findings 7 and 10 | holds |
| growth | the Witch's six spells, players "tended not to replace them", cut to two; the "equipment problem"; "a static planned set of equipment" | Game Developer, 2018-09-19 | holds |
| growth | "a small sad collection of Estates and Coppers"; "a weak initial deck"; 3 Estates and 7 Coppers | Rio Grande Games, Dominion 2E rulebook, 2021 printing | holds |
| growth | Chapel: "trash any number of cards", the up-to-3 version "horrible", "most powerful ... relative to its cost", "such a rush", "blatant extreme trasher" (2017) | Dominion Strategy Wiki, Chapel, the Wayback copy of 2025-12-03 | holds, dates too |
| growth | removal 75 gold, then 25 more; commons 45 to 55 | Slay the Spire Wiki, The Merchant | holds |
| growth | purge 50, 75, 100, 150, 200, 250; 20% more from Covenant 16; 4 Train Stewards; Deadweight added by rank | Monster Train Wiki, Merchants; Starter Deck; Covenant Ranks | holds |
| growth | the treasure skip "a highly requested option" | Wildfrost Wiki, Version History | holds |
| growth | Ascender's Bane for Parasite in Weekly 17, Neow's removal stopped, Ethereal in Weekly 18 | Slay the Spire Wiki, Ascender's Bane; Weekly Patch 17; Weekly Patch 18 | holds (Weekly 17's own page carries the Neow line) |
| growth | Act I starter Wolf, Opossum, Stoat, Bullfrog | Inscryption Wiki, Starter Deck | holds |
| growth | 69 of 72 non-starter items carry an effect; Scrappy Sword is flavour only | Wildfrost Wiki, Module:Cards/data | holds (4 of 83 items are flavour only: Scrappy Sword and the three named) |
| growth | the 76 commons by bucket, 39, 6, 6, 15, 10 (8) | the lists in growth 2.2, recounted against each card's text | holds |
| growth | shop prices 10, 15, 30; removal 15, rising 5 | `beast-v0.5` `content/index.ts` | holds |
| threshold | 32 kinds; 21 Loud; Day One Hundred quiet; Duck the one card past the nerve | `beast-v0.5` `mechanics/pen/cards.ts`, `KINDS` | holds |

I also recounted every table total from its own rows: depth's D1s from its five D1 tables, counts' D4s for the six
reference fights, growth's 2.2 buckets, and waiting's D3s and its "six of eight". All agree. Section 10's 80 table
rows each come from one reader row, or from the share count's section 2. D4v drops its two wide columns, and D5's
cite cell is rewritten as `growth R..`.

## Measures re-run from an empty cache

`measure_refs.py measure sources.json --only slay-the-spire,jail-cells,lobotomy-corporation -j 1`, with a new empty
cache. It fetched 18 pictures from the store and Commons, with 0 failed and method `6fb7d8d6992a`. Every colour
share, chroma, mean lightness, top band, size and edge share equals `references/references.json`. I ran one process
because the worker lock was full, 8 of 8 slots held by sims.

## Untagged claims, counted myself

I wrote my own counter before I read how `tags.py` splits blocks. It treats a paragraph, a list item or a table row
as a block. A block is tagged when it holds a tag, or when it sits under a caption that holds one.

- **The five new readers: 691 blocks, 0 untagged.** 13 list items sit under a tagged lead paragraph. The two
  "tails" it flags in `waiting.md` (lines 249 and 293) are caption words after `[read]`/`[judged]`, not claims.
- **research.md sections 10.1 to 10.7: 0 untagged.**
- **Outside the gate's reach, by its design:** research.md's head line for round 3 (line 3) and the reader table
  carry no tag. `tags.py` reads research.md in its numbered sections only.

## Names against what belongs to one work

- **This round proposes no name for the game.** I found none in the five readers. They name no real person, company
  or brand of the theme, and they hold no address or home path.
- **Section 4.4's 31 names:** belongs check, no hit over 324 rows; titles check, 5 setting words (above).
- **The 61 new belongs rows:** none holds a match string another row holds. Each work already listed keeps its owner
  string. The new owners are for works round 1 did not list alone.
- **beast v0.5's names:** 3 entry titles and the one belongs hit the base already had, as the integrator reported.

## Breaks

Each break was made on a scratch copy of the folder, and the tool was run on it (`tags.py --repo` set to the lane).

| Break | Turned red? |
|---|---|
| An untagged bullet in the Findings of each of the five readers | yes, each listed |
| A sentence after the last tag in a `depth.md` bullet | yes, untagged tail |
| `[read: depth R999]` in `depth.md`; `[read: format R999]` in `growth.md` | yes, unresolved |
| A host in a `waiting.md` References row; a full address in `threshold.md`'s body | yes, address |
| An untagged bullet in research.md 10.1 | yes |
| `depth`'s row cut from research.md's table, a plant in `depth.md` | yes, by research.md's own `depth R..` citations, now unresolved (`depth.md` drops out of `files`) |
| A path citation with an R id to a missing file | yes, unresolved |
| Belongs: match `beast`, `The Beast`, `the-beast`; a match another owner holds; a mechanic row with a match; a `why` with no tag; a row id of another unit | yes, lint refuses each |
| Titles: a row with no date read; an empty title; `titles.py check "The Cage"` | yes, each |
| `[read: nosuch R14]` in `waiting.md` | **no**: an unknown reader's name falls back to the citing file's own R14 |
| `[read: docs/yard/research/no-such-file.md section 6]` (a path, no R id) | **no** |
| The same match string twice under one owner; a work under a second owner string | **no** (the contract's rule 7 forbids both) |
| `belongs/own.txt` deleted, then a row matching `the beast` | **no**: lint accepts it |
| `titles/` deleted, then `titles.py check "Dead Air"` | **no**: "nothing is asked" |
| A Q id in 10.6 that no reader holds | **no** check exists; the join's grep finds it (ask `T1-questions-answered`, open). Rerun: 58 ids each way, none in one and not the other |

## Findings for the fixer

1. **`counts.md` R1 to R8 cite a decompiled copy of Slay the Spire, named by a GitHub account and repository path**
   (worst 2). The Site cell carries a third party's account name and the copy's path. That is a source named by an
   address, and the Public rule bars account names. The copy is an unlicensed copy of a commercial game's code. Eight
   of the reader's claims rest on it: the first fight's three-page tutorial, the tips' words, the turn banner, Poison's
   green length on the health bar, the exhaust pile's count, Kunai's counter, and the starting health and Energy.
   `tags.py` does not flag it, since the path has no dotted host. Mend it by reading those facts from the game's own
   pages (the Slay the Spire Wiki's Tutorial, Intent, Poison and Kunai pages), or by citing the copy without the
   account and path and saying what it is. Then drop the account name.
2. **Two names in `depth.md` do not match what they name** (worst 1).
   - Q-depth-5 calls v0.5's Fright payer "Never Seen Anything Like It". At the tag `beast-v0.5` its name is "Never
     Seen This Before" (renamed in T7 r6, `mechanics/pen/cards.ts`). The old name comes from the share count's probe
     pack.
   - R28 to R34 name their site "the Slay the Spire 2 Wiki". The pages read are on the Slay the Spire Wiki, under its
     "Slay the Spire 2:" namespace, and the site's own name is "Slay the Spire Wiki". `threshold.md`'s Not reached
     says a separate Slay the Spire 2 wiki refused. A reader who looks for depth's sources there finds the one that
     refused.
3. **`counts.md` section 8: v0.5's "Raised by the player 9 / 15" and "Core-mechanic counts 10 / 14" cannot be
   recounted** (worst 1). D4v has no column for either, unlike D4. From D4v's "What raises it" I get 7 to 11 for the
   starter, depending on whether a rise the foe or the press causes counts. Add the two columns to D4v, or list the
   rows counted.
4. **The names unit's two files are held by nothing** (worst 1). Delete `belongs/own.txt`, and lint accepts
   `the beast` as a match string. Delete `titles/`, and `titles.py check "Dead Air"` passes with "nothing is asked".
   The round added both files with no test. The tools make both optional for any game, so the guard belongs to
   beast. A small test beside `entries/test_entries.py` would do: `own.txt` holds `beast` and `the beast`, and the
   titles list lints with more than 10,000 titles.
5. **Two breaks pass the harness's research tools** (worst 1, the harness's to mend: file an ask). No citation in
   this round hits either: I checked every reader name cited.
   - An unknown reader's short name falls back silently to the citing file's own References. `[read: nosuch R14]` in
     `waiting.md` resolves to waiting's R14. A misspelt reader name would point at the wrong source with no fault
     listed.
   - A path citation with no R id is never checked for its file. Every citation of the share count is such a
     citation, and the share count is not in the lane at this head (it is on the trunk, `cf07609d5`).
   - `belongs.py lint` also accepts a match string held twice by one owner, and one work under two owner strings,
     which the contract's rule 7 forbids. The data has neither today.
6. **research.md 4.4 still says "over the 263 rows of `belongs/`"** (worst 1). It is dated "at the join's last
   commit", which a round 3 reader takes as round 3's join. The folder holds 324 rows, and the 4.4 check over them
   passes, but research.md does not say so. The contract allowed only paths to change in sections 1 to 9 (the
   integrator's D4). One line in the gate section's part 4 would carry the 324-row reading.

## What the round carried and dropped, as I find it

- **Carried:** round 1's eight readers, the entries, the references and sections 1 to 9. The diff against
  `0f4ef5a6b` touches only the tool paths: research.md, `format.md` line 373 and a comment in `entries/entries.py`.
- **Dropped:** beast's copy of the tools, and its 32 tests. The harness's 47 tests cover the same lint, including
  `own.txt`. Only the story stage's `docs/yard/beast/story/draft-2.md` line 957 still names the copy. That file is a
  later stage's.
- **Owner's rows, as the readers keep them:** every one of the 58 questions keeps Hype, the premise, Duck's answer and
  the hundred days as given (LN7). v0.5's tuning holds `hundred: 100`, `hundredDays: "as-given"`.

## Decisions

- **D1. One measure process while the worker lock was full.** The lock showed 8 of 8 slots held by two sims. I
  re-measured 3 references with `-j 1`: one process, 23 s. Alternative: wait for a slot. Evidence: one picture at a
  time is no pool. Overrule: run the re-measure again under a held slot.
- **D2. No asks filed.** This brief lets me write only my report and notes. Finding 5 needs an ask to the harness,
  so the fixer or integrator files it. Alternative: append it to `run/asks.jsonl` myself. Overrule: file
  `T1-cite-resolve` (findings 5a and 5b) and `T1-belongs-owner` (5c).
- **D3. The `counts.md` source is a finding, not a pass.** The tool's address rule does not cover it. But the brief
  counts a reference named by an address as a finding, and the Public rule bars account names. Overrule: accept an
  owner and repository path as a site's name, as "Steam store, app 646570" is accepted.
- **D4. My sample.** 44 claims: 6 to 11 a unit, the six tables recounted, and the v0.5 claims read at the tag. The Steam forum quotes were reached through each forum's own search. I read 2 of the 17
  and did not read the rest.

## Done and open

**Done:**
- Ran the gate, the tools, the game's script tests and the harness's tool tests at the head. All pass.
- Re-opened 44 claims at their sources. All hold. Recounted the readers' tables and section 10's copies.
- Measured 3 references again from an empty cache. The values are identical.
- Counted untagged claims with my own counter: 0 in the five readers and in section 10.
- Checked the names: 4.4, the new belongs rows, the titles list (refilled byte for byte) and v0.5's names.
- Made 30 breaks. 23 turned red. Of the 7 that passed, 6 are findings 4 and 5, and the seventh is the Q-id gap
  already on `T1-questions-answered`.

**Open:**
- Findings 1 to 6, for the fixer.
- Not read again: the other 15 Steam forum quotes, the Persona, Monster Hunter, Honkai and Library of Ruina pool
  counts, and the Scryfall query's 144 cards.
