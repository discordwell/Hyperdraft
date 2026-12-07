
// ---- yard-29: research: can a current language model be trained by reinforcement learning to play the game well
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const OUT = `${MAIN}/docs/yard/research`
const NOTES = `${OUT}/notes/rl-player`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: a feasibility study. The owner of a roguelike deckbuilder harness (a deterministic TypeScript engine, a text version of the game, search bots, and a first game in the style of Slay the Spire) asked on 2026-12-06: "a new Quern model is out and there is a new Inkling model. What's the feasibility of doing reinforcement learning on one of those models to get it to play the game?" The harness's own players are weak (its best simulated player wins the hard difficulty in under 2% of runs, where the owner nearly won on a second try), and the owner wants self-evaluation that is good at the game and that carries to the next game built on the harness.
The maintainer does not know the names "Quern" and "Inkling": they were dictated (so the spelling may differ: Kern, Quirn, Qwen, Inkling, Ink) and may have been released after the maintainer's knowledge ends (mid 2026; today is 2026-12-06). Establish what they are from the web before anything rests on it, and say plainly what you could and could not confirm.

Rules: this is research. Write only the file your task names; do not commit, push, or change code. Label every claim: checked (give the URL you opened and its date), known (from your own knowledge, with how old it may be) or guess. Search with the names and general terms only: put nothing about the owner, this project, its repository or its machines into a search query or a fetched URL. If a site refuses automated fetches, do not retry it; use another source. Prices, context sizes, licences and release dates must come from a page you opened.`

const R = (extra) => S({ file: STR, summary: STR, ...extra })

const research = async () => {
  phase('Find')
  const [quern, inkling, methods, env] = await parallel([
    () => step('find:quern', `${HEAD}

Your task: the model the owner called "Quern". Write ${NOTES}/model-quern.md.

Find it: who makes it, when it was released, the versions and sizes, whether the weights are open (the licence, where they are downloaded, parameter counts, the quantized sizes and what hardware runs them: a 64 GB Apple M4 Max laptop, an 8 GB GTX 1080, a rented 24 GB or 80 GB GPU) or it is only reachable through an API (price per million tokens, context length, rate limits); what it is good at by its own and independent benchmarks, especially reasoning, tool use, long tasks and games; and above all what training it allows: supervised fine-tuning, LoRA, reinforcement fine-tuning (a grader or reward as the training signal), preference tuning, distillation, through the maker's API or on the weights, with prices, limits and any published example of someone training it to play a game or use tools. If several candidates fit the name (try the spellings in the goal, and what was released in the last three months), list each and say which the owner most likely means and why.`,
      { phase: 'Find', model: 'opus', schema: R({ identified: STR, open_weights: STR, training_routes: ARR, sources: ARR }) }),
    () => step('find:inkling', `${HEAD}

Your task: the model the owner called "Inkling". Write ${NOTES}/model-inkling.md.

Find it: who makes it, when it was released, the versions and sizes, whether the weights are open (the licence, where they are downloaded, parameter counts, the quantized sizes and what hardware runs them: a 64 GB Apple M4 Max laptop, an 8 GB GTX 1080, a rented 24 GB or 80 GB GPU) or it is only reachable through an API (price per million tokens, context length, rate limits); what it is good at by its own and independent benchmarks, especially reasoning, tool use, long tasks and games; and above all what training it allows: supervised fine-tuning, LoRA, reinforcement fine-tuning (a grader or reward as the training signal), preference tuning, distillation, through the maker's API or on the weights, with prices, limits and any published example of someone training it to play a game or use tools. If several candidates fit the name (try other spellings, and what was released in the last three months), list each and say which the owner most likely means and why.`,
      { phase: 'Find', model: 'opus', schema: R({ identified: STR, open_weights: STR, training_routes: ARR, sources: ARR }) }),
    () => step('find:methods', `${HEAD}

Your task: how language models are trained to play games, as of now. Write ${NOTES}/methods.md.

Survey, with sources opened where you can and your own knowledge labelled where you cannot: (a) reinforcement learning on a language model's weights for sequential decisions: policy-gradient fine-tuning with LoRA (PPO, GRPO and its relatives), the open tooling that does it today and what model sizes and GPU hours published runs used; hosted reinforcement fine-tuning by the model makers (what is offered now, by whom, at what price, with what limits on episodes and graders); (b) the cheaper relatives that often win: behaviour cloning from a search bot, expert iteration (search improves the policy, the policy guides the search, as in AlphaZero), distilling a strong slow player into a fast one, decision transformers, reward-conditioned or advantage-filtered cloning; (c) what has been done on card games and roguelikes specifically (Slay the Spire agents and benchmarks, Balatro, Hearthstone, Magic, poker, NetHack, text-game suites): who trained what, how strong it got against humans or search, what it cost; (d) the alternative of a small policy and value network on the engine's own state with no language model at all, and what a language model adds (reading rules and card text, so it plays cards it has never seen and carries to a new game) against what it costs (tokens per decision, speed, sample efficiency); (e) the known failure modes: reward hacking, collapse to one line of play, long horizons with sparse reward (a run is hundreds of decisions and one win or loss), credit assignment across fights and deck choices, evaluation that fools itself. Give sizes: decisions per game, tokens per decision, episodes needed, as published.`,
      { phase: 'Find', model: 'opus', schema: R({ routes: ARR, card_game_results: ARR, sources: ARR }) }),
    () => step('find:env', `${HEAD}

Your task: the game as a training environment, measured. No web. Write ${NOTES}/environment.md. Read only; run only light commands, at most 2 processes (other runs are measuring on this machine), in ${W}/yard-core2/yard (the gameplay branch; pnpm installed).

Measure and report: how a run is driven from code (the core's step and legal actions; the text game in packages/protocol and how a model player is driven today: read packages/players, packages/sim, docs/yard/research/llm-players.md, gap-strategy-notes-lift.md and gap-search-bot-cost.md under ${MAIN}); decisions per fight, per act and per whole run (in-fight plays, spends, targets, scries; between fights: rewards, leads, days off, the shop), from a few hundred bot runs or the existing notes; the size in tokens (estimate as characters over 4, and say so) of one decision's prompt as the text game prints it (the observation and the legal actions) and of a compact form; the branching factor (legal actions per decision: median, P90, max); how fast the engine steps (states per second on one core, whole bot runs per second) and how many cores there are; what teachers exist (the presets, the search bots and their budgets and strength, forced builds; a strategy-discovery tool is being built on the branch yard-meta: read its notes if present) and how strong each is on Hard; what reward signals exist besides winning (HP lost per fight, a case cracked, the bench score of a build); how hidden information is kept from the player (the observation), since a trained player must see only that; what a Python trainer would need to talk to the engine (a JSON-lines bridge over stdio, a batch of environments); the hardware on hand: an Apple M4 Max laptop with 64 GB (16 cores) and a rented server with a GTX 1080 (8 GB VRAM), 64 GB RAM. Also the run log format being built on the branch yard-ux (read its notes if present) as the data format for recorded games.`,
      { phase: 'Find', model: 'opus', schema: R({ decisions_per_run: STR, tokens_per_decision: STR, engine_speed: STR, teachers: ARR, bridge: STR }) }),
  ])
  if (!methods || !env) stop('find', 'the methods or the environment note did not come back')

  phase('Judge')
  const report = await step('judge:report', `${HEAD}

Your task: the feasibility report. Write ${OUT}/rl-player-feasibility.md, for the owner to read: plain words, short, the answer first, tables for the comparisons, every number with its source and its label (checked, known, guess).

The notes: ${[quern, inkling, methods, env].filter(Boolean).map((x) => x.file).join(', ')}. The models: Quern: ${quern ? cut(quern.identified, 700) : 'not found'}; training ${quern ? cut(quern.training_routes, 700) : ''}. Inkling: ${inkling ? cut(inkling.identified, 700) : 'not found'}; training ${inkling ? cut(inkling.training_routes, 700) : ''}. The environment: ${cut(env.decisions_per_run, 400)}; ${cut(env.tokens_per_decision, 400)}; ${cut(env.engine_speed, 300)}.

Answer: is it feasible to train one of these two models by reinforcement learning to play this game well, on what hardware or service, for roughly what money and time, and how strong would it likely get; then what the maintainer recommends. Lay out the real options side by side, each with what it needs, what it costs (work the arithmetic from decisions per run, tokens per decision and episodes needed: tokens, GPU hours, dollars, days), how strong it can be expected to get and how that is known, and its risks: (1) reinforcement fine-tuning of each named model by the route it actually allows; (2) the same model taught first by imitation of search (expert iteration), with reinforcement learning as the last step or not at all; (3) no training: the model as it ships with tools (the search and the simulator as tools it can call), since a tested harness often beats a tuned model; (4) a small network on the engine's state with no language model; and say which of these carries to the next game on the harness without retraining. Then a pilot the maintainer could run in a week that would settle the question cheaply (one fight, not a whole run; a fixed set of seeds; a win condition stated in advance; the kill criterion), and what it would cost. Be honest about what could not be confirmed about the two models, and what the answer is if a model turns out to be API-only or too large to train on the hardware on hand.`,
    { phase: 'Judge', model: 'opus', schema: R({ answer: STR, options: ARR, recommendation: STR, pilot: STR, unconfirmed: ARR }) })

  const verify = (await parallel([
    ['facts', 'the facts about the two models and the services: reopen every source the report leans on for a release date, a licence, a size, a price, a context length or a training route, and say for each whether the page says what the report says; search once more for anything newer that contradicts it'],
    ['sums', 'the arithmetic and the judgement: redo every cost and time estimate from its inputs (decisions per run, tokens per decision, episodes, throughput, price), check the inputs against the environment note, and attack the recommendation: what would make it wrong, what published result contradicts its strength estimate, and whether the pilot would really settle the question'],
  ].map(([key, lens]) => () => step(`judge:verify:${key}`, `${HEAD}

Your task: an independent check of the feasibility report ${report.file} (its notes are beside it in ${NOTES}). Write ${NOTES}/verify-${key}.md. Your lens: ${lens}. Default to doubt. List each claim checked as holds, wrong (with the correction and its source) or cannot be confirmed.`,
    { phase: 'Judge', model: 'opus', schema: R({ wrong: ARR, unconfirmed: ARR, holds: STR }) })))).filter(Boolean)

  const final = await step('judge:final', `${HEAD}

Your task: correct the report on its checks. The report: ${report.file}. The checks: ${verify.map((v) => v.file).join(', ')}; wrong: ${cut(verify.map((v) => v.wrong), 3000)}; unconfirmed: ${cut(verify.map((v) => v.unconfirmed), 1500)}.

Revise ${report.file} in place: fix what was wrong, mark what stays unconfirmed, and keep it short with the answer first. Return the answer, the recommendation and the pilot in a few plain sentences each, and the list of what could not be confirmed.`,
    { phase: 'Judge', model: 'opus', schema: R({ answer: STR, recommendation: STR, pilot: STR, unconfirmed: ARR }) })

  return { quern, inkling, methods, env, report, verify, final }
}

const result = await unit(research)
return finish({ result })
