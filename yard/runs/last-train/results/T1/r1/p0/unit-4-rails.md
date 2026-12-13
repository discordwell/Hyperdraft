# T1 r1 p0, unit-4-rails: the train you run, and the train as a battlefield

Unit `rails` of the architect's plan, stage T1 (research) of `last-train`, round 1. Lane: words
(`yard-trunk-lanes/last-train/words`, head `97191afda`). Written 2026-12-13.

## Paths written

- `docs/yard/last-train/research/rails.md`: the reader (shape A), sections 1 to 11, Not reached, References R1 to R63.
- `docs/yard/last-train/research/belongs/rails.json`: 73 rows (shape B), made by a scratch script from one table.
- This report, and `run/notes/T1-r1p0-unit-4-rails.md`.

## Checks

- `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research docs/yard/last-train/research/rails.md`:
  exit 0, nothing listed (117 blocks, 219 citations, all resolving, path-form citations to delve's `deckbuilders.md`
  included).
- `belongs.py lint` on my file alone with `own.txt` copied beside it: exit 0, 73 rows. On the real folder (house, look,
  order and rails at the time): exit 0, 163 rows.
- No address in either file (grep for `://`, `www.` and common domains).

## How it was read

Every source was fetched by a script into my scratch folder and read there: Steam `appdetails` and `storesearch`,
Wikipedia's API (extracts and search), Fandom and wiki.gg `api.php` wikitext, Wikidata, Open Library and MusicBrainz.
Wikipedia answered 429 under the stage's load; a retry with backoff reached every page. BoardGameGeek refused both its
page (403) and its XML API (401, token now required); Wikipedia answers what this reader takes from Colt Express, so the
browser was not used.

## Hand-off to the join

### Findings
- Turn-based games show which part a foe will hit before it hits, by position: Cobalt Core's red lane, Into the
  Breach's marked tile, Slay the Spire's intents; FTL shows boarders gathering but not where its guns will hit (rails.md
  section 1, section 3) [read R32, R27, R34, R17, R19].
- A stolen piece comes back when the thief is beaten in time: Slay the Spire's Looter (gold) and Bronze Orb (the
  rarest card), Star Realms' destroyed bases (to the discard pile), the 1903 posse, Keaton's engineer [read R34, R36,
  R31, R42, R41].
- The rival-train chase is public domain and holds the Hangman Express's moves: The General (1926, US public domain
  since 1954) drops its trailing car and ties on the track; the 1862 raid took an engine and three boxcars and broke
  the line behind it [read R41, R40].
- Seven train games, counted: adding or upgrading carriages, carrying people, and stops each in 4; upkeep, fuel and a
  pursuer each in 3; fighting from the train in 2 (section 2.2) [counted].
- "Don't stop for anything" has a precedent: Last Train Home's Red Army strikes an idle train; FTL's fleet takes the map
  behind and is drawn one jump ahead [read R2, R23].
- The way ahead changes on a visible clock in seven of section 4's eight games; Marvel Snap's wiki list: 31 of 89
  locations name a turn [counted].
- The Company Town's kinds: summoners that buff (the Collector, Bronze Automaton), a moving boss that sheds parts per
  stage (FTL's Flagship), traction cities (Mortal Engines), and the 1860s "Hell on Wheels" camps that followed the
  railhead [read R35, R36, R22, R43, R62].
- A cow on the line is already an Unrailed! obstacle [read R8].

### Copy checks
- Last Train Home: carriages hold cards that act in a turn-based fight; no crew rosters, no real-time squads (rails-2).
- Sunless Skies: side-on and turn-based, a Western and industrial Hell, the damned as passengers (rails-10).
- FTL: carriages in a line acting in order, hit by place; no room power, crew pathing or fleet map (rails-13).
- Colt Express: no programmed action pile, no roof layer, no Marshal; the player runs the train (rails-16).
- Choo-Choo Charles: the Hangman Express is a train that takes carriages, not a creature with legs and a face (rails-6).

### Frames
- F-rails-1, F-rails-2.

### Questions
- Q-rails-1 (LN219; T3): how a foe shows which carriage it will hit.
- Q-rails-2 (LN220; T3): what losing the rearmost carriage costs; whether a taken carriage comes back.
- Q-rails-3 (LN220; T3): whether the Hangman Express also drops things in the way.
- Q-rails-4 (LN224, LN219; T3): how the way ahead changes within and between fights.
- Q-rails-5 (LN220; T3): what the Company Town's growing foes ask of a self-acting train.
- Q-rails-6 (LN213, LN224; T3): whether the train pays for standing still.
- Q-rails-7 (LN219; T3): whether a boarded carriage stops working, and what removes a boarder.
- Q-rails-8 (LN213; T2, T3): what picking up the damned gives a run.
- Q-rails-9 (LN220; T2, T3): where the Devil acts from while riding alongside.
- Q-rails-10 (B5.25-kind; T2, T3, T6): which train-game verbs the run shows.
- Q-rails-11 (B5.26-send-up; T2, T6): how the locomotive is drawn to read as no other work's.

### Owner's names
- "The Last Train Out of Hell": no work found in Wikipedia search, Wikidata, Open Library, MusicBrainz or the Steam
  store. Near: "Last Train Outta' Wormtown" (Steam 2318480), "Last Train Home" (Steam 1469610).
- "The Hangman Express" (and "Hangman's Express"): no work found in the same five. Near: "Hell Express" (Steam 3564490,
  unreleased); "Murder on the Hellstromme Express" (a Deadlands module on Steam, 489410).
- "The Company Town": a common noun; titles include Madeline Ashby's novel (2016), a 2016 documentary, a TV pilot,
  Hardy Green's book (2010) and 25 recordings; no Steam game. The Pullman Company housed its sleeping-car workers in a
  company town.

### For later stages
- T2: the plot has free neighbours (The General, the 1862 raid, The Great Train Robbery of 1903); Von Ryan's Express,
  Snowpiercer, Train to Busan and Choo-Choo Charles are not free (belongs rows). "Hell on Wheels" and "Soul Train" are
  the titles a Hell-train pun reaches first.
- T3: telegraph by carriage position; theft-and-return on a clock; a pursuer that punishes stopping; summoner and
  part-shedding bosses (Q-rails-1 to 7).
- T4: no input beyond T3's.
- T6: no face on the smokebox, no spider legs (Q-rails-11); most train games read here fight off the train, so the
  side-on train in a card fight has few direct neighbours.
- A3: none.

### Not reached
- Colt Express on BoardGameGeek: tried the page (403) and the XML API (401, token required); browser not tried, as
  Wikipedia answers the rows taken.
- The Final Station's passengers on a fan wiki: the page tried was 404; store page and Wikipedia answer the row.

### Asks filed
- none

## Done and open

**Done:** rails.md and belongs/rails.json written to the architect's shapes A, B, D4, D4w, D4t, D4b, E, F, G and I;
tags.py and lint clean; late notes read at start, at each notes append and before finishing (LN209 to LN225, no new
rows).

**Open:** the join (research.md, the merged copy-check table, section 4.4's name check against every belongs file).
Match strings from other units' files could collide with mine once all units land; lint was clean against house, look
and order at my last run.
