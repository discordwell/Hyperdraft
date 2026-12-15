# T7 r1 p0: unit-3-fight, notes

Lane: graphics, `yard/games/last-train/client/` (fight unit paths per architect).
Late notes read at start: 56 rows, LN209 to LN387.

## Plan
1. figure-size: find cause of blow frames under the line (a1_gate, a1_inspector, a2_gang), fix, layout test walking every case.
2. Devil's size in Act 3 (T6 finding 3).
3. Hand clipping: Cowcatcher's name at 1024x768 (ask T7-name-slack?).
4. Overprints: boss intent vs flatcar wheels; two Heelers alongside apart at 1024x768; foe intent vs car numbers.
5. Waiting tests skipIf on T7-car-words / T7-ear-tag-words.
6. Renderer slot open in art.tsx.

## Progress
- Hand clipping, Cowcatcher at 1024x768: measured on the built client (rest-fight, fight-hook): scrollWidth 84 vs clientWidth 83 (the Card keeps it), its words 1.08 px past (the walker cuts it). The one-pixel slack of beast's T7-name-slack. Filed T7-name-slack in this run to harness. Not papered over.
- figure-size cause: FOE 0.212 stands 1.8% over the line (0.2083); the shell's hit squashes 6% (director.ts hit: squash 0.06); the brand hand's and the inspector's hit pictures stand 91.3% of their idles. Blow frames: a1_gate yard bull 0.212*1.028*0.94=20.5%; a2_gang rail gang 19.9%; a1_inspector 18.2% (lively/light), 19.3% at off (picture alone).
- layout.tsx: FOE 0.212 -> 0.245, BOSS 1.12 gone (one height for every foe), RIDER 1.4 for the train data's `devil`; aboard foe's head kept under the bar; alongside intent clear of the rail by INTENT.rail 24 (was 6); chips lifted clear of intents with their number disc (NUMBER, chipBox); ahead room capped so chips stand apart. scene.tsx exports figuresOf. fight.tsx ChipFace reads NUMBER.
- layout.test.tsx: struck-figure test drives the shell's Director (hit on every foe, each level, every case and every kind in each place, every grid size). At FOE 0.212 it reproduces the gate's numbers exactly (a1_gate 20.5, a1_inspector 18.2/19.4, a2_gang 19.9); at 0.245 green.
- fight.test.tsx: Ear Tag test skipIf(!hardJunkWords) (T7-ear-tag-words); two car-words tests skipIf(!carWords) (T7-car-words).
- Built the client into my scratch and shot frames at 1024x768 and 1440x900: inspector struck 21.0%, a1_gate 23.7%, a2_gang 23.0%; Devil riding 34.2%; boss intents 32 px under the rail, on their own figures. Two Heelers at 1024x768 overlap more (second 43% clear, was 65%): left open.
- Whole client suite 205 pass / 5 skipped; tsc clean on client and tests.
- For look/integrator: packet section 3 still says 21.2% and a boss 1.12; now 24.5% for every foe, the Devil riding 1.4 times.
- Finished: report run/results/T7/r1/p0/unit-3-fight.md written. Late notes 56 rows at last read.
