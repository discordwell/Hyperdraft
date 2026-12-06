# Wiki v2: an independent look (2026-12-06)

Built at 71349ff8: `pnpm wiki:build` (its checks all ok), then the client with
`YARD_ART_OUT=.../final/B-frozen-acts` (wiki-art: 296 pictures, 296 real, 0 stand-ins).
Served dist on 4831; Chromium at 1440x900 and 390x844 (touch). 36 pages shot, plus the flows.
Shots: `packages/client/shots/wiki/look/` (gitignored dir). Nothing in the wiki was changed.

Mechanical sweep, all pages: every `<img>` src exists on disk (3258 tags); no page scrolls sideways at 390;
no console errors or 4xx. Lazy images load on a real scroll (checked at 400 px / 250 ms).

## Defects, worst first

1. **Act 3 boss cases say they pay; the engine pays nothing.** The Long Stair and The Spur (and every boss
   case) print "Pays: 100 gold, a relic and a card, and after an Act 1 or Act 2 boss more besides (rule 101);
   you also heal 5 HP (Hard 3)". Closing the last act's boss wins the run and pays nothing, no heal
   (rule 102; `core/src/run/rewards.ts:209`). On Act 1 and 2 boss pages the same line double counts: "a relic"
   already is rule 101's boss relic, and "more besides" hides the heal of 75% of missing HP and the rare card
   choice. Source `packages/wiki/src/site/pages.ts:426`. wiki:check does not catch it.
   Expected: Act 1/2 boss: "100 gold; heal 5 HP (Hard 3) and 75% of missing HP (Hard 50%); 1 of 3 boss relics;
   1 of 3 rare cards". Act 3 boss: "Wins the run."
2. **Drunk misstated where players read it most.** differ.html #10: "From 3 Drunk ... any card may lose its
   symbols"; glossary Drunk (also every Drunk tooltip): "From 3, ... cards you draw may miss or have dead
   symbols". Dead symbols start at 4 (0% at 3: rule 165, `content-noir/src/economy.ts` deadByDrunk).
   Expected: "From 3, Attack cards you draw may miss; from 4, any card may draw with dead symbols."
3. **Intent chips are unreadable.** On the enemy gallery, every case page and every enemy page the chips
   (hook, fist, knife, shield, arrive, junk, pour...) have no name, no tooltip, no link (`title=""` on harm
   chips), and no legend anywhere (glossary has 0 chips). The gallery's promise "every intent they can show"
   cannot be read at a glance; the Ragpicker's junk chip and the Torpedo's gun chip mean nothing to a new
   player. Expected: each chip carries data-tip with its intent's name and line (as symbols do), and the
   Keywords page gets an "Intent icons" group.
4. **Wrong pictures.** Debtor (enemy page, gallery, every Act 1 boss case) shows the Mugger's figure
   (`char.mugger.idle`); in a fight a Debtor always wears a cast figure (June, Leon, Haller, Stanley or a yard
   man: rule 146, `client/src/assets/cast.ts` CAST_FIGURES). Hale's Shadow shows plain Mayor Hale; the game
   draws it plum-black (51adb1cc). The Runner is the Pickpocket's figure, as in the game, but nothing says so,
   so two gallery tiles look identical. Expected: Debtor shows the yard man and its named variants; Hale's
   Shadow shows its shadow drawing.
5. **People page is incomplete.** Five people are empty circles (The Driver, The Men in the Forms, The Old
   Sandhog, The Trapped Sandhog, The Night Foreman), though the old sandhog is drawn in the game as the Sandhog
   figure and the trapped one is painted into Section Four's plate. Missing outright: Augie (the detective the
   case and enemy pages name, `bust.augie` exists), Ida Pruitt (`bust.ida`, the client of the story) and Leon
   Hatch (`bust.leon`, Night Court, a Debtor's name). Fritz Haller lists only "Fights as Mugger", not his
   Debtor name in the boss. Same-named cases repeat without their act: "The Paddy Wagon, The Paddy Wagon",
   "Rats in the Coal Cellar" x2, "Coffee in the Jungle" x2, "A Truck Off Pier Nine" x2, "Under Crown Hill" x2.
   "1 people".
6. **Names that should be links and are not.** Case pages: "Starts with" (Debtor, The Ragman, Precinct Dick,
   Harlan Dunne ...), its "(rule 146)", and every step's on-fill line ("every Debtor flees, the Ragman's Call
   in a Debt becomes ...") are plain text. Enemy page: "the Ashworth study" (a case) is plain. Manual: the
   card, relic and enemy tables' names are plain. A scan of all pages finds 395 card/relic/enemy mentions
   outside links (Pickpocket 22, Goon 17, Precinct Dick 16, Sewer Rat 15 ...).
7. **Strategy on the "How it differs" page** (BRIEF 1.7: no strategy): #1 "A strong card held back is often
   worth more as symbols."; #2 "Killing everyone is a slower way"; #7 "Fight to survive or to fill a Defeat
   step, not for loot."
8. **Example pages leak internals and have no pictures.** 10 pages print raw flag ids in markdown asterisks
   ("Flag set: *word_out*: Word is out..."); the "Play: Now ..." block repeats the Result verbatim
   (examples/leads-going-cold...); every page says "Rolls not stated come from seed 1."; the 58 pages hold 0
   pictures (no card faces, no enemy figures). The home tile says "58 fights played move by move"; many are
   not fights (Study, The Fence, Leads on Hard).
9. **Rules still too long, and some describe the machine rather than the result.** 24 rules exceed 45
   words: 172 (151), 129 (109), 13 (108), 21 (100), 165 (86), 118 (83), 146 (71). Rules 129, 170, 150, 161
   describe roll streams, keys and seeds; the result a player needs is "a choice you make never changes an
   unrelated roll". Reasons instead of results: 83 "so Drunk no turn has read by then costs nothing", 158
   "since no day is left to follow it". Asides: 146 "a person is one person". Opaque: 142 "an enemy's
   Rewrite aimed at 'its case's step' aims at the step its case names for that enemy". Unclear: 100 "relics
   ... you do not own, soured or not". 2 and 151 read as a contradiction (a wild adds no kind for Hunch; a
   symbol made wild "is a wild ... for Hunch") until both are read twice.
10. **checks.html ships to players** (it will be served at /roguelike/four-dollars/wiki/checks.html). Nothing
    links it, but it is the build's report: retired rules with dates ("Retired with Heat ... encounter v2
    (2026-12-04)"), "the bible", seeds, Passes/Fails. Expected: kept out of the player dist.
11. **Phone nav hides Cases, People and Manual** off the right edge (nav scrolls, 557 px in 390) with no cue.
12. **Every spoiler page has the same tab title**: all case pages "An Act 1 case · Four Dollars", all Act 3
    enemies "Act 3 enemy". Tabs, history and bookmarks cannot tell them apart.
13. **Card pages list unrelated examples.** Every starter card's "Played in an example" lists 17 (Study, The
    Fence, Leads on Hard ...), because the starting deck is in every example.
14. **Voice: "Augie" is never introduced.** Rules and manual say "you"; enemy and case pages say "If Augie
    pocketed the cufflink", "if Augie read Abe Sorkin's pawn tickets".
15. **Glossary mapping slips.** Study is "Four Dollars' own" while Rest and Off duty map to "Rest site"; Rest's
    familiar line says "heal or upgrade" (Rest only heals); Elite's says "optional" (Hard's first elite must be
    followed, rule 132); Relic says "bosses 1 of 3" (the last boss pays none); Off duty and differ #11 leave
    out "none before you have followed a lead in the act" (rule 109).
16. **Small text faults**: "RANDOMNESS 1 rules"; "Met first in Act 3: 1 people"; Enemies shows Act 2 by
    default while Cases folds every act and Act 3 enemies are hidden (two spoiler policies).
17. **Pictures not used where they would help.** A card's own page shows its art no larger than the gallery
    (about 245 px wide on a 1440 screen); the enemy figure on a phone is 200 px in a 390 screen with empty space
    beside it. (PLAUSIBLE, untested: iOS Safari's long-press link preview may cover the tooltip, as the CSS sets
    no `-webkit-touch-callout: none`; Chromium touch emulation shows the tooltip and a later tap still follows.)

## 1. As a new player (timed in Chromium, automated)

- **Every card at a glance**: yes on desktop. The gallery shows all 112 skin-B faces with art, text, cost and
  symbols, 6 a row, about 7 screens (6574 px). On a phone, 2 a row, about 19 screens (16053 px); filters fold.
  Upgrades show on the + tab or the Upgraded box.
- **A card by its picture**: scroll the gallery; there is no picture-only compact view, and search takes names
  and text only. Workable on desktop, slow on a phone.
- **A status on a card**: hover "Exposed" on Rough Up: tooltip with glyph, line and "Familiar as Vulnerable"
  at once; click: Keywords page, its entry at the top and outlined; "8 cards with it": the gallery filtered to
  8. Three actions, about 3 s. No dead end. Symbols on card bottoms also tip and link.
- **An intent on an enemy**: dead end (defect 3).
- **Enemy to its cases and back**: Ragman page, open the Cases spoiler (1), click The Ledger Cage (2), open the
  page's own spoiler, since the whole case is folded (3), click the Ragman's figure (4). Works; two unfolds.
  Dead ends on the case page: "Starts with" names, on-fill lines (defect 6).
- **Search**: "exposed", "ragman", "drunk", "miss", "bleed" all put the right page first. "hook" finds the
  Ragpicker and the Ragman by their intent text, not the chip glyph.

## 2. As an editor

Read: differ, glossary (80 entries), rules index and order of play, the manual's opening and first four rule
sections, all 180 player rules (content-noir/src/wiki/rules.ts), and Rough Up, Peephole, The Long Con,
Eureka, Sneaky Pete, Chalked Palm, Double Dealing, the Ragman, Hale, Hale's Shadow, Sewer Rat, Usher, Rosa's
Tab, The Ledger Cage, The Man in the Rain, Wine Cellar, The Civic Improvement Ball, People, Drink and Pairs
rules pages, an example. Findings are defects 1, 2, 5 to 9, 13 to 16. Checked against the engine: damage
rounding (rule 65, `core/src/engine/damage.ts`, rounds once: matches), economy figures (70 HP, 99 gold, heal
5/3, rest 30%, gold 15/30/100, prices: match), Drunk table (defect 2), boss rewards (defect 1), the off-duty
rule (rule 109 matches `offDutyWhen: "afterLead"`; the summaries omit it).
The differ page is the strongest page: short, exact apart from defects 2 and 7, and every item links its rules.

## 3. Pictures

Present: every card (112), relic (56), case plate (65), enemy figure (40) and 23 of 28 busts load, none
stretched (all `object-fit` cover or contain, no aspect skew), none cut badly. Wrong: Debtor, Hale's Shadow
(defect 4). Missing: 5 people (defect 5); every example page (defect 8); intent chips have glyphs but no
meaning (defect 3). Look-alikes not explained: Runner = Pickpocket; Debtor = Mugger (wrong besides).

## 4. Is it generic? What a second YARD game would write

Generic and data-driven: `core/src/wiki.ts` (CANONICAL, WikiTerm, WikiData), the matcher
(`wiki/src/glossary.ts`), the linker `rich()` (`site/html.ts`), the tooltip script, the galleries' filter code.
A second game supplies WikiData: terms, player rules, differ. That much matches the builder's claim.

Not generic; a second game would also have to write or edit:
- `wiki/src/game.ts`: `loadSource()` imports `@yard/content-noir` and the noir client's `cast.ts` and
  `symbols.ts` directly; `build.ts` calls it with no seam. A second game needs its own Source and GameArt
  (art keys `card/`, `char/<id>/idle`, `bg/case/`, `bust/`, `partGlyph` switch), and a way to choose it.
- `wiki/src/rules.ts`: `BIBLE_PATH` is `docs/yard/noir/bible/01-mechanics.md`.
- `wiki/src/manual.ts`: "You play a detective in Harrow, 1931", "Harrow, 1931: the manual", "Rewards, the
  Fence and upgrades", "Fence relics are sold only at the Fence" are literals.
- `wiki/src/site/pages.ts`: literal rule numbers (47, 101, 112), "after an Act 1 or Act 2 boss",
  "Fence", "Slay-the-Spire-style", the relic lede; the case, lead, flag, people and spoiler-by-act pages assume
  Four Dollars' case track and lead board.
- `wiki/src/examples.ts`: "the Fence", "red pencil mark" in action and check text.
- `wiki/src/model.ts:220`: a rule for "Four Dollars" also being a card name.
- `site/assets.ts`: the CSS is the noir skin B palette and type.
- CANONICAL lacks common genre words a second game would likely need (Dexterity, Frail, Thorns, Artifact,
  Intangible, Ethereal, Innate, Unplayable, Potion, Map, Event, Max HP, card removal); adding them is a core
  edit, which is fine, but it is not data the game supplies.
In short: a second game gets the glossary, tooltips and rule linking for its data; it does not get the site
without forking game.ts, rules.ts, manual.ts and parts of pages.ts.
