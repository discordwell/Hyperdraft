# teach: the lesson (began 14:59 UTC). Worktree ~/wt/teach, branch pelagic/teach, page 5351, pictures ~/play/teach
## 15:2x design (from the rules)
- As it was: at 2831 ms after END TURN all is new in one frame: Maren 80 -> 4 pale, arm, YOU DIE, while she is still up left.
- Rules used: a kin squid is 2/2, a guard hits it back, it leaves 2 food; an eater takes 2 before anything strikes, +1/+1 each; one new may guard only; Glow ink: no kin strikes or blocks; a win comes before the hunt's turn.
- One little hunt instead of four stages. Bosun 2/3 all through. Maren small and whole (2 of 2), so no jolt 80 -> 4 and she is not pale.
  W1 strike (hunter 2) -> she swims on -> W2, one hunt of three turns, never laid anew on the page:
  guard (squid strikes 2) -> it sinks, 2 food | feed Bosun (4/5), then source and Whisk | two squids: ink, then Bosun 4 + Whisk 1 = the hunter's 5 -> beaten -> she goes on down to the run.
- How: each step's state is the engine's own end of the step before it (+ who comes and the card), so the page is not laid anew; live.anew only for W1->W2, a wrong move, and the end.
- The way on = a pan: sea and sand slide left by one page, the next page of them is the same picture mirrored (no seam); the beaten one goes with them; she and Bosun swim on; the hunter comes in; only then lanes, numbers, words ("quiet" board until then, or until a hand is on something).
- Two pans (W1->W2, W2->the run) end unmirrored, so the page after the first hunt (stilled.tsx) takes the canvases as they are.
## 15:42 state
- Written and pushed on pelagic/teach: lesson/waters.ts (five steps, two waters), lesson/look.tsx, board/onward.ts, board/slides.ts, live.ts (onward, more, quiet, swims), fight.tsx SWIMS, scene.down (one source for her dark). Tests: test/lesson.test.tsx, test/onward.test.tsx.
- Filmed once: W1->W2 pan, guard->feed without a cut, squids, ink, last blow, pan into the run's first hunt. All good; mended after it: HUD flash at the pan's start, line at the seam, followers that came back up, hand rises.
- Still to film: those four, the wrong way back (guard, ink), SKIP at each step, phone 844x390 touch, MOTION off, fast clicks. Camera: ~/play/teach/cam.sh (heavy place; CLOSE after), new.sh (new player), upto.sh STEP, b.sh.
## 21:25 state
- LANDED on pelagic/screen f945f52655. Board: ready for a stranger, page (the local page) (my live.ts stands for them).
- Last water: Rockfish (no colour, too dear) as ink, four squids. Glow: both strike; heat: Bosun is enough; drift: 3 guards for 4, "Press UNDO" or END TURN and see. Text while a card waits in her arm is `inArm` (waters.ts), said by look.tsx; ring round the three colours. Phone: `low: true`, sentence on the sand.
- From the title with no run: look.tsx `leadsOn` sends newRunPage; turns.ts dresses that turn as going down. A change in the shell would be cleaner: `lift()` to a page the game names.
- The 2.5 s after her death was Scene.placed (her own had left their places); mended, rehearse.test holds it.
- NOT seen on film: SKIP in the middle after the dark was made to lift by itself (onward.ts `lit`). ~/play/teach/batch8.sh films it (k1, k2, k3).
- 21:42: k1 filmed (batch9.sh), clean. Page 5351 stands for the stranger; stop it after (live.ts --port 5351).
