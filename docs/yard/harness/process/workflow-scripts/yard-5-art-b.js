export const meta = {
  name: 'yard-art-b-cleared',
  description: 'YARD: produce the game art in style B cleared out (the owner: B\'s vibrancy, less busy) from the asset catalog: briefs and model sheets, a pilot, the full batch on the owner\'s ChatGPT login, a look at every image, regeneration, and finals with contact sheets',
  phases: [
    { title: 'Direct', detail: 'a picture brief per card and relic; character sheets generated and approved', model: 'opus' },
    { title: 'Pilot', detail: 'a few images of every kind, prompts fixed until they match the style', model: 'opus' },
    { title: 'Generate', detail: 'the whole catalog, three sessions at a time', model: 'opus' },
    { title: 'Look', detail: 'every image checked by eye against a checklist', model: 'opus' },
    { title: 'Redo', detail: 'rejected images regenerated with amended prompts', model: 'opus' },
    { title: 'Finish', detail: 'sprites normalised, finals and contact sheets', model: 'opus' },
  ],
}
// ---- Standard workflow prefix: outage-safe and revivable (2026-11-21) ----
// Paste after `export const meta = {...}`. Call step() wherever the script would call agent().
// Keep the DONE line exactly as it is: `wf_revive.py rerun` replaces that one line.
const DONE = (args && args.done) || {} // wf-revive:done
const STOPPED = []          // { label, why } for every unit that stopped; return it with the results
const PROBE_WAIT_MIN = [2, 5, 10, 20, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30] // about 5.5 h, plus each probe's own retries
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
let gate = null             // while set, the API is thought to be down; resolves true when a probe answers
let apiGone = false         // set when the last probe failed: no new stage starts in this run
let probes = 0             // probe labels end in :tryN so wf_revive.py treats them as one stage, "probe"

function waitForApi(why) {
  if (gate) return gate
  log(`[outage] ${why}. New stages wait until a probe answers.`)
  gate = (async () => {
    for (const minutes of PROBE_WAIT_MIN) {
      const ok = await agent('Reply with the single word: ok', { label: `probe:try${++probes}`, model: 'haiku', effort: 'low' }).catch(() => null)
      if (ok !== null) return true
      await sleep(minutes * 60000)
    }
    return false
  })().then((up) => {
    gate = null
    apiGone = !up
    log(up ? `[outage] the API answers again (probe ${probes}).` : '[outage] still down after the last probe: remaining stages stop.')
    return up
  })
  return gate
}

function stop(label, why) {
  STOPPED.push({ label, why })
  log(`[stopped] ${label}: ${why}. Its unit goes no further; revive it with revive-workflow-agents.`)
  const e = new Error(`unit stopped at ${label}: ${why}`)
  e.unitStopped = true
  throw e
}

// One stage of one unit. Labels must be stable and unique: `build:<unit>`, `verify:<unit>:r2`.
// Returns the agent's result. Never returns null: a stage without a result throws, so no later stage runs.
// In pipeline() that drops the item and skips its remaining stages; in parallel() the thunk resolves to null;
// in plain sequential code wrap each unit in unit().
async function step(label, prompt, opts = {}) {
  const had = DONE[label]
  if (had !== undefined && !(had && had.$wait)) return had
  while (gate) await gate
  if (apiGone) stop(label, 'not started: the API did not come back')
  const call = had === undefined
    ? agent(prompt, { ...opts, label })
    : agent(`An agent outside this run is finishing the stage "${label}". Wait for the file ${had.$wait}: run \`until [ -s ${had.$wait} ]; do sleep 20; done; cat ${had.$wait}\` as one Bash call with a ten-minute limit, and again each time it times out. The file holds one JSON object, which is this stage's result. Return that same object as your result: the same keys with the same values. Do nothing else.`,
      { schema: opts.schema, phase: opts.phase, label: `${label}:wait` })
  let value = null
  let why = 'no result (an API error, an outage, or a skip)'
  try { value = await call } catch (e) {
    why = String((e && e.message) || e)
    if (!/^agent (stalled|lost its reply|abandoned)/.test(why)) throw e   // a script or spawn error: fail loudly
  }
  if (value === null || value === undefined) {
    waitForApi(`${label} returned no result`)
    stop(label, why)
  }
  return value
}

// For sequential code: `const a = await unit(async () => { ...one unit's step() calls... })`.
// A stop becomes null, so the other units go on.
async function unit(run) {
  try { return await run() } catch (e) { if (e && e.unitStopped) return null; throw e }
}
// End the script with `return finish({ ...results })`. If a probe is out, the run ends when the API answers,
// so the run's completion notice tells the main session that it can revive the stopped units now.
async function finish(result) {
  if (gate) await gate
  return { ...result, stopped: STOPPED }
}
// ---- end of prefix
const ROOT = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661'
const WORKER = '/Users/discordwell/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode'
const ART = `${ROOT}/art-runs/yard-noir`
const S = (props, req) => ({ type: 'object', properties: props, required: req || Object.keys(props) })
const STR = { type: 'string' }, ARR = { type: 'array', items: { type: 'string' } }, BOOL = { type: 'boolean' }, NUM = { type: 'number' }

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game is a film noir detective deckbuilder set in Harrow, 1931 (${ROOT}/yard; story in ${ROOT}/docs/yard/noir/bible/02-story.md). The owner wants it fully illustrated. Of the four art directions shown, the owner said of B, pulp cover gouache: "I love the vibrancy of B I just wish it weren't so busy" (owner, 2026-12-03). A probe then found the version that keeps B's paint and colour and clears each picture out, called "cleared". This run makes the game's art in it.

What exists:
- The treatment: ${ART}/style/B2/cleared/blocks.md (the prompt blocks exactly as the probe used them, with Act 3 variants) and the probe's notes ${ART}/style/B2/notes.md (what calmed B down, what prompts could not fix, which details needed retries). The pictures to match: ${ART}/style/B2/mock/battle_cleared.png, battle_cleared_office.png and battle_cleared_rooftop.png (composed screens; look at them first), and the kept images under ${ART}/style/B2/cleared. B's palette and rules: ${ART}/style/B/style.md and ${ROOT}/docs/yard/noir/style/packet-B.md.
- The recipe that every image follows, measured: ${ROOT}/docs/yard/noir/style/PROBE.md (read "The recipe" and "Wrapper usage" in full). The one tool that makes images: \`python3 ${ROOT}/yard/tools/art/codex_image.py\` (gen, batch, matte).
- The catalog: \`pnpm art:catalog B\` (run from ${ROOT}/yard; code in yard/tools/art: catalog.ts, jobs.ts, packets.ts, story.ts, with a picture brief for every card and relic in yard/tools/art/subjects/) writes ${ART}/catalog/B/sheets.json (16 character model sheets) and jobs.json (about 268 images: cards, relics, character poses, backgrounds, busts, story panels) with a prompt, size, transparency flag and output path for each. yard/tools/art/review.py composes review sheets. The client later copies finals from ${ART}/final/B/ by flat file name (yard/packages/client/scripts/sync-art.ts explains the names). An earlier run piloted another style (C) through this catalog; its notes (${ROOT}/yard/notes/art-c.notes.md) list prompt rules that are about the subject and not the style (facings, bust framing, a defeat pose without blood, cards without extra people) and still hold.
- The stage (the maintainer's ruling, 2026-12-03): a background is shown whole, behind the whole encounter screen, as in the composed screens the owner is looking at, with the characters' heads at about 40% of its height and their feet at about 82%, and the hand of cards over its bottom edge. The client will be changed to match; backgrounds are painted for this layout, not for the client's present letterbox crop.

Rules:
- Images are made on the owner's own ChatGPT login. Generate only through the wrapper, with \`batch ... -j 3\` or single \`gen\` calls, and never run two batches at once. Never run \`codex login\` or \`codex logout\`, and never run \`sr\`. If the wrapper says the session has no image tool, or a usage limit is hit, stop generating and report it; do not loop.
- Shared tree. Other runs are editing ${ROOT}/yard/packages. Your paths are ${ART}/** (not in git; leave ${ART}/style/** and everything of style C as it is), ${ROOT}/yard/tools/art/** and what your task names. Do not edit yard/packages/client and do not run \`pnpm client:art\`. Commit only your own tracked paths: \`git add -- <paths>\` then \`git commit -m "..." -- <paths>\`. Never run git stash, reset, checkout of files, clean, rebase or push.
- Keep raw images and processed images apart, and never write over a raw file (PROBE recipe 8). Rejected images move to ${ART}/rejected/B/ with a line in its log saying why.
- Keep progress in the notes file your task names (append as you go; if it exists, continue from it, and never regenerate an image that is already approved).
- To judge an image, open it with the Read tool and look at it. A prompt is not evidence of what the picture shows.`

const CHECK = `The checklist for every image:
1. Style. Opaque gouache with visible broad brushwork, saturated colour, one hot yellow-orange light from the upper left of the screen and cool ultramarine and violet shadow, no pure black, no grey, no ink outlines, no photo-realism. And calm: one focal thing, large restful areas, no painted rain, steam or small clutter; a figure in large simple cloth shapes, not hatched or faceted. Compare against the kept images in ${ART}/style/B2/cleared; an image as busy as ${ART}/style/B/mock/battle_act1.png fails.
2. Subject. It shows what its brief says, and a player could tell this card or relic from every other at a glance.
3. No writing: no letters, numbers, signatures, watermarks, borders or frames (a sign may be a blank shape).
4. Drawing faults: extra or missing fingers or limbs, a melted face, a second figure where one was asked for, a prop fused to a hand, a cut-off head or feet on a sprite.
5. Sprites and busts: a real transparent background after \`matte\` (alpha real, one component per figure asked for, fringe at most 2 px), the facing the prompt asked for (the detective faces screen-right, enemies face screen-left), nothing cropped by the canvas edge, no floor, shadow or atmosphere.
6. Characters: the same person as the model sheet in face, clothes, props and colours, with the small asymmetric details the text names.
7. Backgrounds: no people; the band from about 38% to 82% of the height is in cool shadow, darker than a lit coat, with no lamp, window, lit wall or bright reflection behind where heads and shoulders will be; a plain floor at the bottom; the named things sit above the band or low and dark inside it. Stand three sprites on it (heads 40%, feet 82%) and look before passing it.
8. Content: every character an adult; nothing gory.`

const result = await unit(async () => {
  phase('Direct')
  const [subjects, sheets] = await parallel([
    () => step('subjects', `${HEAD}

Your task: fit the picture briefs to the cleared treatment. Your paths: ${ROOT}/yard/tools/art/subjects/cards.json and relics.json (data only). Notes file: ${ROOT}/yard/notes/art-b-subjects.notes.md.

Every card and relic already has a one- or two-sentence brief saying exactly what is in its picture, written for another style. The cleared card closing is "One subject, seen close, against a simple painted ground of two or three broad areas of colour, with no props, scenery or other figures", and a card picture is a wide strip of which only the middle third of the height shows. Read every brief against that and rewrite the ones that fight it: a brief with a crowd, a room full of things, a long list of props, a scene that needs fine detail to read, or anything that leans on black shadow, outlines or deco ornament. Two figures are fine where the card is one person doing something to another (a punch needs someone to land on). Keep each picture unlike the others: after the pass, sort by subject and rewrite any two that would paint as the same picture. Relics stay one object with a material and one telling detail; say the colour where it helps the object read in a palette with no grey and no black (grey metal is painted cool blue-violet with a cream highlight). The drink cards and drinking relics are having their rules text rewritten; their names stay, so draw the name's subject, not the effect. No writing in any picture, every person an adult, no gore.

Return counts (the totals, and how many you rewrote) and the ten briefs you are least sure of.`,
      { phase: 'Direct', model: 'opus', schema: S({ cards: NUM, relics: NUM, unsure: ARR, files: ARR }) }),
    () => step('sheets', `${HEAD}

Your task: move the catalog to the cleared treatment and make the 16 model sheets. Your paths: ${ROOT}/yard/tools/art/** except the subjects/ data, and ${ROOT}/docs/yard/noir/style/packet-B.md. Notes file: ${ROOT}/yard/notes/art-b.notes.md.

1. Make packet-B.md the cleared treatment: its style blocks, layer closings and stage line become those of ${ART}/style/B2/cleared/blocks.md, word for word, for Acts 1 and 2 and for Act 3, with a short section at the top saying what changed from B as first shown and why (the owner's words, dated). Keep B's palette, key-colour and light rules. One conflict to settle in the packet: B's Act 3 lights figures from below while the stage line keeps light above the band; rule that Act 3's sick light comes from a low source at one side of the frame, outside the band, and say so.
2. Make the catalog's B recipe (packets.ts and jobs.ts) produce prompts from that packet for every kind: sheets, poses, busts, cards (with the picture briefs in subjects/), relics (the object closing), backgrounds and district plates (the stage line with the full-picture fractions above, and a scene that names its one light source, its focal thing and three or four other things placed above the band or beside the figures, written from the case's place in the story), and story panels. The characters come from the story (story.ts), not from the probe's sample thugs. Carry over the subject rules the style C pilot found (facings: the detective faces screen-right, every enemy and boss screen-left; bust framing; the defeat pose without blood; cards without extra people) wherever they are not already shared code. B's light is in screen space from the upper left, so no sprite is ever mirrored in code: every pose is generated facing the way it will be shown.
3. Print ten prompts of each kind and read them as a painter would. Fix what misleads. Update the catalog's tests so they hold for B (prompts carry the cleared blocks; a background prompt carries the stage fractions; no prompt asks for outlines or for black).
4. Generate the 16 model sheets (\`pnpm art:catalog B\`, then the wrapper's batch on sheets.json, -j 3). Look at each one. Approve it only if it passes the checklist below and would serve as a reference: three views at one scale, the whole figure, the story's details visible. The probe found small one-sided details (a plaster on one cheek, which hand holds what) unreliable in the front view: prefer descriptions that survive it, and judge the three-quarter view that the poses use. Regenerate a failure with an amended prompt (through the catalog, so the prompt of record is the one that worked), at most 4 attempts each.

${CHECK}

Run the tools' tests and \`pnpm typecheck\`, commit your tracked paths, and return the list of approved sheets, any sheet you could not get right, and every prompt rule you changed.`,
      { phase: 'Direct', model: 'opus', schema: S({ approved_sheets: ARR, failed_sheets: ARR, prompt_changes: ARR, for_the_client: ARR, attempts: NUM, commit: STR }) }),
  ])
  if (!subjects || !sheets) stop('direct', 'the briefs or the sheets did not finish')

  phase('Pilot')
  const pilot = await step('pilot', `${HEAD}

Your task: prove the prompts on a small sample of every kind before the whole catalog is generated. Your paths: ${ROOT}/yard/tools/art/** (the subjects/ data only to fix a brief that fails), ${ROOT}/docs/yard/noir/style/packet-B.md. Notes file: ${ROOT}/yard/notes/art-b.notes.md.

The sheets are approved (${JSON.stringify(sheets.approved_sheets).slice(0, 800)}; could not be made: ${JSON.stringify(sheets.failed_sheets).slice(0, 400)}) and the picture briefs are written (${subjects.cards} cards, ${subjects.relics} relics; the writer's least sure: ${JSON.stringify(subjects.unsure).slice(0, 1500)}).

1. Run \`pnpm art:catalog B\` and confirm every card and relic prompt now carries its brief (none missing).
2. Generate a pilot of about 20 images, one batch at a time: the detective's idle and one attack, two different enemies in two poses each, one boss pose, 2 busts, 3 case backgrounds and 1 district plate, 1 story panel, 5 cards of different types (include an Attack, a drink and a Habit), 4 relics. Matte the transparent ones as the recipe says.
3. Look at every one against the checklist, side by side with the kept images of the cleared probe and its three composed screens. Then judge them as a set: do the figures sit on the backgrounds (stand a matted sprite on a background with a few lines of Pillow and look); do the cards read at the size a hand shows them (shrink a card picture to 300 px wide and look); are the relics readable at 64 px.
4. Where a kind fails, change that kind's prompt block or rule in the catalog (never hand-edit jobs.json), regenerate only what the change touches, and look again. Up to three rounds per kind. Record what each change fixed.

${CHECK}

Commit your tracked paths. Return whether the catalog is ready for the full batch, what you changed, and the kinds or single items you would hold back.`,
    { phase: 'Pilot', model: 'opus', schema: S({ ready: BOOL, changes: ARR, hold_back: ARR, pilot_images: ARR, notes: STR, commit: STR }) })

  if (!pilot.ready) stop('pilot', `the pilot says the catalog is not ready: ${String(pilot.notes).slice(0, 300)}`)

  phase('Generate')
  const gen = await step('generate', `${HEAD}

Your task: generate the whole catalog. You change no prompts and no code. Notes file: ${ROOT}/yard/notes/art-b-generate.notes.md. The pilot's verdict: ${JSON.stringify({ ready: pilot.ready, hold_back: pilot.hold_back, notes: pilot.notes }).slice(0, 2500)}

1. Run \`pnpm art:catalog B\` from ${ROOT}/yard, then the wrapper's batch on ${ART}/catalog/B/jobs.json with -j 3, in the background, and wait for it (the batch skips images that already exist, so a rerun finishes only what is missing; about 12 seconds an image). Leave out anything the pilot said to hold back. Rerun until every job has an image or has failed three times; keep each failure's reason.
2. Matte every transparent image into a separate folder as the recipe says and gate on the report (alpha real, components equal to the figures asked for, fringe at most 2 px). Do not judge the pictures; the next stage looks at them.
3. Write ${ART}/catalog/B/generated.json: for each key, the raw path, the matted path if any, the matte report's gate result, attempts, and the wall time. Count what the run cost in wall time and in images.

Return the counts.`,
    { phase: 'Generate', model: 'opus', schema: S({ generated: NUM, failed: ARR, matte_failures: ARR, held_back: ARR, minutes: NUM, manifest: STR }) })

  phase('Look')
  const CHUNKS = [
    { key: 'cards-1', what: 'the card pictures whose keys, sorted, fall in the first third' },
    { key: 'cards-2', what: 'the card pictures whose keys, sorted, fall in the middle third' },
    { key: 'cards-3', what: 'the card pictures whose keys, sorted, fall in the last third' },
    { key: 'relics-1', what: 'the relic pictures whose keys, sorted, fall in the first half' },
    { key: 'relics-2', what: 'the relic pictures whose keys, sorted, fall in the second half' },
    { key: 'chars-1', what: 'the character poses of the detective and of the characters whose ids, sorted, fall in the first half of the rest (take whole characters, never split one)' },
    { key: 'chars-2', what: 'the character poses of the characters whose ids, sorted, fall in the second half, leaving out the detective (take whole characters, never split one)' },
    { key: 'places', what: 'every background, story panel and bust' },
  ]
  const looks = (await parallel(CHUNKS.map((c) => () => step(`look:${c.key}`, `${HEAD}

Your task: look at ${c.what}, and pass or reject each. You generate nothing and change no prompts. Write your verdicts to ${ART}/qa/B/${c.key}.json as a list of { key, file, verdict: "pass" | "reject", faults: [checklist numbers], why, amend } where \`amend\` is the sentence to add to or change in that image's prompt or brief so the next attempt comes out right. Notes file: ${ROOT}/yard/notes/art-b-look-${c.key}.notes.md (list the keys you have judged, so a restart continues).

The list of images is ${ART}/catalog/B/generated.json; prompts are in ${ART}/catalog/B/jobs.json; briefs in ${ROOT}/yard/tools/art/subjects/. Work out your share with a few lines of script and print it first. Open each image with the Read tool (the matted file for a transparent one) and judge it against its own prompt. For a character, open its model sheet first and judge the poses together as one person. When you have seen your whole share, name any two pictures in it that a player would mix up, and reject the weaker.

Be strict about faults a player would see at game size and lenient about ones they would not: shrink in your head to a 300 px card, a 64 px relic, a 400 px tall sprite.

${CHECK}

Return the counts and the rejected keys with their reasons.`,
    { phase: 'Look', model: 'opus', schema: S({ seen: NUM, passed: NUM, rejected: ARR, verdicts_file: STR }) })))).filter(Boolean)

  phase('Redo')
  const rejected = looks.flatMap((l) => l.rejected)
  const redo = await step('redo', `${HEAD}

Your task: regenerate what the lookers rejected and what failed to generate. Your paths: ${ROOT}/yard/tools/art/** (briefs and per-image prompt amendments belong in the catalog's data, so the prompt of record is the one that worked). Notes file: ${ROOT}/yard/notes/art-b-redo.notes.md.

Verdict files: ${ART}/qa/B/*.json (${looks.length} of ${CHUNKS.length} lookers reported; if a share is missing, look at that share yourself first, by the same checklist). Rejected so far: ${JSON.stringify(rejected).slice(0, 12000)}. Failed to generate: ${JSON.stringify(gen.failed).slice(0, 2000)}; failed the matte gate: ${JSON.stringify(gen.matte_failures).slice(0, 2000)}.

For each: move the rejected raw image to ${ART}/rejected/B/ with its reason, amend its brief or add a per-image amendment in the catalog (give the catalog a small per-key amendments file if it has none, with a test), regenerate (one batch at a time, -j 3), matte if transparent, then open the new image and judge it yourself by the checklist. Up to three attempts per image. Where the same fault repeats across a kind, fix the kind's block instead and regenerate only the rejected ones. An image that still fails after three attempts stays rejected: list it with what was tried; the game draws that one in code until someone fixes it.

${CHECK}

Update ${ART}/catalog/B/generated.json and the verdict files so every key has one final verdict. Commit your tracked paths. Return the counts.`,
    { phase: 'Redo', model: 'opus', schema: S({ regenerated: NUM, now_passing: NUM, still_rejected: ARR, block_changes: ARR, commit: STR }) })

  phase('Finish')
  const finish_ = await step('finish', `${HEAD}

Your task: turn the approved images into finals the client can load, and show the set. Your paths: ${ROOT}/yard/tools/art/** (a normalise step with tests), ${ART}/final/B/, ${ART}/review/act1-art-B/. Notes file: ${ROOT}/yard/notes/art-b.notes.md. Still rejected after regeneration (leave these out of the finals): ${JSON.stringify(redo.still_rejected).slice(0, 3000)}.

1. Normalise sprites in code (PROBE recipe 7): crop each matted pose to its alpha box, scale every pose of a character by one constant taken from that character's idle so the cast keeps its relative heights (the detective is tall; read the story for who is big and small, and write the heights table down), pad to a common canvas per character and put the feet on one baseline. Busts and relics: crop and centre on a square. Cards, backgrounds and panels: the catalog's size, no crop that loses the subject. Build it as a command in yard/tools/art with tests on its geometry, not by hand.
2. Write finals to ${ART}/final/B/ under the flat file names the catalog gives (read yard/packages/client/scripts/sync-art.ts for what the client expects, WebP preferred, PNG kept for sprites if WebP loses the alpha edge; check by opening both). Keep total size reasonable for a web game: report the bytes per kind and overall.
3. Run \`pnpm art:catalog B\` and confirm the status it reads from disk shows every approved key as real.
4. Contact sheets for review in ${ART}/review/act1-art-B/: one PNG per kind with labels (cards at hand size, relics at 64 and 128 px, each character's poses on one baseline over a real background, backgrounds with three sprites standing in the band the stage shows, busts in a row), plus one composed battle frame in the layout of ${ART}/style/B2/mock/battle_cleared.png (the probe's compose script is ${ART}/style/B2/scripts/compose.py) using the new finals. Open each sheet and look: report anything that reads wrong as a set (a character who does not match the others, two cards that look alike, a background that swallows the figures).
5. Do not copy anything into yard/packages/client and do not run \`pnpm client:art\`: the client is switched to this style and to the full-picture stage in a later step. Say exactly what that step needs (the folder, the file names, anything the catalog and the client disagree about).

Commit your tracked paths. Return the counts, the sheet paths and what a reviewer should look at first.`,
    { phase: 'Finish', model: 'opus', schema: S({ finals: NUM, bytes: STR, missing: ARR, sheets: ARR, looks_wrong: ARR, for_the_client: ARR, commit: STR }) })

  return { subjects, sheets, pilot, gen, looks, redo, finish: finish_ }
})
return finish({ result })
