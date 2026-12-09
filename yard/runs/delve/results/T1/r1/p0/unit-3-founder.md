# T1 r1 p0, unit-3-founder: the founder's parity table and genre.md's gaps

Lane: words. Paths written: `docs/yard/delve/research/parity.json`, `parity.md` and `genre.md` (all new or
changed in the words lane, uncommitted), plus this report, my notes and one line in `run/asks.jsonl`.

## The gate, part by part

- **Every claim tagged.** `python3 tools/tags.py genre.md parity.md` lists one line: `genre.md:10`, the
  tags legend ("Tags. **read**: a source says it ..."). It defines the tags and claims nothing. I added
  caption tags to the four other blocks it listed in genre.md (section 1's table, section 7's opening,
  section 11's forks, section 12's list) and to parity.md's "How to check".
- **40 references.** That is the `refs` unit's part. This unit adds 37 references to genre.md, R75 to R111.
  `tools/refs.py new` reads all 37 and prints them as entries 460 to 496.
- **The parity table** (DESIGN 2.2, T1 row; DESIGN 6.6). It is done. `parity.json` has 17 rows in shape B.
  Each row has `serves`, `source`, `checked` (page and revision) and `tag`. `parity.md` shows the same rows,
  generated from the JSON. It adds what the table shows and its limits.
- **A population on every reference figure.** Every figure I added states one. The founder's funnel gives
  the site, the platform, the tracked holders and the archive date. The Terraria calibration does the same.
  HowLongToBeat figures give their submissions and the read date. The parity table gives the edition, the
  mode, the difficulty, and the wiki revisions with their read date.

## What was done

**Parity (shape B).** The founder's Java Edition 26.3, survival mode at Normal difficulty, read on
minecraft.wiki through api.php on 2026-12-08. The 17 rows:

- The architect's ten screens of the first hours: starting a world, the world with its bar and meters,
  inventory, crafting table and recipe book, furnace, chest, sleeping and the night, death and respawn, the
  goals screen, the map.
- Its three ladder screens: enchanting, anvil, trading.
- Four rows I added: first-time hints, smithing (the ladder's top step), the closing text and credits, and
  pause and statistics.

No row describes the founder's look (LN7).

**genre.md's "Could not reach" items:**

- Must, the founder's funnel. It is measured for achievement-site members through the Wayback Machine:
  - TrueAchievements, Xbox: 707,020 tracked holders, archived 2025-10-05.
  - TrueTrophies, PS4: 165,400 tracked holders, archived 2026-02-13.
  - Last boss: 26% (Xbox) and 33% (PS4) of first-log players.
  - Calibration: TrueSteamAchievements' Terraria page against Steam's global shares shows that site members
    overstate the far end by 1.24 times.
  - These are in section 3, with the result in "What the arc is" and section 10's A5 line.
- Must, HowLongToBeat. Wikidata's P2816 property gave the ids. The game pages were read for 17 more games.
  Section 3 has a table of 15 games. Four games have fewer than 20 submissions and are listed but not used.
- Must, the 2009 survival posts. The Wayback CDX listing of the founder's blog found five posts from 2009 and
  one from January 2010. They are in sections 1, 5 and 7, and in parity's serves lines.
- May, the Dragon Quest wiki. It answers at `/w/api.php`. Dragon Quest Builders 2's reason for its fights
  is in section 10.
- May, TerraFirmaCraft. Its field guide is in section 4.
- May, Reddit and the lava lists. Neither was reached (see "Still open").

Section 12 is rewritten to list only what is still not reached. The Belongs table has six new rows, and the
Dragon Quest row has one more name.

**Ask filed:** `T1-parity` (to harness), as the architect worded it.

## Hand-off to the join

### Section 8: closed
- "genre: its funnel is unmeasured": measured for the members of two achievement sites, and calibrated against Terraria [counted: genre R98, R99, R100, R32].
- "genre: HowLongToBeat refused search (figures only for the founder and Terraria)": 17 more games' pages read, with ids from Wikidata [read: genre R101, R102].
- "genre: the Dragon Quest wiki API refused": it answers at dragon-quest.org/w/api.php; Dragon Quest Builders 2 read [read: genre R110].
- "genre: the founder's 2009 survival posts were not found": five 2009 posts and one from January 2010 read through the Wayback CDX listing [read: genre R103 to R109].
- "genre: TerraFirmaCraft was not read": its field guide read [read: genre R111].
- "This synthesis: no reader made a parity table for the founder": `parity.json` and `parity.md`, 17 screens [read: genre R75 to R95, R5, R12, R13, R19, R107, R108].

### Section 8: still open
- "The founder's funnel among all its players": tried the live pages of TrueAchievements, TrueTrophies, PSNProfiles and Exophase (403 or a bot check), then Exophase's API (bot check), then the Wayback Machine's availability API (it found the two pages used; Exophase's archived Xbox page holds 103 tracked players and is not used). The browser was not tried: Microsoft's and Sony's own rates show only to a signed-in account.
- "Reddit refused reading": tried www.reddit.com search.json (403), api.reddit.com (403) and old.reddit.com (302 redirect). The browser was not tried: a "may" item, and the stage shares one browser.
- "Two lava-death lists": not tried again; R71 stands in.
- "HowLongToBeat": Infiniminer and Luanti have no HowLongToBeat id on Wikidata. Valheim (9), Hytale (6), Vintage Story (5) and Card Survival (1) have too few submissions.
- "The founder's screens": read on the wiki, not seen in play. Several words at rest are marked "not stated by the source".
- "No survey of long-held memories": unchanged.

### Findings
- finding 15: add "The founder's goal came late. Its maker asked in June 2009 whether survival needed a goal and floated a score or a big evil mob. The first survival test scored kills and gave one life [read: genre R104, R105, R97]. Today half its tracked players reach 100 in-game days, and a quarter to a third beat the last boss [counted: genre R98, R99]."
- finding 11: add "The ladder's top step upgrades the gem-tier item and keeps its enchantments. Its template is found only in the worse place [read: genre R93, R94]. The founder's tracked players fall most after the first diamonds, at the worse place (Xbox 60% to 40% of first-log players, PS4 73% to 55%) [counted: genre R98, R99]."
- finding 9 or 10 (the pack at risk): add "The founder's drops vanish after a while. That rule began in January 2010, partly for the frame rate and 'to encourage picking stuff up', with chests as the safe store [read: genre R108]."
- new: "The founder's screens show prices before you spend, and only one screen points to a goal."
  - Three screens let the player look before spending: the recipe book shows a recipe red when materials are missing, the anvil shows the result and its cost before taking, and the table shows each enchanting offer's price and one of its enchantments [read: genre R80, R90, R89].
  - No screen but the goals screen points to a goal, and that screen sets no order; the closing text returns the player to the same world [read: genre R76, R85, R95].
  - T2 and G2 mark the 17 rows in `parity.md` beside Spire's 15 [read: parity.md; I2].
- new: "The genre's games fall into three lengths."
  - Open survival and building worlds take 26 to 65 hours, roguelikes 21 to 29, and short dig-and-return and card games 5 to 6.5 [counted: genre section 3's table, R25, R101].

### Forks
- K1: the founder's parity table now has a map row of its own. The founder's map is an item the player crafts and fills by walking; it shows the surface only [read: genre R88]. T2 marks it beside Spire's map line.
- K14: the founder puts no clock on screen. The time is read from the sky or from a clock held as an item [read: genre R77, R84].
- K19: the founder's "haul lost" option rests on vanishing drops and a chest at home. Its maker gave the reason [read: genre R108].
- K21: the top tier is an upgrade, not a replacement. Its template is behind the worse place [read: genre R93, R94].

### Belongs to one game
- Phantom; a flying creature that comes after three nights without sleep | (make our own) | read: genre R83
- Totem of Undying | a charm that cancels a death | read: genre R12
- The founder's achievement and advancement names (Taking Inventory, Getting Wood, Benchmarking, Acquire Hardware, DIAMONDS!, Into Fire, The End?, Cover me in debris) | goals named in our own words | read: genre R98, R99
- "Advancement Made!", "Goal Reached!", "Challenge Complete!" | notices in our own words | read: genre R85
- "You Died!" as the death screen's title | a death line of our own | read: genre R12
- Trader rank badges of stone, iron, gold, emerald and diamond | ranks shown in our own way | read: genre R92
- The Children of Hargon (added to the Dragon Quest Builders row) | a villain of our own | read: genre R110

### New references
- genre R75 to R95: minecraft.wiki pages, one per parity screen (Create New World to End Poem), each with its revision. minecraft.wiki/w/<page>.
- genre R96: Template:Version. minecraft.wiki/w/Template:Version.
- genre R97: Java Edition Survival Test. minecraft.wiki/w/Java_Edition_Survival_Test.
- genre R98: TrueAchievements, Minecraft (Xbox), archived 2025-10-05. web.archive.org/web/20251005023643/https://www.trueachievements.com/game/Minecraft/achievements.
- genre R99: TrueTrophies, Minecraft (PS4), archived 2026-02-13. web.archive.org/web/20260213175652/https://www.truetrophies.com/game/Minecraft-PS4/trophies.
- genre R100: TrueSteamAchievements, Terraria, archived 2026-10-13. web.archive.org/web/20261013043005/https://truesteamachievements.com/game/Terraria/achievements.
- genre R101: HowLongToBeat, 17 more games. howlongtobeat.com/game/<id>.
- genre R102: Wikidata P2816. wikidata.org/wiki/Property:P2816.
- genre R103 to R108: the founder's maker's posts of 2009-05-20, 2009-06-14, 2009-08-28, 2009-09-01, 2009-10-23 and 2010-01-03, all archived. web.archive.org/web/<ts>/http://notch.tumblr.com/post/<id>/<slug>.
- genre R109: the Wayback CDX listing of those posts. web.archive.org/cdx/search/cdx?url=notch.tumblr.com/post/*.
- genre R110: Dragon Quest Builders 2, Dragon Quest Wiki. dragon-quest.org/wiki/Dragon_Quest_Builders_2.
- genre R111: TerraFirmaCraft Field Guide v4.2.13. terrafirmacraft.github.io/Field-Guide/en_us/getting_started/.

## Late notes (as last read: LN1 to LN10)

- LN1 taken: this unit's work is a harness stage unit. Section 3 reads the genre's arcs against a three-act
  run of 60 to 90 minutes.
- LN2 not mine: placed at T3. No mechanic is chosen here.
- LN3 not mine: placed at T3. TerraFirmaCraft's knapping, a pattern cut from a grid, is reported as read. It
  is not a typed list.
- LN4 taken: the founder's screens and genre gaps are read for the block-world theme.
- LN5 not mine: Four Dollars' animations.
- LN6 taken: the research was adopted, not repeated. Only the parity table and genre.md's section 8 gaps
  were done.
- LN7 taken: the parity rows name affordances, never the founder's look. Six Belongs rows were added.
- LN8 not mine: T2 writes the story. Section 10 adds one source's reason for fights.
- LN9 not mine: placed at T6.
- LN10 not mine: placed at T3. The smithing row and the funnel are research inputs to the bench draft's
  spike.

## What was done and what is open

**Done:** the founder's parity table (17 rows, JSON and Markdown); the founder's funnel on two platforms,
with a calibration; HowLongToBeat figures for 15 games; the 2009 survival posts; the Dragon Quest wiki and
TerraFirmaCraft; genre.md's sections 1, 3, 4, 5, 7, 10, 11 and 12, its References (R75 to R111) and its
Belongs table; the `T1-parity` ask.

**Open:**
- The founder's funnel for all its players is not measured. The share for all players is inferred from a
  Terraria calibration.
- The parity rows were read on the wiki, not checked in play.
- No check reads a game's own parity table yet (ask `T1-parity`).
- Reddit's first-night threads and the lava-death lists were not reached.
