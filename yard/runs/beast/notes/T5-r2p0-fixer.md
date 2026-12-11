# T5 r2 p0 fixer: notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T5). Scratch: yard-trunk-lanes/beast/scratch/T5/r2/p0/fixer.
- Late notes read at start: LN6..LN40 (35 rows).
- Inputs: looker-rules (7 findings + band item), looker-screen (S1..S14), looker-first-timer (L1..L20).
- Baseline: beast suite 293 passed, 2 expected fail (12 s).
- R1 (Ceiling) fixed: a short pen under the Ceiling holds nobody (event `short`, PressResult.short), and a short pen with
  no bars walks out at the rattle. Tests: test/probes-r2.test.ts "R1 ..." (fail at HEAD, pass now); press.test.ts updated.
  Trophy words and synthesis 7.3 note updated. Late notes re-read: LN6..LN40, no new row.
- L1 fixed: core Mechanic member `aimable` (defining module), core `aimable` reads it; the pen aims at any thing not
  behind the door. Test probes-r2 "L1 ...".
- R4 fixed: Crowd Pleaser's Fright moved from the dare (dealHit) into the pen's turnStart (frighten, event `cheered`).
  dare.test.ts Crowd Pleaser test rewritten (dare hits no thing). Test probes-r2 "R4 ...".
- R2/R3 probes (scratch probe.ts; base.out, l1.out, half.out, sag.out, knocked.out): half has no burst loops; sag and
  knocked cut the starter's Act 1 wins (79 -> 52, 64 of 80).
- R2: leaf mended (value.ts): under stays a burst whose push passes every bar the deck holds costs the fight; panic on
  what is in or running in is priced as bars spent (L1 had dropped Found You! to 32/50 acts vs dead card 38; now 37/38).
  Tests probes-r2 "R2 and L1 ..." (fail at HEAD). Decision leaning: keep burst on stays (LN32: plays-everything plain17
  wins 1/80 under stays vs 20/80 under half).
- R3: openBars switch (stand | sag | knocked) tried: sag cuts reference plain17@A2 to 40/80 and starter@A1 to 52/80,
  quiet17 plays-everything 56 -> 52; knocked: starter 64/80, quiet17 56 -> 55. Keep "stand".
- R5 fixed: fence relics 2. Test probes-r2 "R5 ...".
- Late notes re-read: 35 rows, LN6..LN40, none new.
- S2/L7 fixed (protocol text.ts: hoist only when no card can be played). S5/L12 fixed (beast notesOnIntent; protocol
  notes statuses a hit counts by then). Notes reworded (Shaken, Riled, Counted). Tests probes-r2 S2, S5.
- L2 fixed: Counting Man 18, 21, 12x2, 16, Counted 3 after every move. Probe (boss.ts, 10 dev seeds): decks of 17
  lose 7.5 (plain) to 17.1 (days) at the boss, all clear the act; the starter alone 0/10 (was 9/10). pack.test pins
  updated. Test probes-r2 L2.
- Pen words: S1 (rattles N on each line), S3/L3 (`panicked`), S4 (barsUp/daysUp/potUp/hypeUp/megaphone/chain/still,
  told with totals), S9/L13 ("The door has N days on it."), S10 (fight/turn powers, Indoor Voice named), L5 (`forced`),
  L9 (runner's Fright at the chain), L17 (twins naming), L4/S7 (no shut offered or taken on a bursting/empty/short pen).
  words.test.ts and pen.test.ts pins updated. Tests probes-r2 S1, S3, S4, L5.
- Full fast suite of the lane: 287 files, 4767 passed, 0 failed.
- R7 synthesis texts mended (2.1 panic, 2.4 step 3, promise 4 and 9 rows).
- R6 fixed: I Bet I Can = bars 8, Loud 4, bet 2 (better: 11, Loud 6). Theory tested (betican.ts): with panic off its
  gap to a dead card closed (19.4 vs 16.2 lost -> 15.5 vs 15.0); retuned it reads 13.4 vs 16.2, dare deck 7/10 acts vs 5.
- R3 settled: "stand" kept, rule `quiet` added, synthesis 2.3 note, R3 test (plays-everything quiet17@A2 clears 0/4 acts).
- Burst fork re-read written into forks.json (kept stays, with numbers); plan.ts note; promise 9 names the Tally Stick.
- S6/L6 (health "nerve left", heroHealth "health"; core Words.heroHealth = ask T4-hero-health done in protocol/core),
  S8/L14 (scene lines one a line, named, no key), L16 (forfeit health), L18 (leave the shop), junk words, run line
  "N cells", flag full stop, S11/L10/L11/L19 (notes; zero counts hidden). Tests probes-r2 S6, S8.
- Late notes re-read: 35 rows, none new.
- S12 fixed: players/src/turns.ts prints a `mech:` line of the modules' own lines. Test probes-r2 S12 (fails at HEAD).
- Ask filed: T5-credit-fright (harness/stop/balance.ts: loseHp in a card's play credited to the card) for the band.
- Left open: S14/L20 chassis lines (pinned by the first game's text), L15 story close lines, L8's rest (A4), S13 bits,
  LN37 (4) route readings (r1 O1).
- Reverted capital() on the case's way-in line: the first game's text digest (packages/sim/test/text-digest.test.ts,
  BUILD X3 byte-equal) moved. Left open (report item 3). S8 test narrowed to the map scene's lines.
- Full fast suite again: 287 files, 4772 passed. Report drafted. Gate running (pnpm yard check --stage T5).
- Late notes re-read: 35 rows, none new.
- Gate: bold.far-stronger untrusted 2.44 (same cause). I Bet I Can +1.2 starter, +2.5 drafts. Gate's lab output moved
  out of the lane to scratch gate-lab/; ask T5-strength-out filed. Soak passes. Report written. Done.
- Late notes at last read: 35 rows (LN6..LN40), none new.
