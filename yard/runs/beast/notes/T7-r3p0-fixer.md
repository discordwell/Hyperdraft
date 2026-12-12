# T7 r3 p0 fixer notes

- Lane: yard-trunk-lanes/graphics (branch yard/beast/T7, head 5acbb4e6a). Scratch: yard-trunk-lanes/beast/scratch/T7/r3/p0/fixer.
- Late notes read at start: LN6-LN44, LN115, LN116, LN119, LN124-LN127 (46 rows). LN127 is past the launch list.
- Gate at start (trunk re-gate 01:03): blocking screen.harder-way (run-6a, run-7c), screen.truth (burst frame intents). art.screens band.
- Work list (S=screen, R=rules, F=first-timer): gate harder-way (LN124 relic word; run-6a Hard beside Stores+Fight), truth (rerun gfx, LN127).
  3s: END TURN tip stuck (S2,R1,F2); aim forecast on every thing (S1); corridors (F1); dare forfeit missing from END TURN forecast (F3,S4).
  2s: Indoor Voice louder (S3); NAMES pile count at 1024 (S5); captions over his head + orphans (S7,R8,F17); two horns read as rewind (S8); intent under Shut (R2); LN124 words (R3,F5); way-out close untrue (R5); LN26 louder video (R6,F12); dare unwinnable/loss silent (F4); 1024 hand numbers (F6); MEGAPH/ONE at 1440 (F7); Riled sentence (F9); in-the-pen leaves runs-in (F10); past nerve stays, unsaid (F11).
  1s: drawer marks fought room cleared (S9); shop sold look + heading (S10,F16); GUARD POST print (S11); motion-off last shut (S12,F18); LN28 Counting Man (R7); R8 smalls; lost-ending count + "Your block" (F14); Ruth scene (F15); Hype tip (F18).
  Tuning (rules seat): burst spiral (S6,F13).
- Decision pending: LN124 "run page passes its plan's inks to RunMap" vs the in-universe SitePlan (LN23).
- Mend A (S2,R1,F2): pen.tsx hushDisc: the press closes the disc's tip by its own leave (by id), not by where it stands. Test fight.test "closes the play disc's tooltip as the press starts...": RED on the old closest() check.
- Mend B (S1): fight.tsx FigureTip onOver: a figure pointed at is the thing a held card previews its play on (was: plate only). Test fight.test "makes a thing's figure, pointed at, the thing...": RED without.
- Mend D (F3,S4): DoorPlan.dare (won/lost/owed from the plan's dare mech events, turn.tsx); forecastLine says each (pen.tsx dareSaid), the Stunt Mat when it takes the first. Test fight.test "says on the play disc what the press does to the dares...": RED without.
- Mend M (R2): table.tsx intentOf(caught): a thing the press with the door in force catches shows the cage chip (CAUGHT_TIP); facts.tsx intentChips mirrors it. Test fight.test "shows the cage as the intent of a thing the press...": RED without.
- LN124 words set in content/index.ts (game.json graphics lanes name content/index.ts, as LN119 named map.ts); probes-t7 S25/S26 read "prize money" now.
- Mend C (S3): fight.tsx frightLine/classLine(louder): the plate and the push tip say Indoor Voice's turn-end Fright (PenView.louder). Test fight.test "says on a thing's plate and push the Fright Indoor Voice lands...": RED without.
- Mend X (F9): table.tsx hitWhy/chipsOf: a hit's number said "in all", each reason as what it counts ("that adds 14 to each hit"). fight.test hitWhy test extended with the Patrol case: RED on the old words.
- Mend Y (F10): mechanics/pen/words.ts: Squeeze In / Head Count say "for each thing in the pen now". Test games/beast/test/words.test "a card that counts the things in the pen says it counts those in it now": RED without.
- Mend (F11 screen part): frightLine says Fright never wears off for a loose thing past its nerve. In the Indoor Voice test.
- Mend E (S5): fight.tsx PILE_NAMES: one-word NAMES labels for the piles (Draw, Discard, Played). NAMES test extended at 1024: RED without.
- R5 (way-out close untrue): the bible's close (gameplay lane): ask to file.
- Mend G (S7, R8 caption wraps, F17): fight.tsx captionSpot: captions across the top in centred rows where the estimated rows clear every intent and his head (captionRows), else on his side; text-wrap balance. Test fight.test "stands the lines said over a fight across the top where...": RED without (no frame across).
- Mend H (S8): art.tsx trophy: Indoor Voice's stand-in is a sound meter, the Bullhorn keeps the horn. Test look.test "draws each trophy's stand-in as a picture of its own": RED with one horn.
- Mend I (S9): grid.tsx RoomOf: the room being fought (here, in a fight) draws no cleared tally; views Plan passes fighting. Test run-pages "marks the room being fought as where he is, not as cleared...": RED without.
- Mend J (S10, F16): views.tsx Shop: heading "The Shop"; a sold card or trophy leaves an empty dashed space marked Sold (SoldSpace). Test run-pages "heads the shop, and leaves a card bought as an empty space marked sold...": RED without.
- Mend K (S11, R8 sheet/route): grid.tsx sheetSvg prints no GUARD POST room and "SHEET n OF <acts>"; dress.tsx route: a part an act, whole on the won ending. Test dress.test "draws the Route a part an act...": RED on the three-part route.
- Client suite run 1: 1 fail (facts test expected rattle where the cage is now): updated. engine.test now holds the plan's dare to the press's dare events (passes). tsc: grid.tsx markOf/stopSays lacked the core's new `either` kind (from the HT merge): covered. Client and test tsc clean.
- Mend T (F1, worst 3): grid.tsx corridorsOf: a floor plan's corridors: a door of its own (outs on a room's right half, ins on its left half, straight up the middle where one way out meets one way in), a height of its own across the gap (ordered by fewest crossings, at most 4 deep, deeper only where stubs would lie on each other); widths from the closest spacing (corridorWidths). Sheet: 12 rows (row 0 held no room), rooms 0.48 of a row high and 0.94 of a column wide. Test run-pages "draws each corridor from a door of its own to a door of its own, never along another...": RED on straight door-to-door lines. Drawer column (320): spacing 2.4, cramped (left open, small).
- Asks filed: T7-harder-each (harness; run-6a's Hard beside a Fight and the Stores), T7-close-true (gameplay, A1; R5), T7-dress-tips (harness; R8 bar counts).
- Loops run 1 started (port 4981) on the build with mends A-K, T.
- Mend U (F6): table.tsx cardNumbers; fight.tsx NarrowCard shows a card's printed numbers by glyph (at most two) beside its Loud chip. Test fight.test "shows on a narrow hand card the numbers its rules print": RED without.
- Mend V (F7): table.tsx loudBesideTitle; fight.tsx LoudOffCard: a hand card whose longest title word would not stand beside the Loud chip at 11 px draws the chip over the picture. Test fight.test "takes the Loud chip off the title bar...": RED without.
- Counting Man attack repainted (R7, one job, scratch paint/): hands raised high, blank round eyes, a long gaping mouth. To place after loop 1.
- Mend Q (R6, F12, LN26): dress.tsx Timeline: a player's foot: the picture darkened toward its foot (data-player-foot), the bar 10 px with an ink edge, played (caged) in his chalk and loaded ahead (held) in light chalk. Packet's "no corners, no dot" kept (a viewfinder was refused in the style round). Test fight.test "runs the video's timeline..." extended: RED on the 5 px line without the foot.
- Mend R8a (hits chip): pen.tsx HitsAfter: "✱14 ✚−8" (all of it, then what reaches health), never x/y. Test fight.test "draws the hits coming as all of it...": RED on "/".
- Mend R8b: turn.tsx pressName: plain "End turn" with nothing in the pen or running in. Test fight.test "names the press plain End turn...": RED without.
- Mend R8c: table.tsx chipsOf status: a status given is said with its note (Counted). hitWhy test extended: RED without.
- Small (F14 tip): views.tsx CAGED_TIP "What you locked up" (was "Your block"). Tiny wording.
- Mend F18: index.tsx Hype keyword says how it's gained. words.test extended: RED on the old line.
- F14 count: core closes a fight's run state on victory only (packages/core/src/engine/encounter.ts finishEncounter): ask to file (T7-lost-cells).
- Late notes reread: 46 rows, unchanged.
- Mend F4 (part): pen.tsx DareNoWin + dareLine(left): a dare card in hand whose bet exceeds the things left is marked (hazard chip, why on hover); an open dare the room can't meet is drawn as danger and says so. Test fight.test "marks a dare card whose bet the room can no longer meet...": RED without. The forfeit landing at the next fight's start silently: still open (the start's events fold before the page).
- Mend F4 (landing): fight.tsx forfeitLanded/ForfeitNote: on a fight's first turn, the forfeits owed from the last fight that landed (the run's owed, kept until close) stand on a paper chip by his plate, the Stunt Mat's share said. Test fight.test "says by his plate, on a fight's first turn, the forfeit owed...": RED without.
- Asks filed: T7-lost-cells, T7-last-blow-hold, T7-rarity-pin, T7-health-forms (harness); T7-ruth-cold (gameplay, A1).
- Loop 1 (informative; typecheck of the corridor widths' type failed, fixed): gfx 107 frames, 0 failing (moment class passes on the merged shell); facts ok, 26/26 plants; gfx:input green (41 pass). Screens: run plan corridors orthogonal; captions across the top in two rows clear of his head at 1024.
- After loop 1: player's foot gradient moved to the stage's foot (Dress.foot, PlayerFoot); rooms 0.42 of a row high.
- R7: one repaint (arms raised, blank face, gaping mouth) read as a scream of fear (the rejected "afraid" try again): set aside as rejected/gloss/char.boss_1.attack.scream.png; the r2 picture kept; tables.ts comment dated; jobs/t7-r3p0-fix.json.
- Loop 2: client suite 1 fail (engine.test expected the old cold-open press name; updated to "End turn"). Screens: title block stood over G2's corner at 1024 (mine, from the 12-row sheet): grid.tsx titleBlockOf, row 1's band. run-pages "lays every room..." extended: RED at 1.7 rows. Loop 3 next.
- Loop 3 (one build 45e3dc861e31): client 252 pass; gfx 107 frames 0 failing, facts ok; gfx:input green 41 pass; screens composed.
- Gate 1 (45e3dc861e31): blocks on screen.harder-way (run-6a only: ask T7-harder-each) and screen.truth (60 faults, all moment frames: burst and nine staging frames; the gate's truth.ts was not given HT's moment fix: ask T7-moment-truth-gate filed). art.screens band: fight screens slightly less busy; run screens now over by 0.0-0.6 pts (the floor plan's corridors). Advisories pass but the cold-read list.
- Cold read runs 1-3 going (295 lines new: the money word and this round's lines).
- Cold read runs 1-3: 350 lines, 867 answers on file; list 179 entries (49 not passed, 130 cut). Gate 2 after it: same verdicts (truth, harder-way on asks; art.screens band).
- Report written: run/results/T7/r3/p0/fixer.md. Late notes reread before finishing: 46 rows, unchanged.
