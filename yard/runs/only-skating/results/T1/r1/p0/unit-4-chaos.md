# T1 r1 p0, unit-4-chaos: the `chaos` reader

Stage T1 (research) of `only-skating`, round 1, unit `chaos` of the architect's plan. Lane: words, at `4f39e6467`
plus the round's uncommitted work. All paths are from the repository's root.

## What was done

- Wrote `docs/yard/only-skating/research/chaos.md` (shape A): findings; D4 (power now, pay later: ten game rows and
  Ghost Rider); D4g (seven traditions of dark powers that sell power); D4f (eleven tales and games where a feat
  meets the bargain); D5 (five tropes on the dark side); the catalogues; seven copy checks; three frames; ten
  questions; Not reached; 69 references.
- Wrote `docs/yard/only-skating/research/belongs/chaos.json`: 65 rows. Name rows only for the works this unit holds
  (Hades, The Binding of Isaac, Risk of Rain, Dead Cells, Diablo, Darkest Dungeon, The Devil Went Down to Georgia,
  Moorcock, Ghost Rider). Mechanic rows only for Slay the Spire, Balatro and Monster Train, which `genre` holds.
  29 rows for Warhammer 40,000's Chaos side, under `a board game (Warhammer 40,000)`.
- No titles file. `titles.py fill` on four saved catalogue pages wrote 34 titles. Every one was a line of a page's
  source list and none was a catalogue name (section 6 of `chaos.md`).
- Checks, run in the lane's checkout:
  - `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research docs/yard/only-skating/research/chaos.md`:
    exit 0, nothing listed (78 blocks, 190 citations).
  - The same file under a mock research.md that holds the architect's reader table, in scratch, with `--repo` set
    to the lane: exit 0.
  - `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/only-skating/research`: exit 0 (4 files, 208 rows).
  - Lint of my file alone with `own.txt`, in scratch: exit 0.
- No picture was fetched. No Games Workshop page, Warhammer 40,000 game or Astartes frame was saved, except the
  wiki's catalogue pages, which were saved as text for `titles.py`.

## Hand-off to the join

### Findings
- **The price is in another currency, and most games charge it at once.** Six of ten game rows charge at the gift
  and for the whole run. Two let the cost build to a threshold (Darkest Dungeon, Monster Train). Dead Cells holds the
  cost until a feat. Hades charges first and pays the gift after, the opposite of LN262 (`chaos.md` section 1,
  first finding; section 2).
- **Unseen costs are the ones players fight.** Three prices are hidden: Slay the Spire's Golden Idol trap, Isaac's
  lost angel rooms and Diablo's random shrines. Darkest Dungeon's players asked to see its hidden stall counter
  (section 1, second finding).
- **In folk the seller judges the feat and concedes.** Five of the seven folk and song rows are judged by the
  seller, as LN264's dark gods do with the 720 (section 4).
- **Lifting a cost is common; winning a prize is rare.** Dead Cells' "Absolution" is held by 68.3% of its Steam
  owners; its no-hit boss achievements by 2.1% to 19.9%. Slay the Spire's makers accept an overpowered combo when it
  is "rare and difficult to pull off" (section 1, fourth finding; R28; `spire-economy.md` section 9).
- **The four gods are Games Workshop's.** Four gods, each with a domain, a sacred number (8, 7, 9, 6) and colours,
  is Games Workshop's own structure. The public domain offers four riders with four colours and domains, and seven
  sins each with a prince of Hell (section 3).
- **Warhammer took its Chaos from Moorcock.** Its makers say so. Moorcock drew the eight-arrowed sign, and Lovecraft
  wrote "the Crawling Chaos" in 1920 (section 1, sixth finding; R43, R44, R46, R53).
- **Warhammer's champion already "never ends well".** It ends as a daemon prince or a spawn, and its road starts
  with "a spectacular deed of courage". The game's feat must end a debt, not start that road (row chaos-45).
- **Ghost Rider is the nearest work to the theme.** It is a stunt motorcyclist who gives his soul to a devil
  (chaos-28 to chaos-31).
- **"The Dark Gods" is also the setting's own name for its Chaos Gods.** The owner's phrase stays in `own.txt`.

### Copy checks
- Hades: Chaos's boons, a Curse first and then a Blessing (chaos-2).
- The Binding of Isaac: Rebirth: items paid in heart containers; angel rooms lost (chaos-5).
- Dead Cells: any hit kills until ten kills (chaos-11).
- Warhammer 40,000 (its Chaos): the standing check for the dark side (chaos-44).
- Ghost Rider: a stunt rider who sells his soul (chaos-30).
- Elric of Melniboné: a champion bound to a Lord of Chaos by a soul-fed sword (chaos-26).
- Monster Train: Pact Shards (chaos-37).

### Frames
- F-chaos-1, F-chaos-2, F-chaos-3.

### Questions
- Q-chaos-1 (LN262; T2, T3): what the dark gods sell, and in what form.
- Q-chaos-2 (LN262; T3): when the cost comes due, and how it shows.
- Q-chaos-3 (LN263, LN264; T3): what the feat is in a card game, and how often it lands.
- Q-chaos-4 (LN263; T3): whether a feat skips one cost, the next one, or all of them.
- Q-chaos-5 (LN264; T2): what the dark gods sound like.
- Q-chaos-6 (LN262, LN269, LN273; T2): one party or several, and on what split.
- Q-chaos-7 (LN262; T2, T4): whether the debt shows on the skater, and whether it can end a run.
- Q-chaos-8 (LN269, LN273, LN274; T2, A3): which dark-side tropes the game carries, and how each reads at a glance.
- Q-chaos-9 (LN262; T3, A3): whether the bargain sits on the map or in a fight.
- Q-chaos-10 (LN262, LN263; T3): whether power makes the world harder or the skater weaker.

### Kept words
- `chaos` (chaos-38): LN274 reads the theme's Chaos as Warhammer 40,000's, and the dark gods need a name of the
  game's own. A game of the grim far future that calls its dark power "Chaos" takes that name, so the word is tied
  to its work here. This is decision C1.
- `bloodthirster` (chaos-46): the name of Games Workshop's greater daemon of its blood god. In a game with dark gods,
  a creature with this name is that daemon.

### Saved lists
- The Warhammer 40k Wiki, "List of Chaos Space Marine Warbands": the unit's scratch, `pages/`. titles.py fill read it
  and wrote 12 source lines, no names. The page holds 269 warband names in its table.
- The Warhammer 40k Wiki, "Pictorial List of Traitor Legions & Renegade Space Marine Warbands (A-L)" and "(M-Z)":
  the unit's scratch, `pages/`. fill read them and wrote 11 source lines, no names.
- The Warhammer 40k Wiki, "Greater Daemon" and "Lesser Daemon": the unit's scratch, `pages/`. fill read them and
  wrote 5 source lines, no names.
- The Warhammer 40k Wiki, "Chaos Titans (List)": the unit's scratch, `pages/`. fill read it and wrote 6 source
  lines, no names. The page holds 45 Titan names.
- `pnpm yard stage scratch T1 --game only-skating --round r1 --part p0 --seat unit-4-chaos` prints the scratch
  folder. The fill output is in its `titles-try/`.

### For later stages
- T2: name, count and draw the dark gods and their followers in the game's own way. None of the four gods, their
  numbers, colours, marks or star, and no champion's road (chaos-38 to chaos-65). The line "consequences are for
  other people" stays as the owner gave it.
- T3: charge the cost after the gift and show it before it lands. Make the 720 rare and hard, because the
  references allow an overpowered payoff only on those terms.
- T4: give the dark side's cards their own cue for the debt. Do not use Warhammer's mutation gifts or Ghost Rider's
  flaming skull.
- T6: draw the four tropes from their public-domain cues (sections 3 and 5). Use no Games Workshop daemon, marine or
  star design.
- A3: the dark side has five tropes. Section 5 gives each one's cues and a want to seed it.

### Not reached
- The makers' reasons for Hades' Chaos boons, Isaac's devil deals and Dead Cells' curses. Tried web search, then the
  wikis and Supergiant's patch-note blog. None gave a reason.
- Risk of Rain 2's pre-release description of lunar items. Tried the news page, which moved; its new site answered
  403. Read the Steam news API instead.
- The Darkest Dungeon design article. It was read through a fetch tool's quoted extracts, not as the whole page.
- Wikipedia's "Black knight". Its raw page redirects to itself. Read "Fallen angel" instead.

### Asks filed
- None. The catalogue gap is `T1-titles-table`, which the architect filed.

## Decisions

- **C1. `chaos` is a match string on Warhammer 40,000's Chaos row (chaos-38), as a kept word.**
  - Alternative: match only "chaos undivided" and "ruinous powers".
  - Evidence: LN274 lists the theme's Chaos among names that belong to others. The game must name its dark power
    itself. Without the bare word, a later stage could call the power "Chaos" and pass every check. Warhammer's own
    makers say they took the word from Moorcock (R43, R44).
  - Overrule: remove "chaos" from chaos-38's match list and from the join's kept set.
- **C2. `bloodthirster` is a kept word (chaos-46).**
  - Alternative: match only the plural "bloodthirsters".
  - Evidence: the wiki names the daemon in the singular (R39).
  - Overrule: drop it from the row.
- **C3. No titles file.**
  - Alternative: titles written by hand from the saved tables.
  - Evidence: fill wrote only source lines (section 6), and B5.18 bars doing by hand what the harness should do.
  - Overrule: answer `T1-titles-table`, then fill from the saved pages.
- **C4. This unit holds Ghost Rider's rows (chaos-28 to chaos-31).**
  - Alternative: leave the work to `skate`, which comes first in `units` order, if it reads the work.
  - Evidence: it is the nearest work to a stunt performer who takes a devil's power. It was read here for D4 and the
    copy checks.
  - Overrule: the join moves the rows if `skate` also wrote them.
- **C5. The "how often" figures are the share of a game's Steam owners who hold an achievement.**
  - Alternative: no figure.
  - Evidence: no source counts how often players lift a curse or take a deal. The achievements are the only
    population found. The file calls them a direction, not a rate of play.
  - Overrule: drop the column's figures.

## Open

- The setting's full Chaos catalogues are off the titles lists: 269 warband names, 45 Titans, and the daemons.
  These wait on `T1-titles-table`. Only the best-known names are belongs rows, chaos-52 to chaos-58.
- No makers' reason was found for Hades, Isaac, Dead Cells, Diablo or Balatro. Their numbers stand as directions only.
