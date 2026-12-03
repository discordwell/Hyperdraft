# Leads, time pressure and authored story in a full-restart roguelike

Research brief for the YARD noir game, written 2026-12-02. Tags: **[S]** sourced (URL inline), **[I]** inferred from sourced numbers, **[J]** my judgment. Working notes are in `notes/leads-and-narrative.notes.md`.

## Findings

### Time-limited leads and calendars

**F1. Detective: A Modern Crime Board Game prices every lead in hours.** [S] A working day is 8 hours (8:00 to 16:00), and a case grants a fixed number of days ("e.g., three days"). Each lead card states its hour cost. Before the player draws, the location gives an estimate: headquarters 1 to 2 hours, police or courthouse 2 to 3, the lab up to 4, fieldwork 2 or more. Moving costs 1 hour. Each overtime hour adds 1 stress, and reaching the case's stress limit ends the investigation. "Due to time constraints, though, you will never see the whole deck or discover all of the clues. In fact, the average number of cards drawn in each case is about twenty!" A case deck holds 35 lead cards, so about 15 (43%) go undrawn. https://rulespal.com/detective-a-modern-crime-board-game/rulebook

**F2. Sherlock Holmes Consulting Detective has no clock and charges for leads.** [S] Holmes scores 100. Players lose 5 points for each lead beyond Holmes's count and gain 5 for each lead under it. https://rulespal.com/sherlock-holmes-consulting-detective/rulebook

**F3. Persona 5 Royal gives most of its spine deadlines wide windows.** [S] Kamoshida's palace runs April 11 to May 1 with 3 required visits, Madarame's May 16 to June 5 with 2. "After you've beaten the boss, though, your time is free for you to do as you like." https://www.gfinityesports.com/guides/persona-5-royal-palaces [I] The seven main palaces in that table run 19 to 26 days against 2 or 3 required visits, so the deadline mostly squeezes optional activities. The same table lists two tighter windows: the Depths of Mementos open and close on December 24 (1 visit), and Maruki's palace opens January 2 with a January 6 deadline and 5 required visits. **Unverified:** I found no second source for the Maruki row. **Unverified:** guide summaries say a missed deadline is a game over. I did not read a primary source for that.

**F4. Pentiment rations actions, not movement.** [S] "A certain number of activities are available in each part of the day... choosing one advances the clock." Chapters have a fixed number of days, and "you simply won't be able to talk to each person and follow up on every lead." https://adventuregamehotspot.com/review/311/pentiment

**F5. Blades in the Dark clocks.** [S] Clocks have 4, 6 or 8 segments for complex, more complicated and daunting obstacles. A danger clock ticks 1 to 3 segments depending on the consequence, and a filled clock can unlock another clock. Of a mission clock: "If the countdown runs out, the mission is scrubbed or changes." The rules add: "make it about the obstacle, not the method." https://roll20.net/compendium/BITD/Rules:Progress%20clocks

**F6. Citizen Sleeper.** [S] Martin, on the Blades in the Dark clocks that inspired the game's own: "Clocks create a sense of dread, mystery and anticipation as they tick along." https://www.gamedeveloper.com/business/how-citizen-sleeper-was-inspired-by-tabletop-rpgs-and-gig-work I found no primary source on what happens when a clock expires.

**F7. Expiry often changes the story instead of deleting the lead.** [S] In Griftlands, "If you choose another limited time opportunity instead of this one, your friend is killed." https://griftlands.fandom.com/wiki/Friend_in_Trouble In Shadows of Doubt, after a wrong accusation "the real murderer will continue killing." https://en.wikipedia.org/wiki/Shadows_of_Doubt

### Encounter economy without a path map

**F8. FTL's rebel fleet makes the player skip a third to half of each sector.** [S] A sector has 19 to 24 beacons (https://ftl.fandom.com/wiki/Sectors). In reverse-engineered code, the fleet's danger zone is a circle of radius 767 px. Its centre starts at x = −959, at a random y from 50 to 300, and moves 64 px per normal jump (less from a nebula beacon). Beacons sit in a 6 × 4 grid of 110 px cells. The exit sits in the two right-most columns, at least 5 jumps from the start. https://gitlab.com/znixian/xftl/-/raw/master/doc/sector-map [I] A simulation of those constants puts the fleet on the exit at jump 11 to 15. A player therefore has 10 to 13 safe jumps in 99.6% of maps, and 10 to 12 in 86%. The same doc's empty-cell rule gives about 20 beacons on average, so a player who spends every safe jump on a new beacon still leaves about 31 to 46% unvisited. [S] When the fleet takes a beacon it overwrites the beacon's event, and the elite fight there pays 1 fuel (4 if the player is out of fuel). https://ftl.fandom.com/wiki/Rebel_Fleet The player can still leave through a taken exit after that fight. https://ftl.fandom.com/wiki/Beacons

**F9. FTL places its quest chains against the clock.** [S] A follow-up quest goes only on a beacon fewer jumps away than the jumps left before the fleet takes it. If no beacon qualifies, the quest moves to the next sector, where it is placed without that check. From sector 7 on it is cancelled instead: "You leave the quest for another day" (xftl doc; https://ftl.fandom.com/wiki/Beacons). Sectors fill from ordered lines, each with a minimum and maximum count. Nebula lines go first, guaranteed content such as stores comes next, unique events appear once per sector, and a fallback list fills the rest. https://ftl.fandom.com/wiki/Sectors

**F10. In Monster Train every fight is mandatory, and the choices are among services.** [S] A run has 8 battles, with major bosses at battles 3, 6 and 8. From the second ring on, the track splits in two, and taking one side closes the other. A side has 2 service slots in rings 2 and 3 and 3 slots in rings 4 to 8, and some rings add 1 shared slot. Foes are previewed before every battle. https://monster-train.fandom.com/wiki/Rings, https://monster-train.fandom.com/wiki/Battle

**F11. Slay the Spire.** [S] An act has 15 floors and a boss. Floor 9 is all treasure and floor 15 all rest sites. Rooms are 53% monster and 8% elite at Ascension 0, and 45% and 16% from Ascension 1. https://kosgames.com/slay-the-spire-map-generation-guide-26769/

**F12. Griftlands builds each day from chosen jobs.** [S] Sal's campaign lasts 5 days. On day 1, three job givers each offer a job drawn from a list of 20, and the player completes two. A night-merchant job follows: 2 of 4 merchants are present, and the one not chosen dislikes you. https://griftlands.fandom.com/wiki/Welcome_to_Havaria Day 1 also has two limited-time opportunities and a boss. Days 2 to 4 each hold a faction quest and one opportunity, then a story beat: an assassin boss on day 2, the Roaloch and Load quest and its boss on day 3, and a capture or assassination quest on day 4. https://griftlands.fandom.com/wiki/Sal%27s_Campaign A quest header shows a 1 to 5 star difficulty, a focus (combat, negotiation or both) and the rewards. "The focus doesn't always dictate what you need to do." https://griftlands.fandom.com/wiki/Quests

### Authored narrative across full restarts

**F13. Hades.** [S] Supergiant's GDC 2021 slides describe "a rogue-like whose story advances each time you die." The team "mostly wrote only what we were about to implement" and lists an "improved priority system on story events" among its opportunities for improvement. https://media.gdcvault.com/GDC+2021/33103_Korb.pdf Kasavin cites over 300,000 words and 21,000 voice lines. https://gamerant.com/hades-word-count-illiad-odyssey/ [S, secondhand] A summary of the People Make Games video says the game picks at random among eligible lines and drops each line from the pool once played, so no line repeats until the others have played. Lines can depend on context, major story events take priority, and multi-part talks stay in order. https://dtf.ru/gamedev/280662 [S] The epilogue opens only after at least 10 clears, which give the true ending, and further runs after that. https://shacknews.com/article/121621/how-to-unlock-the-epilogue-hades

**F14. Griftlands.** [S] Forbes: "Those high-level goals are the same every time you play," while "the day-to-day obstacles... vary wildly," and the end-of-day bosses change. https://blog.playstation.com/?p=349595 A quest's structure is fixed, but its characters are drawn at random by faction or role (Quests page).

**F15. Slay the Spire.** [S] An act event appears at most once per run and is gone if missed in its act. The acts have 11, 13 and 7 act events. Fourteen more events can appear in any act: 6 shrines, each once per act, and 8 one-time events, each once per run. Six other one-time events are limited to one or two acts. https://slaythespire.wiki.gg/wiki/Events, https://slaythespire.wiki.gg/wiki/Events_List Neow offers 4 blessings if the last run reached the Act 1 boss and 2 if not. https://slaythespire.wiki.gg/wiki/Neow

**F16. Inscryption and 80 Days.** [S] Mullins: persistent progression "makes each run feel like another step toward a larger goal." https://www.gamedeveloper.com/design/how-game-jam-sacrifices-became-inscryption Ingold: "450 individual journeys, all written" and "randomly authored." https://www.gamedeveloper.com/design/threats-luggage-and-mild-peril-designing-i-80-days-i-

## What this means for YARD

**Exposure.** [I] Suppose a player wins 1 run in 4 and survives each act with an equal 63% chance. Over the four runs before a first win, that player sees Act 1 4 times, Act 2 about 2.5 times and Act 3 about 1.6 times.

**R1. Days and leads per act** (F8, F10, F11, F12)
- [J] Give each act 4 days of 2 shifts each, day and night, for 8 shifts. A spine cold-open comes before the first shift and the boss after the last. In each shift the player follows one lead or spends one of 4 action tokens. That gives 4 to 8 lead encounters plus 2 spine encounters per act, or 18 to 30 per run. Set the final shift count by simulation against the 60 to 90 minute target.
- [J] The act opens with 3 leads, 2 more arrive each morning, and no more than 4 are open at once. [I] About 11 leads are offered per act and 4 to 8 are followed, so 30 to 65% go cold. FTL leaves about 31 to 46% of a sector unvisited (F8) and Detective about 43% of a case deck undrawn (F1), both inside that band. Pentiment (F4) gives no figure.
- [J] Offer an optional overtime shift with a cost, as Detective charges stress (F1). The cost could be drunkenness.

**R2. How leads expire** (F3, F5, F7, F8)
- [J] Show each lead's lifespan as a clock of 2, 4 or 6 shifts. Mixed lifespans keep "chase the oldest" from becoming a rule.
- [J] Expiry has three outcomes. A lead can **vanish** (about 70% of leads). It can **sour** into a harder fight with a worse reward, like an FTL beacon the fleet has taken (F8). Or it can carry a **consequence** that lands later (F7). Cap consequence leads at 2 per act.
- [J] Spine leads never expire within their act, and their windows are wide (F3). Health remains the run's only fail state.
- [S→J] When a lead branches into two links, following one closes the other, as Monster Train's sides do (F10).

**R3. Linked chains** (F9, F16)
- [J] A chain has 2 or 3 links. A link spawns one follow-up, or two that split by approach, such as the docks or the house. The payoff is a relic or a concrete edge in the boss fight, such as a pre-filled symbol or one enemy fewer.
- [S→J] Use FTL's placement rule. Spawn a follow-up only if its lifespan covers the shifts needed to reach it. If it cannot fit, carry it into the next act as a cold case and place it there without the check. In Act 3, which has no next act, cancel it with authored text, as FTL does from sector 7.
- [J] Allow at most 2 chain starters per act. Include one cross-act chain, from an Act 1 clue to an Act 3 payoff, so that replaying Act 1 feeds the occult reveal.

**R4. How much of Act 1 varies** (F13, F14, F15)
- [I] If unseen leads are drawn first, a pool of V variants runs out after about V / f visits, where f is the number of variants played per visit. With f near 5, 15 Act 1 variants keep runs 1 to 3 almost entirely new, and encounters start repeating in run 4. From there, new lead texts and casts have to carry run 4. With 18 variants, about half of run 4's encounters would still be new.
- [J] Budget **Act 1 at 18 encounters (3 spine and 15 variant), Act 2 at 12 (3 and 9) and Act 3 at 9 (3 and 6), 39 in all**, plus 6 to 8 street events shared by all acts (F15). If the total must stay at 35, cut from Acts 2 and 3, not Act 1.
- [J] Separate leads from encounters. Each encounter is reachable from 1 to 3 lead texts with characters cast by role (F14).
- [J] Write 2 or 3 cold-open variants for Act 1. With 3 bosses in total, the Act 1 boss appears in every run, so vary its case track or add a second Act 1 boss (F11, F14).

**R5. Spine and variant pool** (F12, F14)
- [J] The spine has 3 beats per act: the cold open, a midpoint lead with a wide window, and the boss. Its text is fixed, with reactive lines. Everything else comes from the variant pool. [I] With 6 to 10 encounters played per act, the 3 spine beats make up 30 to 50% of them.

**R6. Fresh story on run 4** (F13, F15, F16)
- [S→J] Let death advance the story, as Hades does. Between runs, play one authored scene from a priority queue gated by flags: how far the run got, how the player died and which chains they finished. Essential beats come first, and multi-part beats stay in order.
- [S→J] Keep "seen" flags across runs, draw unseen leads first, and retire played lines.
- [J] Let a run's opening react to the previous run in story only. Any mechanical carryover is the owner's call under "pure roguelike".

**R7. Hint text** (F1, F5, F12)
- [J] Mark elites and deadlines explicitly. Carry the combat-or-investigation lean in a fixed vocabulary that the Act 1 cold open teaches. Docks and "lean on" point to the boot, "search" to the magnifying glass, "ask around" to lips, a locked house to the key, and an archive to the book.
- [S→J] Name the obstacle, not the method (F5): "the man she owes drinks at the docks with two friends", not "fight him". Hints should usually hold but not always (F12).

**R8. The harness** (F9)
- [J] Keep **Lead** and **Encounter** as separate types. A Lead carries its text, hint symbols, cast roles, lifespan, expiry outcome, follow-ups, flag requirements, kind and whether it is unique per run.
- [S→J] Build the board generator the way FTL fills a sector: ordered lines with minimum and maximum counts, spine first, chains next, then variants and the street fallback.
- [J] Run five evals:
  - Every chain can be completed in some schedule.
  - The cold rate stays within 30 to 65% per act.
  - In a 4-run simulation, at least half the leads offered in run 4's Act 1 are new to the player.
  - A cheap model reading lead texts predicts the dominant symbol 70 to 90% of the time.
  - Bots spend action tokens at varied shifts. If they always spend them in the same shift, the timing decision is dead.

## Risks and unknowns

- [S] No developer source says why FTL added the fleet. The 10 to 13 safe jumps come from simulating reverse-engineered constants. The simulation assumes the danger circle and the beacons share one coordinate frame, which the doc implies but does not state.
- [S] The Hades selection rules come from a secondhand summary, and Korb and Kasavin's own slides list the priority system as needing improvement.
- [S] I found nothing on what happens when a Citizen Sleeper clock expires, and no primary source for Persona's deadline game over.
- [I] Encounter length and deaths by act are unknown, so the shift counts and the exposure model are starting points for simulation.
- [J] Fully visible lifespans may turn the board into a solved puzzle. Hidden ones would feel unfair to first-time players.
- [J] With only 3 bosses, the Act 1 boss risks being the stalest part of the game.
- [J] Story memory across runs needs the owner's sign-off. Consequence leads can compound across acts.

## Verification

Checked 2026-12-02 against the cited pages: fandom pages through the MediaWiki API, the Hades slides as PDF text, and the others as HTML. Outcomes:

- **FTL fleet and beacons (F8): corrected.** The xftl doc gives the 767 px radius, the x = −959 start, 64 px per normal jump, the 6 × 4 grid of 110 px cells, exit columns 4 and 5 and the 5-jump minimum. The Sectors page gives 19 to 24 beacons. I simulated 200,000 exit placements, with the circle's y drawn from 50 to 300 and a beacon taken once the circle covers it. The fleet covers the exit on jump 11 (26%), 12 (27%), 13 (33%), 14 (13.5%) or 15 (0.4%), so the original 10 to 13 jumps holds as safe jumps. The doc's empty-cell rule averages 20.35 beacons, so "roughly half unvisited" was too high. It is 31 to 46% even if every jump reaches a new beacon. The 1-fuel elite reward is confirmed, and I added the 4-fuel case.
- **FTL quest placement (F9): confirmed.** The "fewer jumps than until overtaken" rule and the deferral to the next sector come from the xftl doc, and the cancellation from sector 7 from both sources. The Beacons page gives the full text: "...You leave the quest for another day." Added: deferred quests skip the distance check (xftl). The ordered-lines fill comes from the Sectors page, which the brief did not cite. R3 now follows the rule as written: defer when the follow-up cannot fit, and cancel anywhere in Act 3, not only on its last day.
- **Detective (F1): confirmed.** 8:00 to 4:00 days, a fixed day count ("e.g., three days"), the location estimates, 1 hour to move, 1 stress per overtime hour, the stress limit and the quote. The rulebook gives no overall 1-to-4-hour range for cards, only the per-location estimates. Added the rulebook's "about twenty" cards drawn of 35, which R1 now uses.
- **Persona 5 Royal (F3): confirmed, with additions.** Kamoshida runs April 11 to May 1 with 3 visits. The seven main windows are 19, 20, 20, 21, 23, 25 and 26 days. The quote was trimmed without an ellipsis, so I restored it. The same table's Mementos and Maruki rows are tighter, and I marked the Maruki row and the game-over claim unverified.
- **Griftlands (F7, F12, F14): confirmed, with one citation fix and one correction.** The Friend in Trouble quote, the 1 to 5 stars and the focus quote, and random casting by faction or role are all confirmed. The three givers, the list of 20 jobs (21 rows on the page with Secret Shopper twice) and the 2-of-4 night merchants are on the Welcome to Havaria page, not the cited Sal's Campaign page. Day 2's story beat is an assassin-boss ambush, not a quest.
- **Griftlands blog (F14): confirmed** verbatim, with Kevin Forbes as a Klei designer and the boss rotation ("We even switch up the boss fights...").
- **Hades (F13): confirmed, with wording fixes.** The slides, by Darren Korb and Greg Kasavin, contain "A rogue-like whose story advances each time you die", "we mostly wrote only what we were about to implement" and, under "Opportunities for improvement", "improved priority system on story events". The dtf.ru summary supports random choice, priority and multi-part order. It says a line is dropped once played, so none repeats until the rest have played. The Gamerant article reports the 300,000 words and 21,000 voice lines from Kasavin. Shacknews says 10 clears are necessary for the epilogue but not enough on their own. The risks entry now names both slide authors.
- **Slay the Spire (F11, F15): confirmed, with clarifications.** The act-event counts are 11, 13 and 7, and the 14 any-act events are 6 shrines and 8 unrestricted one-time events. Shrines repeat once per act, and 6 more one-time events are act-limited. Neow gives 4 blessings or 2, as stated. The 53% and 8% room rates hold at Ascension 0 only.
- **Other sources: confirmed.** These are Sherlock's 100 points and ±5 per lead (F2), the Pentiment quotes (F4), the Blades in the Dark segment counts and quotes (F5), Shadows of Doubt (F7), Monster Train's 8 battles, bosses at 3, 6 and 8, branches and previews (F10), and the Inscryption and 80 Days quotes and speakers (F16). Corrected: Monster Train sides hold 3 service slots in rings 4 to 8, not 2. Clarified: Martin's clocks quote is about Blades in the Dark.
- **Internal arithmetic: checked.** The exposure model (0.63³ ≈ 0.25), 18 to 30 lead encounters per run, 30 to 65% cold and the R4 pool run-out all compute as written.
- **Still unverified:** the Persona game over and the Maruki row (F3), what happens when a Citizen Sleeper clock expires (F6), and the Hades selection rules beyond the secondhand summary (F13). I did not watch the People Make Games video, though the slides point to it.
