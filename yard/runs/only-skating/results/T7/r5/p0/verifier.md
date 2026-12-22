# T7 r5 p0: verifier

Stage T7 (the slice) of `only-skating`, round 5, 2026-12-20. I checked the lane at `10c0ea97c` against the rule text
and the owner's rows. I fixed nothing. Paths are from the lane's root (`yard/...`, `docs/...`, `art-runs/...`) or the
run folder (`run/...`). `client/` is `yard/games/only-skating/client/`. Logs, shots and the mutation tool are in my
scratch folder.

## In one line

The desk slice plays. A click plays a card with no foe, and a right click shows a card's upgrades. Each kind on the
line's bar explains itself and opens its wiki page. But four gates still fail, all on the phone and the hand's names.
On the 3D stage, nine of the fifteen parties are one bare coat figure. The spot and the run page's kinds open no wiki
page. Three behaviours the owner asked for have no test that fails when they break.

## What I checked, and how

- **Typecheck and suite.** I copied the game into my scratch and linked everything else to the lane. `tsc` is clean
  on `client/` and `client/test/`. The client suite passes 360 of 361. The one red test is my copy's own path:
  `vigil.test.tsx` compares a path the harness resolves through the link.
- **Deliberate breaks.** I made 39 breaks, one at a time, each on a copy of the files. 32 were caught. Each break that
  passed its own files was run again on the whole suite.

| Break | Caught by |
|---|---|
| a click plays nothing; a drop on the stage plays nothing (LN503, LN508) | fight.test |
| the Last Park's case id read with underscores (fix 1) | shape, fight, facts |
| the bar's act for the park; each god's count, in the truth and as drawn (fixes 2, 3) | facts.test |
| perches chosen at each window size; any foe on a perch; LEAST_TALLEST 0.22 (fixes 5, 6) | fight.test |
| the phone key's faces as anchors; a card too dear as `aim` (fixes 7, 8) | phone.test, hand.test |
| Velvet "He"; the Shop in one row; no loss line (the pages unit's three) | looked-r2, removal-ends, looked |
| spin's and grind's popouts; a spot drawn as spin; act 2 in the Deep End | terms, words, look, ahead, shape, fight |
| no upgrades; the top tier dropped; an upgrade with the base card's words (LN528) | peek, engine |
| Walk on gone; a price word at rest on a blessing (LN597, LN577) | offer.test |
| Velvet's hang beat; the card-slug pose (LN620, LN331); `heroArt` with no gods | beats, vigil |
| a4-free back to "eight of them"; the acts' names marked as terms | story.test, terms.test |
| the counter's feat by act; the kicktail's "End turn" words; a spot's kinds cut to one | fight, seen, ahead |
| the phone's coin | phone.test |
| **the counter ("N more to clear the next debt") not drawn (LN615)** | **nothing** |
| **Grip drawn as 0 whatever she holds (LN600)** | **nothing** |
| **a phone tap on a card with no foe plays nothing (LN503 on a phone)** | **nothing** |
| **a phone tap on a card with a foe picks nothing up** | **nothing** |
| `KIND_FOR` changed; the line's and bar's own wiki click removed | nothing, and none should: the shell's popout and click do the same, so this code never runs |

- **The build in a browser.** I used the integrator's build of `d75b0d10`, whose client is the client at the head. I
  ran it at 1440 by 900 in the browser slot and loaded frames through the page's hooks:
  - each kind on the line's bar, Grip and Energy: the popout says what it is for, and a click opens its wiki page;
  - the run bar's spot and the line's spot: a popout, but a click opens nothing;
  - the map key's "Spin", "Grind", "Hands" and "Flip": no popout at all;
  - a click on a hand card with one play and no foe plays it (revision 0 to 1, line 0 to 4);
  - a right click on a reward card holds its explanation, with Feeble+ drawn as a card;
  - on the 3D stage, the Wrights (`encounter-a1_first_shrine`) and the Teeming (`encounter-a2_first_swarm`) are the
    same bare coat figure;
  - the Shop lays out the whole deck as its removal row;
  - a won run ends on a bare "You won".
- **The gate.** I read the integrator's verdicts at `d75b0d10f`, whose client is the head's, fault by fault. I did not
  run them again: a fresh `pnpm gfx` at load 120 to 135 would take hours.
- **The screens.** I looked at the seven composed screens and the scenes at 1440 by 900 and 1024 by 768.

## Found

1. **The phone fails three gates** (worst 3): `screen.phone-press-size`, `screen.phone-fits` and
   `screen.phone-no-hover-only`. The faults that are the game's own:
   - On a phone, a hold on the line opens its Grind cell's words, not "Your line" (`fight`).
   - Some things a finger presses are under the 44 px press floor:
     - UNDO, covered to 48 by 14 under a pending choice (`whistled`);
     - the bar's Rules, Map and Deck controls, and "You owe 1 debt", short by 1 to 3 px;
     - a Bailiff's sign nested in his god's mark: Dues at 26.5 by 4 (`last`);
     - Skate with her at 82.5 by 35, and plates squeezed by their neighbours on `boss-let-go` and `last`.
   - Some words are under the phone's floors:
     - rules text at 11.8 to 11.9 px on the Shop's, the fix's and the deck's small cards;
     - "Brace" at 10.9 px.
   - Some words or pictures are cut:
     - card names cut: Handplant on the line's frames, Feeble on `boss-act-1` and the Act 3 home scenes;
     - "Hard fight" and "Shop" cut past the run page's key;
     - the act's page scrolls with no end shown (`fight-map`);
     - a scene's words cut at 800 by 360 ("This square has been acquired by Lord Al", `scene-a1-mid`);
     - the key's "Shop" and "Rest" past the window's bottom under the scenes.

   92 or more faults are the shell's rarity corner (ask `T7-rarity-phone`). Four are the shell's title settings, ON and
   OFF past the bottom at 932 by 430, and no ask names them yet.
2. **`screen.clipping` fails** (worst 2): "Handplant" is cut by 1 to 2 px in the hand at 1024 by 768 (`last-velvet`,
   `last-receiver`). The shell's name fit stops 1 CSS px over the box, and the check fails a name more than 1 px over
   (ask `T7-name-fit-scale`).
3. **The spot and the run page's kinds give no wiki page** (worst 2; LN496, LN606). I saw this in the browser:
   - The run bar's spot (`client/bar.tsx` `SpotKinds`) names the spot and the kinds it helps. It does not say what
     those kinds are for, and a click opens nothing.
   - The line's spot (`client/line.tsx` `Spot`) is titled "This fight's spot: Stairs". No term has that name, so a
     click opens nothing, though `wiki/terms.ts` has a "Spot" term.
   - The map key's kind words (`client/grid.tsx` `KeyItem`) and each stop's kinds tag (`KindsTag`, `aria-hidden`)
     have no popout at all. On the run page, the place a player reads the kinds, no kind says what it is for.
4. **On the 3D stage, nine parties are one bare figure** (worst 2; LN269, LN520, LN519). `client/skin/cast.ts`
   gives every foe id with no rig the `plain` rig. That covers provost, marshal, sister, wright, shrine_walker, crawler,
   swarm_mother, bought, privateer, huntsman, mummer and seer. Each is drawn as the same bare-headed man in a long coat,
   holding nothing. The Wrights' brass hands, the Sisters' swords, the Huntsman's gun and the Teeming's crawling heaps
   are all gone. The 2D fallback's stand-ins do carry each party's prop. The architect's decision 2 says these parties
   "stay stand-ins", but on the stage the owner plays they are not. No composed screen and no test draws one.
5. **Story lines mark rule words mid-sentence** (worst 2; B5.21-words). Velvet's "Nice line down the steps." draws
   "LINE" in small capitals as a term (`scene-a1-home`). The cold read got it in three pieces, and all three readers cut
   "Nice". The integrator named this one. The terms' forms reach the story's captions.
6. **The scenes and seams are not grimdark** (worst 2; LN518, L58). The row scenes and the act seams are flat cartoon
   stand-ins on the zine's pale skyline, with ochre windows (`scene-a1-home`, `scene-a1-mid`, `seam-1-2`). In
   `a1-home`, Velvet stands on the flags. The bible's picture has her sitting on her board on the rail, her shadow
   bigger than she is. The art check reads 111 of 165 scenes outside, and the seams' stand-ins lead orange.
7. **Removing the counter passes every client test** (worst 2; LN615). With `line.tsx`'s `Counter` not drawn, the
   suite stays green.
8. **Grip drawn as 0 passes every client test** (worst 1; LN600). Only the gate's `screen.truth` would see it, in a
   browser.
9. **The phone's taps have no test** (worst 1; LN503). A phone tap that plays nothing on a card with no foe passes the
   suite. So does a tap on a card with a foe that picks nothing up. `phone.test.tsx` checks that a control exists,
   not that pressing it acts.
10. **The composed boss screen shows 999/999 health** (worst 1). It is planted, and no run ever has it
    (`final/vigil/screens/boss-*`).

No defect I found stops a player going on.

## Open

1. The phone gates, the game's own faults (finding 1).
2. The phone's rarity corner (ask `T7-rarity-phone`).
3. `screen.clipping` on "Handplant" (ask `T7-name-fit-scale`).
4. The look's band, `art.screens`: the boss screen is busy, the home, the offer and the run page are dim, 38 of 83
   outlines are lost, 111 of 165 scenes are outside, and the seams lead orange. Findings 4 and 6 are part of it.
5. The Shop's removal shows the deck before a click and takes the card at once (LN539; ask `T7-removal-back`).
6. No run reaches Act 4, Velvet or the secret ending (LN613, LN614, LN620 to LN622; ask `T2-fourth-act`). A won run
   ends on a bare "You won" (ask `T7-act3-ending`).
7. On the 3D stage every trick is one blend and Velvet does not hang (ask `T6-cinema-pose`).
8. `pnpm gfx` is red on three scene frames, because words under an opaque panel are counted (ask `T7-covered-words`).
9. `gfx:input` has two reds: the line's drag ghost keeps its first size (ask `T7-drag-refit-thing`), and the stage
   contract's replay picture differs (ask `T7-stage-warmup`).
10. Asks `T7-held-tips` and `T7-upgrade-peek` are still marked open in `run/asks.jsonl`, though the merged trunk answers
    both.

## Left

- The lookers' play of the build by mouse at 1440 by 900 and 1024 by 768, and by touch on a phone.
- A fresh gate on this head. I read the integrator's verdicts and did not run them again.
- The nested explanations (LN537) beyond the integrator's `explain.spec` run.
- The phone in a browser. I read only the gate's faults.

## Carried and dropped

Nothing of the last result is mine to carry. I hold this round's work to the rows, and the last round's to nothing.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I read the integrator's gate verdicts and did not run the gate again | Run `pnpm gfx` and the gate myself | The verdicts are at `d75b0d10f`, whose client is the head's; the machine stood at load 120 to 135 | Run the gate on the head |
| I count a removed counter (LN615) as worth 2 and Grip as 0 as worth 1 | Both 1 | The counter is a judged row with no check behind it. Grip has `screen.truth` behind it in a browser | Change `worst` |
| I count the parties' plain 3D figure as a finding of this stage | Leave it to G1 (LN493) | The slice plays on the Theatre, and it draws them worse than its own 2D stand-ins | Mark it not mine |

## Late notes

Read at the start, at each append to my notes and before finishing: 239 rows, LN257 to LN669. No row was added while I
worked. Every id is in the result.
