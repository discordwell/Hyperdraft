# Notes: the "told" voice (Augie's statement to a lieutenant)

Task (2026-12-09): write Her Mark's opening again in one voice, as a candidate. Output in
`docs/yard/noir/words/voices/told/`: voice.md, cut.md, first-run.md. Write only under docs/yard/noir/words/ and
yard/tools/words/. No game code, content or tests. Commit named paths, push yard-words.

## Progress

- [x] Read WORDS.md, census.md, first-run.md, cold reads a, b, c (summaries), STORY.md 1-11, story/act1.ts, channels,
      tell, joins, people.ts.
- [x] Owner asks to respect (BRIEF 5.7): each case's close is a "how", and the next lead's "what" comes through the
      close's person or the office. So the what stays, told once: in the close's second paragraph or the office
      passage. The lead card loses its line (title, picture, who brought it, days, pay); the case card loses its
      opening except Day 1 (Ida), Sal, the cellar's ladle and the boss (no lead before it).
- [x] Built `yard/tools/words/count.ts`: reproduces the census on the built first run exactly (2178 once / 2770 shown,
      307 strings, 114 screens).
- Decisions: black line names the lieutenant once ("All right, Lieutenant."); panel 1 silent; intro carries the
  premise in plain sentences (once a profile); call is Ida's "Bring my Dot home, Mr. Sloane." inside Augie's line on
  the Day 1 card; office passages keep one or two sentences, lead-ins cut (the office picture shows the channel);
  steps named as tasks; "ACT 1"/"HARD"/"ACT 1 ON ACCOUNT"/"CALENDAR"/"THE MAP" plaque/"LOOKING"/take headers cut;
  Study's close and the walk home after a day off removed; recording notice once a profile.
- Generator for my first-run.md: scratchpad `make_told.py` (reads the built first-run.md, applies the edits).
- [x] first-run.md generated (scratchpad make_told.py) and read through once. Totals by count.ts: 2178 -> 1680 each
      once, 2770 -> 2129 as shown, 307 -> 265 strings. Story words (one rule that gives the census's 1156 on the built
      run): 1156 -> 711.
- Rule added while reading: a lead is told in words once, and only if its title and picture don't already say it
  (street leads and Ninth Street Shakedown get no passage; their titles say it).
- [ ] voice.md, cut.md, final read-aloud pass, least-sure three, commit + push.
- [x] Dropped my own counter (`count.ts`, never committed) once `tally.ts` landed from another writer: one shared tool
      for all four voices. My first-run.md writes a screen with no words as heading + description only, as the
      other voices do, so tally.ts reads it right (it counts a literal "(no words)" as two words).
- [x] voice.md, cut.md written; final read-aloud pass done (fixes: panel 3 rhythm, the cousins restored to the first
      close, "sell what they steal"). Final tally: 2199 -> 1710 each once, 2770 -> 2138 as shown; story 1156 -> 720.
- [x] Least sure: the black line, panel 4, the brakeman's line (in cut.md).
- [x] commit + push (this commit).
