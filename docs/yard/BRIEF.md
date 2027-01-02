# HYPERDRAFT YARD — brief

YARD stands for Yet Another Roguelike Deck Builder. It is an offshoot of
HYPERDRAFT in the same repository: a harness that lets coding models build
complete roguelike deckbuilders, proven first on one game.

This file records what the owner asked for on 2026-12-02, what scouting found,
and the workflow that turns the asks into a game. Items marked **(owner)** are
the owner's own design details and stay as written until the owner changes
them. Items marked **(decision)** are the maintainer's calls and can change.

**A message of his goes in whole, at the end, under the next number, and nothing is added to it:** no
bullets, no "what it asks". Only what is private is left out, marked "[...]". What we think of it stands
in the order for the job (`yard/tools/lead/order.md`), marked as ours.
**A rule for every game comes only from [AGAIN.md](AGAIN.md),** when a thing has been said of a second one.
Below, a line marked *Ours* is our reading of one message about one game, from before 27 December 2026.

## 1. Asks

### 1.1 How to work

- Write the asks down, design the workflow, ask questions, then execute. The
  expected shape is research, plan, build, validate.
- HYPERDRAFT was written for models behind the frontier. Its design decisions
  are not binding. Refactor or rebuild where that produces a better project.
  Write for the codebase that should exist, not as a continuation of the one
  that does.
- Quality comes first. Token cost and wall-clock time are not constraints.
  "Works and is fun to play on the first try" is the bar.
- The owner will not have time for much playtesting. Automated play is
  fundamental, and it has to be efficient.
- Think hard about design before writing a lot of code.
- Do web research on best practices for training and running game-playing
  agents.

### 1.2 What to build

- First one roguelike deckbuilder. Then turn the motion into a repeatable,
  automatable harness for making more of them.
- Slay the Spire is the main reference. Use other deckbuilders as references
  too. One card pool is enough. Multiple classes are not required.
- The premise: a world map, movement through it, encounters, and a card reward
  after encounters. The default reward is a choice of 3 to 4 cards.
- Health persists across encounters, so one unlucky encounter does not end a
  run. The player aims to take no damage in a given encounter, and can
  face-tank a few rounds when truly unlucky. Games that reset health per battle
  use hearts or candles as the persistent resource instead.
- Open question the owner raised: do enemies play cards from their own decks,
  or pick from a set of actions as in Spire?
- Upgrades are a major fun factor, and games usually run a few complementary
  systems. Spire has deck building, card upgrades, and relics. FTL has ship
  systems, crew skills, and weapons.
- Design is evals-based. Build the game and an agent that plays it. Run the
  auto-playtest through subagents or by calling Codex.

### 1.3 Story and theme come first

- These are fully illustrated and animated games. Story and aesthetics are
  decided before mechanics, because they constrain art style and level
  structure.
- Roguelike stories go light on essential beats (Doom: marine, Mars, demons).
  Individual encounters carry the texture, and some of them link together.
- "Cheat a little": these games are played only a few times and figured out as
  the player goes. So story beats can be pre-programmed. Use a smaller pool of
  one-off random encounters around a more traditional authored main story.

### 1.4 The first game: a film noir detective (owner)

Structure, traditional version: three cases against three corrupt groups, one
after the other.

1. Act 1, street crime. Prostitutes, thieves, muggers, hoodlums, hobos.
2. Act 2, Prohibition gangs and corrupt unions. An organized mob.
3. Act 3, it turns weird. The elite and powerful belong to an occult secret
   society. The wizard mayor, summons from beyond, cult minions.

Defining mechanic, cracking the case:

- Cards are the detective's kit. Encounters mix fisticuffs with detective work.
- Enemies keep coming until the mystery is resolved. To move on, the player
  cracks the case by matching symbols.
- Symbols: a boot (brute strength), a magnifying glass (investigation), lips
  (talking to people), a key (gaining access), a book or brain (knowledge).
- Cards are all dual-use. The player has to produce a certain number of symbols
  in the right order to resolve the case.
- Example: a terrified maid in a wine cellar. First talk to her, to learn she
  was sent to fetch a particular bottle. Then two Investigation or Knowledge
  (either works) to find the wine. Upstairs the door is locked, so two keys to
  get out. Then a boot to drag the girl, or another talk to get her to follow.
  Three hostile rats at the start, and 1 to 2 more arrive every turn.
- Elite encounters: defeat the elite and also resolve the symbols.
- Every encounter can have its own mechanism. Sometimes no new enemies arrive.
  Sometimes defeating the enemies ends the encounter, and doing the symbols
  first means the enemies need not be defeated. Sometimes there are no enemies
  and a clock instead: a burning building that deals damage until the symbols
  are done.
- The map shows whether an encounter is elite, mainly investigative, or mainly
  combat. Even a themed deck needs symbol balance. A relic that turns a brain
  into any other symbol lets a player go all-in on knowledge.

Leads instead of a branching map:

- Each day the player decides which leads to follow. Wait too long and a lead
  goes cold. The player cannot chase everything.
- A lead does not show its encounter type outright. Its text hints at what it
  needs. From the maid: the man she owes money to has been extorting her to
  steal a letter from her employer. Go to the docks and beat it out of him, or
  sneak into the house and go through the owner's things. One is combat-heavy
  and one is investigation-heavy.
- So the player can lean into an archetype and choose leads that suit the deck.
- The reason for paths in other games is encounter economy. Free roam rewards
  taking every encounter. Leads going cold does the same job here.
- Non-encounter actions: a fixed number per act, about four. Upgrade a card,
  regain health, or shop. The player picks when. Each costs the opportunity of
  an encounter. The timing is a real decision: upgrade early for a power spike,
  or shop late with more money, or shop early to steer the build.

Core mechanics:

- A few archetypes the deck can be built around, as with the Silent's poison,
  shivs, and discard. With one card pool there is no need to keep classes
  distinct.
- Scry as a preparation theme, and it stacks. Scry 3 then scry 1 means: order
  the first three, then see the fourth and place it anywhere among them.
- Some cards benefit from adjacency in hand.
- A variety of buffs and debuffs.
- A mechanism that explicitly rewards variety, because relics tend to push one
  buff type.
- Alcohol. There is an energy system, and cards that grant energy are drinks.
  They are stronger than ordinary energy cards because drunkenness limits them.
  The player burns off one drink per turn. Past two drinks, something bad
  happens, for example a stacking 10% damage penalty, though the final rule
  should be more interesting than that. Relics boost the upside of being drunk
  and soften the downside, so a player who finds them wants more booze.
- The owner's own caution: this may be overcomplex. Find out by testing.

Card design:

- Some imbalance is fine. What is not fine is many cards that are a 100% pick
  regardless of context.
- The old failure: cards were too samey and not game-changing enough. A
  mechanic is more than a keyword. It needs cards that work well with it
  without naming it. Twin Strike scales with Strength and never mentions it.

### 1.5 Playtest agents

- Build a whole playing harness. One idea: Haiku plays individual turns with
  guidance while an Opus driver makes the run decisions. Another: start with
  many model-driven decisions and play them out.
- An agent can do what a human cannot: run a set of decks against one encounter
  and develop an encounter-specific strategy.
- HYPERDRAFT's earlier split was deck-specific, hand-and-position-specific, and
  enemy-specific strategy.

### 1.6 Art, audio, UI

- The game needs art, audio, and UI. Once mechanics are pinned, balance and art
  run in parallel.
- Use ChatGPT image generation. Try launching Codex sessions on subrouter to
  generate images.
- Mix image generation with procedural drawing, which Claude does well.
- Reference: Claude Commander (the ClawedCommand repo). Sprite sheets, one
  style per faction and for the world. This approach can stay consistent across
  YARD games: paper-doll animation where each sprite does only a few things.
  Playing a card shows the character attacking. Enemies have a couple of attack
  frames.

### 1.7 A manual and a wiki for every game (owner, 2026-12-02)

- Every HYPERDRAFT game comes with a manual and a wiki. Being able to read up
  on what to expect is part of what makes HYPERDRAFT the owner's dream game.
- The wiki is hosted. It need not be editable. A web page with wiki-like
  structure is enough.
- It shows what the cards are, what the enemies are, and what the enemies do.
- It explains the main mechanics and exactly how they work. Strategy advice is
  not needed.
- It doubles as end-to-end testing. A problem with the original HYPERDRAFT was
  that many mechanics, once built, did not work as promised.
- The engine and state representation are the maintainer's choice, and the
  choice should make mechanics likely to work as described.
- The wiki is for understanding. It is precise where precision changes a
  plan, and plain everywhere else. **(owner, 2026-12-02)**
  - Odds may be approximate. "About 30%, never repeats" is fine even when the
    no-repeat rule makes the true figure 20%, as long as that rule is explained
    somewhere. A player plans for the move sometimes either way.
  - Fixed behaviour must be exact: "always does this first", "does this on
    turn 3", and timing and ordering rules such as whether an enemy's damage
    over time triggers before or after its turn.
  - Presentation is the maintainer's choice, and it must not be complicated.
    No state-machine diagrams or exact next-move tables for the reader.

## 2. What scouting found (2026-12-02)

- **Codex image generation works headless, on one route only.** Measured:
  `codex local exec` (the shim's own-login route, provider `openai`) generated
  a 1024x1536 PNG in about a minute with the built-in `image_gen` tool. On the
  subrouter pool route (provider `subrouter`) the same session has no image
  tool. Two probes returned none, one of them with
  `--enable image_generation`. A session from 2026-11-22 shows the own-login
  route also accepts reference images and produced six images in one run.
- **ClawedCommand has a full sprite pipeline** at
  `~/Projects/clawed-command/tools/asset_pipeline/`: a master style reference
  uploaded with every request, an asset catalog with a status flow, per-category
  prompt templates, palette normalization, grid checks, and sheet slicing. It
  drove ChatGPT through the browser.
- **HYPERDRAFT today** is a Python event and interceptor engine built around
  two-player TCG rules (zones, stack, priority, combat), a FastAPI and
  Socket.IO server, and a React client. About 474k lines of Python, most of it
  card files. The harness lives in `.claude/commands/` (`/new-game`,
  `/new-set`, `/ultra-loop`, `/test-interceptors`, `/card-fire-debug`).
- **Lessons already paid for** in this repo's `CLAUDE.md`: a mechanic can be
  dead at the effect, mechanism, or AI level, and each needs its own check. A
  card is done when the AI fires it in self-play. Disprove a balance hypothesis
  with a cheap probe before a broad rebalance. Winrate deltas under about 15
  points were noise at the sample sizes used.

## 3. Decisions the maintainer is making (decision)

- **YARD is a new package, not a mode of the Python engine.** A single-player
  roguelike needs none of the TCG engine's stack, priority, or two-seat
  machinery, and it needs things that engine lacks: a run layer, deterministic
  seeded replay, and a simulator fast enough for tens of thousands of runs.
- **One deterministic game core in TypeScript**, a pure function from state and
  action to state and events, with seeded randomness and serializable state.
  The browser client and the headless simulator both run this same code, so the
  game the agents test is the game the player plays. No server is needed to
  play.
- **A game is data plus a theme.** Cards, enemies, relics, encounters, and
  leads are typed content. The defining mechanic is a module. The harness
  produces content packs, not engines.
- **Enemies use telegraphed intents, not decks.** The case track already asks
  the player to plan across two fronts. Visible intents make that planning
  possible, and scripted action tables are far easier to balance and evaluate.
- **Card effects are data, and the words come from the same data.** An effect
  is a structure the core executes. Card text, enemy intent text, and every
  wiki entry are rendered from that structure, so a card cannot say one thing
  and do another. Anything too unusual for the vocabulary is written as code
  with hand-written text, and each such case must carry an executable example.
- **The manual is executable.** Every rule the wiki states comes with a worked
  example that is a real scripted play through the core. The build runs each
  example and fails if the outcome differs from what the page says. The wiki
  shows those same examples to the reader.
- **Evals gate everything.** Section 4 lists the tiers.

## 4. Workflow

Each phase ends in a check on a real artifact. The owner's checkpoints depend
on the answers in section 5.

1. **Research.** Parallel readers, each returning a short cited brief:
   deckbuilder design teardowns (Spire, Monster Train, Griftlands, Arkham
   Horror LCG, Balatro, Inscryption, Cobalt Core, FTL events), agent
   playtesting and automated balance, art and animation pipelines, audio
   options, and a teardown of what HYPERDRAFT's harness got right and wrong.
2. **Design bible.** Story and tone, the case-track rules, the card system,
   progression, the lead structure, and the content budget. Contested choices
   get competing drafts. Art direction gets three or four style-sheet
   candidates generated with Codex, shown side by side.
3. **Core and text game.** Data shapes first, then the deterministic core, a
   content schema, and an agent protocol. The whole game is playable in text
   before any art exists. Mechanic forks are settled by simulation here. The
   wiki generator and the executable examples start in this phase, so every
   mechanic is documented and checked from the day it exists.
4. **Content and the eval loop.** Cards, relics, enemies, encounters, and leads
   for all three acts, tuned by four tiers:
   - Tier 0, invariants. Fuzzing with random legal actions, every card fires,
     every encounter is completable, every seed replays identically.
   - Tier 1, search bots at volume. Win rate and damage taken per encounter,
     pick rate and win delta per card, always-pick and never-pick detection,
     and archetype viability from bots forced into each archetype.
   - Tier 2, model players. A cheap model plays turns from strategy notes. A
     strong model drives drafting, leads, and shop timing. Codex plays as an
     independent second opinion. Each run returns a structured report:
     confusion, boredom, dominant lines, and moments that landed.
   - Tier 3, designer loop. Agents read the numbers and reports, propose
     changes, and keep a change only when a rerun on held-out seeds confirms it.
5. **Presentation**, in parallel with phase 4 once mechanics are pinned. An
   asset manifest is generated from the content data. Codex generates
   characters, card art, and backgrounds against a master style reference.
   Frames, icons, VFX, and UI are drawn procedurally. Then the animation rig,
   audio, and UI.
6. **Validation.** Model players complete runs in the real client through
   browser automation. Screenshot review, performance, and a human playtest.
   The wiki is checked end to end: every card, enemy, relic and mechanic page
   exists, every example passes, and a model player that has read only the
   wiki reports each case where the game surprised it.
7. **Extract the harness.** The steps above become a skill and workflow
   scripts. A second game on a different theme proves the motion repeats.

## 5. Owner's answers (2026-12-02)

- **Dual-use cards: choose one. (owner)** A card is played for its effect or
  spent for its symbols. A few premium cards do both.
- **Death restarts the whole run. (owner)** Pure roguelike. Story beats and
  leads come from an authored pool so repeat runs differ.
- **Difficulty: about one win in four** for a competent first-time player on
  the default tier. **(owner)** This is the number the playtests tune toward.
- **Skill must pay off. (owner, 2026-12-02)** If a first-timer wins one in
  four, a player who knows the game should be able to streak. A strong model
  player with the strategy built in should win much of the time on the regular
  setting. Expect the balance to be rough at first. Once it is dialed in, add
  ascension-style difficulty, even if that is only two settings: regular and
  hard.
- **Size: standard, with a larger card and relic pool allowed. (owner)** Three
  acts, a 60 to 90 minute run. About 35 authored encounters plus a small random
  pool, 25 enemy types, 3 bosses. The card and relic pools may go past the
  standard 80 and 30 where the design earns it. The research phase proposes
  the numbers.
- **Three review stops. (owner)** The design bible with a side-by-side art
  style pick, then a playable Act 1 with real art and animation, then the
  finished game.
- **Images on the owner's own ChatGPT login. (owner)** The owner has a lot of
  unused ChatGPT capacity. Lean on Codex as a playtesting model and for more of
  the UI design as well.
- **Audio: synthesized sound effects and CC0 music. (owner)**
- **Standing go-ahead for subagents and workflows on YARD. (owner)** Opus for
  workers, Fable for hard judgment, Haiku for high-volume turn play. Deploys
  and irreversible actions still get confirmed.

What the answers change:

- Full restart at a one-in-four win rate means a player sees Act 1 four or more
  times and Act 3 perhaps once or twice. Act 1 therefore gets the largest
  share of variant leads and encounters, and the "pre-programmed story" becomes
  a fixed spine per act with a pool of variant leads around it.
- Difficulty is measured with two players, not one. The **newcomer** is a
  strong model on its first run that has read the wiki and has no strategy
  notes. The **expert** is the same model with the full strategy document
  built up over earlier runs. Proposed targets on regular **(decision)**: the
  newcomer wins about 25% and the expert wins 75% or more. The gap between
  the two is itself a quality measure. A small gap means the game is luck,
  with nothing to learn.
- **Hard: the model expert wins about 25%. (owner, 2026-12-02)** That is the
  expert at its best: optimized strategy, full notes, the full playing
  harness, measured after the harness's own kinks are worked out. The owner
  expects a human expert to beat the model expert by a wide margin, so hard
  has to be hard for the model to be interesting for the owner. The owner will
  confirm by playing.

### 5.1 Answers at review stop 1 (2026-12-03)

- **Art direction: B, pulp cover gouache, made less busy. (owner, 2026-12-03)**
  The owner first picked C (Dark Deco cel), then took it back the same day:
  "I love the vibrancy of B I just wish it weren't so busy". So the game keeps
  B's saturated hot light and cold shadows and loses its clutter: fewer things
  in a background, quieter brushwork, a calm band where the figures stand, and
  a flat interface. The original sheet is `art-runs/yard-noir/style/B/style.md`.
  Shown the cleared version the same day, the owner said: "that's fine. maybe a
  bit less orange--for whatever reason all of your designs are primarily
  orange/black. Go for authentic pupl novel cover". So the layout stands, and
  the colour is to be that of a real pulp cover of the period, matched against
  real covers, with no one hue carrying both the light and the cast's clothes.
  And a little later: "actually, honestly, if you can do the rain effects for
  scenes where it's raining I kinda dig it. It doesn't need to say 'The CASE'
  in capital letters. Like, keep the style of B we just don't want rain all the
  time! Occasionally is good! And I like the more stylised End Turn banner and
  3/3". So: rain is back for the scenes where it is raining, and only those
  (about one place in five, outdoors at night; **decision**); the case band
  loses the words "THE CASE"; and the END TURN banner and the energy burst
  keep B's first, more stylised drawing while the rest of the interface stays
  calm.
- **Drinking is play now, pay later. (owner, 2026-12-03)** In the owner's
  words: "drinking can have multiple costs, accumulating. the idea is that it
  affects you on the next turn (and you drop one drink/turn) so it's a 'play
  now pay later' that actually makes sense sometimes when you need to burst
  down an enemy or defend yourself. Costing you accumulated progress isn't
  great; maybe it has a % chance of blocking out some cards or of attacks
  missing that goes up as you get more drunk."
- The other three stop-1 questions (Study upgrades 2 cards, 25 regular enemies
  with 9 elites and 3 bosses, the buff-variety reward) got no answer, so they
  stand as written in the bible.

What the drinking answer changes **(decision)**:

- The old penalty, a lower spend limit the moment Drunk passes 2, is gone. It
  landed on the same turn and it cost case progress.
- A drink costs nothing on the turn it is played. The bill is read from Drunk
  as the next turn starts, before Drunk drops by 1. Ending the encounter on
  the drinking turn pays nothing.
- Two costs, both growing with each point of Drunk above 2: each card of the
  start-of-turn draw may come up **Blurred** (it cannot be played or spent
  that turn), and the player may be **Reeling** (the first Attack card played
  that turn misses).
  A Blurred card that can still be spent is Fork 3's alternative
  (`blurSpendable`), and Rosa's Tab gives it to the player who finds it.
- Both are rolled as the turn starts and shown before the player acts.
  Neither is rolled when a card is played, so a hand card's text and the
  forecast stay true, and a player can plan around the bill: lean on the
  cards that came up clear, throw the cheap punch first.
- No relic may erase the bill for nothing, and none may lock the player out
  for the rest of an encounter (pilot 1's Hair of the Dog death).

### 5.2 The owner on ordinary fights, builds and the expert (2026-12-04)

The maintainer had ruled that every ordinary case must cost a newcomer 2 to
5.6 HP, and had tuned Act 1 to a newcomer's survival. **(owner)** corrected
both, in five messages, in these words:

> Ordinary cases do not need to cost health. They should always have the
> potential. If your build is strong for where in the game you are, then you
> can get by but if you get a good draw you can get by, but with randomness.
> Ordinary hallway fights should cost health and often can cost a lot of
> health.

> And yes, the fact that you can rest when exactly you need to is definitely
> going to help the player out significantly. But if you're getting good
> enough then figure out why the game is easy. Now to be fair, Act One: it is
> entirely possible to make a build that is great for Act One and then fucks
> you over later. That's something. Are you making a proper build or are you
> just scraping by the skin of your teeth and you're going to get fucked in
> Act Two and Three?

> And you should always be playing as the expert. You should always be
> baselining it against the most skilled version of yourself.

> It's also possible that when I gave the example, it's way too easy to just
> blitz through resolving fights, like if you just resolve it in a couple
> turns, okay. But look at hallway fights in, say, this fire. If you're not
> turbo overpowered it can take, I don't know. Look up the general average
> number of rounds and see if we're way the fuck off.

("this fire" is Slay the Spire, by voice.)

> Also because elites drop better gear (they drop artifacts, the things that
> you will need to empower your build), then you want to be playing a more
> risky Act 1 intentionally.

What follows from them (decision, the maintainer's reading):

- **Fight length is checked against Slay the Spire's measured fights**
  (`research/gap-spire-run-data-act-and-fight-loss.md`, Table 2: an Act 1
  hallway fight lasts a median 3 turns, mean 3.3 to 3.7, and 4 to 5 in later
  acts). The wine cellar example in 1.4 fixes the mechanism, not the pace: a
  case that is cracked in a turn or two before anything happens is too fast.
- **Elites are the risk a strong player chooses.** Relics are what empower a
  build, elites are where they come from, so the right Act 1 for a good
  player is a riskier one on purpose. The safe route must cost the build, and
  the expert is expected to take elites, sometimes hurt.
- **The expert is the baseline.** The game is tuned and measured first
  against the strongest player there is: the best simulated player, and model
  players who have read the manual and the wiki and play to win. A weaker
  player's numbers are read after, as a check on the first-timer rate in
  section 5, and are never the dial. Playtesters play as experts, not as
  pretend newcomers.
- **When the expert finds it easy, find out why.** A high win rate or a clean
  act for the expert is a finding to explain (which cards, which habit, which
  rule made it easy), not a number to offset somewhere else.
- **An ordinary case is judged by the spread of what it costs**, not by a
  median band. A clean fight is a real outcome, a costly one is common, and a
  very costly one happens. No case is a fixed tax.
- **The build against the day and the draw decide which.** A deck strong for
  where the run is gets by; a good hand gets by. So ordinary cases get harder
  as the run goes on, and a deck that has not grown pays for it.
- **Rest on the day you need it is a strong tool, and meant to be.** It is
  part of why a player survives; the fights are sized knowing it is there.
- **An act is not tuned alone.** A build can be great for Act 1 and fail
  later, and that is a real choice the game should offer: cards and upgrades
  that pay now against ones that pay in Acts 2 and 3. So Act 1 is judged by
  the build a player leaves it with as well as by whether they left it, and
  its final numbers wait for Acts 2 and 3 to exist.

### 5.3 The owner on greed and on drinking (2026-12-04)

**(owner)**, in these words:

> When I see Baylor Lord play Slay the Spire, he usually doesn't take the
> Super Greed so there's a balance of greed. You kind of want to be as greedy
> as you can get away with but often taking a card that will be useful later,
> if it's not useful now (if you're waiting for a piece on a combo), that's
> often bad because sometimes that combo just never shows up and it's a dead
> card.

> So drinks: the idea is that they're cards that don't always give you
> energy. They often do. This is sort of a balance on free energy because
> most of the drink mechanic is pay, play now, pay later so drink cards can
> be more powerful than otherwise would be because of the drawback.

> and alcohol takes a turn to start affecting you. I don't know. You can show
> this as a drinks consumed thing but my thought is that it's something like
> a percentage chance for any attack to miss and for symbols to be dead. A
> card will just not have a symbol and you'll have a debuff. Maybe they
> alternate, like a 20% chance to miss. At 3 drinks it's just a 20% chance to
> miss. At 4 drinks it's a 20% chance to miss and a 20% chance to miss a
> symbol. At 5 drinks it's a 40/20, etc.

> You refuse to drink any more once you've hit ten.

("Baylor Lord" is the Slay the Spire streamer Baalorlord, by voice.)

**Greed** (decision, the maintainer's reading). The choice between power now
and power later is a judgment, not a rule: as greedy as you can get away
with. A card that pays later is a risk, because the other half may never
come, and the game should sometimes punish it. So 5.2's "a card weak in
Act 1 and strong later stays in Act 1's rewards" stands, but taking it is
not always the proper build, and the expert is expected to pass on the
greediest picks.

**Drinking, third design** (the owner's numbers; the rest is the
maintainer's reading). It replaces 5.1's Blurred and Reeling.

- The screen counts **drinks consumed** (Drunk). It drops by 1 each turn. A
  drink does nothing to you on the turn you take it: the count is read as
  your next turn starts.
- Up to 2 drinks nothing happens. From 3 the two costs rise in turn, 20
  points at a time, the miss first:

  | Drinks | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|
  | Each Attack misses | 20% | 20% | 40% | 40% | 60% | 60% | 80% | 80% |
  | Each card's symbols are dead | 0 | 20% | 20% | 40% | 40% | 60% | 60% | 80% |

- **A miss:** the Attack does no damage this turn. **Dead symbols:** the card
  has no symbols this turn, so it cannot be spent. The two costs fall on the
  two halves of a dual-use card: an Attack that will miss can still be spent,
  and a card with dead symbols can still be played.
- While either chance is above zero the detective carries a debuff that says
  both numbers.
- **At 10 drinks he refuses another:** a drink card cannot be played.
- **Drink cards are stronger than other cards of their cost**, by about what
  the bill costs. Many give energy, not all.
- The maintainer's reading, kept from 5.1 and open to the owner's
  correction: each card is rolled as it comes into the hand and the card
  shows the result before the player acts (this Attack will miss this turn;
  this card's symbols are dead this turn). The owner's "percentage chance
  for any attack to miss" could also mean a roll when the card is played.
  It is rolled on the draw because the game has a preview and an undo,
  which would show a roll made on the play before it counted, and because
  the screen promises the hit as it will land.

### 5.4 The owner on timers, staging and words (2026-12-04)

**(owner)**, looking at the running game, in these words ("I'm mostly
spitballing here. What I'm going to try to do is point out the things that
I'm seeing that seem off from a game design perspective."):

> Okay I can tell you right now: I don't want a timer. You gain nothing by
> continuing to fight enemies but the hard enemies, we don't need to make it
> explicit. Maybe around turn 5, more or harder enemies show up. If you beat
> them you don't get anything extra but you can pass just by fighting.

> unfortunately the characters will need to change their positions relative
> to what they're doing. If someone's mentioned in the background, like the
> maid or the landlady, they should have slight animation, well, while still
> being clear that they're in the they're not interactable with. Like with
> the first scenario, where you have it where they initially talk to the
> landlady, it might make sense to simply start the confrontation afterwards
> so you don't have to. You go to the landlady and you're in a fight and you
> have to sweet-talk her. So it does. It's a game. It doesn't have to be
> like, "realism comes second, balance and design come first," but it should
> still make sense. often this might mean changing the background.

> I don't think a hard 5-turn clock is the correct approach necessarily.
> When I said average turns, I was just going from memory because, if you
> can, in order for there to be a meaningful risk of chip damage, you kind of
> have to spend a few turns engaged. And there's a good chance that you just
> don't draw the block you need when you need it or something happens. and we
> don't. I'm just using Slay the Spire as this is a product that somebody has
> made that does sort of the generic roguelike deck builder to a very
> polished sheen. It's a good source of "why did they do the things they
> did?"

> For each case you have to decide also whether the actions need to be done
> concurrently or they can be done in parallel.

> Oh yeah there are way too many words. Damage can be indicated by a symbol
> and then you can show if they're going to inflict a debuff. No, Slay the
> Spire, they don't tell you exactly what it is. I'm fine with, if it's not a
> super complicated thing, showing what the debuff will do, and then if you
> hover over it you get a tooltip.

> It has, say, if they're shooting at you, shooting 2 bullets at you. It'd be
> like a bullet symbol and then 2x10 or maybe an arrow to indicate piercing
> damage. Probably bullets, probably just a bullet and fist symbol, maybe a
> knife. We can have different symbols to represent what they're doing and we
> can decide whether to make them unified or significant later. And then the
> symbol that shows the status condition that they're going to inflict.
> Status conditions are something where you have it under your... I just want
> to do it Street Fighter style, where you have your status conditions under
> your character. Mostly they decay by one per turn so it shows how long the
> status lasts or the amount of it. Then you can hover over and it gives a
> slight tooltip.

> But again, too many words. I want the combat to be visual. I don't want to
> read a bunch of language if I don't have to.

What follows from them (decision, the maintainer's reading; the owner called
these spitballs, so the sentences guide and the details are the
maintainer's):

- **No timer on the screen and no clock rule.** The turn track and "Heat on
  5" go, and so does the Stalling penalty that needed them. Pressure comes
  from the people in the room: around the fifth turn, not on a fixed one,
  more or harder enemies show up, as each case's own story has it. Nothing
  counts down.
- **Lingering earns nothing, and fighting is a way through.** Beating
  enemies pays no reward of its own. A case has a last, hard wave; a player
  who beats everyone has passed the case by fighting, with nothing extra for
  it. (The maintainer's reading of "you can pass just by fighting".)
- **A fight has to last a few turns to be a fight.** Chip damage needs
  turns in contact, and the hand that lacks the Block it needs is where the
  health goes. That is the reason for length, not a turn count. Slay the
  Spire is the reference for why a choice was made, not a thing to copy.
- **The scene has to make sense.** The detective and the others stand where
  the current action puts them and move when it changes. A person a step
  mentions (the maid, the landlady) is in the picture, moving slightly, and
  plainly not a target. A step that would not happen in a fight does not
  happen in one: talk to the landlady, and then the confrontation starts. A
  case may change its background as it moves on. Balance and design come
  first and realism second, but it still makes sense.
- **Each case says how its steps relate:** one after another, or open
  together in any order.
- **Combat is read by eye.** An enemy's intent is a symbol and a number (a
  fist, a knife, a bullet with "2x10"), plus the symbol of any status it
  will inflict. Statuses sit under each character, fighting-game style, each
  a symbol with its count, and mostly drop by one a turn so the count is how
  long or how much. Hovering gives a short tooltip. Sentences on the combat
  screen are the exception.

### 5.5 The owner on whose game it is (2026-12-04)

The maintainer had changed the owner's own example: the wine cellar's "find
the bottle" asks for 3 symbols where the owner's example in 1.4 said two,
because at 2 the case closed in a median of two turns. The owner's words:

> Yes this is exactly the kind of thing that I want you to do. It's your
> game. You can change things. The only time... When I gave the example of
> the maid in the wine cellar, I was not saying that you should use these
> exact numbers. Normally when I provide an instruction, there is some reason
> to follow it, not in this case. I was simply spitballing.

What follows (decision, the maintainer's reading):

- **The owner's examples show a mechanism, not its numbers.** The numbers in
  an example (symbol counts, arrivals a turn, the drinking table's steps) are
  changed when play shows they are wrong, and the change is reported with
  its reason.
- **An instruction is still followed.** "No timer", "intents are a symbol and
  a number" and the like are instructions with a reason. When it is unclear
  whether something is an instruction or an example, the maintainer decides,
  says which it took it for, and carries on.

### 5.6 The owner on two loops (2026-12-05)

The builds had become slow: a browser test of one whole run took 10 to 28
minutes, a refit of the test players two to three hours, and the machine's
load passed 100. The owner's words:

> Okay if the compute is that heavy, I actually want you to first make it so
> that the game can be played headlessly so we can test the graphics and
> gameplay separately. I want a super efficient setup: just a gameplay loop
> and a graphics loop. This might require refactoring the code but that's
> fine.

> We'll do the full integration test once at the very end.

What follows (decision, the maintainer's reading):

- **Two loops.** The gameplay loop plays and measures the game with no
  browser and never builds the client. The graphics loop draws states the
  gameplay loop recorded and never plays the game. Each has one command and
  is fast enough to run after every change.
- **Integration is once, at the end.** Whole runs clicked through a real
  browser, and independent looks that play the game in one, are not part of
  either loop. They run once before a review stop.
- Measured when this was decided (2026-12-05, a quiet machine): an expert
  run takes 1.3 s on one thread; the unit suite is 647 file-seconds, 480 of
  them in eight files that play whole runs; a page that is merely open keeps
  the browser's GPU process at 6 to 10 cores, because the stage redraws 60
  times a second in software; a refit round is 729 labels in 7,000 s on 4
  workers.

### 5.7 The owner on the office, the city and the story between cases (2026-12-06)

After playing the first case of the three-act build:

> it needs some transition and it needs an introduction. The player needs to
> understand, especially when you're thrust into the middle of a case and it's
> like, "What the fuck is this shit?" I almost like that idea.

> The game needs an intro and when you're going between cases ... The whole
> point is that you go back to your office between cases and then you see a
> map of the city. There are options like different areas. You can draw a city
> map and it's like, "Oh you go down to the docks," and then it'll show you what
> is happening there. Or you could go down to Uptown or Merchant's District. The
> town should have some character. But then you can click on specific buildings
> for the upgrade, rest, and shop options. And then a shop screen obviously.

> each case needs to have some text ... there needs to be a story transition as
> to why we're going from these scenarios to each other so you get to figure
> that out. ... Is it something where each scenario has a "how" and then the
> "what" is random? ... the "how" being the thing where it's like, "Oh you saved
> the maid from the rats and now ... the dame opens her lips and she says," and
> then the "what" is well, something that makes sense leading to whatever the
> next possible options are.

On the wiki:

> describe the primary mechanics and the way that it's different from a
> standard roguelike deck builder ... I should be able to get as much
> information so I can conceivably streak never-seen-before games without
> having to spend forever.

What follows (decision, the maintainer's reading): the rules of a day stay as
they are (one new lead a day, drawn at random); the "how" is each case's own
closing scene and the "what" is the drawn lead, joined into one passage; on a
day off the lead arrives through the office or the building visited. Between
cases the player is in Augie's office with a painted map of Harrow's five
districts; leads show in their districts; Study, Rest and the Fence are
buildings on the map; the shop is a scene with a counter and wares.

### 5.8 The owner on damage, statuses and arrivals (2026-12-06)

After playing Act 1 of the three-act build:

> damage feels low and more to the point, it feels like there are not a lot of
> options for scaling damage. in general it's much easier to finish the cases
> than it is to fight. Which is fine. But the giving one, Expose, that ends
> after the turn ends, is fairly weak. Weaken, the status effect, should
> probably do a little bit more. Again it feels like even if I built a
> super-optimized deck, what would be my option for doing a big chunk of damage
> very quickly? It does not feel like there's anything whereas in Slay the
> Spire there's a lot, relatively speaking.

> when you defeat the current enemy and new enemies come in, they should not
> attack right away.

What follows (decision, the maintainer's reading): cracking a case stays the
easier path. A committed build must have real routes to damage that scales
over a fight and over a run, and to a big turn, in every deck, on the scale
Slay the Spire offers. Exposed must outlast the turn it is applied in, and
Shaken must cut more than it does. The owner's sentences set the direction;
the numbers are the maintainer's, set by measurement. People who come in
during your turn, because the room was cleared or a step called them, do not
act in the enemy turn that follows; they show what they will do on the turn
after.

### 5.9 The owner on looking before you spend (2026-12-06)

> when I right-click on a card, I should be able to see the upgraded version or
> what it would look like upgraded. I should be able to back out if I want to
> check the study to see what I can upgrade before forcing a spend. Now if I see
> the shop once I've seen the inventory, you can't really back out, and same for
> healing.

What follows (decision, the maintainer's reading): right-click or long-press on
any card shows its upgraded face. Study, Rest and the Fence can be entered and
looked at without spending the day, and backed out of; the day is spent by the
first thing done there. Backing out never rerolls what the Fence offers.

### 5.10 The owner on building bold: power that spikes, scaling that combines, enemies that grow (2026-12-06)

After two runs on Hard (the build at 4832, yard-hub 17a6f39b), the second lost
close at the final boss:

> Okay the frustrating thing is that the only way to scale damage is the grit,
> the card that, when you discard it, boosts grit. That's an incredibly powerful
> card. I died on the final boss, hard mode, second run, and it was close. I feel
> like the overall difficulty is well-tuned for hard mode. The thing with damage:
> you can look at Slay the Spire, you can look at other roguelike deck builders.
> But it's more like there are multiple systems combining. In my run I had cards
> that hit multiple times, plus strength gain. This felt like the only way,
> really, because there's just not enough bleed. This is where you might want to
> look at, say, enemy scaling in other deck builder roguelikes. The thing is you
> actually balanced it reasonably well in terms of the enemies because the
> enemies don't get that much tougher over time.
>
> On a broader level the problem is that I want to say this is all built very
> conservatively, in the sense that there's nothing that feels like it's going to
> absolutely pop off and make your power level really spike. Like a demon form in
> Slay the Spire. everything that is excitingly overpowered is also balanced in
> the sense that you have to have the right conditions for it to be good. even
> the design of Mean Drunk: you put in a limit that said, "as long as your grit
> is no more than 3." Why? Why not just let Mean Drunk scale indefinitely? I'm
> not just saying that, as this is a request for a specific card. I'm saying
> that, as this is kind of the design philosophy: games are meant to feel like
> you're breaking the game a little bit, even if that's the design, if that makes
> sense.
>
> Also there are scenarios where you could absolutely get overwhelmed by a crowd
> of enemies. I'm not going to complain because this is fine as a design decision
> because one detective would get surrounded and I did kind of explicitly endorse
> it. But enemies spawning their equal-power-level enemies feels a little bit
> broken.

And straight after (dictated; "Slay the Slayer" is Slay the Spire and "boulder"
is "bolder"):

> Slay the Slayer enemies gain significantly in health over each act. The enemies
> here don't, not really. Which is kind of to be expected because you are doing a
> good job of balancing but you need to both allow for boulder play and plan for
> boulder play.

What follows (decision, the maintainer's reading):

- **Design philosophy: build bold.** A built deck should feel like it breaks the
  game a little. No cap or condition exists only to keep a card safe (Mean
  Drunk's "Grit at most 3" is the example); every remaining cap states the job
  it does. Each deck gets at least one power that spikes (Demon Form's shape: a
  play that changes every turn after it) without needing narrow conditions.
- **Scaling comes from several systems that multiply**, not from Grit alone:
  multi-hits times Grit, Bleeding that stacks enough to be a plan, and statuses
  that pay in damage. Spending Spit on Your Hands for Grit stays strong.
- **Enemies grow by act, on Spire's shape**, sized for the bold build rather
  than the cautious one. A deck that never built falls behind; a deck that
  built still feels broken.
- **Hard's overall difficulty is right as the owner played it** (a close loss
  at the final boss on the second run). Player power and enemy growth rise
  together so that verdict holds.
- **Crowds stay.** A summoned person is lesser than whoever summons them.

### 5.11 The owner on tuning on Hard, optimal play, loose and extra loose, and the autonomous harness (2026-12-06)

Asked why the economy step had cut healing and Study (heal after a case 5 to 3,
after the boss 75% to 50%, Study 2 upgrades to 1):

> Okay here is the thing with Study. Yes, 2 cards upgraded is powerful. Fence
> sometimes beats Study if you have a lot of cash so you want to get the chance
> to improve your deck or buy an artifact. Rest is something that you do when you
> have to. you should assume that players are playing somewhat optimally in terms
> of what decisions they're making. Also you should be tuning on hard. If you're
> tuning on regular and then you're just throwing hard, it's like, "Oh no this is
> blah blah blah blah blah," when you have figured out how to play well. A good
> player, a player who plays with optimal strategy, should be able to beat hard.
> Even an AI player should be able to beat hard. If you're never tuning on hard,
> it's very easy to overwhelm. Look at how closely, in terms of total damage
> numbers, the Slay the Spire on Max Ascension and on Normal are. Best runs are
> likely to simply just go off. If you have the thing about roguelikes (and you
> can decide whether to correct this or not), the thing about roguelikes is that
> they tend to have a snowball effect. If you're powerful you end up taking more
> risks and by taking those risks you sort of increase your expected power. If
> you're not powerful you have to make less aggressive decisions in order to
> survive. You're basically hoping that your deck will find the tools that it
> needs to come online.
>
> now what you want to avoid is a scenario where Only the luckiest runs get
> through or only a run where you're initially lucky and you can just pure greed
> it will get through. Yeah heal after a case was strong because the rest power
> was kind of weak in comparison. but I know I'm going to end up confusing you
> because ultimately what I want you to do is take all of this instruction that
> I've given (not just the recent stuff but the initial instruction, and
> especially the corrections that I've had to make over time) and use that to
> design and build the overall (I'm just going to call it) harness tools for
> making another roguelike. Because after we fine-tune this I'm going to ask you
> to build another one with a different theme. now your goal here should be to
> make a game that is complete while also being fully autonomous. What I mean by
> that is: definitely allow it so that, by default, if I want to say, "I think:
> create the theme, stop, create act one, stop, finish the game," is good. I
> think that these are good default checkpoints. I want to see sort of how good a
> game you can make by going into completely autonomous mode.
>
> Mostly this is going to involve self-evals. The problem is that self-evals have
> to get to make a good game. You have to get good at playing the game. One of
> the difficulties: I initially didn't want to say, "Oh you should change the
> power level of upgrading," or "The card that gives you a strength when you toss
> it is actually incredibly powerful (because tossing it can be done without
> spending it and you simply have to draw)."
>
> The deck that I did well with was draw-heavy, plus strength gain, plus
> multi-hit, and then plus big blocks. The problem is figuring out that level of
> optimal strategy is fun. So when you retune, kind of based around being
> swingier. I want you to make a mode where you take that and then you go a bit
> further. If I say, "The game feels tight and I want you to make it loose," and
> then I want you to additionally go and make it extra loose. And let me play
> both the loose and the extra loose ones.

What follows (decision, the maintainer's reading):

- **The days off are fine unequal.** Study upgrades 2 cards and is the usual
  pick; the Fence wins when gold is high; Rest is for when you must. No target
  asks a strong player to Rest at some rate. The economy step's cuts are
  withdrawn as a starting point (Study back to 2; healing back to what the owner
  played) and healing is then set on Hard.
- **Tune on Hard, against optimal play.** Hard is the primary target and Regular
  is derived from it by a small step, as Spire's top Ascension sits close to its
  base game in raw numbers. The strongest play the harness can find, a model
  player included, beats Hard at a healthy rate.
- **Snowballing stays, luck does not gate.** A strong deck earns more risk and
  more power; that is the genre. What is measured and held: a skilled player's
  win rate on Hard when the first offers were poor, and that pure greed after an
  early lucky pick is a real risk rather than the only winning line.
- **Swingier, in two builds.** The retune ships as **loose** (the swing the
  owner asked for) and **extra loose** (a step further), both playable. As a
  standing rule: when the owner asks for a direction, build that step and one
  step beyond it, and let them play both.
- **The self-evals have to find what a good player finds.** The owner's winning
  deck was draw, Grit, multi-hits and big Block, with Spit on Your Hands
  discarded for Grit; no bot found it, and none found what an upgrade is worth.
  The harness gets a strategy-discovery player, and "does it find the lines a
  strong human found" is a gate.
- **The harness is the product.** Every instruction and correction in this
  brief becomes a default, a check or a gate in tools that build the next
  roguelike from a theme, autonomously, with three default stops: the theme,
  Act 1, the finished game. Design: `docs/yard/harness/`.

### 5.12 The owner on scry that stacks, and small screen faults (2026-12-06)

> There are a A lot of asks here so you can spin up workflows for all of them. I
> set you to Fable specifically to have the higher-power model for the sort of
> self-redesign. Fully autonomous building.
>
> minor UI stuff:
> - The side button to move on sometimes was clipped.
> - The tooling for scry, for picking cards: issue 3, it should show you all the
>   cards at once.
> - If you then add additional, it should show you where you've placed the cards
>   and your extra cards.
> - When I do card scry it shouldn't move cards that I've placed in the (I guess)
>   symbol box back into the main deck.
>
> When I scry it should pop out and then I see all the cards at once. I don't
> have to click through them one by one. And remember that it's stacking. So if I
> scry 3, I can't get back cards that I've put in the discard. But if I, say,
> scry 3, take 2 of them, rearrange them, and put 1 into the discard, and then I
> scry 3 again, then I should actually see 5 cards (with the default positioning
> of the 2 that I've already placed). Then I see the next 3 and I can move them
> in between the first few. The basic idea is that I want to make it at least
> somewhat synergistic. Right now it's anti-synergistic because once you scry and
> you scry again, you're just reordering an order you already made. Much of the
> time

And a moment later:

> Oh and when my draw pile is too small, scrying should force a shuffle.

What follows (decision, the maintainer's reading):

- **Scry shows everything at once and stacks.** A scry opens one panel with the
  whole window (the cards already placed, in their order) and every newly
  revealed card together. The player arranges all of them freely and discards
  what they choose; a discarded card does not come back. Rules 85 to 90 are
  reworded to say so, and scrying twice is better than scrying once.
- **A scry that runs out of draw pile shuffles.** The discard pile is shuffled
  in beneath what is there and the scry goes on (rule 90 said it did not).
- **A scry never disturbs cards already staged to spend.**
- **The button that moves on is never clipped**, at any window size.
- The harness redesign runs on the stronger model, as the owner set it.

### 5.13 The owner on summons (a correction), resizing, and recording what players do (2026-12-06)

After the summons step had made every summoned person lesser than their
summoner and added a test to hold it:

> Okay it doesn't have to be a test-enforced rule. The summons weaken their
> summoner. Honestly being able to call in one guy is fine. It's okay if you have
> somebody who's very easy to kill and he calls in a very hard person so then you
> want to kill him quickly. It's more like there was one guy who was calling two
> dudes and that's kind of crazy. It just feels like the numbers are getting out
> of hand.
>
> Also it'd be nice to handle resizing much more gracefully because right now it
> just kind of awkwardly pops in. Can you check? I finally beat a run. Can you
> see what I did? Are you tracking analytics for the game, tracking to see what
> players do? Because that would be good to do.

> It can just be the game state: what's played, what happens on each turn, and
> what cards they choose. Basically what are their options, what do they do, and
> what's the status? Think about how to represent it in a smart way.

What follows (decision, the maintainer's reading):

- **Summons: counts, not stat lines.** 5.10's "a summoned person is lesser" is
  withdrawn. One call brings one person; a weak caller who brings a hard person
  is a good fight; what is held is that no single enemy calls two at once and no
  room's head count runs away.
- **Resizing is smooth.** Changing the window's size never pops, jumps or
  redraws from blank.
- **Every run is recorded.** The engine is deterministic, so a run is its
  start (build, seed, difficulty, tuning) and the ordered actions taken; the
  options, the status and what happened at every step are rebuilt by replaying
  it. The record adds what a replay cannot know (time taken, undos, what the
  player looked at) and a readable summary. Human, bot and model runs share
  the format, so "what does a strong human do that the players do not" is a
  query. The player is told and can turn it off; no personal data.

### 5.14 The owner on story, pacing between acts, a ritual built from the run, and rewards (2026-12-06)

After winning a run (dictated; "F3" is Act 3, "subpeona" as spoken):

> Okay another thing to put onto your plate: pacing. Right now it thrusts you
> after each act straight into a battle. You finish the boss fight, you get your
> loot, and then straight to a battle. We should have cutscenes in between acts,
> both to cap off the previous act and to provide motivation for the new act.
> instead of going from a force battle to a force battle, you heal and you should
> just heal fully or near-fully in between acts. So you capped off one problem
> but now there's another problem. This is where actually writing a story with an
> intended outline and characters (recurring characters) is important: characters
> that have motivation and personality. I know I'm going to mix things together,
> asks together but the thing is, in my mind, they are kind of blended together.
> What do you bother showing in a cutscene? Well you have To have an idea of what
> the plot is. For each act we also need to make it clear: why do we care about
> taking down the boss. now what you can do is write sort of a whole story.
> During any given run you only get to piece together kind of what you see from
> the parts, the cases that you specifically took. Ultimately the big bad is
> responsible for all of the disturbances going on and you can write the story
> that is about how each act's big bad is masterminding their city, like the
> Ragman, his whole thing. If we're going to do this sudden switch into the
> occult, I think it's kind of good to tease it a little bit. So like the
> Ragman's notebook, the thing that you snatch from him in the boss fight, maybe
> it has their names but also occult symbols. Your guy grabs it and he looks and
> you see it's like, "what is this it hurts to look at." Maybe there's a little
> cutscene showing him looking And he sees all the people's names next and then a
> bunch of occult scribbly writing and then he pulls out his lighter and burns
> it.
>
> So maybe like the pickpocket school guy, maybe people who can't pay their debts
> give their kids to the Ragman And then somebody's like, "Well if they're lucky
> they get trained to be pickpockets."
>
> For Act Two the unions are the good guys, mostly. You're approached by... I
> don't know. Could always be Dot asking for your help. But yeah anyhow, it's
> mine owners who are Exploiting their workers and then when the workers end up
> in dire poverty, they end up taking a loan from Ragman. The Union Hall is like
> scabs and strike breakers we're trying to get their candidate elected and
> that's always going to be near the end because that leads directly into the
> final confrontation with the mine owner, who has done this thing. We should
> probably explain, no, with the flooding. Yeah that should hurt all the enemies.
> When it's draining it shouldn't hurt you anymore. It should hurt all the
> enemies except for the boss. And the boss looks like a human but has an
> amphibious status. Maybe there are a couple enemies with big mining suits that
> are scuba gear, like the old-style diving bell shit, and they're not armed. But
> we need to make it look, to anyone who's paying attention, like, "Why does this
> dude just look like a normal dude and isn't hurt by the water? And anyone else
> who isn't hurt by the water has a big old diving bell.
>
> You can also start to introduce more occult elements. There's creepy shit down
> in the mines. The miners who fight you aren't normal. They aren't right in the
> head. But yeah a subplot here is that they're digging too deep for occult
> artifacts.
>
> This should probably be the mayor that you fight and there's a cutscene where
> you take the mayor out, and then Dot is like yeah wait. There's a whole legal
> system and you can just file a civil subpeona so we can do discovery. Anyhow I
> have a case against him from way back at the beginning of the game so gather
> your evidence and do it by the books. And you serving court papers is what
> kicks off F3. I like that particular thing where that's what kicks off the
> overt occult theme because now he's not trying to hide anymore. I don't even
> remember the villain's name but the point is he's like the puppet master. He
> financed the mayor's campaign. Some of the children The Ragman takes, he uses
> sacrifices. We don't have to go hard on the child abuse themes but that's kind
> of how they're tied in together. Basically he's been bankrolling the other two.

Pasted with it:

> Anyhow he goes behind the mirror and wherever you're going you pick up ritual
> components, like maybe from the choristers, you learn the chant.
>
> This is something where I'm going to give you an example because this is how
> you can make a cohesive story from sort of a chaotic roguelike. You make it so
> you're kind of like a dungeon master and whatever track the players went on
> ends up being the right one. Every other encounter you find a ritual component.
> Maybe it's a bell, candle, part of a chant, or a book. You can be creative and
> then at the final confrontation you go into the guy's house and you stand in
> front of his big-ass mirror. You recite the words that you learned from
> wherever. You light the candle that you stole from this one dude.
>
> Elites are more likely to have things. The thing is, you can make it so that
> the player always has... You could even make it so sometimes you have more
> components, sometimes you have fewer components, but they're like 3 or 4. You
> do these things, the mirror opens, and then you can confront the guy.

And after it:

> I kind of want to emphasize that because you can make a story seem very
> intentional without it having to be intentional.
>
> A few minor issues. One I notice that you're reusing a lot of assets, which is
> somewhat confusing when you have the same chick that you've seen in three
> different acts, who was a dame but now she's a smuggler and now supposed to be
> like a lamplighter? Every new monster needs a new skin.
>
> to the study in the city and the doctor in the city, that should be consistent
> across acts. Actually I think that instead of being in the city, both the study
> and the rest should be in your office because you're going to the office. You
> have to go back to the office in between cases to plan out the next one and
> that's where you decide, "Am I going to rest or not?" We should just have it
> consistently be there. As much as I like "you study at the Athenaeum and then
> you have Dot meeting you at the Athenaeum," I think it just makes more game
> sense.
>
> I think that the optional things, the fact that they have no impact AND that
> you say they have no impact is truly, worst of all possible worlds. If they
> don't do anything but the player is left thinking that they do, like they
> should do something, if it is an objective, something should happen because of
> it. It's kind of a Chekhov's gun thing but if you don't have something happen,
> if you just leave it for the player and they can do it or not, that's an
> aesthetic choice. But spelling it out, again, loses both the mystery and the
> potential. I'd like it if you had a small benefit from all of them. Something
> like they drop a little bit more coin, or you get an extra card pick, or maybe
> it triggers an elite to spawn (it's a hot tip; you have to chase it down the
> next turn or lose it), or you get a little bit of healing at the end. It can be
> randomized.
>
> Do the cards have rarity? Something that Slay the Spire did that I liked is
> that every boss always drops only rare cards, and just the mechanic of
> increasing rarity until you see a rare (so you're not getting draw screwed). I
> think that's good enough that we could just make that, or something like that,
> part of all the games. Again rarity kind of ties in with the swinginess because
> sometimes it is better to pick up a common than a rare. It is not a strict
> power comparison but generally the rare cards are the best, the most powerful,
> they'll be the most swingy. And the trick is having it so that rare cards are
> not just commons but better, but having them have sort of their own identity.
> Uncommons kind of in the middle.

What follows (decision, the maintainer's reading; the plot beats are the
owner's examples and the writing is the maintainer's to make whole):

- **A written story with an outline.** One villain behind all three acts, who
  bankrolls the other two; each act's boss runs a piece of the city for him and
  the player knows why that boss must fall. Recurring characters have motives
  and voices. A run shows only the pieces its cases held, and the whole is
  consistent whichever pieces those are.
- **The three acts.** Act 1: the Ragman and debt; children given for debts, the
  lucky ones trained as pickpockets; his notebook holds names and writing that
  hurts to read, and Augie burns it. Act 2: the mine owners and the Mayor, the
  union mostly on the right side, something wrong down the mines; the Union
  Hall comes late and leads into the boss, who looks like a man and is not hurt
  by the water. Dot then takes it to court, and serving the papers opens Act 3,
  where the villain stops hiding, goes behind the mirror, and the occult is in
  the open.
- **The occult is teased from Act 1**, never sprung.
- **A ritual built from the run.** In Act 3 about every other case yields a
  component (a bell, a candle, a line of the chant, a book), elites more often;
  every run ends with three or four; at the mirror Augie uses the ones this run
  found. Whatever path was taken turns out to have been the right one. As a
  harness rule: stories are written so that any run's pieces read as intended.
- **Cutscenes between acts** close the act and set up the next. No forced
  fight follows a boss: the player heals fully or nearly so, sees the scenes,
  and returns to the office.
- **The Act 2 flood** hurts every enemy except the boss and the men in diving
  suits; while it drains it does not hurt the player.
- **Every enemy has its own picture.** No character's art is reused for a
  different person.
- **Study and Rest are in the office**, in every act; the city keeps the Fence.
- **An optional step always pays something small** (gold, an extra card
  choice, a hot tip to an elite that must be chased next or lost, a little
  healing; it may be random), and no text says a thing has no effect.
- **Rarity, in every game:** a boss offers only rares, and the chance of a
  rare rises until one is seen (rules 101 and 124 already do both). Rares have
  an identity of their own and are the swingiest cards; uncommons sit between.

Added the same evening (three messages):

> The rules are guidelines, they're not 100%. Slay the Spire has adrenaline,
> which is always a good card but it's not like a build-defining card. It's just
> you never are sad to pick up a fucking adrenaline.
>
> Also card rarity should have a visual indication. Some sort of visual
> indication

> I think the $4 is the problem: it's totally inconsistent. It would make sense
> if it were a little bit of a parody but this seems to be played completely
> straight otherwise. It's kind of weird. It's not a bad story hook. It just
> doesn't fit.

What follows (decision, the maintainer's reading):

- **Rarity rules are guidelines.** A rare need not define a build; a card that
  is simply always welcome (Adrenaline) is a good rare too.
- **A card shows its rarity** at a glance, on every card face, by a convention
  players know. The owner, a little later: "It doesn't have to be super obvious
  (the rarity) but I feel like there are conventions, like a card border or
  however Slay the Spire does it. But a card border is like the Magic way. It
  should be pretty obvious."
- **The four dollars does not fit as it stands.** Ida Pruitt hiring Augie for
  four dollars is the game's hook and its title, and it is played straight in a
  story that is otherwise straight, which reads as odd rather than wry. The
  story rewrite decides: a hook whose stakes fit the tone (and then the title
  follows it), or the four dollars kept and made to belong (what four dollars
  means in Harrow in 1931, why Augie takes it, and what it buys by the end).
  The rewrite states its choice and why; if the title changes, it proposes
  three and picks one.

### 5.15 The owner on small things, the same night (2026-12-06)

> Cards that came in after the shuffle don't need to be specifically marked.
> You can just shuffle. You don't need to say these came in after, these came in
> before, because once you've shuffled they're all scryable and functionally the
> same.

> one other minor inconsistency that I noticed came up: only some enemies have
> the Wiki and the mouseover showing their attack patterns

> a new Quern model is out and there is a new Inkling model. What's the
> feasibility of doing reinforcement learning on one of those models to get it
> to play the game?

What follows: the scry panel loses its after-shuffle marks; every enemy shows
its pattern on hover and in the wiki, with a check that none is missed; the
feasibility study is `docs/yard/research/rl-player-feasibility.md`.

### 5.16 The owner on motion in the first game, and a second game (2026-12-07)

> All right can we start building another roguelike? Two requests:
> 1. I'd like better animations for the detective game that I have: some light
> idle animations and reaction animations for when they're being hit. Make it
> feel a little bit more alive, and the same for attacking.
> 2. I want to go ahead and make another roguelike three-act structure using the
> harness tools that you have. This one should play differently from both SCS
> and the... It shouldn't just be a basic clone but it shouldn't have the same
> symbol mechanic as the detective one. This one is going to be themed around
> Minecraft.

The maintainer's reading:

- **Motion.** In Four Dollars every figure in a fight idles lightly, reacts when
  it is hit, and moves when it attacks. "Light" is the owner's word for the
  idle. The player's figure counts as well as the enemies.
- **A second game.** Three acts, built through the harness's stages with the
  default stops (the theme, Act 1, the finished game; 5.11). "SCS" is read as
  Slay the Spire. Its defining mechanic differs from Slay the Spire's and from
  Four Dollars' symbols on steps.
- **The theme.** The game is an original one in the block-world genre: a world
  of blocks to dig, things to craft, nights to survive, deeper places to reach.
  It takes none of Minecraft's name, creatures, characters, textures or music.
  The harness cannot start it by its own command yet (`yard new` is not built),
  so this run takes the place of the rehearsal game in the harness's build
  plan, and every stage a missing unit forces the session to run by hand is
  logged as such.

### 5.17 The owner on the push guard, and on the four dollars again (2026-12-08)

> Why do we have a push guard, that kind of push guard? This seems unneeded.

> So when the story is updated, make cracking fixes because there's still the $4.
> This is why we want to decide the story in advance because now the $4 theme is
> baked into everything and I think it's pretty weak.

The maintainer's reading:

- **The push guard.** The harness scanned every stage's changes for IP
  addresses, mail addresses, home folders and this machine's names before
  merging, and had just failed the second game's research on a picture's file
  name. That scan is removed. The scan for keys and tokens stays: the
  repository is public and agents push to it unattended.
- **The four dollars go.** The second story (`docs/yard/noir/story-v2`) chose to
  keep the four dollars and make them a debt, and kept the title. The owner has
  now called the hook weak a second time, so that choice is overruled: the
  first game gets a new hook whose stakes fit a story played straight, and a
  title that follows it. "Cracking fixes" is read as sweeping ones: when the
  story is rebuilt, every place the four dollars lives is changed (the title,
  the intro, the office prop, the refrains, the relic, the ending, the wiki,
  the pictures that show it), not only the story's text.
- **For every game: the story is decided before anything is built on it.** The
  hook, the title and the villain are settled at the story stage and shown
  first at the theme stop, and no identifier in code carries the title or the
  hook, so changing either later is cheap.

### 5.18 The owner on the animations, and the second game through the harness (2026-12-08)

> Very nice. Continue and now that you have the harness I want to see how you do
> on a Minecraft deck builder roguelike.

The maintainer's reading:

- **"Very nice"** is about the first game's joined build: both tunings and the
  new motion. No change is asked for there.
- **The second game is now the first thing.** It goes through the harness, by
  the harness's own stages and stops, so the result shows what the harness can
  do. A stage held up by a gap in the harness is unblocked by fixing the
  harness, not by doing the stage by hand.
- The reading of 5.16 stands: an original block-world game (dig, craft, survive
  the night, go deeper), with none of Minecraft's name, creatures, characters,
  textures or music.

### 5.19 The owner after playing the stronger tuning: one tuning, a hosted site, stat capture (2026-12-08)

> All right we shouldn't have two selectors for "sort of more powerful" and "even
> more powerful." I tried the "even more powerful." I generally liked it. I think
> you're onto something. The only downside is that sometimes it feels a bit too
> OP. Feels like scaling grit is very very strong although I don't know. When I
> did it, and the double grit card, some cards are a little bit over-tuned by
> themselves and some of the powers feel strong. Also I found that when I was
> running, when I didn't have enough block, I kind of got my ass kicked so
> upgrades shouldn't necessarily be so big.
>
> The starting card upgrades, this just plays in. Two-card upgrades are already
> very powerful. Making the starting card upgrades double their effects is only
> adding fuel to that fire. I'm curious to see how your harness can play that
> mode. I feel like find the cards that are over-tuned by themselves and make
> them a little bit less so. Also consistent double card rewards for elites. We
> can have a strong reward or maybe a larger pool of cards but having two makes
> elites really good. I don't know. I'm just saying you might want to try. I
> think you should use the extra overtuned as a base and then dial it slightly
> down because that's easier than dialing up.

> Yeah also, I'm interested in seeing the Minecraft game playable version because
> I feel like, for this one, I've largely figured out the game so I kind of want
> to play something else. I like the regular and hard selections so just tune it
> a bit and get stat capture ready. If other people play it on the site, I want
> to have it hosted and I want to have Minecraft hosted so that you can select
> either one and then we'll make some more games.

The maintainer's reading:

- **One tuning.** The choice between loose and extra loose goes from the
  screen. The game's one tuning is extra loose, dialled slightly down. Regular
  and Hard stay as the only choice.
- **What to dial, from his words:** Grit that scales, and the card that doubles
  it; cards that are too strong alone; some powers; the starting cards'
  upgrades, which no longer double their effect; and the elites' second card
  reward, tried as one stronger reward or a wider choice. Each is an example
  (5.9): the harness finds the over-tuned cards by measuring, and the change
  is reported with its reason.
- **What not to dial:** "I generally liked it" and "you're onto something". The
  step is slight. Enemies stay as they are: a run short of Block was punished,
  and that is right.
- **"How your harness can play that mode"** is a question to answer with
  numbers: what the players of each strength do on that tuning, on Regular and
  on Hard, and which builds they find.
- **The first game is to be finished and hosted,** not grown: "just tune it a
  bit and get stat capture ready". Every run played on the site is recorded
  without a name, and a tool reads the records back as numbers.
- **The site lists the games and a visitor picks one.** The second game is
  listed as soon as it can be played. More games follow.
- **The second game's playable version is what he wants to see next.**

### 5.20 The owner: carry both games to the end (2026-12-08)

> continue until both games are finished

The maintainer's reading:

- **No stop waits for him.** The three review stops still happen and each still
  leaves its page and its build to play, but the work carries on past them.
  What he says at any time changes what follows.
- **"Finished" for the first game** is what 5.19 set: one tuning, the new title
  and hook through the whole game, hosted with runs recorded, and the one
  integration test passed.
- **"Finished" for the second game** is the harness's last stage passed: three
  acts, its art, sound, wiki and bots, hosted beside the first, and its own
  integration test passed.
- **Choices that were waiting on him are made by the maintainer and reported,**
  each one reversible: the titles and hooks, the mechanic, the words that tell
  a player runs are recorded. Things only he can do stay his: the site's name
  in DNS, spending money, deleting other projects' files.

### 5.21 The owner on Her Mark's words, and the page before the game (2026-12-09)

After opening the one-tuning build on the local play copy:

> "read me this carbon. bring dot home" my guy these words are absolutely
> insane and you added a whole bunch of claudeslop text as well. Excess
> "unmeasured" a whole selection screen at the beginning (fine with multiple
> games but I can't play block world yet)

The maintainer's reading:

- **The words fail, and the cause is how they were made.** The line he quotes
  is Act 1's call, "Read me this carbon. Bring my Dot home." No person says
  that. It was written to satisfy checks: a critic asked that the call name
  the prop on every run, and every line was cut to a budget of about twelve
  words. The whole story reads that way: clipped fragments, each ending on a
  sting, in words a newcomer has not been taught ("carbon", "on account",
  "the Hill"). Every string a player reads in Her Mark is rewritten to a
  standard a reader can check without the documents: a person would say it
  aloud in that moment, and someone who has seen nothing understands it.
- **There is too much text.** The story's rebuild added panels, calls, case
  cards and day passages. He reads by eye (5.4). The rewrite also cuts: a
  line that the picture already says, or that exists for the story's plan and
  not for the player, goes.
- **This is a rule for every game and for the harness,** not a patch to one
  line. The story stage's judges ranked hooks, rows and boldness and never
  asked whether a person would say the words. The harness gets that check,
  and the second game's words are held to it before its first build is shown.
- **No page before the game when there is nothing to choose.** The local play
  copy showed a page with one link marked "draft, not measured". Fixed the
  same day (trunk 4b8f87e2): a game with one way to play opens straight into
  it, and no link carries a mark. The hosted site's shelf follows the same
  rule: with one game listed, the Roguelike door opens that game; the shelf
  page returns when a second game can be played.
- **What is kept unless he says otherwise:** the story's premise, title and
  cast (5.14 to 5.17), the cutscenes at the seams between acts and the rule
  that every optional step pays (5.14). The rewrite changes how they are
  told, not what happens.

### 5.22 The owner asks for the story and its words, to iterate (2026-12-09)

After being shown the new opening lines and what he might still dislike
(among them the period talk):

> Tell me the story; tell me the words you're using so I can iterate on it
> Period talk is fine, BTW.

The maintainer's reading:

- **He edits the words himself from here.** He is told the story plainly and
  given the lines as they stand, in play order, each with who says it. What he
  changes is his wording and is kept as an owner's detail (dated, in code
  comments, never in player text).
- **Period talk stays.** "ain't", "fellas", "flatfoot" and the like, in the
  mouths that would use them, are approved.

### 5.23 The owner plays the second game's slice (2026-12-10)

He played the block-world slice (*The Buried Sun*, the T7 build) on Hard, four
recorded runs in about a hundred minutes: lost to Act 1's boss on the first,
in Act 2 on the second, in Act 3 on the third. Shown that summary, and asked
whether the intro was too long, whether anything confused him and whether the
fights held up:

> Intro is fine. Let's go ahead and make one more game that is yeah I think
> Act One being a pushover when you know what you're doing. The first, I
> literally jumped right in so I did not know what I was doing. I kind of got
> my shit kicked in, which is as it should be. I think the balance there, at
> least, is fine. As long as you can undo that turn, I think not needing an
> undo button is fine because of clicking it: being able to click something
> and pull it back up until you commit.
>
> I'm curious to see what you find from the balance. I'll play one more game
> now that I have a strategy that I think I figured out.
> Blocking out enemy intent is really annoying. Maybe that's kind of the
> point.

The maintainer's reading:

- **The intro stays as it is.**
- **"Make one more game" is read as "play one more game"** (he says so two
  sentences on; the message was dictated). No third game is started on it. He
  was told this reading.
- **Act 1's curve on Hard is right as it stands:** a first run that jumps in
  blind loses, and a player who knows the game walks through Act 1. No stage
  hardens Act 1 for the expert on the lookers' "walkover" finding.
- **No Undo button is needed in a fight** while a laid card can be lifted
  until the row is committed. The button may stay; nothing is built to push
  it, and its going unused is not a defect.
- **He wants the balance read.** It is reported to him from his own runs and
  the players' (what ends runs, where the game is solved, what is never
  taken), with what would change and why.
- **Hidden enemy intent annoyed him, and he allows it may be the point.** It
  is kept, and judged: hiding is worth its annoyance only if the player has a
  way to answer it that is a real choice (a light, an order of play) and can
  see that he has it. The balance read measures how much of each fight is
  hidden, what lifting it costs, and whether he used it.

### 5.24 The owner on the second game's scaling, its last boss and its run page (2026-12-10)

After another run of the slice, with a strategy he had worked out:

> The drive home, the card that scales off of how many actions happen before
> it, is really good. There are two ways of mega scaling: Temper and that guy,
> and that guy just kind of scales by itself. This feels a little bit like
> it's solved.
>
> Oh by the way, if you don't get defense, that's in your first turn and
> they're attacking the first turn. That's really rough mostly because it can
> take a couple of turns to get your scaling all set up. Not necessarily but
> it certainly can. The final boss just kind of sits around and does nothing.
>
> I feel like if he summoned a fuck ton of dudes, that would be kind of cool:
> summon a bunch of dudes in front of him and force you to chomp through
> them, or something with the sun. Again I don't know if this needs to be a
> separate harness or a design harness or what but you need to look at how
> you are getting scaling. Keep in mind that you want some scaling. You want
> the player to feel like they're breaking the game a little bit but you want
> them to have more than one way of doing that.
>
> And you don't want something where it's just "use it by itself" or like the
> card that gets more powerful when you just place it at the end. That's all
> you need to do. I know I said that I wanted things that are powerful in
> conjunction with other stuff and the problem is, this is powerful in
> conjunction with other stuff. It's just that it can be like any: you don't
> have to do much to set it up. It just kind of happens. You just put it at
> the end. That's all the strategic decision-making and then press this
> button to kick ass.
>
> And also this can use a visual pass, like the fact that you can only select
> from the three options. I don't know what the hard fight is. It's cool that
> you have some fights that are harder than others but does that give you any
> reward? Because generally if you're fighting tougher enemies, you get
> something for it. Give me an actual intro, a little bit of story (or maybe
> not story), or a couple of screens for cutscenes. You can just pick from
> one of the three. Show that the side walls are all blocked off and make it
> visually obvious, kind of, what you're doing.

The maintainer's reading:

- **Scaling is a rule for every game, and the harness measures it.** A player
  should break the game a little, in more than one way, and each way has to
  be arranged: a scaler that reaches its height with any cards beside it
  ("just put it at the end") is a fault, however well it combines. This
  sharpens 5.16 (build bold): the harness proved a spike by "the starter deck
  plus that one card clears the growth line", which rewards exactly the card
  that needs nothing. The lab now also measures what a scaler needs (its
  growth with its partners against its growth with filler), how many
  separate routes reach the line, and how much of the strongest player's
  wins one route takes; the design stages name each route and its setup.
- **Drive Home stays strong and stops being free.** Its count comes from
  something the player has to build or choose, and at least two rivals are
  raised to its level beside Temper. The pool stage decides how, with the
  new measure.
- **The first turn.** A fight that hits on turn 1 against a hand with no
  defence is measured (how often, how much it costs) and answered in the
  opening hand or the fights' first moves, whichever the measure favours.
- **The last boss acts.** His examples (ranks of people called down in front
  of him to be cut through; something with the sun) are directions, not the
  design (5.3). A harness check fails a boss whose turns change nothing.
- **A harder fight pays, and the page says so before the choice.**
- **The run page is drawn as what it is:** three ways down, the walls to
  either side shut, the harder way and its pay marked, so a glance says what
  is being chosen. It gets a visual pass.
- **The intro becomes a couple of pictured screens** with few words (he had
  called the text intro fine two messages earlier; this is the wish behind
  that). They are painted while the image plan lasts.

### 5.25 The owner: the second game should be more of a block world (2026-12-10)

Sent while 5.24 was being acted on:

> Also I kind of thought this would be more like Minecraft. Maybe we should
> have the characters look like the visual voxel style. I don't know what the
> best way to do that would be. You have to render them in Blender or
> something. It's like a decent roguelike. I just expected more Minecraft
> reference and less like, "Oh you're underground and chasing down the sun."

The maintainer's reading:

- **The mechanic stands** ("a decent roguelike"); the theme and the look are
  redone. The game he expected is the block-world sandbox itself: gather,
  mine, craft, build, last the night, go deeper for better ore. The folk tale
  of a buried sun goes, or shrinks to a line.
- **The figures and the world are voxel-built**: models made of cubes,
  rendered to pictures (Blender is on the machine), not painted. This also
  frees the game's art from the image plan that may end on 2026-12-12.
- **I had read the theme too far the other way.** The run's earlier rule
  (late note LN9) forbade any creature built from boxes and the words blocky
  and voxel, as one game's signature. A voxel look is a kind of game, not one
  game's property, and that rule is withdrawn.
- **The line that stays.** Nothing is taken that belongs to Minecraft itself:
  its name, its creatures and characters (no creeper, no Steve), its
  textures, its interface's look, its music, its place and item names where
  they are its own. The game is unmistakably of its kind and is its own game:
  its own creatures, names and blocks. He was told this line plainly.
- **How it is done.** Through the harness: the run steps back to the story
  stage and the style stage with these words, and the stages after them go
  round again on what changed, keeping the mechanic. The harness lacked two
  things, which are built first: a way for the owner's words at a stop to
  send a run back to a named stage, and an art route that builds pictures
  from models and renders them.
- **The step and one beyond (5.16).** The style stage's treatments are his
  asked step (voxel figures on the present world) and one beyond (the whole
  screen voxel-built: ground, course, cards' pictures), both shown.

### 5.26 The owner asks for a third game: the Beast (2026-12-10)

> okay you know what? Here's a new design for the next roguelike. The premise
> is that you are the Beast, a reference to Mr. Beast. You are an SCP. You
> live to put things into cages Because like half of his videos are about
> "you know what happens if I lock this guy in a cage for 100 days.". SCPs
> are breaching. You're breaching too but you know what's more important than
> escaping? Locking up all the other SCPs and the Foundation. Just lock
> everything into containment. That's your goal.  It is basically just
> MrBeast meets SCP and I want you to make a roguelike based on that. All of
> your abilities should be like YouTube MrBeast references shit. Maybe not
> all of them but you can definitely do that.

And a minute later:

> Obviously this is going to be a lighter note tonally. This one is going to
> be comedic. It's like comedy meets horror so play with the sort of tonal
> dissonance of it.

The maintainer's reading:

- **A third game, started through the harness** (id `beast`; its run is
  `yard/runs/beast/`, and intake holds his words as rows). The second game is
  not dropped: its rework (5.24, 5.25) goes on beside it.
- **The premise, the goal and the tone are instructions**; "all of your
  abilities" is a guideline he loosened himself.
- **A send-up, not a likeness.** The Beast is a parody of a kind of video and
  its best-known maker: the game does not use the real man's name, face,
  voice, logo, channel art or brands, and puts no words in his mouth as his.
  The jokes are about the formats (last to leave wins; a hundred days in a
  box; a prize nobody asked for; counting very high), which are anyone's.
- **SCP material is used under its licence** (the SCP Wiki's Creative Commons
  Attribution-ShareAlike 3.0): what the game takes from it is credited to its
  authors and what the game derives from it is shared alike; an entry whose
  picture or likeness is not under that licence is not used. The research
  stage settles which entries.
- **The goal is to cage, not to kill**, which the mechanic stage should take
  as its starting point.

### 5.27 The owner on the third game: a video, scared horrors, a map; and what the game is for (2026-12-10)

Asked for the Beast's status, in four messages a few minutes apart:

> beast game status? There are a couple cute things that we can do. You could
> make the next turn button look like a YouTube play, with references to like
> and subscribe. You could make it look like a video and your protagonist is
> the beast of YouTube. I kind of like the idea of eldritch horrors that are
> SCPs being scared of MrBeast.

> So if we can have some interaction there, it would be actually pretty funny.

> Anyhow when you are doing this, the point of this is both because I like
> the concept but mostly it's to test the harness. I want you to take all of
> the iterations that I've done on both this and her mark and use that
> because ultimately what I want to do is be able to one-shot these
> roguelikes.
>
> Also this one should have a more normal map where it has branching paths in
> some sort of map of an SCP facility. Remember the golden rule for branching
> paths is that you can see roughly what's ahead. You can see normal
> encounter, elite encounter, shop?, whatever your encounter types are. You
> can see that in advance and you can see the paths in advance so you can
> basically plot your way out through the act.

> I want you to add a little extra style. This should look like an
> in-universe map of the SCP facility that you're plotting your course out
> on.

The maintainer's reading (the run's rows LN17 to LN24):

- **The screen as a video is an idea offered** ("You could"): the end-turn
  control as a play button, like-and-subscribe jokes, the Beast as the host.
  It is taken up. It settles which way the story's open question leans (the
  story had given him no camera of his own). Within 5.26's send-up line, the
  look is a made-up video site's own: no real site's name, logo or layout.
- **The horrors scared of him is a wish to build** ("I kind of like", "if we
  can"): the eldritch things too, not only the small ones, and shown in
  exchanges with him. The story had said the big things fear nothing.
- **The map is an instruction for this game**: branching paths on a map of the
  Site, drawn as a thing of the game's world, with the course plotted on it.
- **The golden rule is a rule for every game with such a map**: the paths and
  the kind of every stop are seen ahead, so a route through the act can be
  planned.
- **What the game is for is an instruction to the harness**: everything he
  said while iterating on the earlier games is carried into a new game by the
  harness, with nothing said twice. The aim is a game right in one go. A
  harness unit audits every earlier remark against what a new game's stages
  are told and checked for, and closes the gaps.
- **The story and the style go back** to be drafted with these built in; the
  story's hook, villain, acts, ending, cast and voice stand.

### 5.28 The owner asks for a check that finds a far-too-strong ability (2026-12-10)

After the second game's play round found that Drive Home won every run:

> So a better request might be: do we not have a harness check that would
> detect for something like drive home that's just much more powerful than
> the other abilities?

The maintainer's reading (the run's row LN70 of the second game): the answer
was no. It is an instruction to the harness, so for every game: a check finds
any one ability much more powerful than the game's others, a starter's card
included, before a person plays it. Harness unit HQ builds it.

### 5.29 The owner on rival routes, a boss that threatens, thin decks, and a bad card as data (2026-12-10)

The maintainer had failed the second game's fifth mechanic round and told him
why (a route won from its first card alone; more of a route's own cards did
not help; two cards lost every run; the smith felled bosses on its first
play). Four messages:

> Okay that's totally fine to have Mason and Smith. If you have other roots
> that are winning, rival roots that are winning, that's acceptable.
>
> When I said the last boss must act, if you have a super powerful deck and
> you're able to win first turn, awesome. It should be rare but awesome. It
> means that he should be doing something. Instead he basically pauses for
> two turns and then he doesn't do stuff.
>
> He can give you time to get set up and then he just starts ramping up the
> damage. Or better yet he just starts. Maybe he's like a slow burn, maybe he
> increases the danger, or he just does final boss things.
>
> If you're kicking the rule that he must act, it does not mean that he can't
> die first turn. It means that he has to do things to threaten you, the
> player.

> That's drafting more of Roots' own cards. That's actually totally fine.
>
> If you look at Slay the Spire, I don't know. You might want to do research
> on this but generally small decks are stronger because they are more
> consistent. It's better to have one copy of each card than two copies of
> each card.
>
> To compensate for this and to force players to do things, this is why you
> have empty rubbles so the effect is lessened when you increase your deck
> size. This is also why the starter cards, at least inspired, are weak
> attacks and blocks that are sort of the basic for any deck.
>
> I don't know. I'm saying that now: Light the Room just kind of sucks. Light
> the Room is a shit card. Struck Load is weak but it's okay because it gives
> you a source of ore so it's kind of a play when you're ahead, to be able to
> upgrade your cards.

> So here's the thing. Maybe when you're playing and you notice that a card
> is bad, that's good data. It doesn't mean throw the round out. It means
> maybe that card needs retuning or, more importantly, maybe you should
> figure out why it's bad.
>
> For example, Light the Room seemed kind of broken. It didn't disappear
> sometimes and even when it did it's still largely a dud. It's still not
> doing that much and it's taking up space. Something that's taking up space
> is not great. Also when you're playing Cairn, that had better fucking be in
> the very first position because otherwise what are you even doing?

> Play smart. Try to figure out a theory for why this stuff does it.

The maintainer's reading (the second game's rows LN73 to LN90; "roots" is
routes, "Struck Load" is Struck Lode; "empty rubbles" could not be read and
is taken as a means, such as taking cards out, that lessens what a larger
deck costs: he is asked once):

- **Rival routes that win are what he wants** (a verdict): the mason's and the
  smith's beside Drive Home's. No set number of routes is asked.
- **"The boss must act" means the boss threatens the player on his own turns**
  (an instruction for every game): he starts at once, or gives a short time to
  set up and then ramps, burns slowly or raises the danger. A very strong deck
  may fell him on the first turn; that is rare and welcome, and nothing
  forbids it.
- **Thin decks being stronger is how the kind plays** (for every game): more
  copies of a route's own card not lifting it is no fault. Growth is made worth
  it by design: weak basic starter attacks and blocks, and a means that
  lessens what a larger deck costs. The research stage reads how the
  reference games do it.
- **A bad card is data** (an instruction for every game, and a correction of
  the maintainer): the card is retuned and the cause of its weakness found;
  the round that found it is kept. A finding comes with a theory of why, then
  tested. The harness's players make the play a person sees at once (a Cairn
  in the first place of the row), and a measure by a player who misses it is
  not trusted.
- **Light the Room** looked broken to him (it sometimes did not go away) and
  is a dud because it holds a place for little. A place taken is a cost, for
  every game. **Struck Lode stays**: weak in a fight, sound as a source of
  ore, a play when ahead.

What the maintainer did with it: the third game's mechanic round, failed on
tuning findings the same hour, was passed on the gate's own words with its
findings carried to the slice as data; the harness now lets the session take
back its own judgment of a gate; the second game's sixth round was narrowed
to these notes; four readers were set to find the causes.

### 5.30 The owner on the block world at its first stop (2026-12-11)

He played the second game's slice at its first stop and said:

> Okay so Block World, fun actually. The problem with Karen stacking is that
> it's too one-dimensional although it's not necessarily a bad strategy. I
> think it is, especially near the end. Holy hell, Temper is just way OP. It's
> basically Temper and then all of your picks turn into win conditions and
> since you have picks in Maddox to start off with, it's not really a
> sacrifice. I didn't play the wall card. That seems really powerful too just
> because it's like, "Well this turns your defense into offense and you're all
> still benefiting from the defense." when can I play the Beast?

The maintainer's reading (the second game's rows LN135 to LN142; "Karen" is
Cairn, "picks in Maddox" is Picks and Mattocks, "the wall card" is Raise the
Fold):

- **The block world is fun** (a verdict on the build at its first stop). What
  makes it so is kept through tuning.
- **Stacking Cairns is too one-dimensional**, most of all near the end of a
  run, though it is not weak. "I think it is, especially near the end" can
  also be read as "it is a poor strategy near the end"; both ask that the
  route has more to it late, and the first is taken. For every game: a route
  that wins by doing one thing again and again is a problem even when it is
  strong enough.
- **Temper is far too strong**, and he gives the cause: it makes the Picks and
  Mattocks the run starts with into win conditions, so taking it gives nothing
  up. For every game: a build's power costs something given up or arranged.
  The harness's strength check at a raised tier reads the same card as far
  stronger than its rivals.
- **Raise the Fold looks very strong to him, unplayed**: defense becomes
  offense and still defends. It is his reading of the card and not a ruling on
  its numbers; the dud census reads the same card as paying nothing today, and
  the pool stage finds out which is right and why. For every game: a card that
  turns defense into offense while the defense still protects pays twice for
  one play.
- **He asks when the third game can be played.**

What the maintainer did with it: took it as his word to go on from the stop;
the rows are told to the pool and tuning stages (A3, A6); a round-2 build of
the third game was served for him the same hour, ahead of its own stop.

### 5.31 The owner corrects the reading of Temper (2026-12-11)

The same evening, of the maintainer's reading in 5.30:

> when I say that Temper lifts the pigs and Maddox, I start with: what I mean
> is it's the combination of it no longer taking up a space persistently. The
> aforementioned fact that it upgrades your cards that you're beginning with
> (and since you have no way to remove them) and the fact that it upgrades
> them a lot mean that, thematically, it's not bad. The only problem is that
> it is just overpowered because your picks and Maddox and Drive Homes,
> basically all your attack cards, gain just so much from it. It's a
> one-time-use thing that powers you up, which is stronger than Cairn, for
> example, because Cairn powers up your other cards but you have one fewer
> slot. It kind of compensates because of that. What is the simulated player
> currently reading it as: paying nothing? What does that mean?

The maintainer's reading (rows LN146 to LN148; LN138 and LN139 reworded to
it; "pigs and Maddox" is Picks and Mattocks):

- **Temper's idea is kept.** A one-time power-up for the attack cards the run
  starts with, which cannot be removed, fits the game. Lifting the starting
  cards is no fault in itself: 5.30's reading, that it should lift only what
  is arranged or paid for, was wrong and is withdrawn.
- **Its only fault is its size**, from three things together: it keeps no
  place after it is used, it lifts every attack card (Picks, Mattocks, Drive
  Homes), and it lifts them a lot.
- **A place kept is a cost that compensates.** A Cairn lifts other cards too
  and takes a place for it; Temper takes none, so at the same lift it is the
  stronger. For every game: a power-up is priced with what holding it costs.
- **He asks what "paying nothing" means.** It was said of Raise the Fold, not
  of Temper, and is answered in the reply: the measure plays runs with the
  card added to the starting deck against runs with a blank card added, and
  counts fights won.

### 5.32 The owner meets a soft lock in the third game (2026-12-11)

He played a preview of the third game's slice, ahead of its first stop, and
said:

> Okay problem with Beast. It can be impo. When a monster gets there, there
> needs to be a way to deal with monsters that get too scared because I had a
> fight with a Hall moth and it burst the cage. As soon as it did, I was
> unable to build the cage because it kept going into it, bursting out and
> reducing my bars, so essentially just soft-locked myself there.

The maintainer's reading (the third game's rows LN152 to LN154; "impo" is
impossible, cut short by dictation), with his recorded run read turn by turn
(`yard/playtests/runlogs/r-df8d1870-fe68-4383-af39-5b1da000d550.jsonl`):

- **What happened.** In his second fight he put up 8 bars and frightened a
  Hall Moth 3 past its nerve, so it pushed 9 and burst the pen. It kept that
  Fright, the bars went back to none, and a hand raises 8 at most while the
  card that raises them frightens it 1 more: it pushed 10, 11 and 16 on the
  next turns, and the last turn offered one way to end it, the burst.
- **No fight may be left in that state** (a gate): a fight a person can
  neither win nor get out of stops play.
- **There has to be a way to deal with a thing that is too scared** (an
  instruction): a means every deck holds from the first fight, shown on the
  screen.
- **For every game: no soft lock.** Any state an enemy can be driven into
  that undoes the player's work every turn has an answer the player always
  holds, and the harness finds such a state before a person does.

What the maintainer did with it: the round of the screen stage then running
was given the diagnosis and mends it in the pen's rules, each candidate rule
read on his own run; the rule that kept a thing's Fright through a burst had
been settled on a simulated player that over-frightens in 0.14% of fights,
where a person does it on the first turn, so the harness is asked for a
measuring player that plays as a first-time person does and for recorded
runs that stop inside a fight to be played on.

### 5.33 The owner plays the third game's previews: thin mechanics, and a safe place to wait (2026-12-12)

He played two preview builds of the third game's slice (rounds 6 and 7,
runs `r-edae975c` and `r-59205152` in `yard/playtests/runlogs/`), ahead of
its first stop, and said:

> I do feel like the mechanics for the beast run feels a little bit janked.
>
> I still don't understand what the tallies do. Pot, it feels like it's
> basically just bars, but a slightly different version. The hype, I do
> understand but really I think the problem is the mechanics kind of need
> more cards and more depth.
>
> A lot of things have to interact with the mechanic for them to be
> interesting. Look at the Silent. Look at how many cards involve poison
> interactions. How many relics involve poison interactions? Same for Shivs.
> Those are her two core mechanics. Look at ratios. Same for Ironclad and
> Exhaust. This is Slay This Fire.
>
> Also I went with the strategy of playing super defensive, just focusing on
> bars, because a dude who's in the cage, even when I haven't shut the cage
> yet, he's not attacking me.

And a few minutes later:

> And really as long as I can build up enough bars and I can defend a little
> bit, I can take my time scaring them properly.

The maintainer's reading (the third game's rows LN170 to LN180; "Slay This
Fire" is Slay the Spire, by dictation; "tallies" is read as the days chalked
on the pen's door):

- **The tally is not understood** (a complaint). After several fights he
  cannot say what the days on the door do. For every game: every count a
  fight keeps on the screen is one a person can explain after a run.
- **The pot plays as bars** (a complaint). In the rules as built, what a
  thing takes of the prize it does not push the bars with, so the pot does
  the bars' job. For every game: two counts of one mechanic ask different
  decisions, and one that does another's job is given its own or taken out.
- **Hype is understood** (a verdict).
- **The mechanic is thin** (a complaint, and a design philosophy for every
  game): a core mechanic is what a large share of the cards and relics act
  on, at about the share Slay the Spire gives the Silent's poison and shivs
  and the Ironclad's exhaust. "Look at ratios" is a direction: the shares
  are counted from that game's own lists
  (`docs/yard/research/reference-mechanic-share.md`), and a pool is held to
  the count.
- **There is a safe place to wait** (a complaint). A thing behind a held
  door loses its move, so enough bars and a little Block let the player take
  as long as they like. For every game: no line of play lets the player wait
  in safety; a state that stops the enemies' threat without ending the fight
  costs more the longer it is held, and the harness's players look for the
  safest slow line and report it.

What the maintainer did with it: the rows are told to the third game's
rules, pilot, pool and foes stages (A1 to A4), which come after its first
stop, and to the mechanic and first-tuning stages of every later game; the
reference's shares are being counted by two independent counts and a referee,
then the same count on the three games' pools. The harness offered to send
the third game back to its research and mechanic stages; that is the owner's
to say, and it was not done.

### 5.34 The owner sends the third game back, and keeps it as v0.5 (2026-12-12)

Told that the harness offered to send the third game back to its research
and mechanic stages on his words of 5.33, and that the maintainer had not
taken the offer, he said:

> Yeah go ahead and you can keep the current beast as a beast v0.5. Go ahead
> and take it back to the research and mechanic design stages.

What was done (rows LN186 and LN187):

- **Beast v0.5 is kept.** The screen stage's lane as it stood after round 7
  is the tag `beast-v0.5` (pushed), and its build is kept at
  `art-runs/yard-beast/review/beast-v0.5`. The round then running on the art
  band was stopped; nothing of it was merged.
- **The run went back** with `pnpm yard back --game beast --to T1,T3` on rows
  LN170 to LN180 and LN187. Research and the mechanic are done again, the
  mechanic drafted fresh; the story, the style, the mechanic in text, the
  probes and the slice follow, each from its last result. Said to stand, as
  what his words did not fault: Hype, the theme's research, and the premise
  in play (things frightened into a pen whose door the player shuts, with
  the answer to a thing frightened past its nerve).

### 5.35 The third game: story and style stand, boxes stay, 3D pictures, the last boss (2026-12-12)

Told that the research was done again and that the story and style stages
would follow before the mechanic was drafted fresh, he said:

> the story and the style are fine. I would like the visuals redone to be
> fully 3D. This is something where I'm going to use Astra because it's much
> better at this. The story is basically okay and style and aesthetics, I
> think, are fine so that does not need to be changed.

And then, in a second message:

> Normally I say mechanics. The reason that I have it do, going in that
> order, is that I do want the mechanic of putting things into boxes to
> continue. That does not have to be through bars or it could be through
> bars, changed in a certain way. It could be simply that you could maintain
> the mechanic while doing something where, if you beat something, it just
> goes into a box. It ends up being just a very traditional basic bitch
> roguelike so it is possible to change the mechanics without changing the
> rest of the game.
>
> Oh and for Act 2 and 3, I want the final boss to be the enemy from "There
> is no Antimemetics Division." And you basically overwhelm it by forcing it
> to use its antimemetic properties on everyone at once by putting it on
> video and that's the ending. I mean you have to beat it obviously because
> it's a final boss but that's sort of what it looks like.

Rows LN192 to LN197. The maintainer's readings, which he may overrule:

- **Story and style stand** (LN192). Their stages follow the new research
  and change only what it makes false.
- **Boxes stay; the rest of the mechanic is free** (LN194, LN195). Bars may
  stay, change or go. The plain form, a beaten thing goes into a box, is the
  floor a draft may fall back to, not the target: 5.33 still asks for depth.
- **Pictures go 3D, by Astra** (LN193). Read as: he runs that model himself,
  as on the fourth game, so this run makes no new flat pictures for the
  third game. Not confirmed by him.
- **The last boss** (LN196, LN197). Read as the boss that ends Act 3, which
  Act 2 may lead up to: SCP-3125, taken from the SCP wiki's text (CC BY-SA
  3.0, credited in the game) and not from the 2025 book edition. The fight
  is a real fight; its close is the Beast putting it on video.

### 5.36 Sound for every game; the third game's fallen staff (2026-12-13)

After the third game's new mechanic was reported to him, he said:

> Okay on the Beast, we should have audio for all the games, by the way:
> ambient soundtracks.
>
> On the floor in occasional Beast rooms, you can see fallen D-class
> personnel, scientists, soldiers, mostly just at the beginning but
> occasionally later on. The facility should look a little bit
> battle-damaged because these monsters have been murdering their way
> through everyone.
>
> Every time you hover over a body, it will tell you their status, their
> viewer status: how many of your videos they liked and whether they were a
> subscriber or not.

And at once after:

> This serves no gameplay purpose. It's simply an extra. Don't fucking say
> it serves no gameplay purpose but the point is that it does not explicitly
> serve a purpose as much as it is to sort of build out the lore.

Rows LN202 to LN207. The maintainer's readings, which he may overrule:

- **Sound** (LN202) is asked of every game: an ambient soundtrack under its
  pages. Read as the games the harness builds; whether the ten card games
  behind the Draft door are meant too is asked of him.
- **The fallen** (LN203, LN204): D-class, scientists and soldiers on the
  floor of some rooms, most in the run's first rooms; the Site a little
  battle-damaged. Their pictures belong to the 3D redo (5.35); this run
  builds where they lie, what a hover says, and how often.
- **Viewer status** (LN205 to LN207): a hover names how many of his videos
  the person liked and whether they subscribed. It changes nothing in play
  and no rule, card or count reads it; no text says so.

### 5.37 The fourth game: a cow steals a train out of Cow Hell (2026-12-13)

He started a fourth game:

> Good news Claude. You get to build this one.  Except you're a cow. That's
> the plot. You are a cow and you died in a slaughterhouse and then, to add
> insult to injury, went to Cow Hell. And then you stole a train and now
> you're escaping Cow Hell. Suffice it to say, there are a lot of cow puns.
> Anyhow this one is going to be very tricky to balance so I expect you to
> do an extra good job there.

With it he pasted this pitch, whole:

> ## No. 05 — The Last Train Out of Hell
>
> You stole a locomotive from the Devil. He's noticed. Keep the boiler hot,
> pick up damned souls, and don't stop for anything.
>
> Core mechanic: Your deck is a train.
>
> Every card you acquire can either be played normally or permanently
> installed in an available train carriage for the duration of combat.
> Installed cards activate automatically each turn, from the locomotive to
> the caboose.
>
> You're essentially building a programmable machine while fighting.
>
> Imagine installing these three cards:
>
> | Carriage | Card | Effect |
> |---|---|---|
> | 1 | Coal Shovel | Generate 2 Heat. |
> | 2 | Steam Hammer | Spend 2 Heat to deal 12 damage. |
> | 3 | Salvage Crew | Whenever a carriage deals damage, draw a card. |
>
> Now you've built a little automated damage-and-draw engine.
>
> But what if you find:
>
> - Double Shift — Activate the preceding carriage again.
> - Dead Man's Switch — When this carriage is destroyed, activate every other carriage.
> - Runaway Boiler — Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn.
> - Dining Car — Whenever you draw your third card this turn, gain 1 energy.
> - Coupling Rod — Swap two carriages. Activate both.
>
> The really interesting decision is that installing a card removes it from
> your normal draw cycle. You're simultaneously constructing an engine and
> thinning your deck.
>
> Enemies can board the train, attack specific carriages, damage the tracks
> ahead, or race alongside you.
>
> Bosses
>
> - The Hangman Express — A rival train that steals your rearmost carriage.
> - The Company Town — A mobile industrial city that manufactures increasingly dangerous enemies.
> - The Devil Himself — Riding a magnificent black horse alongside your train at sixty miles an hour.
>
> Art direction: Supernatural Western meets industrial Gothic. A fully
> rendered side-on locomotive tearing through the underworld. Sparks flying,
> connecting rods pumping, burning trestle bridges, enormous silhouettes
> moving through the smoke. Every installed carriage visibly changes your
> train.
>
> Why I love it: This is the game where I want you to occasionally build
> something so absurdly powerful that the game practically plays itself.
> Getting there is the challenge.
>
> Design risk: An optimal engine becomes automatic and leaves the player
> with nothing interesting to do. We need meaningful active cards, changing
> battlefield circumstances and opportunities to deliberately overload the
> machine.
>
> My rating: 9.7/10.

Rows LN209 to LN225; the game's id is `last-train`. The maintainer's
readings, which he may overrule:

- **Who builds it** (LN209): this session builds the whole game, its
  pictures and screens too. The third game's pictures went to another
  model (5.35); "You get to build this one" is read against that.
- **The plot** (LN210, LN211) is his own words and outranks the pitch: the
  hero is a cow, the Hell is Cow Hell, and the names and lines are full of
  cow puns. The pitch's thief, its Devil and its damned souls are read
  through that.
- **The mechanic** (LN214, LN215, LN218) is kept as said: a card is played
  or installed in a free carriage for the rest of the combat; installed
  cards fire by themselves each turn from the locomotive to the caboose;
  an installed card leaves the draw. The pitch's cards, Heat and numbers
  (LN216, LN217) are examples.
- **The bosses** (LN220): what each is and does is kept (a rival train
  that steals the rearmost carriage, a moving factory city, the Devil
  riding beside the train); their names may take the cow plot.
- **Balance** (LN212, LN223, LN224): more care than a game's usual share.
  Now and then a run builds a train that nearly plays itself, reaching it
  is hard, and with the engine running the player still decides something
  each turn.

### 5.38 The pools are too small (2026-12-13)

The same night, after playing the second game and the Moth game:

> Anyhow I do feel like a lot of the games, not so much Hermark but some of
> the other games, suffer from a limited card pool. Especially now, in the
> Miner game, the card pool is tight. You can definitely tell it's well
> balanced but you can tell that it's limited. The same for the Moth game.
> The Moth game feels a lot more samey though.
>
> Honestly we just need to have a lot more breadth and this is where you
> really need to use that game-playing harness because as you add more
> cards, the trick is to add cards that work with existing cards in
> synergistic ways. Not everything has to be a super obvious synergy. Not
> everything has to be spelled out as a synergy.
>
> For example the Matic and the Strike Twice: that's a strong synergy
> because you're playing a car that costs 2 spaces twice with a 1-space
> card. It's a good synergy because you're not explicit. There's no explicit
> mechanic that says, "Hey this is a synergy. Come look at me."
>
> I want you to look at the three non-Hermark games and improve the card
> selection.

Rows LN233 to LN240. The maintainer's readings, which he may overrule:

- **Every game** (LN233, LN235 to LN238): a pool is broad enough that a
  player does not feel its limits; runs of one game do not feel alike; a
  card is added for how it works with the cards already there, and the
  harness's players measure that it does; many synergies are named on no
  card.
- **The names are dictated.** "The Matic and the Strike Twice" is read as
  the second game's Mattock, which takes two spaces, fired twice by Swing
  Through, which takes one (LN239).
- **The three games** (LN240) are the second game, the third game and the
  Moth game. The second game's pool stage is open and takes the rows now
  (its pool stood at 102 cards, more than any build he had played). The
  third game's pool is built after its mechanic. The Moth game is another
  session's: its pool is widened on a branch of its own, `yard-moth-pool`,
  for that session or him to take.
- No number is his. The scale is the maintainer's: the reference game's
  pool of about 75 cards a character.

### 5.39 The sixth game: only skating (2026-12-13)

The same night:

> All right we got the sixth game and in the grim darkness of the far future
> there is only Skating. The Imperial Guard wants your booty. The Orks want
> to eat you. Trazyn wants you to get off his lawn, metaphorically speaking.
> You can absolutely choose the power of chaos, which will of course never
> end well but look if you can do a 720 even the dark gods will be like
> "yeah, consequences are for other people."

Rows LN257 to LN264. The game's id is `only-skating`; "Only Skating" is the
maintainer's working title. The maintainer told him that the Imperial Guard,
the Orks, Trazyn, Chaos and the opening line are Games Workshop's (Warhammer
40,000), and asked whether the names stay. His four answers, in order:

> Games Workshop can pursue away. I'd be honored if they actually did that.
> You can make it very obviously a fucking Space Marine and very obviously
> Warhammer art. I want the style to be absolutely perfect, like that one
> fan film. You don't have to say, "This is a copyrighted character," but
> it's pretty obvious what a Necron looks like, okay? You know what a Space
> Marine looks like. You know what Imperial Guards are. These are tropes
> that are well understood.

He sent that twice; the second sending left out "very obviously a fucking
Space Marine and". Then:

> But you don't actually say, "This is Trazyn, copyrighted character you can
> do the old Games Workshop style. You can do the style that they had in the
> '80s, as opposed to the more modern style.

> You should copy the style of Games Workshop in the '80s. You should
> include as many of the factions as possible as well.

Rows LN265 to LN274.

- **Declined by the session, each time he asked (2026-12-13).** The session
  that builds the game does not build another game's names, characters,
  designs, art or look, under those names or others. It told him so after
  each message. So the game takes none of Warhammer 40,000's (LN266, LN272,
  LN274). This is the session's limit, not a ruling of his: his words stand
  above as he said them, and he has not withdrawn them.
- **Built in full** (LN258 to LN264, LN269, LN273): a skating game in a grim
  dark far future of its own, told straight; many parties after the skater,
  each with its own want, each a trope a player knows on sight (an empire's
  armoured knights and its conscript army, which wants the skater's loot;
  brutes who want to eat the skater; an ancient collector of metal bones who
  wants the skater off his ground; dark gods who sell power). Each has a
  name and a design of the game's own (LN270).
- **The dark power** (LN262 to LN264) is taken by choice and always costs
  later, unless the player lands a trick big enough. The 720 is his example.
- **The style** (LN267, LN271): the finish of "that one fan film", read by
  the maintainer as Astartes, is one candidate; a candidate from the
  punk-gothic science fiction and skate-zine ink of 1980s Britain is
  another. Both are shown on composed screens and he picks (row L57).
- Three stops, as he did not say "no stops".

### 5.40 The second game, played whole: money and Temper (2026-12-13)

After playing the second game's three acts in a build Codex had changed for him:

> Okay, a couple of things on existing roguelikes. I had Codex make some
> changes to the Minecraft one and the problem is:
> 1. I can't see my money anywhere so I have no idea how much money I have at
> any point in time, given that money is fairly important.
> 2. The temper becomes incredibly OP. I think I complained about the power
> of temper but in the new retuned version it becomes even more overpowered.
> Basically as soon as you can start getting upgrades, the first couple of
> fights are hard if you pick Temper and then it's just cruising. Like,
> having something that rewards you so much for picking all of the offensive
> items that you're going to have anyways, that you basically start with: all
> the picks and chisels and mattocks. Picking more of those is just very,
> very, very strong. Set a prop becomes almost necessary if you want to have
> a chance at winning. But that's more about deck scaling. I don't feel like
> the card itself is broken in the same way.

Rows LN294 to LN303. The maintainer's readings, which he may overrule:

- **Every game** (LN294, LN296, LN297): the run's money is on screen at
  every point of a run; no pick turns the rest of a run into a cruise once it
  comes online; a scaler does not pay for what a deck starts with or would
  take anyway.
- **The money was already drawn on the trunk.** The second game's bar shows
  gold since its screen stage of 2026-12-12. The build he played is pinned
  at a commit of the branch Codex works on (82c364ec4), which had not taken
  that stage's work.
- **Temper** (LN295, LN302): its count is every edge the forge has raised,
  the starter's Picks, Chisel and Mattock among them, and it has no top. The
  lab read it as dead, because its fights hold no forged edge, and the
  probes stage closed its fork with that route winning 97.5% of Hard runs.
  Both are the harness's faults (asks A3-scaler-as-run-plays, A3-no-cruise).
- **Set a Prop** (LN298, LN303) is not cut or weakened: the scaling that
  makes it close to required is measured first.

### 5.41 CowTrain, and the second game's two lines joined (2026-12-13)

The same evening:

> All right, status on the train game, the Cow Train, and 40k skate  I think
> it should be referred to as CowTrain and CowTrans, which is making fun of
> Caltrain and CalTrans. Try to get a similar logo but cow-themed.
>
> Yeah you should combo the Blockworld Codex's stuff. You should combine that
> work with your work. Take the best of both and make sure that it all plays
> together nicely.

Rows LN304 to LN306. The maintainer's readings, which he may overrule:

- **CowTrain is the fourth game's name** and its railway's (LN304).
  **CowTrans** is read as the authority that runs Cow Hell's roads and
  rails, since Caltrans is a transport department. The story stage's title,
  *The Last Train Out of Hell*, becomes the line under the name.
- **Corrected by him the same hour** (LN308 to LN310): "So you can call the
  game \"The Last Train Out of Hell\" but we need Caltrain and Caltrans
  references. I tend to play fast and loose with game titles but I think
  \"Last Train Out of Hell\" sounds better." The title stays; CowTrain and
  CowTrans are names in the game's world. A name he calls a game by in
  passing is not its title (LN309, every game).
- **And again** (LN311 to LN313): "The official title and the title that you
  show can be \"Last Train.\" I don't think you need to say \"Last Train Out
  of Hell.\" It can just be \"Last Last Train Out\" but it should look like
  Caltrain and Caltrans logos." The title is *Last Train*, drawn as a logo
  in the look of a transit agency's. "Last Last Train Out" is dictated and
  read as *Last Train Out*, a second wording he can pick with a word.
- **The logo** (LN305) is a cow-themed send-up in the look of a transit
  agency's wordmark: its own lettering and its own mark, with neither
  agency's artwork reproduced. It asks for more likeness than the send-up
  row allows (B5.26-send-up: no logos or trade dress of the real one); the
  two rows stand side by side, and this is how they are both kept.
- **The second game's two lines** (LN306): Codex's is the branch the main
  checkout holds (the staging in 3D, the story's interruptions taken out,
  saved runs kept, deliberate card drops, the release pins), the harness's
  is the trunk (the map, the money on the bar, the sound, the credits, the
  checks). They are joined on a branch of their own, tested and played in a
  browser, and then taken into the trunk. That branch carries Codex's work on
  the other games too, since the shell is shared: it comes with it, and no
  release pin is moved by the join.

### 5.42 The sixth game: the dark gods' gifts (2026-12-13)

When told the mechanic stage had built the gods' offer as one gift or none:

> You can pick multiple offers. Alternately the Dark Gods will simply give
> you their gifts because that's a very chaos thing to do. If it's something
> that you would always accept, then the game can simply force it upon you
> and you need to, when it comes up

The message stops there. Rows LN317 to LN320. The maintainer's readings,
which he may overrule:

- **Every game** (LN319): a thing a player would always accept is not put
  as a choice. The game gives it, and what the player decides is how to
  deal with it when its cost comes due. The cut-off end is read that way.
- **Then, the same hour** (LN321, every game): "Honestly having something
  where you can decide not to take it is a good game decision!" The offer
  stays one the player may refuse; the unasked gift is kept only where a
  measure shows it would always be taken.
- **And what he meant by the first** (LN323 to LN325, every game): "If your
  simulated players always take the Gods offer, this is not necessarily
  good. I do think that taking everything as being the worst way to play is
  like a player should use judgment. This is good game design. It's more
  like, if there's something, usually the downside is that you have to fight
  a hard enemy to get access to it. Or if it's relics that are largely
  upside, you get the choice between a couple of options." The harness's
  players weigh an offer they may leave; taking everything being the worst
  play is right; a thing that is mostly upside sits behind a hard fight or
  is one of a couple to pick between.
- **This game** (LN317, LN318): several gifts may be taken at an offer; or
  the gods give unasked. The mechanic stage measures the three shapes of
  the offer on the same seeds and keeps what the measures say.

### 5.43 Card variety: what a run shows of its pool (2026-12-13)

> Okay give me a status on the number of cards because I feel that a
> weakness of the games that are not her mark is that they simply don't
> have enough card variety. Therefore we're seeing the same cards
> throughout the course of a run.
>
> Look at, say, this fire: how many of your cards of each type are you
> likely to see in the course of a given run? How many rares, how many of
> the rares, how many of the uncommons, and how many of the commons?
> Compare that proportionately to our games.
>
> The thing is you don't need a huge amount of variety. You just need
> enough variety where people feel like, "Okay they can't count on a given
> card appearing." That is very much not true for Mothlight, kind of not
> true for the Beast, and I do think that one of the worst sufferers is the
> Minecraft game.

Rows LN332 to LN335. "This fire" is read as Slay the Spire, said aloud
(the maintainer's reading).

- **Every game** (LN332): a run does not show the same cards again and
  again; the pool is wide enough for the number of cards a run offers.
- **Every game** (LN333): the measure is how many cards of each rarity a
  run shows and what share of that rarity's pool that is, held beside the
  reference game's shares.
- **Every game** (LN334): wide enough means a player cannot count on a
  given card appearing in a run. A huge pool is not wanted.
- **Block world** (LN335): one of the worst; Mothlight is the worst named
  and the Beast is partly so.
- **Then, on the first status** (LN340, every game): "Mothlite also has
  variety issues. Relics too". What holds for cards holds for relics: the
  same measure, and the same test of a relic that cannot be counted on.

### 5.44 The slice's visuals go to Codex (2026-12-13)

> With the visuals from 5.6.3, is it ready to be handed off for visuals?
> What's the status? What stands between us now? Okay, tuning, that's
> fine. Can you hand the slice off to Codex? For visuals when it's ready

Rows LN371 (Last Train) and LN372 (the skating game). "5.6.3" is Codex's
model, as he confirmed the same day: "Yeah I meant 6.3, the Codex model.
Just hand it off to the Codex agent when the visuals are ready." Asked after hearing that neither
game has a screen yet and that tuning stands before the slice.

- **Last Train and the skating game**: when a game's slice works, its
  visuals are handed to Codex. The slice stage builds the playable screen
  (controls, beats, a plain fallback stage), makes no new picture batch of
  its own, and gives Codex the real layout and beats to draw the game by.
  That the handoff covers every picture, not the stage alone, is the
  maintainer's reading.
- Tuning comes first, and that is accepted.

### 5.45 Last Train's art starts now (2026-12-14)

> Okay I want to be able to go to sleep. Are you able to hand-start the
> handoff of Art to Codex on Last Train?

Row LN374. Asked at night with the game still in tuning, after 5.44 had
set the handoff at the slice's gates.

- **Last Train**: its art is handed to Codex now, by hand, ahead of the
  slice stage. Codex paints from the kept style and the content as they
  stand, the steadiest things first (the cast, the train, the places, the
  title and logos, then foes, then cards and fittings). The slice stage
  makes no picture of its own and reads the pictures by the content's keys.
- What the art needs to start is `yard/notes/last-train-art-handoff.md`
  and its data file. That the order above is the right one while tuning
  moves the cards is the maintainer's reading.

### 5.46 Gates and measures do not hold a playable game back (2026-12-14)

> Okay a couple things. This is a gate that you don't need to run
> repeatedly. This is not the kind of gate that you run through and then
> it's like, "Okay one thing failed so you run through the gate again."
> One way on is fine. Look at the Slay the Spire maps. Often you make a
> choice and that locks you in for a little bit. Cruise, yeah. No one card
> should be run-winning by itself but you definitely can't have cards that
> are more powerful. Yeah I think that the rules and art are at least
> somewhat distinct. Generally you want the rules, you want the mechanics
> before the art. If you are changing a core mechanic, like in the Beast,
> you would have to change the art. But if you're fine-tuning cards and
> creating more cards, then you just need art and animations for those
> cards. You don't need to change the art overall. Can you measure the
> changed content only when you've done a fix round? I feel like for this
> the thing is, I want to have production results that aren't being held
> back by endless rounds of gating and measuring. Sometimes you do need to
> do this to produce a quality game but I do like the premise of getting
> to a playable game quickly and then continuing to iterate on and run fix
> rounds on that.

Rows LN377 to LN382. Said after the session explained the probes stage's
gate: Last Train's screen was waiting most of a day on that gate's
measures, and the Beast's probes stage was in its eighth round of fix and
measure.

- **A measured gate is measured in full once** (LN377). A check that fails
  opens a fix round; the round's end does not send the whole gate through
  its measures again. What is still open is carried to the tuning stages.
- **After a fix round only the changed content is measured** (LN378).
- **One way on is fine** on a map or board (LN379): a choice may lock the
  player in for a while. This narrows `B5.21-one-way-board` to a page that
  draws a single option as if it were a choice.
- **No single card wins a run by itself; a far stronger card is allowed**
  (LN380). He said "can't have cards that are more powerful"; the
  maintainer reads "can", since the sentence turns on "but" and it agrees
  with 5.x on bold cards, and said the reading back to him. It narrows
  LN70: strength alone is not a fault.
- **The screen and the art wait on the mechanic, not on the tuning**
  (LN381). A tuned or new card needs only its own picture and animation; a
  changed core mechanic reopens the art.
- **Playable first, then iterate** (LN382): fix rounds run on the playable
  game, and rounds of gating and measuring are spent where a quality game
  needs them.

How the stage graph and the gates change for this is the maintainer's
design (harness unit HZ).

### 5.47 A gate throws no build away, and a playable game stays playable (2026-12-15)

> Okay just ugh. The problem is you keep making builds and then throwing
> them the fuck away because of some stupid gate. Be less excessive about
> the gates.

> And the beast was playable.

Rows LN384 to LN386. Said after the session reported that the skating
game's probes gate had sent the game back to its mechanic stage, which
marked the screen build in progress as not to be read, and that the Beast
was text only while its screen was built again. He had played the Beast
on a screen as v0.5.

- **No build is thrown away for a gate** (LN384). A build in progress or
  finished is read and kept; what changed before it is mended on it in a
  later round.
- **A gate holds a stage only for what leaves the game unplayable**
  (LN385). Every other finding gets at most one fix round and is then
  carried as a note to the stage that owns it.
- **A playable game stays playable** (LN386). Its last playable build is
  kept, served and named as how to play it until a newer playable build
  replaces it.

How the runner changes for this is the maintainer's design (harness unit
IA).

### 5.48 The Beast's licence and its pitch line; a name in or out is no rule to make (2026-12-17)

> 4.0 is fine. I think Beast of YouTube is fine. We don't reference
> YouTube all the time but people will know what I'm talking about. I
> think you should worry less about those sorts of scenarios and making
> rules about "oh this name can either be in or not in." It really
> doesn't matter either way.

Said in answer to the two questions of the Beast's first stop.

- **The Beast's SCP-derived text and pictures are offered under CC BY-SA
  4.0.**
- **"The Beast of YouTube" stays** as the game's pitch line. The game
  does not name the site all the time, and a player knows who is meant.
- **Whether a name is in or out is not a thing to make rules about or to
  ask him.** The harness opens no question, round or gate over a name
  appearing in a game's words. (The maintainer's reading: this is about
  names in words. It does not reach copying another maker's pictures or
  designs, which earlier rows and the maintainer's own limit still cover.)

### 5.49 Work moves to Boat while the owner travels (2026-12-18)

> All right I'm about to go on a car trip and then a plane trip. I want
> you to start moving work to boat. And putting a coordinator on boat as
> well

> okay this is good. Yeah you can go ahead and top it up for safety; I
> like to have boat available I also need to continue to use
> long-running agents

> okay very nice, thank you kindly. I've added boat credtis and am about
> to get on a plane so go ahead and complete wave 6 on boat machines.

Rows LN454 and LN455. Three messages to the session on his Mac, before a
car trip and a flight, while the Mac was to sleep for the trip. "Boat" is
the rented machines the runs can work on. The third message's "wave 6" is
the card games' work, which is not YARD's and has no row here.

- **The games' work moves to Boat machines, with a coordinator there**
  (LN454). The runs carry on while he travels and his Mac is off; the
  coordinator there decides what it can undo, writes down what it chose
  and why, and leaves him what only he can answer.
- **Boat is kept available** (LN455). He allowed the session he spoke to
  to top its credit up for safety; he wants Boat there and long-running
  agents to go on. (The maintainer's reading: this allowed that top-up. It
  does not let a run spend money by itself.)

### 5.50 Block world played on Hard: light, a word with two meanings, late offers, Cracks (2026-12-18)

> some thoughts on the reworked block world: it's tricky to get started
> (in hard mode) but very easy once you get a run rolling. Perhaps this
> is simply me being greedy; I'll try another run where I really
> conserve because in general in these games I tend to play greedy.
>
> it's rarely worth taking upgradeable cards later on because they all
> start at tier 1 and if you've done a good job of keeping up most of
> your deck is going to be at the current tier. maybe make half of them
> the current tier and half a tier below, so like your available
> selections for Act 3 are either T3 or T4.
>
> some of the new cards, e.g. rain of stones, are incredibly powerful.
> some others don't seem to work properly. the light the way IDK what
> it's called but it's the rare light card is supposed to bump the level
> of everything with a light but 1) because it moves to the side it only
> activates once per battle and 2) it should, itself, count as a light
> source. Maybe it's something that's absurdly powerful if you go
> through the effort to set up up properly, which is fine, but stuff
> like the reminder text being off makes me wonder about how well it's
> coded.
>
> we should probably have a single system for light, if cards are
> starting to reference light sources. So, like, how many lights do you
> have going at any given turn.

> show this on the left

> I think it should create a persistent light if it's going to "move to
> the side"

> also the whole "worked edge" I don't understand and the implementation
> seems jank. or at least it isn't showing up in the damage preview,
> which I really expect to be as accurate as actual combat
> implementations. Things that promise firing twice should, if the first
> fire would mine the ore out, fire after that as well

> yeah that was my confusion. We are overloading the word "work"

> I thought it was an upgraded card

> how do I give a foe cracks? not seeing a lot of cards that do it

Rows LN438 to LN453. Said while he played The King Below on Hard, on the
build of the acts stage (A4) as its first round left it. The first four
paragraphs are one message; the rest came one at a time. "show this on the
left" is of the count of lights. "yeah that was my confusion" answers the
session's account of the worked edge (a mark with four sources that four
of the smith's cards read) and its proposal to drop the word; "I thought
it was an upgraded card" is what he had taken the word to mean. Earlier
the same day, before playing, of the reference player's 16 wins in 100 on
Hard, he had said "we'll see if 16/100 is comparable to my human prowess",
and after playing, "okay that is genuinely impressive". His examples are
examples; the principles are his.

- **A damage preview is exactly as accurate as the fight** (LN446, every
  game). For every card, trophy and status that changes a hit, the number
  previewed equals the number dealt. Held by a gate the harness writes;
  the preview and the fight are one function.
- **A second firing is never lost** (LN447, every game). An effect that
  promises to fire more than once fires every time: when an earlier firing
  removes what it was aimed at, the later one lands on what stands next.
- **One word, one meaning** (LN450, every game). A rule term's root is
  used for one thing in a game's words, and a mark a card counts is
  something the screen shows. Held by a census of the class.
- **"Worked" goes from block world** (LN449, with LN445). No card, rule,
  tooltip, glyph title or wiki page says "worked edge", no edge carries a
  mark the player cannot see, and "Work" means only the Work, the turn's
  act. What the smith's cards count instead is the maintainer's, on
  measurement.
- **The rare light card leaves a light** (LN442). If it moves to the side,
  it leaves a light that stays lit for the fight and counts as one, and
  its reminder words say so.
- **One count for light, shown on the left** (LN444): the lights lit this
  turn. Every card that makes or reads a light uses it.
- **Words against effect, the whole pool** (LN443). His doubt is the code
  behind the new cards: every card's and trophy's reminder words are read
  against what the engine does, and each mismatch is mended at its cause
  with a test.
- **A card offered late can be worth taking** (LN439). Upgradeable cards
  offered late arrive near the tier the deck has reached. His example
  (LN440, loose): half at the current tier and half one below.
- **More cards start Cracks** (LN452): at more than one rarity and on more
  than the front foe, so that a player offered a card that reads Cracks
  can expect to find a starter.
- **Hard once a run is rolling** (LN438, loose; he may have played greedy
  and will try a careful run). The later acts are measured against the
  build that leaves Act 1 strong; the tricky opening stays, as he has
  asked before.
- **Rain of Stones stands** (LN441, loose). A stronger card is no fault
  (5.46); it is checked only for whether it wins a run by itself.

Each fault he reported gets a regression test that fails before its fix.
None of this opens an extra gate round (5.46, 5.47): the acts stage mends
what is built in one round, and the tuning stages take the rest.

### 5.51 Four asks before bad internet: phones, the wiki in the game, Pelagic, The King Below (2026-12-19)

> Alright I want one more. Four asks this time, so build in parallel.
>
> 1) deploy the latest so I can see it. Also, I'd like you to use parallel
> agents to make this actually work on mobile. We don't need a native app
> but I'm growing rather fond of my roguelikes and I want to play them on
> my phone.
>
> 2) I would like the wiki integrated with the game. I should be able to
> ask it to explain how a particular mechanic works and get a clean
> answer; this means that mechanics should be keyworded and if I hover
> over them it pulls up a popout and if I click on the keyword it opens up
> the wiki page for that mechanic. Maybe even like a lil tutorial that
> uses haiku calls when it's hosted on my website.
>
> 3) New game: Pelagic. It's a game about fighting through teh deep sea
> but it plays like MTG. You get a starter deck and can pull in basic mana
> (there is an autobalance mana button, this will needs some research as
> magic is one of the best understood and written about games on earth).
> Card rewards are biased towards the mana colors you have already.
>
> 4) A couple of tweaks to The King Below
>
> we have a few strats. cairns, lights, cracks, and walls. we should offer
> cairns without drive home because cairns are often pretty good. Crack
> needs more common cards that add some crack, because of how many cards
> there are devoted to adding crack where crack exists but so few that
> create crack, so we need a common that does damage and cracks. Artifact
> that makes everything cracked doesn't fire on new entrants.
>
> it's also good to have like 1-3 cards or some artifacts that are
> intentionally synergistic with the main strategy lines, because
> otherwise it's too incentivized to go mono-strat. Something like, lamp
> niche makes it that adjacent walls gain a persistent light (instead of
> staying).
>
> events kinda suck, there should be a random pool, each with like 2-3
> options. guaranteed getting a card really loses its luster in the end.
>
> if there are 4 items on the deep king's assistants, we shouldn't have a
> counter; we should simply show the items when they're acquired as you
> can only practically get one or two per run.
>
> the graphics need to be more minecraft-like; these aren't really voxel
> they look too similar to the other Astra slop. Spin up an astra agent
> for this.

> okay and these all should be on boat because I *will* have lousy
> internet.

> I will tell you when the internet is good

Rows LN464 to LN475. Three messages to the session on his Mac, while
travelling. The King Below is block world's name as it is played. His
examples are examples; the principles are his. All of it is built on Boat
machines (5.49), in parallel: the session on his Mac deployed The King
Below with his yes; one coordinator builds the phone layout and the wiki
inside the game on the branch `yard-kit`; one builds Pelagic on the branch
`pelagic-trunk`; the trunk's coordinator takes The King Below.

- **The games play on a phone** (LN472, every game). No native app: the
  game in a phone's browser, laid out for it.
- **The wiki is inside the game** (LN473, every game). A mechanic is a
  keyword wherever the game's words say it: hovering it opens a popout
  that explains it cleanly, and clicking it opens that mechanic's wiki
  page. His example (LN474, loose): a small tutorial that asks a small
  model when the game is hosted on his site.
- **A new game, Pelagic** (LN475). Fighting through the deep sea, played
  like a trading card game with mana: a starter deck, basic mana pulled
  in, a button that balances the mana (researched first, since that game
  is among the best understood there are), and card rewards that lean to
  the colours the deck already has.
- **Cairns are offered without Drive Home** (LN464). A card that is good
  by itself is offered by itself; no road's cards wait on its scaler.
- **Commons that start Cracks, one that hits and cracks** (LN465, with
  LN452). Many cards read Cracks and few start it.
- **A fight-opening effect reaches a foe that enters later** (LN466). The
  trophy that cracks every foe missed new arrivals; every "as each fight
  opens, every foe" effect is read for the same fault.
- **Bridges between the roads** (LN467, loose count of one to three). A
  card or trophy made to join two of the main lines (Cairns, lights,
  Cracks, walls), so that one road alone is not the only good build. His
  example (LN468, loose): Lamp Niche gives the walls beside it a light
  that stays, in place of standing itself.
- **Events are choices with a price** (LN469). A random pool, each event
  with two or three choices; none simply hands over a card.
- **The assistants' items are shown, not counted** (LN470). With four
  items and one or two gained a run, each is shown as it is gained.
- **Real voxels** (LN471). The pictures are not voxel and look like the
  other games'. The room, the blocks, the tools, Wren and every foe are
  built from cubes with low-resolution pixel textures, drawn in code by an
  Astra agent; "minecraft-like" names the kind of look, and nothing of
  that game's textures, models or names is copied.

The fault he reported gets a regression test that fails before its fix.
None of this opens an extra gate round (5.46, 5.47): one fix round, then
carried.

### 5.52 The site opens on the roguelikes (2026-12-19)

> okay well when I go to hyperdraft.discordwell.com let's have it show the
> roguelikes first and foremost because they're new, and then at the end
> there's a link to the traditional deckbuilders!
>
> oh and what has happened to 40K skate?

The site's first page lists the roguelikes, largest and first, read from
the shelf's list, and ends with one link to the card games (Draft). Every
old address still lands. Built on the branch `site-home` by the kit's
coordinator and deployed from his Mac the same day. "40K skate" is his
name for Only Skating, which then waited at its first stop; 5.53 is his
answer to it.

### 5.53 Only Skating played: Codex's graphics, plain words, the Ultimate, continue or drop (2026-12-19)

> All right some thoughts. We have stable internet back so you can use the
> local machine. You don't need to use that if it's under load. Use Boat
> and go ahead and keep the things on Boat but we can start new builds on
> the local machine.
>
> so some thoughts on Only Skating: 1) You're going to want to send it to
> codex to do the graphics.
>
> 2) a lot of the text is claudeslop. I'll give you an example when I see
> it but stuff like "the undecided men live there, and no one has seen
> them return, and a seeing is not a knowing." would be an example. You
> don't need to explain a mechanic on a card but, like every other game,
> hovering over something should bring up a tooltip and clicking should
> bring up the wiki.
>
> 3) I like the tricks but I think that, with multiple types of trick,
> hitting a 4-of-anything (maybe needs an upgrade?) should be considered
> enough to satisfy a debt to the dark gods.
>
> 4) given that you can see damage previews, bailing becomes less of a
> thing--there's no reason other than poor play that you'll end up
> bailing; if you can see that you'd bail you just land what you have. If
> you're going to lose all your tricks there's no real reason to keep
> riding. Like you should keep your tricks you just take damage so it
> becomes a continue-or-drop mechanic.

> also I can't seem to play pressure flip!

> and 540 is really good

> so 4 of any trick is an Ultimate, and that pays a debt. You should also
> get bonuses for comboing tricks; you are incentivized to splash a bit
> but focus on one

> 540 is really, really, really good that card is going to carry me solo
> because there aren't a lot of trick benefits I'm seeing otherwise

Rows LN492 to LN515. Five messages within the hour, after playing the
slice of 2026-12-16. The game went back from its first stop to its story,
mechanic, mechanic in text, probes and slice (T2, T3, T4, T5, T7) on these
words; the style, the research and what he did not fault stand, and the
build he played stays served meanwhile (5.47).

- **New builds may start on the Mac again** (LN492), when it is not under
  load. What is on Boat stays on Boat.
- **Codex makes Only Skating's graphics** (LN493; 5.44 for every game).
- **The text reads as machine-written** (LN494, every game). Lines that
  stack clauses with "and" and end on a made-up saying are rewritten as
  plain things a person would say, or cut. His quoted line shows the
  manner; it is not in the game word for word.
- **A card need not explain its mechanic** (LN495, loose). The card says
  what it does; the explanation is in the tooltip and the wiki.
- **Hover is a tooltip, a click is the wiki** (LN496, every game).
- **He likes the tricks** (LN497).
- **Four tricks of one kind is an Ultimate, and an Ultimate pays a debt**
  (LN498, LN509). His first, hedged thought that it might need an upgrade
  (LN499) is the designer's to settle on measurement.
- **A ride is continue or drop** (LN500, LN501). The bail as built is no
  decision: the hits are shown before the turn ends, so a careful player
  never bails. Riding on keeps the tricks and takes the damage.
- **A previewed risk is a priced choice** (LN502, every game). Where the
  screen shows the outcome, a push-your-luck mechanic is a cost a strong
  player still pays, never a penalty that can be stepped around.
- **Pressure Flip could not be played** (LN503). A card that takes a foe
  is played by the gesture a person tries, and the screen shows where it
  can go. A regression test holds the fix.
- **Tricks combine for a bonus: splash a little, focus on one** (LN510;
  LN511 for every game with several lines, as 5.51's bridges).
- **The 540 carries a run alone** (LN504, LN512), because the other kinds
  of trick pay too little that a player can see (LN513). No one card wins
  a run by itself; every kind of trick pays a benefit worth building on.

The session's own limit of 5.39 stands: the game takes none of Warhammer
40,000's names, characters, designs, art, text or look.

### 5.54 Only Skating: grimdark by Codex, and a god trick for every kind (2026-12-19)

> haiku is fine; we have a haiku api key check my other projects. You can
> drive a codex 6.3 agent. Tell it to make the graphics grimdark; pass on
> that it should be evoke 40k more directly (the necrons look like they're
> weilding fucking plungers FFS). Other tricks should have similar
> mechanics to spins; this is a fault of agents hewing too closely to my
> description I meant 720 as an example of a god trick not the
> end-all-be-all.

Rows LN516 to LN527. Said an hour after 5.53, while the game's story
stage ran again.

- **The hosted ask runs on Haiku** (LN516), with an Anthropic key taken
  from his other projects and kept only in the host's environment.
- **The session drives a Codex 6.3 agent itself** (LN517). It does not
  wait for his own Codex.
- **The graphics are grimdark** (LN518). This answers the stop's open
  question of which finish the game keeps: not the bright 1980s ink. The
  style stage runs again, and the look is drawn in code, in three
  dimensions, by Codex (LN526, LN527, the session's rows).
- **Evoke the setting more directly** (LN519). His words are passed on to
  Codex as he asked. The session's limit of 5.39 stands beside them: each
  party is known at a glance as its trope, with that setting's weight and
  menace, in designs that are the game's own; no name, insignia or model
  of Games Workshop's is copied.
- **A weapon reads as a weapon** (LN520, every game). The skeletal
  machines' weapons read as plungers. What a figure holds reads at a
  glance as what it is.
- **Every kind of trick has spin's depth** (LN521) **and its own god
  trick** (LN522). The 720 was his example of a god trick.
- **An example names a class; build the class** (LN523, every game). The
  fault is the agents': they built the example alone. It is 5.5's rule
  on examples ("I was simply spitballing") seen from the other side.

### 5.55 A right click on an offered card shows its upgrades (2026-12-19)

> some rules for every game--right clicking on a card selection should
> show upgrades
>
> these upgrades kinda suck, BTW

Rows LN528 to LN530.

- **A right click shows the upgrades** (LN528, every game). Wherever a
  card is offered or chosen, a right click on it (a hold on a phone)
  shows each card it becomes.
- **An upgrade is worth wanting** (LN529 for Only Skating, LN530 for every
  game). Only Skating's upgrades are small bumps of a number. An upgrade
  is worth choosing over a new card at the point it is offered, and that
  is measured.

### 5.56 A description says one thing; explanations on demand; shops, gold, too few cards (2026-12-19)

> So here's a prime example of claudeslop. It looks like you're trying to
> fit everything in while making the description terse, like a freshman
> writing his resume!
>
> You're a skater crossing a grim far future at war to skate the oldest
> pool there is, with the army after your booty, the brutes after a meal,
> the pool's ancient keeper wanting you off his ground, and the dark gods
> selling you power that never ends well, unless you can land a 720.
>
> "In the grim darkness of the far future, there is only skating" is
> perfectly sufficient.
>
> A couple of general rules I'd like implemented across the board:
> Provide explanations on demand (hover over, right click when in a hover
> menu holds a description so you can click through. Only skating example:
> if a description of an artifact includes tricks then you can right click
> to hold that description static (until you click somewhere outside of
> it) and then hover over other things. so you basically can do like a
> whole lil nested menu (not infinite recursive forever; a click once
> you're inside the menu takes you to the wiki).
>
> Shops should offer more cards in general; a problem with these games is
> that the shop selection is artifacts (good) and card removal (should
> only show your deck when you click and should allow you to back out)
> but the card selection is just the same 3 cards you'd get after a fight
> but you're also paying money
>
> Giving a flat 15 gold per fight and 30 for an elite fight is kinda meh;
> we should be like spire and be a bit random. different games can also
> have different economies but for now I guess that doing everything
> spirelike when it comes to eco is fine.
>
> Honestly the main weakness of Only Skating so far is that it's
> undercooked; there simply aren't enough cards.

Rows LN534 to LN542.

- **A description says one thing** (LN534, every game). The fault is
  fitting every party and mechanic into one clipped sentence. Every
  game's one-line description is read against this.
- **Only Skating's description is his line, word for word** (LN535):
  "In the grim darkness of the far future, there is only skating".
- **Explanations on demand** (LN536, LN537, every game). Hovering a thing
  shows its explanation. A right click while it shows holds it open until
  a click outside it. Inside a held explanation, hovering a rule word
  opens that word's explanation, nested a few levels and never without
  end, and a click on a word inside opens its wiki page. With 5.51's
  keywords and 5.55's right click on an offered card, this is one system,
  built in the shell for every game.
- **Shops sell more cards, and other cards** (LN538, every game). The
  artifacts are good. The cards were the three a fight would offer, at a
  price; a shop holds a wider selection worth paying for.
- **Card removal opens on a click and can be backed out of** (LN539,
  every game), without removing a card or paying.
- **A fight's gold varies** (LN540, every game). Not a flat 15 and 30:
  a range, more for an elite, as in Slay the Spire.
- **Economies follow Slay the Spire for now** (LN541, loose). A game may
  have its own later.
- **Only Skating has too few cards** (LN542; 5.38 for every game). Its
  main weakness. The mechanic round makes the pool much larger, with many
  cards for every kind of trick.

### 5.57 Her Mark: try doubling the cards; Only Skating opens on three artifacts (2026-12-19)

> Okay I know I'm using you as a coordinator session so here's a couple
> for Her Mark
>
> 1) I'd like you to try doubling the number of cards! There is going to
> be some tension re: number of mechanics & card variety. One approach is
> to look for things that are synergystic in similar ways without being
> the same, or things that enable multi-strat (e.g. an artifact that makes
> it so that every time you drink you scry 2).
>
> Only Skating: the first selection should have 3 random artifacts, pick 1.

Rows LN545 and LN546.

- **Her Mark's pool is doubled, as a trial.** About as many new offerable
  cards as the pool holds (100 on the day), with few or no new mechanics.
  His two roads: cards that work together in like ways without being the
  same card, and cards and artifacts that join two strategies. The
  artifact that scries 2 on every drink is his example of the second; the
  class is built, not the example alone (5.54). Built on the branch
  `her-pool` on his Mac, designed by a panel first, measured before it is
  shown, and hosted only on his yes.
- **A pool grows by like synergy and bridges** (LN546, loose, every game).
- **Only Skating opens on a pick of one from three random artifacts**
  (LN545).

### 5.58 Only Skating: the gifts are solved, the tricks are all spin; two attempts at the fix (2026-12-19)

> Yeah, Only Skating has the same issues as Her Mark did originally: not
> enough cards, one mechanic is clearly dominant.
>
> I want to have you try at this and also have a Codex 6.3 Astra try at
> this. There are a couple of issues with the Gifts of the Dark Gods
> mechanic. I can easily understand why the players essentially realize
> that these should be avoided because it's kind of nice throughout the
> act. None of them are game winners. They are kind of nice. They are nice
> to have throughout the act and then they come due at the absolute worst
> possible time in the boss fight. If you land the 720 it's pure upside.
> If you have the ability to land a 720 consistently, it is pure upside to
> take it near the beginning, to even seek out campfires. The thing is,
> unless you crash out and lose your streak, which is completely avoidable
> because you can always choose to land it, you basically never have to
> pay that debt until the very end so it comes due at the worst possible
> time. But if you know that you're able to pay it, You want to try to
> lock in at the beginning of the act and make sure that it's paid by the
> end. If you have a deck that has that ability, even if you have one 540,
> you can find some easy enemy and just burn a little bit of health
> against them to stack it up and eventually just get there. The thing is
> I love the theming so I want you to fix the mechanic and not get rid of
> it. Also the cards that give you a debt are generally kind of shit.
> Honestly they would not be bad in a deck that was consistently able to
> pay off. The problem is, there's like an "Oh, gain 2 energy and draw 2
> cards." Okay that's cool. The problem is that that lets you play the
> thing that gets you out from the debt that you just took. If you don't
> have the ability to pay debt consistently, you're kind of fucked taking
> those. It's a big hit and it's not a very good power. Also the way that
> if you beat the bailiff, he takes the gift away. Again that really just
> reinforces that either you're in the golden "pay it off consistently"
> mode or you'd better not be a heretic.
>
> The more I talk about it that way, this is kind of appealing to me
> because, yeah, in 40k you're an absolute dipshit if you're praying to
> the dark gods. Chaos just never works out well. So it's like you really
> do have to have your shit together before you go beseeching chaos. I
> don't know. The problem is, then, it becomes like a mechanic that's just
> solved. I do want more with other tricks. I want them to have more,
> like, parody. Right now it's just all about the spins and it's possible
> that after the first gift, forcing more difficult clear conditions (or
> something where you force them to do a clear condition that they haven't
> done to clear the next gift) is worth it. So, like, each of 4 grabs, 4
> flips, 4 spins, and 4 grinds. The problem is we also don't want to force
> a situation where players are incentivized to just stall on weak
> enemies.
>
> I'm going to play maybe once more but check my play. I did something
> very risky last time where I took it at the campfire before the act
> boss, which meant I was forced to face the bailiffs. I was honestly not
> playing very well, basically just freaking gambling. This is
> unfortunately the problem with balancing around myself: I tend to play
> greedy and play risky, as opposed to an actual roguelike streak player.
>
> But essentially all my runs went the same way: I either hit the
> consistent 720 ability and took off or I just got wrecked. Some of the
> gifts are also significantly better than others. And again this is just
> sort of the way you built it: when you hit that 720, you just do so much
> damage because it goes from x2 to x4, that Once you have a deck that can
> consistently clear debt to the Dark Gods, it's also a deck you can just
> win the game with. Clearly the test players were not able to get those
> decks consistently and this is why the later enemies have a little bit
> more health but not that much. Honestly the later enemies will probably
> just fuck your shit up because, other than the spins, there just aren't
> a lot of consistent damage-stacking mechanics.
>
> The problem is, the thing that's going to make this hard is that,
> thematically, I like it. I like the idea of you taking on. It needs to
> be a bit more sinister. I like the sort of intro at the beginning. I
> basically like the story although it is a bit incoherent unfortunately.
> The skater who's cursed to never, never touch the ground is actually a
> well-done story beat. I think it'd be cool for a final Act 4 if there's
> a redemption arc where she uses this power. The problem is, if she can
> never touch the ground, she can never land a trick but you can still
> have a scenario where she's absolutely doing cool tricks.

Rows LN558 to LN592. Said after 17 recorded runs of the slice of
2026-12-16 (three won, eight lost, five of those at one Act 1 fight).

- **Too few cards, and one mechanic dominates** (LN558), as Her Mark's
  first pool did.
- **Two attempts at the fix, kept apart** (LN559): one by the session's
  own agents, one by a Codex 6.3 Astra agent. Both are kept and shown to
  him side by side; neither is blended into the other before he sees it.
- **The gifts stay; the mechanic under them is fixed** (LN564), and the
  bargain is more sinister (LN577).
- **What is wrong with the gifts**, each a row: a gift is pure upside for
  a deck that lands a 720 at will and a trap for any other (LN560); a
  debt never comes due before the boss, because a bail is always
  avoidable (LN561); a debt can be cleared by stalling on a weak foe
  (LN562); the gifts are weak for their price, and one is only fuel for
  clearing itself (LN565); a beaten Bailiff takes the gift away, which
  leaves two sorts of player (LN566); the gifts are uneven (LN573); the
  feat that clears a debt is also the strongest damage in the game, so a
  deck that can pay has already won (LN574).
- **Nothing rewards stalling** (LN563, every game).
- **The gods rarely end well, and the choice is never solved** (LN567,
  loose). He is drawn to a bargain that asks a deck in order first, and
  fears a mechanic with one right answer. Both halves are wanted.
- **The kinds of trick stand level** (LN568), each with a consistent way
  to stack damage (LN576). A later debt may ask more than the first: his
  example is an Ultimate of a kind not yet used (LN569, loose).
- **A run is not "the 720 or wrecked"** (LN572).
- **The measuring players missed the deck he found** (LN575, every game).
  It restates 5.11: the self-evaluations find what a strong human finds.
- **His own play is one reading** (LN571, every game). He plays greedy
  and risky; a game is balanced against a careful streak player as well.
  He asked that his play be read (LN570).
- **The story** (LN578 to LN580): the intro and the story are liked, the
  story is a bit incoherent, the skater cursed never to touch the ground
  is a good beat, and a final Act 4 could redeem her through that curse
  (loose). The story stage had just run again on 5.53 when he said this;
  these rows are carried to the acts' stages and the next stop's page
  and do not send the story back a third time today.

### 5.59 Only Skating: his own design for the primary mechanic (2026-12-19)

Between 5.58 and this he asked what "Walk" was, could not see it, said no
such button was needed, then found it: "I see walk on; that's fine."
(LN593 to LN597; Walk on stays as built.) Told what the reference player
did on his own starts, he said: "I was simply greeding!"

> All right, some thoughts on the primary mechanic.
>
> Eventually I want every trick to have a slightly different identity.
> There should be cards that are synergistic with different types of
> tricks. The primary challenge of stacking all trick types at once is
> that you basically lose out: you lose one of each trick type you have.
> Every turn if you stay, you lose one flip, you lose a grip, you lose a
> spin, and you lose a grind.
>
> The thing is, grips: there are grip tricks and then grip strength. If
> you land a grip trick it shows up in the trick bar but the grip strength
> shows up to the side. These are separate things.
>
> Actually we're going to call the trick hands. Instead of grip we're
> going to call it hands. Every time you do a hands trick, you land one
> grip and grip works the same way that it does now. It basically protects
> you if you're taking damage from wiping out.
>
> Now each trick should have its own identity. Ultimately I want you to
> make a lot more cards. I want it to scale harder, with basically more
> powerful enemies at the end.
>
> It's kind of the spire-style design where you have to greed a little
> bit. You can't just play it safe the whole way throughout. Otherwise
> you're kind of screwed at the very end. You have to build a strong deck,
> which promotes greed: basic roguelike mechanics.
>
> Relics and Dark God's gifts should be slightly more impactful. Compare
> these with other games. None of these relics really feel okay. The Dark
> God's Wheels actually is really powerful. The one that gives you more
> damage for every Dark God's blessing, that one actually is strong.
>
> So trick identities: Spin is the one that helps you the most with
> damage. Every trick that you land gives you a +0.25 multiplier or every
> trick that you have gives you a +0.25 multiplier. Once you hit 720 Spin
> it jumps to a 0.5 multiplier. Landing that 720 immediately should give
> you an extra 2x and then after that it is +0.5 for everything of Spin.
>
> This should be like a little tutorial. I don't know. Maybe if you hover
> over the trick it'll explain. It of course should link to the wiki but
> there it says Spin is the best for dealing large damage.
>
> Grind is the block one. Say a grind by itself isn't anything special but
> grind will often help you block; most of the grind cards I've noticed
> have block as well. Keep amping up the cards and relics that do block
> with grind. You could have a card that gives you block based on how many
> grinds you landed.
>
> I think I explained hands. Say Each hands trick landed gives you one
> grip; grip lets you take damage without wiping out.
>
> Flip is kind of the meta one. Every flip landed prevents one decay.
>
> So if we want to make things hard for the player: maybe at first to
> impress the dark gods you need to get either a four-of-a-kind or a Hat
> trick (3 different types of trick). So that's Act 1. In Act 2 you need
> the 4x4: 4 of a kind, plus one each of the others. Finally, in act 3 you
> need the Emperor's Own Groove: 4 of each! There should be 8 dark
> blessings total, or at least in a single playthrough you can get up to
> eight. This means that we will need stronger relics, more cards, and
> more powerful trick-based cards.
>
> There is a secret ending: an Act 4. You normally can get to Act 4. Act 4
> is just a fire, and the final skate park (the one that Trazyn is
> hiding), which has a boss fight with Velvet.
>
> So you can get up to two Dark God blessings per act so your last Dark
> God's blessings come in Act Four. The skate park has you fighting
> Velvet, but she has such low HP that you're basically just going to
> clobber her in one turn, so the implication is that you need to be doing
> tricks. And since you can get the final two blessings of the Dark Gods
> at the campfire right beforehand (and when I say campfire it doesn't
> actually mean campfire), I'm just doing the Dark Souls thing of calling
> any rest area a campfire or bonfire. You have to clear them in a single
> turn because you're going to be doing so much damage that you just wipe
> Velvet and the Bailiff off the board. But basically you have to do the
> Emperor a double Emperor's Own, which will clear two debt. The game
> shouldn't say this 100% but in Act One if you ever have two debts and
> you have the 720 or multi-trick equivalent from other tricks, then it
> says, "Land X more to clear debt, to clear both debts." And of course if
> you have three deaths, you can land a triple. Generally this is going to
> be very difficult. The final skate park is kind of set up for it.
>
> The final skate park has bonuses for every type of skate area. Also more
> skate parks should be double. The symbols should be clear. The symbols
> should be the same symbol as the trick: a flip could be a halfpipe
> symbol and a spin could be a little circle or an arrow circle. It needs
> to be visually less confusing. I'm thinking the bonuses are just like:
> the grip bonus would be that every grip reduces the additional damage
> that enemies do for being on your board , which should be exponential.
> The first turn it's 2, then 4, then 8, then 16. It really pushes you to
> not be on your board forever. grind bonus is just 3 blocks for every
> grind. Flip is: every flip protects an additional symbol. Spin is Base
> spin is +0.33. Instead of an extra quarter damage, it's an extra third
> damage and then scaling the same way, so extra two-thirds thereafter.
> Then there's an Ultimate Skatepark bonus, where playing two tricks of
> the type in a turn, gives you an additional trick in that turn.
>
> So Velvet, once you beat her the first time, she goes down to 1HP. Then
> when you hit her again basically a demon comes out because She's a demon
> host or chaos. Chaos does chaos shit, okay? It's Warhammer. Then you
> have a normal boss fight With the final, actual final, true boss, if you
> have all eight blessings of the Dark Gods free and clear (and that
> requires that you have them when she has 1 HP), you have to hit the
> Emperor's own twice. You have to hit the 8x4. The bailiffs are, of
> course, attacking you and doing the typical bailiff things Kind of weak
> but they scale very quickly, basically punishing you for sticking around
> too long, and then you still have the turn scaling.
>
> But if you can land the double Emperor's Own, then instead of attacking
> Velvet in her 1 HP stage, you have the option to redeem her. Basically
> because you just kicked the shit out of the Dark Gods, okay? You are the
> equivalent of Grok and Mork beating up Nurgle. You skated that hard.
> This is mostly convincing her that Chaos absolutely let her off easy
> with an ironic gift instead of just the usual horrible mutations And she
> absolutely should make use of it. And then you make out with her and
> then it shows her in a naval officer's uniform as a drop pod ship pilot,
> ferrying space marines to the battlefield.

Rows LN598 to LN623. This is the spine of the mechanic from here on:
where it differs from 5.53 to 5.58 it wins, and the faults 5.58 names
are what the finished design must still not have. Both attempts of 5.58
(the session's and Codex's) were rebuilt onto it. A number he gives
while thinking aloud is a starting point; a name, an identity or a rule
he states flat is kept.

- **Each kind of trick has its own identity** (LN598), with cards and
  relics that work with it. **Spin is damage** (LN604; his figures,
  LN605, loose: a quarter more a trick, an immediate extra two times at
  a 720, a half more a spin after). **Grind is Block** (LN607).
  **Hands gives Grip** (LN609). **Flip prevents decay** (LN610).
- **Hands is the kind, Grip is the count** (LN600). The kind called grab
  is renamed Hands. Each Hands trick landed gives one Grip, a count of
  its own shown beside the trick bar, which takes a hit that would wipe
  her out.
- **Decay** (LN599): every turn she stays on the board, the line loses
  one trick of each kind it holds.
- **Riding damage doubles** (LN619): foes do extra damage for every turn
  she stays on her board (his figures: 2, 4, 8, 16), so no ride goes on
  forever.
- **The feat that clears a debt grows by act** (LN611, the sizes loose,
  the names his): Act 1, a four of a kind or a Hat Trick (three
  different kinds); Act 2, the 4x4 (four of a kind and one each of the
  others); Act 3, the Emperor's Own Groove (four of each). **A double
  feat clears two debts** (LN615), a triple three, and the screen says
  how many more to land.
- **Up to eight blessings a run, two an act** (LN612). So relics and
  gifts are stronger (LN603; the Dark God's Wheels and the
  damage-per-blessing one already feel right), there are many more
  cards, and the game scales harder to much stronger last enemies
  (LN601).
- **Safe all the way loses** (LN602, every game): a player has to take
  risks to build a deck strong enough to finish.
- **Skate areas give bonuses by kind** (LN616), more of them two kinds,
  the last park every kind (his sketch of the bonuses, LN618, loose).
  **One symbol a kind, everywhere** (LN617, every game): an area's
  symbol is its trick's symbol.
- **Hovering a kind says what it is for** (LN606, loose) and links to
  its wiki page.
- **Act 4 and the secret ending** (LN613, LN614, LN620 to LN622): a
  rest, then the last park, the one the collector hides, where Velvet
  falls in a turn and stands at 1 health. Hit again, the thing in her
  comes out and the true last boss follows. With all eight blessings
  free and clear at that moment, a double Emperor's Own in one line (the
  8x4), with the Bailiffs coming weak and growing fast, lets the skater
  redeem her in place of the hit; they kiss, and she is last seen in a
  naval officer's uniform flying a drop ship that carries the empire's
  armoured knights to battle.

He speaks in the terms of the setting he is parodying. The session's
limit of 5.39 stands: in the game the collector is its own Lord
Alabaster, and its gods, knights and ships are its own, under their own
names. "The Emperor's Own Groove", "Hat Trick", "4x4", "Hands", "Grip"
and "Ultimate" are his names for things in this game and are kept.

### 5.60 Only Skating: a god for each kind; a blessing is usually a trap; build off the first designs (2026-12-19)

> Oh and each type of trick corresponds to a different chaos god. Khorn is
> spins, of course, because damage. Grind is nurgle because tanky. Flips
> are slaanesh because it's the pursuit of sensation (they're the meta one
> that helps you land more tricks). Hands are tzeentch; the grip mechanic
> allows you to keep chasing tricks kind of like a doomed sorcerer's
> pursit of forbidden knowledge.
>
> Taking a blessing is *usually* a trap. The secret ending is for if you
> specifically build around it and have a strong deck. Agreed on the test;
> you can have a test player for the endgame that is simply placed at the
> endgame as though it played greedily and successfully.
>
> I think you can build off of the completed & nearly completed designs
> because those are still going to be improvements over the current game!
> My request is more to have more difficult/scaling clears of dark god
> debt and gameplay that's more focused on tricks with deeper card and
> artifact selection.

The rows after LN623. Said when told that both first designs were kept
and were being rebuilt onto 5.59.

- **A god for each kind of trick.** Spin's is a god of slaughter, because
  damage; grind's a god of rot who endures, because it is the tanky kind;
  flip's a god of excess, the pursuit of sensation; Hands' a god of
  schemes, because Grip lets her keep chasing tricks like a doomed
  sorcerer after forbidden knowledge. A blessing is its god's. The
  pairing and the reasons are his and are kept. By the session's limit of
  5.39 the four are the game's own gods, with their own names, faces and
  marks, each known at a glance as its kind; the four he named are not in
  the game.
- **A blessing is usually a trap, by design.** Building a strong deck
  around the blessings is the hard road that ends in the secret ending.
  This settles what 5.58 left open ("I don't know ... a mechanic that's
  just solved"): the design is not asked to make a blessing a fair deal
  for every deck.
- **An endgame test player** (loose, every game): the late game may be
  measured by a player placed there holding what a greedy run that went
  well would hold, beside players who play whole runs.
- **Build off the first designs.** They already improve on the game as it
  stands. 5.59 is taken into them: its flat statements kept, its figures
  tuned.
- **What he asks above all:** harder, scaling clears of a debt; play that
  is about the tricks; a deeper choice of cards and artifacts.

## 6. What the research changed (2026-12-02)

Sixteen briefs are in `docs/yard/research/`, each with a Verification section
written by a second agent that re-opened the sources. `CONFLICTS.md` lists
where briefs disagree.

- **The expert has to be a harness, not a notes file.** In published studies,
  strategy notes a model writes for itself moved its results by about 0 to 10
  points, and 17% of the notes were false. The large gains came from short
  triggered rules, helper code kept only when held-out seeds confirm it, and
  search. So the model expert is the model plus those, and the owner's 75% on
  regular is a hypothesis to test. If a validated expert plateaus lower, the
  rate is reported and the game is not made more deterministic to hit it.
- **Skill depth is measured three ways:** the spread across search budgets,
  the spread across weaker and stronger models with no notes, and the
  newcomer-to-expert gap last.
- **The newcomer is calibrated, not declared.** A ladder of players is run and
  the rung that matches a few human first runs of Act 1 becomes the newcomer.
  Those human runs come from review stop 2.
- **One win in four has a shape.** Spire's own run data gives survival through
  the three acts of about 80%, 57% and 55% at that overall rate. Act 1 is
  forgiving and Act 2 is where most runs end.
- **Model players are too cautious.** They heal at two to three times the rate
  humans do. The upgrade, heal and shop economy is tuned against search bots
  as well, never on model choices alone.
- **Fun is taken from numbers and from log-grounded reports.** Model ratings
  of fun or boredom are not used.
- **Art: one image per pose, never multi-frame sheets.** The earlier pipeline's
  four-frame sheets failed on 67 of 120. References must reach the image tool
  by path. A thousand images cost roughly a fifth of one week of the owner's
  ChatGPT plan.
- **Codex playtests run on the cheaper model.** About 50 runs a week fit beside
  the art. The owner's ChatGPT subscription is recorded as running to
  2026-12-12.
- **Pools:** about 100 reward cards and 50 to 60 relics. A run shows 25 to 35
  relics, so a pool of 30 would show nearly all of it every time.

### 5.61 Where work runs once the connection is good; a newer playable build is hosted (2026-12-20)

> okay; we have stable internet now, you can use this machine as a
> controller. Do we need all 3 coordinators? can we put more work on a
> single boat machine or buy smaller ones?
>
> In general I don't want you to stop workflows in a scenario like this,
> where we're going from unstable->stable. When going stable->unstable
> time is more important; instead let them complete and, once done, move
> more of the work to our persistent build server and local machine

> basically we should be using boat when load is spiking and we're
> struggling to run everything locally, or when we have spotty
> connections.

> maybe boat phones and wiki is fine. IDK what the best practice is here!

> when we have this scenario, [a status row: the hosted King Below is
> `a87f8dc1b`, boat has a newer playable build] we should just host the
> damn thing

Said about 06:30 UTC, to a status report.

- **Boat is for load spikes and poor connections.** Otherwise work runs
  from the Mac as controller, with heavy jobs on the build server.
- **Going from a poor connection to a good one, nothing is stopped.**
  Each boat coordinator finishes what runs, reaches a handover point,
  and its machine is parked. Going the other way, time matters more.
- **The kit's machine (phones, the wiki in the game) carries on to the
  end of its queue**; the gameplay coordinator hands over at the end of
  A4 for the Beast and The King Below, Pelagic's at stop 1.
- **A hosted game with a newer playable build is hosted at once.** The
  browser check runs beside it, not before it. Done the same hour for
  The King Below (`b5251c643`, pin on `main` at `eb51eba4d`).

### 5.62 Only Skating: a trick of each kind in the starter, a lot more trick cards, strong artifacts, his multiplier; the newest builds hosted (2026-12-20)

> build status? I'd like to get some of the updates hosted

> Oh not reaching the secret ending is completely fine. You kind of have
> to know about the secret ending. I gave it very very specific criteria.
> There's no way that it would know unless it builds specifically for it.
> In order to make the secret ending viable, we're going to need a lot
> more cards that give you tricks.

> I actually think that, of the starter cards, we should have one that
> gives you each kind of trick. We could pull out two, maybe we pull out
> two blocks and two attacks (ollies), and we replace them with an ollie
> that flips and an ollie that spins (or the basic flip and spin cards).
> Then we pull out two defends and we replace them with the grind one and
> the hands one.

> Or maybe it's a 3-attack, 1-defend. IDK.

> I still want to play it. I want to play the latest builds of all of the
> games. I want to see what's all ready. Go ahead and land something
> that's ready and then start on the new asks. My point is that only
> skating also needs more powerful artifacts in general so it needs
> artifacts and cards that are synergistic for the different types of
> tricks as well.

> So you know how there's one that gives you an extra spin when you
> already play one spin? That one could just be, say, give you a second
> trick, give you a third copy of a trick when you play two in a turn
> (which would actually be very powerful when you are specifically going
> for that secret ending).
> The thing with the secret ending is that it basically requires a very
> specific playstyle and we should build it like you're going to have to
> get lucky to get that secret ending successfully.
> This is kind of a design decision as well. In terms of multiplier what
> I want to do is that you add 0.25 for each baseline trick and then you
> actually add a 0.5:
> - If you have two tricks you add 0.5.
> - If you have three tricks you add 1.
> - If you have all four tricks you add 2.
> You're actually able to get some fairly hefty multipliers that way.

> This is on top of the trick multipliers themselves.

> How long? Give me the status of each game because I want to play. I
> want to see what's been updated significantly and play it on
> discordwell.com.

Said between about 16:20 and 16:30 UTC, to the report that Only Skating's
mechanic stage had closed and that no simulated run reached the secret
ending. Rows LN659 to LN666.

- **The secret ending is built for, and needs luck.** No whole-run player
  reaching it is no fault; it is measured with a player who builds for
  it, and is rare even then (LN659, LN664).
- **A lot more cards that give tricks** (LN660), **stronger artifacts, and
  artifacts and cards that work with each kind of trick** (LN662).
- **The starter deck holds a card of each kind of trick**, in place of
  four plain attacks and blocks. Which four leave is open: he gave two
  splits and "IDK" (LN661).
- **The multiplier**: 0.25 for each trick, and on top 0.5 for two kinds
  of trick in the line, 1 for three, 2 for all four, all of it on top of
  each trick's own multiplier (LN665, LN666). "Two, three, all four
  tricks" is read as kinds, four being the count of kinds.
- **An example of a piece**: two of a trick in a turn gives a third copy
  (LN663).
- **Every game's newest build goes on the site.** The standing yes of
  5.61 is said again and wider: he wants to play what changed, hosted.

### 5.63 Her Mark is renamed Harrow, 1931; its ten-year gap confuses (2026-12-20)

> Can you give me some renaming suggestions for Her Mark? I don't think
> it's a bad title but it doesn't quite land right IMO

> Honestly, let's do: Harrow, 1931
> we should also make the time consistent. IMO a random ten year timeskip
> is confusing. We could also make it Harrow, 1921--which era suits a
> noir detective story better?

Said about 16:45 and 16:55 UTC. The second answers a list of suggested
titles.

- **The title is "Harrow, 1931".** The id, the address and the saves stay.
  The shelf description no longer opens on the town and year.
- **The time is made consistent.** The story's backstory is ten years
  before the play (the note of October 1921, the play in 1931), and he
  finds the gap confusing. The session answered that 1931 suits the
  story better than 1921; how the gap is told is still to settle with him.

> agreed on the rename.
>
> lol I completely missed the 1921 backstory!

Said about 17:05 UTC, after the session explained what the ten years
carry (Augie witnessed the note that put Dot on account at nine).

- **The hook did not reach him.** He has played the game many times and
  never took in that the detective witnessed the note. It is told in four
  intro panels of about eleven words each, shown once a profile. A story's
  hook is told where a returning player meets it again, in plain words,
  and a reading of the story by someone who only played it is the check.
- The gap stays and is said in words; 1931 is the one year the game
  speaks in.

### 5.64 The King Below is renamed DELVE; the mountain is Slop Mountain; he skips story (2026-12-20)

> Honestly this might just be me on the story; like many roguelike
> players I kinda skip through it to get straight to the gameplay.
> yes agreed.
> I would like to rename King Below to DELVE! The mountain can be named
> "Slop Mountain"

Said about 17:40 UTC, to the plan for Harrow, 1931's backstory (5.63).

- **Many players skip story to reach the play, he among them.** A hook
  cannot rest on being read. What a run needs the player to know is said
  in a line he cannot miss, and nothing is added for him to click through.
  The plan of 5.63 is agreed.
- **The King Below's title is DELVE.** The exclamation mark is read as his
  sentence's; he has been asked. The id, the address and the saves stay.
- **The mountain is named Slop Mountain.**
- The rename is the gameplay coordinator's on boat (its ADDENDUM-18), on
  the hosted line first with every hosted build's saves carried.

### 5.65 No test for spoken dates; the Beast's new build hosted; the title is Delve! (2026-12-20)

> okay I don't think we need a test for spoken line dates; this seems a
> bit like unproductive harness creep. Anyhow, can we get the new builds
> for Everybody Back In
>
> Let's compromise and make the title "Delve!" I will probably change it
> a couple more times :-/

Said about 17:50 UTC.

- **A wording decision gets its one source and at most one small test on
  it.** A scan of a pack's words for a style rule is harness creep. Tests
  for a class stay for real bugs.
- **Everybody Back In's trunk build is hosted on his word** (`2fed09d51`,
  pin on `main` at `38ad1ac83`).
- **The title is "Delve!"**, and may change again: it lives in one place.

### 5.66 The site keeps the latest stable build; higher gear on the build server and boat (2026-12-20)

> Saves I'm not concerned about! New story is fine!

> and status on Last Train? We really should keep the site updated to
> the latest stable build!

> to kick it into higher gear, check the remote build server; use a boat
> machine (you can coordinate the working agents) if that's full too!
> Polish on the card games can wait for a bit

Said between about 17:58 and 18:10 UTC.

- **The site always carries each game's latest stable build.** A build
  whose own loop passed and that plays is pinned and deployed without
  being asked for; the browser check runs beside it.
- **Old saves need not carry**, and a rewritten story is no reason to
  hold a build. A refused save says so in plain words.
- **Heavy work goes to the build server, and to boat when that is full.**
  The Mac coordinates. The gameplay coordinator's handover is set aside
  and it carries on with the next stages (its ADDENDUM-20).
- **The card games' wave 6 waits.**
- Hosted the same hour: Harrow, 1931 (`f116bd26b`), Last Train
  (`04f9db839`), Everybody Back In (`2fed09d51`), The King Below
  (`0418b3dd1`).

### 5.67 Harrow's missing pictures are generated; Last Train leaves its first stop; Nano Banana asked about (2026-12-20)

> yes, please generate the missing pictures!

> Last Train can continue

> hmm can we drive Google Nano Banana for this?

> well I have a Google Ultra AI plan

Said between about 18:30 and 18:45 UTC.

- **Harrow, 1931's missing pictures are generated** (about 114 the hosted
  build draws and its art folder lacks).
- **Last Train leaves stop 1** with its one question on its default.
- **He asks whether Google's image model can make the pictures, on his
  Google plan.** Until now every picture came through `codex_image.py`
  on his ChatGPT plan; whether a second route is added is his to decide
  after a trial.

### 5.68 Pictures stay with Codex; the Beast's scry card locked his game; scry is common code (2026-12-20)

> Fine let's do codex for pictures. One minor thing with Beast: the card
> with scry mechanic doesn't work and instead soft-locked my game, at
> least AFAIK. Scry is something that is shared across many
> deckbuilders; we should have common code for "show the next X cards
> and let you sort them"

Said about 20:05 UTC, after the trial of Google's image model (two of
three pictures made, darker and flatter than the game's, four of six
sends refused).

- **Pictures stay on the Codex route.** Its sign-in on the Mac had
  expired; it is his to renew.
- **A bug he hit**: Sneak Peek (look at the next 3 cards, draw 1) locked
  the hosted Beast. Fixed at its root with a test for the class: the
  engine waits on a choice a game's screen cannot answer.
- **Scry is common code for every game**: show the next X cards and let
  the player sort them, in core and in the shared client.

### 5.69 The Beast's bosses become the Grey Man, O-5 and the Doorman; SCP-3125 is an optional story boss; elites are famous SCPs (2026-12-21)

> Okay so I'd like some updates to the ending of Everybody Back In; we're
> also going to need a codex graphics pass--too many of the enemies are
> the generic monster guy (maybe that's being worked on).
>
> First, story and some endgame gameplay. The Act 3 boss should be the
> Doorman (instead of the Porter, make him look like the Doorman from
> Deadlock); he will unlock himself from his cage the turn after you lock
> him in (initial fight is only the Doorman so there are no adds); his
> second form becomes more shoggoth-like. has more health & is more
> dangerous and summons enemies but once you lock him in a second time
> that's it. When he first escapes he says "I am the key and guardian of
> the gate. Past, present, future, all are one in me." and changes form.
>
> The final boss is SCP 3125; he's optional (you can choose whether or not
> to enter the containment area). He's significantly harder than the
> original Act 3 final boss.
>
> He also has an antimemetic field that makes you discard a card from your
> hand at random when you play one (he's supposed to be tricky I don't
> want him to be unbeatable especially if you've planned for it).
>
> And I'd like it to be a bit of a story boss; you'll have to change the
> story around it. one thought was that the girl (name her Jean, BTW)
> enters with you. Once you beat 3125 the first time, the antimemetic
> field drops and there's a cutscene where Jean enters. Because 3125 is a
> vast spider-like extradimensional being, one you put part of it in a
> cage that's not the whole thing. Turn 1 (cutscene right after you end
> turn and lock phase 1 of 3125 away): she gets to a computer and you see
> "claude --dangerously-skip-permissions <the commands to start in
> ultracode & fast mode>"
> T2 "Big floofy Claude! My friend is fighting an extradimensional entity
> whose essence is somehow antithetical..." You say "It doesn't like."
> "And it sure doesn't subscribe."
> your state is reset so you get a turn to prepare yourself. It shows a
> portal; the tooltip says that "something will rip through the fabric of
> reality next turn"
> T3-7 are combat turns; you have to survive 5 turns with a spider entity
> appearing at the beginning of each turn.
> T3: on the terminal you see the claude code logo. Use one of the claude
> action verbs. From the computer "Doing a workspace survey. Wow. I'm sure
> glad I'm a next-token predictor and not you right now."
> T4: "<another claude action verb onscreen> Investigating the formal
> properties of 3125. Approximately 20% complete.
> T5: "<new action verb> SCP-3125 is exactly what it claims. You shouldn't
> be alive right now. 40% complete
> (end T5 cutscene Beast: "this thing is more scripted than a Dream
> manhunt." Jean (to claude): "stop being a retarded clanker and JUST RUN
> THE EVALS!"
> T6: "<again, new action> "Running adversarial evals in parallel. 60%
> complete"
> T7: "<new action> "Completing Lean formalization. 80% complete."
> On the same theme, I would like the Act 1 boss to be the Grey Man (also
> from there is no anti-memetics division). The Grey Man also has the
> anti-memetic field property, but weaker (you discard a card randomly for
> every other card you play). He can behave similarly to the current boss;
> the current Act 1 doesn't really have an identity IMO. The Act 2 boss is
> still the site director but is renamed O-5
>
> The elites really should be famous/popular SCPs! Why am I fighting some
> rando when I could be fighting SCP-173 or 682! Obviously these should
> scale in power; you're probably not taking on 682 in Act 1!
>
>
>
> I want to make it so that, when SCPs break out of the cage, their attack
> is attenuated by the # of bars (so they're breaking bars rather than
> directly attacking you). When SCP 3125 is contained he doesn't attack
> and he doesn't gain aggro.

Said about 02:35 UTC, of Everybody Back In. His words whole are in
`hd-scratch/owner/2026-12-21-beast-endgame-bosses-scps.md` on the Mac.
Lines he gives in quotes are exact wording: they are kept as written,
each marked in the code with a dated comment.

- **Act 1's boss is the Grey Man** (There Is No Antimemetics Division).
  He acts much as the Counting Man does now, with a weaker antimemetic
  field: every second card played discards a card from the hand at
  random.
- **Act 2's boss stays the site director, renamed O-5.**
- **Act 3's boss is the Doorman**, who takes the Porter's place and
  looks like the Doorman of Deadlock. He fights alone. The turn after
  he is locked in he unlocks himself, says his line and changes to a
  shoggoth-like second form with more health, more danger and summoned
  things. The second lock ends the fight.
- **SCP-3125 is the final boss and is optional**: the player chooses
  whether to enter the containment area. It is much harder than the
  old last fight. Its antimemetic field discards a card at random each
  time a card is played: tricky, and beatable by a deck built for it.
  Contained, it does not attack and gains no aggro.
- **3125 is a story boss.** The girl is named Jean and enters with him.
  Locking its first part away drops the field; Jean reaches a computer
  and starts Claude; his state is reset for one turn to prepare beside
  a portal; then he survives five turns, a spider entity arriving at
  the start of each, while the terminal counts 20, 40, 60, 80 percent
  in the lines he wrote.
- **Elites are famous SCPs**, scaled by act (173 early, 682 late).
- **A thing breaking out of the cage breaks bars**: its attack is cut
  by the number of bars, so it does not strike him directly.
- **A Codex graphics pass**: too many enemies are the generic monster.
  Part answered already: the build hosted this hour gives every enemy
  a 3D figure of its own. The new bosses and elites need theirs.

### 5.70 How the SCP-3125 fight ends (2026-12-21)

> sorry I wasn't done quite yet. The enemies stop spawning at the
> beginning of T7; you don't see a new portal. Once you survive the end
> of turn a cutscene plays
>
> "Claude Desktop is requesting permission to access your camera
> (Reason: distribution of formal proof that SCP-3125 is a little
> bitch) Jean's finger on enter."
> T8 you can do whatever; the actions of any remaining spiders change to
> "Derealizing" with an icon (they no longer attack and instead vanish
> end of turn, if you haven't locked them up first)

Said about 02:48 UTC, completing 5.69. The quoted lines are exact
wording.

- **No spider arrives on T7** and no new portal shows, so four arrive
  in all (T3 to T6).
- **Surviving the end of T7 plays the closing cutscene**: Claude Desktop
  asks for the camera with the reason he wrote, and Jean's finger is on
  enter. This replaces the close the story stage was to write.
- **T8 is a free turn.** Each spider left shows "Derealizing" with an
  icon as its action, does not attack, and vanishes at the end of the
  turn unless he locks it up first.

### 5.71 A breakout destroys at most its attack in bars; a partial contain is sometimes the right play (2026-12-21)

> also if an enemy breaks out then they only destroy at most the # of
> bars that their attack would do. I want to make the partial contain be
> *occasionally* strategic.

Said about 02:50 UTC, completing the cage rule of 5.69.

- **A thing breaking out destroys at most as many bars as its attack.**
  Bars beyond that stand. Its attack is cut by the bars it breaks
  (5.69), so only what is left over reaches him.
- **The aim**: putting up some bars without a full lock is sometimes
  the right play, not always and not never.

### 5.72 Five spiders, and 3125's theme of five (2026-12-21)

> a spider appears on T7, so 5 spiders in total (scp 3125 has a '5'
> theme going so we should try to continue that!)

Said about 02:56 UTC. It corrects the reading under 5.70, which counted
four.

- **Five spiders arrive, one at the start of each of T3 to T7.** What
  stops at T7 is the portal: none shows, because nothing comes on T8.
- **SCP-3125 keeps a theme of five**: five turns, five spiders, and the
  same number wherever its fight needs a count.

### 5.73 The Beast's balance from his own runs: draw is strong with no energy; the starter's calm is strong (2026-12-21)

> oh and while you're doing all that go ahead and start a workflow to
> look at my gameplay traces and think about balance.
>
> card draw is stronger than usual because there's no energy; when I
> finally started winning I got a lot more aggressive about drawing
>
> the "calm creatures in cage" as part of the initial defends may be a
> bit strong; maybe it should be a weaker calming. Trying to get enemies
> to the point where they break but aren't terrified seems like an okay
> mechanic to make players use. As of now, since they can play in order
> you usually want to save a calming card, probably a defend, until the
> end of the turn.
>
> so if you want to do the "big damage and calm" you have to actually
> find the calming cards

Said about 02:52 and 02:55 UTC, after winning runs on the hosted build.

- **His runs are read for balance** by a workflow on the Mac; its paper
  goes to the Beast's tuning stage.
- **Card draw is worth more here than in a game with energy**, since a
  drawn card is always playable. Draw cards are priced for that.
- **The starter Defend's calm may be too strong.** A weaker calm on the
  starter makes "big fright, then calm" a build the player finds cards
  for, not something every deck does from its first hand.
- **Breaking a thing without terrifying it is a state worth playing
  for.** Today the answer is always the same: keep a calm card, usually
  a Defend, for the end of the turn.

### 5.74 The spiders' numbers, in fives (2026-12-21)

> maybe each spider has 125 health, does 25 damage (increasing by 5 each
> tick), and has 55 anomaly cage strength?

Said about 02:57 UTC. An example ("maybe"): the fives are the point,
the sizes are tuned on Hard.

- **Each spider**: 125 health, an attack of 25 that grows by 5 each
  turn, and 55 to cage.

### 5.75 Ruth stays Ruth (2026-12-21)

> actually let's keep Ruth as Ruth. I don't need her to be Jean

Said about 03:12 UTC. It takes back the rename in 5.69.

- **The girl keeps her name, Ruth.** Where his script of the SCP-3125
  fight says Jean, the game says Ruth; every other word of it stands.

### 5.76 The Beast's elites: one before the midpoint, two after (2026-12-21)

> so in the Beast let's have one elite before the midpoint choke, maybe
> like 1-2 steps before, then 2 after

Said about 04:05 UTC.

- **Each act's map places one elite one or two steps before the
  midpoint**, where every path meets, **and two after it.**

### 5.77 Pelagic is hosted; the Beast's loudness reads two ways and its upgrades are weak (2026-12-21)

> okay very nice; go ahead and deploy pelagic I'm excited to play it!
>
> also for Beast: Something I noticed is, I guess, inconsistency in
> loudness. It's like sometimes loudness is a good thing, sometimes it
> isn't. Sometimes you want to play cards and you don't want to put people
> in the pen. I guess it's fine that loud cards get louder and soft cards
> get softer but it does seem somewhat weak to have that be an upgrade.
> Generally for card upgrades, I like it to be something that affects a
> multiple. Something like Live Stream that gives +1 hype--yeah, giving +2
> hype would be a bit powerful You're already giving three card upgrades
> but at the same time, an upgrade where the card has a primary effect and
> a secondary one, like it deals some damage, and then the upgrade just
> bumps that a bit isn't very exciting

Said about 04:10 UTC, after playing Pelagic's first-stop build on the
Mac.

- **Pelagic goes on the site**: his yes to its first hosting.
- **Loudness in the Beast reads two ways.** Sometimes loud is good and
  sometimes it is not, and sometimes he wants to play cards without
  putting a thing in the pen. The player should be able to tell which,
  before playing the card.
- **"Louder" or "softer" is a weak upgrade.** Loud cards growing louder
  and soft ones softer is fine as a rule; as the whole of an upgrade it
  is not worth taking.
- **An upgrade should change something that multiplies**: what the
  card's effect is counted by, not a small bump to a side number.
  Live Stream's +1 Hype is his example of the kind (+2 would be strong).
  A card with a main effect and a second one, whose upgrade only nudges
  one of them, is not exciting.
- **Ours**: an upgrade is judged by whether a player wants
  it, not by whether a number went up.

### 5.78 His play is compared with the strongest test players (2026-12-21)

Said about 08:33 UTC, after he played the hosted Pelagic (eleven starts,
none won) and asked what the test player does that he does not:

> oh we should be comparing vs. the strongest test players

Read as:

- **For every game**: when his runs are set beside a test player's
  from the same starts, the test player is the strongest the build
  has, not a lower rung. The play reading (`yard balance`) and the
  stop page's "Your play" use that player.
- Where a build has more than one strong player, the reading names
  which one played, in words, so two win rates are never quoted as if
  one player made both.

### 5.79 Early risk is what makes a deck strong enough for Act 3 (2026-12-21)

Said about 10:18 UTC, correcting the coordinator's reading of his Pelagic
runs (that the winning line was to take no card, never upgrade and
avoid Hard fights, and that this was the game's fault alone):

> this isn't entirely true. Generally the way that these games play out
> is that, if you *don't* take some risks early on, you end up with a
> deck that's just a bit too weak by act 3

Read as:

- **Ours**: the shape to tune toward is that a run which
  takes no risk early (no cards, no upgrades, no Hard fights) arrives
  in Act 3 a bit too weak, and a run that takes every risk dies early.
  The line between them, some risk taken early and paid for, is the
  one that should win most.
- A test player that wins by taking nothing is not proof that taking
  nothing is best. Read where it loses: Pelagic's card-skipping player
  lost a third of its runs, all of them in Act 3.
- No reading may say a risk is wrong until a player that takes it well
  has been measured. A drafter that does not know the game's cards
  measures bad drafting, not drafting.

### 5.80 Really good player agents, from MTG strategy carried to deckbuilders (2026-12-21)

Said about 11:39 UTC, after a day in which the test players of three
games each missed what he found by playing (draw in the Beast, healing
and measured risk in Pelagic, scry in Harrow):

> okay can you look into MTG strategy and how this translates to
> general roguelike deckbuilder strategy? I want to have really good
> player agents here

Read as:

- **A harness goal**: the sim's players are to be really good, by the
  standard of a strong human, in every game the harness builds, not
  fitted to one game's card names.
- The way in is strategy theory: what Magic's players know (card
  advantage, tempo, curve and land counts, who is the beatdown, life
  as a resource, drafting a deck and not cards), carried to roguelike
  deckbuilders (what to take and skip, when to thin, when to heal or
  upgrade, which fights to pick, early risk for late strength, 5.79).
- The research ends in agents built and measured, not in a paper
  alone. A player is good when it finds what he finds (5.73, 5.78).

### 5.81 Take or skip: a card is worth what it is worth in this deck, at this point of the run (2026-12-21)

Said about 15:30 and 15:38 UTC, in two messages, after the first
screen of the player-agents paper (5.80):

> Yeah the thing is, knowing when to take a card is actually kind of a
> difficult question in deck builder because smaller decks are
> generally stronger because they are more consistent (especially
> something that's mono-dependent, like Pelagic). I am not sure what
> the best way is. Maybe you can research but this needs to be
> something that the harness players can do. How do you calculate,
> say, the value of having something that is situationally correct in
> that moment?

> Because in Plagiac there are Gulp decks and there are Shoals decks.
> If you've already built a Gulp deck and then you get offered an
> amazing Shoals card, if you're early in the game and you haven't
> gone all in on Gulp, then maybe you go Shoals. But if you're
> mid-game and you've already committed, then that might not be worth
> it even if in the abstract you'd value it very highly!

Read as:

- **A harness goal for the test players**, part of 5.80: a player
  must be able to work out a card's worth for the deck it holds and
  the point of the run it is at, not from a fixed rating. The method
  has to be one the sim's players can run, in every game.
- Three things the worth depends on, in his words: a smaller deck is
  more consistent, and most of all where the deck leans on one
  resource (Pelagic's sources); the build the deck has already
  committed to (Gulp or Shoals); and how much of the run is left to
  change course in. Early and uncommitted, a strong card of another
  build can be worth turning for. Mid-run and committed, it may not
  be, however good it is in the abstract.
- He is not sure of the best way and asks for research. The answer
  is a calculation built into the players and measured, not a paper
  alone (5.80). Gulp and Shoals are his example; the class is any
  game's builds (5.3, 5.59).

### 5.82 Pelagic: he does not see why Bold is there (2026-12-21)

Said about 16:10 UTC, with the game's own rules panel pasted:

> for pelagic, I don't quite understand the motivation behind the
> design of the Bold mechanic.

The panel's text he pasted: "Bold. A turn that costs the hunter no
health, while a follower of yours that could strike did not eat, makes
it bolder: its strikes grow by one more each time, and go Through."

Read as:

- **A complaint about Pelagic's rule, and a class**: a rule whose
  reason the player cannot see from play reads as arbitrary. Bold was
  built to stop a wait (5.33: no safe place to wait), fires on three
  conditions at once, and no card makes, reads or pays it. A rule that
  only punishes, and that no card touches, is a tax and not a mechanic
  (5.53, 5.59: a previewed penalty must be a priced choice; a count
  must be explainable after play).
- He asked why, not for a change. The answer given him names the
  reason and what could replace it; a change waits for his word.

### 5.83 Pelagic: a keyword is never spelled out beside itself; one wording for one group; what a meeting gives (2026-12-21)

Said about 16:35 UTC:

> Also yeah I get that synergy with Gulp is important but we need to
> not have Gulp the keyword and then a mechanic that does exactly the
> same thing, but spelled out explicitly.

> the text on Barreleye "when three or more shoal followers strike"
> and the text on lantern shark "your other shoal strikers" is
> inconsistent; IMO it makes some sense for both to have the shoal
> keyword as well (though you will have to balance combat power around
> that). At least lantern shark should have it because its ability is
> so similar to the keyword!

> with the events where they say "we'll meet you at the whale" what
> actually happens in those?

Read as:

- **Ours** (one word, one meaning, 5.50): where a
  game has a keyword, nothing else in it does that keyword's job in
  spelled-out words. It gives the keyword, or it does something
  different and its words show the difference.
- **One wording for one group.** "Shoal followers strike" and "Shoal
  strikers" are one group said two ways; a game says a group one way
  everywhere.
- **Pelagic, asked for**: Lantern Shark has Shoal; Barreleye has it
  too unless measuring says otherwise; their numbers are balanced
  again for it (his example names the cards, the class is a payoff
  that is not of the build it pays).
- **A question that is a finding**: he could not tell from the stop
  what "meet you at the whale" gives. A way's page must say what it
  gives in the game's terms (a story hook cannot rest on being read,
  5.64).

### 5.84 Pelagic: Bold is removed; Hollow Stone gives the keyword; a wiki page for a base mechanic explains it in plain words and answers the nits (2026-12-21)

Said about 16:55 UTC, in answer to 5.82's and 5.83's replies:

> okay honestly that's fine; I just haven't made it to the whale yet
> so I don't know the mechanic.

> Yeah that's bad design that you explicitly have a keyword and are
> replicating it without using it. hollow stone is already strong IMO.
> I would say "All followers gain Gulp 2." and we can exclude it
> specifically from the ray. Or, you know, just leave it

> I get bold but IMO this is a bit of a failure; if you have a fish
> that's strong enough to tank hunter hits then you've on your way
> towards winning it's just the player being overly cautious and not
> closing out the bout. Maybe after N turns fish start scaling? My
> main complaints are that the description is confusing, though I did
> figure it out, and there's a whole extra mechanic (octopus bite)
> that had to be added to deal with the frustration when the enemy's
> adds are shielding and you can be as aggro as you like they're still
> getting it. Bold is also extremely punishing if they get it, because
> their hits are then persistently penetrating.

> IMO remove it enitrely.

> There is one feature that you did very well here: the wiki with
> hotlinks!

> Some of the wiki elements need writing! Like gulp; when you're
> looking at a base mechanic it should explain what it does without
> keywords; you got into a bit of recursive definition. Something like
> "Eats up to N food while attacking or guarding, before damage is
> calculated.

> (Is this synergistic with eat? Like if I have gulp 2 and there's 4
> food can I eat to get all of it? Does waiting trigger gulp? These
> are the kinds of nits that players will care about and that the wiki
> is kinda intended for)

Read as:

- **The whale's meetings stand as they are.** 5.83's last point is
  withdrawn: he had not reached the whale; nothing is built for it.
- **Pelagic: Bold is removed entirely.** His reasons name a class: a
  rule that punishes a player who is winning slowly, whose words
  confuse, that needs a second mechanic (Maren's Bite) to soften it,
  and whose penalty lasts the fight, is a failure even when it is
  understood. What takes its place is mine to find and measure; his
  spitball is that after N turns the hunt starts to scale. No safe
  place to wait (5.33) still holds. Whether the Bite stays without
  Bold is decided by measurement, and said to him.
- **Hollow Stone**: "All followers gain Gulp 2." (his wording, or
  leave it; leaving it would keep the fault he names, so it is
  changed). "The ray" is read as the Pelican Eel, whose bonus reads
  Gulp: the Stone's Gulp may be kept out of the Eel's count if the
  pair measures as too strong. The eat-now trick clause is the same
  fault. The rule is 5.83's.
- **A keep, for every game**: the wiki with links from every term is
  done well.
- **Ours, for a wiki**: the page of a base mechanic says
  what it does in plain words, with no other keyword standing in for
  the explanation and no definition that leads back to itself; and it
  answers the questions a player will have about how it meets the
  other mechanics (his: does Gulp stack with Eat; does waiting
  trigger it). His sentence for Gulp is an example of the style; the
  page says what the engine does.

### 5.85 Pelagic: ink is weak and must never be used for the player; the draw favours tiny decks; Hollow Stone's two halves (2026-12-21)

Said about 17:20 UTC, a design session he asked to be taken in
parallel:

> Okay that actually makes sense with hollow stone. We could do
> something where it's basically just Gulp 2 for defenders. You could
> say "All followers Gulp 2 when defending." Or split it into two
> artifacts "All followers gain Gulp 2" and "Gulp triggers on any
> action, not only attacking (attackers eat first)"

> Keep gulp as-is.

> How frequently do the test players use Maren's bite? Right now IMO
> it's almost always correct to bite when they would gain Bold if you
> can't disrupt them for cheaper.

> The logic is that it makes sense to give Marin some abilities
> because the main threat is the other hunter and they're primarily
> attacking you, less through their secondaries. Right now ink is kind
> of unsatisfying; it costs HP and your draw to save you some HP.

> IMO maybe it should be stronger, like halving incoming damage to all
> of your units or stopping it entirely (IMO the first ink should be
> completely invincible; taking unavoidable T1 damage feels bad).
> Maybe it only costs your draw every other turn. Forcibly inking on
> the first turn is frustrating because I don't get that second turn
> draw, even though I know the game is balanced around it. It's still
> unpleasant as a player (if I simply didn't get a T2 draw that would
> still be annoying but this is extra annoying because it's a player
> ability; it's like the game is choosing for me instead of doing
> things to me). Kinda unrelated but Whispering Earring is fine in
> STS2 *because* you can decide whether or not to take it and it's
> only that one instance. In game design as with many other things
> every rule has an exception but you need to understand the rule
> before you break it!

> Some other thoughts; this is turning into a long design session so
> go ahead and take some of these in parallel. The large initial hand
> + 1-card draw IMO *really* favors tiny decks, even more than usual.
> Mana screw (and mana flood) aren't fun in MTG. We can kind of force
> this by fixing the player's draw, and "mulliganing" for them when
> this happens. Or, if we want to keep the 1-card, we always show them
> the next 3 cards and then let them pick one.

Read as:

- **Ours: the game never uses a player's ability
  for the player.** The game may do things to the player (a hit, a
  lost draw); it does not make a choice that is the player's. A
  forced use of the player's own ability reads as the game choosing
  for him. Something that plays itself is fine only where the player
  chose to take it and it is one thing (his example: a relic taken by
  choice).
- **Pelagic, ink**: too weak for its price ("costs HP and your draw
  to save you some HP"). Asked for: stronger (halve what reaches all
  her side, or stop it; the first ink of a fight stops everything),
  a lighter bill (his spitball: the draw only every other time), and
  no forced first ink. Unavoidable damage on the first turn feels
  bad. Numbers and form are mine, measured (5.1).
- **Maren keeps abilities of her own**: the hunter is the threat and
  it attacks her, so abilities on her make sense. The Bite's fault
  was that with Bold it was almost always right, which is no choice.
- **Pelagic, the draw**: a large opening hand with one card a turn
  favours tiny decks more than usual, and source screw and flood are
  not fun. Two ways he offers: fix the draw (the game smooths it and
  redraws a bad hand for the player), or keep one card a turn and
  show the next three to pick one from. Mine to measure and choose.
- **Hollow Stone**: Gulp itself stays as it is (on a strike). The
  Stone is either "Gulp 2 when defending" for all, or two keepsakes:
  all followers gain Gulp 2; and Gulp triggers on any act, strikers
  eating first.

### 5.86 Pelagic: the eating words may need one vocabulary (2026-12-21)

Said about 17:45 UTC, after 5.85's "Keep gulp as-is":

> or maybe we need to kinda refactor it, because there are a lot of
> "when it lives through the hunt" Gulp cards!

Read as:

- Gulp on a strike is one of several ways a follower eats without
  resting: some eat when they live through the hunt's turn, a trick
  makes one eat now, the Hollow Stone made guards eat. Each is said
  in its own spelled-out words today. He leaves open whether Gulp
  stays as it is or the family is refactored into one vocabulary
  (a keyword for each time of eating, or one keyword with its time
  named). Mine to design, with 5.83's rule: one job, one word.

### 5.87 An undo the player can find, and exact combat numbers before he commits (2026-12-21)

Said about 18:25 UTC, in the Pelagic design session:

> also, undo button! IMO these sorts of games are bretter when they
> give precise combat calculations and let you undo, since a lot of
> people will be playing it as a beginner

Read as:

- **A finding about Pelagic**: it has an undo (a small unlabelled
  arrow at the stage's top left, and Ctrl+Z) and he asked for one, so
  he did not see it. A control a player has to be told about is not
  there.
- **A rule for every game**, sharpening 5.21 (a laid card that can be
  lifted needed no button there): a game where a turn is planned
  before it is committed shows an undo where the player is looking,
  named as what it is, that takes back every step that showed nothing
  hidden; when it cannot, it says why.
- **Exact combat numbers before the commit** (5.50's preview equal to
  the fight, said again for beginners): everything the end of the
  turn will do that the game already knows is on the screen before
  the player ends it: who hits whom for how much, who dies, what
  reaches him, what each side will be left with.

### 5.88 Pelagic's fight is hard to work and to read: positions and lanes; a detailed overlay on demand; foes that break their own numbers; the Beast's end turn (2026-12-21)

Said about 19:40 UTC ("some apply to the harness in general"):

> if we have a detailed combat overlay, there should be a toggle for
> it or you have to hover over to see what exactly will happen. For a
> game like this, a detailed combat overlay option *is* valuable, in
> addition to the summary. In other games the defaults have been fine
> because they don't have complex battle math.

> It took me a while to figure out how precisely to work the combat
> system; clicking the icons is annoying and the green lines don't
> display well against the background. I'd like that redone so it
> isn't incredibly jarring.

> Maybe something where combat is based around positioning? Like they
> position their attackers in "lanes" opposite your octopus and you
> move *your* fish to the zone where you want them. So there's like an
> attack position (above the octopus) , a feed/grow/abilities position
> (below, on the seabed)), a wait position (behind the octopus)). Each
> attacking enemy creates a "lane" and you click & drag the fish you
> want defending into position to face those enemies, in order (they
> also will feed & attack in order. )

> There's also some weirdness where defensive enemies with health N
> act like they're N/N, but sometimes when they attack it's weaker.
> This makes some gameplay sense--giving one of those walkers enemies
> a couple of 5-damage-hitting isopods to start out would be brutal.
> The problem is that it breaks player expectations weirdly, and I'm
> trying to figure out how to make it feel intuitive.

> Maybe we just show for enemies that don't follow the rule that
> they're weaker on offense. So the 5HP isopods get a malus "Bottom
> Dweller X: do X less damage on the attack. For enemies that are
> *more* dangerous offensively, they get a "Frenzied" modifier. That
> way they can be a 5/5 defensively without overwhelming you on the
> offense.

> One thing with the combat order is I don't really understand how the
> enemy positions themselves on defense. Like, sometimes an enemy will
> act like a blocker even when they don't have the icon. Sometimes
> they'll, like, block half. I think it's fine with lanes if the
> computer player can allocate their defenders in response to your
> attackers, so you can see how they're laid out (and you can decide
> whether or not to commit the attack based on that), but if it isn't
> clear that the enemy is adjusting their defensive lines in response
> (again, "lane" drag & position system works well) then it needs to
> be explain what their algorithm is through icons & a wiki page
> explain the algorithm of who takes what hits.

> Okay that's a lot, so go ahead and coordinate it. Also pass to Codex
> that we don't need a "like and subscribe" constantly in the Beast
> UI; it's fine a thing with an arrow that's pointing to the "new run"
> button. The end-turn button should look like the next video symbol.

Read as:

- **A rule for every game**: a summary of the turn's outcome is
  always on the screen (5.87), and where the fight's arithmetic is
  complex the full working (who hits whom, in what order, for how
  much) is one toggle or a hover away, never forced on the board.
  Games with simple arithmetic keep their defaults.
- **Pelagic's fight is redone so it is not jarring**: giving orders
  by clicking icons, and the green lines, go. His own design, as
  spitballing (5.1): the board is positions. Each attacking foe makes
  a lane opposite Maren; her fish are dragged to where they act: an
  attack place above her, a place on the seabed below for feeding,
  growing and abilities, a place behind her to wait, and into a lane
  to guard against that foe. Things resolve in the order they stand.
- **Ours: a foe's numbers mean what the player's
  do, or the difference is named on the foe.** A foe that blocks as
  N/N and strikes for less carries a named modifier that says so (his
  examples: "Bottom Dweller X: X less damage on the attack";
  "Frenzied" for one more dangerous on the attack than its body).
- **Ours: what a foe will do in answer to the
  player is seen before the player commits, or its rule is taught.**
  Pelagic's foes block by a rule he could not read (a foe blocks
  without the icon; a block takes half). Best: the foes' guards are
  laid out on the board in answer to his attackers as he places them.
  Failing that: icons, and a wiki page that gives the rule for who
  takes which hit.
- **The Beast, to Codex**: "like and subscribe" is not shown all the
  time (it stood by the end-turn control since 5.35's LN27); an arrow
  to the New Run button is fine; the end-turn control looks like a
  video player's "next video" symbol.

### 5.89 For every game, a gate advises and never blocks; the current version is published (2026-12-21)

Said about 19:50 UTC to the session that builds another of his
games, naming this project, and written by him into his standing
instructions for every project the same hour. Relayed here by that
session; read from his instructions file, not heard directly:

> The gate should be advice. Gates in general for games (and this is
> for Civilis, this is for HYPERDRAFT) should be advisory unless
> there's, like a bug where half way through it just crashes so it's
> unplayable. I generally want to be able to playtest the current
> version and then it's good for builders to also have the current
> version so they can iterate off of it.

> My point is that the gating should be advisory, nonblocking.

His standing instructions now read: "For every game (dinopark,
Civilis, Hyperdraft and any other), a test gate advises and never
blocks. Publish the current version as soon as it builds and can be
played through, and put it on the main line so builders iterate from
it. Run the gate alongside and report what it found. Hold a build
back only for a crash or dead end that makes the game unplayable. A
game rule that a check enforces is a design default, not a law: do
not start a fix only to turn a check green. Nothing private is ever
published; that is not a gate."

Read as (it completes 5.46 and 5.47, said twice before):

- **No check holds a stage, a merge to the trunk or a hosting**,
  but one that finds the game cannot be played through: it crashes,
  or reaches a place with no way on. Every other finding is a list
  the next builder reads.
- **A stage's work lands on the trunk when it builds and plays**, and
  the hosted game moves to it then. The gate runs beside that and
  reports.
- **No fix round is opened to turn a check green.** A fix is opened
  for a thing a player would meet, by its weight to the player.
- What is private is never published: that stands apart from gates.

### 5.90 A pass over every game with the new model (2026-12-21)

Said about 20:28 UTC, as the coordinating session came back on a new
model (Opus 5.6):

> I'm going to go ahead and say normally I want you to resume from
> transcripts but because you're actually a significantly different
> model, the partially completed agents, you can forget that skill and
> just kick them off from scratch. We're going to be setting up a big
> workflow to do an Opus 5.6 pass over both Hyperdraft and both the
> card games and the roguelikes.

Read as:

- Agents stopped part way by the change of model start fresh, once;
  stages that had finished keep their results. Reviving from
  transcripts stays the rule otherwise.
- **A pass over every game**, the ten card games and the roguelikes:
  a fresh look at each (played, held against his words, read), one
  ranked plan, then the building, each game hosted as it plays (5.89).

### 5.91 Pelagic: fight screen B; power and toughness for every creature, the Magic way (2026-12-21)

Shown four drawn designs for the fight screen (two by Codex, two by
Opus) and told that an Isopod's plate read "5/5" because it showed
health now over full health, while its body is a 1/5, he said about
22:07 and 22:11 UTC:

> B is definitely the best! The question about the isopods is, if I'm
> attacking them with a 2/3, do they kill that creature? If they
> behave as a MTG 1/5 and that is the intended design then let's just
> do everything with power & toughness, full MTG!

> okay good! Then forget the stupid hacks I came up with to try and
> implement creatures that behave differently attacking v. defending
> and just do it the Magic way!

(Played in the engine for him: Bosun, a 2/3, strikes an Isopod that
blocks; it takes 2 of its 5, Bosun takes 1, both live, both are whole
as the next turn starts.)

Read as:

- **B is built**: lanes side to side. Her strikers open lanes toward
  the hunter; each foe's strike is a lane toward Maren; whoever stands
  in a lane blocks it; a kin that will block swims in while the fish
  is still in her hand; the full working on a toggle.
- **5.88's named modifiers (Bottom Dweller, Frenzied) are withdrawn.**
  No creature has other numbers on the attack than on the block.
  Every creature on both sides shows power and toughness in one form,
  and nothing else on the screen has that form. Health now over full
  health is for Maren and the hunter alone, as life totals.
- **"The Magic way" decides open questions of creature combat**: where
  the rules differ from Magic's without need, they go to Magic's. The
  one that confused him most (5.88: "sometimes an enemy will act like
  a blocker even when they don't have the icon") is that a kin which
  struck in the hunt's last turn may block now and strike again.
  Magic's rule is that a creature which attacked is tapped until its
  own next turn: so a kin that struck is turned and cannot block; any
  other may. Her fish live by that rule already (one act a turn).
- **Ours**: a fight that borrows a known game's form keeps
  that game's rules unless a difference is worth teaching, and then
  the difference is shown.

### 5.92 A mechanic is inferred from how things behave, without text; Pelagic's attack zone and interception lines (2026-12-21)

Said about 22:20 to 22:30 UTC, going on from 5.91:

> anyhow, all the kin should be below the hunter, *unless* they are
> defending it. Then they stand in front of the above-octpus-to-hunter
> "unblocked" area; as of now I simply attack and the defender gets to
> choose what to assign where so depending on how dynamically they're
> doing that I simply see a single box, I place my guys in the box,
> and the defenders move to block them. If I try to move them around
> or in front of each other the game will simply move them to where
> the defenders have decided they're going to be. I mean this will be
> all explained in wiki but maybe, like, instead of "lanes" we have an
> area where you put your attacking fish and the defenders draw lines
> to show their interception intent! Move the attacker around in the
> attack zone and the interception line stays.

> like I want to make the mechanic  something that a human will infer,
> without text, simply from how the visual elements work

> if you're in the bottom area and you have multiple options then
> maybe like when you drag your fish down you see two green buttons,
> e.g. one for "eat" and one for the food-creation ability

Read as:

- **Ours**: how a mechanic works is seen from how
  its pieces behave when they are touched, before any word is read.
  The test: cover every word on the screen, and a stranger still finds
  what each thing does. Words and the wiki are for the exact case.
- **Pelagic, on top of B (5.91)**: her side attacks from one open
  zone above Maren, no slots; a fish keeps the spot it is dropped on.
  The hunter stands level with the zone, all its kin below it. A kin
  that will defend swims up into the open water before the hunter and
  throws a line to the attacker it will intercept; the line follows
  that attacker wherever it is dragged in the zone, so the player
  learns that the choice is the defender's. An attacker nobody holds
  has a clear run. The hunt's own strikes still come as lanes at
  Maren.
- **A place that can mean two things asks with pictures**: a fish with
  more than one act on the seabed is met by a green button for each as
  it is dragged down.
- Behaviour is judged by playing it: he is given a toy to drag before
  the real screen is built.

### 5.93 Ramp up with Opus 5.6: a new space game, the harness looked at hard, every game improved (2026-12-22)

About 01:40 UTC, exactly as sent:

> I'm going to provide the same guidance I did to other agents. I want you to check the shared harness for how to do bot machines properly because I did buy a bunch of
>     bot credit. That doesn't mean being wasteful with it. In fact it means the opposite. I don't want to spend more but I do have a fuck, absolute fuck ton of tokens to spend. I want to really ramp up development and redevelopment work now that Opus 5.6 has come out.
>
> Specifically, I want you to create yet another roguelike from scratch. If the mac is loaded, do this on a boat (or several, rotating sandboxes if one isn't enough). Check the common harness). This one is going to be kind of inspired by Battlefleet Gothic--I want a position-based space combat game.
>
> We're going to need to use our harness lessons, but this will also have some new challenges! You're going to need figure out what's always available, how to balance movement actions w/ other actions, how to make positioning and movement worth investing in, how this will work with the enemies who (largely) should be moving as well. 
> There are a lot of gameplay / design decisions to make and I'm curious to see what you'll come up with. 
>
> Since you're a smarter model, it would also be worth another workflow to take a critical look at the common HYPERDRAFT harness tech. There's likely a bunch of stuff that has been built multiple times and can be cleaned up (yeah, every game should have its own identity but providing good defaults for, like, how to show your hand of cards or scry is good). It's also worth doing a super deep dive into my requests & gameplay plus  agentic transcripts. What do the agents need help with? We're not yet at the point where I can simply ask Claude to build a roguelike and come out with a perfectly balanced, Steam-ready game but we're close, and giving agents the right structure is important. Since most of the structure was *surprise surprise* generated with Claude it's 100% worth looking at and updating our existing harness elements that don't work very well!
>
> I have a lot of claude credit and I'd like you to start using the improved opus 5.6 model & harness on our existing roguelikes as well, in parallel. Be efficient about Boat; sandboxes are cattle not pets so launch them when you need the capacity and cull them when you don't. General rules for machine utilization still apply but we have the capacity for a massive quick build and I'd like to do this and a general improvement of the existing deckbuilder games (they're not roguelikes, but a lot of the design principles that I've laid out in these roguelike games still apply)
>
> That's a lot, but there's more (this is goign to be intense parallel workflows. 

Read as five pieces of work, side by side:

1. **A new roguelike from nothing: position-based space combat**, kind of
   inspired by Battlefleet Gothic. Its design must answer, in its own
   way: what a player can always do; how moving is paid for against
   everything else a turn can do; why investing in position and movement
   is worth it; how enemies, most of which move, are read and planned
   against. He is curious what we come up with: the design is ours, and
   he gets something to drag early. No name, character, design or look
   of that game or its makers is used.
2. **A hard look at the harness's code**: what was built more than once,
   made once, with good defaults a game can keep or replace (a hand of
   cards, a look at the top cards). A game keeps its own identity.
3. **A deep look at his requests, his play and the agents' transcripts**:
   what do the agents need help with? The structure was made by earlier
   models: what does not work well is changed.
4. **Opus 5.6 on every existing roguelike**, side by side.
5. **The card games improved in general**: not roguelikes, but the design
   rules he has laid down in the roguelikes hold there.

On machines: Boat by the shared guide. Machines are cattle: started when
the capacity is needed, ended when it is not. No further spending. Model
use is not what is scarce.

### 5.94 Cards that are not flat, and Pelagic made genuinely unique (2026-12-22)

The same message, going on. Parts marked as pasted are his own dictation:

> Here are a bunch of design requests for Pelagic:
>     Let me give you a description. One of the common issues with harness-built games is that the cards feel flat. What I mean by that is that there are Cards that are
>     basically multiple copies of things that take out the same design space. This is better in some games than others. Beast, for example, I think, did a fairly good job
>     of giving the cards distinctive identities and mechanics. Some mechanics obviously are stronger than others.
>
>     Every game has had some challenges. One of the challenges of Beast is that cards are free, sometimes causing more noise is an upgrade. And sometimes causing less
>   noise
>     is an upgrade. also card draw becomes incredibly good because it's free and the main limit on card draw's power in most card games is that you only have so much
>     energy. Pelagic A lot of the cards feel non-exciting. Magic is a game that is absolutely full of completely crazy game-changing abilities. Basically every card in Pelagic is French vanilla. Because you are building your deck from what you get rather than construction from all available cards, Maybe we could have a roguelike that has full magic complexity and crazy combinations; it is just that game designers have not been able to do that. I'd be interested in trying instead of simply being like, "We're at serviceable, let's shoot for good," being like, "We're going to do something that is genuinely unique and impressive." 
>
> But some of the Plagiat cards, they just feel too samey: no, like two snails, one mana difference, one hit point difference. This isn't necessarily well balanced and this isn't made for enticing gameplay. Cards should have sort of a distinctive role even if we're doing the basics. 
>
> [pasted by the owner]
> Not every card is... This can absolutely pop off by itself but it is like, "This enables this thing," or "This is your multi-hit guy." Or you have one multi-hit guy and then you have another that's dependent on how many times you drew a card this turn. Maybe you have another where it inflicts status effects or reflects status effects.
>
> You can have a lot of multi-hit cards that all have sort of a secondary purpose. This is where you kind of need more powerful things. The Ventworms is actually a great example of a changer card. Same for The Ray, the one that makes your gulp better. Both of those are super distinctive powerful cards.
>
> I guess that is literally what the harness described: rares do that. I think I'd be interested in trying something where it's not just rares. 
> [end of paste]
>
>  So rarefy more and complexify some of the baselines or add interactions on, unlike some of you, in the basic elements. 
>
> What's been a struggle for me learning it is that you're starting essentially at ground zero, you have to build your capacity up in a way that is less so for other games. In Spire as you go through the turns, you're deploying your powers but in Pelagic you can literally put down one mana a turn. I kind of want more capacity to do interesting decks in Pelagic.
>
> This is actually going to be sort of a comprehensive balance pass on New Pelagic. Right now it's tuned so basically nothing is more than 4 mana. 4 mana is the top, which is about right for something where you have no scaling mechanics because the thing is, you're drawing one card at a time. Your power curve: you basically scale up as you get more mana online and that allows you to get your fish online. Eventually you're kind of capped because you're just not drawing enough new fish. You've gotten your mana base up, you've played out your fish, and now you're just waiting on top-decking something.
>
> We also have capacity for doing spells or things with more, as magic has done much bigger "enter the battlefield" effects. Something where it's like bouncing your fish to trigger that multiple times. I guess balance is a thing because I don't know. This has become sort of long. I just ramble about pelagic and you turn it into action items. The thing that I've not really liked about the balance is that 
>
> [pasted by the owner]
> Your enemies are broadly starting at their full capacity and you have to ramp up.
>
> Now the way it's built, it kind of works because health becomes a resource. You just have to accept that you're going to be taking damage as you take fights. Even if it's unavoidable chip damage, it turns to zero. You just take hits, good draw or bad draw, until you can get your fish online.
>
> Because it is a Magic-like curve, your power scaling is different than Slay the Spire, where you play more powers as you go through your deck. Mostly you have energy, a hand of cards, and you see a whole new hand of cards so you get to cycle through your cards faster kind of. The thing with Magic is that you're kind of growing slowly. 
> [end of paste]
>
>  It turns out that low-mana cards become really important especially because your fish can also grow by eating. Getting a cheap fish out early versus your expensive fish out late: your cheap fish is sometimes just better.
>
> I suspect this is why the agents that played with the orig, without really adding cards, did well because your deck is sort of built for this early-game aggression. I don't know when I actually finally did well. I kind of built around that. At least I got some relics that made it so that I could be going early game. I didn't take a lot of expensive cards. And even the 4-mana cards are not, I guess. The worm that turns food into damage is a strat changer but, like, getting the gogglefish who lets you draw a card for having 3+ shoals fish is good but at that point by the way the game scaling goes you're probably in good shape. The big build-around pieces do help your builds but by the time you've gotten there you've come online enough to finish 90% of fights.
>
> I actually think it would be interesting to have a change as the acts go later Maybe when you finish Act One, you get a mana stone, which, in every fight, you can put down at your chosen color. When you finish Act Two, you get another one. Now you're basically starting with, instead of one mana in the first turn, two mana or three mana.
>
> The thing is that because you have such limited card draw, the consistency becomes even more important. You can have just a fast aggro deck and just never change. I guess my point is that if you're starting with a 2/2 for 2, then a 2/4 with a special ability for 4, or even a 2/5, is not necessarily better. Your starting cards are good because they're cheap. A starting spire deck sucks, explicitly encouraging you to add cards (even kinda mediocre damage cards early on because you need it and it's better than strikes and defends). Here the starter deck is solid aggro; your enemies start with their full capabilities online while you have to build up your mana pool. 
>
> Like all deckbuilders have this paradox; a small deck is generally better because consistency but it wouldn't be much of a deckbuilder if the play is to simply not build a deck! One option would be to allow you to, as long as you have a minimum size, remove & add non-mana cards from your active deck (maybe, like, for every 2 cards you own your min deck size is only 1 larger, or it's just you have to have at least a 20 card deck, or 10-20 non-mana-cards.  
>
> [pasted by the owner]
> okay you're going to take all this and this is going to be more of a philosophical... I don't even know how to put it in the game design doc but I think it's good to take a look at the harnesses and see what they're doing for (I want to say) strategic decision making.
>
> That would be something like: you have a build and this is, what build do you go for? You get an artifact: when do you change? What is something where you're like, "Okay this is a card I'm going to start building around," or, I don't know, I'm just doing a Pelagic Shoals Vent?
>
> I would say Shoals and Vent are kind of opposed mechanics in the sense that with Shoals you kind of have to go all in on it if it's going to work well. It becomes much better when you go all in on Shoals. There's not really synergy with something else. 
> [end of paste]
>
> [pasted by the owner]
> Gulp is something where it's good to have some of, which is fine. I'm sure there is a food creation strategy where you're just gulping it down.
>
> Their Vent: I've not played Vent because I'm a little bit scared to. Well not scared but it feels like it is something where, if it comes online hard, you just win with it. The problem is it does straight damage to the enemy but unless you get that one artifact it doesn't really do much for your board position.
>
> I don't know. I guess the Ventworm, he kind of expects that you're going to be making using other fish and tossing them. The thing is he's taking that food and he's turning it into raw damage. That is happening instead of it being used to grow your guys so there is still some trade-off with board position. 
> [end of paste]
>
>  I do find that. I guess the problem is I was worried that you'd end up in this position where you're able to burst somebody down but you just don't come online and can't quite chunk through their HP. 
>
> Eating food first becomes super important. It's funny. I don't know how I feel about this mechanic. It's interesting because it's actually nice to drop food because sometimes they will change their action to feed and if you get there first, it basically burns their action. It's almost like you can drop it intentionally so instead of doing a damaging attack, they just whiff. Now the problem is, when they get food, that's when they can kick you to the curb. 
>
> With through damage I actually would like to have some damage fall off. Maybe it loses 1 after 1 point, after that goes through the first fish, another 2 points after it goes through the second fish. Or maybe a fraction, I don't know. swarms already are pretty powerful And chump blocking is already really good. 
>
> I guess the thing that would be nice would be to not have the all-or-nothing dynamic Where it's like, "Are you blocking them or not?" I don't know. Could have a mixture of ranges of damage. Occasionally maybe they do some hits that are just heavier. They do some heavier hits, kind of weighted towards non-piercing, and lighter hits more likely to be piercing.

**For every game.** A card has a job no other card has. Two cards that
differ by one mana and one health are one card. The basics carry an
interaction too, and a card that changes how a deck plays is not kept for
the rares. Ask of each card: what does it enable, what enables it, what
would a player tell a friend about it?

**Pelagic's action items**, from his words:

1. *The pool, made anew.* Magic's full complexity and mad combinations, in
   a roguelike: "genuinely unique and impressive", not serviceable. Almost
   nothing vanilla or keyword-only; no near-copies; commons that enable,
   that count something a deck can raise, that give or turn back a status.
   Keep what he calls distinctive: the Ventworm, the one that makes Gulp
   better.
2. *Room above four mana*: big creatures and tricks, strong "when it joins"
   effects, and ways to take a creature back and play it again.
3. *Mana stones*: after Act 1 a stone she lays at the start of every
   fight, its colour hers to choose; after Act 2 a second. Turn one has two
   mana in Act 2 and three in Act 3.
4. *The hunts grow too.* Today enemies start at full strength while she
   starts from nothing. They start lower and come online over the fight.
5. *A starter that wants replacing.* It is good now because it is cheap
   and quick. It should be plain and a little weak, so that taking a card
   is right early, as in Slay the Spire.
6. *Deck and collection.* A small deck is the best deck in every
   deckbuilder; not building one must not be the best play. Try his way:
   the cards she owns are a collection, and between fights she chooses
   which are in the active deck, above a least size that rises slowly with
   what she owns.
7. *A late card must be worth its wait.* A two-mana creature out early
   beats a four-mana one out late; the build-around pieces arrive when 90%
   of fights are already won. Costs, sizes and effects are set so that each
   point of the curve has its reason.
8. *Shoal, Vent, Gulp.* Shoal is all or nothing and shares nothing with
   Vent. Each build gets cards that bridge to another. Vent burns food for
   raw damage and leaves the board empty; he has been afraid to try it:
   give it a floor to stand on, so that starting it is not a gamble.
9. *Through falls off* as it passes each guard: less after the first, much
   less after the second. Chump blocks and swarms are strong already.
10. *Not all or nothing.* A hunt mixes strikes: heavy ones that mostly do
   not pierce, lighter ones that more often do.
11. *Food as bait*: eating first makes a kin waste its action. He is of two
   minds. Keep it as a play a player can see and choose, with its risk
   (a fed kin is what kills you) priced.
12. *A whole balance pass* on all of it, on Hard, against the strongest
   player.

**For the harness**: how a player decides what to build. When does an
artifact turn a run? Which card is one to start building around? When is it
too late to change? The test players must be able to do this, and the
design documents must say it for every build a game has.

### 5.95 Pelagic, his answer to the eight points: every card a combo piece in waiting; passing a card pays; food stays as it is (2026-12-22)

About 02:15 UTC:

> You can make the starting deck fine. It's fine to have a good starting deck if we're doing owning a collection and picking the deck because then there's no reason not to take a card at every turn.
>
> This is where the option should be: take a card or you get some little bonus, maybe a little bit of health and some money, 
>
> [pasted by the owner]
> Though I think it is unfortunately going well, I think what we should do is make the cards. The cards then need to be much more dynamic so everything, in some sense, is like a potential combo piece. Look at magic. Look at what magic does: a card like Tifa Lockhart from Final Fantasy, where her damage on the turn doubles every landfall. This is usually not going to do that much but if you stack landfall, this is like a combo piece in waiting.
>
> Not that everything has to be exponential. In fact a 20-card deck actually has a possibility of being ridiculously consistent but I don't know. I guess that's fine. What I do want is interesting decisions. If there's rarely a downside to taking a card because you can always swap it, I want to make it where you're thinking, "Okay I might be able to try and draft this kind of deck." 
> [end of paste]
>
>
> The risk is already okay. I guess the part where the risk of feeding a kin becomes a clear choice mostly is a thing when you have some relics that generate food. They're starting with like two eels already out and attacking, and on your first turn they're already eating. Unless you happen to have one of the cards that has 1-mana haste, you're not getting that food and they're actually getting very strong.
>
> There was one bug where Io was only supposed to be able to eat two and instead he managed to eat four, making himself a very beefy 6/6. That was a fun battle.

About 02:22 and 02:30 UTC:

> I'm not saying dropping food should be explicitly a strategy. I think of it more as it's one of those emergent gameplay things. And yeah other players will find it and we build so that it works, mostly,  and we pretend that we never saw it, okay? That kind of thing.
>
> Sorry, correction on the food: it was accidental. Honestly it's kind of a happy accident. I think it should be allowed to be a feature. I think we should make it so that the player isn't required to do intentional food dropping. You're also going to have to explain how the mechanic where the enemy decides when it's going to try to eat works so I even know how food dropping would work. It honestly feels like it's perfectly fine as is.

Read as (where this differs from 5.94, this holds):

- **The starter may be good.** With a collection and an active deck
  there is no reason to pass a card, so nothing has to push her to take
  one.
- **Passing a card pays a little**: some health, some money. In Pelagic
  alone (corrected the same day: 5.101).
- **Every card is a piece of a combination that may never come.** Alone it
  is fair; stacked, it is absurd (his example doubles its power with each
  land). Not all of it exponential.
- **The decision he wants is the draft**: an offer that makes him think
  "I might be able to draft this kind of deck".
- **No foe eats on the first turn**: her creatures cannot act yet.
- **A foe never eats more than it shows.** The Squid that ate four was
  Hollow Stone's old rule, which doubled the hunt's meals and did not say
  so; it left the game on 2026-12-21.
- **Food and when a foe eats stay as they are.** The game explains when a
  foe eats. Drawing a foe with food works, is allowed to be a feature, and
  is never needed.

### 5.96 People bring their own AI, and it plays a deck like a master (2026-12-22)

About 02:27 UTC, on the card games' site:

> You can switch off the old copy of the site and take the Claude login
> off. Nobody's actively using it.
>
> I do want it to be something where people can hook up their own AI and it
> will actually play them well. They pick a and we can build it for Claude
> but we build a super strong player, essentially a harness for each of
> the Hyperdraft decks.
>
> I don't know what the best way to set it up is but I do know that your
> general development and decision-making capabilities have significantly
> improved since I originally made Hyperdraft. I would not be surprised if
> you completely tore through it and made it really good.

Read as: the site starts no AI of its own. A person connects theirs, on
their own account, in a minute; picks a game and a deck; and the site
gives that AI the rules as tools and, for each deck, a harness that makes
it play far above itself. Claude first.


### 5.97 An ink that costs a card and changes the board (2026-12-22)

About 03:40 UTC, on the ink that went live that hour (the first of a
fight free and total; later ones halve, for 2, 4, 6 health):

> I do think costing you a card occasionally is fine. Ideally it's a
> little bit powerful. I kind of like the idea of helping with board state
> or something. I don't know because the thing is, if it's just saving
> health or paying health, it's not a very interesting trade to calculate.
> Most of the complexity is just: do I pull the trigger now or do I pull
> the trigger later?

Read as (ours): **a trade of a thing for more of the same thing
is no decision**, only a sum (health to save health). An ability is worth
having when its price and its gain are of different kinds, and when
which, and not only when, is a question. The ink is designed again with
the new cards: it may cost a card, it is powerful, and it changes the
board.

### 5.98 One lead for each game, on a machine of its own (2026-12-22)

> a couple things: we are going to need to use a lot more rented machines
> for these workflows. You can coordinate to the extent that it's a
> discrete workflow. You might actually spin up a coordinator agent on the
> boat machine. If there's a bunch of stuff to do with one particular card
> game, then you can have that agent.
>
> I want to be able to make requests to you at sort of the same granularity
> that I have been and make sure that those are executed and you're not
> constantly getting slammed from trying to coordinate too many disparate
> tasks

> And as before, generally when moving work, I don't want you to stop work
> and then restart it. I want you to let it complete and then start new
> work in the way that I've asked for.

Read as: a game with a list of its own has a lead of its own, on a rented
machine, with workers it asks for. The session he talks to takes each
request, gives it a number, hands it to a lead and answers for it.
Hosting, deploys and toys need no judgment and go by a script. Work that
is running runs to its end where it is; only new work starts the new way.

### 5.99 What he told Codex, 2026-12-11 to 12-20 (copied here 2026-12-22)

He typed these to another agent and none had reached this brief, so the
games built after them were built without them.

**For every game**

> having the explanation of the main mechanic, the "end your turn on 1
> energy to gain," felt very good. (12-11)

> But add the thing about the explanation of idiosyncratic mechanics at
> the beginning. (12-11)

> If I pick a card I should be able to drop it back in my hand unless I've
> moved it into the play area (because sometimes I will click on a card
> and I don't actually want to play it). This is in Mothlight but it goes
> for all the games as well. Something like a block card: I need to drag
> it fully to make it clear that I want to play, instead of releasing it
> back into my hand just because I'm clicking. (12-12)

> it had every attack animated. The train should be animated. You should
> see it moving along and not just, like, "oh, you guy swipes at the other
> guy," or he pops out a thing. He actually positions himself and you see,
> in full 3D, him just taking a swing or doing something that represents
> the attack. (12-13)

> I'm talking about capes that fucking flap and look like they're flapping
> in the wind, like a game where you're riding a bicycle. You're showing
> the character pedaling and they're flipping, doing backflips and shit.
> Real impressive-looking voxel worlds with water reflections. You don't
> have to do everything. Graphics is not about throwing in the most
> impressive shit and calling it a day (12-14)

> I want to try streaking on these runs. (12-11)

> Easy games can be fun but in this case it felt like too little of a
> challenge. (12-11)

> Losses at bosses is fine. Bosses are supposed to be hard. (12-12)

> You want to give players powerful options because getting powerful is fun
> but you also want to sort of scale the enemies around the expectation
> that the player Is getting more powerful. [...] if you get very good at
> deck building, you don't want to make it so the player is getting
> creamed (unless they have an absolutely turbo start and just ultra greed
> everything). (12-11)

> one of the cards is like, "Cost 1 energy, draw 2 cards, gain 1 energy."
> This is effectively a "gain, draw 1 card for no cost," which is quite
> powerful. The only reason not to take it is if there's some sort of a
> time eater or enemy mechanic that explicitly penalizes you for card
> play. (12-11)

> There's no reason to do weaker bots. [...] You just want to be as strong
> and as optimized as possible. And yes I intentionally play greedy because
> that is generally the strategy. Generally you want to play as greedily
> as you can get away with because higher risk, higher reward. (12-11)

> Each description should feature a short description of the theming and
> key mechanic. (12-12, on the shelf)

> You used a lot of words and a lot of cutscenes to introduce a character
> that I don't really give a shit about. (12-12)

> All this stuff needs to be pushed, committed, and sent to GitHub. (12-12)

**Mothlight**

> If I'm winning turn one, I don't need the Wick mechanic. (12-11)

> So this game has the same problem as the first iterations of the other
> roguelites I had claude build: not enough cards, not enough mechanical
> variety (though the artifacts are sufficiently powerful). [...] keep
> improving Mothlight until the gameplay quality is on par with the other
> Yard games (12-20)

**Harrow, 1931**

> You can probably buff up the characters because some of them are kind of
> generic-looking (12-12) [...] Honestly I like the 3D. Just have one and
> just have it be the 3D one that you made. I think that's the best.
> (12-12, later, and it holds)

**The shelf's lines, his own words and never to be changed**

> Delve!: Night one: You built a house but *somebody* keeps sending
> monsters to blow it up. Dig deep in this mining and card positioning
> roguelike.

> Everybody Back In: You're SCP-9538, the Beast of YouTube. A mass
> containment breach just ruined day 99 of "100 Days Inside a Top-Secret
> Facility."

**Only Skating**

> I do feel that the emphasis on 720 is just overinterpreting something
> that I said as if this needs to be a key design choice [...] really I
> want the core to just be a roguelike skate game (12-13)

> It's called "show, don't tell" but I want it to really fucking show.
> (12-13)

> the most gnarly cosmic horror shit from the 80s and all of it is out to
> get you because they all hate fun. [...] You just have to have a
> creepy-ass robed alien humanoid that's made of fucking worms, okay?
> (12-13, on the undercity)

> a divine golden hand reaches out and gives you a high five, okay, or
> that fist bump thing. [...] it should happen a couple times in a run or,
> if you're explicitly doing a super trick-heavy run, it happens more
> often. (12-13)

> Actually maybe just leave the mechanics to Claude. (12-13)

He also asked for figures taken from another company's game. That is not
carried over: this world's people are our own (5.39).

Read as, for every game:
- **A click or a tap never spends a card.** A full drag plays it, or a
  second act on the target. Let go over the hand and it goes back.
- **The odd rule is said at the start**, with its number, before the first
  choice it touches, and a short reminder stays by the button.
- **Every card's blow is seen.** The figure goes there and does that
  thing. One hop or one lunge for every card is not done.
- **The game remembers a streak** and shows it.
- **His power stays and the foes grow** in Acts 2 and 3; losing at a boss
  is fine; Act 1 stays where it is.
- **A thing he names is one of a kind.** The 720 and the time eater each
  stand for a class. Build the class.
- **The shelf says who you are and then the main rule**, in a line or two,
  with a picture of today's game.
- **What is finished is on the site the same day**, and what he tells any
  agent is in this brief the same day.

### 5.100 Student Driver: a grid, slow heavy ships, small ships, and a ship he builds (2026-12-22)

> The new one: I will be playing all these games, eventually. It's actually great that we have all these updates. For the battleship game I like either a hexagonal or rectangular grid rather than continuous. I like the slower more ponderous combat vibes
>
> I like the idea of having secondary ships, so fighters, corvettes, bombers, that kind of thing, torpedoes.
>
> Basically I'm thinking of the voidship combat in Rogue Trader. There are a couple of challenges. One of these is that I feel that I have decent intuition for card games and I don't necessarily have a decent intuition for positioning games. I'd like a strategy that isn't just "move it so you're not being shot at and you can shoot at them, rinse and repeat," or like fighter combat, where you're just trying to circle behind the other guy's tail and just turn faster, turn faster.
>
> It's totally fine for you to find sort of mechanics other people have found and just give me a refresher on how they work before playing the game (or to just design mechanics that feel good and play well).
>
> And then these are still deck builders. This one, it might be worth having things where you can build the ship in ways that are not playable cards. Upgrade cards or something.

A little later the same day, and it stands above the rest:

> The thing about this versus the other games: I want to capture the
> feeling of being in command of something that's almost unimaginably
> huge, powerful, ponderous.

> Eventually you can gain more mobility options but you start ponderous

Read as: the board is a grid, hexes or squares. A turn is one big
decision about a heavy ship that keeps going. Small ships and torpedoes
are pieces on the board. Two dull plans must lose: hide and shoot, and
circle to the tail. He reads cards well and positions badly, so where a
ship stands is told in the language of cards (a board, blockers, a thing
that pays later), and a mechanic taken from another game comes with a
short playable refresher before the first fight. Beside the deck there is
the ship: parts bolted to the hull, a kind of reward of their own, never
drawn. Mechanics may come from other games; names, characters and looks
may not (5.93).

The feeling comes first: she is huge beside everything else, her strength
is never in doubt, and what she does is decided turns before it happens.
How she moves is something a run earns, never the day's gift.

Ours: **a borrowed mechanic is welcome when the game teaches it
first**, in a few playable moves, and not in a page of words.

### 5.101 Passing a card pays only where a card taken costs nothing (2026-12-22)

On "skipping a card pays a little health and gold", which had gone into
three other games:

> So that's a pelagic change because when you can swap cards around,
> there's no downside. I want skip to be a meaningful choice. Skip is
> already a meaningful choice in a normal deck builder because adding a
> card that's kind of mid is a cost.

Read as: passing pays in a game with a collection and a chosen deck, which
is Pelagic today, and nowhere else. Everywhere else the pass is worth what
it saves the deck. The aim is the same in both: **to pass is a real
choice**. A game in which a middling card costs nothing to add has a fault
to look at, and pay for passing does not mend it.

### 5.102 The space game is a grand spaceship; the student driver waits (2026-12-22)

> I'm kind of going for a spaceship theme. I don't know, I just have
> Gothic Armada on my brain. I'm kind of going for a grand spaceship theme
> and not like a "you're a student battleship driver" although that is a
> completely legitimate game concept and maybe we will do that at some
> point

Read as: 5.100 holds in all it says of the board, the feeling and earned
mobility; its world changes. Grand, and played straight. The driving test
is kept whole on GitHub (tags `student-driver-main-2026-12-22` and
`student-driver-toys-2026-12-22`) for a game of its own one day. The look
and the names are our own (5.93).

### 5.103 One game overnight from an idea; a wiki to plan from; no single structure (2026-12-22)

> Anyhow because I have boat credit, I want you to do two things:
> 1. I want to test the harness at building a game end to end because I'm going to go to sleep soon. I'll probably wake up and play video games tomorrow but I want to sort of fulfill the original premise of Hyperdraft, which is to make a roguelike deck builder without human iteration. I'm going to put in an idea and you come up with what the vibe of the game is going to be. Then I actually have to figure that out and I have to figure out how to play it. I get one shot, win or lose, kind of.
>
> so I'm definitely going to be browsing the wiki. I want to know things like the distribution of elites, even just shit like, with Pelagic, you pick an artifact at the artifact spots and you're simply given a random one when you beat an elite. I don't think this is this kind of small variance in gameplay. I actually like that. I like not providing a single structure because if you tell the agents always, "Oh well you just give them a choice between three artifacts, or this is how many things you should have in your shop," now the problem is: when I do that this is inevitably going to end up with just a bunch of kind of shitty Slay the Spire clones. So how do I say it's little touches like that, where the game is balanced, like Pelagic? I was struggling with that and I'll probably still struggle with it but that really is kind of just built around "you're going to take damage" and minimizing how much inevitable damage you take. And really leaning into that.
>
> [pasted by the owner]
> now that I'm kind of codifying it, no, I don't want to destroy the magic. I do, however, for planning out my one-shot route, want to see things like:
> - how powerful the card upgrades are
> - all the cards and all their upgrades
> - drop rates
> - what are the odds of getting a particular card by a particular point?
> - we're seeing it by a particular point
> [end of paste]
>
> oh and same for artifacts and artifact choices because I can't count on getting good rolls. I guess I'm going to do Plagik a few more times and we are going to edit it but it really did feel like that run. The "everything gains gulp" kind of carried me. But also I genuinely am going to actually be disciplined and build a deck that is just shoals because Start with an aggro deck and some of the soldier cards are just better, like two 1-1s that are 2-1 when attacking, is better than a 2-2.
>
> I would like to see again also if people got some really impressive visualizations using Astra 6.3. Curious if you have to install Blender or some special software for this or if you can just do it. But I feel like the Codex illustrations that I got, they unfortunately all look kind of samey, like they have that low (not quite voxel but sort of low polygon count) feeling to them, which is why, for Plagic, I actually like the fish. But I don't know. You can search the web for people who have done impressive things with Codex. If any of them are sharing, did they use Harness tools and if so, what? Can we try that with Claude? The problem is Claude does not have image gen models. When I try to get Claude to make things, it can but it does stuff like renders Sick figures and shit.
>
> I had a science fiction story that I wrote before AI made it so that there were words everywhere and all of them kind of sucked. One of the concepts in it was living ships. Basically humans are like the bioengineers of the galaxy and we are willing to just give random people, like, "Oh would you like to be a 20-foot-tall tentacled thing that can survive in space? And throw cargo containers around?" Everyone else is terrified because it upsets their social orders. We're just like, whatever. But some human spaceships are essentially a collective of people because, well, it takes more than one mind to run and operate a spaceship.
>
> Anyhow you operate on biologicals; your baseline ship is weaker, pound for pound, than other species. It is, however, much larger. Eventually you'll upgrade to full warship and face off against some dreadnaughts.
>
> Everybody who's part of the ship was human, once, and if they really wanted to they could be again. Now their individual boundaries are blurred... so maybe you're the captian?
>
> Anyhow, you start as more or less a merchant vessel but Freeport Viviston, the major human colony, has come under siege and you've decided to help. You can grow your own parts; you can also take salvaged spaceship debris and build around it. So you start as about as aesthetic as a spaceship made from flesh can be; most of your body is a superstructure to hold shipping containers in place. As you increase your capability for violence through growing new structure and integrating captured pieces of enemy ships into your body, you should look like some biomechanical HR Geiger horror. Every card you draft (as well as artifacts / upgrades) has a visual impact.

Read as:

- **The living ship** is a new game, built from this message alone, with
  nobody asked on the way, and he plays it once. Its lead finds the rules,
  the vibe and the name.
- **For every game: a wiki he can plan a run from.** Every card with its
  upgrades beside it, what each fight and stop gives and how often, where
  the hard fights stand, and the odds of having seen or been able to take
  a card or an artifact by any point. From the game's data, and never
  strategy. Surprises lie behind a press.
- **For every game: no single structure.** How many are offered, what a
  shop holds, how an artifact comes are each game's own answers. A rule
  about counts for all of them makes clones. Small touches are liked (in
  Pelagic an artifact is chosen at one stop and given at random by a hard
  fight).
- **A game leans into one tension.** Pelagic's is that damage comes and
  you lose as little as you can.
- **The look**: smooth and alive, as Pelagic's fish, and not the low
  polygons our agents fall into.
- Of Pelagic: the keepsake that gives everyone Gulp carried a run alone;
  two 1/1 bodies with Shoal beat a 2/2.

### 5.104 HOLD FAST: the play stands, the look is wrong; and a traditional deckbuilder (2026-12-22)

The owner, after playing HOLD FAST (id `viviston`, the living ship of
5.103), word for word:

> Okay, nice work on the space game.
>
> The enemies are bit too goofy! They should look more alien.
>
> Escape pods: take 1 leave 2 *in order* feels unsatisfying, even if it is weaker. Also because a lot of people have drawbacks it would be nice to be able to avoid taking them if we desire.
>
> These humans should look like posthumans. People with a more-or-less arbitrary ability to alter their biology, so they're going to have human faces but a lot of absolutely wild variety. This is a science fiction setting; the alien ships should look alien; the lamps and letterboxes and suchlike just don't fit. Medium-hard SF setting
>
> I like the grabbing hands mechanic or maybe you could take it to a completely different setting. Basically I like the game so far re: gameplay just a lot of stylistic choices don't line up
>
>
> Since we still have plenty of claude credit, while you work on that, I would also like you to make me a more "traditional" roguelike deckbuilder on the new model. Claude's choice; just don't use the same tired AI tropes of dreams and light.

What it asks:

- **HOLD FAST.** Its rules stay. Its ships become alien, each people of
  them with a logic of its own; what she takes from them is alien
  hardware and no household thing; the people aboard are posthuman, a
  human face over any body at all; the setting is medium-hard science
  fiction, the chart too. At a lifeboat all three stand there at once,
  and nobody comes aboard anywhere without the player's yes.
- **Ours:** a comic world is not a safe default. The look, the
  names and the foes belong to the setting the owner gave; when it is a
  serious one, only the people in it may be funny.
- **Ours:** an offer whose choices come one after another, the
  earlier ones gone, feels bad even when it is balanced. Show them
  together, weaker if need be. A gift with a drawback can be refused.
- **A new game, the traditional kind:** one hero, a deck, energy, foes that
  show what they will do, a branching map, shops, relics, bosses. World
  and hero are Claude's choice. **Never dreams or light**, nor the other
  worn themes a model reaches for first: lanterns, memory, echoes,
  whispers, tides, stars, clockwork, mirrors, weaving, ink, forgotten
  gods, keepers of lighthouses, archives and gardens. This holds for
  every world we choose ourselves from now on.

### 5.105 HOLD FAST: three peoples in warships, and shields for everybody (2026-12-22)

The owner, on the first pictures of its new ships, word for word:

> so the ship designs, I don't like them. I really would like them to look more like hostile alien corvettes. There's the Melk, who are violent, warlike border-dwellers. There's the Bitaxi, avian nomads whose large ships hold greenhouses. The final boss and some of the harder enemies come from the Lishanist Court, an authoritarian ultratech, massive, stable civilization.

And minutes later:

> oh and we're going to give everyone holtzmann shileds in HOLD FAST. Easiest way to explain the melee shit

What it asks:

- **Ships are warships:** a bow, weapons, engines, hostile. Alien is not
  the same as abstract: the ships he turned down were forms of which
  nobody could say where the front was, which is what the brief had asked
  for.
- **The Melk, the Bitaxi, the Lishanist Court** are his, by name and by
  what he says of each. The last boss and some of the harder foes come
  from the Court.
- **Shields that stop what is fast and let through what is slow**, for
  everyone. It is why shots can be caught, why ships fight at arm's
  length, and why a freighter with hands is dangerous. In the game the
  word is "shield".
- **For every game:** when the owner is awake and the look is new, he sees
  a handful of pictures before the rest is painted. 34 ships were painted
  before he had seen one.

### 5.106 HOLD FAST: true posthumans (2026-12-23)

The owner, on the first pictures of its people, word for word:

> posthuman pics aren't great.
>
> some people are going to go for efficiency, like Doctor Weight (a xenosurgeon who has extremely precise fingers). A few terratos, people who have adapted themselves to become large and powerful for industrial deep space conditions with four large tentacles, perfectly suited for zero G. A lot of fashion: the bartender with feathers, the guy in a suit with wolf fur instead of hair, flexible feet. Think true posthuman.

What it asks:

- **Biology is a choice there**, as ordinary as clothes or the tools of a
  trade. Nearly everybody is a person you would know again, dressed, with
  one change made beautifully. The pictures he turned down were bodies
  with a face somewhere in them.
- **Three kinds:** for the work (Doctor Weight, a xenosurgeon), the
  terratos (large, four tentacles, industrial deep space, zero gravity),
  and fashion, a lot of it (the bartender with feathers, the man in a suit
  with a wolf's fur in place of hair, flexible feet).
- He sees the first eight before the rest are painted.

### 5.107 HOLD FAST: saws and hammers, no hands but ours, terratos (2026-12-23)

The owner, on nine ships and eight people, word for word:

> terratos should look more inhuman. because they're holtzmann shields enemy ships should be using melee attacks, slow missiles; like more sawblades and hammers. our theme is hands we don't need *them* to have hands. TBQH I would like you to try a different art style for the ships

And two minutes later:

> melk are good. lishanist court no. Terratos should be like a humanoid ball of tentacles; it's still a person but it's deeply inhuman and would be real biohorror if they weren't having a good time

What it asks:

- **Enemy ships strike:** saws, hammers, rams, and slow missiles, because
  of the shields. **No enemy has hands**, nor claws or arms that do the
  same: hands are the player's.
- **The Melk's look is right. The Lishanist Court's was not** (slender,
  seamless, bright). The ships are to be tried in another art style.
- **A terrato is a humanoid ball of tentacles:** a person, deeply
  inhuman, and having a good time.

### 5.108 Shields explain and change nothing; Moult to be completed, in one manner (2026-12-23)

The owner, on HOLD FAST, word for word:

> okay I'd like to play my current (original) hold fast with pictures. please put them back. Also shields don't actually change gameplay they just explain why TF spaceships are fighting with hands

And later, on Moult:

> I'm done with the original. Moult--go ahead and make it a completed thing. The hyper-realistic artstyle looks kinda ugly, though if you have a unified aesthetic that's fine.

What it asks:

- **HOLD FAST:** the shields are the reason for the fighting with hands
  and no rule of the game.
- **For every game:** a picture is taken out only when the one that
  replaces it is in, and a page somebody has open is never replaced under
  them.
- **Moult** is finished whole. **One manner for everything on the
  screen:** figures, cards, signs, map, buttons, letters. Realistic
  figures on a flat modern page looked ugly to him although each picture
  was good.

### 5.109 HOLD FAST's look, Twig, and one manner (2026-12-23)

The owner, playing its new look, word for word:

> with viviston, the new map is ugly. The new art is ugly too; we need actual ship pieces and it should look like a ship piece kinda organically integrated. We don't need a whole thing to explain the shields
>
> anyhow it's good to be able to choose if you want to take someone, but that only applies to forced options. buy someone at a dock and you always want them; the choice screen also looks like ass.
>
> oh and you can drop your starting components; IDK if that's intended or not

And then:

> I think we can have escape pods force at least one non-downside passenger so you never have to take nobody there.
>
> the knocking event. what does the "we will hear of this again" do?

And then:

> so I don't think the original art matched either!

And then:

> go and search the webnovel Twig then come back. I think that would be a good art inspiration.

What it asks: parts are real pieces of ships, grown into her; the shields
are not explained; people bought at a dock come aboard without a question,
and one of the three in the escape pods has no drawback; a promise says
what it promises. The look is one manner for everything, bioengineered and
futuristic, with *Twig* for its way of seeing things joined.

### 5.110 The Ponderous Battleship; why story and theming fail (2026-12-23)

> A few asks, do these in parallel:
>
> 1) anyhow while you are building this I would like you to make *yet another* game with the harness. This one is going to be the Ponderous Battleship where positioning matters, and you deploy fighters and smaller vessels and torpedos.
>
> 2) honestly I've been pretty happy with the balance of hold fast. Where the harness is most obviously weak is the story and theming. IDK if this is because builders aren't getting the right context, or if it's because of the janky way that we're doing art generation, or what exactly it is. But two consistent problems: this happened for this and the beast.
> 1. The story just doesn't make sense. There are a lot of words and they just mean nothing. It talks about, "Oh we got back and slept." It's just pointless words.
>
> Roguelikes are usually better with a story that is invisible if you have to have one. I don't know. I like the beast cutscenes, some of them, but even there you had things like Grandma Nan. It's like, "What the what, what is this person? What is she doing? Okay you need to take a relic early on." It's fine if you pick one up from a low-security area. I don't know. There's a concept of having an explanation for something and not needing to say it. A lot of the story is told in the gameplay and let's talk about theming. The problem is, half the art looked like ships, like sailing ships, it just didn't fit my sci-fi bioengineering concept.
>
> really just think bioengineering that is how you draw the main ship.

And then:

> twig is fine but it needs to be more futuristic

What it asks:

- **The battleship** is built whole: position, and small ships and
  torpedoes that are launched and stay.
- **A story is invisible:** everything has its reason and nobody says it.
  No line that only sounds. A first gift, a shop or a rest is a place and
  not a person.
- **The setting is his, in his words,** at the head of the page everybody
  builds from; and one whole screen is painted first, chosen by him, and
  everything is made from that picture. How the inquiry that he asked for
  came out, and what it changed, is in HOW.md.

### 5.111 Strong combinations, and what a relic should be (2026-12-23)

> hauling hook plus the one guy who increases strength and respawns hands when they weaken is kind of a stupid busted combo BTW
>
> IMO it's close to good enough to beat the game with. In general it's not bad to have incredibly strong combos; having the strengthened hand not immediately come back if it's hauling hook is fine.
>
> limiting hauling hook to one catch per fight seems... I mean, it's a strong card but it's kind of a one-trick pony; if can only catch once then it's just kinda shit
>
> ulla brandt is also shit, BTW.
>
> sorry I mean a few combos that are just good are fine, it's a roguelike, it feels good to break the game; I guess I'm just a little disappointed because I got it in like my first couple of fights and it's like okay that run is locked
>
> like, having a hand that can never let go is a significant cost; you want hands to be letting go because then they get replaced. Like something replacing is good. I mean she's fine with certain hands I guess if you have the tea kettle she can be a fantastic combo piece but IMO artifacts can have downsides they generally shouldn't be one-trick-combo-ponies

What we read out of it (ours):

- **An incredibly strong combination is good,** and breaking the game
  feels good. Its pieces are not both met in the first fights.
- **When a pair is too much, the place where the two meet is changed**
  (here: the hand comes back a turn later), never the card down to a
  single use.
- **A relic or a person is good by itself in most decks.** A drawback is
  fine; half of one combination is not.

### 5.112 The harness mended for later games; the battleship; a whale carrying cargo (2026-12-23)

> Yeah figure out how to fix it for future games. I do want the ponderous battleship battlefleet gothic roguelike; I know it might be hard to do like a proper roguelike for this b/c BFG is a pvp game but we're going to test harness tek and my playing abilities

And of Hold Fast's own ship, looking at a frame of bone with organs in clear sacs:

> I like the hands as cranes; I do think that she should look more like a whale carrying cargo, less like a laboratory.

What it asks: what let the story and the look of two games go wrong is changed
in the harness, and proven on a new game, by its pictures and not by its words.
The battleship may be hard to make and hard to beat: a match between two
captains under the same rules, in open space.

### 5.113 Action economy (2026-12-23)

The owner, after playing Hold Fast:

> so it turns out that you can remove original organic parts... once I realized that I realized that I almost always wanted to be removing a normal hand
>
> the "can throw enemies immedaitely" upgrade is really good becuase, when a hand drops, it respawns fresh the next turn. So you *want* to cause hands to go limp.
>
> The key principle here is action economy, and I think that's something the harness should be aware of because it applies to pretty much all roguelike deckbuilders. Here, if your hands do something and it's left uncompleted, they keep doing it next turn (but they are now weaker). Having an upgrade throw part lets you take only a single turn of *many* hands to grab a ship and toss it, which usually destroys 1.5 entire enemies. Very powerful. Combined with the "first ship you can just pick up power, or the hook, you can save all your other hands and just chuck an enemy straight into another enemy.
>
> I suspect that the "bite" ability that spawns 3 hands is really good, though I haven't seen it in play yet. Especially if you get the upgrade where he spawns hands by damaging enemies! And I'd still like to try the wound-throwing hand; I suspect it's really good. There seems to be a "increase your own wounds and then throw them" strategy which is honestly wacky enough that I want to try it!

What it asks, for every game:

- **What somebody gets to do in a turn is the currency under all the others.**
  A thing gives an act, saves one, gives one back, or takes one from the foes.
  The harness asks this of a card before its numbers, and the test players
  count it, turn by turn.
- **A way to play that is a little mad is worth having whole** (opening one's
  own wounds and throwing them), and a player can find it.
- **A choice that is always right is none:** it gets a price, or a second side.

### 5.114 The production quality of a professionally made game (2026-12-23)

> I'd like you to work on the polish. Basically these deckbuilders should have the production quality of a professionally made game; [...] IMO this is well within your capabilities!

> ohh I like the tutorial for the battleship!

What it asks:

- **Polish is the main job of every game.** It is judged by what a player sees
  and hears, from film, against what professional games do at the same moment.
  What is met most comes first: the hand, the blow, the end of a fight, the way
  over the map.
- **Each game keeps its own hand.** Machinery is shared, a look never.
- **A game with a rule nobody knows begins with a short lesson** on the real
  board, one thing to do and one sentence at a time, that can be skipped.

### 5.115 The Ponderous Battleship: the bow wears down (2026-12-23)

> okay I feel like with the battleship game successive damage to the front should strip armor.

What it asks:

- **A strong place that is struck again and again gives way.** The bow loses a
  plate each turn in which it stops something, four plates and then none, on
  his ship and on theirs, and both are seen before the blow falls.
- Ours, for a game with a safe side: it is safe for a while, not for ever. The
  player is told how long, and has something to do about it.

### 5.116 Only Skating: a real challenge, and figures that are not clunky (2026-12-23)

> okay some thoughts on Only Skating. You, uh, made it way too easy. Took the "hey it's fun to break the game" a little bit too far, without *something* that looks more like a real challenge. Being able to trim your deck is *really* powerful [...] as with the other games action economy was king [...]
>
> The "Baliffs" do not need to fight on your side; having the blessings is sufficient.
>
> So help figure out how to keep the fun but give it some challenge
>
> also the graphics kinda suck. [...] Go online and look up best practices here; there's probably some skills (don't use vercel skill library it's compromised) or maybe the trick is to install blender or even just to iterate. Like the problem is they look just kinda clunky; it's like someone who's just learning to do 3D modeling.

What we read out of it (ours):

- **Breaking the game stays fun, and something stands up to it.** The strongest
  deck a good player finds still wins, but has to work: the foes get to act,
  and a line of play that never ends is worth less each time round.
- **The test players look for the endless loop first**, with a small deck and
  everything that gives an act, a card or energy back, before the difficulty is
  set by anybody else's play.
- **A thinner deck is a strength and has its price.**
- **What a player beats does not fight for them for free.** A blessing is
  enough.
- **A figure is made after a picture of the whole of it**, on a real body with
  real weight, in many rounds, looked at beside that picture on the game's own
  stage and in its own light, at the size it has in play. Blocks with a texture
  are not a figure.
- **No skill library from the net.** Agents read about a craft and install
  nothing; the `skills.sh` library is compromised.

### 5.117 A lesson that a stranger can tell back (2026-12-23)

After a first game of the newest one-sentence game:

> okay so I don't understand the core Put It Down mechanics; the tutorial wasn't very clear.

What we read out of it (ours):

- **A lesson is done when somebody who has never seen the game says its rules
  back in their own words**, and why they won or lost the first fight. Not when
  every step of it can be clicked through.
- The first real fight still teaches: what the lesson could not say is seen
  there, in the moment in which it counts.

### 5.118 A set of pictures is not one picture many times (2026-12-23)

> This is another slight imagegen problem; the images get samey. we have two dudes that are just a mass of roots (tentacles?). Give me some different shots, different angles, slightly different styles. person facing the camera and smiling is fine as a default but it can't just be that. Terratos are meant for zero gravity so the whole thing with tentacles is that they're better for moving around in space!

What it asks, for every game:

- **A set is ordered as a set**: for each picture the place of the eye, the
  distance, the moment, the light, the format, a slightly different brush.
  Where a column says one thing again and again, it is changed before anything
  is painted. Sameness that is meant (signs, ships in a row in a fight) is said
  once, with its reason.
- **The best shot is what somebody does in the game.** Whoever sees the picture
  half guesses the rule.
- **A set is judged as a set**, on one sheet, first in black: could two
  neighbours swap heads and nobody would notice? One of them is painted again.
- **A body is told by what it is for.** Tentacles are for free fall: they
  brace, swing, hold and push off, and never lie in a heap.

### 5.119 Last Train: Human Hell (2026-12-23)

> for Last Train I want a bit of an update to the story. The intro should say that you were eaten "by the worst fucking people in the world" (shot of a BBQ with a big banner that says "UnitedHealth Company BBQ" . This has caused you to be sent to Human Hell; there's a shot of the Devil asking what he's going to do with you and in the background there is a sign that says "LOSERTOWN" and there are are punishment rooms with signage like "return to middle school," "fired on the first day," "40 and single," that sort of thing. You can build the scene in 3D and capture it instead of using imagegen to make it easier to edit.
>
> Needless to say your character, being a cow, is looking suitably unimpressed.
> this is more of a throwaway joke than something I want to be a major part of the game!
> the rest of the game can be mostly cowboy themed. The rest stops are Cowtrain stations, and you have a SF Clipper card (it should be recognizable but it can have horns on it or something)

- It takes the place of Cow Hell in this game's story. The words in quotation
  marks stand exactly so.
- **Ours:** a scene that is told by signs, banners and labels is built
  in 3D and photographed, not painted by an image tool: its words are right, and
  one can change them. And a joke is told once; the game does not live on it.

### 5.120 The hand of cards, and every list of cards (2026-12-23)

> minor thing that we shoud fix across all games is how cards display in the hand. See latest screenshot when I hovered over governor. Beast was particularly susceptible because I was constantly drawing cards, but there are a few games where seeing the list of cards (e.g. when to upgrade) just doesn't work very well.

The screenshot: nine cards; the raised one lies over both its neighbours; the
others overlap unevenly and say "+1 ...", "2 ...", "...".

What it asks, for every game:

- A raised card comes up whole, above the row, and its neighbours move aside.
  Nobody's cost or name is covered by it.
- What answers to the pointer is a card's place in the row, not the raised card.
- All lie evenly. Words stand there whole or not at all: never three dots.
- While cards are drawn and played, the card under the pointer stays there.
- In a list (upgrade, remove, sell, copy, a pile, the deck) every card is read
  without pointing at it. The one pointed at stands large in a fixed place
  beside the list, before and after side by side.
- Each game keeps its own hand: these are its manners, not its look.

### 5.121 HOLD FAST: harbour cranes, and who a terrato is (2026-12-23)

> Holdfast styles: I like the hands that behave like harbor cranes. In her ribs and held close are probably my favorite.
>
> Terratos look better and I like them playing poker, but it's too much "human head on top of random tentacles. It has to make sense; they have bodies and mouths and eyes all over (remember they are bioengineered for zero gravity, the people who choose to become terratos are the same blue collar dudes who would be buying a F150 with their first roofing paycheck.
>
> like they can be offputting! They *are* offputting to our normal human eyes. They look kinda like lovecraftian horrors! In the context of this world they are completely normal and we should make an effort to show them doing ordinary human things. Sitting at a table playing cards is a perfect example.
>
> [...] They should be drawn with an eye for toughness and efficiency; the in-universe premise is that humans, being peerless bioengineers, instead of accepting that space was just hostile to life and zero-gravity hard vacuum industry was either going to be brutally dangerous or left to robots, decided to lock in and harden the fuck up.
>
> A human face on a terrato body is fine; I don't like the "human bodies making up the ship" aesthetic but terratos take a variety of forms, some more recognizably human than others.

On a terrato who waxes himself as others wax their truck:

> okay this is kinda silly they're going to use soap but a terrato in a shower using a clearly feminine haircare product to wash themselves is pretty great IMO.

What it asks:

- **A strange body has a reason and a job,** and one sees both: tough, efficient,
  nothing for show, a different build for different work.
- **What is a horror to us is a neighbour to them.** Strange people are shown
  doing what everybody does, with one true small detail. Nobody in the picture
  minds.
- **Who somebody is, is a hint and not a costume.** "The sort who buys a big
  truck" says how he lives; it does not put a truck into the picture.
- The ship is a whale with crane arms and not put together out of people.

### 5.122 Design the body, then hide the design (2026-12-23)

On pictures of terratos that had become heaps of mouths and eyes, and then on
the ones that were right:

> They should look horrifying, but the problem with horror is that it's done *primarily* to be scary. The new style terratos look like big potatoes with mouths and eyes all over. They don't need more than one mouth! This implies either parallel digestive systems (inconvenient) or branching trachea! More eyes are at least useful [...]
>
> the problem is that when I tell AI this I don't want, like, tentacles with optic nerves. I am providing this guidance as an example; you need to very carefully *design* the terrato forms. Do a bunch of bioengineering then hide all of that work because for players they only see the cards with, like, the warden reading his kid a bedtime story or the poker table.
>
> new poker night is greatly improved, although where some of the space monkey's arms are coming out of isn't quite right. Remember, function, so maybe the bulky one can have like branching tentacles instead of just bulk. But as it stands this is something that is nearly a perfect representation of my vision!

And on the ship:

> one reason I liked the design with hands on both top and bottom is that to really get the harbor crane look you have to see how they could be hauling cargo, and that works better if you have large exposed areas where they can clearly reach in and take the cargo.

What we read out of it (ours), for an invented body, machine or place:

- **It is worked out before it is painted:** what it does, where the forces go,
  why each part sits where it does, what is left out. That work goes into a file
  for builders. The order for the picture says only what one sees.
- **An explanation of his is an example of how to think,** never a thing to draw.
- **What something is for can be seen in it:** a hand that hauls cargo needs
  cargo it can reach.
- Horror, beauty and strangeness come from a thing being right, not from the wish
  to make an effect.
- An image tool is tried again and again, with a better design each time and not
  with more adjectives.

### 5.123 Portraits in arts of their own (2026-12-23)

> I genuinely like the idea of having  different art styles for many of the portraits, with a single style for the main game. This is something that's easy to do with AI but hard to do with games because they'll have a human artist with a unified style. Basically it's becomes a way to show personality; in the future of hold fast people (at least the people who are interesting enough to get imprisoned by aliens) have the long lives and resources for incredible self-expression/actualization

> they aren't all self-portraits!

- In HOLD FAST each person is shown in an art style of their own, because the
  style shows who they are. Most of the pictures are simply a moment of a life; a
  few are likenesses somebody had made. The game around them keeps one style.
- For another game only where its people are as free to be themselves as these.
  Everything else in a game stays in one hand.

### 5.124 HOLD FAST: her body (2026-12-23)

> I like the five open bays, although they should be open to space at the "back" and have a horizontal rib in the center because this all does need support, and our ship needs somewhere to put the upgrades that visually replace cargo capacity

- Five bays, one for each place a blow can hit, open to the top, to us and to
  space behind; uprights between them and one level rib through the middle of all
  five. An upgrade that costs room for cargo stands in a bay where that cargo
  was.

### 5.125 HOLD FAST: a whale first, a ship second, and the strip that tells the run (2026-12-23)

> also I don't want to duplicate Neow but I do like the aesthetic of multiple eyes. Maybe, like, instead of being a whale with a whale mouth the ship should have more ship parts (and eyes) but that is extremely evocative of a whale.

> ironic that I would say this but I feel like the new designs don't read as whale-like enough
>
> figure out where it makes sense to place the eyes. I also feel like they should read a spaceship parts, so maybe like eyes in domes? that's not quite right. Again, as with the terratos, I want you to think like a bioengineer and spaceship builder. Again, like Tolkein inventing a language and then not really using it, we're going to be doing background work to make a good design and then it's just there. Maybe large eyes in front and smaller eyes throughout.
>
> I don't want such a hefty flesh bottom; that's fine for a boat but spaceships are usually in 0g. Maybe a slightly larger middle.

Then, with four whales before him, of which the third was the sperm whale:

> I think that three is the strongest. The thing is that the hands are kind of on the central pillars again because we need the hands as cargo cranes' identity. I don't think we need fins. We don't need front fins. We can have a little tail kind of thing at the back. We don't need multiple eyes in front. I think we have a large eye. When I say large eye I mean large compared to the other eyes. It doesn't have to be like a giant whale eye because eyes are small on whales, but a larger eye and then sort of smaller eyes dotted around the ship, because you want your optical sensors all over.
>
> Kind of like the view for number one, even if we are going to see it from the side. The harbor cranes are big and they need support but they need access to the containers. It's not covered, open on one side and covered on the other. It's symmetrical around the "back". Again the hands are placed on top of the ribs and then they're Mostly reaching down instead of reaching around the side. also the middle strip can be a bit larger. We could have it. I like the identity because the middle strip And the forward cargo spaces are going to be where the upgrades take place. The thing is we have more than 10 cargo spaces and we have 5 ribs or 5 targeting points so I don't know.
>
> You could have every individual item give something that kind of shows up on the center strip. As the strip progresses from back to front, you kind of fill the containers with mechanical pieces, like mechanical fleshy pieces, showing sort of where it's from. so we keep the five spaces but once it progresses, each one gets filled by a thing.

> And those things are taken back if you remove a card for example. but why would anyone ever do that?

Her body:

- The outline of a sperm whale, no fins, a small tail. One larger eye in the
  head and small ones wherever she must see what she does. No row of eyes in
  front, no heavy underside.
- The arms stand on top of the ribs and reach straight down into the bays.
  Nothing is covered, and the far side is as open as the near one.
- The strip through her middle tells the run: each part that joins her leaves a
  piece on it, from the tail forward, and shows whose it was. The bays beside a
  filled stretch fill with machinery. Five bays and five places to be hit stay.
- A part that leaves takes its piece along. The cards she starts with leave none.

Ours, for a game whose hero is a body or a machine that grows: what was taken shows
on it, in the order it came, and whose it was can be seen. Not for a game whose
hero stays who they are.

### 5.126 HOLD FAST: cranes, hatches, and a picture that must also work in play (2026-12-23)

On the first painting of the body in 5.125, and on the game with it:

> It works; Do you think that the new picture is a bit uglier than the original picture? And you have different-sized hands. I guess that is where it makes sense to have a big base because they do come out of the bottom. The problem is these look ungainly at the pillars.
>
> For the art of the ship by itself, I want it to be evocative of cargo cranes, for where the hands are positioned when you're doing battle. Honestly it makes a lot of sense. I hate this but it makes sense to have them at the top. It just looks really ungainly right now. You have these big muscly arms. Sometimes the base of the arm is bigger than the pillar.

> Maybe we could have hatches so it does look closed and then in the art of the full whale, we show it with the hatches open. Also we have things that will modify the number of hands. Again this is a thing where it's sort of art versus how it works under dynamic gameplay conditions.

> Remember it does need space where the ships can block, which is another reason to have the hands. I guess that is the main reason to have the hands on the bottom because we have to be able to show, or we place the blocking space higher above. I don't know. Give me a couple alternatives here and draw them out.

- The arms are slender harbour cranes of one make, with hands of one size. A foot
  is never wider than what it stands on.
- In a fight her cargo bays are shut by hatches flush in the hide, and she looks
  whole; the great pictures show them open. A bay that has become a machine stays
  open for good.
- Any number of hands must look as right as five do. What blocks has a row of its
  own.

Ours:

- **A picture and a page of play are two orders.** The picture shows one good
  moment. The page has to hold when there are three or nine of a thing, when a
  thing is gone, and when something must stand in front of something else. Work
  out those cases before the page is painted, and paint both from one design.
- **Where the arrangement is open, draw two or three** of the same moment side by
  side, with the real pieces of the game, and say which one you would build.

### 5.127 HOLD FAST: blast doors on top, open sides, a cubicle for every crate (2026-12-23)

The hatches of 5.126 had been built into her sides. That was a misreading:

> I like 3 for the "where do hands go"
>
> when I mentioned hatches I wanted hatches on the top because when we're playing, sometimes you have things that modify the number of hands. Certainly they're going to be modified by how many you have active, Some people change by turn. Are there big hands? It needs to be kind of continuous and feel large. When I say shutters I actually think that fully open sides are good, showing the containers so you can physically pick out the containers. I kind of like that conceit, the containers thing again, because we are going to have things that will modify the total rack space. We will have to have, like, "Oh here storing X, here's a default storage, here's an extra storage."
>
> I'm thinking that it should look a little bit like blast doors that open from the top and they are closed when you're in a fight. The sides are open so you can see your containers and pick them out.
>
> Again this is all just a conceit so that we can have concept art where they really are evocative of harbor cranes, which I love, where it's like a pillar and it's reaching in from the top. We can also have gameplay.
>
> Having marked, the hands have to be able to grow from wherever. Again they do have to have places for enemy ships. We are going to see it from the side but I think that having something where it's like this is a door that's closed (and the hands are kind of coming out from the side when you're looking at it in the side view). When you're looking at it in the overall view, the hands are on the poles. I think that's fine.

> Essentially they can access it either. We're building kind of a cubicle framework around these crates. Again this literally is just because I like the idea of a whale with harbor cranes on it. I know it's a lot of effort but I've kind of taken to this game.

- "3" is: free hands hang below her, a hand that works stands above her back, and
  what blocks has a row of its own over that.
- Along her back runs one long armoured line, shut in a fight, open from the top
  at a dock and in the great pictures, where cranes stand on the posts and reach
  straight down.
- Her sides are open always. One rack is one cubicle, the crate in it is picked
  out itself, and storage that was added looks added.
- A card that takes two places is a hand half as large again.

### 5.128 A price that comes later (2026-12-23)

On Last Train's Cinders, the dead cards a highball throws:

> One thought about cinders: if you want to make a cinder deck, then cinders shouldn't replace card draw. This is for Last Train.

> Actually maybe it's fine; if you're building a cinder deck it looks like cards have ways to deal with it

> I don't know. I feel like how Spire does it is good, where if something's giving you a debuff now, it adds it to your hand. If you're the Ironclad and you play, there's a card that gives you wounds right now. Sometimes they will give you debuffs in your discard pile. I think, I don't know. We have to figure out how to work it but with the case where you have Cinder stuff on the train and then you use highball like with Spire it works because, I don't know. Look at exactly how the debuffs work. Usually it's like you have to pay the price kind of later. I think intuitively, if you take a cinder and you have no way to deal with cinders, what that means is you shouldn't penalize you now (other than maybe the 2 damage, because you see it now) but it does become a dead draw later on.

> I don't know. Maybe then it becomes too punishing and it would be better if Cinder cleared itself. I don't have a great answer here so I'm actually asking you to put your game design hat on.

- The answer being built: a highball drops its Cinders into an ash pan. They come
  into the draw pile with the next shuffle, each is one dead draw and burns itself
  up, and the cards that burn Cinders reach into the pan as well as the hand.

### 5.129 Icon, number, hover, wiki (2026-12-23)

On a stranger's complaint that one learns what a creature does only by pointing at
it:

> What bothers people most is that you only learn what a creature does when you hover over it.
> this is fine because it's expected for new players. Having a lot of text becomes annoying when you've played the game a bit, you have an idea of how most things work; an icon with numbers is all you need. Generally, icons + damage numbers + hover explanation + wiki is good pracitice

- A page is made for the tenth hour. On it stand icons and numbers; pointing (or a
  finger held) explains in a sentence or two; the wiki has the rest.
- A report from somebody's first hour that asks for words on the page is answered
  with a better icon and a better explanation, never with the words.
- Still a trouble: an icon that reads wrong once it is known, two icons for one
  thing, a number that is not what then happens, nothing under the pointer.

### 5.130 After the figures, the page around them (2026-12-23)

Only Skating, with its new sculpted figures in the fight:

> Good work; this looks *much* better, though you will still need to do a UI pass I'm noticing a few nits in the interface

- When one part of a page becomes good, the rest is seen anew. A new look ends with a
  pass over the interface: letters, lines, signs, buttons, badges, all of the stuff
  the world is made of.

HOLD FAST, with armoured back and signs instead of sentences:

> hold fast blast doors look pretty good. IMO having the numbered ring is sufficient for "how much grip does it take to catch," the rest are fine

- One thing says a thing once. The ring with its number needs no second sign beside it.

### 5.131 A little that always gets through is no mechanic (2026-12-23)

> actual question why does nearly every foe have chip damage mechanics?

There was no good answer. 25 of 40 ships in HOLD FAST took one or two blood a turn,
"even caught", because a perfect turn would otherwise have been free. It asked
nothing of the player, made the ships alike and spoiled the game's best moment, a ship
that is caught.

- Damage nobody can answer, laid over many foes to mend a sum, comes out.
- A foe gets its weight from what it does itself. At most two or three keep such a
  burn, large enough that one plays otherwise because of it.

### 5.132 Snowballing, what costs something, and stowing (2026-12-23)

> There is a case for how HOLD FAST tends towards snowballing, because your damage resource and your defense resource are the same (grip) much more than the typical attack/block. Additionally, the bleed mechanic means that instead of just taking a few bad hits that damage is progressive
>
> Removing chip damage in most cases will make the game easier so I'd like you to balance around both of these. Maybe add in some direct shots that deal damage right away instead or (or in addition to) opening a wound.
>
> hands going limp is *not* a real cost. If anything it's a benefit because when a hand goes limp you simply draw a new one. It's a similar principle as why thin decks are good--you're not losing a hand you're drawing an average hand / with shuffles you're drawing your average card!
>
> I'd like to try allowing players to stow containers (and wrecks) into the ship midfight! It'll take an extra turn; where you can throw, go limp, and redraw immediately or let go and go limp immediately your hand takes a turn, stows it, then persists with 2 less grip strength into the next turn (almost always a significant cost, since it's worse than drawing new, but some combos might have a value for it!)

Ours:

- Ask of each game whether what attacks and what defends is the same thing. Where it is,
  whoever leads gains twice, and the lead must be answered in the second half of the
  fight, not by a harder first turn.
- Damage that goes on by itself is worth much early and nothing in the last turn; damage
  at once is worth the same in every turn. A game wants both.
- **In a game that fills the hand up again, a card used up is no price.** What costs
  something is a place that stays filled with a weak card, a card that cannot be put
  down, a place that stays empty.
- The gap between a player who knows the parts and one who goes by looks shows the
  snowball. Bring the upper one down; do not press the whole game.

In HOLD FAST: a hand that holds a container or a wreck may stow it as its act. It stays
for the next turn with 2 less grip. Blunt weapons take blood at once, blades open a
wound. In some fights a ship comes later.

**HOLD FAST only: spreading the damage.** It had been written down here for every game;
the reason holds in this one alone:

> Yeah no chip damage will require a full rebalancing; I'm thinking to spread the damage a bit more as well.
>
> Probably should not go in the full every-game harness: spreading damage. The reasoning for this particular game is that it makes the strategy of capturing a ship and using it to block its fellows a little bit weaker. More significantly it makes it actually viable to block with cargo containers [...]
>
> I'm asking for this game specifically because how damage is distributed does matter in a way that it doesn't for, say, Beast. For Beast it's basically just a thematic variety. [...] 90% of the time a 10-hit is the same as two 5-hits. Here it's not because if you have another ship it can block one 10-hit but it can't block two 5-hits.

### 5.133 Several bosses an act, and agents may invent (2026-12-23)

On a list of what our stories lacked, the first line of which was that nobody says why
this boss stands at this place:

> FWIW bosses are often just kinda there, especially when I'm going to have us start building multiple act bosses to give players some variety!

After two versions of one wrestling game, one of them written by an agent that was told to
work out first what lies under the game, and which had turned "the crowd is your energy"
into a giant who hoards every chair in town:

> in this particular case I *like* the one with instructions!
>
> so this is a good test; I don't want you to take away the incorrect principle--I think giving agents creativity for this is a good thing and I'm going to say yes instead of "even if it 'diverges' from the task." I'm going to go ahead and say, "Just do it."

- A boss needs no reason in the story. It must fit the place.
- An act has several bosses, one drawn for each run, on the map from the first step. The
  bosses of an act ask different things, so that no deck walks over all of them. Nothing
  in a game (map, sound, picture, lesson, ending) needs one particular boss. HOLD FAST and
  Last Train began with two more for each act on 2026-12-24.
- An agent that invents may lead away from what was asked. No rule pulls it back.

### 5.134 Say how it plays (2026-12-23)

On three pairs of short game ideas, written by us for the owner to choose from:

> 1A, clear winner: of thetwo. I like the 12-foot holiday skeleton boss. Loudspeaker messages just aren't landing. I do like the idea of having your raccoon family acting like your actual members of society (or at least, this is their normal shpping expedition)
>
> 1B. This and a lot of the other ones, I'm going to describe as Claude slop because I don't know how that's supposed to play. I have no idea what this looks like mechanically. It feels like you're trying too hard to compress too much and some of the other ones have the same issue or similar issues.
>
> [...] why would your winchman be aboard a dead tug? I have no idea. [...] Some of the numbers are arbitrary, I don't know, not necessary for a story, like a 12-foot holiday skeleton it's fine because that's an actual thing. You can buy that in Home Depot. 340 people give me some idea of the station so it's okay but 11 loads: I don't care if it's 11 or 100 or 2.
>
> [...] I don't know what the fuck town shoes are. Like the emphasis is that they weren't wearing hiking boots. You, there's a simpler way to describe it, which is that a surprise storm came and a bunch of hikers were unprepared. With that it becomes better. This one, I actually have an idea of how the game kind of works. [...] I like "each run is one emergency call." This is concise. I don't care about the lamp. What does that add to anything?

- Of an idea, a card, a boss or a page: first what one does in a turn and what makes it
  hard, in plain sentences, as one tells it to a friend.
- The plain fact, not an odd detail that has to be decoded. No number that tells nothing.
  Of each detail: what does it add? What nobody would miss goes out.
- It was the telling and not the ideas. Two readers who were asked "what do I do in a turn?"
  could not say it for five of the six texts. Told again in this way, both could for all
  six. A judge of ideas is asked that question first.

### 5.135 One villain, there from the start (2026-12-24)

> I actually think the boss story connection has been strong for pretty much all the games. Referencing the final boss from the beginning is generally good, in the way that villains work. People only really have enough mental capacity for one major villain. The secondary ones can kind of tie in and for each area we can reference the boss of that area but I think it's fine. For Cowtrain we don't care about the company town until we get to Act Two. It just doesn't exist before Act Two. It doesn't exist after Act Two And I don't think that we need a whole story about how the company town is doing bad things.
>
> Last Train, you fight the devil. Pelagic, you see the squid at the beginning, Carmine, who's like, "I'm going to eat the whole whale." [Harrow] is kind of its own thing but you start trying to find Dot and in the end she's going to be sacrificed. You have to save her. [...] only skating. [...] it's really about redeeming [Velvet]. so there's a sort of motivating final boss [...] who stole the Great skatepark, and then there's a story element where it's basically about showing that you're too cool for chaos.
>
> Delve Mothlight are much more basic. Something has caused you a problem and you have to go deal with it. Everybody Back In is kind of the same; the doorman let everyone out and you want them all in. [...] Holdfast is kind of the same Something has happened. You have to fight your way to the big bad and resolve it. The basic story is okay but I think that in this case the actual final boss doesn't really matter. The story emphasis is on getting to Viviston and the light timer plays into it.

- A game has one villain. The villain is there from the first minute and is the last fight
  of every run. What is drawn for a run in the last act is HOW the villain fights: three
  ways, told on the map from the first step of that act.
- The bosses of the other acts vary (5.133) and exist in their own act only. Nobody names
  one before or after it, and nobody explains what it did wrong.
- HOLD FAST is the exception: its story is getting there while lights still burn, so its
  last ship may be another one each run.

HOLD FAST, the lights of Viviston:

> By the way it would actually be cool to, instead of having the sort of row of lights, have it be the actual picture, have a number, and then show them going out one by one. Every day it becomes a slightly different picture for the lights.

What makes a small boss, from two games about raccoons who rob a store at night:

> The mini bosses: you're kind of struggling because it's hard to find what a good mini boss for a raccoon robbing a convenient 24-hour store would be. which is why I love the 12-foot skeleton. That's actually just funny.

- Do not invent one. Ask what really stands in such a place and is already strange, funny
  or frightening there.
- What somebody in the story wants must be something one does in the game, or it goes out.

### 5.136 Does the deck matter? And what a model's praise is worth (2026-12-24)

On Put It Down, after a fresh test player had called it "very good, funny and unlike any
deckbuilder I know":

> Using Claude as a reviewer, I have mixed thoughts about it. Put it down. Maybe I just don't get it. I like the concept. I found playing it to be frustrating. What's the strategy? There are cards but they're just slightly better ways of moving your guys up and down and I don't know.

- Every report of a test player said "good" or better and wanted another run. A verdict that
  is always the same tells nothing: it is neither asked for nor quoted any more. What a
  player DID counts: turns in which nothing could be done to a foe, moves taken back, turns
  ended with cards that could have been played (`yard read-runs`).
- One number for every game: the starting deck alone, picks at random, and the deck a strong
  player builds, on the same starts. Where they lie close together the cards do not matter.
- A card does what the player's hand cannot do by itself. When a turn begins there is
  somebody to do it to.

### 5.137 The held attack is an arrow (2026-12-24)

> I actively don't like the last train, where the card is kind of jerking around and by the enemy. It could be like a targeting arrow pointing to the enemy but sort of moving the card around. I see why that decision was made but I just do not like it. It feels very jerky.

- A card that needs a target stays raised in the hand, and one arrow, drawn in the hand of
  the game, runs from it to the pointer and takes hold on the foe. A card without a target
  may follow the pointer. Nothing leaps by itself under a player's hand.

### 5.138 The same corner in every game: deck, map, wiki, menu (2026-12-24)

> Every game should have a wiki button and help so figure out a good consistent interface for that: every game wiki. The wikis are kind of weak. I like search features. But it should be organized so you can I don't know what the best way to do that is. Probably next to the menu, just have a wiki button. The wiki does need sections, like a how-to-play, card lists, event lists, that sort of thing. If it provides gameplay hints I think that's actually good.
>
> Similar logic with a wiki button. You should always have a map button that you can pull up because sometimes when you're taking a card, you have to decide on the map.

- On every page of a run the same four signs at the same place in the same order. Each opens
  over the page, changes nothing, and goes away with the same press.
- One frame for the wikis of all games: search, the same sections, every term a link. Hints
  are welcome (this takes back "no strategy", 5.103); they point at a door and do not walk
  through it ("I don't want to destroy the magic").

### 5.139 Last Train: engines, Heat, and a Highball for every train (2026-12-24)

> having played through Last Train and seen just the raw power of getting your automation setup going I do think it's going to be a bit hard to balance. maybe it's just a game where the point is you set up some crazy engine and just surge your way to victory, which is fine. But I feel like the drawing cards for every Cinder becomes very, very powerful. [...] ideally what I want is: for every available engine sometimes you want to highball when you have a deck that isn't really set up for it (because it's worth it to get your carriages back). [...] I want to have sort of multiple paths to automation victory, maybe like cards again, cards, and artifacts that let you splash. [...] I felt I saw a lot of cards that consumed heat or used heat and I did not see very much that generated heat.

- Counted: 10 cards made Heat and 20 used it, and a rule hid the makers from every deck that
  had nothing to spend it on. Ours: what makes a thing is offered before and more
  often than what uses it, and also where nobody uses it yet.
- For each engine a few cards and one artifact that are good alone and better with it, so
  that one can splash.

### 5.140 The front page (2026-12-24)

> I would like you to go ahead and put the new versions and battleship onto discordwell.com They should be smaller near the end because I haven't had as much chance to play them. [...] I think that you should sort of figure out which games are really good, which ones are the most polished, and those should sort of be at the top and then a bit of a long tail

- The order stands in `frontend/src/shelf/order.ts`: large the best finished, small the
  newest, one that is in no list last.

### 5.141 The wiki's frame, and "Why did I lose?" (2026-12-24)

Of the first of two designs for one wiki in every game: "yeah, solid". It is the frame.

- One presses the book, the fight steps back, the light goes down, and everything that has
  an entry stays lit with its name. One points at a thing and its answer stands beside it,
  or simply types. Deeper in, the fight is a small framed picture, and pressing it puts one
  back. The frame is the same everywhere; a game brings its letters, colours, cards and
  pictures.
- After a lost run one can ask the game what went wrong, and it says it exactly: it replays
  the last fight, lets the quick strong player play on from each turn with the cards still
  to come shuffled anew, finds the one turn that decided it and the smallest change that
  would have won, and says that in four lines with the two numbers. It runs in the player's
  own browser and sends nothing anywhere. Last Train first.
- What follows for every preview: a dearer way out shows when a cheaper one already does the
  same, and a change of place that silences something of the player's shows before it comes.

### 5.142 A fight must last until the deck is seen (2026-12-24)

- Counted on Put It Down's rebuilt fight: starting deck, picks at random and a strong
  player's picks climb 81, 86 and 91 times of 96. A fight was over in two turns, so no deck
  was ever seen. Where the three rows of 5.136 lie together, look first at how many turns a
  fight takes, then at whether anything asks for a card that the player's hand alone cannot
  answer. More health is not the answer to either.

### 5.143 A little + beside the title; every name can be looked up (2026-12-24)

> also cards should show if they have an upgrade or not. Little + next to the card title!

- Wherever an upgraded card or its name stands: hand, table, deck, offers, shop, log,
  tooltip, wiki. Other marks may stay beside it, never instead of it.

> it would be nice, if I had the cow who reveals unknown events, to actually be able to look up what those are in the wiki!

- Whatever says a name on the page can be looked up from there, the map included. Events are
  a section of every wiki, each with all its choices. This takes back that an Unknown is met
  only by meeting it, for the wiki; the map goes on hiding it from whoever has nothing that
  reveals it.

### 5.144 The arrow is a plain arrow; nobody meets an older drawing (2026-12-24)

On the rope that ran from a held attack to the foe, minutes after it was built:

> the leash look is a bit too annoying :-/

- What it does stays (5.137): the card is in the hand and the aim runs from it. How it looks
  is quiet: a slim curve, nothing at the card's end, a clean head exactly at the pointer.
  Nothing in the theme of the game (rope, ring, chain), nothing that swings or lags. What one
  does a hundred times an hour is the last place for a joke.
- On a slow line a fight was played to its end with the old figures, because the new ones came
  late. A figure that comes takes its place at once; until then its own dark outline stands
  there; a drawing that was replaced leaves the build.

### 5.145 Undo, far more generous (2026-12-24)

> I would like undo to be *much* more generous in regular mode, basically all the way up to the last act boss! It should also let you undo shopping decisions and choices when you haven't moved on yet

- On Regular: back as far as one likes, over draws, enemy turns, whole fights and stops, also
  from a lost run, to the moment after the last act boss one beat. The luck stays the same.
- On both difficulties: whatever one chose at a stop (a purchase, a card, a relic, a rest, an
  event's choice) goes back until one sets out for the next stop, also from the map. On Hard
  only a choice that showed something nobody could know stands.
- One press is one step; holding the button opens the way back, a line for each turn and stop,
  and it leads forward again until something new is done.
- This takes back, for Regular, that a reveal ends what can be undone.

### 5.146 Chains of events (2026-12-24)

Of HOLD FAST's events:

> there are too many that have "this will affect something in the future options." These options aren't themselves bad but [...] the number of events is insufficent for the # of chains

- Counted: sixteen events that stand by themselves, nine that only come back; five of the seven
  of act 1 offered a chain, an act has two event stops, and a return took one of them. Of the
  runs with two chains begun, one in four lost one, and in half of them the second act showed
  nothing but returns.
- Ours, for a game with chains: whoever comes back is seen on the map from the start of the act
  he is due in and takes no event's place; at most one event in three of an act offers a chain,
  and nobody is offered a second in the same act; the choice says who comes back and when. An
  effect kept "for the next fight" twice counts twice.
- Count it for a new game before its events are written: event stops a run, chains offered,
  returns, and how many new events a run shows.

### 5.147 Regular, Hard and Tutorial on every title; runs kept on demand; names anybody understands (2026-12-24)

> general rule instead of the hard/easy start where you have to click new game and then difficulty every game should have a "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on

> we should store run histories locally but only on demand

> I really don't understand how "sand the rails" reduces drag. [...] It's kinda confusing

- A title starts a run in one press: **Regular**, **Hard**, **Tutorial**, and no page with a second
  START behind them. With a saved run Continue stands first and largest, and only then do Regular
  and Hard ask for a second press, in their own place, and say what is given up.
- The tutorial has that name in every game, is always there, can be left at any moment and does
  not open by itself. For a browser that has never played it is the button that is lit.
- A real choice at the start (who one is, which deck) is the first page of the run.
- A run is kept when the player presses **Keep this run** on its ending: the way it took, what was
  offered and taken, each fight, deck and relics, in his browser only. Without the press only its
  mark stays. What a browser already holds counts as kept.
- The row of last runs goes from the oldest at the left to the newest at the right, and each mark
  says its date.
- Name and picture of a card, a relic and a status point at what it does, for somebody who does
  not know the trade it comes from. Last Train's Sand the Rails is Release the Brakes.

### 5.148 What is picked up shows every place that takes it (2026-12-24)

> I'm having trouble positioning the enemy ships so that they catch shots properly!

> what I mean is that we should show highlights of the acceptable positions

- Said of HOLD FAST. The reason holds in every game in which something is carried: the moment a
  thing is picked up, every place that takes it is marked, and each of them looks different where
  it matters there (a shot comes down, a foe hits, something is doubled). A place that would refuse
  it is not marked.
- The thing lies down in the place it is over before it is let go, with the numbers that would be
  true then. Where it is put is decided by its own middle, never by the spot at which it was taken.
- It can be taken by any part of it that is drawn.

### 5.149 Request 21: caught monsters that work in your factory (2026-12-24)

> I'd like a roguelike deckbuilder based around "[monster] automation" [...]

> cowtrain is rapidly growing on me; it's one of my favorites overall. I like the idea of build-your-own automation system so I'd like another take on that, with [bright creature-collector] style aesthetics and [...] humor?

- Working name Monster Works (`monster-works`), branch `works/main`. It is made on his Mac, by
  workflows, not on a rented machine: his wish.
- What he named are two feelings, bright creatures one collects and dry jokes about putting them on
  a production line. Nothing of any other game goes into it; every creature is its own.
- Another take on building a machine, not Last Train's: four small fights around four ideas first,
  then he says which one is the heart.

### 5.150 The battleship: see what is coming (2026-12-24)

> I find the battleship game a bit confusing; visually it can be kinda hard to see what's coming up

- What will happen as the turn ends stands on the board, at the place where it happens, with its
  number: what hits her, from where, how hard; where both great ships will lie. What is dangerous
  now is the first thing the eye finds; everything of his in one red is no information.
- It is measured: newcomers predict each turn before they end it, and are scored, before and after.

### 5.151 The Beast: a new body, and enemies that belong to the Foundation (2026-12-24)

> the beast animations are good and yeah it's more polished I just never really liked the main character design. Like it's a parody of Mr. Beast that's kind of the whole point. I find the kinda chunky goofy looking dude to be a bit ugly. And the enemies are kinda stupid. moths? chairs? I guess like the guys with the nets are fine but they should be more like MTF task force.

- He reads as the video star first and as an anomaly second, never as a likeness of anybody real. The
  animations stay.
- Ordinary foes are Mobile Task Force units in squads, each with one job one sees, and well-known
  SCPs. No insects, no furniture.

### 5.152 Request 21 once more: not for children, and an engine is not a machine (2026-12-24)

> all the [creature game] vibes are off. This is like something for kids! I don't want to say "darker and edgeier" but the whole "here is an assembly line" and "here are some wheels" concepts both suck. an engine doesn't have to be literal. It can be about [creatures] who have various abilities and then I combo them together.

- The first try (round pastel animals, cardboard boxes, office jokes, a belt, running wheels) is set
  aside on works/main. It starts over from a team whose abilities set each other off; that chain is
  the engine. No machinery is drawn.
- For grown-ups: creatures one wants to own, real gear, a world that means it, dry lines.
- For every game: the tone is tried with one picture before anything is built on it.

### 5.153 The Beast is a big furry monster, and lesser-known SCPs fill the first hallways (2026-12-24)

> Anyhow I like number 6 and number 1; IDK the kinda goofy style grew on me a little bit; I like the idea of a big furry monster like the guy from Monsters Inc but Mr. Beast.  He shouldn't be wearing a key and a shirt with tally marks; the hundred days thing was more of a reference to something that Mr Beast does.
> I do want to have some fodder SCPs as well; see if you can find some lesser known ones that would make for good early hallway fights

> Really, I think the  Monsters Inc version of Mr Beast (recognizably himself) is what we should be going for here

And of the pictures (caramel fur, horns, turquoise hoodie):

> okay I like the big furry beast! He's friendly and has a giant grin. I like some of the styles of the cards that you drew; I just want a different MC!

- He is huge, shaggy, funny and warm, and known at once by hair, short beard, grin, plain hoodie,
  money and camera. No key, no tally marks, nothing written on him. No real name, face, logo or
  merchandise; and nobody's film character: his design is his own.
- The cards keep their look (bright flat grounds, poses, framing); only the main character on them
  changes.
- "Goofy" is right again, where it is well made. What was wrong was ugly and nobody in particular.
- Ours: a nod to something real belongs in the words, the place and what somebody does,
  and is not hung on their body as a prop.
- Small fry comes from real, lesser-known entries of the SCP wiki, in groups, each with one odd fact
  of its page as its one act in the fight; soldiers and famous numbers stay beside them.

### 5.154 A room says what it is before one acts (2026-12-24)

> the question mark areas, do they need to be done in one turn? Or is that just if I don't wake them up I just go by?

- A room with a rule of its own says it on the button that ends the turn: what walking on costs
  (nothing), what shutting the door takes home, and who still hits.

### 5.155 The site: free hosting for the games' files (2026-12-24)

> do I have to play for cloudflare? If it's free hosting I'll 100% take it!

> well can you do it without providing a credit card number! If so do it.

- Static files of the games may come from Cloudflare's free hosting, as long as no card is asked for.

### 5.156 The Beast: most enemies are SCPs, a few are people (2026-12-24)

> Oh man I like the new beast! All the secondary SCPs generally sound good! I think it's good to have a few foundation personnel around but I would like more of the enemies to be SCPs

- In every act at least three of four enemies one meets are SCPs, and at most one or two rooms hold
  people alone. At most eight kinds of people stay in the whole game (the guard with the net for
  certain), and they are best where they deal with an SCP in the same room.
- The good rules of the people who go find an SCP that does just that by its own page.

### 5.157 SCP-3125: less Block, a heal first, one turn to prepare (2026-12-24)

> minor thing with the last boss SCP: it probably shouldn't give *that* much block when it takes a card, you should get a heal first, and you effectively get two turns to prepare--you should only get one (the portal appears right away, but what's in it doesn't come out right away, hence the delay)

- A card its field takes gives 2 Block, not 5.
- He goes into its room at full health; the reset at the portal (5.69) stays.
- Turn 1 of the script is a cutscene, as 5.69 says, and no turn to play: the reset and the portal come
  with it, and that is the one turn to prepare. The next turn is a combat turn: the first spider comes
  out and hits as it ends.

### 5.158 SCP-3125's spiders all attack at once (2026-12-24)

> they all politely waited their turn / they should all attack at once

- Every spider that is loose hits, every turn. The rule that only the one in front reaches him (ours,
  22 December) goes.

### 5.159 No teakettles (2026-12-24)

> okay that's actually really good!
> only real comment: there are way too many teakettles in these games. I have no idea why but it doesn't need to be a thing

- No kettle and no teapot in any game, nor anything taken for one at a glance: pictures, figures,
  rooms, names, hints. (Moult's Shell Soup Pot is a soup pot, its joke needs it.)
- The class: a homely thing that turns up in game after game, because something had to stand on the
  shelf. What stands there is something this very place would have, that somebody there uses, or
  that tells the rule. If it could stand in any other game, it is the wrong thing.

### 5.160 Harrow: the last card does not come along; the best play has to be fun (2026-12-24)

> IDK about this for Harrow; this leads to optimal play being unfun where people cycle through their decks to pick the right card.

(Since that afternoon the last card played before a case closed came along to the next case, for nothing.)

- The rule goes out whole.
- The class (ours): nothing that is kept past a fight gets better by staying in a fight that
  is won. Asked of every rule before it is built: would somebody who plays as well as possible stay a
  turn longer for it, lay a card for nothing, or go through the deck for the right one? Then it is out.

### 5.161 The Beast: an SCP is met once, and one walked past may get out (2026-12-25)

> one rule I want to be idiosyncratic to Beast is that if you meet a SCP earlier in the run then you'll never meet that same SCP later in the run, *unless* canonically there are multiple instances of it! If there's a named SCP in a cage, like an act 1 elite, you *can* encouter that elite as a normal enemy later (scale for difficulty appropriate) as long as you don't fight it; this is because if you don't cage it back up it just might try escaping. You're not *required* to fight it but it's added to the encounter pool, and anything that isn't canonically multiple-of is permanently removed from the pool once you cage it.

- Caged once, an SCP is out of the pool for the rest of the run, unless its own page says there are
  several of it. The table of which are several stands in the game with the sentence it goes by.
- A Hard room's SCP that one has walked past joins the ordinary fights of the rows and acts after it,
  as strong as an ordinary foe there. Nobody has to fight it. Caged there, it is out for good.
> meet-once for *all* SCPs, non-elites included! / except for ones that, in lore, there are multiple instances of!

- **Quietly.** The wiki says it and nothing else does: no sign on the plan, no line in a fight, no word
  on the page (his reason stands in 5.164). An order written before that says otherwise is out of date.
- This rule is the Beast's own and goes into no other game.
- On our sentence that every run meets at least one of the ten small SCPs early:

> this is fine; we can use the variety later as well.

### 5.162 The Beast: SCP-173 hits for 40 when three cards in a row are not aimed at it (2026-12-25)

> peanut's drawback is significant; I think it would be interesting to balance the fight around him hitting like an aboslute truck (think 40 damage) but only if you *don't* play a card targeting him for 3 turns in a row. End turn also acts as a reset. You're early in the game and you absolutely will have target damage cards; the difficulty is that you won't be able to focus the other mobs in the same way.
> It makes for a good secondary late-game challenge too!

- Read as three cards in a row, for the end of a turn sets the count back to nothing. A card aimed at
  it sets it back too. In place of the rule that the last card of a turn has to be aimed at it.
- The difficulty is the attention it takes from the others in the room. So it is a good second foe in
  a late room as well.

> Peanut it's fine to have him stay the same stats and damage-wise. You will have bettter tools and maybe dealing with him first is fine!

- So SCP-173 is the same in every act: 40, and the same nerve and push. The 50 and 60 of an earlier
  order are out. (The others who got out are as strong as an ordinary foe of their act, 5.161.)

### 5.163 Fewer and better tests; no work for its own sake (2026-12-25)

> If you've been writing a lot of slop tests for these games then it's probably worth cleaning them.
> you don't need to be doing projects just for the sake of doing projects, though it's worth finishing the existing work.

- When a test is worth writing, and how a suite is cleaned: docs/yard/TESTS.md.
- What is begun is finished. Nothing new is begun because there is room for it.

### 5.164 The Beast: some trophies are SCPs, each offered once a run (2026-12-25)

> also for artifacts it would be cool to make some of them SCPs! Like Loud Hawk probably could replace one of the loudness artifacts!

> those also have the uniqueness property; IDK if the game makes it so you can never see the same artifact again if you turn it down but SCP trophies should be unique.
> this is something that you can mention in the wiki, though it's not going to change game balance and TBQH most players won't notice! It's simply an example of gameplay reflecting lore. *because* SCPs are, generally, one-of-a-kind we're simply having gameplay reflect this without shoving it in the player's face!

- A trophy that is an SCP is offered once a run, wherever that is (lockers, shop, a Hard room, an
  event): taken or turned down, it is not seen again. The other trophies stay as they are.
- One he carries is not met as a foe, one he has caged is not offered, unless there are several of it.
- The class, for this game: what is true of a thing in the lore is true of it in the rules, and the
  page does not point at it.
- In the code every trophy that is an SCP carries its number on its definition (`number`, as "SCP-4384").

> The lockers shouldn't have a random key inside of them, it should look more like electronic controlled. If you don't take a SCP trophy in one of the visuals where you see both then, after you make your choice, for like half a second you see bars coming up and caging the unpicked SCP trophy!

- No keys, no padlock: each locker has an electronic lock one sees change as it opens and shuts.
- Wherever several trophies stand side by side to choose from: once he has chosen (or left them all),
  bars come up for about half a second and cage every SCP he did not take. Then on.

### 5.165 The Beast: no keys (2026-12-25)

> Okay there are way too many keys; I know it's a game about locking SCPs up but I didn't particularly want keys. O5 has no reason to carry a brass key around!

- Keys go from bodies, belts, hands, props, rooms, pictures, signs and words of the game. O5's pendant,
  the Doorman's ring, the keys in the hands of his second form, the ring in the lockers.
- What the Doorman's ring told, how many cards are at work, his coat tells: that many doors of the
  corridor in it stand open and lit.
- His line "I am the key and guardian of the gate" is the owner's own (5.69) and stays.

### 5.166 The Beast: O5's name is a black box, everywhere (2026-12-25)

> O5 should have her name redacted--no, seriously, everywhere it shows up as a black box followed by "O5" Like even in the wiki it shows up as a black box!

- Wherever she is named (over her, in explanations, in what people say, on the plan, in the log, the
  run's page, the wiki and its search): a black box, then O5. No name stands behind it in the code.

### 5.167 The Beast: the story and its cutscenes get a thorough polish (2026-12-25)

> The story needs a lot of polish--many of the cutscenes do. I'd like the initial meeting with Ruth to go something like this:
> "Oh! A subscriber! Can you help me find a camera?"
> "Wait you can see me? How did you know... you know what, never mind. We don't exactly do security cameras but there's one outside <lore-accurate SCP>
> later in act 1 she introduces herself. Ruth, Antimemetics. It's my first day."
> Beast is like "No it isn't. Why do you all say that, anyways?"
> "Sorry. Inside joke/occupational hazard, I guess."

- Ruth is of the Antimemetics Division: nobody sees her or keeps her in mind, and he does at once.
- These lines are the measure for all the others: two people who talk past each other and like each
  other, short, quick, funny because they mean it. "Something like this": they may be trimmed to be
  spoken, not explained.

### 5.168 The Beast: SCP-3125 is two fights, and Beast Mode (2026-12-25)

> Then with the fight with 3125, there are two separate fights so your deck & properties are reset after each one.
> After you beat the first one there's a cutscene; you can fully perceive 3125 now; for the rest of the fight the world will occasionally flicker to show 3125's horrible native dimension. I loved the grey man screen-darkening effect; this is going to be kinda like that!
> The final fight changes slightly; phase 2 the spider raises their antimemetic effect to discard 2 every time you play; it should be like an in-game custscene (so not slides) where it zooms in and the little number by the icond changes from 1 to 2). Then it pans to over your head where get a buff icon. When you hover over it, it says Beast Mode: Draw a replacement for every forced discard. Enemies that burst are stunned instead of enraging.
> Suffice it to say this is a bit of a power boost because you can now sift through your deck, even if you haven't build a draw engine so the fight will need to be balanced around this.
> It also isn't necessarily spiders; in the lore the whole of 3125 is kinda like a giant spider you're perceiving its limbs. So you're fighting parts of a giant spider the whole time.
> Ruth comes in after the first end-turn of phase 2 (since it's effectively a new fight, you get a chance to prepare) and is like "What do I do?" and Beast is like "What do you normally do?" "Honestly? I ask Claude." "Well, do that!" and then she gets on the terminal. The computer should be there the whole time; it's showing the bouncing windows icon screensaver during the first part of the fight.

- The Doorman, SCP-3125's first part and its second are three fights of their own: each begins with the
  whole deck, a new hand, full health (5.157) and what a fight's start gives.
- Between the first and the second a cutscene: now one sees all of it. From then on the world flickers
  into its own place now and then, as the Grey Man darkens the screen. Never so that a number cannot
  be read, never more than three flashes in a second, and not at all where motion is switched off.
- The second begins in the game itself, without pictures to click through: the camera goes to its
  field, the number beside the sign goes from 1 to 2; then to him, and a sign appears over his head.
  Its words, exactly: "Beast Mode: Draw a replacement for every forced discard. Enemies that burst are
  stunned instead of enraging."
- Its first turn is his to prepare. As it ends Ruth comes in; the four lines above, then the terminal
  and the script of 5.69 to 5.72 as it stands. The computer stands there from the first fight's
  beginning, with a little window bouncing from edge to edge of its screen (a window of nobody's brand).
- The five that come are limbs of one giant thing, in the first fight too. No word says spider.
- Balanced anew around Beast Mode: of decks that have just beaten the Doorman on Hard, the strongest
  player takes about four in ten through.

### 5.169 The Beast: what comes after the Doorman (2026-12-25)

> Also once you beat the Doorman, there's a cutscene where Beast and Ruth close the facility front door.
> Ruth: "We did it!"
> Beast: "Wait. Something isn't right here. This one isn't contained."
> Screen shows the cell for 3125. You can see that the inner hatch is shut but the outer hatch has been torn open and the antimemetics dispensors in the corridor are broken.
> From the side "It's a double door design. The airlock is broken but the inner door is still sealed."
> Ruth: "Wait... this log says that a senior antimemetics researcher needs to enter every four weeks; they're three months overdue. Guess I'm up, then."
> then you get the option to enter with Ruth or Take the W (exit)

- The Doorman's fight ends as a won fight. This cutscene takes the place of the door that stood open in
  the fight and of the choice at END TURN; it ends on two buttons, "Enter with Ruth" and "Take the W".
- The voice from the side is Ruth's, who comes into the picture with the log.
- His words are exact and marked as such in the code.
- She goes in with him and first stands in the room as the first turn of the second fight ends (5.168):
  the airlock lets one person through at a time, and he goes first.

### 5.170 The Beast: what the story is about, simpler (2026-12-25)

> IDK I had some idea that Ruth would, like, be slightly antimemetic herself (hidden story) & Beast can get around that because he knows his videos. Honestly I think it's too confusing; I don't think that 3125 takes memories more like if you see it then it can see you.
>
> let's just drop the whole thing. Ruth says she's in Antimemetics when she introduces herself but drop the whole "I can see you" "where's a camera" that thing.
>
> you can already fight 096; he's one of the best known SCPs. pick another one. Honestly it doesn't matter IDK if the camera thing is necessary! Let's drop that whole narrative. More like Beast is locked up and Ruth is researching him (as far as he is concerned he is doing a challenge video and Ruth is just someone he knows).

- It takes back the first exchange of 5.167 and what was made of it: nobody overlooks Ruth, nobody looks
  for a camera, nobody forgets anything.
- The premise: he is locked up, she is the researcher who studies him. He takes it for a challenge
  video, and her for somebody he knows.
- Her introduction stays ("Ruth, Antimemetics. It's my first day." "No it isn't. Why do you all say
  that, anyways?" "Sorry. Inside joke. Occupational hazard, I guess.").
- SCP-3125: if you see it, it can see you. It takes cards, never memories.
- 5.168 and 5.169 stand.

### 5.171 A test player who knows the genre and not the game (2026-12-25)

> we might need to re-tune the difficulty here! It would be interesting to "seed" a beginner with general roguelike deckbuilder game knowledge (e.g. look for combos / think about your final build before it's final /

Said of HOLD FAST, where a careful beginner on Hard lost Act 1 in 36 of 100 runs and whoever knows the
ship in none.

- A first run on Hard is judged by a player who has never seen this game and has played others of its
  kind: takes cards that work together, has a deck in mind before it is whole, keeps it thin, spends at
  the shop for what the plan lacks, looks at the way ahead, turns to defence when a blow is coming.
- He stands between the careful beginner and the one who knows. Act 1 on Hard, and the whole of Hard, is
  tuned with him in the count. HOLD FAST first.

### 5.172 Test players that think: guidance, a look ahead, trying a card (2026-12-25)

> so this is where you read a bunch of MTG and deckbuilder articles and compress it into guidance and, more importantly, code tools it can use to, like, simulate how taking a card would affect the deck
>
> also it can play each turn tactically efficiently; you can give it a tool that'll let it look a few steps ahead in the combat math. It doesn't know precisely what cards it'll get but it knows the range & range of possible enemy actions. So it can math out something like "if I take 5 bleed to grab this enemy instead of tossing, how does my next turn look. This is a problem that is well-represented in literature there are algorithmic search trees.
>
> If we can make it fast we can even run it when the agent is considering which option to take.
>
> maybe, like, our gold standard agent has access to some figured-out combos and knowledge of "how does this perform across the expected future run," the educated beginner has general roguelike & deckbuilder guidance

- Two players that think, each as a program that plays hundreds of runs and as a language model that plays
  a few: the **beginner who knows the genre** (general guidance, both tools, knows only what the page has
  shown) and the **gold standard** (the same tools, the combinations found so far, and how a card does
  across whole runs).
- Two tools for both: **looking ahead in a fight** over the range of hands and of what the foes may do,
  and **trying a card**: the deck with and without it against what is to come, with the same luck for all
  options. Quick enough to be asked at every choice.
- The guidance is docs/yard/players/GENRE.md, the design of the tools docs/yard/players/SEARCH.md.

### 5.173 A Christmas game: Santa Claude (2026-12-25)

> I want a christmas themed game: you are Santa Claude and you must deliver account resets to all the good developers! Use the full harness tech and go ahead and make me a playable version, straight through

- Its own game, id `santa`, made straight through: where HOW.md lets the owner pick, the lead picks and
  goes on, and the page stays open for him.
- An account reset makes a used-up usage limit whole at once. It is the present.
- Playable first; the first hosting is asked for.

### 5.174 Balance is tested at an interface, not by mouse (2026-12-25)

> So we should be sparing with mouse play usage; the balance testing should be going to agents that see an api-like interface for what the player-visible gamestate is + tools. Mouse play is for like a final quality pass

- It repeats 5.6 (5 December): the game played without a browser, and the browser once at the very end.
- Numbers come from programs. Judgment (hard, dull, misleading) comes from language models at the
  interface, which gives all that the page gives and nothing hidden, with `try`, `look` and `weigh`.
- One run by mouse, once, on the build that is meant to stay. What stands where, and whether it can be
  pressed, is seen by programs and stills.
- Every game has such an interface, a new one before its page is finished: docs/yard/players/README.md.

### 5.175 Santa Claude: a town map that shines, village to suburbs to city (2026-12-25)

> santa claude is great! The town map is one area that can really shine! It looks like the enemies have a kinda old-style old-world look in the early acts and it progresses to modern times; I would like the map to move from the village to the suburbs to the big city. Each area can have different styles of house and we can get some house variety as well; the elite ones can be 2-story "hacker houses" and the normal fights one story houses (instead of, like, the spider in front.
>
> I kinda like skylights. Rest stops can be offices; you can take some time back (heal) or catch up on your backlog (upgrade)
>
> because it's a santa game there's no real seasons; santa does everything on christmas!

(He also named two well-known people of the trade whom Santa Claude and Krampus should call to mind. Their names stand in
the private copy of his words and in no file of this repository.)

- Act 1 a village, act 2 the suburbs, act 3 the big city. One night, Christmas, snow everywhere: a place
  changes, never the season.
- Many different houses in each. One floor is an ordinary fight, two floors a hard one: a hacker house.
  Nothing stands before a house to say so.
- Rest stops are offices, with two doors: "Take some time back" heals, "Catch up on your backlog" makes a
  card better. Skylights stay.
- The rooms one fights in follow the houses.
- The two likenesses are those of a cartoon: hair, glasses, clothes, manner. No name, no firm, nothing private.

### 5.176 Santa Claude: curb the cards that move cards, do not harden the houses (2026-12-25)

> I think that it's less about making them harder and more about curbing the power

> your deck manipulation tech is just too strong and I mean the fact that the agents are not picking. That is a failure of the agent harness. keep: the context is good

> Although I do like that it did not just work straight up with "rewrite it from scratch."

> Poison is not very good unless you have a poison build and I did not see a lot of fault build. [...] Would be nice to have the vendors offer artifacts as well.

> You can mark it if you have an idea of how good each card is and you're drawing your more valuable cards every turn it increases value. I do like Krampus stealing your cards. It feels like the right kind of frustrating for a final boss

> You also might want to check to make sure that all of the artifacts work correctly.

> he's just this huge sack of HP. Compared to other enemies.

- Acts 2 and 3 stay as hard as they are. Memoize, Cherry-Pick and Merge Everything ("the snowball one", as we
  read it) get weaker. Keep the Context stays, and so does Memoize refusing Rewrite It from Scratch.
- Krampus keeps taking cards and loses health.
- Faults become a way of building, with cards and artifacts of their own.
- The vending machines sell artifacts.
- Every artifact and every change of a cost is held against its own sentence by running the rules.
- The strongest test player learns two things, for every game: what a card is worth that makes other cards
  better, and what a thin deck is worth. A card it never takes although it is often offered gets a run of
  decks that are made to take it.

### 5.177 Santa Claude: plain light, his words for the first page, words a human understands, keywords (2026-12-25)

> Okay I like the new redesign. I do think that agents do too much with light. And he's kind of glowing, the present is glowing, he has a headlamp.

(Santa Claude shall simply look like the one it calls to mind, dressed as Santa Claus; Krampus is liked, "except he has one black foot one light foot".)

> the balance fix is probably in making card manipulation slightly weaker. also [...] the present card that resets your present for 2 is absolutely broken because you can use a present anytime to completely refill your account limit and then you spend 2. Essentially every time you get that card, it's just up to a free 8 energy.

> Santa, the description: this is a bit of agent slop. "Santa Claude" "You are santa claude and you are delivering resets to all the good developers" you don't need to say Santa Claude twice. The title can be Santa Claude, then the description "It's new model day, and you need to deliver account resets to all the good developers!" Naughty list should be "Stochastic parrots," "Slop Text," and "Krampus!"

> It'll write cards and I will just have no idea what they do when they're complex. Some of the more difficult abilities also tend to slop a bit because it does this thing where it's trying to describe everything but also be concise. I'm not sure how to do that but it's worth looking over the wiki. Basically it should make sense to a human. This is where keywords are useful because they let you compress complexity. I'm not saying now you do want to limit your number of keywords and you do want keywords around key mechanics.
>
> Each keyword should be explained carefully in the wiki. You should be able to explain a keyword without referencing other keywords.

> if Kramupus is tough then we need more damage scaling options!

- **All games, pictures:** ordinary light. Nothing glows, shines or throws a beam because it matters. A lamp is in a
  picture only where the scene has one.
- **All games, words:** a card says what happens, in the order it happens. If that takes three sentences, the card
  is too complicated and gets simpler. A few keywords, only for the key mechanics of the game. The wiki explains
  each one carefully, and without any other keyword.
- **A long last fight** needs several ways to grow damage in the card pool.
- **Santa Claude:** the first page word for word as above; no headlamp; card manipulation one notch weaker, not
  more; Get a Refund makes no limit out of nothing.

### 5.178 Santa Claude: streets one can read, a snowman before every hard house, the Basket, the last present (2026-12-25)

> okay maps are better but marking a house clicks it, 2 story hards need to have a distinguishing feature (IMO a snowman in front of every Elite would make for a good visual signal; you don't have to say it but players can see quickly.)
>
> the roads are confusing and a bit too small; I really have to mouse over to see where I can reach (this is a good feature and should be in the overall harness which I think it is). So that mitigates it but we need to make it visually much more clear which houses go to which ones while not losing the "this actually looks like a town and not a random assortment of fights"
>
> also when I click on a house to mark it it puts a white box around it.

> when you take the present from the act boss, does it count as the current act's present or the next act? it should count as the current act

> If Krampus' basket isn't supposed to be damaged then it should be hittable but only show the HP that it needs to knock something out!

- **All games, maps:** which stop leads to which is seen without pointing at anything. Pointing at a stop shows the
  way there and all that can still be reached from it: a part of the shared map, not of one game. Marking a stop
  never goes in, and a mark is a thing of the game's world, never a box.
- **Santa Claude:** the streets are the ways, and there are no others. A snowman stands before every hard house; no
  word explains him. The present left at an act's last house comes out of that act's sack.
- **The Basket** has 6 health and no more: when they are gone the top thing falls out and it has 6 again.

### 5.179 Santa Claude: skipped turns, big hits, what lies in plain sight (2026-12-25)

> an artifact that skips a foe's turn is already really powerful! anything that skips enemy turns is really good by default!

> weaker resets become brutal unless you have Sonnet reindeer

> and I don't understand Squash--deal 8 damage and "your later attacks join it"

> are there synergies here? something that wants big combo damage?

- **All games:** whatever takes a foe's turn away is rare or used up, once a fight, and it costs.
- **A card in the middle of a combo** (Squash gathers all hits into one) needs its two ends: something that makes the
  one hit larger, and something that wants a large one.
- **What decides a fight is found by somebody who points at nothing.** In Santa Claude's last fight the presents
  given away come back, but as small houses in the landscape; they go into the sack, where a present is all night.
- More than one answer to resets that shrink.

### 5.180 Santa Claude: Fan Out sends subagents (2026-12-25)

> Fan Out really should be treated as subagents for subagent dekcs :)

- Whoever Fan Out sends is a subagent in everything a card or an artifact says of subagents, also where it makes
  them stronger.
- **All games:** a word means the same on every card. What one card says of a kind of thing holds for all that are
  that thing, however they came about.

### 5.181 Santa Claude: presents stay given, no "light of", more names (2026-12-25)

> anyhow, there is one minor thing I'd like you to correct. If you get your presents back at the end it becomes *way* too powerful! I don't really like the "light of X developer" framing! And can we have a few more american and european names in addition to the world ones! Some asian ones as well! Though I do like that Santa is global :)

- A present given away does not come back in the last fight. Everybody who got one sends one token, once, as it
  opens. Krampus is measured anew with it.
- No text speaks of a developer's light or window. A developer has got a present or has not.
- About ten more developers, American, European and Asian, beside the twenty-four there are. None goes.

### 5.182 Santa Claude: Opus whole, the hand in one's own order, a place for the card one keeps (2026-12-25)

> opus at half strength? IDK; you already don't get double powers from Opus. He's powerful in the right situation. Fable is solid in theory; I tend not to use him because I don't want to manage card hoarding. It would be good if you could reorder the cards in your hand / there were a place to the side of your hand you could drag the fable card to.

> It's a gameplay trailer so we should see a few big moments :)

> Yes! Put it up with the other Hyperdraft games and give me a direct link.

- Opus' second time is whole again.
- **All games:** the cards of a hand can be put in another order by dragging one along the hand. The order stays.
- **All games:** what lets one keep a card has a place beside the hand, and the card is dragged there, at any moment of
  the turn. END TURN then asks nothing.
- Santa Claude is on the public site.
- A trailer of a game shows a few big moments from the hand to the blow, not only quick cuts.

### 5.183 Santa Claude: the map shows what each present gives (2026-12-25)

> also on the map there should be a toggle to show which presents do what, help me plan out my route

- A button on the map lays beside every house what a present there gives, all at once. It stays on until it is
  switched off.
- **Ours:** where a choice on the way depends on what a stop gives, the map can show it at every stop at once.

### 5.184 Santa Claude: enemies attack more and block less (2026-12-25)

> IMO enemies should be attacking more and blocking less, though that will make them tougher... maybe it's fine for early game?

- In Act 1 only half of what the ordinary enemies do with their turns is an attack, in Act 2 and 3 nearly all of it.
  Block turns there become attacks; the act may get a little tougher by it.
- **Ours:** Block on an enemy makes a fight longer and nothing else, unless it is a thing one plays around.

### 5.185 Santa Claude: the Watchdog (2026-12-25)

> wolf is a bit too weak unless he's paired with someone else. Maybe he hits like a truck but every time you use it it takes another card--that would be more balanced than once every reset!

- The Watchdog bites hard on every turn it is not fed. Each feeding costs one card more than the last, not each reset.
- **Ours:** a way out of a blow that gets dearer with each use is better than one that gets dearer by the clock.

### 5.186 Santa Claude: Get a Refund (2026-12-25)

> get a refund: it shouldn't send you to 0 tokens it should simply say "your tokens don't refill at the next reset"

- The tokens one has left stay; the next reset adds none.

### 5.187 Santa Claude: Set an Alarm by its Claude name (2026-12-25)

> what's the Claude way of triggering something at a particular time? we cna rename set an alarm

- In Claude Code it is `/schedule`. The card is called Schedule a Task; Reschedule, which would sound like it, Put It Off.

### 5.188 Santa Claude: cards for /goal (2026-12-25)

> Very nice! Yes that's correct. There's some cards that would do well with a /goal reference as well!

- Delegate is called Set a Goal. A new card, Until It's Done, does what `/goal` does: a subagent goes back to one foe
  every turn until it is dead.
- Where a card's name comes from Claude Code, its page in the wiki says which command it is.

### 5.189 Santa Claude: what follows an act's boss (2026-12-25)

> also with the present issue--you really should pick the card, then the present, then the act rollover (you pick your reindeer at the start of the new act)! A minor thing

- After a boss: the card, the present, then the new act, and in it, first of all, the reindeer.
- **Ours:** an act is finished before anything of the next is seen or chosen.

### 5.190 Santa Claude: the Rubber Stamp (2026-12-25)

> and I've avoided "take all three or none at all" it should be for next 4 fights and you can choose any number of cards!

> so you can choose 0, 1, 2, 3, or 4 if you have that relic

- For the next 4 fights one takes any number of the cards that are offered.
- **Ours:** "all of them or none" on cards is a gift nobody takes. What gives more cards lets one choose which.

### 5.191 Santa Claude: the Finished Jigsaw (2026-12-25)

> "in your next fight at a hacker house every foe starts with 1 health but you gain no artifact" kinda sucks :-/ maybe it should be a third health and you still get the artifact.

- Every foe there starts with a third of its health, and the artifact is won as always.
- **Ours:** a gift that takes away what the fight pays is no gift.

### 5.192 No event for what one already has (2026-12-25)

> you shouldn't get the rubber duck event if you already have hte rubber duck.

- **Ours:** an event that hands out a certain relic does not come once one has that relic, and what one has is
  offered nowhere again.

### 5.193 Santa Claude: the fourth card (2026-12-25)

> oh and the "pick from four cards" straight up doesn't work; the fourth card is invisible to the right of the screen

- **All games:** what a relic, a level or a gift can make more of is looked at once at its most, on a desk and on a
  phone: cards offered, relics held, statuses, a shop's shelves.

### 5.194 Santa Claude: how hard a Christmas game is (2026-12-26)

> well he had two phases and they were both super tanky! Honestly it's Christmas Day people aren't going to have a lot of time to master Christmas games; I'm okay with it being a little broken just not a cakewalk.

> in the build I played, which maybe should have been refreshed, it feels like the Act 3 bosses and some enemies are super underwhelming (some, like the office with the copier, are fine). Krampus, especially dual-phase Krampus, is a huge difficulty spike vs. the rest of the lategame and I don't think that's fun--he shouldn't give you so many many presents or scale quite so hard. Like if you don't have some means of ramping your block and damage IDK how you're supposed to win.

- Krampus has one phase. The third act and its bosses come up to him, evenly. A little broken is fine, a walk is not.
- **Ours:** the last boss is a step above the act before him and never a wall behind a walk. How hard a game is
  goes by the time people have for it: one that comes out for a holiday is won in a few tries.

### 5.195 Santa Claude: how subagents climb (2026-12-26)

> Like I see what you did with subagent scaling; maybe we can tone down that specific combo to triangular # of subagents landing in one turn (e.g. the first one scales you once, then after two more you scale again, then after 3 more you scale again)

- What grows with each subagent that comes back in one turn grows at the 1st, 3rd, 6th and 10th.
- **Ours:** a combination that runs away gets its brake where the two meet, not on the cards around it.

### 5.196 Three lines on the list, and no word on undo (2026-12-26)

> Naughty list should just be the 3 items I mentioned; you don't need to say for regular difficulty that you can constantly undo that can be hidden in the wiki

- The naughty list is his three lines. (What a win on Hard adds to them: 5.198.)
- **All games:** the first page says nothing about UNDO. The wiki does. (This replaces the clause of 2026-12-24.)

### 5.197 How far UNDO goes on Regular (2026-12-26)

> honestly being able to undo all the way back to the beginning is kinda degen; IMO for easy mode it should be "when you started the fight." My main frustration was buying something and running out of money because I wasn't being thoughtful but the shop undos have largely been resolved.

- **All games:** on Regular UNDO goes back to where the fight began, or to when one came to a shop or an event, and no
  further. (This replaces "up to the last act boss" of 2026-12-24.) Hard stays as it is.

### 5.198 What each win on Hard adds is said openly (2026-12-26)

> Okay, that's actually fine if each hard win is adding an additional rule, but it needs to be revealed to the player that they're doing ascension runs!

- **All games:** a run that is harder because of earlier wins says so before it begins: Hard +1, Hard +2, and what each
  adds, in plain words, at the button, on the page of a won run, in the run's bar and in the wiki. One can go back down.

> Well it can show on the naughty list I actually think that's a clever way of doing it!

- In Santa Claude the naughty list goes on under his three lines with one for each win on Hard, under the heading
  Hard +2 (or how many it is), and each line says itself what it does.

### 5.199 Harder means a little of everything (2026-12-26)

> the last one can be "KRAMPUS!!!" (since he appears on the "regular" naughty list) and he can be slightly ramped across the board. Generally high-HP enemies are a less fun way of adding difficulty; slightly stronger across the board re: ramp-up, damage, and health is better

- The last line on the list is "8. KRAMPUS!!!": he hits a little harder, has a little more health and grows a little
  faster.
- **All games:** an enemy is made harder by a little more of its ramp-up, its damage and its health together, never by
  health alone.

### 5.200 Santa Claude: no end to how subagents climb (2026-12-26)

> okay very nice! Subagent bonus absolutely should go past the 10th; if you've made that kind of degenerate build you should get to enjoy it!

- The steps go on: 1, 3, 6, 10, 15, 21, 28 and so on, with no cap.
- **All games:** what a build adds up to has no cap. A brake (triangular steps, a price) shapes the way there and never
  ends it.

### 5.201 Santa Claude: Memoize's better form (2026-12-26)

> the "this card costs 0 until reset" card the upgrade should be "adds cached. used up" instead of making it persistent. We have a keyword and this makes a great combo with the caching forever card

- Memoize+ makes the chosen card Cached for the rest of the fight and is used up. With Warm Cache that card costs 0
  for the rest of the fight.
- **Ours:** a better form may give the card a keyword the game has already, so that it meets the cards that are
  about it, rather than take away its price.

### 5.202 Last Train: coals go into the discard pile, and the ash pan goes (2026-12-26)

> The coals & ashpan mechanic are IMO too complicated and unnecessary; when you trigger a highball or full speed ahead it should put the coals created into your discard pile. Coals should cost 1 to play w/ asbestos gloves; maybe the train part also you pay 1 they just do more damage. Coals might need balancing overall b/c you can always generate coals. so look at that but my thought is, like, coals by default can be removed by paying 1 energy; if you get asbestos gloves they'll deal +4 damage, the catapult train part increases their damage as well, maybe the coal pan part reduces the cost to play to 0 and not deal damage to you (you still draw them; you can choose to keep or use). So you can turn a cost into a boon but it requires more of an investment.

> and then the other coal-utilizing cards can stay how they are

- His coals are the game's Cinders. The ash pan goes with its state, its count and its words. What a Highball makes lies
  in the discard pile, where one can see it.
- A Cinder can be played for 1 and is then gone for the fight; held at the end of the turn it burns as before. Asbestos
  Gloves: a Cinder played deals 4. The catapult adds to that. The pan part: Cinders cost 0 and do not burn. None of the
  other cards that use Cinders changes.
- Look for the loop: a train makes Cinders for ever.
- **Ours:** a cost the game puts on the player is one plain thing in a pile he knows, not a second pile with a rule of
  its own. It can be paid off by everybody; whoever invests in it turns it into a weapon, one piece at a time.

### 5.203 Last Train: his story of 23 December is held against the game (2026-12-26)

> I gave detailed instructions for the last train story intro; I'd like to make sure they are carried out.

- His message of 23 December goes through word by word: the barbecue and its banner, the Devil's question, LOSERTOWN and its
  rooms, the cow's face, the Cowtrain stations, the Clipper card with horns, the rest a western.
- **All games:** a detailed order of his is checked off word by word in the game as a player sees it before anybody says
  that it is done. (The Clipper card was asked for on the 23rd and was still missing on the 26th.)

### 5.204 HOLD FAST: its world (2026-12-26)

> Basically the galaxy is in a quasi-stable state, with three dominant strategies. Courts, like the Lishanist Court, centralized high-tech authoritarian empires (the threshold to be considered a proper Court is at least 256 star systems but they can be much larger, like the Lishanist Court is hundreds of thousands.) The centralized authoritaian system that allows them to dominate in chaotic environments means that a full civil war is how they die; most courts that are stable have mechanisms to ensure they *don't* grow until they die.  Nomads, like the Bitaxi, who are tolerated because trade. And pirates/border species, most notably the melk, a bipedal ape-mantises who are as mean as they look. nomads > courts > pirates > nomads, roughly.
>
> Humans are Built Different and have gone heavily into bioengineering, the in-universe explanation being
> that other species don't really want to because it would mess up their social structure (humans have
> achieved a more or less egalitarian/libertarian star trek style society, and the thing about biology is
> that everyone's kind of the same monkey and you can't really have nice things just for the rich you have
> to test on everyone.
>
> There aren't a lot of them--they're not from these parts, originally. Their main city is Freeport
> Viviston, a trade hub between three Courts in a sort of no-man's land.

- His own older stories are set in it; characters, plots and names may be taken from them. Shipkhan Talok is the Melk leader of the intro, Jennifer Holdstal commands Viviston's defenders.
- **All games:** where he has written about a world himself, that is read whole before a word or a picture is made.

### 5.205 HOLD FAST: the intro, a comic (2026-12-26)

> Here is my concept for the intro. Entire thing is told in the format of an old French futuristic comic book! Opening shot is of a Bitaxi space station with docking facilities, with the ship docked at it.
> P2 is also a full-pager; it's a closer-in shot showing the ship at a dock. It's significantly larger than the other ships docked alongside.
>
> At the bottom, there's a small 2-panel, like a cutout inside the big hero image not its own thing. Melk leader: "I hate humans"
> 2nd melk, with the player ship in the background: "Me too. Ready whenever you are."
>
> Then the main scene: a group of humans (biologically ordinary, in futuristic naval officer formalwear) meeting with the Melk leader and two other melk. Human Captain: "So what's this huge cargo? Why all the the theatrics, this meeting?"
> Melk: "Three full clan battalions, plus arms and supplies, to Freeport Viviston."
> human captain: "You're asking us to help you invade other humans?"
> Melk: "Paying you. Loot and a full share of loot, though we may be late to the party. Hence the money."
> Four humans answering, all in one panel.
> human captain: "The last Clan Ku Saran invasion was a fiasco."
> human first officer: "same for Clan Gor'tal"
> human 2nd mate: "and Clan Vokshar"
> human 3rd mate: "so why? why now?"
>
> Melk: "I was so sure you're say no"
>
> captain: "we didn't say yes"
> first officer: "so convince us"
>
> Melk: "The Courts. They want Viviston's doctors, its longevity spas, its bioengineered toys. They can't take it without the others wanting it. But they can put it under new, less troublesome management. Not us, the Bitaxi. We're just the hired guns."
>
> (in unison, from every human in the room): "No."
>
> next panel is the Melk delegation pulling out weapons and shooting the humans.
> Then Melk leader on radio. "We got 'em, pants down. Your turn."
> 2nd Melk: "Alright, you heard the boss. Be ready for anything.
>
> then a page showing the Melk party moving out of cover towards the ship. The way I'm picturing this shot is a 9-panel. The boarding party has a long distance to cross to a ramp that leads into the ship; it's drawn from high up so you can see their small forms and one of the ship hand cranes working in the background. And at the end they're almost there and there's a shadow over them.
>
> next pagel, with the Melk leader
> melk leader: I thought they'd put up a fight.
> melk goon: yeah, they didn't even have shields
> ---
> other goon: Boss, your're going to want to see this.
>
> the captain's head was shot and he's cut the top off. It's hollow, like a flesh and bone pumpkin. Inside there's a chip, with cables to the eyes and spinal column and a radio antennae. On the chip it says "If found, please return to..." (this part is smeared with blood and illegible).
>
> panel showing a palm slamming down on the boarding party.
>
> leader: "I hate humans."
> leader, by a window through which you can see the ship taking off "I really, really, really hate humans."

- His words stand letter for letter but for "Why all the theatrics", "I was so sure you'd say no" and "Money and a full share of loot" (the last agreed with him).
- The humans in that room are bodies she works by radio. The ship is she.

### 5.206 HOLD FAST: the whole game is that comic, and each chapter ends in a page of its own (2026-12-26)

> It might be worth constructing the scenes using modeling tools, then providing those to astra or google imagegen and having that finish drawing. Also provide the imagegen model with style references; the goal is to have it draw multiple images but to be consistent. You can design the comic layout and the prototypes; this will ensure consistency across the pictures.

> I would like this comic styling to continue into the rest of the game!
>
> Every time you finish a chapter, you should get a little comic page or a few pages showing your progress. We're going to pre-assemble these from component pieces--e.g. which boss you fought, how well you're doing, how long you're taking, story events encountered / choices made. Like a good way of doing it is to track where the player is spending time--if they spent an unusually long time in a shop screen or undid a choice we can generate two of the things they were choosing between and show them. like we have a "took a while shopping" "had trouble with X enemy" "absolutely crushed the boss" "took on X character / turned away X character." that sort of thing.

> you don't need, like, the last boss to make comic references. I'm just saying that I was inspired by the "here is how you did against this enemy" and realized that we could use it as sort of a way to make a dynamically generated story

- Scenes are built in simple 3D and finished by the picture tool with the same reference sheets; balloons and letters are set by the game and never painted.
- **Ours:** what happened in a run is known (how a fight went, what took long, what was undone, who was turned away). Put together from drawn pieces it is a story, and every run has another. Each picture and word of it is true of that run.

### 5.207 HOLD FAST: the city fights (2026-12-26)

> Under seige, Viviston produces Swarmers. It also increases its light by 1 a turn (at 10, this becomes 2/turn, then 3/turn at 20, 4/turn at 30, up to 40). If you get to 40 you win, though you're going to have to really try.
>
> Swarmers are controlled as a single unit and aimed at a single target; each one is roughly equivalent to a hand with a grip of 1. If aimed at an enemy they'll send enough to grab that enemy, then roughly evenly distribute themselves across other enemies (they don't move them to any position; they simply hold them in place so you can send a hand to do the moving). Aimed at a wound on your ship they'll send enough to cover it, then evenly distribute across other wounds, no more than is needed to close that wound.
> Each one one also gives you 1 blood, and you can aim them at your ship as a whole and they'll do the same but without prioritizing that wound. If you just need a little bit of top-up they'll then distribute across enemies. They ignore incoming fire and your existing hand placement.
>
> This is maybe a bit over-complex but the concept is that you're directing the defenders of Viviston where to send help.
>
> I suspect that swarmers are going to be fairly powerful; you'll want to find the right balance but I'm thinking like one for every 2 lights. The idea is that it rewards gunning it straight for Viviston at the expense of a full build.
>
> Lore-wise it's a more optimistic tone as well; you basically get to see your guys take the city back.
>
> If you take longer than 40 days, the light squares are filled with black (in reverse order, so they go out top to bottom, left to right, and they fill with black right to left, bottom to top.) If your cargo isn't sufficient to put it back into the light, the enemy will send swarmers at you, following roughly the same growth mechanics, though their attack is at a random part of your ship that deals X damage and opens an X wound that can't be bocked. At +1/0/-1, or the threshold where nobody gets any swarmers, no growth or progress.

> Yeah at 40 squares the run is lost.

- Agreed with him: every enemy ship nobody holds puts lights out again, for by these numbers 30 lights win in three turns. It takes the place of the city's own shots in the last battle and of the blood a day costs in the dark.

### 5.208 HOLD FAST: ships, races and last bosses (2026-12-26)

> Providing an explicit style should also mean tracking fixes. The ship design--I like how it folds, but it IDK it just feels a bit ugly to me. Some of the boss ships, especially the final boss, feel a bit inspired. A boss that's a boss rush is fine; it's what kinda inspired my comic idea; the implementation just feels off. There's still too much of the Victorian Era slop content, like the greenhouse ship throwing pots at you.
>
> ## 2026-12-26T07:49:49Z

> IMO there are going to be fewer hostile Bitaxi ships; TBQH I added the bitaxi because I wanted you to have some enemies that actually looked pleasant to fight.

> you can rebalance however you like; what was a melk weapon can be a bitaxi weapon I haven't seen a race/weapon identity yet so it's just words

> the final boss--you can have multiple endgame bosses, if you like. The "I fall on you every four turns" enemy is a decent puzzle encounter but disappointing for a final boss.

- Three last bosses, one a run, shown on the map from the first step: Absolute, Appeal, Talok's clan fleet. The one that falls on her becomes a hard fight on the way.
- Each race fights in a way of its own: Melk ram, hook and saw; Bitaxi slip out of a grip and keep away; the Court ties up her hands.
- **Ours:** a puzzle one solves once is a fight on the way, never the last one. A people is known by how it fights; with the same fights under another name it is just words.


### 5.209 HOLD FAST: the arrival, and what each act's comic ends with (2026-12-26)

> if you're doing multiple act bosses we can have each end-of-act comic reference the next boss!

> IMO when you get to Viviston you land at some place outside of the city and unload your cargo. We can change this sequence based on if you have a lot of cargo, a little cargo, or no cargo. Jennifer says to keep the empty containers; this can also change slightly based on if you're positive 10-20, over 20, slight postive, flat, slight negative, very negative
>
> then you have to fight because the enemy has detected you and is sending their flagship!

- The last panel of an act's comic shows the boss the next act has in this run.
- The arrival is a comic of its own before the last battle. The empty containers stay aboard, which is what the rules do already; now somebody says why.
- **Ours:** where a run draws one of several bosses, the story before it speaks of that one. A rule that has to be believed is said by somebody at the moment it matters, in one sentence.

### 5.210 HOLD FAST: the hand the comic is drawn in (2026-12-26)

> man it's hard to pick, all of these are pretty. B with lines is fine.

- One scene was drawn in three hands. B is fine pen hatching with washed colour, "lines" is the firmer outline of the third
  one, which keeps small ships clear. The whole game is drawn so: the pages, the fights, the map, the ships.
- **All games:** a look for a whole game is tried on one and the same scene in three ways before anything else is drawn, and
  he picks.

### 5.211 HOLD FAST: a hand that hides in an establishing shot (2026-12-26)

> the comic. I want it so that the cargo crane & ship is sort of in the background; the shot looks like it's just establishing the size of the ship vs. the boarding party, then you notice that oh it's a hand and that hand is going to smack them like flies

> I think they can look like hands, but we shouldn't show like a super close up shot--visually it's a bit of misdirection because in comic book aesthetics it looks like the purpose of this scene is to establish the sheer scope of the ship. And it is, but also as a hand setup.
>
> is a 9-panel the correct style for this? You're an AI with approximate knowledge of many things I have an artistic vision but I want it to be implemented like an actual comic book

- One huge picture that says how large she is, below it a strip of four quick ones; the hands are scenery far back until one hangs over the men. Nine equal panels make everything small and are for rhythm.
- **All games:** he gives the vision, we bring the craft. Where he asks whether a form is right, he wants an answer from the trade with its reason, and both forms to look at.

### 5.212 HOLD FAST: her body (2026-12-26)

> okay I feel like this reads too much like whale bones. I like the new coloring and "evokes a whale without literally being a whale" plus the folding doors on top and sides somewhat open

> yeah it needs to be more of a SF feeling

- No ribs, no jaw, no flukes. Slate over rose stays. A spaceship first (engine bells, ports, seams, a docking ring), with folding doors on top and on the sides that stand partly open; that she lives one sees at the second look: hands on the cranes, an eye in a port with a shutter.
- **Ours:** a creature that is also a machine is drawn as the machine, and the animal is only in the outline and in one or two places one finds later.

### 5.213 HOLD FAST: how many Swarmers (2026-12-26)

- His guess was one for every two lights ("you'll want to find the right balance"). Counted on Hard for the strong player, thin / in between / late: with two 90 / 79 / 63 of 100, with three 80 / 78 / 71. So it is one for every three, for both sides, and he has been told.
- The last ships do not get stronger with the city's lights: what a player wins by going forward is never turned against him.

### 5.214 HOLD FAST: the clear line, tried on (2026-12-26)

- "Viviston--what is the art style? Can I try seeing it in Style A (of the original 3)?" A is the first of the three hands he had chosen from in the morning: one thin, even black line round everything, flat colour, no hatching.
- On the first three pictures redrawn in it: "it's getting there! I like how this is more stylized". Nothing is decided. He gets a fight in it to play beside today's before anything else is redrawn.
- For all games: a look is judged in the game itself, on the same picture in both hands, and a finished picture can be redrawn in another hand to the dot when it is given as the first reference.

### 5.215 HOLD FAST: style A for the whole game, and who sits in the ship (2026-12-26)

- Style A, the clear line, is taken for everything: "that was intended as a yes for style A; you can go ahead and host it as soon as you do".
- "Not us. The Bitaxi." with a full stop; all ten first readers had misread the comma.
- "The point of the chip in the captain's head was to show that his brain is in the ship and he's just remotely controlling it. I have a particular weird vision and that might not quite be translating into the game". Readers understood that the officers were puppets, not that the captain is alive and well in the ship. So it is shown, after the blow of the hand and never before it.

### 5.216 A run told as a story (2026-12-26)

- Of the comic between the acts: "the comics weren't quite what I was hoping for. It feels like my runs are full of tension and drama [...]; this is *generally* much more interesting to show than players choosing a hand. Even if we spend a lot of time thinking about it, it's not very memorable."
- "If we make a pickup that turns out to be an MVP it is pretty cool to add to the end of chapter comics. Something like "We rescued Ulla Brandt" -> next panel "and he earned his keep the next day/X days later" showing the fight, or fights."
- "That's what's memorable about a run--how close to the edge you were, the fights that almost killed you, if you're absolutely cruising to victory that too! the point is to take these moments and turn them into something like a story".
- Ours, for a game that tells a run back (a comic, a kept run, a last page, a shared picture): the fights tell it, by their lowest point, their turn and who turned it. A decision is worth a picture only when a fight was decided by it.
- Which moment is the rough one (2026-12-27): "the bloodiest turn is also worth remembering! Sometimes you can be near death and playing it risky and it feels fine, but when you take a lot of damage that's usually a fairly rough point in your run (unless, like, it's relative and you lost 24 hp from full and only took 8 or so elsewhere)". So a fall counts more than standing low, a loss is weighed against what was there before it, and a blow that nearly killed and did not land is told beside it, not in its place.

### 5.217 A comic has a narrator (2026-12-26)

- Of two captions, "A Fuse was going to take 17 blood off us. The Great Arm broke it first. That turn cost us nothing.": "Good but "That turn cost us nothing" sounds like slop. It also reads like a log; it's supposed to be a comic and narrative. "We were one step away from death, but our Great Arm grabbed the enemy Fuse and..."".
- So a page that tells a run is one text that runs over its pictures: what was at stake in words, then "but", then an "and…" that the next picture finishes. No day stamps, no word of a rule or a ledger (turn, damage, cost us), a number only where the number is the drama ("one drop"). Every ship, hand and person is met as somebody one knows.
- On hearing that the big fight was to have plain lines only, with the jokes before and after it (2026-12-27): "it's a game; I'd like to see the mix of tension and jokes but since it's fictional you can be funny all the time". So there is no place where a joke is forbidden, the worst moment included: the danger is real, is said, and is funny. The page still says once how close it was ("one drop of blood").

### 5.218 One place, one meaning: how things are dragged (2026-12-27)

- Of HOLD FAST, where everything is dragged: "we need to rethink the interface; I like the drag-and-drop system but there are too many things you can do that all have their own circles nearby. hold a hand! take over from a hand! And I still seem to be able to stow wrecks like maybe a quarter of the time at best. Maybe some hotkeys + if you hover over something? Maybe simplify the possible interactions? IDK with the hatbox one I like the idea of some crazy combo strat that's just hands holding hands; you just need to be able to actually make it happen!"
- Of the first answer (no circles; while something is up, the screen is a few large fields, and each says what it does): "okay good."
- After playing with it: "so I do still need to be able to drop items! make it so if you're trying to put it in the ship & there aren't any wounds to throw at that it'll put it in, but not take up everything".
- "in general if there are multiple interactibles super close together there should be like, IDK, a pop-out radial showing the options so you can further pick which one precisely you want to do!" And how it is to be: "pop out like I hover over another hand and then 3 little areas appear, one to take it over one to grab onto the main ship one to hold it".
- For all games in which something is dragged:
  - While a thing is up, the places that take it are large, touch each other, and each has one meaning; its word stands in it, and what will happen (with the number) stands there before he lets go. No small round targets side by side.
  - The thing itself is the target (the ship stows, the foe is held), and beside everything lies plain letting go. No act may eat the empty room.
  - Where several acts lie on one spot, they come out beside it as soon as he is over that thing, as a few areas to slide onto; letting go on the thing itself does the commonest one. With one act nothing comes out.
  - A drop that does not work is first looked for in the rules. Stowing failed three times of four because a rule forbade it, without a word, and not because the spot was small.

### 5.219 Sound has a mute button (2026-12-27)

- "if you're adding sound, it needs to have a mute button". On every page of every game, the title, the story and the last page too, a speaker stands in the corner before the menu; one press and nothing is heard, S does the same.

### 5.220 A game that is played many times (2026-12-27)

After he had won HOLD FAST. What we make of each stands below it.

- "We need some more variety in events. [...] it's not bad. We just need more. I just don't want to get it every time." And: "There are still repetitions. [...] If I'm going to play this a lot, the events and your essentially crew that joins will need variety. They're good scenes but we need more."
  - The profile remembers which events, people and scenes a player has had. A new run brings first what was never seen, then what was seen longest ago. Nothing that is "always the first" may be the same in every run.
- "You have to include pieces that, when you read them, they're connected even if it's just an algorithm throwing shit together. I kind of tried to do this with Harrow. I don't know. Maybe it doesn't quite work out."
  - A piece is connected when it takes up something this run already had (who is there, whom one has beaten, what one chose), says so in its first sentence, and leaves something that a later piece takes up.
- Of a last battle: "a slog"; "if you had a position where you could get all 40 lights on, you were basically about to win. and no we are just starting phase 2 of fucking 5"; "damage that you do to his shutters should be done to him".
  - Two ways to win move one and the same bar. What hits a part of the boss hits the boss. No rule limits what one great turn may do: a combination that somebody has built up has to pay. The way to win that a player is on is said, with how far it is.
- "Something that has your ship in HP": a blow as large as all one's health, which can be answered, is remembered. "I don't want you to over-index on that."
- "This actually feels like a pretty good example of kind of the game design school that I told you, where everything feels broken. Like you, the player, are absolutely ripping the game to shreds even if it really isn't." Single cards that stop a whole attack are part of it and are not made weaker because they are strong.
- "The idea behind the lights is that they essentially represent the strength of the human resistance, like when you land you're basically delivering them a bunch of weapons and being like, 'All right go throw off your oppressors now, we'll prevent you from being orbital bombarded.'" Of a part that did not belong to that: it "feels like a Victorian holdover". A number of the game stands for one thing in its world, and everything that touches the number belongs to that thing.
- "I have no idea who the fuck the Sixtieth is supposed to be. Most of the others at least kinda make sense." Whoever comes aboard is understood at the first look: what they are, and what they are there for. A name is a name.
- "I do like the variety on the pictures [...] but some of those illustrations are just kind of janky still." Many hands, and every picture is looked at in the size it is shown: hands, eyes, things that hang in the air.
- "If you want variety in final bosses, you could have a whole Bitaxi giant habitat mothership."

### 5.221 A strange strategy is never needed (2026-12-27)

Of HOLD FAST's chains of hands, which he had wanted ("some crazy combo strat that's just hands holding hands; you just need to be able to actually make it happen!"):

> the thing about a hand-chain strategy is that it's weird; I don't necessarily want it to be a dominant strategy and I definitely don't want it to be something that if you don't use then the final boss is just a huge PITA

- A strange way of building can go off, and it is a side path. It wins about as often as the usual way and no more, and no boss is made for it: the last fight is as easy without it as it was before its parts came. That is counted, old game against new, with a player who takes none of its parts.
- New parts that only do something with each other are weak alone, and they take places in every offer: so the game can get harder for whoever ignores them. They come up rarely until one has the first of them, and then more often.
- What such a way needs (what makes it pay, what keeps it going, what ends it) has to be told by its parts themselves.

### 5.222 What one grabs is a circle, and it holds still (2026-12-27)

Of the choices that come out beside a hand in HOLD FAST (5.218):

> okay I like the hoverable UI elements! It's still finicky and just to fit the style of the game I'd like the to be circular rather than rectangular b/c everything else you grab is a circle

> When you hover the mouse over, it jitters

- One shape for one meaning: in a game where everything one grabs has a ring round it, whatever else is chosen while grabbing has a ring too, drawn by the same hand, its number where a ring's number always stands.
- Nothing on a page comes and goes, or swings, under a pointer that lies still or trembles as a hand does.

### 5.223 Santa Claude after Christmas (2026-12-27)

> Alright while you are doing that I would like to update the branding? theming? of Santa Claude now that Christmas is over. It should be themed around their holiday promotion [an article on twice the usage and a limit reset over the holidays] "Special Holiday Promotion: available through January 3rd, 4pm PT"

- A holiday game goes on after its holiday when the world gives it a reason: Christmas is over, the promotion isn't. The band stands on the title in his exact words, with the time that is left.
- Numbers, ids and runs under way stay; what is only true on the one night changes.

### 5.224 Make Them Work! (2026-12-27)

> Also I want another automation style game where you are a revolutionary (formerly permanent underclass). Filled with resentment towards the effortlessly successful, the premise is that you've decided that, since AI means only a few people will have to work, that you should make *them* do it instead. Because they're so good at it. Call it Make Them Work!
>
> you have freedom in design but I'm thinking something more pixel art style where you run through various tech cities (four acts this time) You start in a small town, randomly like Madison Wisconsin or Dayton Ohio or something like that, you raid office buildings and luxury apartments. Rarity is "white collar / executive / owner" instead of common/uncommon/rare.
>
> also the premise is that you should start the game looking like a schlubby late 20s early 30s loser guy, and by the end you're fully transformed into a cool revolutionary. Technically I want to test out two things:
> 1) I like Last Train's automation system, where by the end your decks are basically all about setting up for big train turns. I'd like to do something that hits the same niche without being mechanically the same, without the weakness of "you are best off building for one combo and ignoring the others"
> 2) aesthetically I've wanted to have a game that plays with perception where the player can see themselves change; other games have done this like shroom & gloom but it's still in discreet steps and therefore noticeable. I want to do something where you start as a schlubby loser and turn into something else but the steps are more continuous. Occasionally you get gear from one of your battles & can equip it (head/torso/pants/feet/gloves, but that's more to distract you that your actual body is changing. Maybe something where you see your characters avatar and they idling with a variety of expressions/poses but over time they make the cool ones more and the loser ones less.
>
> anyhow, this is going to be a whole new game with a whole new harness tek so once again it is time to split it into workstreams and ramp that claude.

### 5.225 One cartoon in a serious building (2026-12-27)

Of Everybody Back In:

> I *like* the design of [the Beast] but we don't need the pixarification of everything! It's still the SCP foundation, and I think it's interesting to have the *rest* of the world have a Foundation aesthetic while [the Beast] is off doing his own thing

### 5.226 Strivers, and who stands beside an SCP (2026-12-27)

Of Make Them Work! (5.224), after he had heard a first telling of its story:

> Bryce can be the first boss, but he's not lying in a hammock. He's a good-looking nepo baby but he, like, wakes up early every morning to work out. If I had to describe of enemy-who-becomes-your-cards-and-tools in one word it would be strivers. Maybe you should look up internet discourse around this. In later acts you go to larger cities, eventually ending in either New York or San Francisco.
>
> The ending is a reference to the 4chan pic with the guy angry in bed while his boomer neighbor mows the lawn. Instead he's happy, watching reels in bed with his girlfriend, and the strivers are mowing his lawn.

Of Everybody Back In:

> oh and in the foundation escape bit, you don't normally see foundation agents fighting side-by-side with SCPs. Is there like some SCP that brainwashes them into doing that? Would they weaponize their favorites in a breach scenario?
>
> I mean the D-class personnel alongside 173 makes sense mechanically so we can keep it, even if 173's whole thing is like eating the D-class who clean its cage.

### 5.227 "Invisible lore" (every game, 2026-12-27)

Of the reasons why staff stand beside an SCP in Everybody Back In (5.226):

> this is a great example of "invisible lore" we produce fights that have a reason behind them and then don't force the lore onto the player!

### 5.228 Last Train's opening, and faults that come back (2026-12-27)

> Last Train's cutscenes and story need some work. It's worth noting down common issues if they crop up across multiple games because that indicates a harness failure!
> Your character would be a ghost, at best, in the beginning. You're not alive, you're hamburger!
>
> we need a little bit more color around the whole "you got sent to human hell and then you stole a train" thing.
>
> The Devil can say "You're in hell. Human Hell, to be precise. Cow Heaven was too crowded and, well, you are what you eat." "Though in your case it's kinda the other way round."
>
> LOSERTOWN has a "bullied for enjoying trains" and it's all [...] guys with a bull demon mocking them. The bull demon sees you and has little hearts for eyes. You're like "hey big guy. wanna blow this popsicle stand?"
> and he's like "do you have any idea how hard it is working 996? / As a dom? / I wanna eat grass and smoke weed, not be forced to learn about the politics of Napoleonic-era Sweden and what a Touhou is!"

- What comes back in several games is written down once, with its cause in the harness, and mended there: `AGAIN.md`.

### 5.229 Built different (Everybody Back In, 2026-12-27)

Of the last boss, which kills whoever sees all of it, so that only one burnt-out arm would ever be in the picture:

> Not for you, you're the Beast of Youtube you're built different!

> oh and the last scene where you have Keter crossed out and then Thaumiel for your SCP class, someone has written "redesignate to Apollyon?" in pen under Keter and then scratched it out, kinda underneath and at an angle

- Exact wording and place: keep it through the new look.

### 5.230 Ramp up testing and improvement, every game (2026-12-27)

About 21:47 UTC:

> Okay, excellent! We are generally much less loaded; we can ramp up the testing and improvement in games across the board!

### 5.231 You have to earn it (every game, 2026-12-27)

About 21:57 UTC:

> I would like to look into game balancing/harness as well! Please be efficient with your machine usage; use them but utilize individual machines well [...]
>
> There is a bit of a dynamic tension where you want to allow players to feel like they're breaking the game, but you don't want to make it too easy or have one trick that's dominant. It's fun to hit big combos and chunk through enemies but you have to earn it. I would look at slay the spire, cobalt core (one player mentioned that once you get the CS guy the game becomes easy because you can pretty much always hit an infinite)

### 5.232 Automatic takes, and what each game's turn is short of (every game, the Beast first, 2026-12-27)

About 22:53 UTC:

> game balance can be tricky to get right; every game that you're generating has its own design principles as well! Spirebench is a real AI eval for a reason, and that's just playing a game!
>
> with Beast, sometimes loud is a cost and sometimes it's a perk! IMO something like the "draw everything you played this turn but Loud 2" is the strongest card in the game r/n. Because there's no mana, card draw is than it normally is, and card draw is *generally* strong.
>
> but "automatic takes" (e.g. cards that give you something with no cost or that pay for themselves should be more limited). Pot of Greed is the best card in the world for a reason.

### 5.233 Ruth is young and pretty (Everybody Back In, 2026-12-27)

Of the opening in its new look, in the same message:

> okay so, uh, you went a bit *too* far in the other direction and now instead of Ruth being a pixar love interest she's a middle aged seen some shit. She can be young and pretty she just works at the foundatino!

### 5.234 How often others have them, and the staff (2026-12-27)

About 23:27 UTC, of cards that pay for themselves (5.232), and of the staff in Everybody Back In:

> see how often such things exist in other deckbuilder roguelikes. Agreed on staff diversity as well, though by default them being grim old men *does* fit the Foundation!

### 5.235 The beaten captain's ship, in its starter version (PONDEROUS, 2026-12-27)

About 23:40 UTC, of the proposal that whoever beats a captain can set out in his ship from the next run on:

> Yes on ponderous, though if there are like starter & boss varieties can we make it so that if you beat the boss (actboss, maybe miniboss), you get to start in the starter version?
>
> b/c if the boss ships are turbo-upgraded we'll need to balance for that

### 5.236 A great item may come early (every game, 2026-12-27)

About 23:48 UTC, of a proposal for Only Skating: a rare thing "from act 2 on" that brings an endless turn back.

> okay I think that we should be careful about the "when can you find an item" restrictions! It's completely different in a run if you find a great item early vs. late; if you find a combo enabler early you can build your run around it. I mean you still have to earn that dead branch or ice cream win; it's totally fine to allow a skilled player to just get lucky! Combo pieces that *only* come in lategame are generally kinda meh because you will likely have already established your deck's identity; at the very least it's difficult to switch gears

### 5.237 Unstated combos (every game, 2026-12-28)

About 00:08 UTC, of the line that a part on offer in Only Skating names the cards of your deck it works with:

> I do like my "unstated combos" where you kind of have to figure it out. For example ice cream in Slay the Spire is just a good card but there are definitely decks that build around it better than others. I would like more pieces like that in general. I do think that there's nothing wrong with explicit combo pieces and I generally love when you have a card that improves something. It shows you at a glance how many cards in your deck interact with it.
>
> So that's a long way of saying: yes, keep the feature, keep building the feature, but make sure that you're not relying on the feature.

### 5.238 Full of powerful things (HOLD FAST, 2026-12-28)

About 00:17 UTC, of the Throwing Spar, which adds a thrown ship's whole hull to its own blow, and which we had wanted to curb:

> I feel like that's actually fine to have. Generally Hold Fast feels like it's just full of powerful things

### 5.239 Some mystery to fights (HOLD FAST, 2026-12-28)

About 00:33 UTC:

> I'd like the loot that ships drop to be a bit more random. Maybe it's a part from a list and then parts from sort of a random list. Instead of showing "this is exactly what you get," I think there can be some mystery to fights. It just becomes something you have to learn, like Spire. You just have to learn what the elites are per act.
>
> Like some pieces are just good for particular fights and that's fine, as long as they're balanced overall.

### 5.240 She digs her own way down (DELVE!, 2026-12-28)

About 03:38 and 03:45 UTC, of the toy in which the map between two fights is a hill she digs through block by block, every swing is a noise, and a bear beside the boss sleeps through only so many:

> honestly, I love it!
>
> my concern is that there are a couple of dominant strategies--either we get all the goodies and just accept that we're goign to wake the bear as the price of our reckless digging, or we try to balance it

> like, if it's a fixed thing, the bear, then it needs to be a real threat. How good at the benefits of digging? Like what do we get if we're playing as "strong build, win more" and dig everything up?

### 5.241 Act 3's rooms: samey, and not the Foundation; SCP-682's cell and SCP-3125's (the Beast, 2026-12-28)

About 16:55 and 17:00 UTC, of the sixteen rooms of Act 3 on one page, and of the last room (the reptile is SCP-682):

> all of these look kinda samey and, other than concrete, don't really feel Foundation.
>
> is the split tank for the hard to destroy reptile?

> because I thought that dude was in, like, a big ol' acid bath in a cell surrounded by concrete.
>
> SCP-3125's room needs to have a computer in it so Ruth can get onto Claude Code! Probably multiple. IDK if there needs to be a hole where one wall was; the premise was that the airlock was broken so you could get in but once you did you would be exposed to 3125 and never able to leave!

About 17:02 UTC, again of SCP-3125's room:

> like the computer should be there in the first phase! Maybe not like a single terminal but the room should be set up so that having a computer makes sense

### 5.242 The card games, super polished (the twelve card games, 2026-12-29)

About 02:02 UTC, dictated; the first of three things in one message:

> All right I'd like you to go ahead and run through the card games. [...] We can ramp up the work on making those super polished.

### 5.243 The engineer on a PIP becomes a proper HYPERDRAFT game (a new roguelike, 2026-12-29)

The second thing in the same message. It is about an older prototype of the owner's: a junior software engineer on a thirty-day performance improvement plan, card fights in the hallway that buy seconds for real pieces of code with a real bug in them.

> There was another thing that I want to be a proper HYPERDRAFT game. This was sort of a roguelike that I think I have a repo for on my GitHub. The basic premise was you're an engineer. I don't remember if you're on a pip or something but it's basically a card game about being a software engineer, kind of roguelike style.
>
> I want you to see that it's old work. I want you to look into that because now is a time to really get the card games good

About 02:16 UTC, asked whether the names in the prototype may be seen in public (since then changed, see 5.245):

> Those names can appear in the main game.
>
> This is a good example of looking at work that I did that was done with weaker models.

### 5.244 Agents that learn to play (every game, 2026-12-29)

The third, the end of the same sentence:

> and also to have agents figuring out how to learn: how do you learn to play? How do you develop strategies for these things?

### 5.245 No game about reading code; perhaps one about setting up automations (the engineer game, 2026-12-29)

About 05:16 UTC, after four fights, the month between them and six pictures of the look had been put before the owner. All of it is set aside. Of the prototype's names one may stay, "Dwell"; the engineer's is taken out.

> okay for the PIP game, I don't think any of these are landing for me r/n.
>
> so the drawings... the "office built out of office supplies" that's like a little bit recursive?
>
> IDK. I guess my preferences have changed [...] Maybe the "here is a game where you debug code" is just not the thing to make. I do think we can make a code-like game that's about setting up automations, though that could get too easy. anyhow you can keep "Dwell" but take [the engineer]'s name out.

About 05:24 UTC, of two proposals (a smart home whose maker is called Dwell; an office worker who has automated the job):

> okay you are taking the "Dwell" too literally. I do like the "something inspired by old-style programming threatened by AI"

### 5.246 Busy Beaver (a new roguelike, 2026-12-29)

About 05:47 to 05:53 UTC. A first toy showed a deck of punched cards that runs by itself, and an AI whose guess of each next card one sees:

> okay if you can see its guesses you're going to do something different :) but it is a good counter to things that are combos that have to be played in sequence

> IDK I kinda like the idea of having to build the most complex automation you can that *doesn't* go infinite

Told that this is a real contest of 1962, the busy beaver, the longest program that still stops:

> literal busy beaver: the game

### 5.247 Relocating people for energy (Make Them Work!, 2026-12-29)

About 19:55 UTC, after having played it on this Mac:

> okay I like make them work. [...]
>
> "Make them work" seems pretty good so far. I'd like the option to spend energy to relocate people.

### 5.248 More of the Turing machine, more ways to build loops (Busy Beaver, 2026-12-29)

In the same message, of the toy with a row of punched cards:

> Busy beaver we need more turing machine things, More ways to build loops. IDK about Busy Beaver.

### 5.249 On the site; the mower scene, the slop, random encounters, one's own people as they come up (Make Them Work!, 2026-12-29)

About 20:08 UTC. The first sentence answers the question whether the game may go on the public site once relocating is in:

> Yeah go ahead and do that. The mower scene for Make Them Work was supposed to be like the ending scene, although you're smiling. I think it's fine to have it at the beginning and I think it's fine to have it where you're smiling and the big boss is mowing your lawn.
>
> Some of the text is still Claude slop. The elevator, like 30 floors, and it stops where? Doesn't need that text.
>
> if we're going to do that we could have a little bit different pool. It says "Elevator Pitch" and then under "Random Encounter," when you hover over, the title is "Elevator Pitch." Or ride the bus. And events do event things.
>
> [...]
>
> for "Make them work," I do like the conceit of getting your enemies so you kind of add them dynamically. Say that the one game, Monster Train, is like: place your dudes and have them fight their dudes. They do an initial draw and then your dudes come up as cards kind of.

Some minutes later, told that this will be tried beside the present way:

> Yeah Monster Train has you know your main guy and then you get a few people and then more people come in in your deck.

And of an encounter in which a bus lets one off elsewhere on the map:

> The bus that drops you off at a different stop needs to be optional. It only makes sense if you have multiple paths. Ideally that would move you to a different path with the chance to take more encounters, but on a different path than the one that you had chosen. Moving the player should be an optional thing. They can choose whether to do it or not.

And of one's own people, today three chairs and in the trial cards:

> And we do need to figure out the power of people and any limits on the number of people.

### 5.250 How large the pool is, and how often one sees a card (every game, 2026-12-29)

In the same message:

> I do like the slightly longer slightly more complicated acts. In general for these kinds of games, maybe "careful" is the wrong word but we need to be aware of what the card pool is and how many times we are expected to see a card in the average course of play. if we have shorter acts with fewer opportunities to add cards, that does change balancing.

### 5.251 A bigger crew, acts 2 and 3, and hires against the ability to hire bosses (Make Them Work!, 2026-12-30)

About 02:31 UTC, after having played it. The first sentence answers our line that if one in three of one's people came up as a fight begins, "a bigger crew would start you off bigger":

> I think one in a bigger crew would actually be nice. I think we should start building out Acts 2 & 3.
>
> [...] actually this is a good balance by the way. We might consider making our hired guns weaker just because we have the ability to hire bosses. So we have to balance the Capability of our hires with the fact that we are potentially taking all of their people. I don't know. It's possible that maybe we can only take some of their people to our side, even for the fight. Because by the time we fight the boss, we have his whole team.

### 5.252 A boss whose name and rule are not one thought (Make Them Work!, 2026-12-30)

About 02:49 UTC, to a page with the six cities of acts 2 and 3 and a line on each boss. The one meant was the Woman Who Sells Rest: "Whoever of yours did the most today sleeps all of tomorrow, unless they have a can left."

> Okay make it an [...] reference, like the woman who sells rest makes no fucking sense.

(Left out is the name of somebody known online for asking everybody odd questions. It stays a wink: no name, no likeness, nothing private.)

### 5.253 Chess (a new roguelike deckbuilder, 2026-12-30)

About 04:59 UTC:

> So I would like another game, roguelike deckbuilder chess!

Asked whether they play chess themselves, and told of four toys in a line each:

> yeah I play chess. some chess w/ roguelike deckbuilder elements

### 5.254 Scenes that repeat themselves, and act 4, The Frontier (Make Them Work!, 2026-12-30)

About 06:15 UTC, having seen the rooms, streets and encounters of acts 2 and 3. The names of three houses are left out here, for the game never says them either:

> All right, two things: the drawn scenes are too repetitive. It's just golf carts over and over, buildings over and over. I want you to add a full, proper Act 4 to Make Them Work it will be called The Frontier. A reference to frontier labs, though this is never explicitly stated. There's an [A]-themed biome, [a B]-themed biome, and a [C]-themed biome.
>
> [A]'s theme is swarms. [C]'s theme is big numbers. Specialized enemies with massive output in *some* sphere. [B]'s is scaling.

### 5.255 A mechanic that has to be asked about (Make Them Work!, 2026-12-30)

About 21:03 UTC, in the middle of the second act:

> okay in make them work I don't understand how calls work

Calls are made by one person and used by another, and wait in between. On the board that was a sign with "+3" over one head and "4 ×" over another; nothing showed that they lie there, who will take them, or that they come to nothing if nobody does. (Compare 12-21: "Make the mechanic something that a human will infer, without text, simply from how the visual elements work.")

### 5.256 A name painted for what it says and not for what it means (Make Them Work!, 2026-12-30)

About 23:27 UTC, standing at the arrival in The Frontier. Names are left out, as in 5.254:

> okay a couple of things I wanted to build: in make them work The Frontier is frontier labs, so like an ai research/[C] campus/[A] campus environment
>
> last boss looks like [...] based on which biome you get

What stood there was the word taken at its word: covered wagons, tents to the horizon, shacks, a ball of yarn. 5.254 had said what it refers to.

### 5.257 Stack Rank (a new roguelike deckbuilder, 2026-12-30)

About 23:30 UTC, a few minutes later:

> also I want a new came, Stack Rank. Hand-drawn dark fantasy aesthetic, card stacking as mechanic, game about office politics

### 5.258 Two people who feed each other (Make Them Work!, 2026-12-31)

About 02:27 UTC, in the middle of the third act:

> networker plus chief of staff seems kinda strong ><

One makes calls, and the other has somebody work for each call, whoever made them too: so many more calls. Counted, one night of two plain people on the second step came to 462 jobs of the first. Now nobody is sent to work by calls who makes them. Every other two of the game were tried the same way, and none feeds itself.

### 5.259 The wink a little plainer (Make Them Work!, 2026-12-31)

About 03:20 UTC:

> okay I'd like to make it a little bit more obvious which frontier lab each biome is referencing. Add a few [A], [B], or [C] logos in the backgrounds, biome appropriate

This takes back a line of ours, not of theirs: 5.254 says "never explicitly stated", and out of it we had made that no logo may be seen.

### 5.260 Only Skating: the pictures, the bedtime theme, The Great No, the last fight (2026-12-31)

About 05:35 UTC:

> okay good. some thoughts on Only Skating:
>
> a lot of the graphics are just kind of shit. They're the generated pictures. There are random Imperial Guardsmen. When you get to the skate pool, Lord Alabaster looks nothing like a Necron.
>
> There's a weird clown theme going on with the Act 3 enemies. There's a bedtime theme going on, which has no business in what's basically a Warhammer fan game. The orc looks like fucking Shrek.
>
> The Great No is just a very confusing enemy. If he were just, like, us one of the time eating aliens, and his whole thing was just putting up no-no skating signs, that'd be fine. He just kind of doesn't make sense. I don't know, the whole bedtime theme needs to go.
>
> The final fight that isn't the secret ending has way too many phases and it's just, not going to say "good you are," but it is genuinely just kind of a slog. [...]

What was found under it, all of it ours:

- **The lord and his people:** the story has said since 13 December that they are "tall skeletons of dark, ancient metal". The figures repainted on 23 December made a white dandy of him and bald men with brooms of them, and nobody held them against that line.
- **The last fight:** 5.59 asks for Velvet in a turn and then "a normal boss fight". Out of "something that looks more like a real challenge" (5.116) we had made a Receiver that stands up four times.
- **The Great No** is Old No (`old_no`). A clock in a nightcap, a librarian and a trunk of lost things stood beside him, though they had asked for "the most gnarly cosmic horror shit from the 80s" there (5.99).
- **Three hands in one game:** figures and places drawn by code, stories and cards painted in two other manners. One hand is picked now, and all of it is made again in that one.

"Time eating aliens" was dictated. It is read as the devouring swarm of such worlds, whose name sounds like it when said fast; the game has its own since the first day, the Teeming.

The limit of 5.39 stands: every figure is known at a glance as its kind and is the game's own design.

### 5.261 Painted miniatures, the cutscenes first, and who Lord Alabaster is (Only Skating, 2026-12-31)

About 15:50 UTC, after the pages with six hands and the new cast:

> it's the cutscene pics that looked dumb, mostly.
>
> I like painted miniatures
> stop being a little bitch and make Alabaster the clear Trazyn reference he is!

This is the fourth time it is said. On 13 December, asked for the first time, it was "it's pretty obvious what a Necron looks like, okay?" and "You don't have to say, 'This is a copyrighted character'"; since then every version of him was made to look like less than that, out of a line of ours in 5.39. For him the line reads now: he is a clear reference, known at a glance, in a drawing and under a name of the game's own. What makes him one is what he does as much as how he looks: a skeleton king of metal who collects everything there is, battles too, stopped dead in glass cases; polite, vain, and with bodies of his own to spare.

The pictures of the story are painted first, the fights after them, act by act.

### 5.262 Nobody turns up in a later act only because he was in an earlier one (Only Skating, 2026-12-31)

About 16:30 UTC, looking at the new pictures of the story as they came (the names on that page are the scenes'):

> in The Deep End remember that Velvet can't touch the ground!
>
> One Session 1 the problem is that there are
>
> yes agreed on the museum!
>
> in One Session 2 I don't see the point in having the soldiers chase her bag. That was an Act 1 thing. No IG randos follow Scruff to the deep end. They end up just being references to characters who are kinda there.
>
> Trazyn doesn't collect his own bodies, but the reference is good

The second line breaks off there. An hour before, version A of Lord Alabaster was picked out of three.

- **Velvet** hangs clearly over the ground in every picture, as high as a stair step, with her shadow under her: it is what the last act rests on.
- **The soldiers** want her bag in Act 1 and nowhere else. The sergeant's "lost booty" now ends that act, on the page after the Pay Wagon. Act 3 had three fights and a last picture with soldiers who had walked after her: nobody does any more. Whoever stands there guards the museum or is in it, and an exhibit that gets loose goes on with what it was stopped in.
- **The lord** is never there himself; what he says of it: 5.263.

### 5.263 Who has a model base, and the last blow (Only Skating, 2026-12-31)

About 16:37 UTC:

> I don't think any of the characters should have model bases, though I do like them printed like painted models
>
> you know what would be cool? if the charcters in Trazyn's colleciton did have bases!
> and when you beat the last enemy, if the whole style transitioned briefly to the skate graphic colorful version!

And of the lord's line after his fight, for which we had offered "That was a surrogate. I never come in person.":

> he doesn't need a line. he can be like "I liked that body"

- **Nobody stands on a base**, in the fights, on the map or in the wiki, but whoever is an exhibit: he has his base under him in the glass case, and still has it when he gets loose.
- **When the last enemy of a run falls** the picture turns for a moment into the skateboard graphic, one of the six hands they had seen, and back.
- "I liked that body." is their line, kept to the letter.

### 5.264 A warning that shows itself needs no word (Only Skating, 2026-12-31)

About 16:47 UTC, of the word that was scrawled over each gift of the dark gods where they are offered:

> Okay I don't think that saying "don't" on the gifts of the dark gods is necessary. Just when you hover over them having the little spikes pop up is a fair warning

The word is gone from the gifts. What a gift will cost shows itself when it is pointed at, as before. On the map in the opening, where Wheels warns of Velvet, it stays: that is the story.

### 5.265 What stands on The Wall (Only Skating, 2026-12-31)

About 16:50 UTC, of the page on which Wheels finds her name again:

> at The Wall, I like the idea of a big spraypaint of "wheels was here" with kind of a kilroy skater picture
> then underneath, faded, but barely legible, is "Velvet"

The eight small signs that say how Velvet can be freed stand beside her faded name, as faded as it.

### 5.266 Everybody looks like what he is, and how it ends well (Only Skating, 2026-12-31)

About 17:20 UTC, having met two of the old figures again in fights whose painted ones were not in yet:

> so the two Left and Right tweedledee and tweedledum strongmen on the seesaw it's like, okay, what is this why is this in a 40K fangame?
>
> same for the shrek ork. Dude does not need to look like shrek!

About 19:25 UTC, once every fight had its painted figures:

> okay so more only skating: I don't think we need an ork buddy. Orks are for Act 2. Also, even in the redeemed ending Velvet never touches the ground; she simply turns it into an upside.
>
> space marines need to look more like space marines, though I do think the candle pauldrons are funny. Maybe carrying bolters and power weapons and with some chapter heraldry on their armor? I think she should be transporting a squad of Lamenter lookalikes.
>
> One last scene is Velvet saying "get ready to jump, boys, 'cause I don't do landings (one panel). And I NEVER fall (four words, four panels, showing her ship swooping through some absolutely ridiculous incoming fire, just barely getting through but completely untouched.
>
> I love the demon horns on velvet's silhouette but she should be wearing her collar so it's actually plausible that a light source could cast that shadow. In the redeemed ending when they make you you see their shadows and it's just two girls, no horns.
>
> also the good ending for Scruff is her being chased two custodes, after somehow breaking into the Imperial Palace and fist-bumping the emperor (he's all skeletal on the golden throne but he's still doing the little fist-bump wiggle). She has left her skateboard by his feet and is riding on a golden one with a double aquila.

- **Whoever has a new figure has it in every fight at once**, his place painted or not. The figures had gone in fight by fight with their places, and so an old one could still be met.
- **Nobody comes along with her.** The orcs are Act 2's enemies and nothing else: Nibs is gone from the story, the pictures and the wiki. What he was there to say, the hungry ones around the Cook say themselves.
- **The armoured knights** are at a glance what they are a joke on: shoulder plates larger than the head, a power pack, a square gun, a hammer with lightning on it, the sign of an order. The candle wax on the shoulders stays. The signs are the game's own.
- **Velvet's horns are her collar's**: two tall points that throw them in any light. In the good ending the collar is folded down, and the two who kiss have two plain shadows.
- **The good ending**, after the kiss: her line at the controls; "And I NEVER fall", a panel to a word; Scuff's fist on the Emperor's, and his hand that opens and wiggles; Scuff down the golden hall with two guards behind her, her old board at his feet. It ends there. The zine's last page is drawn in the other ending only.

### 5.267 The Emperor's palace, a skateboard's graphic (Only Skating, 2026-12-31)

About 20:55 UTC, the first form of the good ending being up as painted miniatures, and in the quarter of an hour after it:

> This whole scene is in full skate graphic comic style: Scruff doing the brofist (animate it so they both do the little wiggle after the fist bump), Scruff leaving her board by the emperor's feet, Scruff on the Emperor's board w/ two custodes after her, a closeup of the board.
>
> Then two more custodes and you see the full scene. In the throne room there are like reliquaries for the Emperor's old things. Check the lore; the emperor had a bunch of weapons and he gave out his sword and shield and shit to his sons. So there should be like indentations for a couple of them with tags saying "on loan to Roboute," etc.
>
> There's obviously a place for a skateboard, behind glass that's been smashed out. You can see Scruff's board by the Emperor's feet, the Emperor is still barely alive on the golden throne but he's giving a thumbs up. One of the custodes is looking at the other, taking in a genuine imperial miracle, the other has dropped to his knees.

> also the Emperor's own skateboard should have funny stickers on it. Like "property of Big E" and under it another one with a steel donut with the words "donut steel"

> the Horus' mace indentation the card should say "for my most (crossed out) least favorite son"
>
> like these are in the background of the scene, so I'm asking for something fairly specific

- **The palace** is the one place in the story that is not painted miniatures: four panels of a comic in the skateboard's flat inks, then one picture over the whole page. Everything else of the good ending stays as it is.
- **Where a thing stands in the background, its words are theirs to the letter**: "on loan to Roboute", "for my most least favorite son" with "most" crossed out, "property of Big E", "donut steel". What else hangs there is ours in the same spirit: the shield on loan to Lion, the spear to Leman, who has lost it again, the skateboard, in green pen, to Scuff; two more stickers, "#1 dad" and "my other ride is a throne".
- **The lore as looked up:** the sword is with Guilliman, the shield with the Lion; the spear went to Russ, who did not care for it and kept losing it; the mace was the gift to Horus on the day he was made Warmaster.

### 5.268 How the game opens (Only Skating, 2026-12-31)

About 21:15 UTC, after the good ending ("Very nice!"):

> Okay, so for the game intro, it should open with the "In the grim darkness of the far future, there is" (with the aquila)
> and then the title screen with "only skating" spraypainted

And right after:

> so the words show up and then they fade out, reasonably quickly, then it's the title screen. only happens when you reload the game

- **A black page**, a golden two-headed eagle of the game's own drawing, and under it "In the grim darkness of the far future, there is": gone after two and a half seconds, or at a press or a key. Then the title, and a spray can writes ONLY SKATING on it, pull by pull.
- **Once, as the page is loaded**, and never when the title is come back to from a run. It stands with the first page, before the script.
- **The sentence no longer stands under the name on the title:** the can has just finished it. It stays the game's description everywhere else, word for word (LN535).

### 5.269 The Collector, the wall, and how the plain run ends (Only Skating, 2026-12-31)

About 21:37 UTC, the opening and the palace being up:

> Scuff is good, we'll keep it.
>
> on The Wall, it should show the symbols and then x8, indicating what you need to do to redeem her.
>
> you also only get the Emperor's Own Grind ending if you have all 8 blessings of the dark gods, paid for.
>
> if you don't redeem Velvet then when you beat the demon you do get the scene where she lands for the first time. The curse is broken and she's old now, so white hair Velvet, but it shows the two of you skating the final park together.
>
> In the nromal ending, last scene, there's a cryptek who look like Orikan talking to The Collector. (we're renaming him The Collector; Lord Alabaster got too many dumb mime / circus slop enemies). "What's this? Intruders in your exhibit hall, pharon?" "I'm trying something new. Call it a living exhibit. What's the point of a skatepark without tricks?"

- **The skater is Scuff**, and stays Scuff.
- **The lord of Act 3 is The Collector** everywhere a player reads; "Lord Alabaster" in older entries is he. Nothing in his act looks or sounds like a mime, a clown or a circus: he collects, and his people guard and restore.
- **The wall:** WHEELS WAS HERE, under it the faded VELVET, and under that, as faded, the four signs once and x8.
- **Two endings.** The good one, all of it from the kiss to the palace, asks for both: the 8x4 in the last fight, and all eight blessings held with no debt left. The rules had it so and keep it (decided by the coordinator: the palace is not a third ending with a price of its own).
- **The plain one:** Velvet's wheels come down for the first time and her hair goes white; she and Scuff skate the whole Last Park hand in hand; the zine's last page; and last the two of the steel dead on the gallery over the park, with the two lines above to the letter ("phaeron" as the word is spelt). The black sign that went on pulsing in this ending's last picture is gone: the curse is broken, and the wall now says what else there is.

### 5.270 An old hand, a modern office (Stack Rank, 2026-12-31)

About 03:20 UTC on 1 January, of the page with four ways to draw Stack Rank and one story set in a castle:

> okay very nice, thanks for that. I'm going to give you picks in some order!
>
> stack rank: I like old manuscript, but brush is the clearest. I would actually like to see a tapestry look as well
>
> the story is perfectly serviceable; it doesn't read as slop. I don't particularly like it; I want it with the hand-drawn aesthetic but set in a modern office.

- **The place is a modern office:** desks, badges, lifts, meeting rooms, a fridge. What is old and dark is the hand that draws it, and what it finds there. No castle, no crowns, no courtiers.
- **The hand** is between an old manuscript (the one they like), the brush (the one that reads best) and a tapestry, which they asked to see; it is shown sewn and woven, each with the same room and the same six cards, so that they can be
  compared. The pick is theirs.
- **The story** is told three times anew for them to pick from. What went wrong with the first was no fault of its telling.

The same evening, 05:35 UTC, they took **Norman** out of three: every quarter somebody has to be last and go, so the head of a small team made up a man, blamed everything on him and fired him each time; and on Monday he sits at his desk.

### 5.271 Daemons collect, she dies gruesomely, and whose board it is (Only Skating, 2026-12-31)

About 06:00 UTC on 1 January, after playing it:

> a request for Only Skating--can we add some gruesome death scenes (varied by enemy!), and some lines besides "consequences are for other people?" when you send one of the dark gods off.
>
> A couple of things I'd like to tweak: the "baliff" seems a bit out of character for Khorne, Tzeentch, Nurgle, or Slaanesh. Maybe they send a lesser daemon / mid-tier daemon / greater daemon / daemon princess (they are very strong and everyone loves them and they never mess up their ballet moves), and maybe they give you a few "free" fights before coming to collect. Maybe some things get harder, like they mark some fights with a hazard and you have to path around them then kick the daemon's ass to pass. Daemons always show up for act bosses... turns out I actually kinda liked the "play now pay later" though it'll warn you if you're goign to take the boon right before!
>
> Also I find some of the chip damage in Act 3 to be a bit tiresome, though it'll need to be balanced around.
>
> At the end your skateboard has the emperor's sticker; his name is crossed out and you've written yours in.
>
> At the very end, on your skateboard, there's a "property of Scuff" on it; the name has been crossed out and in golden letters says "Big E"

And in the quarter of an hour after it:

> okay it should look like one of the daemons of their god

> so like bloodletter / bloodsomething-I-dont-remember / bloodthirster
>
> something up to lord of change / keeper of secrets
>
> IDK daemon princess just seems kinda funny as a final enemy

And of the small damage, when told that it was being taken out:

> okay, so we can have it occasionally but it's annoying so we should have it be limited

- **No Bailiffs.** Each god sends his own kind, known at a glance, in three ranks up to the great one everybody knows; our own drawings and names, as with every figure of this game (5.39). The daemon princess is one, and the final enemy.
- **Play now, pay later stays.** After a gift some fights are free, then fights on the map are marked with a hazard one can go round, and a daemon always stands at the act's boss. Whoever is about to take a gift right before that is warned.
- **Small damage in Act 3** may be met here and there as a place's own trait, and is no longer the rule.
- **The last two pictures of the good ending** are the two boards: on the golden one BIG E is crossed out and SCUFF written in, and on her old one, which she left with him, SCUFF is crossed out and BIG E stands there in golden letters.

### 5.272 A teaser with the game in it, and a soundtrack of its own (Only Skating, 2027-01-01)

> I'd like a video teaser trailer and some of the best screenshots. Include a mix, with gameplay featured heavily.

And when told that the game's one song came out of a free collection, and was Harrow's too:

> okay I do hope that you didn't copy the Harrow soundtrack

> like maybe I just go into suno and create a "skater alt mixed with warhammer metal" soundtrack

> how about you make it?

- **Most of a teaser is the game being played.** It is seen before it is posted anywhere.
- **Only Skating gets a soundtrack made for it:** skater alt mixed with war metal, one piece for each act.
- **No game plays another game's song.** "Passenger" was Harrow's second act before it was Only Skating's only song, and "Drunken Saloon" is Harrow's and Last Train's. Decided by the coordinator from the remark above: each game has its own.

More on the music, the same evening, once the songs were being made:

> okay sounds good! [...] I think instrumental works best for videogame music

> we can have a couple of songs per biome!

> honestly, upbeat skate punk is fine!

> maybe we have like a couple of choral/metal! Maybe like 2 upbeat 1 grimdark per biome! It does take a while to play through, even though it's a roguelike, and the more music the better

> in general

- **Game music has no sung words.** Of the film, too: "Music without lyrics is better for the video IMO".
- **Each act of Only Skating has two upbeat songs and a grim one,** in another order each run. More music is wanted in the other games as well.

### 5.273 Nobody hits her for clearing a room, and nobody waits for her (Only Skating, 2027-01-01)

> I thought you checked for instances of unavoidable damage but act 3 is still a slog. Enemies come in and deal a fuckton of damage when they come in, so I basically have to have a lot of block up at all time. It's like you just accepted that the player is going to be dealing board-clearing damage and settled for whacking them over the head if they don't tank up

> the great no is now too easy

> we need to not have enemies that do fucking nothing when you don't

- **Whoever comes in does nothing to her that turn,** in any fight, on either setting. He shows what he will do, and she has her whole turn to answer it.
- **An enemy acts by himself.** One who only answers what she does is not enough for a fight: the Great No had no hit of his own.
- **Decided by the coordinator from that:** felling somebody is always good for her and never what gets her hit; a fight is not kept hard by a tax on a strong line; a hit that is only met by Block counts as unavoidable, however early it is shown.

### 5.274 The pilot is too large for her ship, and a picture for every won fight (Only Skating, 2027-01-02)

> ugh the "and I never fall" ended up way less cool than I had hoped, probably because you can see a giant velvet face in the window!

> so my point is that velvet looks disproportionately large in the cockpit and therefore it kinda looks dumb

> I'd like you to try using subrouter to drive sr gemini and tell that model how to draw things properly

> it might be better at it!

> okay so remember how I wanted skate graphics for when you win a fight?

> okay I didn't notice them

> were they there?

> it should be like the whole background redrawn in skate graphic colors, plus the beaten enemy

- **People and machines keep one scale.** A ship is as large as its story says it is, and whoever sits in it is as small as that makes them. A head that fills the window turns a gunship into a toy.
- **The skate graphic comes at every won fight.** It had been built for the game's very last opponent alone, out of "when you beat the last enemy"; the owner meant the last enemy of each fight. Each picture is that fight's own place, drawn again whole in a deck graphic's few flat colours, with that fight's own enemy beaten in it.
- **Decided by the coordinator:** the ship is 45 metres long; its bridge is a band of some forty small panes, as it is seen from inside on the page before; a knight reaches the hub of one of its wheels. Gemini and our own painter each paint the four panels, and the owner picks.
