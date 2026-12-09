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
