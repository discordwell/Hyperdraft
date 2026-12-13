# Mothlight card pool: the independent check (2026-12-13)

The checker's seat in the card-breadth run. I built none of the pool. I tried to refute the builder's and the tuner's
claims (`moth-pool-build.md`, `moth-pool-tune.md`) on seeds neither used, drew every face in a browser, and planted the
owner's standing faults. Progress notes: `moth-pool-check.notes.md`. Scratch tools and raw outputs:
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/check/`
(called `check/` below). The owner's summary is `moth-pool.md`.

## Verdict

**Not a pass as delivered; a pass after my mends, with three things still not right.**

- **Fails, mended:** the client crashed. At 1024 by 768 with eight cards in hand, 16 of the new faces sent React into an
  endless update and left a blank page. The root cause is in the shell's card fit, and the mend is two lines there
  (`a61cbdf47`). Every face that settled before settles the same way now.
- **Fails, mended:** Echo Chamber's number in hand stopped showing the plays and the Grit before it, and Pyre's words
  ran 39 px past its face (`c0fe9701a`).
- **Refuted, not mended (a tuning call):** "Hard is back where it was." On the frozen seeds, which no seat used, c3 wins
  41.5% against the old pool's 53.0% (paired 35/58, p = 0.022).
- **Still not right:** eight faces still clip their words, and 17 lose their picture, at 1024 by 768 in an eight-card
  hand. Twelve cards are never taken by any player that drafts. Lamp Oil + Dawn Chorus, the tuner's strongest elite
  pair, does not hold on fresh fights.

## 1. The claims on fresh seeds

Every whole run below is on the frozen seed pool (`--seeds frozen`), which no earlier seat touched. Seat notes and
scratch scripts show only dev and confirm[100..300). The old pool runs from a scratch copy of yard with
games/mothlight at b7823f0ca (`check/old/yard`). Packages are byte-identical between the base and f0cbd8b34. Run
outputs are in `check/runs/`, and the paired test is in `check/tools/paired.py`.

| Player | Old pool | New pool | Paired (only old / only new) |
|---|---|---|---|
| c3, Hard, frozen[0..200) | 106 (53.0%, 46.1–59.8) | **83 (41.5%, 34.9–48.4)** | 58 / 35, exact McNemar p = 0.022 |
| expert, Hard, frozen[0..200) | 83 (41.5%) | 71 (35.5%) | 50 / 38, p = 0.24 |
| c3, Regular, frozen[0..100) | 100 | 100 | 0 / 0 |

**Wins by act (c3 Hard).** Acts cleared 1/2/3: old 200/167/106, new 200/178/83. Old deaths: Act 2 boss 33, Act 3 boss
61. New deaths: Act 2 boss 22, Act 3 boss 79, Act 3 Broken Pier 13, Act 3 elite 2 and Act 3 Tide Pools 1.
Normal fights cost 2.4 HP and take 1.62 turns, against 0.4 and 1.17.

**My theory was refuted.** I wrote that c3 would land within 8 points of the old pool. The gap is 11.5 points and it is
significant. Pooled with the tuner's two seed sets (600 seeds), the old pool alone won 157 and the new pool alone won
132 (p = 0.16). The four-card reward was chosen on dev and kept on confirm, and the one untouched set says the pool
makes Hard harder for the strongest unforced player. The expert moved 6 points the same way, inside the noise. A
harder Hard is not a defect by itself. The README's old expert target was about 20%. But the tuner's claim does not
hold, and the owner should know that Hard moved.

**Sameness holds.** On frozen c3 Hard: winning decks are 0.304 alike against 0.543 (expert 0.301 against 0.553), and
the relic trio sits in 5 of 83 winning runs against 106 of 106. There are 63 distinct top-five played sets among 83
winners against 49 among 106. Normal fights won on turn 1: 37.3% against 83.5%. Deck kinds among c3's winners: Lamp
30%, Ash/Lamp 24%, Lamp/Trail 16%, Ash/Trail 14%, Ash 11%, Lamp/Wick 4%. The old pool was Ash/Trail 60% and Ash 25%.

Part of the likeness drop is the wider pool itself. Read by route rather than by card (the cosine of winning decks'
route vectors, `check/tools/routesim.py`), decks moved less: 0.944 to 0.897 (expert 0.949 to 0.899). The runs play
differently, and the first turn is no longer the whole fight, but the decks still lean on the same few routes. The
lantern is still one lantern: Slow Match in 500 of 500 runs (old: Twin Flint in 200 of 200).

## 2. Five unstated synergies, together against apart

I used the tuner's tool with the build ids moved from 5000 to 7000, so every fight is dealt from new seeds
(`check/tools/pairs.ts`, `check/syn.json`, `check/syn-out.txt`). The deck is the tuner's mid deck, c3, Hard, 100 fights
a cell (the tuner used 60). The interaction is HP lost, (A+B − B) − (A − base); negative means the two do better
together.

| Pair | Act 2 elite (se) | Act 1 boss (se) | Tuner | Verdict |
|---|---|---|---|---|
| Relight + Bell Buoy | −6.7 (1.8) | −1.5 (0.8) | −6.8 / −2.9 | **holds** |
| Candle End + Spark Shower | −2.9 (1.3) | −1.0 (0.9) | −6.2 / +2.8 | holds on the elite, half the size; the boss pull is not there |
| Lamp Oil + Dawn Chorus | −0.6 (1.9) | −2.1 (1.0) | −9.3 / +0.4 | **refuted on the elite**; borderline on the boss |
| Kindling + Soot (with Live Ember) | −6.8 (1.5) | −0.5 (0.9) | −4.5 / −4.2 | holds on the elite; not on the boss |
| Ember Pot + Candle Stub | −2.1 (1.3) | −2.1 (0.9) | −4.7 / −0.5 | borderline on the elite, holds on the boss |
| Candle End + Moth Swarm (my sixth) | −4.3 (1.3) | −0.9 (0.8) | −10.3 with Candle End at 2 | **holds** |

Four of six hold at two standard errors in at least one fight. Most are smaller than claimed.

**Unstated means unstated: holds.** I read all 99 faces in the game's own words (`check/faces-new.tsv`). No card names
another card except the card it makes (Hatch's Moth Swarm, Shatter's Flashbulbs). No card says why its count pays:
Tallow, Last Drop and Lamp Wick never name the wick, and Spark Shower and Moth Swarm never name Grit.

## 3. Every card and relic

- **In the content and offered:** yes. All 69 reward cards were offered in my 500 new-pool runs (c3 Hard, expert Hard,
  c3 Regular; `check/tools/census.py`, `check/census-new.txt`). Every relic is in the content.
- **Played by the players who draft: not all.** Twelve cards were never taken or played in 500 runs: Last Drop,
  Brine Lash, Driftwood, Tallow, Hatch, Shatter, Relight, Corposant, Ship's Bell, Bellows, Salt the Wound and Sea Fire.
  Fifteen more were taken on under 5% of offers. Relight was played in my forced fixed decks (1.2 to 1.9 a fight). The
  fire census at this head is in section 6. These cards are not mechanically dead. The drafter is blind to them, as the
  map and the tuner found. In play, though, every player the workspace has drafts the same 57.
- **Relics never held at a run's end:** Coral Crown, Storm Glass and Long Night. Slow Match was held in 500 of 500
  runs, Star Chart in 445 and Tide Clock in 380.
- **Drawn by the client.** The client was built the branch's way and every face was drawn in Chromium with the
  shell's own fact walker (`check/tools/faces-browser.ts`). That covers all 73 cards at both tiers, alone in an
  eight-card hand at 1024×768 and 1280×720, in hands of eight at 1440×900, in four-card offers, and all 27 relics
  offered and held.
  - **A crash (mended).** At 1024×768 the page stopped with React error 185 for Kindling, Lamp Oil, Moth to the
    Flame, Gutter, Smoke Signal, Relight, Salt Fog, Ship's Bell and Salt the Wound, and for the upgraded Kindling, Moth
    to the Flame, Hatch, Smoke Signal, Shatter, Ship's Bell and Salt the Wound. A blank page followed. None of the old
    faces did this, on the old client or the new.
    - Root cause, logged in a development build: `fitText` (packages/shell/src/ui/card/Card.tsx) tried each picture
      window height with the gap under the window as drawn. Drawn cut to nothing (no gap), the step before measured as
      fitting; drawn at that step (6 px gap), it did not. The fit flipped between the two forever.
    - The mend gives each step its own gap, from one rule (`windowGap`) that the render shares.
    - Redrawn, all 146 faces load. The 130 faces that loaded before show the same facts as before (`check/solo.log`
      against `check/solo-fix.log`).
  - **Words past the face at 1024×768 in an eight-card hand.** The text box hides overflow, so these words are cut.
    Sea Fire 35.3 px, Lantern Swing 20.1, Kingfisher 17.5, Tide Mark 15.2, upgraded Ebb Tide 7.4, Lamp Wick 2.6, Ebb
    Tide 2.6 and upgraded Lamp Oil 2.6. Pyre was 38.8 px and is 0.8 now (mended). Echo Chamber was 12.6 and is 0 now
    (mended). The old faces on the old client show none.
  - **No picture at 1024×768 in an eight-card hand.** 34 of 146 new face renders have their picture window cut to
    nothing, which is the 17 longest texts at both tiers. None of the 46 old renders is cut. At 1280×720 and 1440×900
    no face is cut and no face has a fault.
  - Title cuts read by the walker at 1024×768 are on old faces too, on the old client (18 of 46). This was already
    there before the pool.
  - Pictures: 40 distinct badges for 73 cards (the old pool had 17 for 23). Spark Shower, Signal Rocket, Ash Flurry,
    Lantern Swing and Hatch share one badge, and Brine Barrel and Fog Lamp look the same. This is the client's
    hash-drawn badge, as the brief asks.

## 4. The words

Read aloud, every new face says what it does in plain words. I mended the two that ran long or used a workshop word.
Each mend has a test that fails without it.

- **Pyre** (111 letters, the longest face): now "Exhaust up to 2 cards from your hand. Gain 1 Grit for each
  Exhausted card. Exhaust." Pyre's hand text has no live number to lose (its count comes after a choice).
- **Lantern Hook** ("the leftmost card left in your hand that is not Junk stays in your hand"): now "At the end of
  your turn, your leftmost card stays in your hand. Soot does not."
- **Echo Chamber:** the wick's words replaced its face in hand too, where every other face says what it deals now.
  After two plays with 2 Grit the old face read "Deal 8 damage 3 times."; the new face showed its rule. I took its words
  out, so the static face reads as it did before the pool: "Deal 2 damage, plus 2 for each card you played this turn 3
  times."
- **Said badly, left as the renderer says them:** Kingfisher ("If the target has 1 or more Exposed"), Sea Fire and Fog
  Lamp ("If Exposed and Shaken are each on at least one enemy"). The two cards have live numbers in hand that the
  wick's words would erase, so a rewording needs the renderer, not the game.

## 5. The owner's standing faults, with my own plants

- **A deck that waits in safety: smaller than before, and the safest deck is now a short one.** The plant is in
  `check/wait.json` and `check/wait-out.txt`, 30 fights a cell. It adds Grit banking to the tuner's wall and to its
  full defensive stack: Pilot Light, Glass Chimney, Bellows, two Plumb Lines, Tallow and Last Drop. I expected a wait at
  the elites, where nothing grows, and that was refuted. Every deck kills the Act 2 and Act 3 elites in 3 to 6 turns
  for 0 to 2 HP. At the Act 3 boss:

  | Deck | HP lost | Turns | Most Grit |
  |---|---|---|---|
  | Wall | 29.5 | 9.1 | 7 |
  | Full stack | 11.7 | 10.2 | 11 |
  | Wall with Grit banking | 10.9 | 5.8 | 19 |
  | Full stack with Grit banking | 5.3 | 6.6 | 22 |

  The wall and full-stack rows reproduce the tuner's (28.2 over 9.3; 9.8 over 10.1). The safest deck measured is the
  Grit wall, and it is faster than the wall: it blocks while the wick banks, then cashes in. It needs Bellows and Plumb
  Line, which no drafting player takes.
- **A fight that cannot end:** none. Every fight in 1,000 whole runs (500 on each pool) was won or lost. The longest
  took 7 turns on the new pool and 9 on the old.
- **A dominant card:** none by worth. By take rate over 500 runs: Daybreak 90%, Dawn Chorus 87%, Fan the Wick 85%,
  Arc Lamp 85% and Bell Buoy 83%. Those are the drafter's weights, which the map found misjudge Daybreak and Arc Lamp.
  The lantern is the drafter's: Slow Match in every run.
- **A dead card:** none by the fire census (every card played by the random, greedy and search players). Twelve cards
  are never drafted by a player that drafts, and Fog Lamp fired in no whole run of this head's census (section 6).

## 6. Other games, the gates and the play copy

- **Packages.** One change, `packages/shell/src/ui/card/Card.tsx` (the fit). It is a drawing change, so no engine trace
  can move.
  - Shell suite: 364 of 364.
  - Beast's client tests: the same 7 failures with and without the fix, all from art outside this sparse checkout.
    Delve's 11 client files fail to import art-runs both ways.
  - The first game's client does not import the card face.
- **The gate.** `pnpm game --game mothlight` at `c0fe9701a`: every tsc, screen check tests 257 of 257, Mothlight's
  client 7 of 7, harness 520 of 520, and fast tests 5703 passed with 2 failed. The two failures are the Beast and Delve
  story hooks, which the map found failing at the branch's base.
  - My slip: this ran on 8 workers for about two minutes, because the loop has no dry run.
  - Rerun whole on 2 workers (`check/gate.txt`, 6 min): 37 of 38 steps pass; the one that fails is fast tests, on the
    same two story hooks.
- **Game tests:** 342 of 342 (two new, one changed). Client tests: 7 of 7.
- **Fire census at this head** (`node packages/sim/bin/coverage.ts 3000 300 500 --game mothlight --workers 2`,
  `check/coverage.txt`, 8 min): every card played in whole runs, 0 stalemates, 0 problems. **Fog Lamp fired in no whole
  run**, only in sampled fights. The tuner's census of the same command had it fire, so it fires rarely, as the builder
  warned: one Shaken is gone by the next turn's start, so Fog Lamp needs two Shaken or Long Night. The street lead The
  Shoal is never offered, as at the base.
- **The play copy** is built the branch's way (`pnpm yard play --game mothlight --copy --out
  packages/shell/dist/mothlight-pool-play`) at `c0fe9701a`, holding the fit fix. It sits in
  `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-moth-pool/yard/packages/shell/dist/mothlight-pool-play`. From
  `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-moth-pool/yard`, serve it with
  `node tools/play-server/serve.ts --dir packages/shell/dist/mothlight-pool-play --game mothlight --port 4876` and
  open http://127.0.0.1:4876/. I serve nothing and left no process running.

## 7. What I did not check

- I ran no forced whole-run arms for the twelve undrafted cards. The tuner's forced arms (Ship's Bell +4, Tallow +1,
  Last Drop −4 of 100) are the only evidence of their worth in runs.
- I measured synergies in the mid deck only, at the Act 2 elite and the Act 1 boss, as the tuner did.
- I ran no person's run on the new pool.
