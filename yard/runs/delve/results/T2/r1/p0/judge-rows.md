# T2 r1 p0 judge-rows: report

**Lens.** This report judges the drafts only on these things:

- The owner's rows this brief names: L13-story, L32 and B5.14-pieces.
- The owner's late note LN12: the hook, the title and the villain are decided here, and no identifier carries the title or the hook.
- LN13's order: rank on the hook first.
- The lines L14 and L15.
- The stage's checks: the three gates (pieces-read-as-intended, spine-must and dates-agree) and the ten advisories.

It does not weigh names, palette, the mechanic or the parity marks.

**Where things are.** Every draft is in the gameplay lane (`yard-trunk-lanes/gameplay`). `d1:173` means
`docs/yard/delve/story/draft-1.md`, line 173. `dc` is draft-codex.

## Ranking

| Rank | Draft | The hook: would the owner repeat it, do its stakes fit the tone, does it carry the run | The gates, as written | The kit, measured |
|---|---|---|---|---|
| 1 | draft-3, *The Buried Sun* | The easiest hook to repeat. Its grand stakes fit the grand frame. It carries the night, the digging and the morning. | Passes. Its encoding gets 0 findings on all 15 story rules. I ran it again myself. | 3 pieces: 25 runs; 4 pieces: 975 runs |
| 2 | draft-2, *Holing Through* | Nearly as easy to repeat. Its eerie stakes fit. It carries the run furthest: the run layer, the title, the last scene and the kit all come from the hook. | Every pool case has a way in and a way out. Ten spine and cold-open cases lack one or both. | 3: 296; 4: 704. Only this draft meets the owner's "sometimes fewer". |
| 3 | draft-4, *Dig Quietly* | The hook is 34 words in three clauses. Its comic voice reaches the last boss's outcome. The stakes, extinction, grow act by act. | Every case has a way in and a way out. Every name comes after its introduction. | 3: 47; 4: 953 |
| 4 | draft-1, *The Quiet Seam* | Warm, easy to repeat, and its stakes fit. But the hook gives away the turn, and Act 1 answers the hook's question. | 54 cases have neither a way in nor a way out. Two pieces read wrong alone. | 3: 151; 4: 849 |
| 5 | draft-codex, *Morning Underfoot* | The hook gives away the draft's only turn. Its stakes are too small for a last boss. The hook's object is not in the hook. | Ways in and out are written. It needs a chronology object. | 3 in all 1,000 runs: never 4, never fewer |

draft-3 and draft-2 are close. On the hook alone they tie: draft-3's is easier to repeat, and draft-2's carries more of
the run. draft-3 ranks first on evidence. It is the only draft proven against the gates, and I ran that proof again.
The synthesis should graft draft-2's kit rule and its turn tease into draft-3. Both are listed under draft-3 below.

## What I ran

- **draft-3's encoding.** Its scratch encoding,
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/draft3/story.ts`
  (64 scenes), went through the lint's fifteen rules from the lane's `yard/`, with draft-3's own `run.ts`. It got
  0 findings:
  - pieces-read-as-intended: 51 cases with ways in and out, and 64 scenes over 1,000 sampled runs.
  - spine-must: 18 facts and 3 bosses.
  - dates-agree: 4 dated mentions.
  - turn-teased: 2, 3 and 4 hints, act by act.
- **The kits.** Each draft's collectible went through the real deal in `packages/lint/src/story/collectible.ts`: 1,000
  routes, seed 7, on a skeleton of the draft's scenes.
  - draft-1, draft-4 and draft-codex:
    `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/judge-rows/kits.ts`.
  - draft-2: its own skeleton, run again.
  - draft-1 gives no days, so its pool starts at day 2. Its pieces from optional steps are dealt as finds, the way the
    check deals them.
- **A null chronology.** dates-agree throws on a bible whose chronology is null:
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/judge-rows/nullchron.ts`.
  This is ask `T2-chronology`, to the harness.

## Each draft: what to take, what to drop

### draft-3 (rank 1)

Take:

- The hook, its ten words (d3:12-15) and the title (d3:83). The first scene holds the whole stake (d3:61-65).
- The villain. He is met in Act 1's second scene and has a reason the player can pity (d3:109-140).
- Each boss's reason. Every run reads it on the spine before the fight (d3:152-182).
- The ending, built from the kinds of piece the run carried (d3:619-641). It makes B5.14's "whatever track ... ends up
  being the right one" literal.
- The spine set by depth and the pool by place (d3:322-328).
- The cross-act Pip link, which reads alone from either end (d3:428-431).
- The encoding. It is the only draft already in the shape of `types.ts` and passing the gates.

Drop or fix:

- **The kit.** Only 25 of 1,000 routes end with three pieces (d3:506-514). The owner said "sometimes you have more
  components, sometimes you have fewer". Fewer Act 3 pool pieces should give a find, as draft-2 did (d2:324-329).
- **The turn.** It comes at Act 3's midpoint, with 2, 3 and 4 hints (d3:524-540). That passes the check but carries
  little of Acts 1 and 2. Bring the first unexplained moment earlier, or add covered hints in Acts 1 and 2. draft-2's
  shape is the model (d2:206-210).
- **The closes.** The pool tables give only how each piece opens (d3:410-426, 450-461, 486-495). The closes are only
  in the scratch encoding, and a scratchpad can be cleared.
- **The fact ids.** In the encoding they carry the hook's words: `sun-under`, `stowe-holds-sun`, `morning-pieces`,
  `splinter-pulls`. That is against LN12 and against the draft's own d3:97-105. Rename them to roles.

### draft-2 (rank 2)

Take:

- **The hook as the run's shape.** The tunnel the player digs down is the road the Borer climbs up (d2:24-29,
  d2:426-429). If the owner prefers this hook to draft-3's, it is the one that carries the most.
- **The turn.** It is teased from Act 1's first scene, each hint with a cover, until the first unexplained knock at
  Act 1's close. The hints rise 11, 13 and 16 (d2:206-210, d2:555). It is the best-built turn of the five.
- **The kit rule and its measure** (d2:317-329): 296 routes with three pieces, 704 with four. In no other draft does
  the count really vary as the owner described.
- **The pool.** All 34 pool cases have a way in and a way out (d2:233-248, 258-270, 278-288). Every pool case names
  only spine people met before its first day (d2:561-562).
- **The dates.** They agree (d2:566-567).

Drop or fix:

- **Ten cases without a marked way in or way out:**
  - Act 1: the midpoint, the late case, and the boss's close (d2:171-173).
  - Act 2: both cold opens' ways out (d2:253-256), the midpoint and the late case (d2:186-187).
  - Act 3: the cold open, the midpoint and the late case (d2:200-202).
- **The fact id `holing`** (d2:598). It carries the title's word, against LN12 and against the draft's own d2:47-48.

### draft-4 (rank 3)

Take:

- **The model for ways in and out.** Every pool piece, cold open and spine case has both (d4:271-294, 313-334,
  355-372, and the spine tables).
- **Pool depths set after the introduction they need.** Under the Street starts at depth 7, after Tessa is met at 6
  (d4:329).
- **The turn** at Act 2's midpoint, teased with covers. The hints rise 5, 8 and 9 (d4:306, d4:609-613).

Drop:

- **The hook sentence.** It is 34 words in three clauses (d4:15-16), not a sentence a player repeats.
- **The jokes in the last fight's outcome.** The last boss's close ("take the afternoon off", d4:348) and "One fight
  wore him out" (d4:468) both break the draft's own rule 2 (d4:62-63). That rule is the test LN13 sets the comic frame.
- **No premise in three sentences** (L14). Section 1.3 is a page (d4:22-48).
- **The kit.** 47 runs end with three pieces, 953 with four.

### draft-1 (rank 4)

Take:

- **The cleanest ids for LN12.** People are roles, and scene keys are act and slot (d1:403).
- **The date ledger** in one line (d1:89).
- **The spine by depth** (d1:126), and each kind of piece answering one of the villain's weapons (d1:257).

Drop or fix:

- **The hook spends the turn.** The hook (d1:7) and the intro's second panel (d1:273) say the little folk hold the
  mountain up. The turn is that they are real (d1:156, d1:295-299).
- **Act 1 answers the hook's question.** The hook asks who: "someone" is starving the little folk. The villain is
  named by d1:170 and d1:279-283. After that the hook carries Acts 2 and 3 only as "set it right".
- **No ways in or out.** No pool chamber, elite, night or cold open has a way in or a way out: 54 cases (d1:175-191,
  209-223, 241-253). The pieces gate fails on each until they are written.
- **Two pieces read wrong alone.** "Hart's Lads Again" (d1:220) and "Reuben's Lads, Last" (d1:252) make no sense on a
  run that never dug Act 1's "Hart's Lads". Make them follow-ups, or let each introduce the men.
- **Act 3 has no tagged hint.** turn-teased will list the count as flat after Act 2's six (d1:156).

### draft-codex (rank 5)

Take:

- **The pool opened by a spine scene.** Each act's pieces open after a set scene, for example after the first night
  (dc:159). So every name in a piece is met first.
- **Ways in and out** for every piece (dc:139-157).

Drop:

- **The hook.** It says (dc:6) what Act 1's closing reveals, "Vey pressed our daylight into stone" (dc:115, dc:188).
  No turn is left to tease.
- **The stakes.** "Before everyone packs up and leaves" (dc:6) and a last fight that clears a control deck (dc:132)
  are too small for a last boss.
- **The kit.** It holds one or two wedges and the shutter (dc:163), outside the owner's "3 or 4". Dealt, it gives
  three pieces in every route.
- **The undated chronology** (dc:175). The dates gate throws on a null chronology (ask `T2-chronology`). Write a
  chronology object.
- **The pools.** 8, 5 and 4 pieces meet L15 only barely.

## The rows and lines, draft by draft

| | draft-3 | draft-2 | draft-4 | draft-1 | draft-codex |
|---|---|---|---|---|---|
| L13-story: the outline sets no rule of the fight | Yes. It forces nothing on T3 (d3:817-821). | Yes. It fits the bench and the other mechanics (d2:586-588). | Yes. Counts are left to T3 (d4:199). | Yes | Yes |
| L32: built on T1's research, not read again | Yes | Yes. One folk omen is not in T1's sources (d2:534). | Yes | Yes | Yes |
| B5.14-pieces and the pieces gate | Proven: 0 findings | The pool passes; 10 spine and cold-open cases need ways in or out | Yes, as written | Fails on 54 cases as written; two pieces read wrong alone | Yes |
| spine-must | Proven | Ties and harms are on the spine | Yes | Yes | Yes |
| dates-agree | Proven | Agrees, checked by hand | Agrees: "forty years" throughout | Agrees, checked by hand | Needs a chronology object |
| L14: premise in three sentences, and links | Yes; 2 follow-ups and a carry | Yes; 3 follow-ups and carries across acts | No three-sentence premise; 3 follow-ups | Yes; 3 follow-ups | Yes; 2 follow-ups |
| L15: Act 1's pool is the largest (pool pieces, with elites, by act) | 15, 10, 8 | 14, 11, 9 | 14, 11, 9 | 14, 12, 10 | 8, 5, 4 |

## Late notes, as the file stood at my last read (LN1 to LN13)

- **Taken:**
  - LN12: the hook ranked first in every row of the ranking, and each draft's ids checked.
  - LN13: drafts ranked on the hook first; the ten items read; what the synthesis's `story.ts` needs listed above.
  - LN6: L32's row judges whether each draft builds on research.md without reading it again.
  - LN8, in part: its "one villain met early, a recurring cast, a reason for every fight" is what villain-graph,
    cast-wants and boss-reason-felt read.
- **Not mine:** LN1, LN2, LN3, LN4, LN5, LN7, LN9, LN10 and LN11. They belong to other stages or lenses.

## Done, and open

Done:

- All five drafts are ranked through this lens, with what to take and drop at each line.
- draft-3's gate pass is confirmed by a second run.
- All five kits are measured with the harness's own deal.
- Ask `T2-chronology` is filed.

Open, worst first:

1. draft-3's encoding is the only one that passes the gates, and it sits in a scratchpad that can be cleared. The
   synthesis must copy it first.
2. `pnpm yard check --stage T2 --game delve` has not run on any draft. delve has no `story.ts` yet, and ask
   `T1-story-table` is open.
3. dates-agree throws on a bible with a null chronology (ask `T2-chronology`).
4. Whether a hook fits the tone is a reader's call. The owner decides at the theme stop.
