# T7 r1 p1 looker-rules: notes

## 1. Start (2026-12-15)

- Lane: yard-trunk-lanes/last-train/graphics. Scratch: lanes/last-train/scratch/T7/r1/p1/looker-rules.
- Late notes read: LN209..LN394 as in brief, plus LN395 (new, T5 shop price; not mine).
- No earlier notes of mine. Plan: read p0 results, then play the build by mouse at two sizes, then run the gate, then check rows one by one.
server pid 44473 port 53560

## 2. Static reading while waiting for the browser slot (held by other games' lookers)

- Gate verdicts at p0's end (game scratch checks/last-train/verdicts/T7.json): every gate passes; screen.scene-shown and page.credits-shown examined 0 (vacuous). art.screens band fails 27.
- Story scenes (a1-call, a1-switch Buck, a1-mid Devil Rides Up, a1-late Back Car) exist in bible/story.ts and never play: ask T7-scene-days open to gameplay. Confirm in play.
- Title logo final still a lightning bolt (logo.last_train); fixer changed only Codex's words. CowTrain/CowTrans marks wired.
- No Theatre commit named in the stage note: renderer slot open is right.
- Intro: two screens, owner's words verbatim (LN210). CREDITS empty; audio null (LN202 is J1's).
- Frames from p0's gfx (packages/shell/gfx/out/last-train/shots) pre-scanned: title (lightning-bolt logo), chart (future days drawn as five-kind glyph groups, not a kind: LN22), fight, Devil riding in Act 3 still in rose vest (L58, LN279 f2/f4; Codex repaint pending), intro bar shows money (T7-early-intro-money may be met by the shell now; verify).
- Finding candidate: the intro drops the bible's a1-intro middle (Devil's desk: "Name?" "Daisy." "...lot nine hundred and four"), a fact the bible says every run must see (villain.bought); the loss ending then says "Back in line, nine hundred and four" cold. Intro is client/intro.ts, this lane's.
- Bible facts "every run must see" (story.ts section 3): only hook.died, hook.stole reach the screen before the ending; villain.bought, hook.road, world.guard, boss-1.tie, boss-1.harm ride on scenes that never play (T7-scene-days) or on the intro lines the client cut.
- LN211: card names (32) carry ~2 puns (Steer Into It, Cowcatcher), fittings 1 (Cowbell), foes ~1 (Yard Bull); puns live in scene/place names that mostly never reach the screen.
- Stage sample (p0): figures engine, car:n car_empty, caboose car_caboose, hero player ✓ LN330; pose beat before attack ✓; whole turn has no car fire (no card laid); multi-target/multi-hit none (T7-sample-reach).
- Ten flatcars: Daisy's head pokes through the cab roof (HERO_LEAST); screen lens, mention only.
- Waiting on browser slot behind last-train looker-screen (pid 71590).
- 11:15 slot passed to beast's first-timer; still queued. Read looker-screen and looker-first-timer reports: avoid repeating their screen/first-time findings; cite them where a row of mine rests on the same defect.
- Text game (seed 7): Yard Bull lays Drag 2 on turn 1; a lone car on flatcar 1 then sits out (Drag counts coupled cars from the rear). First fight of every run.

## 3. Mouse play, 1440x900, Regular (11:40 to ~12:20)

- Title -> intro (2 screens, money in the bar) -> Yard Gate -> reward (Coupling Rod) -> chart -> Heelers -> Steam Hammer -> shop (Hot Box, 129->79 money) -> Brand Inspector (hard) -> First Berth (Hot Box) + Salvage Crew -> straight into day 5 Rustlers at 8 HP -> lost. Loss ending: "Back in line, nine hundred and four" (never shown before).
- LN214/215/218/222 hold: lay costs 1, couples at the whistle and fires once, then fires from the engine back each turn start; coupled cards leave the draw (10 = 2 coupled + 5 hand + 3 discard); each car's piece is drawn.
- No scene at day 2 (First Switch), none at the midpoint (Devil Rides Up). Fight close lines ("Tell him it was open.") only in the narration, never drawn.
- Coupling Rod coupled on flatcar 1: its car says "Swap two carriages. Activate both."; the log: no swap, car 2 fired (B5.29-page-says, T7-early-rod-ends/T7-car-words). page.says-true passed: it does not read the car's tooltip.
- HARD's tooltip: "Harder fights, and less healing after them." No word of the Ear Tag it adds.
- Chart day 3 said days 4 and 5 could hold a stop (2 left); midpoint Rustlers turned up fixed to day 5, day 4 stops shut by the day-3 shop, so no stop before the boss; the run went from the Berth page straight into day 5 at 8 HP (LN22).
- Train idle: whole train bobs a pixel; ground, sky and wheels still (LN221, T6-moving-ground).

## 4. 1024x768 Hard, close, report (to ~12:30)

- Hard: deck 11 (Ear Tag: "Hard puts it in your deck, and nothing takes it out. Your lot number from the yards."); HARD's tooltip names no Ear Tag.
- At 1024x768 the intro's last CONTINUE overlaps END TURN: a second press ended turn 1 with nothing played.
- Browser (my driver) and my play server closed; slot handed on.
- Late notes at last read: 58 rows, LN209 to LN395, unchanged.
- Report written: run/results/T7/r1/p1/looker-rules.md (11 findings, worst 2 at most).
