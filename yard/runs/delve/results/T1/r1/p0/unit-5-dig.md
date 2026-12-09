# T1 r1 p0, unit-5-dig: the crafting, building and digging reader

Stage T1 (research) of `delve`, round 1, unit `dig` of the architect's contract. Lane: words
(`yard-trunk-lanes/words`). One path written: `docs/yard/delve/research/craft-build-dig.md`. Notes:
`run/notes/T1-r1p0-unit-5-dig.md`.

## What was done

Every "Must" of the unit is read, and four of its five "May" lines. The new reading is folded into the file
where it belongs: seven new game entries (F21 to F27), three new short findings (7 to 9), two corrected
findings (5, 6), a new fork (7), new rows in the "Close to Four Dollars" table, counts, a rewritten
"Not reached", references R58 to R75 and new "Belongs to one game" rows. F ids and fork numbers 1 to 6 keep
their meaning, because research.md cites "craft F17" and "craft 1" to "craft 5".

| Must | Done | Where |
|---|---|---|
| The seventh licensed tabletop product's crafting rule | Read in the publisher's own preview (Penguin Random House's Look Inside, served by its `ajaxc/get_insight` endpoint), the book's first 19 pages: a printed typed list paid at once at the workshop | F22, R58; finding 5 |
| Turn-based games where things fall (K39) | Snakebird, Jelly no Puzzle, Baba Is You's FALL and its order of operations, plus Puzzle Quest as a turn-based fight on a falling grid | F24 to F27, R67 to R71, R75; finding 8; fork 7 |
| Dome Keeper's dig and defend rules through its wiki's API | wiki.gg's api.php answered this time; four pages read as wikitext, and PC Gamer's review | F14, R61 to R65; findings 6, 7 |
| Deep Rock Galactic's board game digging rules | RulesPal's copy of the rulebook | F23, R66; finding 7 |
| Incan Gold's deck composition | Card counts at R27; values in Diamant's English rules (the same game); bust odds counted exactly | F11, R59, R60; finding 9; Counts |

| May | Done | Where |
|---|---|---|
| Card Survival's rule text | The Card Survival Wiki's blueprint page, through api.php | F6, R73 |
| The Orléans rulebook | The publisher's 2025 Big Box rules, base-game section | F13, R72 |
| The DominionStrategy pages | Not read: api.php and both Wayback copies return the site's bot check, which the site says exists to keep automated readers out, so no browser was used | Not reached |
| Polygon's Stacklands piece; PC Gamer's Loop Hero and Dome Keeper reviews | Both PC Gamer reviews read by plain fetch. Polygon refuses this research tool by the site's own setting, so it was not fetched | F14, F15, R65, R74; Not reached |

No browser was used, so the browser lock was never taken. Fetch order per L55: plain page, then the site's
API or the Wayback availability API.

## The gate, part by part

The gate's words in `graph.ts`: every claim tagged read, counted, inferred or judged; 40 references, with no
stops.

- **Every claim tagged.** `python3 tools/tags.py craft-build-dig.md` lists nothing and exits 0. That covers
  every block outside References and "Belongs to one game", and every citation resolves. The header, the
  games' frame line, Forks, Counts and Not reached got tagged captions, because the tool listed them untagged
  on the file as it stood before this round.
- **40 references.** This file adds 18 outside sources (R58 to R75). research.md does not name them yet. `tools/refs.py check` says so for R56 to R75. R56 and R57 are research.md's
  "added A10, A11" under another name. The join's `refs.py new` takes them in. This run has stops (1, 2, 3).
- **Population on every figure added (DESIGN 3.4).** Incan Gold: Diamant's printed deck, round 1, no artifact,
  a lone explorer, exact enumeration, and 200,000 shuffles with seed 7 for the policy figure. Dome Keeper: the
  game code the wiki's Relic Hunt page quotes, version not stated, on Normal. The run lengths are one reviewer's
  runs at release. Loop Hero: one reviewer's 40 hours. RPG: the 2025 first edition's preview pages.

## Defects

No code was written to the repository, and no defect in the repository was found. The counts were made by two
throwaway scripts in the scratchpad, `incan.py` (exact enumeration) and `incan_policy.py` (simulation). The
file's Counts section states their method.

## Hand-off to the join

### Section 8: closed
- "The role-playing game's crafting rules are not on its wiki page, and its book was not read": the
  publisher's preview of the book's first 19 pages. Crafting is a printed typed list paid at once at the
  workshop. Pickaxe tiers roll more dice and keep the best. Key items are gates. A lost battle restarts the
  hero with the inventory intact [read: craft R58].
- "No turn-based game with gravity was found; the four read are real time or physical": Snakebird, Jelly no
  Puzzle, Baba Is You (FALL resolves within the turn, after movement and again after status) and Puzzle Quest (a
  turn-based fight; tiles above a match fall, and the refill is random) [read: craft R67, R68, R69, R70, R71].
- craft: "wiki.gg's API refused ... Dome Keeper": its api.php answered [read: craft R61 to R64].
- craft: "PC Gamer's Loop Hero and Dome Keeper reviews came back empty": both were read [read: craft R65, R74].
- craft: "The Orléans rulebook PDF was refused": the publisher's 2025 Big Box rules were read [read: craft R72].
- craft: "Deep Rock Galactic's board game digging rules, Incan Gold's deck composition and Card Survival's rule
  text were not read": all three were read [read: craft R66; craft R27, R59, R60; craft R73].

### Section 8: still open
- "The DominionStrategy wiki answers with a bot check": tried the page's api.php, then the Wayback
  availability API (copies of Mine, 2026-10-26, and Remodel, 2026-04-15). Every one returns the Anubis bot
  check. No browser was used, because the site states the check exists to keep automated readers out.
- "Polygon's Stacklands piece": this research tool refuses polygon.com by the site's own setting, so it was
  not fetched, through an archive or a browser. Sports Illustrated's review (410 Gone) was not retried.
- The role-playing game's Mining Table and adventure pages: tried the publisher's preview (it ends at page 19)
  and its rules-sheet PDF, which a search result names. The PDF returns 404, and the Wayback Machine holds no
  copy.
- Backpack Hero's combat energy rule: not retried here. This round's contract gives it to `deckbuilders.md`.
- The Deep Rock Galactic pickaxe die's faces: the rulebook shows them only as a picture, so its hit odds are
  not counted.

### Findings
- finding 1, first bullet: replace "Six of the seven were read ... three pay it at once" with: all seven
  crafting products were read. All seven craft by paying a printed list of typed inputs. Three fill it across
  turns and four pay it at once. The role-playing game's workshop pays it at once: an iron sword costs 1 wood
  and 2 iron, iron armour 4 iron [read: craft R47, R49, R51, R42, R45, R58; added A10]. Drop "its wiki page
  gives no rule", and keep A11 only for the book's existence.
- finding 9, "threat scaled by what the player holds (Dome Keeper's run weight ...)": the wiki's two pages
  disagree on when a resource counts. The Relic Hunt page says "regardless of depositing". Technical Terms
  counts each piece processed in the dome [read: craft R62, R61]. Each iron adds 0.6, a water 1.2 and a cobalt
  2.2. On Normal, 20 iron weigh as much as one more cycle [counted: craft, the quoted code].
- finding 10: add Incan Gold. Each hazard kind on the table raises the next card's chance to end the round,
  to 2s/r. A lone explorer's fixed stops from four to seven cards all bank within 12% of the best (six cards,
  16.8). Reading the hazards adds 3.5% [counted: craft F11, Diamant's deck, round 1, no artifact]. That gives
  a wide window of close choices, the opposite of Quacks.
- §2.5 and finding 6 (the clock): Dome Keeper's countdown bar is an upgrade bought for 2 iron. With the bar, a
  beep sounds as it empties, and a further upgrade moves the beep earlier. The health meter is bought too
  [read: craft R64, R65]. So the game's own default is a clock with no bar on screen.
- §2.4 or §2.9: Dome Keeper's tiles harden with depth and pattern. Any tile can be damaged, but slowly, which
  makes a soft gate. Bedrock yields only to one tool [read: craft R62]. The role-playing game gates by key
  item (torch, bucket, boat) and by the diamond pickaxe for obsidian [read: craft R58]. Both bear on K21.
- §2.12, closest games and pitfalls: add the four turn-based games above. A fall resolved inside the move that
  caused it, in a stated order and with nothing random, reads as the player's own result. A random refill on a
  shared board (Puzzle Quest) can hand the other side a match and an extra turn [inferred: craft F24 to F27].
  Baba Is You lands a falling stack one object at a time, in update order, so an engine needs a stated order
  [read: craft R67].
- new: **What is dug can raise what comes.** Dome Keeper weighs each wave by the resources taken, on top of a
  cycle term [read: craft R61, R62]. In the Deep Rock Galactic board game, a wall dug into a hidden cave
  reveals its creatures, and a taken egg rolls for new ones at every open tunnel [read: craft R66]. Both bill
  later and never take the haul back, the shape L62 allows [inferred: craft, from R55]. This shape is the
  ore seam whose "noise brings arrivals" in late note LN10's bench draft [inferred].
- new: **One action's hits split between digging and fighting.** One Deep Rock Galactic pickaxe roll gives hits
  for a mineral, a wall, a stalagmite, a token or 1 damage, in any mix. A turn has 3 actions and then an event
  card [read: craft R66]. That is a turn-game precedent for digging in the fight (K10) [inferred].
- new (for T2's world): **The last fight need not be the last risk.** Once Dome Keeper's relic is home, a
  fallen dome still wins the run [read: craft R62].

### Forks
- K10: a turn-game precedent now exists for digging in the fight, as one use of an action's hits (the Deep Rock
  Galactic board game) [read: craft R66].
- K19: add an option. A take that makes the next arrivals heavier, scaled by what was dug (Dome Keeper's wave
  weight, Deep Rock Galactic's eggs), never by taking the haul [read: craft R61, R62, R66]. Incan Gold shows a
  blind draw with a public, stepped risk [counted: craft F11].
- K21: Dome Keeper's hardness is a soft gate (any tile, slowly). The role-playing game's gates are hard (key
  items, the diamond pickaxe) [read: craft R62, R58].
- K39: the options are now drawn from turn games. Falls resolved inside the move in a stated order (the
  puzzles), or a random refill that can serve the enemy (Puzzle Quest). Add a second measure: a count of
  falls the player could not foresee from the screen [judged: craft fork 7].

### Belongs to one game
- The Temple of the Charged Creeper | a ruin of our own | judged
- Tacora Cave (Diamant) | stay, leave | read: craft R59
- Drillbert; the Hostile Proximity Meter (Dome Keeper) | the digger; a warning | read: craft R64
- Glyphid, Aquarq, M.U.L.E. (Deep Rock Galactic; Molly, Bosco, Morkite, Nitra and "Rock and Stone" are already listed) | our own creatures, ores, pack beast | read: craft R66
- Gear wheel as technology (Orléans) | a permanent fitting | read: craft R72
- Time Points; the Blueprint menu (Card Survival) | hours, plans | read: craft R73
- The snake-bird that falls (Snakebird) | a creature of our own | read: craft R69
- Rules made of word tiles pushed into lines, X IS Y; Baba (Baba Is You) | rule text of our own | read: craft R75
- Jellies that merge by colour (Jelly no Puzzle) | a material of our own | read: craft R70
- Skull tiles that strike; coloured gems that pay for spells on a match-three grid (Puzzle Quest) | a fall rule of our own | read: craft R71

### New references
- craft R58: Minecraft: Roll for Adventure: The Temple of the Charged Creeper, the publisher's preview of the book's first 19 pages. https://www.penguinrandomhouse.com/books/742643/minecraft-roll-for-adventure-the-temple-of-the-charged-creeper-by-matt-and-marty-forbeck/
- craft R59: Diamant rulebook, English (Iello). https://iellogames.com/wp-content/uploads/2016/10/Diamant_Rulebook_EN_V1_Light.pdf
- craft R60: Incan Gold game help (Board Game Arena). https://en.doc.boardgamearena.com/Gamehelpincangold
- craft R61: Dome Keeper wiki: Technical Terms. https://domekeeper.wiki.gg/wiki/Technical_Terms
- craft R62: Dome Keeper wiki: Relic Hunt. https://domekeeper.wiki.gg/wiki/Relic_Hunt
- craft R63: Dome Keeper wiki: Minerals. https://domekeeper.wiki.gg/wiki/Minerals
- craft R64: Dome Keeper wiki: General Upgrades. https://domekeeper.wiki.gg/wiki/General_Upgrades
- craft R65: Jon Bailes: Dome Keeper review (PC Gamer, 2022). https://www.pcgamer.com/dome-keeper-review/
- craft R66: Deep Rock Galactic: The Board Game rulebook (RulesPal). https://rulespal.com/deep-rock-galactic/rulebook
- craft R67: Baba Is You wiki: FALL. https://babaiswiki.fandom.com/wiki/FALL
- craft R68: Baba Is You wiki: Order of Operations. https://babaiswiki.fandom.com/wiki/Order_of_Operations
- craft R69: Snakebird (video game) (Wikipedia). https://en.wikipedia.org/wiki/Snakebird_(video_game)
- craft R70: Dora: Jelly no Puzzle (JayIsGames, 2013). https://games.jayisgames.com/review/jelly-no-puzzle.php
- craft R71: Puzzle Quest: Challenge of the Warlords (Wikipedia). https://en.wikipedia.org/wiki/Puzzle_Quest:_Challenge_of_the_Warlords
- craft R72: Orléans Big Box rules, English (dlp games, 2025). https://cdn02.plentyone.com/9gjbo7zbn9p8/frontend/Spiele/Orleans_BigBox/OrleansBB_Regeln_EN_WEB_klein_2026_2.pdf
- craft R73: Card Survival Wiki: Blueprints & Improvements. https://cardsurvival.fandom.com/wiki/Blueprints_%26_Improvements
- craft R74: Evan Lahti: Loop Hero review (PC Gamer, 2021). https://www.pcgamer.com/loop-hero-review/
- craft R75: Baba Is You (Wikipedia). https://en.wikipedia.org/wiki/Baba_Is_You

## What is open

- The DominionStrategy wiki stays unread. The site refuses automated readers, and the strategy blog stands in.
- Polygon's Stacklands piece stays unread, because the site refuses this tool.
- The role-playing game's Mining Table lies past the preview. The finding 1 sample does not need it.
- Dome Keeper's two wiki pages disagree on whether an unbanked resource adds wave weight. The file states both.
- The Deep Rock Galactic pickaxe die's odds are not counted.
