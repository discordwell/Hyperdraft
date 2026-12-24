# aim (began 07:31 UTC, 24 Dec)
worktree ~/wt/aim, branch pelagic/aim, browser port 5401, page 5411 on w2.
## Design
- FallPayload.light?: StrikeRef[] = where she PUT lights (;light:h2.h). s.lights = where they lie in the hunt's turn (decided at huntBegins: her own first, rest where they save most health by guards/misses). strikesOn reads them off a copy played to the hunt's turn, so preview = fight.
- moving one light pins all that are seen.
## State 08:31
- All built and played (mouse 1728, touch 844): ink's three large, bead on the strike, drag or press moves it, UNDO "Dazzle", two Dazzles, Holdfast's squeeze, Jet Away's miss, hunt told as shown.
- Late fixes: a strike that misses holds no Dazzle; no key to a strike that will not come; on touch the bead rides 42 px BEFORE the finger (over it, it lay on the strike above).
- Left: tests on w1/w2, client/test/ink.browser.ts, landing.
## Done, 09:25
- Landed: 6b9ef08ed5 (the lane), f872587ca2 (earlier builds' END TURN, client/earlier.ts), d7026784d9 (the spend step in a carried save).
- END TURN's key always says where each Dazzle on the hunter lies (turn.tsx endDraft). One that does not is an earlier build's: the next strikes.
- Open: a Glow card is not let go on a strike itself; the light is moved right after.
