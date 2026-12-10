# hidden.notes.md: the dark, measured (worker notes; continue from here)

Task: is hiding enemy intent in delve a problem solved, a tax, or noise. Output: yard/notes/delve-balance/hidden.md.

## Log
- 2026-12-09 start. Read worker.md, BRIEF 5.10-5.12, 5.16, 5.23 (5.23 only in big-fluffy's BRIEF).
- Rules read: course/index.ts intentHidden: Fell hides every foe but the front (fellDark != none) unless a light stands;
  Salt hides nothing (Ravenous instead); Hall hides every foe unless a light stands; kit colour (litWhen) lights a fight.
  Fell's dark also sends unlit-behind hits past Guard (fellDark "strike") -- separate from the hiding.
- Bots plan on core publicSample (hidden picks redrawn from pattern). intentHidden only affects visibility
  (observe, plan, publicSample, bot tier0 check). So "intents shown" = course mechanic without its intentHidden hook.
- Findings so far (code reading):
  - The T2 reference player plans on ONE public sample (sim bots.ts SearchBot: model.sample(0)); publicSample redraws
    hidden picks; cycle foes are deterministic (intents.ts nextAction), so the bot reads hidden CYCLE foes perfectly.
    The screen shows nothing of a hidden foe (client table.tsx intentOf: chips [] unread). A human must remember cycles.
  - Cycle foes: noonman, bear, shell, watch, maren, household, tender(2), tor, stowe. Pick foes: wolf, stone, thaw, eel,
    crawler, serpent, hungry.
  - Leaf prices a light by heuristic (value.ts READ 0.15 x threat in Hall; Fell GUARDED 0.5 x behind).
  - sim:runs full-run expert on delve is broken as a reference (1 plan a turn, takes no card): not used.
  - Owner runs (big-fluffy playtests/runlogs, game delve): ff54ee30 lost, 533aafbe lost, dc17964d lost, 23b58354 WON,
    dec59f9b in play (build 3842eef2). Copied to scratch hidden-bal/runlogs.
- Plan: notes/delve-balance/hidden.ts: fights alone (Fell 7 x starter+4 decks, Hall 6 x 4 decks; Salt hides nothing),
  Hard, arms asis / shown (intentHidden off in botGame) / forget (cycles redrawn too) [/ hedge K-sample]; controls
  lamp dead / brace for lamp; per-commit records; probe shown-row vs asis-row on asis states. Owner replay: hidden-owner.ts.
- Owner replay done (hidden-owner.ts, all hashes incl. final match). Four ended runs, by place (foe turns hidden /
  HP lost to foes from hidden): Fell 23/67, 94/266 (+126 to snaps); Salt 0/50, 0/229; Hall 34/46, 165/165.
  Lights: Fell laid 1 of 85 Works (light in hand in 11 of 18 Works with a hidden foe); Hall laid 2 of 34 (light in hand
  9 of 17 hidden Works); won run lit fight 20 by the kit's colour. Hidden foes he met: wolves (Fell), household,
  tenders (cycles), hungry (pick). Run 3 died in fight 19 (Hall, hidden tenders); run 2 in fight 11 (Salt, nothing hidden).
- Screen words: Unread stamp tip "What it will do cannot be seen from here." (no pointer to a light). Dark mark tip
  (Fell) "...A light you set down lights it."; Hall "The glare hides what it will do, until a light stands." Lampstone
  text says "Every foe is lit" not "you see what they will do"; the Lit mark says that. No foe move list anywhere.
  In the Hall the Lampstone keeps its block for the fight (lampFree is the Fell's only).
- Foe moves (content): wolf Bite 8 / Tear 4x2 / Howl (0): 80% "8". hungry Reach 20 / Grasp 10x2 / Feed: 80% "20".
- 2-seed trial (dev 0..2, Hard): Fell asis == shown exactly (0 of 70 fights differ); Hall asis-shown +1.0, forget +3.5;
  brace-for-lamp -11.5 HP a Fell fight (!), -3.6 a Hall fight vs asis. 200-seed run started 20:29 (2 workers).
- hidden.ts gained --acts (act in order: HP carried + quarter heal, forge, mech and run flags carried).
- 2026-12-09 20:38 fights-200 done: dev[0..200), Hard, 11800 units x 6 seats = 70800 fights, 516 s on 2 threads.
  Scratch: hidden-bal/fights-200.json, tables-fights-200.md. Headlines:
  - Hidden at commit (asis): Fell 9.6% of foe turns (8.7% of foe HP), Hall 65.7% (64.4% of foe HP); Hall turn 1 91.5%.
  - asis-shown: Fell +0.02 (+-0.03) HP/fight; Hall +0.23 (+-0.10); all of it fight 17 (+1.35 +-0.62; won 59.2 vs 65.4%;
    lode deck 68 vs 98 of 200). Fights 15,16,18,19 (cycles): 0 differ. hedge = asis.
  - forget-shown: Hall +2.29 (+-0.35), won 59.8 vs 63.9%; f16 +4.8, f15 +3.3, f18 +2.3 (won -6.2 pts), f19 +2.1 (-7.8 pts).
  - lights: Hall Lampstone ~never laid by the bot except lamplight deck (Light the Room) 98%; lampdead-asis Hall -0.15.
    Fell light pays from shy/Guard: lampdead +3.1 HP f1, +6.2 f5 (three wolves). Brace-for-lamp: Fell -7.95 HP/fight
    vs asis (Tor -18, Ice Cave -12.7), Hall -0.93.
- acts-200 launched 20:38 (--acts). Added arms lampfirst/forgetlamp (mustLight); run after acts, hall only.
- 20:45-20:50 acts-200 (404 s), hall-extra (lampfirst, forgetlamp, hallfree, forgethallfree; 203 s), fell-extra
  (nostrike, lampfirst; 33 s) done. Hall acts cleared: shown 13.8, asis 10.4, forget 7.5. Fell: brace 26.6 vs 5.3.
  lampfirst Hall +2.59 HP (won 59.1); forgetlamp +3.40; hallfree +1.50 (won 62.2); forgethallfree +2.43 (won 61.9,
  f19 37.0 vs 31.0). nostrike Fell -0.34.
- Owner run 5 ENDED, WON (20:49). Re-read: five runs, Hall 50/64 hidden, 249/249 HP from hidden, 189 on turn 1;
  run 5 Hall 84/84 on first turns, 0 after. Lights laid in hidden Hall Works: 2 of 40 (in hand 26).
- hidden.md and hidden.tables.md written. Next: commit + push my files only (others share the folder).
