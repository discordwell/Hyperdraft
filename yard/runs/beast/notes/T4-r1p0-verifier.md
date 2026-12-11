# T4 r1 p0 verifier notes

- Lane: yard-trunk-lanes/harness, branch yard/beast/T4 (head bb63807ae at start).
- Scratch: yard-trunk-lanes/beast/scratch/T4/r1/p0/verifier.
- Late notes read at start: LN6..LN40. T4 rows: LN14, LN36, LN38. LN21 carried by brief.
- Baseline: beast fast tests 244 pass + 2 expected fail (scratch copy); gate T4 passes all 5 at bb63807ae (verdicts in my scratch).
- Mutation runner: scratch bin/mutate.py on an APFS clone of the lane (scratch root/). Batch 1 (47 breaks: 19.3's on real code + mine): all caught.
- Batch 2 (60): survivors: Biscuit Tin, Bullhorn, Indoor Voice untested; card ops untested through cards: chain, still, frightByPot (spends / drops n), drawByHeld cap, barsByKinds, barsByHeld, frightByDays (held / +n), frightByHype, frightByStatuses, daysDouble on empty pen (promise 9 gap), potDouble; viewOf fright w/o panic (burst with panic >= half nerve untested); value burst price. Equivalent: scare-hits-held, megaphone-every-op.
- Gate notes: b18 (dare takes a bar at a forfeit) passes the gate; tests catch it. map mutations: map.test catches; content.map-made catches hard-from-3.
- Late notes re-read at batch 2: LN6..LN40, no new rows.
- Batch 3 (22): probe reach: gate's contract probe never plays a dare card, never loses a dare, never lands a forfeit (throws there pass the gate); held/burst/shut reached only in search leaves and forecasts (23 held presses, all inside searchTurn/forecastTurn). Survivors: lured thing's last nerve dropped (y-lured-no-nerve), rattle/scarecrow order, written w/o waves (equivalent: no waves in pack).
- Soak 4/4 pass (96 s); tsc -p games/beast clean; one fork chunk (hidden, 1 seed) runs, 36% hidden.
- Text game (fixture, Hall Monitor): after "Shut the Door" the next turn shows "End turn: hold the door" and "At the press ... it holds" while the press shuts; the held moth reads "it will not live to act".
- Indoor Voice's "last is one louder" (7.3) unbuilt; plan counts.encounters 8 vs pack 25 cases; dare has no scales (LN38 says both).
- Late notes re-read: LN6..LN40, no new rows.
- Filed asks T4-probe-dares and T4-cage-words (harness). Report written: results/T4/r1/p0/verifier.md. 135 breaks: 109 caught by tests, 1 by the gate, 3 equivalent, 22 survive.
- Final late-notes read: LN6..LN40, no new rows. Lane clean at bb63807ae.
