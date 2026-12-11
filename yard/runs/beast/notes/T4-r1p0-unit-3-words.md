# T4 r1 p0 unit-3-words notes

- Started. Lane: yard-trunk-lanes/harness at a6e4a37e2. Scratch: yard-trunk-lanes/beast/scratch/T4/r1/p0/unit-3-words.
- Late notes read: LN6..LN40.
- Paths: mechanics/pen/words.ts, mechanics/pen/scales.ts, test/words.test.ts, test/scales.test.ts.
- Read: architect report, X4 contract (HR-A cardOp), scales-said check, core render (effectSentences: an empty clause becomes "."), herd fixture (aimed words "single it out"), delve words/scales tests.
- Decision: `aimed` says "pick a thing" (core makes "" a stray "." sentence); target ops say "it".
- Decision: `chalked` n read as the days on the door after the chalk ("Day forty."); `penSay(ev, n, names)` added for the port's say with names.
- Plan: penObserve = penView(things, names, s, t, rules) pure over ThingView + a dry press (unit 1's press) for who runs/bursts; tests on scaffold + cardDefOf kinds + real pen + stand-in bet words.
- Late notes re-read at this append: LN6..LN40, none new.
- Built words.ts (penCardOpText, penSay/penTell, doorName, penView/penObserve via a dry press, penNarrate) and scales.ts (penScales from READS over both faces).
- Unit 1's press emits: ran n=push, lured n=took, held n=1 per thing, chalked n=days after: words follow press.ts's header.
- Tests: scales.test (10) and words.test (18) pass. Research lists (belongs, entries) pass on every card's words.
- Late notes re-read at this append: LN6..LN40, none new.
- Added penSayIn/thingName (names for the port's say), scales tests on the real pack (gate passes, break caught), a real-fight observe test.
- penObserve reuses index.ts pressRules (one source; words<->index import cycle is function-only).
- Gates on the pack: mechanic.scales-said pass (32), mechanic.scales pass (32), verdicts in my scratch runs/.
- Open for integrator: port.ts emit could pass `say: () => penSayIn(es, pen, ev, n, foe)`; endTurn.name gets no state, so "shut the door on two" cannot reach the play control.
- Late notes re-read: LN6..LN40, none new.
