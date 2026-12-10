# T4 r3 p0 verifier: rounds 3 and 4 of the mechanic, checked

The lane is `yard-trunk-lanes/gameplay`, branch `yard/delve/T4`, head `73975ee62`. Its status is clean. I changed
nothing in it. Every break and every scratch test ran in a copy of the lane's `yard/` and `docs/yard/` in my scratch
folder (`yard-trunk-lanes/delve/scratch/T4/r3/p0/verifier`). After every run that copy's `games/delve` and
`docs/yard/delve` matched the lane's (`diff -rq`).

I worked from synthesis sections 2, 3, 6.1 and 16.1 to 16.3, the T3 round 4 referee's findings, and late notes LN23,
LN24, LN26, LN44, LN48, LN50, LN53, LN57, LN64 and LN67. I read the builders' reports only as what they say they built.

## The gate

`pnpm yard check --stage T4 --game delve` at `73975ee62`, in the lane: `mechanic.contract` **pass** (7 examined),
`mechanic.scales` **pass** (22 examined), and both advisories pass. The copy gives the same result.

## What I ran

| Run | Result |
|---|---|
| `tsc -p games/delve` | clean |
| delve's fast tests (21 files), 2 slots of the worker lock | 376 pass |
| delve's two soak files, 2 slots | 8 pass |
| fork `fell-turn`'s runner on 20 dev seeds, 1 slot (the integrator's tool, pointed at the copy) | Hard: order beats a random order 46.16%, a budget turn 4.6%. Regular: 49.96%, 4.52%. Both lines hold. These match the integrator and 13.13. |
| `discover:routes --game delve --runs 0` at the tool's own seed | Drive Home: alone 2.12, among filler 2.20, with Cairn, Cairn and Set a Prop 16.81, **arranged**. One separate arranged route. Topple is read (1.43). Temper and the other three spikes are self-starting (A3's, LN63). |
| every string the text game shows, scanned for the dropped story's words | No hits in 2,712 lines: the 20 fights at Regular and Hard, every card at tiers 0 to 5, both modules' rules, every foe, move and case name, and the content's strings. |
| `tsc -p games/delve/client` | 4 errors on `case "follow"` (`client/table.tsx` `opLine`). That is the graphics lane's, with ask `T4-drive-op` filed. |

## Deliberate breaks

There were 48 breaks. Each one is a find and replace on one file of the copy. For each break I ran `tsc`, delve's
fast tests, and the gate where the break touches what the gate reads, then restored the file and checked its hash. The
list is `tools/breaks.ts`, the runner `tools/run-breaks.ts`, and the record `logs/breaks1.jsonl`. All three are in my
scratch folder.

| Area | Breaks | Caught by |
|---|---|---|
| Drive Home's count (`standing.ts`, `work.ts`): no floor; n(n-1)/2; a flat Fold counted; a Lampstone beside the course counted; things laid to its right counted; the count read at the Work's start; no tier from the left; linear; every foe struck; fires added back | B01 to B04, B06 to B11 | `work.test` (promise 25), `first-minute.test`, `probes-r3.test` |
| Drive Home made an edge again | K01 | `work.test`, `course.test`, `pack.test`, probes |
| The Lampstone in every place: every built thing moved beside the course; tuning ignored; `lit` blind beside the course; the meadow left out | B12 to B15 | `work.test` (promise 5, the lampFree tests), `course.test`, others |
| `scales`: Topple missed; none stated; `oreDug` for every `hitPer`; the standing word changed; spikes' `turns` dropped | S01 to S05 | `scales.test` catches all five. The gate catches only S02: `mechanic.scales` reads that a statement exists and does not throw, not that it agrees with the data. |
| Words: Drive Home linear; the Lampstone naming the meadow; "back to sleep"; "the Fell"; "slate"; Temper naming Drive Home | W01 to W05, W08 | `course.test` (section 3's table, the old-words test), probes |
| The old op `follow` accepted | D01 | `tsc` and `course-check.test` |
| The leaf's cap: the ore under the cap; `STAND_CAP` 1; the cap on full health; the term with no Drive Home in the deck | V04, V05, V08, V09 | `value.test`, `noise.test`, `probes-r3.test` |
| The pack: the Tor at 1.5; Noonman; Wolves at the Fold; The Fell; Dew; the Salt's dark; the noise naming the Fell; Household | P01 to P08 | `pack.test`, `kit.test`, `noise.test` |
| The plan: promise 27 dropped; two growth systems | PL01, PL02 | `promises.test` (the gate passes PL01); `mechanic.contract` and `game.test` |
| **Missed** | **B05, W06, W07, V01, V02, V03, V06, V07** | Nothing. These also pass the two soak files (`logs/soak1.jsonl`). |

## Findings for a fixer, worst first

1. **LN67 is not met: the content does not set `movesShown`.** `worst` 3.
   - LN67 is placed at T4 and was added while I worked. Harness unit HO (`264ce843b`, on the trunk) added content
     `movesShown`, which makes the text game list each foe's moves in order. The lane does not hold HO, so no core
     member exists yet. `grep movesShown` finds nothing in the lane's core or in delve.
   - So promise 27 still reaches no player through the text game. Ask `T3-text-moves`, which this round's words say
     the text game waits on, is closed by HO.
   - Stale lines: synthesis 16.1 item 4, 16.2 row 27 and 19, and the comment at the head of promise 27's block in
     `test/course.test.ts`.
   - *Missing:* take the trunk into the lane, set `movesShown: true` in delve's content, add the text game's half of
     promise 27's example with a break, and correct the four places.
2. **The leaf's term is held only by "on or off" and "the deck holds a Drive Home".** `worst` 2.
   - Five plants pass every delve test and both soaks. Each one changes the reference player's row on the term's own
     position (two walls standing, the Great Tor, the term example's hand). I showed this in a scratch test
     (`tools/zz-verifier.test.ts`; `logs/zz-verifier.json`).

   | Plant | What it changes (6.1 says otherwise) | The row, as built and then planted |
   |---|---|---|
   | V01 | The term counts every built thing, a Lampstone beside the course included | With a Lampstone in hand where the Cairn was: two Chisels, then **Lampstone and Chisel**. The leaf pays for a thing that Drive Home never counts. |
   | V02 | `driveShare` is 1 for any deck that holds a Drive Home | An 18-card deck, the Tor at 60, 80, 120 or full health: two Chisels, then Cairn and Chisel |
   | V03 | The term is paid over six turns, whatever the fight has left | The Tor at 32, 40, 50: two Chisels, then Cairn and Chisel |
   | V06 | `DRIVE_TERM` is 1 | The Tor at 20 to 50: two Chisels, then Cairn and Chisel |
   | V07 | `DRIVE_TERM` is 0.5 | The Tor at 24 to 50: two Chisels, then Cairn and Chisel |

   - The value tests hold the term only at full health (a Cairn is built), at 10 health (the fight ends, so `value`
     returns before the term), and with a Brace in place of Drive Home. None of these reads the count, the share,
     the horizon or the weight.
   - Section 6.1 gives the reason for a quarter weight: at a half and at the whole, the shipped players' Act 1
     falls. That is a whole-run measure, and no test reads it. With the mend, the first minute does not move with
     the weight (13.13: 46.4%, 46.5%, 46.6%), so the soak cannot catch the weight either.
   - *Missing:* examples on the term's position that hold each of the four, each with its break. The rows above are
     ready-made cases.
3. **The rule text of round 3's two rules is held only in part.** `worst` 1.
   - W06: `light.order` can lose "a foe that picks its moves at random says so" and the lost-move clause. The test
     reads only the rule's first sentence.
   - W07: `course.stands` can say "On the meadow a Lampstone keeps its block only for the Work it is laid". No test
     reads that rule. It is the every-place rule of LN53 that a rules page and the wiki read.
4. **`risingAdds` has no caller.** `worst` 1.
   - `standing.ts` exports it, and 6.1 and `value.ts` name it as the leaf's price of each thing. `value.ts` computes
     `risingTimes(n) - risingTimes(0)` instead, which gives the same sum. A planted `risingAdds` (B05) passes
     everything.
   - *Missing:* call it, or delete it and drop the name from 6.1 and the comments.
5. **`value.ts`'s comment on the weight says more than 13.13 shows.** `worst` 1.
   - The comment: "At a half and at the whole the meadow's first minute and the shipped players' Act 1 fell."
   - 13.13 says otherwise. With the mended leaf, the first minute reads 46.5% at a half and 46.6% at the whole, and
     it holds. Only the shipped players' Act 1 falls: the expert at a half, and both players at the whole.
   - 6.1 carries the same sentence. That is round 4's reading, and LN64 does not reopen it. I list it in "Not done".

## What was kept, and whether rightly

- Every rule but Drive Home's count and the Lampstone's place was kept. So were the starter's ten cards, the first
  hand at two built things (LN66 gives that to A2), the forks and their job, and the keys and ids.
- The diff from `b357c55c0` touches only `yard/games/delve/` and `docs/yard/delve/`. The client is not touched.
- That is right by LN48, LN50 and LN64. The meadow's sizes are round 4's (`fell.py 1.0 1.15 0.95 1.25`), with a
  dated comment, and `pack.test` holds them (P01 caught).
- LN64's three sentences are corrected, along with 13.12's row on a leaf term: lines 51 to 55, 457, 784, 1565, 1706
  and 2283 of the synthesis.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| LN67 to LN69 are listed, and LN67 is a finding of this round | Leave them to the next round, as rows added after the round started | They were in `late-notes.md` at my last read, and LN67 is placed at T4 | The runner moves finding 1 to round 4 |
| The five plants of the term are one finding | Five findings | One example position catches all five; a fixer writes them together | Split them |
| The client's compile break is open on ask `T4-drive-op`, not a finding for this lane | Ask the fixer to keep `follow` as an alias until graphics takes the ask | The architect chose the rename; the client is the graphics lane's; `pnpm game` compiles `packages/client` but not delve's client | A fixer adds the alias |
| I measured on a copy of the lane | Measure in the lane | The brief writes no path in the lane for me; the copy's tree is the lane's | none needed |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN69. LN67, LN68 and LN69 were added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | Three acts by place in the plan and the pack: checked. |
| LN2 | taken | The first minute's lines re-read on the copy: 46.16% and 4.6% on Hard. |
| LN3 | taken | Drive Home counts what stands, of any kind. The break of a block that asks for a kind is caught by `course.check`. |
| LN4 | taken | Building is what the starter's scaler counts: promise 25 and its breaks. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | The pack uses the story's checked names (story 12). My scan found none of the dropped story's words. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | taken | Each built thing holds a block and adds to Drive Home's count: B03, B04, B06 and B07 caught. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Keys keep the old words. `story.test` passes. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Its (5): each place's dark and light in this world's words (W03, W04 caught; scan clean). |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Checked through the harness's gate, the fork runner and the routes measure, under the worker lock. |
| LN18 | not mine | T6's. |
| LN19 | taken | The course stands, and its noise is billed later: the noise tests pass. |
| LN20 | taken | The base stands. Its (1), the first minute, was re-read. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | Painting. |
| LN23 | taken | The forks' switches are unchanged, and `fell-light` has its note. I read the first minute with the fork's runner. |
| LN24 | taken | The module uses contract members only. `tsc` is clean. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No `x4b.ts`, no `it.todo` and no waiting example in the game. |
| LN27 | taken | The first minute on 20 dev seeds with the fork's runner under the lock: the lines hold. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | taken | The first minute's two lines hold. |
| LN31 | not mine | T7's. |
| LN32 | taken | No first fight is won on turn 1 (the test passes). The Tor's old size is a break that is caught (P01). |
| LN33 | not mine | T7's intro. |
| LN34 | taken | In part: I scanned every string for the dropped world's words and found none. A cold read is not mine. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | taken | In part: the text half of `T7-sleep-words` is closed, and `course.test` holds it (W03 caught). `T7-lamp-place` stays open at A1. |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The meadow's sizes are round 4's, and `pack.test` holds them. Act 1's point on unseen seeds is T5's (LN65). |
| LN44 | taken | Drive Home counts what the player builds. The routes measure on the copy reads it as arranged, with one route. |
| LN45 | not mine | A4's. |
| LN46 | not mine | A1's. |
| LN47 | not mine | G1's. |
| LN48 | taken | The rules stand. The names changed, and the scan is clean. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | The rules are kept, the names are new, and the scaler is round 4's. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's (LN66). |
| LN53 | taken | `light.order` and promise 27's module part, and the Lampstone in every place (B13 to B15 caught). Its rule text is held only in part (finding 3), and no player reads the order yet (finding 1). |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | taken | `scales` is stated and wired, Topple included. All five plants are caught by `scales.test`; the gate catches only the unstated one. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. No process of mine outlives the seat. |
| LN62 | not mine | T3's round 4. |
| LN63 | not mine | A3's. I read the routes measure at the tool's own seed only. |
| LN64 | taken | The leaf has the mend and the term, and the cap's breaks are caught. The term's count, share, horizon and weight are not held (finding 2). The three sentences are corrected. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |
| LN67 | taken | Checked, and not met at the lane's head: finding 1. |
| LN68 | not mine | T7's art floor and intro. |
| LN69 | not mine | G1's provenance paths. |

## Done

- I ran the gate, `tsc`, the fast tests, the soaks, the first minute and the routes measure.
- I made 48 deliberate breaks: 40 are caught and 8 are missed.
- I showed in a scratch test that five of the missed breaks change the reference player's row.
- I scanned every player string for the dropped story's words.

## Open, worst first

1. LN67: `movesShown` is not set, and the lane lacks HO. Finding 1.
2. The leaf's term: its count, share, horizon and weight are held by no example. Finding 2.
3. The game's client fails `tsc` on `case "follow"`, and draws nothing for Drive Home's op. Ask `T4-drive-op`.
4. The rule texts of `light.order` and `course.stands` are held only in part. Finding 3.
5. `risingAdds` has no caller. Finding 4.
6. `value.ts`'s comment on the half and whole weights. Finding 5.
7. The client's tier glossary and pack names are the old world's. Asks `T4-tier-names` and `T4-pack-names`.

## Not done

- I did not run the whole-game loop. That is the integrator's job, and it reported the loop ok.
- 6.1's sentence that the first minute falls at a half and at the whole is round 4's reading, and LN64 does not
  reopen it.
- These are routed elsewhere:
  - Drive Home at seeds 1 to 12, and the second and third arranged routes: A3 (LN63).
  - The order line on confirm seeds 100 to 299, and the Ice Cave: T5 (LN65).
  - The first hand: A2 (LN66).
  - `T7-lamp-place` and the other open asks to gameplay: A1.
  - The plate's order (`T3-moves-order`): graphics.
