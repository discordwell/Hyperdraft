# game2-b2: batch B2, ten cases by hand

**Goal.** Finish encounter v2 as a game for ten Act 1 cases: Night Court, Fulton Street at Dawn, the Jungle under the Viaduct, Closing Time at the Anchor, the Ashworth Study, Chalk on the Water Tower, the Gray Homburg, A Clean Pair of Hands, Ninth Street Shakedown, Sorkin Writes Everything Down. Each written by hand from encounter-v2 6.6 in the pattern of the five proof cases, played in the text game as an expert cracking and fighting through, and measured expert first.

Labels: measured, inferred, guess.

## Progress

- (start) Read worker.md, BRIEF 1.4/5.2-5.4, rulings 1-15, encounter-v2 2-4 and 6, audit 5.2, core2-check, act1-rulings.
- Base at 0e907705: typecheck clean; test 162 files, 2927 passed, 1 expected fail (measured).
- Plates read (main line art-runs/yard-noir/final/B): the Water Tower plate now exists (tower 0.18-0.50 with the chalk mark on a leg at 0.29, yard office 0.6-0.88 top right, fence 0.55-1.0); the Ashworth study has no writing desk (window left, fireplace centre, bookcase right); Sorkin's ticket drawers 0.43-0.74 and desk 0.20-0.51; the morgue's coat at the slab's right end 0.62-0.75, coal hatch bottom left; the warehouse's open crate of mirrors at top right 0.78-0.97, padlocked door at left; the Narrows' door 0.51-0.73.

## Design (before building)

Constraints found by reading the lints and enemies (inferred, then measured by the lints):
- Lint 8's ceiling for a wave alone is 12. A Goon's Grab puts Exposed on you, so a Goon beside any hitter of 4 or more reaches 13 to 15 (Goon+Pickpocket 7+6 on the turn after a grab, Goon+Mugger 7+6, Goon+bull 8+5). Two Goons 14, two bulls 16. So encounter v2's "Goon and a Pickpocket" (Night Court, Ninth Street), "Yard Bull and a Goon" (Water Tower), "two Goons" (the Anchor) and "two Yard Bulls" (the Jungle) all break lint 8 as written. Pairs that fit: two Muggers (0, 8, 8), bull and Mugger (0, 12, 4: the clubs and swings line up on their second turn), two Ragpickers (10, 0, 10), Mack and Mugger (5, 4, 9), Mugger and Pickpocket (4, 4, 8).
- Lint 16: the Jungle Buzzard opens with Swig and the Yard Bull with Lantern Up, so a first wave of only those is quiet on enemy turn 1. Changing either enemy breaks a B4 street case's band (Coffee in the Jungle, the Paddy Wagon, the Ragman's Cart), so each case gets a first-wave partner who acts on turn 1 instead.
- The fire_unanswered Goon cannot share a wave with a bull (13+) nor join the first wave (9+), so it is its own wave with no turn, between the two bulls.
- An enemy speaker is named by its type ("Goon"), so Haller's opening needs a speaker by cast: a small core change (Speaker gains `cast`).
