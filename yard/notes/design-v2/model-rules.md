# The encounter model, rules first (design v2, 2026-12-04)

The owner has seen the running game and said what is off (BRIEF 5.4): no timer; around turn five more or harder enemies show up; you can pass just by fighting; people stand where the action puts them; a person a step mentions is in the picture and plainly not a target; talk to the landlady, then the fight; each case says whether its steps go in order or together; far fewer words. This file is one of three designs of the encounter's rules and data. It builds nothing. It starts from the rules and asks for the fewest of them.

The answer in one paragraph. Delete the turn track, Heat, Stalling, Survive steps and two-way "Defeat all enemies, or N" steps. Add two rules about waves: enemies come in waves, a later wave comes in when the Scene calls it or the moment the room is cleared, and when the room is cleared with nobody left to come an ordinary case is passed while an elite's or boss's last wave comes in again. Add one definition: a bystander is in the picture and out of the fight. Regroup the case's steps into beats, where a beat's steps are open together and beats come one after another. Everything else (who stands where, when the background changes, what is said) is data on the beat, and a quiet moment before the fight is a line of story, never a turn.

Terms. **Augie** is the detective. **The room is cleared** when its last enemy is defeated or flees. **A wave** is a group of enemies that comes in together. **A beat** is a group of steps that are open at the same time, with the picture that goes with them. Intents are written here as the screen would draw them: `[fist 5]`, `[fist 2, Exposed 2]`, `[shield 10, Grit +1]`, `[door: rat x2]` (a wave coming in), `[flame 4]`.

## 1. The rules

### 1.1 Added (3)

- **W. Waves.** The enemies come in waves: the first is on the board when the fight starts, and each later wave comes in when the Scene calls it or the moment the room is cleared, whichever is first.
- **C. Cleared.** When the room is cleared and no wave is left to come, an ordinary case is passed and pays what cracking it pays, while an elite or boss case sends its last wave in again.
- **B. Bystanders.** A person in the picture who is not an enemy is a bystander: nothing targets, hits or counts them.

A player can repeat each: "clear the room and the next lot comes in, and if you hang about they come in anyway"; "beat the last lot and you're through, except an elite's people never stop coming"; "the people standing around aren't in the fight".

### 1.2 Rewritten in place (8)

| Rule | Today | Becomes |
|---|---|---|
| 30 | steps filled in order, left to right | Every encounter has a case: its steps, grouped in beats that open one after another. |
| 31 | only the current step takes progress | The steps of the open beat take progress in any order, and the next beat opens when they are all filled. |
| 33 | leftover symbols move to the next step | When the open beat fills, your symbols left this turn move on to the next beat. |
| 27 | most progress "on the step that ends up current" | most progress "on the open beat's steps" |
| 35 | a Defeat step fills while current and its enemy is off the board | A Defeat step fills as soon as its beat is open and the enemy it names has been defeated. |
| 39 | the encounter ends when the last step fills | ...when the last beat fills or the case is passed (rule C)... |
| 49 | the Scene's intents ("1 or 2 Sewer Rats arrive") | the Scene shows an intent each turn, such as calling a wave or "Fire: 3 damage to you", and cards cannot target it |
| 113 | a Defeat step or way names boot | a Defeat step names boot, and an ordinary case with enemies names boot once more, for the way through by fighting |

### 1.3 Deleted

- **Whole rules (6):** 36 (Survive N enemy turns), 37 (two-way steps), 50 (the Heat turn shown), 134 (Hard's earlier Heat), 153 (Stalling), 159 (Stalling from the 12th Heat turn).
- **Clauses (8):** 47's "the enemy's Grit after Heat"; 51's Heat Grit and its Stalling check; 53's "after Stalling is checked"; 79's "such as Heat's Grit"; 141's "turns survived on a Survive step"; 148's "Heat turn 1 earlier"; 154's "plus Stalling"; 60's "or the Scene" (only a person in the picture fills a rival's meter).

Six rules out, three in, eight clauses lighter. Rule 12 (turn numbers) stays because "your first turn" is a fair thing for a relic to say, but the encounter screen shows no turn number.

### 1.4 Content lints (authoring rules, not player rules)

- **L2, rewritten:** a case's last beat asks for 2 or more symbols in all or holds a Defeat step (the wine cellar stays the owner's exception).
- **L8, rewritten:** the first wave alone keeps turns 1 to 3 inside the act's incoming band; every later wave alone sits at the band's top or up to half above it.
- **L14, new:** every ordinary case with enemies gets harder by turn 5 at the latest: a later wave the Scene calls by then, a Scene that grows, or a Rewrite.
- **L15, new:** only elite and boss cases have Defeat steps, each naming one enemy; their last wave holds no elite or boss; every elite and boss gains Grit at least once in every four of its actions.
- **L16, new:** a case with no waves has a Scene that deals damage every enemy turn.
- **L17, new:** every person a step names is in the picture during that step's beat, and Augie's mark leaves room for the enemy line on his other side.

## 2. The eight decisions

### 2.1 No timer

**Rule: nothing replaces the turn track; pressure comes from the people in the room (W, C) and, in a case with nobody to fight, from the Scene (L16).**

The turn track, "Heat on 5", Heat's Grit and Stalling all go, and so does the turn number on the encounter screen. Each did a job, and each job moves:

| Job | Today | Under this model |
|---|---|---|
| Make lingering cost | Heat: every enemy +1 Grit a turn from turn 5 | the Scene calls the hard wave around turn 5 (2.2) |
| Make an empty board cost | Stalling: HP each enemy turn with no enemy | the board is never empty while a case with enemies is open: a cleared room brings the next wave or passes the case (W, C); a case with none has a Scene that burns (L16) |
| End every fight | rule 159: Stalling every turn from the 12th Heat turn | an ordinary case always ends, because the Floor (rule 29) puts at least one symbol on it every turn two cards are spent and its waves run out; an elite or boss gains Grit (L15), so a stall gets worse until one side falls |
| Tax tempo on Hard | rule 134: Heat 1 turn earlier | dropped; the waves tax tempo on every setting, and rule 137's HP is Hard's dial. If Fork 12 shows Hard lost its tempo tax, the fallback is one sentence: "On Hard, every later wave brings one more of its first enemy." |
| Make a soured lead harder | rule 148: Heat 1 earlier and +1 symbol | +1 symbol only |

Why the Grit lint for elites and bosses, not a turn limit. Slay the Spire never ends a fight on a clock; its long fights end because the thing in front of you grows (the Cultist's Ritual, the Gremlin Nob's Enrage, the Book of Stabbing's extra stab each turn). The reason it does that: the pace of a fight becomes a property of who you are fighting, visible in its intents, so the player can answer it (kill the grower first) and two fights ask two different tempos. A global clock asks the same tempo of every fight. Our elites already grow (Big Sal's Count the Money, the Peacoat's Laugh It Off, the Ragman's Count It Twice); the Professor gains Grit on Hold Forth to meet L15.

### 2.2 Escalation around turn five

**Rule: the case's later waves are called by its Scene, and an ordinary case's Scene calls its hard wave on enemy turn 3 or 4 at even odds, so the hard wave stands in the room on turn 4 or 5.**

- **What decides when.** Two things, whichever is first: the Scene's call (its pattern, stated per case), or the player clearing the room (W). A slow hand meets the hard wave around turn 5; a fighter who clears the first wave meets it at once, by choice.
- **How a case states it.** As data: its waves, and its Scene's pattern. The default for ordinary cases is a shared pattern, `aroundTurn5`: quiet on enemy turns 1 and 2, then call or quiet at even odds, never quiet twice, so the call comes on enemy turn 3 or 4. A case may write its own (the wine cellar's Scene calls every turn).
- **Not a fixed turn.** The roll is made when the Scene shows its next intent (rule 48), on its own stream (rule 129). Turn 4 or 5, never announced in advance.
- **The tell.** One turn, like every intent: the Scene's intent shows the wave's lead enemy and a count at the edge they will come in by (`[window: Ragpicker x1]`), and the staging adds a cue in the picture (a shadow on the stairs, footsteps). A wave pulled in by clearing the room has no tell of its own; the rule is the tell, and the case's wiki page lists every wave.
- **Ordinary cases:** a finite list of waves, the last of them the hard one; or a trickle the owner's way (the cellar's rats); or, with no enemies, a Scene that grows (the fire).
- **Elites:** the elite grows itself through its pattern (L15) and calls help through its own intents (Big Sal's Call the Boys), so its escalation is read off the elite. Its last wave comes again every time the room is cleared (C).
- **Bosses:** escalate by beat. A filled step swaps the boss's pattern (rule 139, already in the engine), the picture can change, and the last beat is fought against a last wave that keeps coming.

Why borrow intents for the tell. Slay the Spire shows the next action of every enemy, including summons, because its randomness lives in your draw, not in the enemy: the player always knows what is coming and the skill is the answer. A hidden wave with no tell would make a costly case feel like bad luck instead of a bad answer.

### 2.3 A way through by fighting

**Rule C: the case is passed the moment its room is cleared with no wave left to come.**

- **When exactly.** At the check after each hit, defeat or flee (rules 40 and 69), in an ordinary case whose waves have all come in. An enemy talked out of the fight counts as gone (the Shell Game's dip runs when you fill "Watch his hands"), so a room emptied partly by talk is passed the same way.
- **What the player gets.** What cracking pays (rule 96): the heal, the gold, the card, any flag the case sets on closing, its follow-up leads. `caseClosed` relics fire (Pawn Ticket, Shoeshine Kit). The owner's docks route says it outright: "Go to the docks and beat it out of him."
- **What the player does not get.** Anything for the kills themselves (rule 59 stays: "you gain nothing by continuing to fight"); the optional step's reward if it was not filled (rule 41); any on-fill effect of a step not reached.
- **Elites and bosses.** No way through by fighting. The owner's sentence binds: "Elite encounters: defeat the elite and also resolve the symbols." Their last wave comes back (C), so the room never stays empty and the symbols still have to be done.
- **Why cracking stays the better line for a deck that can.** The pay is equal, so the difference is health, and health is the run's currency. The hard wave is the expensive part of every ordinary case. The cracker keeps the first wave in hand, finishes in about three turns and usually never meets the hard wave; the fighter must beat every wave, and clearing the first one brings the hard one in at once. A deck that can do both chooses per case, which is the decision the owner asked for. A strong fighting deck passing cheaply is the owner's "if your build is strong for where in the game you are, then you can get by".

Why no reward per kill. Slay the Spire pays per room, never per enemy, so killing faster is always right and there is nothing to farm. Our rule 59 does the same, and it is what keeps an elite's endless last wave from being a farm.

### 2.4 Length and chip damage

**No rule forbids a fast finish. A fight lasts a few turns in contact because of four things the model already does.**

1. **The symbols take three turns.** An ordinary case asks 6 or 7 symbols; the spend limit is 2 a turn and Hunch adds one now and then. Two turns needs a strong hand or a strong build (Press Card, Little Black Book, Deduce). That is the fast finish the owner allows: "if you get a good draw you can get by".
2. **Clearing the room does not end anything early.** It brings the next wave at once. The only fighting finish is beating every wave, sized at three or four turns of an expert's all-in damage (first wave about 20 to 30 HP, hard wave about 25 to 35).
3. **There are no quiet turns.** The first turn starts with the first wave on the board (a quiet moment before it is a line of story, 2.6), and the room is never empty while a case is open. Every turn of a case is a turn in contact. Today's expert spends its last turns on an empty board; that habit is gone.
4. **Steps in order bank nothing early.** Symbols a beat cannot use are lost (rule 28), so a case cannot be front-loaded.

So the expert cracks a typical ordinary case in 3 turns, taking the first wave's hits each turn. The hand that lacks the Block it needs is where the health goes, which is the owner's own reason for length. A bad hand takes 4 or 5 turns and meets the hard wave: that is the tail, the one fight in ten that costs 11 HP or more (act1-rulings).

Why Slay the Spire's Act 1 hallway fights last a median 3 turns. Its enemies hold about two to three turns of a starter's damage and hit from turn 1, and one hand of 5 cards with 3 energy has to both hit and block. Each turn trades damage for Block, and the turn the hand has no Defend when the big hit is shown is where the HP goes. Strong decks end fights in a turn later in the run, which is the reward for building well. We copy the reason, not the number: ours last three turns because the case asks three turns of symbols and the room is never empty.

### 2.5 In order or together, and where a Defeat goal stands

**Rules 30, 31 and 33: steps come in beats; a beat's steps are open together, and the next beat opens when they are all filled.** A case in order is one step per beat. A case with steps open together puts them in one beat. Each case says which by how its beats are written, so the screen can draw the grouping (tiles joined by an arrow are in order; tiles in one bracket are together).

When are steps together. When the story lets them happen in either order in the same place: searching the floorboard and leaning on the picker in Dot's room; reading Sorkin's tickets and finding the silver buyer; killing Big Sal and reading his ledger. When are they in order. When one opens the way to the next: the door before the room behind it, the bottle before the stairs. The owner's wine cellar is in order, as he wrote it ("in the right order").

**Where a Defeat goal stands.** Only elite and boss cases have one (L15), and it sits in a beat beside the symbol steps it goes with, open together, either order: "defeat the elite and also resolve the symbols" (BRIEF 1.4), as ruling 11 chose. Rule 35's new wording records a kill made before the beat opens, so killing the elite early always counts, and an elite that has not arrived yet cannot fill its step by being absent. That deletes the Survive step that Twelve Dollars and a Watch needed for exactly that reason. Ordinary cases have no Defeat steps: their fighting finish is rule C.

The owner's other reading ("concurrently", steps that must be filled in one turn) is in section 3; it is not adopted.

### 2.6 Beats and staging

**Rule B, plus data on each beat. A quiet beat with no enemy is a line of story, never a turn of play.**

- **Who is in the picture.** The enemies on the board, and the case's people: bystanders, each with a mark, a facing and one of three doings (idle, cower, follow). A person a step names is in the picture during that step's beat (L17). Bystanders carry no HP bar, no intent and no status row, are never lit as a target, and stand a little back from the stage line; they move with a slow procedural loop (a breath, a sway, a tremble), which is the owner's "slight animation".
- **Where Augie is.** Each beat names his mark (a share of the background's width, with a lift for stairs and sills); a step may name its own mark when the beat holds several. The enemies stand on his other side, so a beat can put him on the right when the thing he works on is there (the Ledger Cage). He walks to the new mark as a beat opens; bystanders who follow keep their offset to him.
- **What he is doing.** Derived from the action, never authored: spending on a step plays that symbol's pose at the step's mark (boot a short right, lens a crouch with a match, lips leaning in, key a hatpin in a lock, book the notebook); playing an Attack is a lunge at the target; a Drink is the flask; a hit is the hurt pose. The eight poses already exist.
- **When the background changes.** Only when a beat opens, if the beat names a place. Enemies and bystanders stay on the board across the change and are restaged.
- **When the confrontation starts.** On turn 1, always: the first wave is on the board when the first turn starts. Anything before that is the **opening**, one line spoken by someone in the picture over the case's first picture, which costs no turn. The landlady talks; the door opens; the picker is at the mattress.
- **Why a line and not a turn.** A turn with nothing to fight costs nothing, so its only content is a free scry or draw; it adds a turn without contact, which is the opposite of what chip damage needs, and it is the scene the owner found odd. Slay the Spire keeps the same line: its question-mark rooms are story with choices and never turns of combat, and an event that leads into a fight (the Dead Adventurer, the Masked Bandits) tells its story first and then starts the fight.
- **Words.** One line at most per beat, twelve words at most, in a bubble over the speaker that fades on the next input and goes to the log. Step names stay two to four words. Nothing else on the combat screen is a sentence.

### 2.7 The data, and what the observation carries

**Rule: a case is its waves, its Scene and its beats; `heatTurn`, `enemies` and the flat `steps` list are gone.**

```ts
/** A point on the stage as a share of the background's width; `lift` raises it for stairs and sills. */
type Mark = number | { readonly x: number; readonly lift: number };

type Line = { readonly who: PersonId | EnemyId; readonly text: string }; // at most 12 words

type Person = {
  readonly who: PersonId; // bridget, landlady, lottie, june, tuesday, sorkin
  readonly at: Mark;
  readonly doing: "idle" | "cower" | "follow";
};

type Wave = {
  readonly enemies: NonEmpty<EnemySlot>;     // EnemySlot as today: enemy, cast name, own step
  readonly or?: NonEmpty<EnemySlot>;          // a second lineup at even odds, rolled when the wave is called (rule 48)
  readonly upTo?: number;                     // rule 55: no more of that enemy once this many stand
  readonly from: "left" | "right";            // the edge they come in by
};

type Beat = {
  readonly steps: NonEmpty<CaseStepDef>;      // open together; a step may carry its own `mark`
  readonly augie: Mark;                       // the enemies stand on his other side
  readonly place?: PlaceRef;                  // a new background as the beat opens
  readonly people?: readonly Person[];        // who is in the picture; omitted means as before
  readonly line?: Line;                       // said as the beat opens
};

type CaseDef = {
  readonly id: CaseId; readonly name: string; readonly act: 1 | 2 | 3;
  readonly tier: "normal" | "elite" | "boss"; readonly street: boolean;
  readonly place: PlaceRef;                   // the first picture
  readonly opening: Line | null;              // before turn 1; never a turn
  readonly people: readonly Person[];         // in the picture from the opening
  readonly waves: readonly Wave[];            // [] for a case with no enemies; waves[0] is on the board on turn 1
  readonly scene: { readonly name: string; readonly pattern: Pattern | null }; // its `call` op calls the next wave
  readonly beats: NonEmpty<Beat>;
  readonly optional: OptionalStep | null; readonly rival: Rival | null;
  readonly onClose: Effect; readonly followUps: readonly LeadId[];
};
```

The Scene's `summon` op becomes `call` (the next wave comes in; nothing if none is left). Enemies keep `summon` for their own help (Big Sal, the Ragman, the Nightbird, the Professor). Attack actions gain `with: "fist" | "knife" | "bullet" | "hook" | "bite" | "bottle" | "club"` so the screen can draw the owner's weapon symbols.

**One case written out** (Somebody's Been in Her Room, as rewritten in 4.2):

```ts
const picker = slot(RAGPICKER);
const yardMan = { enemy: MUGGER, cast: { cast: "fixed", name: "a yard man" }, ownStep: null };

export const somebodysBeenInHerRoom: CaseDef = {
  id: SOMEBODYS_BEEN_IN_HER_ROOM, name: "Somebody's Been in Her Room", act: 1, tier: "normal", street: false,
  place: bg("somebodys_been_in_her_room"),
  opening: { who: LANDLADY, text: "Two of them went up an hour ago. Said they were cousins." },
  people: [{ who: LANDLADY, at: 0.05, doing: "cower" }],         // in the doorway the whole case
  waves: [
    { enemies: [picker], from: "right" },                          // at the mattress when the door opens
    { enemies: [picker], from: "right" },                          // in the window off the fire escape
    { enemies: [yardMan], from: "right" },                         // the hard wave
  ],
  scene: { name: "The Fire Escape", pattern: {
    opener: [call, quiet],                                         // the second picker on enemy turn 1
    then: pick([{ action: call, weight: 1 }, { action: quiet, weight: 1, notTwice: true }]), // the yard man on enemy turn 3 or 4
  } },
  beats: [
    { augie: 0.30, steps: [
      step("the_loose_floorboard", "The loose floorboard", symbols(2, "lens", "book"), { mark: 0.40 }),
      step("who_sent_them", "Who sent them", symbols(2, "lips", "boot"), { mark: 0.46 }),
    ] },
    { augie: 0.14, steps: [step("down_the_stairs", "Down the stairs", symbols(2, "boot", "key"))] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};
```

**The observation** carries what the screen stages and nothing it does not draw:

- `place` (background id, raining) and the current `line` (speaker, text) on the step that opened a beat;
- `beats`: each beat's steps (key, name, accepted symbols, size, placed; or the Defeat target and whether it is done), its mark, and whether the beat is open, done or still to come;
- `augie`: mark, facing, pose of the last action, HP, Block, Drunk and statuses as `{status, stacks}`;
- `people`: id, mark, facing, doing;
- `enemies`: ref, type, cast name, side, order, HP, Block, statuses as `{status, stacks}`, and intents as data: `{kind: "hit", with, amount, times}`, `{kind: "block", amount}`, `{kind: "self", status, stacks}`, `{kind: "onYou", status, stacks}`, `{kind: "call", enemy, count, from}`, `{kind: "junk" | "drink" | "advance" | "rewrite" | "flee" | "hesitate", ...}`;
- `scene`: its intents in the same shape, plus `{kind: "fire", amount}`;
- events for animation: `beatOpened {beat, place?, line?}`, `waveIn {from, enemies}`, `stepWorked {step, symbols}` (Augie's pose at its mark), `cleared`, `passed`, `cracked`.

It carries no turn number, no Heat, no Stalling and no count of waves left. The waves are public data (the wiki prints them), so a player or a bot that has read the case knows them; the screen does not show them.

### 2.8 What is deleted, what each piece of content becomes, what the bots learn

**Engine and data.** `heatTurn` leaves `CaseDef` and `EncounterState`; `economy.heatGrit`, `economy.stallingEveryTurnFrom`, `economy.hard.heatTurn` and `tuning.heatTurnOffset` go; Stalling leaves `damage.ts`, `forecast.ts` and Incoming; the Survive goal and the two-way goal leave the step type; rival meters lose `actor: "scene"`; the Scene loses `summon` and gains `call`. The client loses the turn track, "HEAT ON n", the Stalling row and their cues; the protocol's "turn N (Heat on turn 5)" header goes; the wiki loses the Heat and Stalling pages and gains Waves, Cleared, Beats and Bystanders; Fork 6 becomes "Extra spends, waves" (section 7, risk 3).

**Cards and relics.** None names Heat or Stalling. None reads a turn number except three relics: Forged Warrant and Skeleton Key say "your first turn" and stay; Ward Boss's Card ("at the start of turn 3, take 2 off the rival's meter") becomes a static "Rivals' meters hold 2 more boxes", since no turn number is on screen to plan it by. Beat Him to It and Cold Feet still take boxes off a rival, and still have rivals to aim at (the Butler, Sorkin's runner). Lead Pipe, Prize Belt and Back Alley Rules (kill triggers) are unchanged; with W they can chain through a case's waves in one turn, which is a build payoff, bounded by rule 160 and watched in section 7.

**Enemies.** None names Heat. The Professor's Hold Forth gains 1 Grit (L15). Sorkin's case gains one enemy definition, the Runner (Pickpocket art; "Slips for the Door": Advance 1), because a Scene no longer fills a meter.

**Cases.** All 27 Act 1 cases lose `heatTurn`, move their `enemies` into `waves[0]` and their steps into beats. Twelve lose a "Defeat all enemies, or N" way, two lose a Survive step, two lose a Scene-run meter, and two ordinary cases lose a Defeat step (the Anchor, the Ragman's Cart). Sections 4 and 5 say what each becomes. The wine cellar's executable example should replay as written (inferred, not run: no line of it clears the room or reads Heat).

**What the simulated players must learn.**

1. Clearing the room is a decision. The evaluator reads the case's next wave (public data) and values a kill that clears the room as "the next wave now". The expert line in most ordinary cases leaves the weakest enemy standing while it cracks; Slay the Spire's experts do the same with the last louse while they set up.
2. A `call` intent means a wave next enemy turn; a forecast counts its first hits from the turn after.
3. "Passed" is a terminal win in search, valued like "cracked".
4. Steps open together: the spend scorer works over every open step (the engine's placement, rule 27, already places across them; Fork 9's grouping must key on the open beat, not one current step).
5. Elites and bosses: a Defeat step records a past kill; their last wave comes back, so clearing the room after the elite falls buys one turn of quiet at most.
6. Stalling on an empty board, today's bot fault, cannot happen any more: an open case never has an empty room unless the Scene burns. Damage should still be read by source.
7. New per-case measures: share passed against cracked, by archetype; HP lost to later waves; the turn the hard wave came in and why (called or pulled); turns with a cleared room; one-turn passes.

## 3. Sentences that read two ways, and the choice

1. **"You gain nothing by continuing to fight enemies but the hard enemies, we don't need to make it explicit."** (a) Fighting earns nothing, and the hard enemies need not be announced. (b) The only thing more fighting gets you is the hard enemies. Both hold here: lingering brings the hard wave, and its only announcement is a one-turn intent.
2. **"You can pass just by fighting."** (a) Beating the last wave passes the case (the maintainer's reading). (b) A fight is never a dead end. Chosen: (a), which gives (b) in ordinary cases. Elites and bosses keep the owner's older and plainer rule, defeat and resolve.
3. **"If you beat them you don't get anything extra."** (a) Passing pays the same as cracking, nothing on top. (b) Beating them pays nothing at all. Chosen: (a). Under (b) fighting would be a trap, which contradicts "you can pass".
4. **"Maybe around turn 5."** (a) A hidden fixed turn 5. (b) Near 5, varying. Chosen: (b), turn 4 or 5 by a roll, and sooner for a player who clears the room. The owner: "I don't think a hard 5-turn clock is the correct approach."
5. **"Start the confrontation afterwards."** (a) The landlady talk stays a step, played as a quiet turn before the enemies come. (b) The talk is told, then the fight starts. Chosen: (b) (2.6).
6. **"Whether the actions need to be done concurrently or they can be done in parallel."** (a) In order against open together (the maintainer's reading). (b) Some steps must be filled within one turn. Chosen: (a). No case needs (b) and it would add a rule.
7. **"If someone's mentioned in the background, like the maid or the landlady."** (a) Everyone the lead or case text names. (b) Everyone a step names, and whoever speaks a line. Chosen: (b), to keep the art to six figures (section 6).
8. **"The characters will need to change their positions relative to what they're doing."** (a) Augie moves to what he is working on. (b) Everyone moves all the time. Chosen: Augie moves per beat and per step he works; enemies hold his other side; bystanders move only when a beat opens.

## 4. Five cases in full

Numbers are starting points inside the bible's Act 1 bands; the build measures and resizes them against the expert (act1-rulings).

### 4.1 Down in the Wine Cellar (the owner's example)

Normal, early. Place: the wine cellar plate (barrels far left, a rack, central stairs up to the green door, a rack and the wine press right).

- **People:** Bridget, the maid, standing on the left barrel (0.08, lift), cowering.
- **Waves:** 3 Sewer Rats on the floor; then six waves of 1 rat or 2 at even odds, up to 6 rats standing, all from the right. About 12 rats in all, 60 HP.
- **Scene, the drain:** calls a wave every enemy turn: the owner's "1 to 2 more arrive every turn". Clearing the room pulls the next wave in at once too.
- **Beats, all in order, as the owner wrote them:**
  1. *Calm her*: 1 of lips. Augie at 0.18 beside her barrel.
  2. *Find the bottle*: 2 of lens or book. Augie at the left rack (0.30); Bridget climbs down behind him (0.12, follow). Line, Bridget: "The '09. Cook'll skin me if I come up without it."
  3. *The locked door*: 2 of key. Augie up the stairs at the door (0.50, lift); Bridget at the foot (0.42).
  4. *Get her out*: 1 of boot or lips. The door open; Augie reaches back for her.
- **Way through by fighting:** kill every rat that comes. About five turns for the starter, two or three for a deck built on Bar Brawl. The cellar's escalation is the owner's own: the count rises every turn, so it has no separate hard wave.
- **A typical play** (the starter, the bible's stated shuffle; 70 HP):
  - *Turn 1.* Three rats `[bite 2]` each; at the drain `[door: rat x1]`. Jab kills one, Rough Up another. Spend Shot of Rye (lips) and Snoop (lens): Augie turns and leans in to Bridget, *Calm her* fills, the lens moves on, and the second beat opens with Augie crouched at the rack, *Find the bottle* 1 of 2. Enemy turn: the last rat bites (68); one rat runs in.
  - *Turn 2.* Two rats `[bite 2]`; drain `[door: rat x2]`. Case File, Shot of Rye, Jab kills one rat, Duck, Sweet Talk on the other (Shaken 2 under it). The expert leaves that rat alive: killing it clears the room and the next rats would come in at once. Spend Gumshoe (lens, key) and Duck (key): the bottle is found, Augie climbs the stairs and works the lock, the door opens. Enemy turn: the Shaken rat bites 1 into Block; two rats run in.
  - *Turn 3.* Spend Sweet Talk (lips): Augie coaxes her up and through the door. Cracked: 3 turns, 2 HP.
  - *A bad hand* (no lips or lens early) leans on the Floor, takes 4 or 5 turns while five or six rats stand, and costs 10 to 15 HP.

### 4.2 Somebody's Been in Her Room (the landlady)

Normal, a cold open. Place: Dot's room plate (bed center with the mattress slit open, the loose floorboard below it, the window and fire escape right, the door off the left edge).

- **Opening (no turn):** the landlady in the doorway, to Augie: "Two of them went up an hour ago. Said they were cousins." The door opens on a Ragpicker at the mattress.
- **People:** the landlady, in the doorway at the left edge (0.05) the whole case, wringing her apron.
- **Waves:** a Ragpicker; a second Ragpicker through the window; the hard wave, a Mugger shown as "a yard man". All from the right. 54 HP in all.
- **Scene, the fire escape:** calls the second picker on enemy turn 1 (so the two Hooks alternate, 5, 5, 5, inside the band), then the yard man on enemy turn 3 or 4.
- **Beats:**
  1. Together: *The loose floorboard*, 2 of lens or book (mark 0.40); *Who sent them*, 2 of lips or boot (mark 0.46, face to face with a picker: talk it out of him or shake it out).
  2. *Down the stairs*: 2 of boot or key. Augie back at the door by the landlady (0.14).
- **What changed and why:** *The landlady* (1 of lips) left the case and became the opening, because a talk downstairs cannot happen inside a fight upstairs. The lips moved into *Who sent them*, which can. "Defeat all enemies, or 3 of boot or key" became 2 of boot or key, because the fighting way is now rule C for the whole case. 6 symbols in three steps over two beats.
- **Way through by fighting:** beat both pickers and the yard man.
- **A typical play** (the starter; hand Jab, Shot of Rye, Case File, Duck, Jab):
  - *Turn 1.* Picker `[hook 5]`; window `[window: Ragpicker x1]`. Duck, Jab, Shot of Rye, Jab: the picker at 2 of 14. The expert does not kill him: the room would clear and the second picker would come in at once, with the yard man called behind him. Spend Case File (lens, book): Augie crouches at the floorboard with a match; *The loose floorboard* fills. Enemy turn: Hook into Block; the second picker climbs in.
  - *Turn 2.* Picker A `[card: Bruise]`, picker B `[hook 5]`. Duck, Gumshoe on B, Snoop. Spend Sweet Talk (lips) and Rough Up (boot): Augie leans in on A; *Who sent them* fills, and the beat moves Augie back to the doorway. Enemy turn: Hook into Block; a Bruise into the discard.
  - *Turn 3.* Window shows `[window: yard man x1]` half the time. Spend Jab (boot) and Duck (key): *Down the stairs*. Cracked: 3 turns, 0 to 5 HP.
  - *The fighting line:* Jab and Rough Up kill picker A on turn 1, picker B comes in at once and the yard man is called on enemy turn 1. Passing takes four turns and about 10 HP. Cracking was better, and the case taught it.

### 4.3 Smoke Over Tar Street (the fire)

Normal, no enemies. Place: the Tar Street plate (stairs left, the jammed door right, the window and fire escape top right, fire along the ceiling).

- **People:** Lottie Brandt, from the second beat.
- **Waves:** none. No way through by fighting: there is nobody to fight. This is the owner's "no enemies and a clock instead", the only kind of case without rule C.
- **Scene, the fire:** 2 damage on enemy turn 1 and 2 more each turn after, shown as `[flame 2]`, `[flame 4]`, `[flame 6]` over the fire, and drawn as flames spreading across the ceiling. Nothing counts down: the fire's next hit is an intent like any enemy's.
- **Beats, all in order:**
  1. *Find her*: 2 of lens or lips. Augie at the top of the stairs (0.14), calling out (lips) or searching the smoke (lens). On fill, a voice line, Lottie: "In here! It won't budge!" and she appears at the jammed door.
  2. *The jammed door*: 2 of boot or key. Augie at the door (0.70); Lottie behind it (0.86).
  3. *Out the window*: 2 of boot or key. Augie at the window (0.78, lift); Lottie beside him (0.70, follow).
- **With nobody to target,** cards that target an enemy show greyed and count only for their symbols (rule 71).
- **A typical play** (mid-act deck: starter plus Flurry, Canvass, Inside Man; 60 HP):
  - *Turn 1.* `[flame 2]`. Hand: Jab, Snoop, Sweet Talk, Duck, Gumshoe; Jab and Gumshoe are greyed. Snoop (scries, draws Canvass), Duck. Spend Sweet Talk (lips) and Canvass (lens, lips): *Find her*; Lottie appears at the door. Fire into Block.
  - *Turn 2.* `[flame 4]`. Hand: Flurry, Jab, Inside Man, Case File, Duck. Inside Man, Case File, Duck. Spend Flurry (boot, key) and Jab (boot): Augie kicks the door in; the third symbol moves on, *Out the window* 1 of 2. 11 Block against the fire.
  - *Turn 3.* `[flame 6]`. The deck reshuffles; spend the first boot or key drawn: the window goes, both out onto the fire escape. Cracked: 3 turns, 0 HP.
  - *A bad hand* (no lens or lips on turn 1) takes 4 turns and 20 fire, and costs 5 to 10 HP after Block; 5 turns costs about 15.

### 4.4 Big Sal's Back Office (an elite)

Elite, early. "He keeps the books himself, behind a door and two of his boys."

- **Place:** beat 1 on the Flats plate (Tar Street at night, at Sal's door); beat 2 changes to the back office plate (desk with the ledger, the vault).
- **Opening (no turn):** a Goon at the door: "Sal ain't seeing nobody."
- **Waves:** two Goons at the door; Big Sal; the last wave, one Goon, which comes again every time the room is cleared (C).
- **Scene:** none. Sal does his own escalating: Shakedown `[fist 8]`, then Call the Boys `[door: Goon x1]` (up to 2), Count the Money `[shield 10, Grit +1]`, Shakedown, repeating. His Grit climbs every third action (L15).
- **Beats:**
  1. *Past the door*: 2 of lips or key (ruling 3's size). Augie at 0.22. On fill, the door boys step aside (they flee), which clears the room and brings Sal in.
  2. Together: *Defeat Big Sal*, and *The ledger*, 3 of lens or book. The place changes to the back office; Sal comes round his desk; Augie at the desk (0.38) with the ledger. Line, Sal: "Everybody on Tar Street owes me, Sloane."
- **No way through by fighting.** Beating the door boys brings Sal out onto the street, and the door still has to be opened. After Sal falls, a Goon comes in every time the room is cleared until the ledger is read.
- **Numbers:** Goons 14 HP; Sal 44 HP (ruling 3's 36 plus the 8 the door fight no longer puts in front of him); beat 1's incoming 7 to 10, beat 2's 8 to 13, inside the elite band of 9 to 14 on average.
- **A typical play** (expert, day 4, deck of 13; 62 HP):
  - *Turn 1, the street.* Goons `[fist 5]` and `[fist 2, Exposed 2]`. Rough Up and Jab kill one Goon (Exposed makes the Jab 9). Spend Sweet Talk (lips) and Gumshoe (key): Augie talks at the other Goon and slips the lock; the door boy steps aside, the room is cleared, the picture changes to the office and Sal rises `[fist 8]`. Enemy turn: 8 with no Block (54).
  - *Turn 2, the office.* Sal `[door: Goon x1]`. Flurry and Jab on Sal (29 of 44), Duck. Spend Snoop (lens) and Cross-Reference (lens, key, book): *The ledger* fills. Enemy turn: a Goon comes in from the door.
  - *Turn 3.* Sal `[shield 10, Grit +1]`, Goon `[fist 5]`. Shot of Rye, Rough Up and Jab on Sal (11 of 44), Inside Man. Enemy turn: Sal blocks and grows; the punch lands on Block.
  - *Turn 4.* Sal `[fist 9]`, Goon `[fist 2, Exposed 2]`. Flurry and Jab mostly into Sal's Block (6 of 44), Duck. Enemy turn: 6 HP lost (48), Exposed 2 under Augie.
  - *Turn 5.* Jab finishes Sal: *Defeat Big Sal* fills beside the read ledger, and the case is cracked. 5 turns, 14 HP; a hand without Block on turn 4 makes it about 20.

### 4.5 The Ledger Cage (the boss, default variant)

Boss, day 12. Place: the Ragman's loft plate (the hatch of the rag chute high on the left, coats on lines across the middle, the wire cage of ledgers on the right). No new background: the loft is the whole fight, and Augie crosses it.

- **Opening (no turn):** the Ragman, from among his coats: "Everybody in the Flats owes me, Mr. Sloane. Even you."
- **People:** none. The Debtors are enemies wearing faces this run met (rule 146); when they walk out they leave the picture.
- **Waves:** the Ragman with a Debtor; the last wave, one Ragpicker up the stairs, which comes again every time the room is cleared.
- **The Ragman's own escalation:** Open the Ledger `[door: Debtor x1]`, then Hooked Pole `[hook 10]`, Foreclose `[fist 4 xDebtors]`, Call in a Debt `[door: Debtor x1]` (up to 2). After *Read the debts*, ruling 1's form: Hooked Pole, Hooked Pole, Count It Twice `[fist 7 x2, Grit +1]`. 140 HP (ruling 1).
- **Beats:**
  1. *The wire cage*: 3 of boot or key. Augie on the right at the cage (0.80, facing left); the Ragman and his Debtors stand among the coats on the left, the Debtors stepping out of the hanging coats.
  2. *Read the debts*: 3 of lips or book. Augie inside the cage (0.86): reading names out of the ledgers (book), or calling a Debtor by name (lips). On fill, every Debtor walks out and the Ragman's pattern turns (rules 138, 139).
  3. Together: *Defeat the Ragman*, and *Dot's page*, 3 of lens or book. Augie at the cage door (0.72) with a ledger open.
  4. *Out the rag chute*: 3 of boot or key. Augie runs to the hatch on the left (0.12, lift, facing right); the room is cleared, so the Ragman's pickers come up the stairs on the right, again and again.
- **The boss escalates by beat:** human shields first, then the Ragman alone and growing, then a chase.
- **A typical play** (expert, deck of 18 with three relics, 58 HP after a Rest):
  - *Turns 1 and 2.* The cage `[door: Debtor x1]`, then `[hook 10]` with two Debtors `[fist 3]`. Two keys and a boot open the cage while attacks go into the Ragman.
  - *Turn 3.* `[fist 4 x2]`. Book and lips: the debts are read; June and Leon look at the ledger and walk out. The Ragman stands alone among his coats.
  - *Turns 4 to 7.* `[hook 10]`, `[hook 10]`, `[fist 7 x2, Grit +1]`, his Grit showing under him. *Dot's page* fills by turn 5; the Ragman falls on turn 7 and *Defeat the Ragman* fills.
  - *Turns 8 and 9.* Augie at the hatch; a picker `[hook 5]` comes up, then another as the first falls. Boot, key, boot: out the rag chute. Cracked: 9 turns, about 18 HP.

## 5. Every other Act 1 case, one line each

- **Night Court** (cold open): the desk sergeant becomes the opening line ("Your girl's in the tank. Ragman's lawyer's on his way."); June Lacey stands at the holding-cell bars as a bystander; beats *Spring June* (2 key or lips), then *June's story* (2 lens or lips), then *Out before the Ragman's lawyer* (2 boot or book); waves Nightbird and Pickpocket, then the lawyer's men (a Mugger and a Goon) around turn 5.
- **Fulton Street at Dawn** (cold open): *Spot the crew* becomes *Which one has it* (2 lens or lips), then *Corner him* (3 boot or key), then *What Dot took* (2 lips or book); the Defeat way goes; waves Pickpocket and Mugger, then the rest of the crew (Pickpocket, Mugger) around turn 5.
- **The Jungle Under the Viaduct** (midpoint): Old Tuesday at the fire as a bystander; *Not a bull* sends the Buzzards off, which clears the room and brings the yard bulls in at once (the set piece ruling 8 asked for, a threat the case cannot be closed before); the Scene calls the bulls around turn 5 for a deck that never talks; *fire_unanswered* adds a Goon to the bulls' wave; the Defeat way goes.
- **Sorkin's Vault** (boss): beats *The vault door*, *The tickets*, *Read the debts*, then *Defeat the Ragman* together with *The loft stairs*; place changes from the vault plate to the loft plate at the third beat; last wave a Ragpicker.
- **The Roofs** (boss, raining): beats *Up the fire escape* (on the Flats plate), *Across the pigeon lofts* (the roofs plate), then *Defeat the Ragman* together with *Read the debts*, then *The ledger's last page*; last wave a Ragpicker.
- **Closing Time at the Anchor**: the Defeat Haller step goes (ordinary cases have none); beats *Corner Haller* (2 boot or lips), then *Who wants the letter* (3 boot or lips); waves Haller alone, then his two friends at closing time (the Scene's call, around turn 4); passing by fighting is the owner's "beat it out of him" and still sets *letter_found*.
- **The Ashworth Study**: *Past the housekeeper* becomes the opening line, the landlady pattern; the Butler keeps his meter, now shown as a count under him; the lights still go out; waves the Butler and a Goon, then the Alderman's driver (a Goon) around turn 5.
- **Chalk on the Water Tower**: *The brakeman* becomes Old Tuesday's opening line; beats *The mark, by matchlight*, then *Over the fence* (3 boot or key); waves one Yard Bull, a second out of the yard office on enemy turn 1, a third around turn 5, which is how it "asks for kills" (ruling 5).
- **The Gray Homburg**: in order as written; waves 2 rats, then one rat a turn, six more, up to 4 standing; a swarm like the cellar.
- **A Clean Pair of Hands**: *The coal door* becomes Doc Hennessy's opening line ("Coal door's open. You didn't get it from me."); the pickers are at the dead man's coat when Augie comes in; *Who he was* grows to 3; waves a Ragpicker, then two more around turn 4.
- **Ninth Street Shakedown**: one step, *Run them off* (5 boot or lips); waves Mugger and Pickpocket, then their friend from the pool hall (a Goon) around turn 5.
- **Sorkin Writes Everything Down**: Sorkin stands behind his counter as a bystander; the Scene's runner meter goes and the Runner becomes an enemy who Advances (kill him or Bluff him to stop him); beats *Past the denial*, then *Twenty-eight years of tickets* together with *The silver buyer*; waves a Ragpicker and the Runner, then two Ragpickers around turn 5.
- **Twelve Dollars and a Watch** (elite): the Survive step goes; beats *Through the payday crowd* (3 lens or key), then *Defeat the Peacoat* together with *Who paid him*; waves two Pickpockets, then the Peacoat (called on enemy turn 2 or by clearing the crowd); last wave a Pickpocket.
- **The School on Cable Street** (elite, Hard only): Stanley is one of the Pickpockets, shown as Stanley (rule 146), so *Talk Stanley out* talks an enemy out of the fight and needs no new art; beats *Trail the pack*, *The cellar door*, then *Defeat the Professor* together with *Talk Stanley out*; Hold Forth gains Grit (L15); last wave a Pickpocket.
- **The Shell Game** (street): the "defeat all" way goes; filling *Watch his hands* still sends the dip off; the shell man's other friend (a Goon) comes around turn 5.
- **Rats in the Coal Cellar** (street): *Clear the cellar* becomes *Block the chute* (3 boot or lips); the rats come one a turn, six more in all, up to 4 standing; passing means every rat.
- **A Truck Off Pier Nine** (street, no enemies): the cold water rises instead of staying flat (3, then 1 more a turn), so it gets harder by turn 5 (L14); the driver stays a line.
- **Two Drunks Swinging** (street, raining): the Survive way goes; *Break it up* becomes 3 of lips or boot; a third stevedore, the crowd's champion (a Goon), comes around turn 5.
- **The Paddy Wagon** (street, raining): the Scene's wagon meter goes; the wagon pulling up is the hard wave (two Yard Bulls) around turn 5; the drifter stays a line.
- **The Ragman's Cart** (street): the "Defeat the Ragpicker" step goes; the Yard Bull starts as a bystander leaning on a post ("the yard bulls don't trouble him") and is the hard wave, stepping into the fight around turn 5.
- **Coffee in the Jungle** (street): Old Tuesday at the fire as a bystander; the rat in the bindles becomes the second wave (enemy turn 2); the Defeat way goes.
- **Dips on the Trolley** (street): the car-barn Rewrite stays and is its escalation; the barn crew (two Pickpockets) also come in at the car barn, so passing means four dips; the Defeat way goes.

## 6. Art it needs

Kept to what the steps name and the lines need. Every figure is one image, one pose, on the stage's scale (height 0.42 of the background, as Augie), animated only by the procedural idle the client already has for the drunk sway.

- **Bystander figures (6):** Bridget (maid's cap and apron, cowering; she also follows); the landlady (new, no bust; housedress, apron, hands knotted in it); Lottie Brandt (coughing, a hand on the door); June Lacey (at bars); Old Tuesday (eyepatch, greatcoat, by a fire; used by the Jungle and Coffee in the Jungle); Abe Sorkin (behind a counter). Bridget, Lottie, June, Tuesday and Sorkin have busts to match. Sorkin and June could become opening lines only if the art budget has to shrink.
- **Backgrounds: none new.** Big Sal's door uses the Flats plate; the Roofs and Sorkin's Vault change between existing plates. Optional, if the Flats does not read as Sal's door: one plate of Sal's front room.
- **No new enemy art.** The Runner uses the Pickpocket; "a yard man" uses the Mugger; Stanley is a cast name on a Pickpocket.
- **For the UI design, not drawn here:** the weapon and status symbols, the call symbol at an entry edge, and the spreading-fire overlay (the art list already makes lamp flames procedurally).

## 7. Risks, and what to measure

1. **Fighting may be too good or too bad.** Equal pay means a strong boot deck passes everything; a weak one finds every case's hard wave. Measure, per archetype, the share of ordinary cases passed against cracked and the HP each line costs in the same case. Bruiser should pass most of its cases and pay more for it than a mixed deck pays to crack them.
2. **Leaving one weak enemy standing may become the whole of expert play.** It is a real skill, but it can feel gamey. Mitigation in content: no first-wave enemy is harmless (every one attacks within its first two actions, L8's bottom). Measure how many expert turns end with exactly one enemy at low HP.
3. **Kill chains through finite waves.** Back Alley, Prize Belt or Bar Brawl against the cellar can pull every wave in one turn. That is a build payoff, but Fork 6's new form measures one-turn passes; above 5%, the alternative is that a pulled wave comes in at the end of your turn instead of at once.
4. **Hidden waves.** A player who clears the room does not know whether the case is about to pass or the hard wave is coming. The wiki lists every wave and experts will read it, but a first-timer may feel cheated once. The case page in the casebook could list the waves already seen.
5. **The fire is still a rising number.** The owner may read `[flame 6]` as a timer. It is the room's intent and it counts up to no event, but if it reads as a clock the alternative is a flat fire that jumps once, when "the stairs go", around turn 4.
6. **Lint 8's incoming band was built for one board.** With waves, a cleared room brings the hard wave early and incoming can sit above the band for a fighter. That is intended (the owner's "often can cost a lot"), but each later wave needs its own ceiling (L8's rewrite) or the tail will be too long.
7. **Hint symbols shift.** Removing twelve "Defeat all" ways takes boot off many steps; rule 113's rewrite gives ordinary cases with enemies one boot back. Check that combat-heavy leads still hint boot.
8. **Staging is client work.** Side switches (the Ledger Cage), per-beat marks, background changes with figures carried across, and six bystanders are a real layout job. The data stays small; the risk is the screen, which belongs to the UI design.
9. **The bots need a new evaluator** before any number under this model means anything: clearing the room is now a choice with a cost, and "passed" is a win. Until then, read damage by source and do not trust win rates.
