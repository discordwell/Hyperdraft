# T3 r5 p0 draft-4: the mechanic, one design over both attempts

Stage T3 (mechanic) of `only-skating`, round 5 (again), shape several, seat `draft-4`, 2026-12-20. Written blind.

The draft is `docs/yard/only-skating/mechanic/draft-4.md` in the gameplay lane (from the lane's root). Section
numbers below are the draft's. I wrote that file, this report and `run/notes/T3-r5p0-draft-4.md`, and nothing else.
I changed no code, filed no ask and committed nothing. The throwaway simulation lives in the seat's scratch folder
and is not part of the repository.

## The design in five lines

- **One design (LN636):** the line that both of the owner's attempts share, built once, with each attempt's own rules
  behind one switch, `arm: "session" | "codex"` (section 3, rows S1 to S18). The six questions of
  `attempts/SIDE-BY-SIDE.md` section 5 stay open, one row of the switch each. Neither attempt is picked or blended.
- **Scarce in a turn:** the line's life. Each turn she keeps it rolling, it grows by three energy's worth and costs her
  their hits, a closing-in hit of 2, 4, 8, 16 (LN619), and one symbol of each kind (LN599).
- **Four kinds, four gods, four jobs** (1.2): spin is damage, grind is Block, Hands gives Grip, flip saves from decay.
  The feats grow by act: Ultimate or Hat Trick, the 4x4, the Groove, the 8x4 (LN611, LN615).
- **Draft 4's own, each behind its own switch:** a god trick for every kind, none of them damage (Last Rail keeps
  Block, Dead Hang means no wipe-out, Four Under stops decay; 1.5, LN521), and a tenth more for a line of two kinds
  (1.6, LN510).
- **Settled here** (section 2): offers drawn from all twelve blessings in every act (LN632); one Bailiff stands on
  Velvet's account in the Last Park on every run and counts for nothing (LN633); no blessing is named after a count
  (LN637); three random parts at the opening, with the gods' first offer beside them (LN545, LN551).

## The gate, part by part (`yard/harness/graph.ts`, T3)

- **The module's contract fits** (6.1; `docs/yard/harness/X4-contract.md`). Section 9 maps every member:
  - `line` (defining): `endTurn` with land or ride as the payload, `cardOp`, `hooks.turnEnd`, `beforeBlock`,
    `keepsBlock`, `draw`, `value`, `scales`;
  - `debt` (risk): `run`, `hub` with `leave` and `worth`, `turnStart` and `turnEnd` hearing `landed`, `run.close`
    with `loseForRun`;
  - each member is given for each arm.
- **Three or more growth systems** (L9). Section 4 gives five: the deck, fixes, parts, blessings and the road (spots
  chosen on the map). It says how they multiply and how each is reached. 4.1 gives five routes, each with its scaler,
  its feed, where it breaks the game a little, and what it cannot do alone.
- **The risk module writes none of the defining module's state** (L62). Section 9.3:
  - `line` keeps its last landing in its own state, and `debt` reads it;
  - blessings that change the line are applied by `line`, from what `debt` holds awake;
  - `debt` writes only chassis paths (energy, draw, Block, health, `loseForRun`) and enemies (`addEnemy`).

## The brief's task, item by item

| Item | Where in the draft |
|---|---|
| What is scarce in a turn, in one sentence | 0 |
| Engine size, from the research's costs | 9.5: `line` M, `debt` M, Act 4 core S to M, the codex arm's Bailiff's line core S to M, pools L |
| A whole example fight, turn by turn | 11: Act 2, Long Trench, on the session arm, with the codex arm's landing beside it and a debt on each arm |
| Three or more growth systems, routes, scalers | 4, 4.1 |
| The copy checks, a line each | 10 (all 49 rows of research section 7) |
| Hidden intents | 7.1: none hidden; the Forewarned show two moves ahead |
| A place for the built things of a fight, and what is made from what | 1.7 (each built thing is the spot it pays); parts are named for where they were found (story 12) |
| The map: stops, rows, widths, spacing; a harder fight pays more | 6.1, 6.2 |
| Counts on the screen (LN172, LN174, LN180) | 8 |
| Core mechanics and their makers, payers, multipliers, converters, cash-ins (LN177) | 5.2 |
| The simulation: random, greedy, searching; LN315's five readings; scalers three ways | 12 |

## What the simulation read (section 12)

**The setup.**

- One population:
  - the story's 37 cases (the T3 rooms in `attempts/codex/rules.json`), on one road an act plus Act 4;
  - the harness's dev and confirm pools from the start, 200 runs each a cell (100 each for the searching player), on
    Hard.
- One pool for both arms, the Codex attempt's, so that only the rules differ.
- Each arm's level is set by the session attempt's rule for both: the greedy player, a kind and a splash, taking
  nothing, beats Lord about 3 in 4 and wins about half.

**The readings.**

- **The players play their plain plays.** The greedy player leaves 0.27 to 0.55 energy a turn and no card it could
  have played. The searching player is much stronger: it wins 87 to 95% taking nothing. The random player wins 0.
- **The offer** (dev / confirm, both switches on):

  | Arm and player | Never | Judging | A coin | Every |
  |---|---|---|---|---|
  | session, greedy | 55.0 / 61.5 | 46.5 / 50.0 | about 2 | about 0 |
  | codex, greedy | 47.0 / 50.5 | 44.0 / 41.5 | about 0 | about 0 |
  | session, searching | 94 / 87 | 75 / 72 | about 5 | about 1 |
  | codex, searching | 95 / 94 | 80 / 80 | about 1 | about 0 |

  Taking everything is the worst (LN324). This judge loses to never taking on both arms.
- **Feats.** Feats that let a debt go land in Act 1 (in 47 of 200 runs on the session arm and 152 of 200 on the
  codex arm), rarely in Act 2, and never in Act 3.
- **What a debt costs.** It costs 6 to 7 of her most health a run on the session arm and 16 to 17.5 health on the
  codex arm.
- **A forced first blessing.** On the session arm it ranges from −3 to −31 points, and every one loses. On the codex
  arm it ranges from −16 to +26: Luck, Thorns, Echo, Spite and Silk each add 16 to 26. Not level on either arm
  (LN573).
- **No cruise.** The damage she takes a fight rises after an Act 1 Ultimate. No scaler counts the starter.
- **Parties.** 12 and 13 of 16 parties differ in ride share. But Act 1 fights end in about one turn at both arms'
  level, so only about six parties, all in Acts 2 and 3, ask something different.
- **The god tricks** change nothing that can be measured on either arm (met in form, not in force). **Splash** adds
  +7 to +11 points.
- **A kind and a splash against one kind and an even mix** (400 runs a cell):
  - a kind and a splash beats one kind in every kind on both arms (LN511);
  - spin with a splash is the best deck on both;
  - the session arm: spin 98, flip 57, grind 54, Hands 40;
  - the codex arm: 62, 38, 56, 32;
  - for grind, flip and Hands an even mix beats the focused deck on both arms (LN510 fails for those).
- **Safe play** (never rides, heals at every Rest) loses 10 to 11 points to greedy play (LN602).
- **Scalers.** Each reads two to five times higher with its partners than among random cards. Grind reads least.
- **The secret road.** No run redeemed Velvet.

## Carried, changed, dropped (the draft's section 14)

- **Carried from round 2's page:**
  - the line, with its number on the button;
  - the 720 as four spin symbols, the owner's number;
  - the offer through `hub` with `leave` (ask `T3-hub-refuse`, closed);
  - the spot as a fight's built thing;
  - the two modules and their L62 discipline.
- **Changed:**
  - grab is renamed Hands, and Grip is a count of its own;
  - the closing-in hit doubles;
  - decay is new;
  - a debt is let go by the act's feat, not only by a 720;
  - two blessings an act and eight a run, where there were five gifts;
  - Act 4 is new.
- **Dropped:**
  - the bail that lost the line (LN500, LN507);
  - breath and Winded (LN353);
  - the gift given unasked;
  - Hold (LN637);
  - spin counted in half turns.
- **Why:** each is named by the owner's rows of this round, or by LN636's two attempts, which both drop it.

## What was done

- The draft: `docs/yard/only-skating/mechanic/draft-4.md`, sections 0 to 15.
- A throwaway simulation of both arms and both of draft 4's switches, on one population, three players and the
  readings above.

## What is open

The draft's section 15, worst first.

- Spin dominates the session arm on one pool, and the other kinds trail on both (question 6, the owner's).
- The god tricks do not lift the other kinds. Their next size is proposed in 15 and was not measured.
- An even mix beats a kind and a splash for grind, flip and Hands.
- The gifts are not level on either arm.
- The judge lost to never taking. A judge that weighs a blessing by rollouts is not built.
- Act 1 is over in about a turn at both levels, so its parties ask nothing.
- The Receiver and the secret road were not reached.
- The 540 was not read alone.
- A copy risk of the codex arm: its health price at taking sits near Hades's gate and Isaac's heart price (draft 10).
- The asks the build needs: `T2-fourth-act` and `T3-hub-at-stop`, both open, and a module-dealt encounter for the
  codex arm's Bailiff's line. That one is not filed by this blind draft (see decisions).

Late notes at my last read: 211 rows, LN257 to LN639, unchanged since the start.
