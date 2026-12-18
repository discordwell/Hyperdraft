# G2 r1 p1 looker-first-timer: notes

- Start. Late notes read: 131 rows, LN6 to LN416 (last LN416). G2-placed: LN399, LN400, LN401, LN402.
- Lane: the graphics lane. Scratch: the seat's scratch folder from `pnpm yard stage scratch`.
- 16:05 Build played: a copy of the lane's dist/beast (build.json "a6612770-dirty": the lane at a66127700 plus the p0 fixer's uncommitted work; no file under games/beast newer than the build). Copied to scratch build/, served by the bundled play server from scratch (run logs to scratch runlogs/), driver under the browser slot (lock.ts --browser, run from the trunk). Nothing written in the lane.
- Before-reading (LN185(3)): I have read the late notes and the p0 integrator, verifier and fixer reports, not the game's docs, rules or tooltips.
- Run 1, Regular, 1280x720. Title: NEW RUN (play disc), SETTINGS, CREDITS; tips plain. New-run page: REGULAR/HARD with tips. Intro: three pictures over the already-drawn fight page, SKIP/CONTINUE, dots. Clear: I'm the Beast, day 99, doors opened, "Everybody back in".
- LN185(3) BEFORE (fight 1, three moths, at rest, no tip hovered):
  - bars: card "Put up 6 bars. Quiet."; the cage's plate "▥ 0 / →| 0". Guess: how strong the cage is. "→|" unknown. Nothing at rest says what bars do.
  - Fright: card "Frighten a thing 5. Loud 1."; each moth "0/8". Guess: at 8 something happens. Nothing at rest says what.
  - Hype: nowhere on the page.
  - pot: nowhere.
  - days on the door: nowhere on the fight page (the intro's picture has tally marks on the wall).
  - Also unknown at rest: "Loud 1"/"Quiet", the box "4" under each moth, "✸4" over each moth, "✸12" under END TURN, a little monitor by the Beast, a round face top right, eye 214 / thumbs 1 / bell 0 SUBSCRIBED, left column "↓5 ↑0 [book] ⊠0". No energy and no card cost.
- 17:05 Run 1 (Regular, 1280x720) WON at 6/70: F1 three moths (held the door on two, t2), Nan's trophy (Biscuit Tin), the Tenant (one moth), Director scene, row-3 Unknown (chair), auto to the Coat Rack (dare won), Rest (Ruth x3), auto to row-6 lockers, Shop (bought Hold Still, took out a Surprise!), Hard 8D A Thousand Eyes (Bullhorn, A Hundred Days), auto to Shop 9F, auto to Cell Nine, Rest (slept +21), the Counting Man (held the door for 38 to win). Act close, end card, cover, Past Videos, The Book. No console errors. Shots 001-130 in scratch shots/.
- Findings so far (shots in scratch):
  (a) A door shut on two draws two cells, one per thing, at their own places, while END TURN's tip says "one cell" and the pay counts one cell of two (square of its head count: 4+1=5). Coat Rack t1->t2 (shot 058), Cell Nine (098), boss (113). The page draws a rule the engine does not have; cells pay by head count, so it misleads on money.
  (b) Hype hidden: took The Biscuit Tin ("Start each fight with 3 Hype") and Wait For It ("Gain 2 Hype"); no Hype count on the fight page until a card that reads Hype was in the deck (shots 028-030 vs 043). Nothing on the page says why. Cause: client/cage.tsx CageCounts + mechanics/cage/words.ts hypeShown (by design "LN175 as built"). Also the Hype tip says "It starts each fight at 0" with the Tin held.
  (c) Rest: map tip "Ruth makes three of your cards better"; Rest button tip "Pick one card of your deck, and she makes it better"; page heading "MAKE ONE CARD BETTER" each of three times, no count of picks left; after the first pick SKIP says "Leave without making a card better" (shots 062-066). studyUpgrades is 3.
  (d) Hard rooms walked past: counted in the bar (↑n) and said to wait "further on" (live region only: "climbs the stairs ahead of you to the front gate"), but no page says before a choice that passing a hard room costs anything; the Hard fight tip says only "Win a trophy and a card". D9 counted as walked past though unreachable from D8 (route choice at row 7 decided it). Shots 076, 091, 092.
  (e) Carried from T7 r10, still there: Nan named cold before her scene (023/024); pages go on with no map seen (Unknown->Coat Rack 047, Rest->lockers 066, Hard->Shop 091, Shop->Cell Nine 093); CONTINUE after a won run replays the close (126); the Tenant's man is a fallen body on the floor and "he waved" (028, 040); "Gus" named cold (073); Keter cold in the close (122) though The Book names classes.
  (f) The push chip's picture is the thing's class mark, but its tip says only "PUSH: n"; the class is named only in The Book (067, 130). Mixed Company pays per class.
  (g) LN402 live: "A Prize Nobody Asked For" dealt and held in hand on fight pages (067, 094, 109).
  (h) A Hundred Days face at 1280: picture squashed to a thin strip, keyword underlines cross the next line (094 crop).
  (i) A fight won ends within 250-500 ms of the door: the last cell is barely seen (032-039).
- Fixed since T7 r10 (seen working): click-twice plays a one-way card, tip says how; one-target cards say "Click it twice, or drag it onto <thing>"; rested panel has GO ON; days tip no longer says "changes nothing".
- Late notes re-read 17:05: 131 rows, last LN416, none new.
- 17:50 Run 2 (Hard, 1024x768): SKIP on the intro; fight 1 two guards: let the cage burst on purpose (guard out at 7/14, Cornered 1, hit 9), caged both next turn and held the door for 18: no lock (LN152 holds). Nan's same three trophies again (Party Popper). Fight 2 (Coat Rack: chair + 2 moths) won with three in one door. Settings: one tuning only; NAMES toggle (off by default) writes Bars/Push/Hit/Draw/Discard/Used up under the glyphs. Fight 3 (two chairs + guard) won. Run left saved at row 4, 19/70.
- More findings:
  (j) Stuck tooltip: at 1024x768, pointer resting on Encore (5-card hand), play it by click twice; the draw re-lays the hand to 6 and Duck slides under the pointer; "PLAY DUCK" tip then stays open over the hand (covers the Surprise face's words and the Duck spine) after the pointer leaves, and comes back after hovering other things; cleared only after the next play (shots 177-179).
  (k) Fight start: the cage plate, the Hype chip and END TURN's "✸12" are drawn before the Beast and the things walk in (shots 190-199, the first 5 frames).
  (l) Buffering (Hard's curse) says "Nan never takes it out" on Hard fight 1, before Nan is met (134).
  (m) Auto-travel again: B2 fight -> row-3 fight with no map (185).
  (n) Days: the rules read nothing of the days (mechanics/cage/index.ts: "Nothing reads ... the days on a door"), and the page says only what raises them: LN171 stands.
- Resize sweep on a fight page 1024->1100->1280->1440->1920->1180->1024: only the stage's idle and particles change after each resize (2-4% of pixels, all inside the stage); no pop, jump or blank.
- 16:46 Browser (driver) quit, slot released (lock listing: the next holder took it at 16:46); play server stopped; no process of this seat left.
- LN185(3) AFTER: bars clear (cover the push, else 2 health a bar short or a burst; stay up while the cage is empty); Fright clear (full runs in; past the nerve is panic, pushes harder, Duck/Hold Still calm it); Hype word clear but the count hidden until a reader joined the deck; the pot not in this build; days: what raises them yes, what they do no (rules read nothing).
- Report written: run/results/G2/r1/p1/looker-first-timer.md. Late notes re-read before finishing: 131 rows, last LN416, none new.
