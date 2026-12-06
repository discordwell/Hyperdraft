export const meta = {
  name: 'yard-art-pulp',
  description: 'YARD: produce the game art in style B with the pulp palette (the owner: less orange, an authentic pulp cover, rain only where it rains): briefs and catalog recoloured, model sheets, a pilot, the full batch on the owner\'s ChatGPT login, a look at every image, regeneration, and finals with contact sheets',
  phases: [
    { title: 'Direct', detail: 'briefs get ground colours; the catalog takes the pulp blocks and the recast; 16 sheets', model: 'opus' },
    { title: 'Pilot', detail: 'about 30 images of every kind, prompts fixed until they match', model: 'opus' },
    { title: 'Generate', detail: 'the whole catalog, three sessions at a time', model: 'opus' },
    { title: 'Look', detail: 'every image checked by eye against a checklist', model: 'opus' },
    { title: 'Redo', detail: 'rejected images regenerated with amended prompts', model: 'opus' },
    { title: 'Finish', detail: 'finals and contact sheets', model: 'opus' },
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

Goal: HYPERDRAFT YARD's first game is a film noir detective deckbuilder set in Harrow, 1931 (${ROOT}/yard; story in ${ROOT}/docs/yard/noir/bible/02-story.md). The owner wants it fully illustrated. This run makes the game's art in style B as the owner has now settled it.

The owner's words, in order (2026-12-03; binding):
- Of B, a painted pulp cover: "I love the vibrancy of B I just wish it weren't so busy". The answer was the "cleared" layout, and of its screens the owner said "that's fine".
- "maybe a bit less orange--for whatever reason all of your designs are primarily orange/black. Go for authentic pupl novel cover".
- "if you can do the rain effects for scenes where it's raining I kinda dig it. ... Like, keep the style of B we just don't want rain all the time! Occasionally is good!"
A first art run in cleared's orange palette was stopped at 126 images for the second of these. A probe then measured 40 real detective pulp covers of 1928 to 1936 and found the version this run paints: white or cream light, never orange; every thing in its own strong colour; each place on its own deep ground colour; the cast spread across the colour wheel; colour as strong as a freshly printed cover, not as faded as a ninety-year-old one. It is called "pulp" below.

What exists:
- The treatment: ${ART}/style/B3/pulp/blocks.md (the prompt blocks as the probe's last round used them: the core style paragraph, the stage line with a band colour per place, a raining variant, figure, picture, card and object endings; its appendix keeps the exact prompts that made the kept images) and ${ART}/style/B3/pulp/cast.md (the recast of the 16 characters and 8 busts with the story details each keeps, a ground colour and a band colour for every district and Act 1 place, and which places rain). The probe's notes: ${ART}/style/B3/notes.md. The pictures to match, which you look at first: ${ART}/style/B3/mock/battle_alley_rain.png, battle_alley_dry.png, battle_court.png and battle_dawn.png (composed screens), and the kept images in ${ART}/style/B3/raw/ (not its r1 to r5 folders, which are earlier tries; r3 and before are too grey). A check that a character's legs and shoes separate from every band it can stand on: ${ART}/style/B3/scripts/ and ${ART}/style/B3/measure/bandcheck.txt. The hue measure: ${ART}/style/B3/scripts/hue.py.
- The maintainer's rulings on what the probe left open (2026-12-03): (1) The detective's coat came back lemon-gold; the story says tan. Paint it a warm golden tan, plainly a colour and plainly not yellow, and give no enemy a yellow, mustard or tan main garment unless the story fixes it (Big Sal's camel coat stays, pale). The probe's sample "hoodlum" is not in the cast. (2) A band is "deeper than the lit figures, in the place's band colour", not "cooler": two places have wine-red bands. (3) A yellow ground is chrome yellow on the lemon side, never orange: use the wording of the probe's round 4 dawn (the appendix), not round 5's, which came back orange. (4) The gates that failed in the probe by measure but not by eye (bands at lightness 13 to 16 count as near-black though they are plainly blue or green) do not block; what blocks is a picture led by orange, an orange light, a grey or black band, a figure that loses its outline, or a picture as busy as B first was.
- The recipe that every image follows, measured: ${ROOT}/docs/yard/noir/style/PROBE.md (read "The recipe" and "Wrapper usage" in full). The one tool that makes images: \`python3 ${ROOT}/yard/tools/art/codex_image.py\` (gen, batch, matte).
- The catalog, already carried to the cleared layout by the stopped run: \`pnpm art:catalog B\` (run from ${ROOT}/yard; code in yard/tools/art: catalog.ts, jobs.ts, packets.ts, story.ts, scenes.ts with a written scene for each of 27 plates, a picture brief for every card and relic in subjects/, review.py, and tests) writes ${ART}/catalog/B/sheets.json (16 model sheets) and jobs.json (about 268 images). ${ROOT}/docs/yard/noir/style/packet-B.md is the style's packet. The stopped run's notes hold rules about subjects and layout that still hold and are already in the code: ${ROOT}/yard/notes/art-b.notes.md (the hit pose, tall things lit only above the band, a big lit thing stands mid-stage, the edge gate edge_px, the vault plate that never passed). \`pnpm art:finals\` (commit 98b72f19) turns approved images into the files the client loads and writes a manifest with each scene's \`raining\` flag.
- The stage (the maintainer's ruling, accepted by the owner): a background is shown whole behind the encounter screen, heads at about 40% of its height, feet at about 82%, the hand of cards over its bottom edge.

Rules:
- Images are made on the owner's own ChatGPT login. Generate only through the wrapper, with \`batch ... -j 3\` or single \`gen\` calls, and never run two batches at once (check with pgrep first). Never run \`codex login\` or \`codex logout\`, and never run \`sr\`. If the wrapper says the session has no image tool, or a usage limit is hit, stop generating and report it; do not loop.
- Shared tree. A client run is editing ${ROOT}/yard/packages/client and reads ${ART}/final/B-standin/ (leave that folder alone); a balance run edits yard/packages. Your paths are ${ART}/** (not in git; leave ${ART}/style/**, ${ART}/final/B-standin/ and everything of style C as it is), ${ROOT}/yard/tools/art/** and what your task names. Do not edit yard/packages/client and do not run \`pnpm client:art\`. Commit only your own tracked paths: \`git add -- <paths>\` then \`git commit -m "..." -- <paths>\`. Never run git stash, reset, checkout of files, clean, rebase or push.
- Keep raw images and processed images apart, and never write over a raw file (PROBE recipe 8). Rejected images move to ${ART}/rejected/B/ with a line in its log saying why.
- Keep progress in the notes file your task names (append as you go; if it exists, continue from it, and never regenerate an image that is already approved).
- To judge an image, open it with the Read tool and look at it. A prompt is not evidence of what the picture shows.`

const CHECK = `The checklist for every image:
1. Style. An early-1930s pulp cover in oil: broad confident strokes, soft modelling inside each form, strong clean colour. The light is white or cream from the upper left of the screen, never orange or amber. Each thing keeps its own colour; the darkest areas are a deep colour that belongs to the place, never black, grey, slate or violet-black. No ink outlines, no photo-realism. And calm: one focal thing, large restful areas, no steam or small clutter, rain only in a raining scene; a figure in large simple cloth shapes. Compare against the kept images in ${ART}/style/B3/raw and the four composed screens; an image as grey as ${ART}/style/B3/mock/r3/, as orange as ${ART}/style/B2/mock/battle_cleared.png or as busy as ${ART}/style/B/mock/battle_act1.png fails. Where you are unsure about colour, measure with ${ART}/style/B3/scripts/hue.py: a picture led by the orange band fails unless its brief names an orange thing.
2. Subject. It shows what its brief says, and a player could tell this card or relic from every other at a glance.
3. No writing: no letters, numbers, signatures, watermarks, borders or frames (a sign may be a blank shape).
4. Drawing faults: extra or missing fingers or limbs, a melted face, a second figure where one was asked for, a prop fused to a hand, a cut-off head or feet on a sprite.
5. Sprites and busts: a real transparent background after \`matte\` (alpha real, one component per figure asked for, edge_px at most 2 as packet B's key-colour section says), the facing the prompt asked for (the detective faces screen-right, enemies face screen-left), nothing cropped by the canvas edge, no floor, shadow or atmosphere.
6. Characters: the same person as the model sheet in face, clothes, props and colours, in the recast's colours, with the small asymmetric details the text names.
7. Backgrounds: no people; the band from about 38% to 82% of the height is the place's band colour, deep and plainly that colour, with no lamp, window, lit wall or bright reflection behind where heads and shoulders will be; a plain floor at the bottom; the named things sit above the band or low and deep inside it. Stand three sprites on it (heads 40%, feet 82%; review.py does this) and look before passing it: every figure keeps its outline, legs and shoes included.
8. Content: every character an adult; nothing gory.`

const result = await unit(async () => {
  phase('Direct')
  const [subjects, sheets] = await parallel([
    () => step('subjects', `${HEAD}

Your task: fit the picture briefs to the pulp palette. Your paths: ${ROOT}/yard/tools/art/subjects/cards.json and relics.json (data only). Notes file: ${ROOT}/yard/notes/art-pulp-subjects.notes.md.

Every card and relic has a brief saying exactly what is in its picture, already fitted to the cleared layout (one subject, close, on a simple ground). What changes now is colour.
1. Remove or rewrite every colour word that belongs to the old palette: orange or amber light, violet or ultramarine shadow, "no grey", grey metal painted blue-violet. Grey metal is now a cool grey with a white highlight; brass and gold are painted only where a brief names them.
2. Give every card picture a ground colour, named in its brief, the way a real cover sits on one flat ground: chrome yellow (lemon side), signal red, bottle green, Prussian or peacock blue, cream paper, deep teal, plum. Choose it to set off the subject (never the subject's own colour), spread the grounds evenly over the set, and make the ten starter cards and any two cards that are often in one hand differ. The ground means nothing in the rules, so do not let it follow card type, cost or symbol; check with a few lines of script that no ground is used by more than a fifth of the cards and that it does not track type.
3. Where the detective appears, the brief says "the detective" and no more about his clothes; the catalog appends his look.
4. Relics: one object, its own true colour named, on a plain ground that sets it off; spread the grounds as for cards.
Keep every picture unlike the others, no writing, every person an adult, no gore. Names of drink cards and drinking relics stay; draw the name's subject.

Return the totals, how many briefs you changed, the count of cards per ground, and the ten briefs you are least sure of.`,
      { phase: 'Direct', model: 'opus', schema: S({ cards: NUM, relics: NUM, changed: NUM, grounds: STR, unsure: ARR, files: ARR }) }),
    () => step('sheets', `${HEAD}

Your task: move the catalog to the pulp palette and make the 16 model sheets. Your paths: ${ROOT}/yard/tools/art/** except the subjects/ data, and ${ROOT}/docs/yard/noir/style/packet-B.md. Notes file: ${ROOT}/yard/notes/art-pulp.notes.md.

1. Set the old images aside before anything is generated, so nothing old is taken for new: move ${ART}/raw/B, ${ART}/matte/B, ${ART}/rejected/B, ${ART}/qa/B and the logs, pilot lists and generated.json under ${ART}/catalog/B to sibling folders named B-orange (catalog/B-orange for the catalog's files). ${ART}/final/B-standin/ stays. Confirm no batch is running first.
2. Make packet-B.md the pulp treatment: its colour, light and paint rules become those of ${ART}/style/B3/pulp/blocks.md, word for word, with the maintainer's four rulings above written in, and a dated section at the top quoting the owner and saying what changed from cleared and why. The layout rules, pose words and key-colour section stay.
3. Make the catalog's B recipe (packets.ts, jobs.ts, scenes.ts, story.ts where the cast's look lives) produce prompts from that packet for every kind. The cast and the busts take cast.md's recast, keeping every detail cast.md lists as kept. Each of the 27 scenes gets its ground colour and its band colour (Acts 2 and 3 are not in cast.md: extend it by the same reasoning, so that no two places next to each other in the story share a ground, and write the table into the packet). Set \`raining\` on the scenes cast.md marks (the field exists on a scene's type, or add it as an optional boolean of that name; \`pnpm art:finals\` reads it), and give a raining scene the raining stage variant. Act 3's sick light (the earlier ruling: one low source at the left, outside the band) keeps its place but takes the pulp rule: the light itself is pale, and the place's colour does the work.
4. Carry the probe's legs check into the catalog's tests: for every character and every place it can stand in (pairings from the story and the case-to-plate map), legs and shoes differ from the band by the probe's threshold. Update the other tests so they hold for pulp (prompts carry the pulp blocks; no prompt asks for orange or amber light, for violet shadow, or for outlines; a raining scene and only a raining scene asks for rain).
5. Print ten prompts of each kind and read them as a painter would. Fix what misleads.
6. Generate the 16 model sheets (\`pnpm art:catalog B\`, then the wrapper's batch on sheets.json, -j 3). Look at each one, and then at all 16 side by side on one sheet (review.py): approve a sheet only if it passes the checklist below, serves as a reference (three views at one scale, the whole figure, the story's details visible), and the cast as a set is spread over the wheel with the detective unlike every enemy. Measure the set with hue.py and report the share of red plus orange (the old sheets: 60%; real covers: 34%). Regenerate a failure with an amended prompt (through the catalog, so the prompt of record is the one that worked), at most 4 attempts each.

${CHECK}

Run the tools' tests and \`pnpm typecheck\`, commit your tracked paths, and return the list of approved sheets, any sheet you could not get right, every prompt rule you changed, and the scenes that rain.`,
      { phase: 'Direct', model: 'opus', schema: S({ approved_sheets: ARR, failed_sheets: ARR, prompt_changes: ARR, raining: ARR, red_orange_share: STR, attempts: NUM, commit: STR }) }),
  ])
  if (!subjects || !sheets) stop('direct', 'the briefs or the sheets did not finish')

  phase('Pilot')
  const pilot = await step('pilot', `${HEAD}

Your task: prove the prompts on a small sample of every kind before the whole catalog is generated. Your paths: ${ROOT}/yard/tools/art/** (the subjects/ data only to fix a brief that fails), ${ROOT}/docs/yard/noir/style/packet-B.md. Notes file: ${ROOT}/yard/notes/art-pulp.notes.md.

The sheets are approved (${JSON.stringify(sheets.approved_sheets).slice(0, 800)}; could not be made: ${JSON.stringify(sheets.failed_sheets).slice(0, 400)}) and the picture briefs are refitted (${subjects.cards} cards, ${subjects.relics} relics, grounds ${String(subjects.grounds).slice(0, 400)}; the writer's least sure: ${JSON.stringify(subjects.unsure).slice(0, 1500)}).

1. Run \`pnpm art:catalog B\` and confirm every card and relic prompt now carries its brief (none missing).
2. Generate a pilot of about 30 images, one batch at a time: the detective's idle, one attack and his hit pose, three different enemies in two poses each, one boss pose, 2 busts, 5 case backgrounds with five different grounds (one of them raining, one a yellow ground, one a wine-red band, one from Act 2 and one from Act 3) and 1 district plate, 1 story panel, 8 cards on at least five different grounds (include an Attack, a drink and a Habit), 4 relics. Matte the transparent ones as the recipe says.
3. Look at every one against the checklist, side by side with the kept images of the pulp probe and its four composed screens. Then judge them as a set: compose three encounter screens with the probe's compose script (${ART}/style/B3/scripts/) from the new images and set them beside the probe's; measure them with hue.py (no screen led by orange, the lightest 3% white or cream, three screens with three different leading hues, mean colour strength 28 or more); do the figures sit on the backgrounds (stand a matted sprite on a background with a few lines of Pillow and look); do the cards read at the size a hand shows them (shrink a card picture to 300 px wide and look); are the relics readable at 64 px.
4. Where a kind fails, change that kind's prompt block or rule in the catalog (never hand-edit jobs.json), regenerate only what the change touches, and look again. Up to three rounds per kind. Record what each change fixed.

${CHECK}

Commit your tracked paths. Return whether the catalog is ready for the full batch, what you changed, and the kinds or single items you would hold back.`,
    { phase: 'Pilot', model: 'opus', schema: S({ ready: BOOL, changes: ARR, hold_back: ARR, pilot_images: ARR, notes: STR, commit: STR }) })

  if (!pilot.ready) stop('pilot', `the pilot says the catalog is not ready: ${String(pilot.notes).slice(0, 300)}`)

  phase('Generate')
  const gen = await step('generate', `${HEAD}

Your task: generate the whole catalog. You change no prompts and no code. Notes file: ${ROOT}/yard/notes/art-pulp-generate.notes.md. The pilot's verdict: ${JSON.stringify({ ready: pilot.ready, hold_back: pilot.hold_back, notes: pilot.notes }).slice(0, 2500)}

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

Your task: look at ${c.what}, and pass or reject each. You generate nothing and change no prompts. Write your verdicts to ${ART}/qa/B/${c.key}.json as a list of { key, file, verdict: "pass" | "reject", faults: [checklist numbers], why, amend } where \`amend\` is the sentence to add to or change in that image's prompt or brief so the next attempt comes out right. Notes file: ${ROOT}/yard/notes/art-pulp-look-${c.key}.notes.md (list the keys you have judged, so a restart continues).

The list of images is ${ART}/catalog/B/generated.json; prompts are in ${ART}/catalog/B/jobs.json; briefs in ${ROOT}/yard/tools/art/subjects/. Work out your share with a few lines of script and print it first. Open each image with the Read tool (the matted file for a transparent one) and judge it against its own prompt. For a character, open its model sheet first and judge the poses together as one person. When you have seen your whole share, name any two pictures in it that a player would mix up, and reject the weaker.

Be strict about faults a player would see at game size and lenient about ones they would not: shrink in your head to a 300 px card, a 64 px relic, a 400 px tall sprite.

${CHECK}

Return the counts and the rejected keys with their reasons.`,
    { phase: 'Look', model: 'opus', schema: S({ seen: NUM, passed: NUM, rejected: ARR, verdicts_file: STR }) })))).filter(Boolean)

  phase('Redo')
  const rejected = looks.flatMap((l) => l.rejected)
  const redo = await step('redo', `${HEAD}

Your task: regenerate what the lookers rejected and what failed to generate. Your paths: ${ROOT}/yard/tools/art/** (briefs and per-image prompt amendments belong in the catalog's data, so the prompt of record is the one that worked). Notes file: ${ROOT}/yard/notes/art-pulp-redo.notes.md.

Verdict files: ${ART}/qa/B/*.json (${looks.length} of ${CHUNKS.length} lookers reported; if a share is missing, look at that share yourself first, by the same checklist). Rejected so far: ${JSON.stringify(rejected).slice(0, 12000)}. Failed to generate: ${JSON.stringify(gen.failed).slice(0, 2000)}; failed the matte gate: ${JSON.stringify(gen.matte_failures).slice(0, 2000)}.

For each: move the rejected raw image to ${ART}/rejected/B/ with its reason, amend its brief or add a per-image amendment in the catalog (give the catalog a small per-key amendments file if it has none, with a test), regenerate (one batch at a time, -j 3), matte if transparent, then open the new image and judge it yourself by the checklist. Up to three attempts per image. Where the same fault repeats across a kind, fix the kind's block instead and regenerate only the rejected ones. An image that still fails after three attempts stays rejected: list it with what was tried; the game draws that one in code until someone fixes it.

${CHECK}

Update ${ART}/catalog/B/generated.json and the verdict files so every key has one final verdict. Commit your tracked paths. Return the counts.`,
    { phase: 'Redo', model: 'opus', schema: S({ regenerated: NUM, now_passing: NUM, still_rejected: ARR, block_changes: ARR, commit: STR }) })

  phase('Finish')
  const finish_ = await step('finish', `${HEAD}

Your task: turn the approved images into finals the client can load, and show the set. Your paths: ${ROOT}/yard/tools/art/** (only to fix the finals command, with a test), ${ART}/final/B/, ${ART}/review/act1-art-B/. Notes file: ${ROOT}/yard/notes/art-pulp.notes.md. Still rejected after regeneration (leave these out of the finals): ${JSON.stringify(redo.still_rejected).slice(0, 3000)}.

1. Run \`pnpm art:finals B\` (read ${ROOT}/yard/notes/art-finals.notes.md for what it does: poses on one canvas per character with the feet on one baseline, the cast's heights, squares for busts and relics, WebP, a manifest with each scene's rain) so that ${ART}/final/B/ holds the finals of every approved image and nothing rejected. Open a sample of each kind and look; fix the command, with a test, if a pose jumps, floats or is cut. Report the bytes per kind and overall.
2. Run \`pnpm art:catalog B\` and confirm the status it reads from disk shows every approved key as real, and that the manifest's raining scenes are the ones the packet lists.
3. Contact sheets for review in ${ART}/review/act1-art-B/: one PNG per kind with labels (cards at hand size, relics at 64 and 128 px, each character's poses on one baseline over a real background, backgrounds with three sprites standing in the band, busts in a row), plus four composed battle frames in the layout of the probe's (${ART}/style/B3/scripts/ has its compose script) using the new finals, one of them raining. Open each sheet and look: report anything that reads wrong as a set (a character who does not match the others, two cards that look alike, a background that swallows a figure, a run of places in one colour). Measure the whole set with hue.py and report the share of each hue band.
4. Do not copy anything into yard/packages/client and do not run \`pnpm client:art\`. Say exactly what the client's maintainer must do to switch from the stand-ins to these finals.

Commit your tracked paths. Return the counts, the sheet paths and what a reviewer should look at first.`,
    { phase: 'Finish', model: 'opus', schema: S({ finals: NUM, bytes: STR, missing: ARR, sheets: ARR, looks_wrong: ARR, for_the_client: ARR, commit: STR }) })

  return { subjects, sheets, pilot, gen, looks, redo, finish: finish_ }
})
return finish({ result })
