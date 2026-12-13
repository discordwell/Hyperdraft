# T3 r1 p0 draft-1 notes

- 2026-12-13: started. Lane /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/only-skating/gameplay. Scratch .../scratch/T3/r1/p0/draft-1.
- Late notes read: LN257-LN274, LN281-283, LN314, LN315 (LN315 new since brief: sim must report five readings).
- Read: worker.md, brief, X4-contract (gate), research.md (1, 2, 6-9), engine-costs.md, story synthesis (sections 1-7, 12), ledger rows, reference-mechanic-share floors, MapRules.
- Design picked: "the line". Tricks add points and spin (halves) to an open line; end turn = land:<foe> or roll. Land deals points x (1 + halves/2); 4 halves = 720 lets a debt go. Rolling keeps the line through the foes' turn; a hit past Lead bails it (line lost, fall 2/half). Risk module `debt`: gifts at stash/rest, debt lands at next bail or the act's boss as a Bailiff; 720 lets one go.
- Routes: spin (halves), grind (grinds in the line, carried), flip (dig + kinds), gods (gifts held). Spots favour kinds; parties each ask a different play.
- Next: write sim in scratch, run under worker lock (1 slot).
- Sim built (scratch sim.mjs, jobs.mjs, probe.mjs), runs under the worker lock via lease.ts. Probes pass (set-up first, grinds before Crooked, lethal, land into a net); unspent plain plays ~0.2%.
- Tuning found: gifts as permanent powers dominated (always-take > never by 40+ pts). Changed: a crack that comes due is paid by its Bailiff taking the gift back for good and hooking her for the rest of that fight (cannot be outskated); due at her next fall or at the act's boss; a 720 sends him off and she keeps the gift. Gods offer once an act. Hook grows 2 per open crack.
- Flip's Varial read kinds (pool-fed by the scaler test) -> now reads flips in the line; a kinds payer kept as a rare (Switch-Up) and a relic (Varnish) for L28.
- Grind was weakest -> grinds cheaper/steeper, a rolled line ending on a grind is locked (first hit does not bail it).
- Late notes re-read: unchanged (LN257-LN274, LN281-283, LN314, LN315).
- Spin now resets when she rolls (a 720 is one turn's spin; the carried points are multiplied by the landing turn's spin). Falls cost 1 skin per 4 points of the lost line.
- Runall (dev 0:200, confirm 100000:100300, forks) running under the lock. Next: swap the sim's stand-in gift Grit for the story's Air (a rolled line keeps its spin), re-run, write the page.
- Late notes re-read: unchanged.
- Air gift = a rolled line keeps its spin; final runall done (dev, confirm, 6 forks). Page written: docs/yard/only-skating/mechanic/draft-1.md (lane). Example fight replayed exactly by example-page.mjs.
- Report written: results/T3/r1/p0/draft-1.md. Late notes re-read before finishing: 23 rows, unchanged.
- Done. Open: cracks under LN177 floor in sim pool; 7 parties move only numbers; routes uneven (Tech weakest); short fights; Nerve strong; 720 common in spin decks; starter 180 share; Speed needs a push member (T4).
