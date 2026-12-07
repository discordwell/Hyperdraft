
// ---- yard-27: the story rewritten whole (one villain, three acts, cutscenes, a ritual built from the run), and the plan to build it
const W = '/Users/discordwell/.paradev/worktrees/HYPERDRAFT'
const HUB = `${W}/yard-hub`
const OUT = `${MAIN}/docs/yard/noir/story-v2`

const HEAD = `Read ${WORKER}/worker.md before anything else. The poteto-mode skill file is ${WORKER}/SKILL.md.

Goal: HYPERDRAFT YARD's first game, Four Dollars, is a film noir roguelike deckbuilder: Augie Sloane, a private detective in Harrow, 1931, three acts, the occult arriving late. The owner has now played all three acts and won a run, and on 2026-12-06 asked for the story to be written properly. Their words are in ${MAIN}/docs/yard/BRIEF.md section 5.14: read all of it before anything else (and 5.7 on the office, the city and the story between cases, 5.4 on few words and reading by eye, 5.10 on building bold). The plot beats there are the owner's examples of what they mean ("I'm going to give you an example"); the direction is binding and the writing is yours to make whole: keep every beat that works, and where you change one, say why. In short:
- A written story with an intended outline and recurring characters who have motivation and personality. One villain behind all three acts who bankrolls the other two; each act's boss runs a piece of the city for him, and the player knows why that boss must fall. "During any given run you only get to piece together kind of what you see from the parts, the cases that you specifically took."
- Act 1, the Ragman and debt (children given for debts, "if they're lucky they get trained to be pickpockets"; his notebook: names, then writing that hurts to look at, and Augie burns it with his lighter). Act 2, mine owners exploiting workers who then borrow from the Ragman; the unions "the good guys, mostly"; the Union Hall late in the act, leading into the boss; something wrong down the mines, miners "not right in the head", "digging too deep for occult artifacts"; the boss "looks like a human but has an amphibious status", unhurt by the flood while everyone else unhurt wears an old diving suit; "This should probably be the mayor that you fight". Then Dot: "There's a whole legal system and you can just file a civil subpoena so we can do discovery ... I have a case against him from way back at the beginning of the game so gather your evidence and do it by the books", and serving the papers opens Act 3, where the puppet master stops hiding and goes behind the mirror.
- The ritual: "You make it so you're kind of like a dungeon master and whatever track the players went on ends up being the right one. Every other encounter you find a ritual component. Maybe it's a bell, candle, part of a chant, or a book ... Elites are more likely to have things ... they're like 3 or 4. You do these things, the mirror opens, and then you can confront the guy." And: "you can make a story seem very intentional without it having to be intentional."
- Cutscenes between acts "both to cap off the previous act and to provide motivation for the new act"; no forced battle after a boss; a full or near-full heal between acts.
- The hook: the owner says the four dollars does not fit as played (BRIEF 5.14 additions); decide it (see yard-27-run.js for the full wording).
- "Every new monster needs a new skin": no character's picture reused for a different person. Study and Rest move into Augie's office in every act. An optional step always pays something small, and nothing says it has no effect.

Where things are: ${HUB} (branch yard-hub) is the newest three-act build, the one the owner played: yard/packages/content-noir/src (act1, act2, act3, story, city, people.ts, hooks.ts, telling.ts), docs/yard/noir/bible (02-story.md, acts/, hub/office-and-city.md), yard/notes, and the art manifest and briefs under yard/tools/art. ${W}/yard-core2 is the Act 1 gameplay branch being retuned now. ${MAIN} holds the brief and the art itself under art-runs/yard-noir (final/B is what ships). Read any of them; write only the file your task names, under ${OUT}; do not commit, push, stash, reset or clean anything, and run nothing heavy (four other runs are measuring on this machine).

How to write: the game shows few words (BRIEF 5.4: symbols and numbers, tooltips, pictures). A cutscene is a handful of painted panels with a line or two each, in the voice the game already has (read the lines in content-noir before you write one). Docs say the result, not the process. Dark themes (debt, children taken) are handled by implication: the owner says "We don't have to go hard on the child abuse themes." Read docs/design/brand.md in ${MAIN} before writing anything a player will see.`

const R = (extra) => S({ file: STR, summary: STR, ...extra })

const story = async () => {
  phase('Audit')
  const audit = await step('story:audit', `${HEAD}

Your task: the story and its pieces as they stand. Write ${OUT}/audit.md.

1. The story today: the plot as the bible and the content tell it, act by act; every named character with who they are, what they want, where they appear (cases, lines, the office, cutscene panels) and whether anything they do follows from a motive; what a player is actually told, and when (walk three plausible runs' worth of cases and write what each run would know by each act's boss). Where the owner's account in BRIEF 5.14 differs from what exists (who Dot is, who the Act 2 boss is, who the last villain is and what he is called), set the two side by side.
2. The seams: exactly what happens between a boss fight and the next act today (rewards, heal, the between-acts card, the cold open that follows), with file references; where Study, Rest and the Fence live in each act and what moving Study and Rest into the office touches (hub design, hotspots, art, story lines that happen at the Athenaeum or at Doc's).
3. The Act 2 flood as built (rules, who it hurts and when, how it reads on screen) and every Act 2 and Act 3 case, enemy, elite and boss in a table: who they are in the story, what they do in play.
4. Art reuse: from the art manifest and the content's character and enemy keys, every picture that stands for more than one person or kind of enemy (the owner saw "the same chick ... a dame but now she's a smuggler and now supposed to be like a lamplighter"), across all three acts; and every enemy or person with no picture of their own. Count what new pictures "every new monster needs a new skin" asks for.
5. Optional steps: every one in the three acts, what filling it does today (many only set a flag), what the player is told, and where any text says a thing has no effect.
6. What exists for telling a story: the telling system (story/, telling.ts, channels, joins), flags, the between-acts card, the intro panels, the ending; what a cutscene would be built from.`,
    { phase: 'Audit', model: 'opus', schema: R({ characters: ARR, differences_from_owner: ARR, reuse_count: STR, optional_steps: STR }) })
  const READ = `Read first, in full: ${audit.file} (what differs from the owner's account: ${cut(audit.differences_from_owner, 1500)}).`

  phase('Outline')
  const LENSES = [
    ['villain', 'the villain outward: who the puppet master is, what he wants and has wanted for decades, how the Ragman\'s debts, the mines and the Mayor each serve it, what he does when the papers are served, and what stands behind the mirror. Every disturbance in the city traces to him, and each act\'s boss believes he is his own man'],
    ['people', 'the people: Augie, Dot, Ida Pruitt, the lieutenant, the doctor, the fence, the union\'s people, the three bosses and their lieutenants. Each has a want, a fear, a way of talking and a change across the acts; each recurs; the player should miss them when they are gone. The plot is what these people do to each other'],
    ['run', 'the run as the player meets it: a roguelike shows a different handful of cases every time. Design the story as pieces that each stand alone and that read as intended in any combination (the owner\'s dungeon-master principle): what every case of each act reveals, in one or two lines, whichever others were seen; what is always seen (cold opens, midpoints, bosses, cutscenes) and carries the spine; the ritual components as the clearest case of it; and what a second and a tenth run still find new'],
  ]
  const outlines = (await parallel(LENSES.map(([key, lens]) => () => step(`story:outline:${key}`, `${HEAD}

Your task: a whole story outline, written alone. Write ${OUT}/outline-${key}.md. Two other writers are working from other starting points at the same time; do not read their files.

${READ}

Start from ${lens}. Your outline must still be whole:
1. The story in one page: what has happened in Harrow before the game, what happens in it, how it ends.
2. The cast: each recurring character's want, fear, voice (three sample lines each), and what changes for them. Decide who Dot is and settle it with the existing game and the owner's account.
3. Each act: its boss, what he runs and for whom, why the player wants him down by the time they reach him (and how that is made felt in play, not told), its cold open, its midpoint, the late case that leads into the boss, the boss fight's own story beats, and the occult's share (a tease in Act 1, wrongness in Act 2, open in Act 3).
4. Every case of every act (keep the existing cases where they fit, rename or rewrite where they do not, add only what is needed): the one or two things it reveals, said so it works whichever other cases the run held.
5. The cutscenes: before Act 1 (if the intro changes), between Acts 1 and 2 (the notebook and the lighter), between Acts 2 and 3 (the Mayor falls; Dot and the law; the papers served), and the ending or endings: panel by panel, what each picture shows and the line or two under it.
6. The ritual: the components (more than a run needs, so runs differ), which kinds of case and which elites yield which, how a run always ends with three or four, what Augie does with them at the mirror, and what the number or the kind of components changes in the last fight (it must matter in play, since an objective that changes nothing is the thing the owner calls the worst of all worlds).
7. Act 2's water: why it floods, why it hurts everyone but the boss and the men in diving suits, and how a player who is paying attention reads the boss as not human before anyone says so.
8. What must change in what is built (cases, enemies, lines, pictures), roughly how much, and what you would cut to keep it small.`,
    { phase: 'Outline', model: 'opus', schema: R({ one_page: STR, cast: ARR, ritual: STR, changes: ARR }) })))).filter(Boolean)
  if (outlines.length < 2) stop('story:outline', `only ${outlines.length} of 3 outlines came back`)

  phase('Write')
  const bible = await step('story:write', `${HEAD}

Your task: the story, decided. Write ${OUT}/STORY.md. Three writers each outlined it alone: ${outlines.map((o) => o.file).join(', ')}. ${READ}

Judge them first, in a short opening section: which outline is the best base and why, and what you take from the others, piece by piece. Then write the one story the game will be built from, complete enough that a content builder, an art briefer and a client builder can each work from it without asking: the one-page story; the cast with wants, fears, voices and sample lines; each act (boss, why he must fall and how play makes that felt, cold open, midpoint, the late case that leads to the boss, the boss's beats, the occult's share); every case with what it reveals; every cutscene panel by panel with its lines; the ritual with its components, where each comes from, the guarantee of three or four, and what they do at the mirror; Act 2's water and the tell; the names (settle the villain's name and say it plainly). Keep the owner's beats that work and list, in a closing section, each place you departed from an owner's example and why. Few words on screen: count the words a player reads in each cutscene and keep each under what three or four panels can carry.`,
    { phase: 'Write', model: 'opus', schema: R({ base: STR, one_page: STR, departures: ARR, cutscenes: ARR }) })

  phase('Critique')
  const CRITICS = [
    ['runs', 'the story as runs show it: draw five different runs from the cases as STORY.md lists them (different leads taken, different elites, one run that skipped most side cases, one that took every elite), and for each write what that player was shown, in order, and what they would understand at each boss and at the mirror. Where a run does not make sense, feels arbitrary, or never learns why a boss must fall, say which piece is missing. Then: does the ritual feel like the path was the right one in all five'],
    ['owner', 'the owner\'s account and the craft: take each sentence of BRIEF 5.14 that asks for something, one row each, met, partly or not, with the place in STORY.md. Then continuity (names, ages, dates, who knows what when), motive (does every recurring character want something and act on it), the occult\'s arc (teased, not sprung), tone (noir, few words, dark themes by implication), and whether the cutscenes cap an act and motivate the next in the words they have'],
    ['cost', 'what it costs to build and whether it is the smallest thing that does the job: against the content, client and art as they stand on yard-hub, list every case, enemy, line, picture and screen that must change or be made, with a count; what could be kept that STORY.md throws away; what is under-specified for a builder; and what play it changes (the flood, the ritual, the heal, the order of cases in Act 2) that the tuning must then answer'],
  ]
  const critiques = (await parallel(CRITICS.map(([key, lens]) => () => step(`story:critique:${key}`, `${HEAD}

Your task: an independent critique of the story. Write ${OUT}/critique-${key}.md. You change nothing else.

The story: ${bible.file}. ${READ}

Your lens: ${lens}. Findings worst first, each with the place in the story and what would fix it.`,
    { phase: 'Critique', model: 'opus', schema: R({ findings: ARR }) })))).filter(Boolean)

  phase('Plan')
  const plan = await step('story:plan', `${HEAD}

Your task: revise the story on its critiques, then write the plan to build it. The story: ${bible.file}. The critiques: ${critiques.map((c) => c.file).join(', ')}. ${READ}

1. Revise ${OUT}/STORY.md in place: answer every finding (fixed, or declined with the reason, in a list at the end).
2. Write ${OUT}/BUILD.md, the plan, in units small enough to build and check one at a time, each naming its files on the three-act branch and its check:
   a. Rules (text in the bible's style, numbers kept where a rule exists): the seam between acts (after a boss: rewards, the cutscene that closes the act, a full or near-full heal, the cutscene that opens the next, then the office; no forced fight straight after a boss, so where the act's cold open now sits); Study and Rest in the office in every act (the city keeps the Fence); the ritual components as state, how they are found and guaranteed, and what they do in the last fight; the flood (hurts every enemy but the boss and the suited; draining does not hurt the player); optional steps in Acts 2 and 3 paying a small benefit from a table (Act 1's are being done on another branch: say the table so both match); nothing says "no effect".
   b. Content: per act, each case, enemy, elite, boss, line and flag to add, change or drop, with the exact new lines.
   c. The client: a cutscene player (panels, a line or two, skippable, replayable from the notebook), the office with Study and Rest in it, what the ritual looks like at the mirror, the flood's tell; each with the frames the graphics loop should hold.
   d. Art: ${OUT}/art-list.md, every picture to make: each cutscene panel, each new enemy and person, and a picture of their own for every enemy that today shares one (from the audit), with a one-paragraph brief each in the form the art tool's brief files use (read yard/tools/art and the existing briefs), grouped into batches. Count them. Generate nothing.
   e. What the tuning must answer afterwards, and what order the units go in.
3. Write ${OUT}/for-the-harness.md: one page on how a story is written for a roguelike so that it survives the next game: the rules this rewrite followed (pieces that read as intended in any combination, a spine that is always seen, a collectible that makes the path the right one, one villain behind the acts, recurring people with wants, the genre turn teased early, cutscenes at the seams, every enemy its own picture, an objective always pays), each as a check a harness could run on a story before any of it is built.`,
    { phase: 'Plan', model: 'opus', schema: R({ answered: ARR, units: ARR, art_count: STR, tuning_asks: ARR }) })

  return { audit, outlines, bible, critiques, plan }
}

const result = await unit(story)
return finish({ result })
