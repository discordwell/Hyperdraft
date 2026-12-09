# T7 r1 p0: unit-7-words (the unit "words")

Paths: yard/games/delve/client/index.tsx, yard/games/delve/client/intro.ts (lane: yard-trunk-lanes/graphics).

- 2026-12-09: started. Late notes read: LN1 to LN35, no new rows. Architect report read.
- index.tsx written to the contract (imports gestures.tsx, Shape from shape.tsx; exports `words`). Keywords: the course's terms that card text says (Width, Work, Guard, tier, front, seam, ore, noise, lit, night thing, built thing, the Fell); Rise, Ravenous, stands, used up left out (no card text says them). Title/hook from env, fallback the id (LN12).
- intro.ts v1 written from a1.intro + a1.call; next: cold read by one reader (claude -p, no tools, title page + lines only). Late notes re-read: LN1-LN35, no new rows.
- Cold reads (claude -p, opus, no tools, no settings; each a fresh reader shown the title page and the lines only):
  - v1: who Wren; doing digging down after the villagers to bring the sun back. Asked: why dig not climb, is the mother the goal, who is Stowe, is he the one who buried it; "He was Aldous Stowe" stiff, "Instead" odd.
  - v2: reads (Wren; digging down to bring back the sun and her mother). "keeping" made Stowe sound kind; "since" dangling; clipped tails.
  - v3: reads. "pulling downward" unclear; "around midnight" adds nothing; "Morning never came" bookish.
  - v4: reads. Cut "as if it wanted to go back down"; split line 3's first sentence.
  - v5 (the trims): reads (Wren; digging down toward Stowe's hall following the splinter, to get the sun and her mother back). "It kept tugging" unclear it: now "The splinter kept tugging". Shipped.
- Verified: index.tsx + intro.ts typecheck against shape.tsx's export table with stub siblings (scratch mirror, a planted wrong type fails); a runtime probe loads the client and finds every keyword in some card's text; in-lane tsc has no error in my two files.
- Late notes re-read: LN1-LN35, no new rows. Writing the report.
- Report written. Late notes at finish: LN1-LN35, no new rows.
