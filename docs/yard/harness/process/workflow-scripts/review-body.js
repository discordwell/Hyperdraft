const FIND = S({ findings: { type: 'array', items: S({ title: STR, file: STR, line: NUM, what: STR, failure: STR, severity: STR }) }, looked_at: ARR, fine: ARR })
const BASE = `${HEAD}

You are reviewing, not changing: write no file in the repository except scratch files under ${ROOT}/yard/review-4a/ (new; use a subfolder named for your area). The subsystem under review is everything in ${ROOT}/yard, which landed in commits 88052a4f..b15abc08 (\`git log --oneline 88052a4f^..b15abc08 -- yard\`). Other runs are editing the tree while you read, so review the committed code: read files with \`git show b15abc08:<path>\` when a working file looks mid-edit.

Report only defects that matter: behaviour that differs from the numbered rules or from generated text, state that can go wrong (lost cards, stuck states, nondeterminism, hidden information leaking to a bot or the screen), a test that cannot fail, a measurement that measures something else. Each finding names the file and line, a concrete input that goes wrong, and what happens. No style notes. Prove a finding by running something where you can (a short script against the packages, a seed, a test); say which findings are proven and which are read from the code. Also list what you looked at and found sound, so coverage is known.`
const AREAS = [
  { key: 'engine', scope: `yard/packages/core/src/engine, core/src/ops, state.ts, step and the interpreter: turn order (rules 13, 21, 51, 53), triggers and their order, damage and statuses, pending choices, zones (no card lost or duplicated), keyed rolls, cloning.` },
  { key: 'run-layer', scope: `yard/packages/core/src/run and the mechanics package: days, leads and the cap, souring, rewards and pity, the Fence, Study, Rest, difficulty rules 130-137, the case track (place, spend, steps, Hunch, the Floor, optional steps, Rewrites, rival meters) and drinking.` },
  { key: 'content', scope: `yard/packages/content-noir: do the cards, relics, enemies and cases do what their generated text and part 4's tables say; custom operations and their text; flags that are set but never read or read but never set; cases a legal deck cannot close; lints that pass vacuously.` },
  { key: 'bots', scope: `yard/packages/sim: the T2 search (transposition key, beam, chance nodes, leaf spend scoring), the public model and samples (does anything the player cannot see reach a decision), the run policy, the worker pool and its determinism, the metrics (is each number what its label says), the A/B statistics (pairing, the interval, the early stop).` },
  { key: 'text-wiki-protocol', scope: `yard/packages/core/src/text, observe.ts and forecast.ts, yard/packages/protocol and yard/packages/wiki: can text and behaviour disagree anywhere despite the one-source design; is the shown intent and Incoming the hit as it lands; does the wiki's odds check test what the page says; narration that misstates an event; anything the screen shows that a player should not see.` },
]

const result = await unit(async () => {
  phase('Review')
  const reviewers = AREAS.map((a) => () => unit(() => step(`review:${a.key}`, `${BASE}

Your area: ${a.scope}`, { phase: 'Review', model: 'opus', schema: FIND }).then((r) => ({ area: a.key, ...r }))))
  const investigator = () => unit(() => step('review:root-cause', `${BASE}

You are not doing a checklist pass. Investigate one claim to the bottom: "every balance number from the bots is trustworthy." It rests on three things: bots decide only from what a player can see; the same seed gives the same game whatever else changed (keyed rolls), so paired comparisons are valid; and the harness counts wins, deaths and HP correctly. Try to break each. Build twin states that differ only in hidden parts and look for any decision that differs. Change one card's numbers and check that no unrelated roll in the run moves. Recount a handful of runs by hand from their action logs against the harness's table. Follow whatever you find to the first place it goes wrong.`, { phase: 'Review', model: 'opus', schema: FIND }).then((r) => ({ area: 'root-cause', ...r })))
  const reviews = (await parallel([...reviewers, investigator])).filter(Boolean)
  const all = reviews.flatMap((r) => r.findings.map((f) => ({ ...f, area: r.area })))
  log(`${all.length} findings from ${reviews.length} reviewers`)

  phase('Check')
  const checked = (await parallel(all.map((f, i) => () => unit(() => step(`check:${f.area}:${i}`, `${HEAD}

You change nothing in the repository; scratch files go under ${ROOT}/yard/review-4a/check-${i}/. A reviewer of the committed code at b15abc08 in ${ROOT}/yard reported this defect. Try to refute it by running code: write the smallest script or test that would show the failure, run it against the current tree, and report what happened. If the tree has changed so that it no longer applies, say so. Default to "not confirmed" if you cannot make it fail.

Area: ${f.area}
Title: ${f.title}
Where: ${f.file}:${f.line}
What: ${f.what}
Failure: ${f.failure}
Severity given: ${f.severity}`, { phase: 'Check', model: 'opus', schema: S({ confirmed: BOOL, evidence: STR, repro: STR, severity: STR, still_applies: BOOL }) }).then((v) => ({ ...f, verdict: v })))))).filter(Boolean)

  return { reviews: reviews.map((r) => ({ area: r.area, looked_at: r.looked_at, fine: r.fine, count: r.findings.length })), confirmed: checked.filter((c) => c.verdict.confirmed), rejected: checked.filter((c) => !c.verdict.confirmed).map((c) => ({ title: c.title, area: c.area, why: c.verdict.evidence })) }
})
return finish({ result })
