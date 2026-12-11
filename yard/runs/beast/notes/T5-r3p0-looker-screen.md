# T5 r3 p0 looker-screen: notes

- Lane: `yard-trunk-lanes/harness` (branch `yard/beast/T5`, head 4b1fba001, tree clean at start). Scratch:
  `yard-trunk-lanes/beast/scratch/T5/r3/p0/looker-screen/`.
- Late notes read at start: LN6..LN41 (LN41 is new since launch: round 3's fixer's open items; not mine to fix, but
  its screen lines are mine to check).
- Read: my r2 report (S1..S14) and the r2 fixer's report (S1..S12 claimed fixed; open 3, 4, 7, 8 on the screen).
- Plan: check each r2 fix on the screen (new and old states), walk whole runs and single fights again with my r2
  tools copied to the r3 scratch, read the new lines (panicked, forced, cheered, short, bars told, notes) for new faults.
- Still no client (`game.json` names none): the size grid cannot be walked; the screen is the text game.
- Walked 31 runs with t2 (13 Hard 1001410..1001550, 12 Regular 1001557..1001634, 6 count-up 1001641..1001676) into
  scratch `runs/`. press.py (regex mended for "off your health"): 833 turn ends, 11 disagreements, all on the turn the
  run went down. Promise 11 holds.
- Late notes re-read: LN6..LN41, no new rows.
- 15 single fights again (same set as r2, fights.ts). Line forms in scratch `forms-*.txt`, `ff-*.txt`.
- r2 fixes seen holding on screen: S1 (rattles N on each thing's line, 4 under a short Ceiling pen), S2 (no hoisted
  heading seen over a playable hand), S3 ("takes N Fright past its nerve, and pushes N harder"), S4 (bars, Hype, pot,
  days told with totals), S5 (Riled note, 123 shows), S6 ("nerve left"), S8 (scene lines one a line, named), S9
  ("The door has N days on it."), S10 ("For the rest of the fight:", Indoor Voice named), S11 (Loud and door notes,
  Hype/Pot gloss), S12 (`turns` has a `mech:` line), shut refused on an empty/bursting pen with its reason.
- NEW found: the scarecrow (2.6, each loose thing takes 1 Fright a thing in the pen at turn start) is told nowhere:
  no rule note, no forecast line, its Fright narrated as "Hall Moth 3 loses 2 to Bleeding." with no source
  (press.ts `scarecrow` emits no event; Crowd Pleaser's `cheered` does). Dare fight seed 0 step 7.
- NEW: "the chain" in "runs in at the press, at Fright N once the chain has frightened it" is named on no screen and
  means Indoor Voice's end-of-turn Fright in one fight and Everybody Back In's in another.
- NEW: twins' numbers flip mid-fight: once one twin is shut in, both the shut one and the loose one print with no
  number ("Drain Hands: ..." and "Drain Hands is shut in."), after the narration named them 1 and 2; the action menu
  keeps the uid on a lone thing ("-> Night Guard 3", "-> The Counting Man 1") the screen never shows. protocol
  names.ts foeName counts only foes standing.
- S7's card-name part NOT fixed: "play Duck" / "play Lean on It" (one copy) -> "Duck is not a card in your hand";
  "play Surprise! #2" -> "unknown command". Shut part fixed.
- "The Stunt Mat takes the first forfeit this fight." on every fight screen of a run with no dare card (396 screens).
- Late notes re-read: LN6..LN41, no new rows.
- Hundred-day lock reached with `lock.ts` (Two Chairs, days deck, seed 0): "Door: 160 days chalked; at 100 it locks by
  itself." stands while the count is past 100 and after the door locked once; the lock is told twice ("The door locks
  by itself on ..." then "The door shuts on two: ..."); "will not live to act" (T4-cage-words) still.
- Count-up: "Pen: 25 bars, and 1 more the rattle cannot take" appears after "You chalk 7 days on the door, to 10."
  with no line that ten days make a bar; the Door line under count-up says nothing of day-bars.
- Scarecrow census: 91 turn starts in the 31 walked runs carry 126 unsourced Fright lines after the rattle and days.
- Dare sequence (Barricade, two dares lost, Stunt Mat): lines hold; "You take 10 (not an attack)." for the forfeit.
- Late notes re-read: LN6..LN41, no new rows. Writing the report next.
- Report written: run/results/T5/r3/p0/looker-screen.md (S15..S20 new; S7, S13, S14 carried). Final late-notes read:
  LN6..LN41, no new rows. Lane clean at 4b1fba001.
