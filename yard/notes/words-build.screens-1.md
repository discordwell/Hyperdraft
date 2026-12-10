# words-build screens-1 (W3, W4) working notes

Branch yard-wb-1. Units W3 (no case card, no office on an act's day 1) and W4 (the office: arrivals drawn, no pages).

## Log
- 2026-12-09: started. Read BUILD-WORDS.md, words-build-apply.md, words-build-waiting.md W3/W4.
- Setup: real art copied from yard-words-art's final/B (same LFS oids) into final/B; frames cache copied from yard-wb (key ca9ea9c7f87d8e90, valid until content moves).
- apply.ts --report now lists each waiting key under its unit (W3 94, W4 125 at start).

## Plan (decided)
Content: CaseStory loses opening/openingBy; ActStory loses caption/call; LeadStory loses what/arrives/soured/add; Story loses black; IntroPanel.line optional (panel 1 none); Channel.joint keeps only kept entries (chalk[1] "Old Tuesday sent me." is W5's lead-in). canTell reads circles (every what-lead has circles). ActStory.days becomes the office's day pictures (OfficeDay: says, glass, prop, window, stays); Act 1 day 9 keeps its line, spoken by bust/road_kid.
Arrivals: told.office passages carry no words; each draws its channel's picture (or the lead's own: Sal's card, Kowalczyk, cobbler with the paper, Tuesday for the midpoint). No page, no click.
W3: no case card (CaseCard.tsx retired); the name over the first frame when no lead card brought the case (cold opens, bosses, walking the beat); encounterStart holds no card; the seam ends at the fight (no office phase); a save on a later act's day 1 opens on the fight.
W4: no caption; Ida's paper opens large (tooltip with the stove panel's foot, SetWords for W11); plaques under the pointer only; padlock (closed glyph) with the table's two reasons (mapped from core's text at the boundary); day-off close is its picture (dayoff/*), no words; no walk home after a day off; walk home's OFFICE word goes.
- Content, client, specs, frames.ts committed (150664300, 6649329cc, 05a672c06). Hand-on behaviour unchanged by canTell reading circles: 24,738 close x lead x act combinations identical before/after (scratch probe).
- Words: census 3133 rows; rekey followed 69 client keys by git; answers in docs/yard/noir/words/notes/words-build-screens-1-answers.json (blotter cuts onto their plan rows, Next page cut); five cuts of the day-1 office (THE MAP, The map, GO OUT, Go out, FOLLOW) retired by hand in chrome.words.json; "A gray glove" given two entries. census/sections/join/apply --check pass; apply writes nothing. W4 waits 0; W3 waits 3 (the act names: the run bar, W10's, and the shared log's act line still read them).
- Defect found: apply.ts took out a bible say() whose words a kept entry has as its new (Ida's "Keep it" on Act 2's opening) when a plan cut has the same old words; now listed for a person; regression test in apply.test.ts (fails without the guard).
- game:frames running in the background (2 workers).
- Browser look (scratch look.ts over the built client with the real art, port 4913, 1440x900 and 1024x768): opening on a new profile and a second run, office arrivals by kind, day 9, Acts 2 and 3 days, the paper opened, Sal's card opened (blank: W11), padlocks, rest close, walk, followed fight, boss and cold-open names, seam into Act 2. Fixed: name band hid Augie's head at 1024 (moved to the legs); day-9 line had no paper; padlock dim was a hard rectangle; telephone ring was an outline (now arcs); smoke was pale ghosts (now soft dark); day-off close under cover cut the sleeper's head at 1024 (now whole over its backdrop); chalk sign and cage overlapped (cage replaces sign; regression test).
- gfx:input specs for hub/her-mark/run-screens pass but two pre-existing at base (Room 9 Strand line W10; raid wagon hook W5): their strings were cut by W1.
- Walk loop for walking the beat (f1307a519); PropOpens' screen-reader names held in the table (fab62a56a); smoke in theme colours (colour-literal test).
- game:frames done (2007 s, 2 workers): 319 frames; every id but the four removed seam-office/seam-file is the base's with an identical save and tags. Content hash unchanged, 4135ded9d85afbb4.
- Client tests 88 files green after the smoke fix; fast gameplay 231 files, 4063 passed.
- pnpm gfx (port 4917): frames 50 failing, drawn 3 failing. Mine: #card "a block of 6 words" (case name read as a block; words.ts and facts.ts now treat .case-name as a name, d126cfe58) and drawn acts.spec act cards expecting the act's name (updated to ACT TWO/THREE). Ledger headline expectation (MAYOR HALE DEAD AT 71) is the base's own (Ledger.tsx at base says ASHWORTH). Running pnpm gfx at the base (scratch worktree, port 4919) to split the rest.
- Base comparison (scratch worktree at 4dace6558, real art via YARD_ART_OUT, base frames): every gfx frame failure at the head is the base's; gfx:input scry jump is the base's; input specs 13 failing are the base's (base also fails her-mark office carbons, fixed here); e2e act1/screens/run-screens fail the same at the base.
- Fixed from the loops: resize sweep's case-name (hold moved to the store; regression in her-mark.test.ts), cutscene spec's day-1 office, drawn act cards. Report's checks section written.
