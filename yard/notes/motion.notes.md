# motion: notes (measure and design stage)

Stage task: measure what moves today, count poses, read references, design the motion. No client code changes.
Deliverable: yard/notes/motion-design.md.

## 2026-12-07, reading the code

- rig.ts: breath = vertical scale 1 + 0.012*0.5*(1+sin) over 3200 ms, so sy runs 1.000..1.012. Scale is about the feet
  anchor (actors.ts sets anchor on the feet), so the head moves 1.2% of drawn height peak to peak, chest ~0.7%, feet 0.
  Bystander sway 1.5 px x scale over 5000 ms; waiting figures at half; fighters get NO sway (drift 0 for kind fighter).
  Drunk sway 2 deg on Augie at Drunk >= 3, idle pose only.
- phase per figure: enemy uid*977 ms, string hash for others. Rate is the same for every figure (3200 ms).
- skin A motion (B spreads A): hitStop 40 + 6/pt, max 100; shake 4 px; knockback 20 px eased back 300 ms after
  hit-stop; breathScale 0.012; breathPeriod 3200; flashes 3/s.
- director.hit: attacker pose cut to attack at cue t; lunge to REACH 90*scale over 30 ms (ease.in), recoil at
  impact+hs over 90 to 0.7*reach, then home at t+dur over 150. Wind-up (actStart for attack intent): pull -22*scale,
  squash 0.06, tilt -0.07 rad over 100 ms. Victim: knock set 20 px at impact (a cut, not a tween), eased back over 300
  from impact+hs; squash 0.06 cut, back over 220; shake 4 px alternating every 30 ms for hs+160 decaying; paper flash
  48 ms; pose cut to hit/hurt for hs+120.
- Knock and shake are NOT scaled by canvas width (knockback 20 raw px; shake 4 raw px); lunge is.
- Blocked (absorbed all): knock 6, squash 0.02, shake 2, no pose, no flash.
- Bleed tick: drip fx, squash 0.03 at +100 back over 130, hurt pose 140 ms.
- app.ts renders only when something moves; idles render when they move >= 0.25 px, at most 60/s. ?frozen=1 stops
  idles. Reduced motion drops every move.

## Pose census (catalog.gen.ts + final/B on disk; scratchpad census.ts)

- 47 characters in the manifest; every enemy kind has idle/attack/hit, bosses idle/attack1/attack2/hit/defeat.
  Augie: idle boot lens lips key book drink hurt force look (+6 .left). No enemy has a hurt pose distinct from
  "hit"; no enemy has a wind-up (anticipation) painting; no enemy has a death painting but the 3 bosses' "defeat".
- Derived: debtor -> mugger art (or 7 cast figures), runner -> pickpocket, hales_shadow -> hale, benny_lusk -> benny.
- 24 bystanders (person/<id>): ONE painting each. Waiting figures are enemy idles drawn dark.
- Summons: sewer_rat (swarm, the cellar/pier/homburg), debtor (Ragman's ledger, 7 faces); callers bring others.

## Pose swap geometry (scratchpad poses.py; px at 1440x900, figure ~340 px tall)

- Swapping idle -> hit moves the head 20-110 px back and 10-55 px down for most enemies (Goon -108, Mack -113,
  Dunne -98). idle -> attack moves the head 1-87 px, often BACK (Mack -75, Mugger -84, Benny -86): many attack
  paintings are wind-ups, not contact frames. Leading edge forward on attack: -65 (Benny) to +136 (Ragpicker).
- So the pose cut is by far the largest thing that happens to a figure (50-110 px in one frame) and the rig's
  lunge (90 px over 30 ms) and knock (20 px) ride on top of it: the transform reads as noise under the cut.

## Web reads (step 3)

- critpoints.net hitstop: both fighters freeze at contact; SF2 about 10 frames (~165 ms); Smash shakes the victim
  during hitlag; absence makes hits weaker and harder to read.
- Search summary of fan frame data (SF/GG/Smash): light ~9 f, medium ~11, heavy ~13 at 60 fps (150/183/217 ms);
  Smash scales hitlag with damage; projectiles freeze only the defender.
- Cattenburg devlog (Darkest Dungeon-style, 3 frames): attacker pans forward, victim pans back, the pair enlarges
  toward the centre, background darkens, screen shake.
- gamedeveloper "role of animations in hit effects": a hit reaction starts very fast and ends slowly; cut into it
  with no crossfade; camera shake amplitude/frequency up for heavy hits; FOV punch only 1-on-1.
- gamedeveloper "12 principles in games": enemies get longer, exaggerated anticipation for readability; squash
  and stretch brief and volume-preserving; overlapping action (head/torso lead, arm/cloth lag).
- pixijs.com mesh guide: MeshPlane (subdivided quad, verticesX/Y), MeshSimple (vertices/uvs/indices,
  autoUpdate re-processes geometry each frame).
- BaseMod wiki: StS animates in Spine at 30 fps; a static image character must be split into parts (or quads).

## Capture (notes/motion-tools/capture.ts; clock held, 1000/30 ms a frame, probe + JPEG per frame)

- First pass drew the hit pose late: the pose paintings were still decoding when the clock was frozen; the photo
  also needs two rAFs after the step. Fixed in the tool (1.5 s settle before freezing, 2 rAF before each photo).
- Rest (v2-crowd, v2-crowd5, 6 s): every fighter head 3.6-3.9 px peak to peak in y only (Big Sal 4.7), chest
  2.1-2.8, feet 0, head x 0; top speed 3.5-4.6 px/s. Bystander (Tuesday) 3.0 px x sway + 2.8-3.2 y. Waiting
  1.0-1.5 px. Every fighter on the same 3200 ms rate.
- DEFECT (real, owner-visible, BRIEF 5.13 "pops"): v2-sal end turn, frames 39-44 (t 3439-3606): Big Sal walks
  from behind his desk (x 720) to his slot (x 1109) THROUGH the Goon (x 893); rowFit (layout/encounter.ts, fed
  slot.at(t) by actors.ts rowFigure) shrinks the whole row until neighbours overlap < 1/5: both figures drop to
  ~70% (f39-40), to 5% (h 18 px, f41-42: they vanish and their intent chips fall to the floor line), back to
  70% (f43-44), and pop to full at f45. Strip: scratchpad arrive-strip.jpg. Needs a regression test.
- Jab (v2-sal): Augie walks 343 px in 160 ms (idle pose), waits ~170 ms at the target in idle, the hit cue cuts
  him to "boot" with the -6 pop on the same frame (f14); the Goon reacts one frame later (f15: +24 px knock with
  shake, hit pose, 2 frames of flash), holds the hit pose 200 ms (f15-20) and cuts back to idle. Augie holds boot
  270 ms at the target, then stands in his rest pose ("lips") at the target ~200 ms, then walks back 200 ms.
- Goon's punch on Augie (sal-hit): wind-up 100 ms (pull back 15 px + tilt 0.07 rad), attack pose at the cue with
  -7 pop (f20), Goon at +90 px lunge... Augie hurt pose + flash 2f at f21, knock 24 px, hurt pose 200 ms.
- Peacoat's two swings (elite-turn f46, f53): two identical copies (same pose, same 90 px lunge, same victim
  reaction), 233 ms apart; the second flash only because the 3/s cap allows it.
- Debuff on Augie (+2 EXPOSED): knock 8 + tilt 0.06, 100 ms visible. Debuffs on the Goon: Exposed 21 px for
  100 ms, Shaken a 2.5 px shake for 67 ms. Enemy Block gain (Pickpockets +6): 12 px step + squash, ~370 ms.
  Augie's Grit (Knuckle Up): book pose, 8 px lift.
- Blocked whole (sal-blocked rerun with Duck + Gumshoe): Augie head 7-8 px for 133 ms; no pose, no flash.
- Kill (aim-kill, Haymaker+ 20): Ragpicker hit pose, 2 f flash, ink at +100, drained by +400 (700 ms event).
  Rat kill (cellar): same 24 px knock as a man; the row slides 211 px after.
- Rats' bites: lunge 54-59 px (0.6 reach), 433 ms; bystander Bridget flinches 6 px for 67-100 ms.
- Budget (budget.ts, v2-crowd5, live clock, M4 Max ANGLE Metal): rest 44.6 renders/s (the idles), tick median
  0.2 ms p95 0.3; enemy turn 56.9 renders/s, tick median 0.3, max 0.5 ms (timer resolution 0.1 ms).

## Mesh prototype (mesh-proto.html/.ts)

- MeshPlane 4x16 (64 vertices: under Pixi's 100-vertex batch limit), feet pinned, chest rise 1.6%, nod 0.5% a
  quarter cycle late, hit lean 9% at the head with the hem 70 ms late. 6 meshes each under its own filter:
  deform median 0.0 ms (p95 0.1), tick median 0.2 ms vs 0.1 ms for 6 sprites. Cost is nothing.
- Breath: mesh changes 7185 px over rows 134-461 between phases vs the sprite's 959 px over 134-300: ~7x more
  visible at the same feet.
- Lean via smooth shear BENDS rigid props (the Lamplighter's pole curves at +33..+67 ms). A lean must be affine
  (skew about the feet: Pixi's skew, no mesh) so lines stay straight; the mesh is for vertical-only breath and
  secondary lag (hem, head), with a per-figure "rigid prop" flag that keeps the mesh to breath.
- FINDING (loop order): clock.advance runs the stage's tick before the timeline delivers a cue in the same step,
  so the canvas shows a cue's first frame one tick late (in play: one 60 Hz frame). With the 30 ms strike, the
  victim reacts ~46 ms after the pop at 60 Hz (one frame after it at 30). capture.ts now runs advance(0) after each
  step so photo and probe agree; the first capture's photos were a frame behind on cue frames (numbers unaffected,
  they come from the probe). Recapturing everything.
- Attack paintings come in two kinds (contact sheets, scratchpad poses-*.jpg): contact (Goon, Peacoat, Bouncer,
  Big Sal, Pickpocket, Mack, Ragpicker, Ragman, Coyle, Torpedo, rats...) and RAISE (the weapon up, a wind-up):
  Yard Bull, Flatfoot, Benny, Picket Captain, Sandhog, Bootlegger, Hale attack1+2; Dunne attack1 raise/attack2 down.
- Actions carry `how` (core HowDone): fist knife club hook bite bottle gun flame water earth reach. Multi-hits:
  attack(3,3) Torpedo's Spray (gun), the Peacoat's two swings.
- Recaptured with photo = probe; every number unchanged. Bleed tick: the hit painting shows 100 ms after the -3
  (director.hp schedules it at t+100). Row collapse also in the marked scene (Sal's entrance).
- Hit pause: kept at today's hitStop for small/medium attackers, since the hit window is 220 + hitStop; only a
  heavy blow (heavy/boss attacker or 15+) goes past it, to 140 ms (named).

- The frozen page is unchanged (frozen-diff.ts, every third of the 217 recorded fights at a turn's start, 1440 by 900):
  on the GPU browser 63 of 73 pictures are the same; the other 10 differ in 2 to 4709 scattered pixels (most at most
  29), in the DOM's bottom band, its top bar and a hand card's art; the starting build against itself differs in 7 of
  73 the same way. Those 10 taken again in software rendering: 10 of 10 the same. No rest pose changed.
- Frame time (budget.ts, v2-crowd5: three Goons, Big Sal, a Mugger and Tuesday; live clock, GPU, the frozen art): light
  at rest 54.9 renders a second, tick p95 0.30 ms; its enemy turn p95 0.50 ms, max 0.70. Lively at rest 48.3 renders,
  p95 0.40; enemy turn p95 0.50, max 0.60. The starting build: at rest 43.9 renders, p95 0.30; enemy turn p95 0.40, max
  0.50. The mesh costs a tenth of a millisecond at most; no fallback by class.
- pnpm game: 26 of 27 steps green; `harness tests` fails one test (owner-runs, the bots' order) at the base too, fixed
  on the join branch after this branch was cut (247c541a).
- pnpm gfx (2 pages): typecheck, 475 unit tests, the build, the facts and the drawn specs green; the frames step fails
  49 of 699 pictures (29 frames: words at rest over the cap, a chip or the tell over a face, a word's contrast). The
  starting commit's build fails the same 49 pictures for the same reasons, so none is this work's (the chips and card
  faces are the other run's).
- pnpm gfx:input (2 workers): the resize sweep fails the reward and study screens (cards jump 53 to 79 px on a resize);
  the starting build fails the same two the same way (the fight screen passes). The input specs, run after it: 173
  passed, 3 failed, every motion spec green. scry.spec:291 and seams.spec:16 (the wiki is not built) fail on the
  starting build too; peek.spec:543 (Study's scroll after an upgrade, 44 px) is flaky on both builds (start 1 of 3,
  this 2 of 3).

## State

- Deliverable written: notes/motion-design.md. Tools: notes/motion-tools/ (capture.ts, measure.py, strip.py,
  budget.ts, mesh-proto.html, mesh-proto.ts). Strips: notes/motion-strips/ (today-*, defect-*, mesh-proto-*).
- Client build in packages/client/dist was finished by hand (vite build) after the music download stalled on the
  network in music.ts --ensure (a fetch with no timeout); the art and the stage do not depend on it.

## 2026-12-07, build stage (notes/motion-design.md built)

- Baseline build saved before any change (the starting commit's client with the frozen art) in the run's scratchpad,
  for the comparison strips and the latency measure.
- Built: shared/theme/weight.ts (classes, ACT_LEAD, hitPause/windowPause, defeatMs); durations.ts and timeline.ts time
  the named beats (the store hands the timeline each enemy's class from its known enemies: core's View has no enemy
  id); rig.ts (class idles centred on the painting, skew, the Body deformation, lively fidgets); director.ts (classes on
  every rig, wind-ups by how a blow is thrown, contact on the cue, reactions by class, several hits building, kill,
  wince, buff/brace/stagger/tremble, arrival bob and settle, marks, punch, pauses); actors.ts (MeshPlane 4x16 drawn
  only while the body deforms, the sprite at rest, so a frozen page is drawn exactly as before; rowX for defect 1);
  effects.ts (impact, guard, muzzle, tracer, bottle, dust); app.ts (world container for the punch, a tick after the
  frame's cues for defect 2, the level, the idle clock that holds through a pause at lively); level.ts (?motion=).
- Changed from the design, on evidence:
  - The breath is centred on the painting (the chest goes up and down about it), not raised from it: with the lively
    depths the head rose 3.3% of its height and broke rule 6 (3%); centred it rises at most 1.7%.
  - Phases by placement order, not by a hash of who: a hash put a bystander in step with a Goon (correlation 0.95).
    The nth figure placed takes the rate frac(n x 0.5226) and the phase frac(n x golden ratio); 0.5226 came from a
    search keeping ten figures' breaths under 0.36 correlation over 30 s.
  - The lively rat hop (6 px) is kept though it lifts a rat 7% of its height; only the breath is held to 3%.
  - A blocked-whole hit with no damage (amount 0) braces like a blocked one (it used to show a 6 px knock).
- Seen on screen (capture at light, sal-hit, sal-jab): the Goon's punch lands its painting, its 90 px reach, Augie's hurt
  painting, his 18 px knock and the paper flash on the frame the -7 shows; the overshoot and the recoil to 60% read;
  home by +430 ms. Augie's Jab: two steps in (191 px in the first 33 ms, eased out), a plant, drawn back 14 px until the
  cue, contact on the -6, back home 230 ms after the hit's window with no standing at the Goon (the whole play 800 ms
  against 933). Big Sal's walk-in no longer shrinks the row. The impact star at the design's 14 px read as a speck on a
  340 px figure: 18 px at light, 24 at lively.
- Defect 2 at the root: the stage now ticks at the end of every frame (a microtask after the clock's loops), so the
  canvas never draws a replay a frame behind the page; ticking again only on a cue frame left a held frame after each
  cue.
- The hooks' idle() reads a snapshot rebuilt only on a change, and the 300 ms after another's replay ends on a timer of
  real time: on a held clock stepped a frame at a time it never turned true. The tools and the spec rebuild it with an
  empty select (`__yard.select(null)`) before reading it.
- Time to the next accepted press (notes/motion-tools/latency.ts, held clock, 1000/60 steps), start -> now:
  v2-sal end turn 2583 -> 2583; v2-sal Jab 767 -> 767; v2-aim Haymaker+ kill (20) 1700 -> 1733 (the named +40 pause);
  v2-elite end turn 4517 -> 4517 (the enemy turn's cap holds the Peacoat's longer wind-up inside it); v2-boss end turn
  3200 -> 3317 (the Ragman's named 220 lead); v2-cellar 4150 -> 4150; v2-crowd5 4517 -> 4517. Nothing else longer.
  Nothing the stage draws outlasts the 300 ms after a replay, so input never waits on motion.
- Frame time, five enemies (v2-crowd5, gfx:input, live clock, GPU, real art): light tick p95 0.70 ms (median 0.40);
  lively p95 0.60 ms (median 0.40). The budget is 2 ms; no fallback by class was needed.
- Changed from the design: the travel in "in the lead's last 40 ms" assumed the blow comes after exactly the act's lead.
  In v2-elite a word before the Peacoat's swing put it 94 ms later, and the Peacoat stood at 85% of its reach in its idle
  painting for four frames before striking. The stage now reads the act's first hit off the timeline's pending cues
  (Timeline.pending, StageDriver.firstBlow) and holds the wind-up until it; the enemy turn's cap moves it too.
- The Ragman never attacks in v2-boss (he calls a Debtor). A boss's blow, a raise painting's chop (the Yard Bull or a
  Flatfoot), a gunman's burst and a thrown bottle come from recorded fights (pick-saves.ts; loops/frames.jsonl of this
  game, hash 9de15dfd57599309, taken from the join branch's cache: the same engine, content and bots).
- Seen on screen (the Torpedo's burst of three, a recorded fight): between shots Augie cut back to his rest painting for
  a frame and began to recover, so the burst read as three separate hits. The director now counts the blows the act's
  intent has left (`strikes`): before the last, the victim holds its painting, knock and lean until the next blow; one
  recovery after the last (the design's "one recovery at the end").
- Idles measured from the captures (v2-crowd5, 6 s, the probe's head and the body's rise): light, every man's head 6.7
  px peak to peak (start: 3.6 to 3.9), Big Sal 6.4, the sway 0.55 to 1.0 degrees peak to peak, the feet 0; lively, a
  man's head 9.3 px, Big Sal 9.0, the sway up to 2.3 degrees with a weight shift.
- Strips for the reviewer: packages/client/shots/motion/<move>.jpg (git-ignored), made by strips.py from three
  captures (the starting commit's build, light, lively; YARD_MOTION_SAME_TICK=0, so the start's row shows its frame of
  lag): idle, enemy-punch, arrival, blocked, augie-jab, kill, multi-hit, bleed-tick, debuffs, buff, boss-blow,
  raise-chop, rat-killed, rat-bite, gun-burst, bottle.

- The frozen page is unchanged (frozen-diff.ts, every third of the 217 recorded fights at a turn's start, 1440 by 900):
  on the GPU browser 63 of 73 pictures are the same; the other 10 differ in 2 to 4709 scattered pixels (most at most
  29), in the DOM's bottom band, its top bar and a hand card's art; the starting build against itself differs in 7 of
  73 the same way. Those 10 taken again in software rendering: 10 of 10 the same. No rest pose changed.
- Frame time (budget.ts, v2-crowd5: three Goons, Big Sal, a Mugger and Tuesday; live clock, GPU, the frozen art): light
  at rest 54.9 renders a second, tick p95 0.30 ms; its enemy turn p95 0.50 ms, max 0.70. Lively at rest 48.3 renders,
  p95 0.40; enemy turn p95 0.50, max 0.60. The starting build: at rest 43.9 renders, p95 0.30; enemy turn p95 0.40, max
  0.50. The mesh costs a tenth of a millisecond at most; no fallback by class.
- pnpm game: 26 of 27 steps green; `harness tests` fails one test (owner-runs, the bots' order) at the base too, fixed
  on the join branch after this branch was cut (247c541a).
- pnpm gfx (2 pages): typecheck, 475 unit tests, the build, the facts and the drawn specs green; the frames step fails
  49 of 699 pictures (29 frames: words at rest over the cap, a chip or the tell over a face, a word's contrast). The
  starting commit's build fails the same 49 pictures for the same reasons, so none is this work's (the chips and card
  faces are the other run's).

## State

- Built and tested; strips made. Open: the paintings to ask for (design 4.12) are still asks; the shadow's 15% widening
  toward a lunge and the 60% pause of each blow before a burst's last are not built (the first is barely visible, the
  second is the timeline's and would change the hit windows).

## 2026-12-07, fix stage (notes/motion-look.md's defects)

Plan, worst first: (1)+(10) the row fit read at every fighter's final slot, its drawn scale eased in the director, the
page told the end; (2) bigger hits and attacks at light, a real step at lively, the star readable on the flash, a punch
you can see; (3) Augie's approach timed to his blow, a wind-up he does not stand in; (4) a raise shown only before the
blow, and the -5 on Hale that drew no flinch; (5) heavy and boss wind-ups that never hold; (6) the named beats only when
motion is on; (7) the cut back to rest; (8) breaths seeded from when a figure is first drawn; (9) the same move twice,
and Augie flicking between rat bites; (11) the bystander's idle.
- Done in code with tests (commits e950255b..): the row fit at the slots' ends with the drawn scale eased in the
  director and the page told the end (the wave-in test reproduces the collapse on the old fit: 0.26 at the wave's first
  frame); named beats only when motion is on (v2-boss: 2878 ms at off as before the classes, 2998 at light); bigger
  blows (REACH 110, heavies 1.2 and bosses 1.3 of it, each figure 0.9 to 1.1 its own), knocks (a man 34 at a 12, the
  commonest 7 on Augie ~31 px), leans 6 degrees, lively 1.5 times; the star 26/34 px with a heavy ink rim, an ink heart
  and flying lines, 200 ms; the punch a damped shake over 260 ms (heavy 8, boss 10, big blows 4 to 6, every kill 5, lively
  1.8 times); wind-ups from blow minus the class's lead, never still (a creep and a tremble), bigger; Augie's approach
  ends on the play's first blow (the driver set blowAt after the null-cue return for the play's start: found by the
  store-driven test); a Bleeding tick flinches in the hurt painting and the wind-up is laid again after it (rewind);
  rat bites hold Augie's hurt painting (driver nextOn); idles deeper at light (a man's head ~10 px), the bystander as a
  man with weight shifts; breaths from first draw with searched steps 0.4925/0.56; a 120 ms dissolve back to rest.
- Defect 10's cause, found by logging the director's slot moves in the built page on the wave: the page lays the row
  out for the row scale it reads, which moves the slots the stage fits the scale at; after the wave the fit sat on a
  hundredth's edge (0.8649 and 0.8664) and the page's scale flipped 0.86 and 0.87 several times a frame. Each flip moved
  every slot about 1 px and restarted its 350 ms eased slide, whose slow start moved it a third of a percent a frame:
  the row crept 200 px over 20 s. Fixed twice: the page's scale changes only by more than a hundredth (stage/fit.ts),
  and a hair's shift of a slot ends the move under way there (Channel.retarget). Recaptured: the row stops 3.5 s after
  the press, before input opens; no enemy under 60% of Augie in any frame (look: 50 frames).
- Found while capturing: (a) with the classes' longer reach the Ragman, a few steps from Augie in a painting that
  already lunges, drove through him to his back. A blow from close by now reaches only until its painting meets its
  victim (24 px of overlap), never under two fifths of its class's reach (actors.ts `front`, director.ts `blowReach`);
  a far one takes its class's reach. (b) A guard's arc went on from the last point drawn, so after the striker's speed
  lines an ink line ran across the stage from the striker to the guard (there on the look's build: blocked.jpg, top
  row). Each has a regression test.
- The dissolve back to rest (two paintings at half) read as a double image on the captured frames. Replaced by a
  return: the rest painting starts leaned and stretched so its head is where the painting it left had its head
  (capped at 12 degrees and a fifth of the height) and comes home over 180 ms, fast first. It does not replace the
  in-between paintings: they stay an ask.
- Captured again (capture.ts, held clock at 30 a second, 1440 by 900, the real art; the look's build c331fa84 built
  from git archive as the "before" row). Strips: notes/motion-fix/<move>.jpg, before, light, lively. Numbers
  (notes/motion-tools/fix/measure-fix.py):

| | before | light | lively |
|---|---|---|---|
| The Goon's punch on Augie (7): knock, lean | 21 px, 3.4 deg | 34 px, 5.3 deg | 50 px, 7.9 deg |
| The Goon's reach | 90 px | 117 px | 134 px |
| Augie's Jab: standing before the punch | 1 still frames of 7 before the blow | 0 still frames of 7 before the blow | 0 still frames of 7 before the blow |
| Jab on the Goon (6): knock, lean | 21 px, 3.1 deg | 34 px, 5.3 deg | 50 px, 8.1 deg |
| The Peacoat's swing | reach 60 px; wind-up 9 frames, 4 still | reach 139 px; wind-up 6 frames, 0 still | reach 160 px; wind-up 6 frames, 0 still |
| The boss's blow (recorded fight) | rise 6, pull 30 px, lean 3.4 deg over 6 frames, 1 still; reach 60 px; punch 3.0 px | rise 17, pull 50 px, lean 7.5 deg over 6 frames, 0 still; reach 57 px; punch 7.2 px | rise 26, pull 76 px, lean 11.2 deg over 6 frames, 0 still; reach 65 px; punch 13.0 px |
| Hale: a Bleeding tick, then his blow | flinch at the tick: no; raised 12 frames before the blow | flinch at the tick: yes; raised 7 frames before the blow | flinch at the tick: yes; raised 7 frames before the blow |
| The cellar's rats' turn | Augie out of hurt 3 times; each rat's lunge/hop 69/8, 69/12, 68/11 px | Augie out of hurt 1 times; each rat's lunge/hop 86/10, 93/13, 92/12 px | Augie out of hurt 1 times; each rat's lunge/hop 98/14, 107/20, 105/18 px |
| The gunman's burst | forward 0 px, kick back 10 px | forward 0 px, kick back 16 px | forward 0 px, kick back 24 px |
| A wave of three walking in (the hallway) | 48 frames under 60%; the row last moves 6.2 s after the press, input at 7.0 s | 0 frames under 60%; the row last moves 3.4 s after the press, input at 4.5 s | 0 frames under 60%; the row last moves 3.4 s after the press, input at 4.5 s |
| Idle over 6 s: head up-down / sideways px (five-enemy room) | augie 6.7/4.8; goon 6.7/5.2; goon 6.7/4.0; big_sal 6.4/3.6; goon 6.7/4.9; mugger 6.7/5.7; tuesday 3.9/3.3 | augie 9.2/6.4; goon 9.1/5.6; goon 9.1/5.8; big_sal 8.8/3.2; goon 9.1/7.1; mugger 9.1/7.8; tuesday 7.6/6.7 | augie 12.0/9.7; goon 11.8/9.0; goon 11.8/9.3; big_sal 11.2/5.2; goon 11.8/11.3; mugger 11.8/19.2; tuesday 9.8/10.7 |
| Idle over 6 s (the crowd with Old Tuesday) | augie 6.2/4.5; pickpocket 6.1/4.8; pickpocket 6.1/3.7; tuesday 3.4/2.9 | augie 8.5/5.9; pickpocket 8.4/5.1; pickpocket 8.4/5.4; tuesday 6.6/7.1 | augie 11.0/8.9; pickpocket 10.9/8.2; pickpocket 10.9/8.6; tuesday 8.6/10.0 |
| Most alike two heads over the 6 s (the five-enemy room) | 0.97 (2-5) | 0.89 (1-p:tuesday) | 0.89 (1-p:tuesday) |
| Most alike two heads over the 6 s (the crowd) | 0.95 (augie-p:tuesday) | 0.71 (1-p:tuesday) | 0.71 (1-p:tuesday) |

- Most alike two heads: from first draw the test room's seven stay under 0.8 for the first 6 s at any clock; on the
  captures (a 6 s window starting 2 s after load) the five-enemy room's worst pair is 0.89 (before 0.97), the crowd's
  0.71 (0.95). Any seven sinusoidal breaths have some pair alike over most 6 s windows (a model over 40 s: 96% of
  windows over 0.8, notes/motion-tools/fix/phase-search.py's model); irregular breaths would break that but read as
  gasping. Left as the look rated it: minor.
- Loops on the final code: pnpm game 26 of 27 (the owner-runs test that fails at the base too, fixed on the join
  branch, 247c541a); pnpm gfx: typecheck, 490 unit tests, build, facts (0 mismatches) and drawn specs green, frames
  49 of 699 pictures failing in 29 frames, the base's count and reasons (words at rest, chips over faces, contrast);
  pnpm gfx:input: the fight screen's resize green, reward and study fail as at the base; input specs 173 passed, 3
  failed as at the base (peek:543 flaky, scry:291, seams:16 with no wiki built), every motion spec green.
- Build to play: pnpm wiki:build, then the client with the real art (YARD_ART_OUT=…/final/B), copied to
  art-runs/yard-noir/review/play-build-motion/ in the main checkout with BUILT-FROM.txt (yard-anim, 096dab53,
  2026-12-07). Not served. ?motion=lively or ?motion=off on the address plays the other levels.

## State (fix stage)

- Every defect of notes/motion-look.md has a change with a regression test, but two: 7 (paintings cut back to rest)
  is softened by the head-matched return and still needs in-between paintings (motion-design.md 4.12, item 9); 8 (two
  breaths alike) starts every room spread, and some pair of seven will always be alike over some 6 s.
- Still not built: the shadow's widening toward a lunge; the 60% pause of each blow before a burst's last.
- CREDITS.md and manifest.gen.ts are rewritten by every client build and left uncommitted.

## 2026-12-07, paintings stage (art top-up 4's poses on the stage)

Task: teach the stage the paintings art top-up 4 added (yard/notes/art-topup-4.notes.md in the main checkout), then the
look's open defects that need no painting (the shadow toward a lunge; anything in the strips that reads as a pause or a
pop). Art: final/B as it stood (YARD_ART_OUT); another run kept adding to it during this stage (contact frames for the
Bookkeeper, the Chorister, the Professor, Penhallow and Dunne, falls for Gus, the Bouncer, the Sandhog, the Picket
Captain and Penhallow at 21:16): the stage takes those the same way, with no code per figure.

- How the stage learns a painting: resolve.ts `morePoses(id)` lists the poses the finals' manifest gives the painting a
  figure is drawn as (catalog.ts ART_OF: Benny Lusk is Benny's) beyond its catalog rows, each only with its file on disk;
  sync-art.ts copies every pose the manifest lists for a painting the catalog draws; actors.ts loads them with the
  figure, and the director asks `painted(who, pose)`, which reads the figure's loaded art (app.ts). Without the env's
  word, or with a pose off the manifest or off the disk, the figure moves exactly as before: paintings.test.ts takes each
  new pose out of a manifest (from the list, and from the disk) and compares every rig sample and mark, every 8 ms over
  two seconds, with a stage that knows none.
- A raise painter (any figure with a `contact` painting, and the old list): the raise (attack, Hale's attack1/2) from the
  wind-up's start, the contact painting from the hit's cue, the frame its number shows, held through the hit pause and
  the follow-through, home in the rest painting; it strikes as a blow (a heavy's slam), not the chop drawn over the
  raise. Two blows in one act (Hale's Harrow Remembers) raise again between them. The Bootlegger's bottle: the raise
  through the wind-up, the empty hand from the moment the bottle leaves, so no second bottle stays in his hand.
- The mark: at the contact painting's weapon end (actors.ts `tip`: the alpha's furthest point toward the victim, measured
  at load, its lean applied), frozen where it was first drawn. Found in the strips: most blows come from across the room
  (Benny Lusk 600 px from Augie) and the weapon ends in the air, so a blow whose weapon falls short marks the victim's
  front at the weapon's height. A thrown bottle marks its victim.
- Augie's guard: on a hit Block stops whole (held as a hit painting is, back to rest from where its head was) and for a
  Block card (a skill whose first effect is Block; StageCanvas.tsx `guards`), settling into it while the play lasts. His
  stagger: a hit of 15 or more that gets through (the number on the page), held into a death; the loss's last frame,
  falling into it from the hurt painting (rig.ts `fall`: the new painting starts stretched to the old one's head, at most
  1.5 times, and comes down faster and faster over 120 ms), then sagging forward until the ink closes. Getting up from
  one knee comes back from as far (two thirds of his height; a fifth short jumped 16% of him in a frame).
- Falls: a figure with a `defeat` painting that is no boss (Big Sal, the Peacoat, Ashworth) falls into it at the kill
  (the `defeated` cue), lands at 120 ms with a squash, dust and the stage shake of its class (a heavy 8 px down, 3 across;
  a man none), holds it in colour 170 ms, inks and drains by 540 ms; the beat stays 400 ms (the drain runs past it and
  holds no press). A boss falls into its defeat painting the same way and keeps its named 800 ms.
- Ashworth's attack2: his blows take his two attack paintings by turns over the fight (a count of blows on the rig).
- The shadow (design 4.9, the fix stage's "left"): under the overhead light it stretches the way the body leans, by up to
  a quarter at a blow's 6 degrees, its back edge under the feet (toward a blow, back with a knock or a wind-up).
- Stills found by measure (anim/flow.py over the captures) and fixed, each with a regression test: an attacker stood at
  the end of its recoil (a blocked Goon 200 ms, Augie 100 ms after a Haymaker), Augie stood in his hurt painting between
  the boss's men's blows and the cellar's rats (200 ms) and between a burst's shots, stood in a card's painting after its
  first beat (300 ms and more: a talk, a look, a read, a Duck), stood tall in a buff's hold, and on one knee before the
  loss's ink. A pop: at a step whose pose is not his idle he cut to his idle to walk to a blow (47 px); his idle now counts
  as rest for the head-matched return.
- Captures (capture.ts, held clock at 30 a second, 1440 by 900): the owner's build (art-runs/yard-noir/review/play-build-
  motion, 096dab53, served as it is), light and lively, 28 scenes each: the fix stage's and anim/scenes.json (recorded
  fights picked by anim/pick.ts; a kill sets its figure's HP to 1 and finds the play that kills it, a loss sets Augie's HP
  to 1, Ashworth's two blows set it to 500). capture.ts now waits for the page to take a press before a scene's next act
  (a press during a replay skipped it) and tries a refused photograph again. Strips: notes/motion-paint/ (the owner's
  build, light, lively). Numbers (anim/measure.py):

| Move | owner's build | light | lively |
|---|---|---|---|
| Yard Bull, Flatfoot, Benny Lusk, Picket Captain, Sandhog: painting the frame before its number, then on it | attack, attack | attack, contact | attack, contact |
| Hale | attack1, attack1 | attack1, contact | attack1, contact |
| The Bootlegger's bottle | idle, attack | contact (from the release), contact | contact, contact |
| Duck, then a blow Block stops whole: Augie's painting | book; lips | guard; guard | guard; guard |
| A hit of 15 or more: Augie's painting on its number | hurt | stagger | stagger |
| A loss: Augie's last painting | hurt | stagger | stagger |
| Ashworth's blows in turn | attack, attack | attack, attack2 | attack, attack2 |
| Big Sal, the Peacoat, Ashworth killed: painting, frames in colour, frames until gone | hit, 3, 12 | defeat, 9, 16 | defeat, 9, 16 |
| The Ragman killed | defeat, 15, 24 | defeat, 15, 24 | defeat, 15, 24 |
| A Goon killed (no fall painting) | hit, 3, 12 | hit, 3, 12 | hit, 3, 12 |
| Figures standing still mid-move 133 ms or more, 28 scenes (hit pauses and a loss's held end left out) | 28 | 0 | 0 |

- Loops on the final code (2 workers, final/B as it stood at 22:20): pnpm game 26 of 27 (the owner-runs harness test
  that fails at the base too, fixed on the join branch, 247c541a); pnpm gfx: typecheck, unit tests, build, facts (0
  mismatches) and drawn specs green, frames 49 of 699 pictures failing, 76 with a finding, the base's counts on the same
  art (words at rest, chips over faces, contrast: the other run's screens); pnpm gfx:input: the resize sweep fails the
  reward and study screens as at the base (the fight screen passes), so the input specs ran on their own: 180 passed,
  paintings.spec's 7 among them once its bottle case was told apart (the empty hand shows from the release), scry.spec:291
  failing as at the base, peek.spec:543 flaky as at the base (passes alone).

## State (paintings stage)

- Every painting of art top-up 4 the stage can use is used where the manifest lists it; nothing depends on one that is not
  there. Open: in-between paintings for the returns to rest (motion-design.md 4.12, item 9); two breaths alike over some
  6 s (the look's defect 8, minor); the 60% hit pause of each blow before a burst's last (the timeline's, left as it was).
  Hit pauses (40 to 140 ms of both figures held at contact) are the design's, not stills.
- CREDITS.md and manifest.gen.ts are rewritten by every client build and left uncommitted.

## 2026-12-07, paintings stage 2 (art top-up 5's poses on the stage, the look, the build to play)

Task: wire art top-up 5's paintings (main checkout yard/notes/art-topup-5.notes.md): a recover pose for the Goon, the
Mugger and the Pickpocket (Augie's was rejected three times and is not in final/B), contact frames for the Chorister, the
Bookkeeper, the Professor, Penhallow and Dunne, falls for the Bouncer, the Picket Captain, Gus, Penhallow and the Sandhog;
measure the largest one-frame head move in the hit and attack strips before and after; play three fights at light and
lively at 1440x900 and one at 1024x768 and judge idle, hit reaction and attack against the owner's sentence; the loops;
the build to play.

- Base: f21bc8b3 (the paintings stage). The join branch moved on only in tools/art and notes; final/B (YARD_ART_OUT) has
  top-up 5's 13 paintings and the five grown canvases. The contacts and the falls needed no code: morePoses, `has` and the
  director's raise and fall paths take any figure the manifest lists (checked in the browser below).
- The probe now reads the head as drawn (actors.ts `crown`: the painting's head with every lean, scale, breath and
  return) and capture.ts records at 60 a second without photos (YARD_MOTION_FPS, YARD_MOTION_PHOTOS, YARD_MOTION_TAIL);
  anim5/jumps.py reads the largest one-frame head move after a blow, split into the blow's follow-through (still in the
  blow's painting: the striker's recoil, the victim's spring back after the hit pause) and the way back (every frame from
  the first change of painting after the blow). "Before" is the base built with the probe change alone (97524223).
- The head proxy is the one the returns already used: the middle of the alpha's top 15% (HEAD). For the Mugger it is the
  pipe more than the head, for the Goon's hit his flung arms; a centroid is no better (scratchpad geom2.py). Numbers read
  it; the strips are the check.
- Built (161cf253): Steps cuts carry a blend (rig.ts: the new painting comes from the old one's head over the blend,
  smoothstep); the director times a blend by how far the head travels (BLEND: 6 ms a px, 120 to 480 ms; env.head from
  actors.ts headIn); after a hit the victim goes hit -> recover (held 60 ms as painted) -> rest where it has a recover
  painting, hurt -> rest blended otherwise, and its knock recovers until it comes into its rest painting; a striker's
  change back to rest is blended and its step home takes the blend's time (ease.smooth); a Bleeding tick's return is
  blended; the 3% squash cut in on the change back (itself a 10 px drop in a frame) is gone; the return's head match now
  reads the figure's own lean and the stretched height (it was 9 px off on a striker), up to 20 degrees and a quarter.
- Found and fixed (regression test in motion.test.ts): an act's end cut its figure to rest again 80 ms after its blow's
  return began, and the return started over from rest (Steps.cut: a cut to what already shows from then on is nothing).
- Found in the look and fixed (each with a regression test in motion.test.ts): Augie's walk back from his blow took ui-v2's
  200 ms whatever the distance, up to 150 px in a 60 Hz frame, gone from the target in one picture and home in the next:
  he now walks back at his walk's pace (walkMs), in steps and his walking painting, and takes his step's pose as he
  arrives (ea940191). Figures on one floor line were drawn in the order placed, so Augie walked behind Dunne to punch the
  Sandhog and the Goon lunged from the back of the row behind the Mugger: the figure acting (the lamp's holder) is drawn
  in front of its line (actors.ts depthOf).
- The browser spec (gfx/input/paintings.spec.ts) takes top-up 5's contacts, falls and recovers; it pressed into a replay
  (now waits for the page to take presses), counted numbers on the page (missed one that showed as another went), and
  read a blow of the room as an enemy's when the enemy was cast as nobody (`names` held undefined): fixed.

### The largest one-frame head move (anim5/jumps.py; 60 a second, 1440x900, 11 scenes; px)

"The way back" is every frame from the first change of painting after a blow until the figure stands; "follow-through" is
the blow's own painting after the hit pause (a striker's recoil, a victim's spring back: fast by design, unchanged).
Before: the base with the probe alone (97524223). After: ea940191.

| | light before | light after | lively before | lively after |
|---|---|---|---|---|
| Victim, the way back: the Mugger (Jab) | 47.1 | 5.7 | 48.1 | 6.6 |
| the Goon (Jab; Rough Up) | 13.4; 15.4 | 6.0; 6.0 | 14.2; 16.5 | 7.0; 6.9 |
| the Pickpocket (Rough Up, with Exposed's own stagger on top) | 13.1 | 10.3 | 16.3 | 14.3 |
| Augie, hurt back to rest (five blows) | 12.0 to 39.9 | 2.2 to 6.4 | 11.8 to 39.9 | 3.0 to 9.0 |
| the Lamplighter; the Usher (Bleeding ticks) | 37.5; 26.9 | 5.9; 12.8 | 38.8; 28.7 | 6.5; 15.7 |
| Augie up from one knee into a step that faces left (a turn) | 77.2 | 33.8 | 76.5 | 33.4 |
| Striker, the way back: the Goon (three blows) | 27.9 to 37.4 | 7.6 to 8.2 | 31.0 to 40.9 | 8.3 to 9.0 |
| the Peacoat; Dunne; the Professor; Penhallow | 22.9; 26.8; 30.1; 16.2 | 5.7; 6.4; 6.8; 4.3 | 27.4; 31.6; 33.4; 20.7 | 6.7; 7.6; 7.5; 5.2 |
| the Chorister; the Bookkeeper (against its feet; the rest a row's slide or its walk home) | 21.9; 5.5 | 5.1; 5.4 | 22.6; 6.7 | 5.0; 6.2 |
| Augie's walk back after his blow (Jab, Gumshoe, Rough Up) | 45.3 to 154.1 | 12.0 to 21.6 | 45.4 to 154.1 | 14.0 to 21.6 |
| Follow-through, strikers; victims | 14 to 24; 6 to 10 | the same | 17 to 29; 8 to 13 | the same |
| Any frame of the scene (the cuts into a hit or a strike painting, by design) | 98 to 235 | the same | | |

### The look: three fights played whole (anim5/fight.ts), light and lively at 1440x900, one at 1024x768

Fights, from recorded turn starts, played by a plain policy (an Attack on the weakest enemy, else another card, else end
the turn) on a held clock, every frame photographed at 30 a second: Act 1's Shell Game (the Pickpocket, the Mugger, the
Goon; to its end, a loss on turn 3), Act 2's Rosa Hears Things (the Bouncer, the Bookkeeper, a Precinct Dick, the
Bootlegger; to its end), Act 2's boss, Sluice Gate Nine (Dunne and the Sandhog; five turns). Contact sheets
(anim5/sheets.py) of the rest and of every blow, cropped to striker and victim; some in notes/motion-paint5/. The
Rosa and Sluice sheets are from the build before ea940191 (the walk back, the drawing order); Shell Game was played
again on ea940191 at both sizes.

| The owner's words | Verdict | What the frames show |
|---|---|---|
| "light idle animations" | Met | At rest every fighter breathes and sways: a man's head 9.3 to 9.9 px up and down over 3 s at light, 3.5 to 3.9 px across, its lean 0.6 degrees (the Bouncer 7.1 px, the Sandhog 6.8, Dunne 5.1: slower); Rosa, a bystander, 7.4 px with a weight shift; a waiting figure 1.7 px, dark. Lively: 12.1 to 12.8 px, about a degree. Nothing wobbles. (shell-game-rest, rosa-rest) |
| "reaction animations for when they're being hit" | Met | Every blow that gets through cuts its victim into its hit painting on the number's frame with the paper flash, the star at the contact, a knock and a lean; the Goon, the Mugger and the Pickpocket come back through their recover paintings (hand to the jaw, the watch swinging low) over about 250 ms and stand again by about 550 ms (shell-game-blow00, -01, -06, -07); the Sandhog falls to his knees in his defeat painting and drains (sluice-blow06); 15 or more puts Augie on one knee (sluice-blow07, -17 from Dunne) and a loss leaves him there; a blow Block stops meets his guard (shell-game-blow04). The way back moves a head 2 to 10 px a frame where it jumped up to 47. |
| "and the same for attacking" | Partly | Every striker winds up (draws back; a raise painter shows its weapon raised), lands in its attack or contact painting on its number (the Bookkeeper's ledger, Dunne's valve key, the Sandhog's pick, the Yard Bull's club, the Bootlegger's empty hand from the release), follows through and steps home with its painting's blend; Augie walks in two steps, strikes, and walks back at his walk's pace. What is not met: a blow from the back of the row lands in the air beside the enemy in front, 300 to 700 px short of Augie, while its star lands on him (the Goon past the Mugger, the Bookkeeper past the Bouncer, the Sandhog's pick beside Dunne, the Yard Bull's club beside the Mugger: shell-game-blow04, rosa-blow04, sluice-blow02, light-1024 shell-game-blow15). Staging (BRIEF 5.4). |
| 1024x768 | Met as at 1440 | The same moves at the canvas's scale (shell-game at 1024x768, ea940191); nothing clipped, the walk back and the drawing order as at 1440. |

Left, worst first (none is a fault of this stage's code):
1. A blow from the back of the row strikes the air (above). The reach is its class's (110 to 143 px at 1440), the distance up
   to 700: an enemy does not walk to Augie the way Augie walks to it. A walk in would lengthen an enemy's act (the
   timeline's lead, which times the turn), so it is a timeline change, not the stage's alone.
2. Augie's recover painting: rejected three times by the art run (main checkout notes/art-topup-5.notes.md); his hurt
   painting comes back to rest blended, 2 to 6 px a frame.
3. Getting up from one knee into a step that faces left (Sluice Gate Nine's valve wheel) is a turn: 34 px on the cut, 77
   before. A painting of the turn, or getting up facing right first, would remove it.
4. The Mugger's attack painting back to idle needs a 19 degree lean on the blend's first frame (his head proxy, the top of
   the alpha, is his pipe): a brief shear. The in-between painting (the blow pulled back) is still an ask.
5. The follow-through after the hit pause starts fast by design (a striker's head 14 to 24 px in the first frame at
   light, a victim's 6 to 10).
6. As the paintings stage left them: two breaths alike over some 6 s windows (minor); the 60% hit pause of each blow
   before a burst's last (the timeline's).

### Loops on the final code (ea940191 and its tests; 2 workers, final/B as it stood at 21:39)

- pnpm game: 26 of 27 steps; `harness tests` fails owner-runs (the bots' order), the base's own (fixed by 247c541a on
  yard-join and yard-trunk, in neither this branch nor the join branch it was cut from).
- pnpm gfx: typecheck, unit tests, build, facts and drawn green; frames 49 of 699 pictures failing, 76 with a finding.
  The base (97524223's build, the probe alone, served in dist's place) gives the same 76 pictures with the same findings,
  check for check (words at rest 41, a chip or the tell over a face 22, contrast 15, and 8 more).
- pnpm gfx:input: the resize sweep fails the reward and study screens with the same jumps, px for px, on the base; the
  fight screen passes. The input specs alone: 196 passed, scry.spec:291 failing, as on the base's build. paintings.spec's
  21 pass (top-up 5's five contacts, seven falls, three recovers among them).

## 2026-12-08, the trunk merged (origin/yard-trunk b2d7cebd into yard-anim)

### The merge (d1427354)

No file conflicted. Two files changed on both sides and git merged them line by line; each was read on both sides:

- `packages/client/src/shared/app/store.ts`. The trunk: the new-run screen's variant (`Snapshot.variant`,
  `chooseVariant`, `newRun`'s `tuning`, the page's `?variant=` and `onVariant`, `readSave` told the page's variant).
  The motion: a replay is timed by its enemies' weight classes (`weight`) unless the motion level is off. Joined: both,
  in different methods (`newRun`/`openNewRun`/`toTitle` and `onReplay`); a run of either variant replays with the
  class timing, read from the same settings.
- `packages/client/src/shared/session/save.ts`. The trunk: the save envelope names its variant and its content hash is
  that variant's (`otherVariant`, `slotEnvelope`, `readSave(store, game, page)`). The motion: `Settings.motion` takes
  `"lively"`. Joined: the save holds the variant, the settings hold the motion level; `readSettings` spreads what is
  stored, so a stored `"lively"` reads back.

What the trunk changed under the motion without touching its lines:

- `catalog.ts` `ART_OF` is empty (art top-up 4 painted Benny Lusk and Hale's Shadow their own figures) and
  `figure-shade.ts` `SHADE` is empty. Benny Lusk now draws `char.benny_lusk.*`, contact painting included (sync-art's
  listed poses take it from the trunk's catalog rows). Hale's Shadow draws its own painting, and the motion listed it
  as a raise painter only because it wore Hale's gavel: fixed, below. The shade path in actors.ts is now idle.
- `scene.ts` `insidePicture` moves a waiting group at a spot in, whole; the director reads waiting figures from the
  scene, so a wave walks in from where it now stands.
- `figures.ts` `personShare` takes a person's own figure first (the trapped sandhog lies, 0.21): he breathes as a man.

### Fixes, each with a test that fails before it

- 560e2ae2: the hooks' `loadSave` (fixtures.ts `saveSession`) matched a frame's content hash against the page's game
  alone, so no extra loose frame could load ("the save is from other content"). It now matches the game under the
  variant the state names. variants.test.
- 5ff228e3: Hale's Shadow is no raise painter (director.ts `RAISES`): its own attack1 reaches out at full stretch and
  showed through the wind-up, drawn back and leaning away. It blows as the Ragman does. motion.test.
- b0ce1ae5: under the Smoked Glasses (a boss relic, every intent hidden, V34f) every enemy blow had no wind-up, no
  raise and no contact painting: the stage read an act's attack off the intent the screen shows (StageCanvas
  `attackOf`). The driver now counts the act's hits on Augie off the timeline, and the kind's one `how` says how.
  Found by paintings.spec on the trunk's frames (Hale's Gavel at the Long Stair, a run holding the Glasses).
  motion.test: a Goon's blow moves frame for frame as with its intent shown.
- bed635ab: a Bleeding tick on a raise painter 150 ms before its blow (the Bookkeeper, Rosa Hears Things) drew its hurt
  painting, a frame of idle, then its contact, and never the raise. The wince now goes on into the raise when the
  figure would not stand 100 ms at rest first. motion.test.
- 1aa62121: paintings.spec steps each recorded state under its own variant, so `YARD_FRAMES` of extra loose checks it
  on extra loose's rules.

### Loops (2 workers, port 4891, final/B as it stood on 2026-12-08)

- pnpm game: green at d1427354, 451.6 s: 28 steps; 189 files, 3,500 tests (1 skipped, the sweep); harness 83.
- pnpm gfx: green at d1427354, 430.8 s: 350 frames, 701 pictures, 0 failing; facts 1,750 pages, 0 mismatches, 6 of 6
  plants; drawn 20 passed. Frames: those the trunk's last gfx run drew (`frames-bd066bf3`, from yard-join). The game
  under them is this one but for 60088593 and eb57df9c (a lead's take's words, the run reports), after which the
  trunk's trace gate found play identical; this branch changes no file the frames' hash reads.
- pnpm gfx:input at d1427354: the resize sweep green (the reward and Study screens included); 199 passed, 3 failed:
  paintings.spec's Hale and Bookkeeper contacts (the two motion defects above) and the 5K drag, which passed alone
  (its first two frames under load). At 1aa62121: green in 445.4 s, the resize sweep and 202 passed, scry.spec's and
  the input specs that failed on the motion's old base among them.

### The frozen pictures against the trunk's

Method: `loops/picture-diff.ts take` of every frame at 1440x900, 1280x720 and 1024x768 (1,050 pictures, software
rendering, each drawn in two browsers) on the trunk's build (yard-join's dist) with this build's art folder, and on
this build; then `diff`. 1,049 of 1,050 are the same pixel for pixel; none unsteady on this build.

- `ref/v2-elite` at 1024x768 differs: the enemies' row stands at scale 0.9309 here and 0.9294 on the trunk, and three
  of five enemies stand 1 px further left. It is the motion's row fit (fit.ts: a new fit only for a change of more than
  one hundredth; motion look, defect 10, the row creeping for seconds after a wave walked in), not a rest pose.
- The drawn settings pictures (skin A and B, 1440 and 1024) differ: the motion level reads LIGHT and LIVELY where
  FULL was.
- No rest pose changed: the frozen page draws every figure in its idle painting, as the trunk does.

Against the trunk's own photographs (yard-join, taken at 23:18 on 2026-12-07), 123 of 701 differ. With the same art
they do not (above): art top-up 5 repainted the Bookkeeper, the Chorister, Gus, Penhallow and the Professor (idle,
attack, hit) after that run, and the rest differ by a few pixels in the loop's own drawing (inferred: the same pictures
are equal in software). The three skin A pictures among them were not taken in software (a take draws skin B).

### The motion's specs under both variants

- Loose (the loop's frames): motion.spec and paintings.spec pass inside pnpm gfx:input at 1aa62121 (paintings.spec's
  21, motion.spec's 17).
- Extra loose: the trunk's `loops/frames.extra-loose.jsonl` was of older content (hash 42a37ff4; extra loose is
  585e4441 at the trunk's head, after deeff1a3 and 60088593), so no frame of it loaded. `pnpm game:frames --tuning
  extra-loose --workers 2` recorded it again: ok in 6,198 s, 5 rounds (Drunk 10 first in round 5), 276 frames cover 516
  of 524 items, 0 needed missing; 303 frames with the places. On them (`YARD_FRAMES`), motion.spec and paintings.spec:
  36 passed, 2 skipped: Penhallow's contact and his fall, for which extra loose's frames hold no turn with his blow
  through to Augie and no kill of him (the spec's own skip). motion.spec plays the client's reference states, which
  have no variant; paintings.spec plays the recorded states, each under its own variant.

### The loops at the head (1aa62121, 2 workers, port 4891)

- pnpm game: green in 354.9 s: 189 files, 3,500 tests (1 skipped, the sweep); harness 83.
- pnpm gfx: green in 402.3 s: 350 frames, 701 pictures, 0 failing; facts 1,750 pages, 0 mismatches, 6 of 6 plants;
  drawn 20 passed. The fixes after d1427354 act only in an enemy act, a tick, or a save of another variant, none of
  which a frozen loose frame has, so the picture comparison above holds for the head (inferred, not taken again).
- pnpm gfx:input: green in 445.4 s (above).

## 2026-12-08, a blow reaches the man it hits

Task: the second pass's look found the one place the motion still broke the owner's rule that staging must make sense
(BRIEF 5.4): an enemy striking from the back of the row landed its blow in the air, 300 to 700 px short of Augie, while
its mark landed on him. Then the leftovers that need no painting: getting up from one knee into a step that faces the
other way, and the Mugger's shear on the first frame back from his attack painting. Base: e4387487.

### Measured first

- The paintings as the stage measures them at load (actors.ts `measure`), for Node, which reads no images:
  `reach/geometry.py` writes `packages/client/test/stage/art-geometry.json` from final/B (51 figures, every pose).
- `reach.test`: every hand-to-hand enemy of each act (each kind in its own painting, the Debtor in each of his seven),
  at every place of rows of one up to the act's largest (its enemies and its largest wave: 10 in Act 1), Augie at the
  act's leftmost and rightmost spot on the floor in that step's pose, at light and lively: 6,094 blows, each read on the
  frame its number shows (the striker's painting end, actors.ts `tip`, against Augie's box as drawn then). Figures that
  stand left of Augie are left out: Tar Street's jammed door puts him at 0.8, inside the row, and nothing is mirrored,
  so they have their backs to him; they strike as before.
- At the start, 5,690 of the 6,094 missed: 4,750 ended short of him (median 468 px, 90th percentile 852, most 1,004)
  and 940 drove more than 48 px into him (median 118, most 307: Augie at 0.8, the row against him). Not only the back
  of the row: Augie's median spot is 0.30 of the width and the row starts at 0.62, so a front enemy stands about 460 px
  from him and its 110 px reach falls short too.

### Built

- An enemy whose blow cannot reach Augie from where it stands steps out of the row as its act begins: quick steps with
  its class's bob, leaning into them, a plant, then its class's wind-up from there (director.ts `goOut`, `windUp` from
  `approach`). It strikes so its painting's end lands 24 px into him as he is drawn on the number's frame, his knock and
  stretch included (`meet`), and walks home at a walk's pace after its last blow (`walkHome`). A blow that reaches up to
  1.25 times its class's reach from where it stands takes no step (`SLACK`), and one from close by lands where its
  painting meets him rather than two fifths of its reach on. A shot, a thrown bottle and a call stay where they stand.
- The time, named by class (theme/weight.ts `STEP_OUT`): a rat 50 ms and 1 ms for every 4 px, a man 60 and 1 for every
  3.6, a heavy 80 and 1 for every 3, a boss 90 and 1 for every 2.8 (px at 1440 wide), a dash as Augie's to the enemy he
  attacks. Over the census at light, the median step: a rat 410 px in 153 ms, a man 368 px in 162 ms, a heavy 313 px in
  184 ms, a boss 303 px in 198 ms; the longest 287, 329, 397 and 430 ms (Augie at his leftmost spot, the back of the
  act's longest row). From 14% (rats) to 32% (heavies) of the blows take no step (Augie near the row, the front of it). The
  stage measures each enemy's step (`Director.stepOut`) and tells the store (stage/reach.ts); the store hands it to the
  timeline with the classes at light and lively, never at off; an act that strikes Augie leads by it, and the enemy
  turn's cap (3000 ms) holds the steps on top. With less time than asked (the cap), steps and wind-up share what there
  is. Input never waits: the walk home runs after the act. A skip snaps every figure home (`snap`).
- The enemy turn against the trunk's timing (`turn-length.test`; the trunk is the replay laid with no class and no step,
  the store's own path at off):

| Fight (reference) | Trunk | Off | Light | Lively | Acts' steps at light (ms) |
|---|---|---|---|---|---|
| The cellar, four rats (small) | 3838 | 3838 | 4658 | 4645 | 125, 180, 231, 284 |
| Five on the board (medium, heavy) | 4200 | 4200 | 5069 | 5045 | Goons 78, 125, Big Sal 200, Goon 210, Mugger 256 |
| The Peacoat's (heavy, medium) | 4200 | 4200 | 4752 | 4737 | Peacoat 162, Goons 174, 216 |
| The Ragman's day (boss) | 2878 | 2878 | 3140 | 3135 | the Debtor 142; the Ragman calls, no step |

- With each step out spacing a row's bites further apart, a flurry still holds Augie's hurt painting through to the
  next bite: `HOLD_GAP` 320 to 700 ms (motion look, defect 9; the cellar's turn failed its test with 320).
- Two blows in a row: the figure acting is drawn in front of its line, one walking home in front of those standing and
  behind the one acting (actors.ts `depthOf`, the rig's `homing`). Found and fixed on the way: the first build sent the
  striker home a step upstage, behind the row, and Big Sal, out past the front Goon in the five-on-the-board fight,
  swapped behind him the frame his act ended, mid-pass. `crossing.test` plays that fight through the real store and
  fails any two overlapping figures drawn at one depth or swapped while one moves.
- Getting up from one knee into a step that faces the other way: he rises in the step painting's right-facing twin,
  then turns (director.ts `backToRest`). `returns.test` on the real paintings: up in "lips", then "lips.left", his head
  under 12 px a frame (34 px on the cut in the look).
- A return to rest leans its painting 8 degrees at most and slides it the rest of the way over the blend (actors.ts
  `returning`, `RETURN_SHEAR`): the Mugger's attack painting back to his idle sheared it 19 degrees on its first frame
  (his head proxy is the raised pipe), Benny's 18, the Mack's 17, Ashworth's 11. Leans up to 8 degrees are as before.
- The stage probe reads each figure's painting end (`tip`); `gfx/input/reach.spec.ts` plays a recorded turn with a
  small, a medium, a heavy and a boss blow from behind another in the row, at light and lively, and checks every blow
  that gets through on its number's frame, and that every intent chip and number stays drawn over the stage while the
  figures move (the canvas is under the page, so no figure covers one).
- Found on the way and fixed: a striker killed on its walk home (a blow back in its own act) slid on home while it
  drained; it now falls where it stands (`defeat`; `crossing.test`).

### Strips (notes/motion-reach/)

Recorded fights picked by `reach/pick.ts` (a back-row blow that gets through on an empty end of turn, in a row of five at
most, the look's named figures first), captured with `capture.ts` on a held clock at 30 a second, 1440 by 900, and laid
out by `reach/strips.py`: four rows each (the starting commit at light, this stage at light, then both at lively), the
striker outlined in yellow, Augie's front marked in red, every tile labelled with its ms from the blow's number.

- `reach-small.jpg`: a rat, 4 of 5, behind the Guest from Below and two Lamplighters: it bites at its place before;
  after, it scurries out to Augie's feet and back.
- `reach-medium.jpg`: the Goon, 5 of 5, past the Mugger and three rats: before, his punch lands in the air at the back
  of the row; after, he steps out in front of the row, lands on Augie on the number, walks home.
- `reach-heavy.jpg`: the Sandhog, 4 of 4, past Gus, the Picket Captain and the Torpedo: his pick chops at his place
  before, on Augie after.
- `reach-boss.jpg`: the Ragman, 5 of 5, past three Debtors and a rat: his sprawled hook lunge ends mid-stage before and
  on Augie after.
- `reach-pair-2.jpg`: the Goon, 5 of 5, striking after the Mugger, 1 of 5, who walks home as the Goon steps out.
- `reach-crowd5-4.jpg`: the fourth of five striking one after another (the client's five-on-the-board fight): Big Sal
  walks home in front of the row as the Goon steps out in front of him.

### The browser spec

`reach.spec.ts` (gfx:input, 1 worker alone): 8 passed in 1.0 min on this build. On the starting commit's build (served
in dist's place) all 8 fail on their first blow: a Goon's punch ends 353 px short of Augie, the Mack's 651, the
Peacoat's 105, a rat's bite 214.
- The press after an end of turn (motion.spec, held clock) waits no longer than on the starting commit but for the beats
  named longer, now with the striking acts' steps out read off the probe: v2-sal 2583 to 2700 ms (the Goon's step), v2-
  elite 4517 to 5033, v2-boss 3200 to 3450 (the Ragman's named 120 and the Debtor's step), v2-cellar 4150 to 4883. A Jab
  and a Haymaker+ as before. Nothing waits on the walk home.

### Loops (2 workers, port 4891, final/B)

- pnpm game at c370abee: ok in 362.5 s, 28 steps; 189 files, 3,500 tests (1 skipped, the sweep); harness 83.
- pnpm gfx at c370abee: green in 415.7 s: 350 frames, 701 pictures, 0 failing; facts 1,750 pages, 0 mismatches, 6 of 6
  plants; drawn 20 passed. The frozen page moves nothing, so no picture changed.
- pnpm gfx:input at 6cf66905 (the code of c370abee): the resize sweep, then 210 passed (reach.spec's 8 among them);
  green in 465.4 s. The run before failed motion.spec's four end-of-turn latency checks by exactly the steps out, which
  the check now names.

### State

- A blow reaches the man it hits from every place of every act's rows on the paintings' measures, and in the page on
  recorded fights. The steps out lengthen an enemy turn by their named time: 250 to 900 ms in the reference fights.
- Open: a big figure's head (Big Sal, Hale, the Chorister) rises into the intent lane, and stepping out it passes under
  the chips of the figures in front for a few frames (a measure over the census: 560 of 6,094 blows, the head under a
  chip at some frame; men and rats under the chips standing just over their heads). The chips are drawn over the stage
  (reach.spec), so nothing hides them; the figure's face is under a chip while it passes. A heavy charging low would
  keep it out of the lane, a design call left for the owner's play.
- Figures that stand left of Augie (Tar Street's jammed door) strike the way they face, with their backs to him, as
  before: a staging question for the case, not the motion.
- The other leftovers stand as the second pass left them: Augie's recover painting (an ask), the fast start of a blow's
  follow-through (by design), two breaths alike over some 6 s.
- CREDITS.md and manifest.gen.ts are rewritten by every client build and left uncommitted.


## 2026-12-08, the join's look's fixes (notes/motion-join-look.md)

The trunk moved again (81c2febd: wave 4a, L2, the art tables under games/four-dollars/art) and merged with no conflict
first (8cb9239c). Each defect, its cause, the fix and the test that fails before it:

1. **The glide** (a striker out and home in its standing painting). Cause in the stage: every walk was one eased move
   (`ease.smooth`) under a 4 px bob, so the feet travelled at an even pace. Now every walk out of the row, home, along
   it and in from a wave goes in strides (motion.ts `strides`, director.ts `STRIDE`): each stride starts and lands still,
   lifted 9 px for a man at light (lively 13.5) with a squash at each landing. crossing.test: within 4 ms of a landing a
   striker moves under a fifth of its mean pace (the even pace: 6.4 px where 0.85 was allowed). The legs still do not
   move: a step painting per kind, or a turned walk home, is ask 10 (motion-design.md 4.12).
2. **Augie's long dash.** Cause: the play laid its first blow 140 ms after the card left the hand whatever the distance.
   The stage now tells the store how long the dash needs at 3 px a ms (director.ts `dash`, stage/reach.ts, timeline.ts
   `Replay.dash`), and the blow waits for it; the dash goes in strides. dash.test: the cellar's far man (1,109 px) gets
   442 ms, no 60 Hz frame moves Augie 90 px (238 before); a near Jab (346 px) is laid exactly as before.
3. **The card over Augie's face.** Cause: the play point hangs in the gap Augie now dashes into. A played Attack hangs
   behind his back (encounter/model.ts `playBehind`, fx.ts), where he stood; other cards as before. fx.test.
4. **Bar Brawl from his place.** An Attack at every enemy now goes into the row: to the first man it hits (the store gives
   the dash its time), on to each in turn on his blow (driver.ts `nextBlow`), and home after the last; at a man he has
   his back to, or close by, it sweeps from where he stands as before. dash.test.
5. **The Bootlegger half out of the picture.** Cause: a wind-up drew back its full size wherever the figure stood. A
   wind-up now has only the room behind its figure to the picture's edge (director.ts `roomBack`, actors.ts `back`), and
   steps toward Augie instead when the painting already reaches the edge. motion.test. The busy crowd of eight is the
   room's content; left.
6. **The row sliding over the dead.** Cause: the gap closed 60 ms before the fallen figure had drained, in one eased
   slide. It now waits for the drain and walks in strides. director.test.
7. **The rat behind Augie in the cellar.** Left: nothing is mirrored (the maintainer's ruling, 2026-12-03); a rat facing
   right is ask 13.
8. **A blow Block takes whole on an enemy.** Enemies have no guard painting, and the brace was 6 to 12 px. A figure with
   no guard painting now braces twice as hard and leans 4 degrees into the blow. motion.test. A guard frame for the
   regulars is ask 12.
9. **The trunk's wave pop.** Cause: `waveIn` deleted every waiting figure of the wave at once, and each arrival after the
   first came 350 ms later. Each now stands until its arrival walks in from its spot; the driver counts the wave's
   arrivals, so one no arrival takes fades out (rule 55's cap). A walk in from a raised spot is timed by its whole way,
   down included, in strides. staging.test (the second Goon of v2-crowd's wave: 1 figure drawn for 350 ms before),
   motion.test (the viaduct: 242 ms before, 486 now).
10. **The trunk's Buzzard.** Cause, found by playing the expert's run on seed 1056003 through the store: every fight
    numbers its enemies from 1, and the store's memory of them (`knownEnemies`) kept an earlier fight's enemy, and the
    figure its cast is drawn as, under the uid while the hit points matched. The scene lays a figure out by that figure
    (scene.ts `drawnAs`), so the Buzzard took an earlier enemy 1's height (a Butler's share is 1.05: 357 px, the look's
    "about 360"); a run loaded from a save starts with an empty memory. The store now forgets the last fight's enemies
    when a fight starts (store.ts `startsFight`). enemy-memory.test: Ninth Street's enemy 2 was still Ashworth's footman.

### Loops (2 workers, port 4891, final/B), at 087434cf

- pnpm game: ok in 177.5 s; 195 files, 3,516 tests (22 skipped).
- pnpm game:frames: ok in 2,245.6 s on a loaded machine (two of the lock's slots; another run held two more).
- pnpm gfx: green in 434.7 s: 350 frames, 701 pictures, 0 failing; facts 1,750 pages, 0 mismatches, 6 of 6 plants;
  drawn 20 passed. The client's unit tests: 85 files, 573 tests.
- pnpm gfx:input: the resize sweep, then 210 passed; green in 469.4 s.
- In the page (capture.ts, v2-crowd5's end of turn at light): each striker steps out, lands its blow and walks home in
  strides, its feet lifting 5 to 9 px between landings; no page error.

### State

- Left, each an ask (motion-design.md 4.12, items 10 to 13): legs that move on a walk, Augie running, the regulars'
  guard, a rat facing right. Left as content: a room of eight is busy while strikers pass through it.
- A far blow by Augie now takes the time his dash needs (the cellar's far man: about 300 ms more than before); a near
  one is laid as before. An Attack at every enemy waits only for the dash to its first man: his moves between men fit the hits' own spacing.
