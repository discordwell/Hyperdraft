# act1-leads notes

## 2026-12-03 session 1

- Owned files: content-noir/src/act1/{cases,leads,street}.ts, test content-noir/test/act1-leads.test.ts.
- Enemy ids: the task says kebab-case, but `isContentId` allows only [a-z0-9_]. Using the existing snake_case ids (sewer_rat, pickpocket, mugger, goon, jungle_buzzard, yard_bull, ragpicker, peacoat, professor), which also let the tests run on today's enemies.
- Samples already in src: wine cellar (+A1-1), split A1-2 (+Anchor, Study), Ninth Street (+A1-6), Tar Street (+A1-7), Big Sal (+A1-9), flags letter_burned/letter_found/cufflink/fire_unanswered. Provisional placeholders replaced by final versions here: Peacoat case + A1-10, Cable Street + A1-11, street beat + STREET lead.
- Structure: elites are positional in ActDef.elites and follow-ups all join, so second texts only fit pool leads: A1-1b, A1-3b, A1-6b, A1-7b, A1-8b.
- Lint 8 by hand (deterministic patterns): Yard Bull 0,8,0; Pickpocket 4,0,4; Mugger 0,4,4; Ragpicker 5,0,5; Buzzard 0,7,0; Rat 2s. Story lineups that fail: Water Tower 2 bulls (0,16,0), Clean Hands 2 ragpickers (10,0,10), Sorkin (14,0,14), Peacoat+2 Goons (24..), Cable Street (8,8,8 < 9). Fixed by staggering arrivals through the Scene and changing lineups.
- Peacoat: his turn-3 Two Swings after Laugh It Off is 18 alone (> 14), so he must arrive at the end of enemy turn 1. A Defeat step current before he arrives would fill at once (rule 35), so step 1 is "Survive 1 enemy turn".
- The enemy author's src/act1/enemies.ts moved Buzzard/Ragpicker to tuned numbers and back to as designed mid-session; final designs assume the story patterns (as in the file now). Tests load src/act1/enemies.ts and elites.ts over the provisional ids, so any later change shows up as a failing stated-incoming test.
- spine.ts imports SORKIN_TICKETS and RAGMAN_WARNED from act1/cases.ts, and boss.ts imports CABLE_STREET_SCHOOL; act1CaseFlags defines all four flags.
- One-symbol bot: 5 x (6 damage) + 5 x (5 Block), all one symbol; passes a seed if any guard threshold (5, 9, 99) wins. All 20 cases x 5 symbols pass 4+ of 5 seeds.
- Samples' lint 8 (not mine to tune): Big Sal averages 8.45 (< 9, Goon grabs); wine cellar peaks at 12; Anchor's 3 Goons peak at 15.
- Status: act1-leads.test.ts 174/174; content-noir suite 1178/1178; tsc clean. Lint 6 will fail on integration until Act 3 reads mark_copied and joe_named.
