# T2 r1 p0, draft-2: report

The story is at `docs/yard/pelagic/story/draft-2.md` in the gameplay lane, uncommitted. No code changed.

## The draft in short

- **Frame.** F-deep-2 (research.md 4.3), played straight. No late note or research line gives a seat its frame, so
  draft-2 takes the second.
- **Hook.** A storm has torn you apart and thrown you up into the sunlight, and you have to fight your way back down
  to the dark, growing back a piece at a time.
- **Title.** *Pelagic* (LN2001). *Every Light Is Hungry* and *The Long Sink* were also searched. Both are free, and
  neither is taken.
- **The player.** A siphonophore colony that speaks as "we". The deck is the colony growing back. The starter is what
  the storm left.
- **Villain.** The Duchess, a blanket octopus who wears the colony's torn stingers. She is met at `a1.midpoint`. She
  is Act 3's boss and the run's carried object (default 11).
- **Cast.**
  - Speck, a larval fish. She is a young anglerfish, and that is the turn at `a3.opening`.
  - Pinch, a cleaner shrimp. She is the shop in every act.
  - Old Dregs, a vampire squid. He sits in still water from Act 2.
- **Bosses.** Old Gullet, a leatherback turtle, swallowed Speck. Redbeak, the biggest of the reds, a squid pack, holds
  the bottom of the dim. The Duchess holds Old Dregs.
- **Acts.** Bright Water, Dim Water and Unlit Water: three depths, each named for how much light is left.
- **Kinds of mana.** Sun, Drift, Vent and Glow. There are four, the deep's foods. None is mapped to a Magic colour.
- **Run page.** The water below: every stop is drawn as what is there, and threads of falling snow show the ways open.
- **Pools.** Fifteen pieces in Act 1, thirteen in Act 2, eleven in Act 3. Each act has one follow-up elite. Stirs give
  2 or 3 options, and none hands over a card for nothing (LN2015).
- **Screen list.** All 15 reference rows and all 24 Arena rows are marked (section 10). Every row name matches its
  table exactly.
- **Method defaults.** 4 and 6 are dropped, with reasons. 2, 3, 5, 7, 8, 10, 11 and 12 are taken (section 14).

## Checked

- `python3 -B tools/research/titles.py check --dir ../docs/yard/pelagic/research --json <75 names>`, run from
  `yard/`: no hit on the final names. Earlier hits, now renamed: Boil, False Floor and Snowfall (cards), Smoke (a
  card) and The Dark (a set).
- `python3 -B tools/research/belongs.py check --dir ../docs/yard/pelagic/research ../docs/yard/pelagic/story/draft-2.md --section "11.1 The names this draft proposes"`:
  exit 0. On the whole file it hits only in workshop comparisons (Nauctis, Shandalar, Fathom Reach, the yard's games),
  never in a line or a name. The prose dropped "Beebe" (deep-56) and "MBARI" (deep-78), and Old Dregs's line
  "something from the bottom" was cut as too near house-28.
- `python3 -B tools/research/names.py search --dir <seat scratch>/research --proposed docs/yard/pelagic/story/draft-2.md ...`
  searched 19 names in five sources. The research's own `names/searched.json` is unchanged. Results are in draft
  section 11.2. They changed three names:
  - Dark Water to Unlit Water: two horror films, and a Steam game called *How Deep Is the Dark Water?*
  - Big Red to Redbeak: Clifford, Cornell, and a deep jellyfish's common name.
  - Following the Snow to Where the Snow Goes: the first is a 2023 book's title.
- MusicBrainz answered HTTP 503 for Stretch, The Duchess, Unlit Water (twice), Lightless Water, Following the Snow and
  Where the Snow Goes. The other four sources answered for every name.
- Every research id the draft cites was looked up in research.md, deep.md or belongs/*.json. Three were wrong and
  were fixed: the 76% figure is in finding 9, not 4.1; K4 and the block fork are in 7 and 10.3, not 2.2; the owned
  range is owned-26 to owned-36 and owned-38.
- `pnpm yard check --stage T2 --game pelagic`, from `yard/`: FAIL. The four blocking gates (parity.screen-list,
  story.dates-agree, story.pieces-read-as-intended, story.spine-must) read `yard/games/pelagic/bible/story.ts` and
  `screens.json`, which do not exist yet because the synthesis writes them. The run also wrote the harness's verdict
  file under the lane's shared scratch (`checks/pelagic/verdicts/T2.json`).

## Late notes

LN2001 to LN2040 were read at the start and again before finishing. LN2037 to LN2040 arrived during the run and are
all placed at T4, T6 or T7. Each row is marked taken or not mine in the result.

## Asks

None filed.

## What is open

- Some of the sea's facts are from memory and were not read at a source. They are listed in draft section 6.5 as
  directions: the blanket octopus carrying stingers, leatherback throat spines, anglerfish larvae near the surface,
  Humboldt squid flashing, larvacean houses sinking, an alarm jelly's light wheel, and the big red jelly's name. A3
  reads each before building on it.
- MusicBrainz did not answer for six names. When the synthesis writes the game's `names/searched.json`, it searches
  them again.

## What is left

- The synthesis writes `bible/story.ts`, `screens.json`, `names/searched.json` and the voice page's `## Period and
  trade` from the drafts. The draft's section 13 gives the word list.
- T3 owns the fight's rules and the kinds' effects. A3 owns the cards and riders. T6 owns the look of the three
  depths. Section 15 lists these.
- No line has been through the cold read yet.
