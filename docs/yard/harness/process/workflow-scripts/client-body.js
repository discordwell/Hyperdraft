const UI = `${ROOT}/docs/yard/noir/ui`
const CL = `yard/packages/client`
const CONTEXT = `The client is the browser game: ${BIBLE}/03-build-and-evals.md section 5 is its brief, docs/yard/research/tech-core.md, art-pipeline.md, art-lessons-local.md and audio.md are the research behind it, and docs/design/brand.md governs any words a player reads (HYPERDRAFT is written in capitals). It runs entirely in the browser as a static site: the core's step, legalActions and observe run client-side, and animation is a replay of the event log that step returns. Desktop first, landscape, usable on a tablet.

Art direction is not chosen yet. The owner is choosing among four style packets (docs/yard/noir/style/packet-A.md to packet-D.md; sample sprites and mock screens under art-runs/yard-noir/style/{A,B,C,D}); the maintainer's recommendation is A, ink and one lamp. Build to A as a provisional skin with every colour, face and texture behind tokens, so another pick is a re-skin and not a rewrite. Generate no images: use A's sample sprites as stand-ins where they fit and code-drawn silhouettes elsewhere, all through one asset catalog so real art drops in by filename. Frames, icons, the case track, effects and all text are drawn in code.`

const result = await unit(async () => {
  phase('Design')
  const claudeP = unit(() => step('ui-spec:claude', `${HEAD}

${CONTEXT}

You own ${UI}/design-claude.md only. Design the whole UI before anyone builds it. Start from the data, not from other games' screens: read yard/packages/core/src/view.ts, observe.ts and events.ts, and play a few cases with \`pnpm play\` so you know what a player must see and decide each turn. This game's defining decision is that each card is either played for its effect or spent for its symbols on the case track, at most 2 spends a turn, with enemies acting meanwhile; the screen has to make that choice, the case's steps, what is Incoming, and the spend limit readable at a glance, and make spending feel as physical as playing.

Write: (1) the screen inventory, one per View the core can show, and what every field of each View becomes on screen (nothing a player needs is left in a tooltip; nothing is shown twice); (2) the encounter layout as ASCII wireframes at 1440x900 and 1024x768, with what is React and what is the Pixi stage; (3) the interaction model: how a card is played, how it is spent, targeting, scry and other pending choices, the end of turn, keyboard play, and undo before commit if the core allows it; (4) an animation and sound cue for every event type in events.ts, with durations, and a rule for how fast a whole enemy turn may take and how a player skips it; (5) the lead board, the calendar, rewards, the Fence, Study, Rest, run end and title screens; (6) the token set for skin A; (7) what a first-time player is taught and when, reusing the executable examples as the tutorial; (8) the ten ways this UI most likely fails a first-time player and what guards against each.`,
    { phase: 'Design', model: 'opus', schema: S({ path: STR, key_choices: ARR, risks: ARR }) }))

  const codexP = unit(() => step('ui-spec:codex', `${HEAD}

${CONTEXT}

You own ${UI}/design-codex.md and ${UI}/codex/ only. The owner asked that more of the UI design come from Codex, so a second, independent design is made by gpt-6.2-sol and you are its operator, not its author. Write a brief for it at ${UI}/codex/brief.md that states the same task as this, in full and self-contained: design the whole UI from the data (yard/packages/core/src/view.ts, observe.ts, events.ts; play with \`pnpm play\`), covering the screen inventory with every View field placed, encounter wireframes at 1440x900 and 1024x768, the interaction model for play against spend, an animation and sound cue per event type, the run screens, tokens for skin A, first-time teaching, and the ten likeliest failures. Then run it headless with \`codex exec\` on model gpt-6.2-sol from ${ROOT} (check \`codex exec --help\` for this machine's flags; never run codex login or logout), with a wall-clock limit of 90 minutes, having it write ${UI}/design-codex.md. Do not show it any other design. If the first run produces a thin document, send one follow-up naming what is missing. Keep the transcript under ${UI}/codex/. Return what it chose; do not edit its design.`,
    { phase: 'Design', model: 'opus', schema: S({ path: STR, command: STR, key_choices: ARR, problems: ARR }) }))

  const [dClaude, dCodex] = [await claudeP, await codexP]
  if (!dClaude && !dCodex) return { note: 'no design was written' }

  const spec = await step('ui-spec:synth', `${HEAD}

${CONTEXT}

You own ${UI}/SPEC.md. Two independent UI designs exist: ${dClaude ? dClaude.path : '(the Claude design did not finish)'} and ${dCodex ? dCodex.path : '(the Codex design did not finish)'}. Check both against the data first (yard/packages/core/src/view.ts, observe.ts, events.ts): a design that leaves out a View field or an event, or invents one, is wrong on that point whatever else it does well.

Write the one spec the builders will follow. Where the designs agree, keep it. Where they differ, pick one and say why in a line; do not average. Take the stronger encounter layout whole and graft single ideas from the other. The spec must be buildable without reading either design: screen inventory with every View field placed, wireframes at both sizes, the interaction model, the cue table for every event type, tokens for skin A, the asset catalog's naming scheme (character/pose, background, relic, card art by content id), the directory layout of ${CL}/src with one owner area each for the stage, the encounter UI, the run screens, audio and shared pieces, the test hooks the page exposes so a bot can drive it, and an acceptance list a verifier can tick from screenshots. End with what you left out and why. Commit ${UI}.`,
    { phase: 'Design', model: 'opus', schema: S({ path: STR, taken_from_claude: ARR, taken_from_codex: ARR, left_out: ARR, commit: STR }) })

  phase('Scaffold')
  const scaffold = await step('scaffold', `${HEAD}

${CONTEXT}

Your paths: ${CL} (new), the scripts block and workspace list of yard/package.json and yard/pnpm-workspace.yaml, yard/pnpm-lock.yaml. Notes file: yard/notes/client.notes.md. The spec is ${spec.path}; follow its directory layout.

Build the working skeleton that four builders will then fill in parallel, so get the shared pieces right and final: 
1. The package: Vite, React and Pixi (current stable versions, pinned), TypeScript under the workspace's settings, \`pnpm client:dev\`, \`pnpm client:build\` (static output that works from a subpath) and \`pnpm client:e2e\`. Install once, now; later builders should not need to add packages, so include what the spec calls for.
2. The store: holds the game state, calls core's step, and exposes the observation and legal actions. It never reads hidden state; the UI is built from observe() and events alone. Saves the run and the profile to localStorage as plain data after every action, and resumes.
3. The event player: step returns a nested event log; the player turns it into a timeline of cues that the stage, the UI and audio subscribe to, with skip and speed controls, and the screen shows the new observation only as its cues land. A test checks that replaying every event of random runs leaves the displayed view equal to observe() of the new state.
4. Every screen the spec lists, working in plain unstyled React with the tokens wired: a whole run can be played with mouse and keyboard now, before any polish.
5. The asset catalog and a placeholder loader, per the spec's naming scheme.
6. Test hooks and \`pnpm client:e2e\`: Playwright drives the built site through a whole run using the greedy bot's choices by clicking the real controls, fails on any console error or stuck state, and saves a screenshot of each screen kind. Use the Playwright already on this machine if there is one before installing browsers.
7. A short ${CL}/README.md: commands, layout, who owns which directory, how a cue is added.

Run \`pnpm typecheck\` (add the client to it), \`pnpm test\`, \`pnpm client:build\` and \`pnpm client:e2e\`, look at the screenshots yourself, and commit your paths.`,
    { phase: 'Scaffold', model: 'opus', schema: S({ commands: ARR, layout: STR, e2e: STR, deviations_from_spec: ARR, not_done: ARR, commit: STR }) })

  phase('Build')
  const B = (key, own, task) => () => unit(() => step(`build:${key}`, `${HEAD}

${CONTEXT}

The spec is ${spec.path} and the skeleton is built (${CL}/README.md; the scaffolder's notes: yard/notes/client.notes.md). Three other builders are filling other areas of ${CL}/src at the same time. Your paths: ${own}. Shared files (the store, the event player, tokens, the app shell, package.json) belong to the skeleton: change them only by adding, as little as possible, and say what you added. Add no packages unless nothing else will do. Notes file: yard/notes/client-${key}.notes.md.

${task}

Check your work in a real browser: run the dev server on a free port, drive it with Playwright, take screenshots at 1440x900 and 1024x768, and read them. A thing is done when you have seen it work on screen, not when it compiles. Run \`pnpm typecheck\` and the client's tests, and commit your paths.`,
    { phase: 'Build', model: 'opus', schema: S({ key: STR, done: ARR, not_done: ARR, shared_changes: ARR, seen_working: STR, commit: STR }) }))

  const built = (await parallel([
    B('stage', `${CL}/src/stage`, `Build the Pixi stage: the room, the detective and the enemies, and everything that moves. Characters are a few still poses each, moved by code (${BIBLE}/03-build-and-evals.md section 5 and docs/yard/research/art-pipeline.md): breathing, anticipation, a lunge with a pose swap, hit pause, shake, knockback, a death, an arrival, a status landing, Block absorbing a hit. Every cue in the spec's table that belongs to the stage gets its animation at the spec's duration, subscribed through the event player, so a whole enemy turn reads as a sequence of clear beats and can be skipped or sped up. One lamp lights the room in skin A; make light and shadow do the work that detail cannot. Enemy intents and HP sit where the spec puts them. It must hold 60 frames a second with six enemies on a laptop, and degrade to still poses when reduced motion is set.`),
    B('encounter', `${CL}/src/ui/encounter`, `Build the encounter UI: the hand, cards, the case track, the spend tray, Incoming, energy, Drunk, the Heat turn, the scry window and every pending choice. Cards are drawn in code: frame, cost, type, the symbols as crisp icons you design as SVG (boot, lens, lips, key, book, wild), generated rules text from the core, upgraded and Paired states, and keyword tooltips that quote the wiki's definitions. Playing and spending are both direct manipulation and both keyboard-reachable, the two destinations are unmistakable, a spent card visibly travels to the step it fills, the spend limit is always in view, and the screen says before you commit what the end of turn will do (what gets spent, whether Hunch or the Floor fires, what lands on you). Hand order matters in this game (Pairs), so it must be legible and stable. Nothing here animates on its own clock: subscribe to the event player.`),
    B('run', `${CL}/src/ui/run`, `Build every screen outside an encounter: the title, the lead board with the calendar of days and each lead's text, hint and last day, the off-duty actions (Rest, Study with the upgraded text shown, the Fence), card and relic rewards, boss relics, the deck and relic viewers, the run-end screens for a win and a death with a short account of the run, settings (volume, speed, reduced motion), and a link to the wiki. The story lives in the lead texts and the case titles (${BIBLE}/02-story.md); set them so they are read, as a case file and not as a menu. Resuming a saved run and starting a new one both work, and the profile records runs played and cold opens seen.`),
    B('audio', `${CL}/src/audio, ${CL}/tools/audio, ${CL}/public/audio`, `Build the sound. docs/yard/research/audio.md is the brief: sound effects are synthesized offline from seeded parameters by a script (\`pnpm client:sfx\` regenerates every file from a table of parameters; no samples are downloaded), one per sound cue in the spec's table, with two or three variations for the cues that repeat most; music is CC0 from that brief's checked shortlist, downloaded by a script that records each track's source and licence in ${CL}/public/audio/CREDITS.md and verifies the licence page says CC0, loudness-normalized, one bed per kind of screen with a crossfade. The mixer subscribes to the event player, starts only after the first click, ducks music under hits, limits how many copies of one sound play at once, and obeys the settings. Listen by measurement: a script reports each file's peak, loudness and length, and the e2e run logs every cue that fired a sound, so a silent cue or a missing file fails a test.`),
    B('art-catalog', `yard/tools/art (catalog files only; do not change codex_image.py), ${CL}/src/assets`, `Build the asset catalog and make the stand-ins good. \`pnpm art:catalog\` reads the content (every character and pose the stage needs for Act 1's enemies, elites, the boss and the detective; every background by district and case; relic icons; any card art the spec calls for) and writes the list of images the game needs, each with its filename, size, whether it is transparent, and a prompt built from the style packet named on the command line (A to D) plus the character's description from ${BIBLE}/02-story.md, as a jobs file that yard/tools/art/codex_image.py batch can run later. Its status column is read from the files on disk. Generate nothing now. Then draw the code-made stand-ins the catalog falls back to: a distinct silhouette per enemy kind from simple shapes, readable at stage size, and a background per district from gradients and a lamp, so the game looks deliberate before any art exists. A test fails if content names a character the catalog lacks.`),
  ])).filter(Boolean)

  phase('Integrate')
  const integrate = await step('integrate', `${HEAD}

${CONTEXT}

Your paths: ${CL} and yard/notes/client-integrate.notes.md. The spec is ${spec.path}. Five builders worked in parallel on the stage, the encounter UI, the run screens, audio and the art catalog; their reports: ${JSON.stringify(built.map((b) => ({ key: b.key, not_done: b.not_done, shared: b.shared_changes }))).slice(0, 3500)}.

Make it one game. Resolve what the builders left at the seams, then play: \`pnpm client:e2e\` must drive a whole Act 1 run through the real controls, a win and a death, with no console error, every cue in the spec's table fired at least once across the runs (log which did not), every sound file found, and the displayed view equal to observe() after every action. Then play a case yourself through Playwright step by step, taking a screenshot after each action and reading it: does the enemy turn read as clear beats, can you tell play from spend, is anything overlapping, cut off or unreadable at 1440x900 and 1024x768. Fix what you find. Tick the spec's acceptance list and report every item that fails. Update ${CL}/README.md and yard/README.md with the client commands. Run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm client:build\`, and commit.`,
    { phase: 'Integrate', model: 'opus', schema: S({ e2e: STR, acceptance_failed: ARR, cues_never_fired: ARR, fixed: ARR, open: ARR, commit: STR }) })

  phase('Verify')
  const verify = await step('verify', `${HEAD}

${CONTEXT}

You are an independent verifier. You own yard/VERIFY-client.md and yard/verify-client/ (screenshots and scripts). You fix nothing.

The browser game for Act 1 is built in ${CL} against the spec ${spec.path}. Do not take the builders' word for anything. Build it (\`pnpm client:build\`), serve the static output from a subpath, and play it in a real browser through Playwright as a person would, with clicks, drags and keys: one full run played by your own choices, screenshot after every action, and read the screenshots. Write down what you expected before each check.

Check: (1) every field of every View in yard/packages/core/src/view.ts is on screen where the spec says, with the same number the text game shows for the same seed and actions (run \`pnpm play\` beside it); (2) every legal action is reachable by mouse and by keyboard, and no illegal one is offered; (3) each animation finishes, the screen never shows a state the game is not in once cues settle, and skipping mid-animation lands on the right state; (4) reload mid-encounter and mid-choice resumes exactly; (5) text never overflows or truncates on any card, relic, lead or intent in the content (render them all in a gallery page and read it); (6) layouts at 1440x900, 1280x720 and 1024x768; (7) sound: each cue fires its file, nothing plays before the first click, settings work; (8) a first-time player's first three turns: what on screen tells them what to do, and what does not; (9) performance with six enemies; (10) the spec's acceptance list, item by item.

Write yard/VERIFY-client.md with each defect: what you did, what you expected, what happened, the screenshot. Rank them by how badly they would hurt a first play.`,
    { phase: 'Verify', model: 'opus', schema: S({ report: STR, defects: ARR, first_play_problems: ARR, verdict: STR }) })

  const fix = verify.defects.length === 0 ? null : await step('fix', `${HEAD}

${CONTEXT}

Your paths: ${CL}. An independent verifier played the browser game and wrote yard/VERIFY-client.md with screenshots under yard/verify-client/. Fix every defect at its cause, most harmful to a first play first; add a test for each real bug (an e2e step or a unit test); look at the result in the browser yourself before calling it fixed. For anything you decline, say why. Run \`pnpm typecheck\`, \`pnpm test\`, \`pnpm client:build\` and \`pnpm client:e2e\`, and commit.`,
    { phase: 'Verify', model: 'opus', schema: S({ fixed: ARR, declined: ARR, tests: STR, commit: STR }) })

  return { dClaude, dCodex, spec, scaffold, built, integrate, verify, fix }
})
return finish({ result })
