# The encounter as a scene

Design v2, encounter model, starting from the scene. Written 2026-12-04 for the maintainer's ruling. Nothing here is built.

The mock stills are in `art-runs/yard-noir/review/ui-v2/model-scene/`. They are composited from the finished B art by `build.mjs` in that folder. Magenta dashed boxes are notes for the reviewer, not interface. Grey silhouettes stand in for figures that do not exist yet.
- `her-room-turn1.png`: the landlady in the doorway, Augie leaning in to talk, two open steps, the next Ragpicker lit at the window.
- `wine-cellar-beat2.png`: Augie on the top step at the locked door, Bridget following, the Big One a dim chip on the plaque.
- `big-sal-beat1.png`: Sal waiting behind his desk, drawn behind a cut of the plate, while his boys fight.
- `ledger-cage-beat2.png`: the boss's reverse shot, with the cage on Augie's side.

**The goal.** The owner has seen the running game (BRIEF 5.4) and wants five things. He wants no timer. He wants pressure from the people in the room, with more or harder enemies around turn five. He wants a way through by fighting that pays nothing extra. He wants scenes that make sense, with people standing where the action puts them. He wants a combat screen that is read by eye. This design makes every case a short scene: a line of story, then one to three beats. Each beat is a place, the people in it, and the steps worked there. The pressure is who comes in, and when.

## 1. What the game does now

These are the facts the design answers. They come from the screenshots in `yard/packages/client/shots/skin-b/` and from one run of the strongest bot, made for this design: T2 on dev seeds 0 to 200, 4 workers, today's content (measured; section 10 has the table).

- In *Somebody's Been in Her Room* the first step card says "The landlady". A Ragpicker is fighting Augie, and no landlady is in the picture.
- In the wine cellar there is no maid. Six rats stand at the right. The case band shows a turn track, "1 2 3 4 →H", and "HEAT ON 5".
- In *Big Sal's Back Office* the current step is "Past the door". Augie already stands inside the office, three steps from Sal.
- The boss's case band has five step cards, one of them carrying a full sentence about Debtors.
- T2 won 196 of 200 runs. Ordinary cases closed in 1.8 to 2.7 turns and cost 0 to 2.1 HP on average.
- *The Jungle Under the Viaduct* closed by kills in 196 of 199 plays, in 2.0 turns, for 0 HP. The two Buzzards fall before the yard bulls are due on turn 3, and "Defeat all enemies" fills on an empty board.
- *Chalk on the Water Tower* closed by kills in 72 of 125 plays, in 1.9 turns. *Ninth Street* closed by kills in 86 of 148, in 2.2 turns.
- Of 1,594 encounters, 79 reached their Heat turn and 13 reached a fifth Heat turn. Stalling fired 57 times in 200 runs. Those Stalling hits come from the bots' stall on an empty board.

So Heat almost never touches the expert. The main reason ordinary fights are short is the fast close by killing: the board empties, a "Defeat all" way fills, and the case ends before anything else happens.

## 2. The model in eleven rules

Each rule is one sentence for the bible, then its reason.

**M1. The opening.** A case opens with a line of story, which is never a turn: it shows the place, who is there and one thing said, and turn 1 starts when the confrontation does.
*Why.* A turn with nothing to fight is a free turn. The old rules needed Stalling to punish it. The owner's landlady says the same: talk first, then the fight.

**M2. A threat every turn.** Every turn of play has a threat in the picture: an enemy, or the room itself, such as a fire or cold water.
*Why.* The rulings say no case may be a non-event. A turn with no threat is one.

**M3. Beats.** A case is a row of beats, each a place with its people and one to three steps; a beat's steps are filled in order or are open together, as the beat says; when a beat's last step fills, the next beat starts at once and the picture changes.
*Why.* The owner asks each case to say how its steps relate. A beat is also the unit of staging, so one structure answers both.

**M4. Groups.** A group is enemies who come into the fight after it starts; each group comes on its first cue to happen (a set turn, around a turn, or a step filling), and at once if the board has no enemy left.
*Why.* The pressure is people. "At once if the board empties" means a fast kill never buys an empty turn. It only brings the next group sooner.

**M5. Around a turn.** An "around" cue is the author's turn, one turn before it or one turn after it at even odds, rolled as the case starts on its own stream; Hard and a soured lead each make it one turn earlier, never before turn 2.
*Why.* A known fixed turn is a clock the expert counts down to. A roll makes the arrival a risk to weigh. The owner: "I don't think a hard 5-turn clock is the correct approach."

**M6. The tell.** A group that comes in at the end of this enemy turn shows as the room's intent during this turn, as silhouettes and a count at the place it enters, and nothing on the combat screen ever shows a turn number.
*Why.* Intents one turn ahead are the game's existing promise (rule 46). Slay the Spire makes the same promise. It shows exactly one move ahead because the turn's real decision, Block or attack, needs that move, and it hides the longer future so fights stay readable and do not become solved scripts.

**M7. Passing by fighting.** An ordinary case with enemies is passed the moment its last group has come in and no enemy is left: the steps still open are done in the quiet, and the case closes with its usual rewards and nothing more.
*Why.* The owner: "If you beat them you don't get anything extra but you can pass just by fighting."

**M8. Elites and bosses.** An elite or boss case cannot be passed by fighting: its Defeat step stands open together with the symbol steps of its beat, and the case closes when all of them are filled.
*Why.* The owner, BRIEF 1.4: "Elite encounters: defeat the elite and also resolve the symbols." Rulings item 11 already asks for the Defeat goal beside the symbol steps, in either order.

**M9. Leaders.** When an enemy marked as a leader falls, every enemy on the board flees.
*Why.* Slay the Spire's summoners work this way. When the Gremlin Leader dies its gremlins run, and when the Reptomancer dies its daggers die. Spire does this so the player can answer a swarm by choosing a target, and so a summoner cannot stall a fight forever. Here it ends a rat swarm without asking the player to kill every rat in one turn.

**M10. Staging.** Augie stands at the mark of the step he last worked, in that step's pose; bystanders stand behind the fight line at their marks with an idle sway and no floor plate, bar or intent; waiting enemies stand at their entrance in shadow; enemies in the fight keep the right of the fight line.
*Why.* The owner: "the characters will need to change their positions relative to what they're doing", and a person mentioned is "in the picture, moving slightly, and plainly not a target".

**M11. Every fight ends.** Every step of an ordinary case has a symbol way; Defeat-only steps exist only in elite and boss cases; only enemies' intents fill a rival's meter, never the room; and a case with no enemies has a room threat that never stops.
*Why.* With Heat and Stalling gone, this is what guarantees an end, which was rule 159's job. The Floor gives two spent cards one wild, so a deck that spends always moves a symbol step. A meter the room fills every turn is a countdown on the screen, which the owner ruled out.

## 3. The eight decisions

### 3.1 No timer

**Rule.** The turn track, the Heat turn, Heat's Grit, Stalling and the long-fight Stalling are deleted; the pressure is the case's groups, its room and its enemies' own patterns.

**What leans on them, and what it becomes.**
- Rule 50 (every encounter shows its Heat turn): deleted.
- Rule 51: the enemy turn loses its first part ("from the Heat turn on, every enemy gains 1 Grit") and its last ("then Stalling is checked").
- Rules 153 and 159 (Stalling): deleted. M4 and M11 do their job.
- Rule 47: the clause "the enemy's Grit after Heat" goes.
- Rule 53: "After Stalling is checked" becomes "After the room acts".
- Rule 79: the example "a status a rule adds, such as Heat's Grit" goes.
- Rule 154 (Incoming): the "plus Stalling" term goes.
- Rule 134 (Hard): "every Heat turn comes 1 turn earlier" becomes "every around cue comes 1 turn earlier" (M5).
- Rule 148 (a soured lead): "the Heat turn 1 earlier" becomes "its around cues 1 turn earlier", and its largest symbol step still asks 1 more.
- Rule 36 (Survive steps): deleted. A Survive step shows pips that fill one per enemy turn, which is a countdown on the screen. Its two Act 1 users change in section 5.
- A rival meter the room fills every turn is a countdown too. Sorkin's runner becomes a person, and the Paddy Wagon's meter becomes its hard group (section 5).
- The day track at the top of the screen stays. It is the act's calendar, which the owner designed so that leads go cold (BRIEF 1.4), not a clock on the fight.
- The turn number stays in the state. Rule 12, the log, the bots and three relics read it. The combat screen never draws it. Ward Boss's Card ("if it is turn 3") shows its own count on its icon. Slay the Spire puts a counter on the relic icon for every relic that counts (Happy Flower, Incense Burner) so the screen needs no general turn counter, and so the player reads the count where the effect lives.

**Why.** Heat reached the expert in 79 of 1,594 encounters, and only 13 lasted to a fifth Heat turn (measured). Stalling fires only on the bots' empty-board stall. Under M4 the board cannot stay empty while a case is open, so that stall cannot happen.

**Checked on the wine cellar.** Today the case band shows four squares, an arrow, "HEAT ON 5", and a Heat turn that T2 never reached there. Under the model the band shows the four steps and nothing else. The pressure past turn 3 is the Big One coming up the drain (section 4.1).

### 3.2 Escalation

**Rule.** Each ordinary case's last group is its hard group, cued around a turn (Act 1 default 5); an elite escalates through a second wind (a pattern swap cued around a turn) and through its own people; a boss escalates by beat.

**What decides when.** The author's turn, the roll of M5, and Hard or souring, or an empty board under M4, whichever comes first. A group may also be cued by a step filling, when the story says the noise brings them. That cue is used where the scene needs it (Big Sal stands up when the talk is over), never as a general penalty on progress.

**How a case states it.** A list of groups in the case data, each with its enemies, its cues, where it enters and where it waits (section 3.7).

**The tell.** Two layers, neither a number of turns.
- The room's plaque shows one dim silhouette chip per group still to come, next first. Hovering a chip says "They will come in. Sooner if the room clears." The wiki gives the odds ("around turn 5: turn 4, 5 or 6, even odds").
- The turn before a group comes in by its cue, the room's intent shows it (M6). Its silhouettes at the entrance light up, and any bystander reacts: the landlady turns to the window, Bridget points at the drain.

A group pulled in by an empty board comes in during the player's turn, shows its intents at once and acts in the enemy turn that follows (rule 54). The player sees it before ending the turn. When the player aims a killing blow at the last enemy on the board, the aim preview says what follows: "the next ones come in" or "case passed".

**Ordinary, elite and boss differ.**
- *Ordinary.* One hard group, the last, around turn 5. Beating everyone passes the case (M7).
- *Elite.* The elite is in the fight from the confrontation, or waits in the picture until his beat starts (Big Sal at his desk). Around turn 5 he takes a second wind, a pattern swap shown as his next intent (Sal's revolver), or his people come back. He can never be passed by fighting.
- *Boss.* Each beat is a phase, started by a step filling or by the boss falling. Each phase changes the picture and brings its group, and the boss's own pattern grows inside a phase. A boss can never be passed by fighting.

**Why Slay the Spire is the reference here.** Spire has no fight clock. Its pressure lives in enemies that grow: the Cultist gains Strength every turn and Gremlin Nob enrages when skills are played. A fight that drags hurts more for a reason the player can see on the enemy, and each fight asks its own question. Spire's bosses change at a point tied to the player's damage (the Slime Boss splits at half HP, the Champ goes into a rage at half). A faster player meets the change sooner and has less of it to get through. Groups, second winds and boss beats do the same jobs here. The difference is that the case track gives a second way to end the fight, so the arrival is a reason to crack faster.

**Checked on the Jungle Under the Viaduct.** Today T2 kills both Buzzards by turn 2, "Defeat all" fills on the empty board, and the yard bulls never come (196 of 199, measured). Under the model the bulls are the hard group. The Buzzards falling or leaving empties the board, so the bulls come in at once. Every line through the midpoint meets them. That is the set piece rulings item 8 asks for.

### 3.3 Passing by fighting

**Rule.** M7. An ordinary case with enemies is passed when its last group has come in and no enemy is left.

**What the player gets.** The same as cracking it: heal 5, the case's gold, a card choice, its follow-up leads and its on-close flags.

**What the player does not get.** Nothing extra. The optional step is lost unless it was filled, which is true on either path. The open steps' own on-fill effects do not happen, because those steps never fill. Kills pay nothing (rule 59 stands).

**Why cracking stays the better line for a deck that can.**
- The hard group meets only the slow and the fighter. A deck that cracks by turn 3 never sees it when the cue rolls 4, 5 or 6.
- The fight path must take every enemy's incoming until the whole cast is down, the hard group included. The crack path takes only the incoming of the turns it needs.
- The best line mixes the two. Kill what threatens, spend what fits, and leave the last weak enemy standing so the board does not empty early. That is a real decision each turn, and the expert learns it.

**When fighting through is right.** When the hand is all fists in a lens case, when a deck has Bar Brawl in a swarm, or when the remaining steps are far and the cast is small. The Bruiser gets a clear identity from this: it is the deck that takes the fight path.

**Checked on the wine cellar** (section 4.1). The crack path with the bible's stated shuffle closes on turn 3 for 2 HP and never meets the Big One. A fighter hand that clears the three rats on turn 1 pulls the Big One in at once. It then fights a Lunge of 7 and a stream of rats for two more turns, about 7 to 12 HP (inferred from the intents).

### 3.4 Length and chip damage

**Rule.** No rule sets a length. A fight lasts a few turns because neither way through can finish in one or two.

**The mechanisms.**
1. *The fight path is the whole cast.* An empty board brings the next group (M4), so killing fast only meets the next group sooner. The fight path ends after every group is beaten. An Act 1 cast with its hard group holds about 45 to 70 effective HP. The expert's Act 1 deck deals about 15 to 20 a turn while also spending (inferred: T2 killed Ninth Street's 40 HP plus Duck Away's Block in 2.2 turns). So the fight path takes 3 to 4 turns.
2. *The crack path is about six symbols.* Two spends give about 2 to 2.5 symbols a turn once misfits are counted (bible 3.3), so 6 to 7 symbols take 3 turns. The rulings' fourth lever stays: no step is met by one turn's two spends before an enemy has acted.
3. *The board is never empty while a case is open.* Every enemy turn has someone to hit Augie, or the room hits him. Chip damage comes on any turn where the hand lacks the Block it needs.
4. *The tail is the hard group.* A bad draw pushes a fight to turns 4 to 6, and the hard group arrives there. That is where the owner's "you just don't draw the block you need" turns into a costly fight.

**No rule forbids a fast finish.** A Hunch, a Fill and three good spends can crack a case in two turns. Bar Brawl can sweep a swarm. Those are the lucky hands, and they stay possible.

**Why Slay the Spire's fights last about three turns.** Spire gives an Act 1 hallway fight about 40 to 50 enemy HP against a starter deck that deals about 12 to 18 a turn (a guess from the card numbers: Strike 6, Bash 8). A one-turn fight has no choice between Block and attack. The second and third turns are where an unlucky draw costs HP, so that is where skill shows. Its first three hallway fights come from an easy pool so the starter deck can win them. Later fights come from a harder pool so a deck that has not grown pays. The rulings' Table 2 measures the result: a median of 3 turns, 40% of fights clean, and a long tail.

**Checked on the Jungle.** Today it lasts 2.0 turns (measured). Under the model the cast is two Buzzards (24 HP) and two Yard Bulls (32 HP, plus 8 Block each Lantern Up). Talking the Buzzards off empties the board too. Every line reaches the bulls by turn 2 or 3 and needs at least a turn more to finish.

### 3.5 Steps in order or open together, and the Defeat goal

**Rule.** Each beat says whether its steps fill in order or are open together; symbols are placed to finish the most steps, then to leave the most progress, ties going to the leftmost open step; symbols left after a beat's last step fills move on to the next beat.

This keeps rule 27's promise that the order the player picks cards in never matters. Rules 30 to 33 are rewritten to say "open steps" where they now say "the current step", and rule 35 gains one clause: a Defeat step does not fill while an enemy it names is still to come in a group. That clause is what made the Twelve Dollars Survive step unnecessary.

**Where the Defeat goal stands.**
- *Elites and bosses.* In the beat where the elite or boss is in the fight, open together with that beat's symbol steps, so the case closes when both are done, in either order (M8, rulings item 11).
- *Ordinary cases.* No "Defeat all enemies" ways. The fight path is the case-level pass of M7. A step may keep a Defeat way on one named enemy where the story picks a target (*The Ragman's Cart*: kill the picker who has the coat), always beside a symbol way.
- *Hint symbols (rule 113).* The fight path does not count toward the hint, because every ordinary case has one and counting it would make boot the hint everywhere.

**How to choose per case.** In order when one action makes the next possible: find her, then the door, then the window. Open together when the actions do not depend on each other and happen in the same place: question the Ragpicker and search the floorboard. Each proof says which, and why.

### 3.6 Beats and staging

**Who is in the picture.**
- *Augie*, on the left of the fight line.
- *Enemies in the fight*, on the right, in the manifest's slots (0.62, 0.77, 0.92 of the width). They move only when the place changes.
- *Waiting enemies*, at their entrance in shadow, at 85% scale and darkened. They have no bar and cannot be targeted. Sal behind his desk is one, and so is the Peacoat on the viaduct steps. A group that waits out of sight has no figure, only its chip on the plaque.
- *Bystanders*, behind the fight line at their marks, at 85% scale with a slow idle sway. They have no floor plate, no bar and no intent. The cursor passes through them, and hovering shows a name only.

**Where Augie stands and what he does.** Each beat names his starting mark. Each step names the mark where he works it and the pose he takes there. When symbols land on a step, he goes to its mark and takes its pose, and he stays at that mark. When he plays an Attack, he steps to the target and back, as now. At a beat change he walks to the new beat's mark. His marks always lie left of the leftmost enemy slot. In a case with no enemies he may use the whole stage. The pose is authored per step, not read from the symbol spent. In the wine cellar "Get her out" takes a boot or lips, and the right picture for both is Augie with his hand out to Bridget, not a punch.

**When the background changes.** Only at a beat change, and only when the action moves. A beat may change the place in four ways.
- *Hold.* Same plate and framing; only the people move. This is the most common case.
- *Reframe.* A pan or a crop of the same plate, never tighter than 70% of its width. The plates are 1672 pixels wide, so 70% keeps the scale at or under 1.4 times at 1440 wide.
- *Reverse shot.* The plate mirrored, which reads as the camera turning around. The boss uses it to put the Ragman's cage on Augie's side.
- *Another plate.* When the action moves to another room, as in Sorkin's Vault and the Gray Homburg.

A beat change is a 300 ms cut or crossfade, and play does not stop.

**When the confrontation starts.** As the opening's line ends. The opening is a tableau: the place, the first enemies already in the picture, the bystanders and one line. Turn 1 starts on the player's first input or after 2.5 seconds.

**The quiet beat.** It is a line of story, never a turn and never a step (M1). At the opening it holds the picture until turn 1. At a beat change it is a caption that does not stop play. The landlady's talk is the opening of her case. It is not a step under fire.

**Words.** One line per opening and per beat change, 12 words at most, spoken by a figure in the picture or by a bust when the speaker is not there. A lint enforces the count. Step cards show symbols and pips, not sentences. A Defeat step shows the enemy's head. An on-fill effect shows as a glyph on the step card: a figure walking off, or a silhouette arriving. Intents are a weapon glyph and a number ("2×10" for two hits), plus the glyph of any status they inflict. Statuses sit under each character with their counts, and hovering gives a short tooltip. Sentences go to the log and the wiki.

### 3.7 The data

The case shape changes in `core/src/content.ts`. `heatTurn` and `scene` go. `opening`, `groups`, `room` and `beats` come in. Steps gain a mark and a pose. The names follow the existing schema.

```ts
/** A named spot on a plate, from the art manifest's stage ("the_racks"). */
export type MarkName = Brand<string, "MarkName">;
/** A person who is in the picture and never in the fight; a figure in the art manifest. */
export type FigureId = Brand<string, "FigureId">;
export type FigurePose = "idle" | "cower" | "follow" | "cough" | "point";

export type Place = {
  readonly plate: PlateId;    // "wine_cellar"
  /** "wide" is the whole plate; a named crop is at least 70% of its width. */
  readonly frame: FrameName;
  /** A reverse shot: the plate flipped left to right. */
  readonly mirror: boolean;
};

/** At most 12 words (lint). Spoken by a figure in the picture, an enemy, or Augie. */
export type Line = { readonly who: FigureId | EnemyId | "augie"; readonly says: string };

export type Bystander = { readonly who: FigureId; readonly at: MarkName; readonly pose: FigurePose };

export type Cue =
  | { readonly cue: "turn"; readonly turn: number }    // in the fight from that turn: exact, for staging
  | { readonly cue: "around"; readonly turn: number }  // M5: that turn, one before or one after
  | { readonly cue: "step"; readonly step: StepKey };  // the moment that step fills

export type GroupDef = {
  readonly key: GroupKey;
  readonly enemies: NonEmpty<EnemySlot>;
  /** The first to happen; and always at once when the board has no enemy left (M4). */
  readonly cues: NonEmpty<Cue>;
  /** Where they come in. */
  readonly enters: MarkName;
  /** Where they stand in shadow until then; null waits out of sight. */
  readonly waits: MarkName | null;
};

export type EnemySlot = {
  readonly enemy: EnemyId;
  readonly cast: CastRef | null;
  readonly ownStep: StepKey | null;
  readonly ifFlag?: FlagId;
  /** M9: when it falls, every enemy on the board flees. */
  readonly leader?: true;
};

export type CaseStepDef = StepDef & {
  readonly key: StepKey;
  /** Where Augie works it, and how he stands there (M10). */
  readonly at: MarkName;
  readonly pose: AugiePose;
};

export type BeatDef = {
  readonly key: BeatKey;
  readonly place: Place;
  readonly order: "inOrder" | "together";
  readonly steps: NonEmpty<CaseStepDef>;
  readonly augie: MarkName;
  readonly people: readonly Bystander[];
  /** Said as the beat starts; play does not stop. */
  readonly line: Line | null;
};

/** M1: a tableau and one line before turn 1. */
export type Opening = {
  readonly place: Place;
  readonly augie: MarkName;
  readonly people: readonly Bystander[];
  readonly line: Line;
};

export type CaseDef = {
  readonly id: CaseId;
  readonly name: string;
  readonly act: ActNo;
  readonly tier: CaseTier;
  readonly street: boolean;
  readonly opening: Opening | null;
  /** In the fight as turn 1 starts. */
  readonly enemies: readonly EnemySlot[];
  /** Who comes in after, in order; in an ordinary case the last is the hard group. */
  readonly groups: readonly GroupDef[];
  /** What the room does each enemy turn: fire, water, a rat stream, the lights. Never a group's people. */
  readonly room: SceneDef;
  readonly beats: NonEmpty<BeatDef>;
  readonly optional: OptionalStepDef | null;
  /** Advanced only by enemies' intents (M11). */
  readonly rival: RivalDef | null;
  readonly onClose: Effect;
  readonly followUps: readonly LeadId[];
};
```

Two more pieces of content data:
- `PatternSwap.when` gains `{ swap: "around"; turn }`, rolled like M5. That is the elite's second wind.
- `ActionDef` gains `how?: "fist" | "blade" | "gun" | "bite" | "hook" | "club"` for attacks. The screen picks the intent glyph from it. Whether the glyphs stay distinct or merge into one is the UI design's call. The data carries the distinction either way.

**One case written out: the wine cellar.**

```ts
export const wineCellar: CaseDef = {
  id: WINE_CELLAR, name: "Down in the Wine Cellar", act: 1, tier: "normal", street: false,
  opening: {
    place: { plate: "wine_cellar", frame: "wide", mirror: false },
    augie: mark("on_the_stairs"),
    people: [{ who: BRIDGET, at: mark("by_the_barrels"), pose: "cower" }],
    line: { who: BRIDGET, says: "It locks behind you, mister." },
  },
  enemies: [rat, rat, rat],
  // The owner's: 1 or 2 rats come up the drain each enemy turn, up to 6.
  room: {
    name: "The Cellar",
    pattern: pick([], [{ action: ONE_RAT, weight: 1, notTwice: false }, { action: TWO_RATS, weight: 1, notTwice: false }]),
  },
  groups: [
    { key: group("the_big_one"), enemies: [{ enemy: BIG_RAT, cast: null, ownStep: null, leader: true }],
      cues: [{ cue: "around", turn: 5 }], enters: mark("the_drain"), waits: null },
  ],
  beats: [
    {
      key: beat("the_floor"), place: { plate: "wine_cellar", frame: "wide", mirror: false },
      order: "inOrder", augie: mark("fight"),
      people: [{ who: BRIDGET, at: mark("by_the_barrels"), pose: "cower" }],
      line: null,
      steps: [
        step("calm_her", "Calm her", [symbols(1, "lips")], { at: mark("by_bridget"), pose: "lips" }),
        step("find_the_bottle", "Find the bottle", [symbols(2, "lens", "book")], { at: mark("the_racks"), pose: "lens" }),
      ],
    },
    {
      key: beat("the_stairs"), place: { plate: "wine_cellar", frame: "wide", mirror: false },
      order: "inOrder", augie: mark("stair_foot"),
      people: [{ who: BRIDGET, at: mark("stair_foot_behind"), pose: "follow" }],
      line: { who: BRIDGET, says: "That's the '09. Oh, thank God." },
      steps: [
        step("the_locked_door", "The locked door", [symbols(2, "key")], { at: mark("the_door"), pose: "key" }),
        step("get_her_out", "Get her out", [symbols(1, "boot", "lips")], { at: mark("the_door"), pose: "lips" }),
      ],
    },
  ],
  optional: null, rival: null, onClose: [],
  followUps: [leadId("a1_2_employers_letter")],
};

/** The hard group: a Sewer Rat drawn half again as large and darker. M9 makes it a leader. */
export const bigRat: EnemyDef = {
  id: BIG_RAT, name: "The Big One", acts: [1], role: "leader", hp: 24,
  pattern: cycle([], [action("lunge", "Lunge", [attack(7)], "bite"), action("gnaw", "Gnaw", [attack(3), apply("bleeding", 2, player)], "bite")]),
  triggers: [],
};
```

The plate's marks live beside the art, in the manifest's `stage`, so content names a mark and the client knows where it is.

```json
"plates": {
  "wine_cellar": {
    "frames": { "wide": [0, 1] },
    "marks": {
      "fight": { "x": 0.20 },
      "by_the_barrels": { "x": 0.07, "up": true },
      "by_bridget": { "x": 0.15 },
      "the_racks": { "x": 0.31 },
      "stair_foot": { "x": 0.40 },
      "stair_foot_behind": { "x": 0.33, "up": true },
      "on_the_stairs": { "x": 0.47, "feet": 0.70 },
      "the_door": { "x": 0.52, "feet": 0.58, "scale": 0.8 },
      "the_drain": { "x": 0.93 }
    },
    "occluders": []
  }
}
```

`up` puts a figure 3% of the plate's height higher and at 85% scale. `feet` and `scale` place a raised mark, such as the top step. `occluders` are cut-outs of the plate drawn in front of a figure, such as Big Sal's desk in front of Sal.

**What the observation must carry so a screen can stage it.** `EncounterView` changes as follows.

```ts
readonly stage: {
  readonly place: Place;
  readonly beat: BeatKey;
  readonly augie: { readonly at: MarkName; readonly pose: AugiePose };
  /** Everyone in the picture who is not in the fight. */
  readonly people: readonly { readonly who: FigureId; readonly at: MarkName; readonly pose: FigurePose }[];
  /** Groups standing in shadow at their entrance. */
  readonly waiting: readonly { readonly group: GroupKey; readonly enemies: readonly EnemyId[]; readonly at: MarkName }[];
  /** The line the last change brought, until the player's next action. */
  readonly line: Line | null;
};
readonly room: {
  readonly name: string;
  readonly intent: IntentView | null;  // a room action, or a group coming in at the end of this enemy turn
  /** One per group still to come, next first. Never a turn number. */
  readonly toCome: readonly { readonly group: GroupKey; readonly enemies: readonly EnemyId[]; readonly next: boolean }[];
  /** What emptying the board now would do. */
  readonly ifCleared: "nextComesIn" | "passed" | "nothing";
};
// StepView: `current` becomes `open`; it gains `beat` and `at`, and its goals come as data
// (symbols accepted and count, the Defeat target's uid) as well as text.
// IntentView: gains `how` and `applies: { status; stacks }[]`, and an arrival as `arrives: EnemyId[]`.
// Deleted: `heatTurn`, `stalling`, and Stalling's term in `incoming`.
// Kept but never drawn on the combat screen: `turn` (the log, the bots, the turn-reading relics).
```

The text protocol narrates the same fields in the step lines: "> Beat: the stairs. Bridget follows you." and "> The Big One comes up the drain."

### 3.8 What is deleted, what everything becomes, and what the bots learn

**Rules.**
- Deleted: 36, 50, 153 and 159.
- Rewritten: 30, 31, 33, 35, 39 (victory adds "or the case is passed", M7), 47, 51, 53, 54 (arrivals by group), 79, 113, 134, 148 and 154.
- New: M1 to M11, with numbers from the end of each section.
- Lint 2 stays. Lint 8 counts groups with set-turn cues and reads an around cue at its earliest turn.
- New lints:
  - Every ordinary case with enemies has a last group.
  - Every ordinary step has a symbol way.
  - A Defeat-only step is in an elite or boss case.
  - The room fills no rival meter.
  - Every case without enemies has a room threat that never stops.
  - Every person a step names is in that beat's picture.
  - Every mark and frame exists on its plate, and every frame is at least 70% of the plate.
  - Every line has 12 words at most.
- A new Tier 0 check replaces rule 159's guarantee. In every case, a bot that plays only cards that deal no damage and spends by the Floor either closes the case or dies within 40 turns. A bot that only attacks passes every ordinary case with enemies.

**Economy and tuning.**
- Deleted: `heatGrit` and `stallingEveryTurnFrom`.
- `hard.heatTurn: -1` becomes `hard.cueEarlier: 1`.
- `tuning.heatTurnOffset` becomes `tuning.cueOffset`, for Fork 6.

**Cases.** Every Act 1 case loses `heatTurn` and gains an opening, beats and groups (section 5). The Scene summons that staged openings today become groups with set-turn cues. Those are her room's "Up the stairs", Big Sal's "from the door", the Anchor's "closing time", the Water Tower's bulls, the Clean Pair's pickers, Sorkin's back room, the Peacoat and the Jungle's Buzzard and bulls. The room keeps only what a place does: fire, cold water, rats from a drain, the lights going out, the car barn.

**Enemies.**
- No enemy names Heat or Stalling (grep of `content-noir/src`).
- New enemy definitions, all on existing sprites: the Big One (the Sewer Rat drawn larger), Sorkin's runner (a Pickpocket whose Slip Away advances the meter), and cast names on existing Goons, Muggers and a Yard Bull for hard groups.
- Second winds as swaps: Big Sal's Shakedown becomes Revolver around turn 5.
- The Professor's Hold Forth gains 1 Grit, so every elite grows (M11).

**Cards.** None names Heat, Stalling or the turn track (grep). The part 4 design note on Every Angle ("from the Heat turn on every enemy shows at least one status") is deleted.

**Relics.** None names Heat or Stalling (grep). Forged Warrant and Skeleton Key read "turn 1", which needs no counter. Ward Boss's Card reads "turn 3" and shows its own count on its icon.

**Client.** The case band loses the turn track, "HEAT ON", and the Stalling chip. The stage gains marks, frames, mirroring, occluders, bystanders, waiting figures, the plaque's chips and the aim preview.

**Wiki.** The Heat and Stalling pages go. New pages cover the room (groups, the empty board, the tell), passing by fighting, and beats. The wine cellar example adds one stated roll, `rng.cue[cellar, the_big_one] = 5`, and is otherwise unchanged (section 4.1).

**Simulator.**
- `metrics.heatTurnsAll` becomes `turnsWithHardGroup`.
- The closed-by split adds "passed".
- The bot counter `stalling` goes.
- `stalemate.test.ts` becomes the Tier 0 check above.

**What the simulated players need to learn.**
1. *The cast is part of the board.* The leaf value must count the groups still to come, their HP and their threat. The engine's `step` plays the empty-board pull, so search sees it. The evaluation must value "the room clears and the hard group comes in" as a cost, not as a kill.
2. *The around cue is a hidden roll.* T2 already samples hidden rolls. It samples this one from the public odds (turn N−1, N or N+1, even odds, as the wiki states).
3. *Two goals in ordinary cases.* Progress toward the pass (cast HP left) and progress on the steps, with the better of the two closing the case. The expert's habits to find are keeping the last weak enemy alive while cracking, and committing to the fight path when the steps are far.
4. *Open steps.* Placement is automatic, so there is nothing to choose. The evaluation must sum progress over the open steps rather than read one current step.
5. *Stalling terms and the empty-board stall go.* In a case with no enemies, the room's damage is in Incoming, which already pushes the bots to spend.
6. *The run policy refits.* An ordinary case's cost gains a tail from the hard group, so the labels and the stand-in bench are taken again.

## 4. Five cases, rewritten

Numbers are starting values for tuning. Turn-by-turn plays are typical, not exact.

### 4.1 Down in the Wine Cellar (the owner's example, BRIEF 1.4)

**The scene.** The Ashworths' cellar is a whitewashed brick vault. Barrels stand at the left, racks along the walls, and stairs run up the middle to a green door. The wine press stands at the right, over the drain. Bridget the maid has been down here an hour, backed against the barrels, with rats between her and the stairs. Augie comes down, and the door swings shut and locks behind him.

**The owner's steps are kept exactly:** talk to her, two lens or book for the bottle, two keys for the door, then a boot or a talk to get her out, with three rats at the start and one or two more each turn.

**Opening** (a line, not a turn). Augie is on the bottom stair, Bridget is against the barrels, and three rats are at the right. Bridget: "It locks behind you, mister."

| Beat | Place | Steps | Augie | Others in the picture |
|---|---|---|---|---|
| 1, the floor | the cellar, wide | in order: *Calm her* 1 lips (at Bridget, leaning in), then *Find the bottle* 2 lens or book (at the racks, crouched with a match) | between Bridget and the rats | Bridget cowering by the barrels; rats on the right |
| 2, the stairs | the same picture | in order: *The locked door* 2 key (on the top step, hatpin in the lock), then *Get her out* 1 boot or lips (at the door, hand out to her) | stair foot, then the top step | Bridget follows to the stair foot; rats on the right |

*In order*, because she has to be calm enough to say which bottle before he can look for it, and the door has to open before he can get her through it. Beat 2 holds the picture and moves the people: the scene is one room, and the change is that they are leaving it. Beat 2's line, Bridget: "That's the '09. Oh, thank God."

**Enemies and when more come.**
- Three Sewer Rats at the start.
- The room: one or two rats come up the drain each enemy turn, up to six on the board (the owner's).
- The hard group: the Big One, around turn 5 or as soon as no rat is left. It comes up the drain. It is a leader with 24 HP, Lunge 7 and Gnaw 3 with 2 Bleeding.
- The tell: the plaque's dim chip lights, the drain grate rattles, and Bridget points, the turn before.

**The way through by fighting.** The Big One falls, every rat flees (M9), the board is empty and nobody is left to come, so the case is passed. In the quiet Augie works the lock and Bridget follows him up.

**Turn by turn.** This uses the bible's stated shuffle and arrivals (section 7.1), with the cue rolled for turn 5.
- **Turn 1.** Three rats show a bite glyph and "2". The plaque shows a rat chip for the coming arrival and one dim chip for the Big One. Augie kills R1 with Jab and R2 with Rough Up, stepping to each and back. He spends Shot of Rye and Snoop. He leans to Bridget (lips) and *Calm her* fills. Then he crouches at the racks (lens), and *Find the bottle* is 1 of 2. R3 bites (HP 68). R4 comes up the drain.
- **Turn 2.** Case File, Shot, and Jab B kill R3. R4 still stands, so the board is not empty and nothing is pulled. Duck A, and Sweet Talk shakes R4. Augie spends Gumshoe and Duck B. The lens fills the bottle and beat 2 starts: Augie walks to the stairs and Bridget follows. The keys fill the door, with Augie on the top step in the key pose. R4 bites 1 into Block. R5 and R6 come up.
- **Turn 3.** He spends Sweet Talk, and *Get her out* fills. The case is closed in 3 turns for 2 HP, as in bible section 7. Bridget goes up first.

The owner's encounter plays as he wrote it, with the maid in the picture.

**A slow hand.** With no lips by turn 3, the case drags. On turn 4, 5 or 6 the drain rattles and the Big One comes up. Incoming jumps by 7, and the player chooses between finishing the steps under it and killing it to scatter the rats.

**A fighter hand.** Jab, Jab and Gumshoe kill all three rats on turn 1. The board is empty, so the Big One comes up at once and lunges that enemy turn. Rats keep coming. Killing it on turn 2 or 3 passes the case for about 7 to 12 HP.

### 4.2 Somebody's Been in Her Room (the landlady, a cold open)

**The scene.** Dot's rented room sits at the top of a Flats rooming house. It has an iron bed, a slit mattress, a loose board in the floor and a window onto the fire escape. The landlady has the key and has not been in. The Ragman's people got in first, by the window.

**What the owner asked.** "Talk to the landlady and then the confrontation starts." Her step leaves the track and becomes the opening. The lips step that replaces it is one that makes sense in a fight.

**Opening** (a line, not a turn). Augie stands in the doorway with the landlady beside him and her keys in her hand. A Ragpicker has his hook in the mattress. The landlady: "Paid to the first. I ain't let nobody up."

| Beat | Place | Steps | Augie | Others in the picture |
|---|---|---|---|---|
| 1, Dot's room | the room, wide | open together: *Who sent you* 1 lips or boot (facing the Ragpicker, leaning in), *The loose floorboard* 2 lens or book (crouched at the board) | just inside the door | the landlady in the doorway clutching her keys, upstage left; Ragpicker at the bed |
| 2, down the stairs | the same picture | *Down the stairs* 3 boot or key (in the doorway, shouldering through) | the doorway | the landlady has gone down ahead; Ragpickers on the right |

*Open together* in beat 1, because questioning a man and prying up a board do not depend on each other and happen in one room. Beat 2 is a separate beat because it is the leaving. The old "Defeat all enemies" way on *Down the stairs* goes. The fight path is the pass.

**Enemies and when more come.**
- One Ragpicker at the start: 14 HP, Hook 5, then Rags (a Bruise into the discard pile).
- A second Ragpicker climbs in the window, in the fight from turn 2. This set cue keeps turns 1 to 3 at 5, 5, 5, inside lint 8's band, exactly as today's staging does.
- The hard group: two more on the fire escape, around turn 5 or when the board empties. They enter at the window.
- The tell: the landlady turns to the window, and their silhouettes light at the glass, the turn before.

**The way through by fighting.** Beat all four Ragpickers (56 HP). In the quiet Augie takes what was under the board down the stairs.

**Turn by turn.** The starter deck, with the screenshot's hand: Jab, Shot of Rye, Case File, Duck, Jab.
- **Turn 1.** One Ragpicker shows a hook glyph and "5". The room's intent shows one silhouette at the window, and the plaque has one more dim chip. Augie plays Duck (5 Block), Jab (the Ragpicker to 8) and Case File, which draws Snoop and Sweet Talk. He spends Sweet Talk and Snoop. He leans in at the Ragpicker (lips), and *Who sent you* fills. He crouches at the board (lens), 1 of 2. The Hook lands in Block. The second Ragpicker climbs in.
- **Turn 2.** R1 shows Rags and R2 shows Hook 5. Jab and Jab kill R1. R2 stands, so nothing is pulled. He plays the second Duck with his last energy. He spends Gumshoe and Rough Up. The lens fills the floorboard and beat 2 starts: the landlady goes down, and Augie moves to the doorway. The key and the boot move on to *Down the stairs*, 2 of 3. R2's Hook lands in Block.
- **Turn 3.** He spends the first Duck again (key), and *Down the stairs* fills. The case is closed in 3 turns for 0 HP. A hand without the second Duck on turn 2 takes 5. A clean cold open is a real outcome, and the rulings want 30 to 40% of the expert's ordinary fights clean.

**A slow hand.** The fire escape pair comes in on turn 4 to 6, and incoming reaches 10 to 15.

**A fighter.** Each kill pulls the next Ragpicker in. The fight path takes about 4 turns and 10 to 20 HP for the starter deck. That is the right price for the first case of a run (inferred from the intents).

### 4.3 Smoke Over Tar Street (the fire)

**The scene.** Number 112 Tar Street is burning. Lottie Brandt is in the third-floor back. The fire company is out front arguing about who pays. Augie goes up. The plate is the burning third-floor hall: stairs at the left, Lottie's door at the right, and a broken window over the fire escape, with fire across the top of the wall.

**What the owner asked.** "A burning building that deals damage until the symbols are done", now with nothing on the screen counting down.

**Opening** (a line, not a turn). Augie is at the head of the stairs in the smoke. Augie: "Third floor back. Can't see a thing."

| Beat | Place | Steps | Augie | Others | The fire |
|---|---|---|---|---|---|
| 1, the hall | the hall, wide | *Find her* 2 lens or lips (crouched low under the smoke, match out) | mid-hall | none | 4 a turn |
| 2, her door | the same picture | *The jammed door* 2 key or boot (at the door, shoulder to it) | at her door, right side | none | 4 a turn |
| 3, the window | the same picture | *Out the window* 2 boot or key (at the window, smashing the frame) | under the window | Lottie, coughing, comes out of her door and follows him | 6 a turn: the open door draws the fire |

*In order*, every step. He has to find her before the door, and get the door open before the window.

**The pressure.** The room deals fire damage at the end of each enemy turn. Block absorbs it, and it is not an attack (rules 64 and 66). Its intent is a flame glyph and the coming number. The number changes only when something happens in the picture:
- The door opens: 4 becomes 6.
- Around turn 5 the ceiling comes down: 4 more for the rest of the case. The fire overlay spreads down the wall. The tell is the flame chip showing the new number, with a falling-plaster glyph, the turn before.

Turns 1 to 3 run 4, 4, 6. That averages 4.7 and passes lint 8's band of 4 to 8. Today the fire is 2 times the turn number, a clock that grows by count alone.

**There is no way through by fighting.** Nobody is there to fight, and attack cards cannot be played (rule 71). The case ends because the Floor's wild means two spent cards always move a step, and the fire never stops (M11).

**Turn by turn.** The starter deck.
- **Turn 1.** The flame shows 4. Jab, Jab and Rough Up are worth only their symbols. Augie plays Duck (5 Block) and Case File, which draws Sweet Talk and Gumshoe. He spends Snoop and Sweet Talk: he crouches under the smoke (lens), then calls her name, and *Find her* fills. Beat 2: he crosses to her door. The fire's 4 is absorbed.
- **Turn 2.** The flame shows 4. He spends Jab (boot) and Gumshoe (key), and *The jammed door* fills. The door gives, Lottie is in the doorway coughing, beat 3 starts, and the flame shows 6. He plays Duck (5 Block). The fire takes 1 (HP 69).
- **Turn 3.** He spends the other Jab (boot) and the first Duck (key), and *Out the window* fills. She goes out onto the fire escape first. Closed in 3 turns for 1 HP.

**A hand without Block or without keys.** It meets the ceiling and takes 10 a turn. That is the case's tail.

### 4.4 Big Sal's Back Office (an elite)

**The scene.** Sal's office is behind a Tar Street storefront: a desk with the ledger on it, a safe in the wall, and a shark on a plaque. Sal sits behind the desk with two of his boys by the wall. Everybody on Tar Street owes Sal money, and that is how Augie gets in.

**What changes.** "Past the door" today plays while Augie already stands inside the office with Sal, and the plate has no door. The door becomes the opening. Its symbols, lips or key, go to *Talk terms* across the desk. Talking while his boys lean on you makes sense in a fight.

**Opening** (a line, not a turn). Augie stands in the office doorway. Sal sits behind the desk, a waiting figure: lit, seated, no bar, the desk drawn in front of him below the waist. Two Goons stand at the right. Sal: "Sloane. You come to pay, or to borrow?"

| Beat | Place | Steps | Augie | Others in the picture |
|---|---|---|---|---|
| 1, across the desk | the office, wide | *Talk terms* 3 lips or key, or defeat his boys (leaning toward the desk) | left | Sal behind the desk, waiting and not targetable; two Goons in the fight on the right |
| 2, Sal gets up | the same picture | open together: *Defeat Big Sal*, *The ledger* 3 lens or book (at the desk's near end, thumbing the book) | at the desk's near end | Sal comes round the desk into the fight; his boys stay |

*Open together* in beat 2, from the owner's sentence and rulings item 11. Beat 2's line, Sal: "That's enough talk."

**Enemies and when more come.**
- Two Goons at the start.
- Sal is a group. His cues are *Talk terms* filling, or the board emptying when both boys are down. He waits behind his desk, so the player sees him all along.
- More: Sal's own Call the Boys brings a Goon while fewer than two stand.
- Harder, his second wind: around turn 5, Shakedown (fist, 8) becomes Revolver (gun, 2×6). He takes it from the desk drawer. The tell is his next intent showing the gun glyph.
- Sal's HP is as the rulings set it (36 to start, then sized to the expert's elite).

**No pass by fighting.** Sal must fall and the ledger must be read.

**Turn by turn.** An expert's deck on day 3.
- **Turn 1.** Two Goons show a fist with "5", and a fist with "2" plus an Exposed glyph. Sal sits; his plaque chip carries a link glyph to *Talk terms*. Augie blocks, jabs a Goon, and spends a lips card and a key card. *Talk terms* is 2 of 3: he leans toward the desk, then lays a bill on it.
- **Turn 2.** He spends one lips, and *Talk terms* fills. Sal: "That's enough talk." He stands and walks round the desk to the fight line. Augie goes to the desk's near end. Sal shows Shakedown, a fist with "8".
- **Turns 3 to 6.** Sal's Count the Money gives him 10 Block and 1 Grit; his Grit chip under him counts up. Call the Boys replaces a fallen Goon. Augie spends lens and book on the ledger, beside the fight. Around turn 5 Sal's next intent shows the gun.
- **Close.** The case closes when Sal is down and the ledger is read, in about 6 turns for 10 to 18 HP, the rulings' elite target.

**A fighter** who kills both boys first fills *Talk terms* by its Defeat way. Sal stands at once.

### 4.5 The Ledger Cage (the boss, default variant)

**The scene.** The Ragman's loft sits over the rag yard. Coats hang on lines like a forest of empty people. Bales stand in the middle, and a wire cage of ledgers stands at the back. The Ragman waits by his cage with a ledger chained to his wrist. Debtors come out from between the coats. They wear the faces of people this run met.

**Opening** (a line, not a turn). Augie stands at the loft hatch. The Ragman is by the cage. A Debtor steps out of the coats; she is June Lacey if Night Court was played. The Ragman: "Come about a debt, Mr. Sloane?"

| Beat | Place | Steps | Augie | Others in the picture |
|---|---|---|---|---|
| 1, the loft | wide | *Read the debts* 3 lips or book (talking to the Debtors); on fill every Debtor walks out and Call in a Debt becomes Count It Twice | left | Debtors and the Ragman in the fight |
| 2, the cage | reverse shot: the plate mirrored, so the cage is on Augie's side | open together: *Defeat the Ragman*, *The wire cage* 3 key or boot (at the cage door, hatpin in the padlock) | at the cage door | the Ragman in front of the coats, on the right |
| 3, inside the cage | the reverse shot held | in order: *Dot's page* 3 lens or book (at the shelves), then *Out the rag chute* 3 boot or key (kicking the chute hatch) | in the cage | his pickers on the right |

*Read the debts* comes first because it is the scene's heart. Augie talks the people the run met out of fighting for the Ragman. They walk past him and out the hatch, one look back. The cage and the Ragman come together in beat 2, because the Ragman stands at his cage and the owner's elite rule asks for both. Beat 3 is in order: the page, then the way out. Beat 2's line, the Ragman: "Every name in there owes me."

**Enemies and when more come.** This is escalation by beat.
- Beat 1: one Debtor and the Ragman. Open the Ledger brings the second Debtor, and Call in a Debt keeps two standing.
- Beat 2: the Ragman alone. Count It Twice gives 12 Block and 1 Grit each cycle, so he grows (M11).
- Beat 3: when the Ragman falls, his pickers come up the ladder, two Ragpickers, by a step cue on *Defeat the Ragman*. The board empties at the same moment, so the two cues agree.
- The tell: his pickers' chip on the plaque links to the Defeat step.

**No pass by fighting.**

**Turn by turn.** An expert's deck on day 12.
- **Turn 1.** One Debtor, labelled June Lacey, shows a fist with "3". The Ragman's intent shows one Debtor's silhouette arriving. Augie spends lips and book, *Read the debts* 2 of 3, and hits the Ragman.
- **Turn 2.** Two Debtors show 3 each, and the Ragman shows a hook with "10". Augie spends lips, and *Read the debts* fills. June and Leon walk out past him. Cut to the reverse shot: Augie at the cage door, the Ragman across the loft.
- **Turns 3 to 7.** The Ragman, at the HP the rulings set (140), cycles Hooked Pole 10, Foreclose 4 and Count It Twice. His Grit chip climbs. Augie spends key and boot on the cage while fighting him.
- **Turn 7.** The Ragman falls. Two Ragpickers come up the ladder at once and act that enemy turn. With the cage open, beat 3 starts.
- **Turns 8 to 10.** Dot's page, then the chute, under the pickers. The case closes in about 9 to 10 turns for 15 to 22 HP, the rulings' boss target.

**What changed against today.** The faces walk out early, as a scene. Defeat and the cage stand together. The pickers at his fall turn the last beat into an escape. The reverse shot puts the cage on Augie's side without new art.

## 5. Every other Act 1 case, in one line each

Unless a line says otherwise, each case loses `heatTurn` and its "Defeat all enemies" ways, gains a hard group around turn 5, and can be passed by fighting.

- **Night Court** (cold open). June Lacey sits on the bench as a bystander; the opening is her line, "They're here for me, mister". Beat 1 opens *The desk sergeant* (2 key or lips; the sergeant stays behind the bench in the plate) and *June's story* (2 lips or lens) together. Beat 2 is *Out before the Ragman's lawyer* (2 boot or book). The Nightbird still whistles up Leon Hatch herself. The hard group is a Goon cast as "the lawyer's man".
- **Fulton Street at Dawn** (cold open). Spotting the crew becomes the opening line. Beat 1 opens *Which one has it* (2 lens or lips) and *Corner them* (3 boot or key) together. Beat 2 is *What Dot took* (2 lips or book). The hard group is a Goon, their fence's muscle.
- **The Jungle Under the Viaduct** (midpoint). The opening is Old Tuesday's line, from his bust. The second Buzzard comes out of the bedrolls in the fight from turn 2. Beat 1 is *Not a bull* (2 lips; on fill the Buzzards leave, which empties the board, so the bulls come at once). Beat 2 opens *Dot's bedroll* (2 lens or book) and *Out before dark* (3 key or lips) together. The hard group is two Yard Bulls "at dark", around turn 4, plus a Goon with *fire_unanswered*. Every line meets them (section 3.2). The optional step stays.
- **Sorkin's Vault** (boss). Beat 1 is on the vault plate: *The vault door* (2 key), then *The tickets* (3 book or lens), against Debtors the Ragman sent ahead. Beat 2 cuts to the loft for *Read the debts*, with the Ragman cued by *The tickets*. Beat 3 opens *Defeat the Ragman* and *The loft stairs* (4 boot or lips) together. His pickers come in at his fall.
- **The Roofs** (boss). He has been warned, so he meets Augie on the rainy roofs. Beat 1 is *Up the fire escape* (3 boot or key), then *Across the pigeon lofts* (3 boot), with the Ragman and Debtors in the fight. Beat 2, a reverse shot, opens *Defeat the Ragman* and *Read the debts* together. Beat 3 is *The ledger's last page* (3 lens or book), with his pickers in.
- **Closing Time at the Anchor.** Haller is at the bar as a Goon cast as Haller, with the opening line "Bridget sent you? She owes me eleven". Beat 1 is *Beat it out of him* (3 boot or lips), the owner's own words for this route. Beat 2 is *The letter* (2 lens or boot). The hard group is his two friends at closing time, around turn 4. The old Defeat Haller step goes, the pass covers it, and the route hint stays boot.
- **The Ashworth Study.** *Past the housekeeper* becomes the opening, with Augie's line from the kitchen passage. Beat 1 is *Search the study* (3 lens or key), with key in place of book so the route hint stays key; the lights still go out on turn 2 as a room action. The cufflink stays optional. Beat 2 is *The writing desk* (2 key). The Butler's meter is filled by his own Feeds the Fire, so it stays. The hard group is a second Goon, the chauffeur.
- **Chalk on the Water Tower.** The brakeman, drunk on a crate, is a new bystander, with the opening line "Didn't see nothing. Buy me another". Beat 1 opens *The mark, by matchlight* (2 lens or book) and *The brakeman* (1 lips, at his crate) together. Beat 2 is *Over the fence* (3 boot or key). The second bull is in the fight from turn 2, and the hard group is a third bull. Rulings item 5's "asks for kills" is the pass: three bulls.
- **The Gray Homburg.** Beat 1 is at the warehouse door on the Narrows district plate: *The new padlock* (2 key). Beat 2 is inside, on the case plate: *The crates* and *The bill of lading* together. The room's rat stream stays. The hard group is the Packard's driver, a Goon.
- **A Clean Pair of Hands.** *The coal door* becomes the opening: Doc's bust says "Five minutes. I never saw you." Beat 1 opens *The coat lining* (2 lens) and a new *Keep them off him* (2 boot or key) together. Beat 2 is *Who he was* (2 lips or book). The second Ragpicker comes in from turn 2. The hard group is a Ragpicker and a yard man, a Mugger cast.
- **Ninth Street Shakedown.** The opening shows the newsstand on Friday. It has one beat with *Run them off* (5 boot or lips). The hard group, around turn 4, is a Mack cast as "their boss". T2's 86 kill closes in 2.2 turns now have to beat him too.
- **Sorkin Writes Everything Down.** Sorkin stands behind his counter as a new bystander: "Never heard of her." Beat 1 opens *Past the denial* (1 lips or book) and *Twenty-eight years of tickets* (2 book) together. Beat 2 is *The silver buyer* (2 lens or book). The runner becomes a person: a Pickpocket cast as the Ragman's runner, whose Slip Away fills the meter of 3. Kill him or Bluff him. The race stays, with a face. The hard group is a Ragpicker.
- **Twelve Dollars and a Watch** (elite). The Peacoat laughs on the viaduct steps, waiting in the picture. Beat 1 is *Through the payday crowd* (3 lens or key) against two Pickpockets. Beat 2 opens *Defeat the Peacoat* and *Who paid him* (3 boot or lips) together. His cues are turn 2 or the crowd step. The Survive step goes, because rule 35's new clause stops the Defeat step filling before he comes in. Around turn 5 two shipmates come off the pier as Goons, the story's original lineup arriving in stages.
- **The School on Cable Street** (Hard elite). Beat 1 is at the cellar door on the Flats plate: *Which door* (2 lens or lips), then *The cellar door* (2 key), against two Pickpockets on watch, one cast as Stanley. Beat 2 is in the school plate: *Defeat the Professor* and *Talk Stanley out* (2 lips; on fill Stanley leaves) together. The Professor waits at his lectern and is cued by the door. Hold Forth gains 1 Grit.
- **The Shell Game** (street). *Watch his hands* (on fill the dip leaves), then *The muscle* (3 lips or key). The hard group is the beat cop who takes a dollar a day, a Yard Bull cast.
- **Rats in the Coal Cellar** (street). *The furnace*, then *Clear the cellar* (3 boot or lips). The room's rats stay. The hard group is the Big One, shared with the wine cellar.
- **A Truck Off Pier Nine** (street, no enemies). The cold water deals 3, then 4 once the cab is open. Around turn 5 the truck slides deeper for 4 more. The driver is painted in the plate. There is no pass.
- **Two Drunks Swinging** (street). *Get between them*, then *Walk them apart* (3 lips or boot). The Survive way goes, and with it this case's "outlast" hook; it becomes a talk case. The hard group is a third stevedore, a Mugger.
- **The Paddy Wagon** (street). The drifter is a bystander drawn with the Jungle Buzzard's idle sprite, so no new art is needed. The room-filled meter goes. The wagon is the hard group, a Yard Bull, around turn 4.
- **The Ragman's Cart** (street). *Which cart*, then *The good coat: defeat the Ragpicker, or 3 lips or book*. That keeps its pick-the-target way. The hard group is a second Yard Bull.
- **Coffee in the Jungle** (street). Tuesday's bust gives the opening. The rat in the bindles comes in from turn 3. *Ask after the new man*, then *Off his bindle* (3 boot or lens). The coffee stays optional. The hard group is a second Buzzard.
- **Dips on the Trolley** (street). *Spot the dips*, then *Before the next stop* (3 key or book). The car barn, around turn 4, is both the hard group and the Rewrite to 4 symbols, as one event: a Goon waiting at the barn.

## 6. Rules for the bible

These are written to replace or join part 1 section 2. The maintainer numbers them.

- A case opens with a line of story, which is not a turn, and your first turn starts when it ends.
- A case is a row of beats, and each beat holds one to three steps that are filled in order or are all open, as the beat shows.
- Only open steps take progress, and a beat's steps open when the beat before it has every step filled.
- Your symbols and wilds are placed to finish the most steps, then to leave the most progress, and ties go to the leftmost open step; symbols left when a beat's last step fills move on to the next beat.
- A Defeat step fills whenever it is open and no enemy it names is on the board or still to come.
- A group is enemies who come in after the case starts, and each group comes in on the first of its cues: a turn, around a turn, or a step filling.
- When no enemy is on the board and a group is still to come, the next group comes in at once.
- "Around turn N" means turn N−1, N or N+1 at even odds, rolled as the encounter starts; on Hard, and on a soured lead, it is one turn earlier, never before turn 2.
- A group that comes in at the end of an enemy turn is shown as the room's intent during your turn before it.
- An ordinary case with enemies is passed when its last group has come in and no enemy is on the board, and it closes then with its usual rewards.
- An elite or boss case is never passed this way.
- When a leader is defeated, every enemy on the board flees.

## 7. Two readings, and the one chosen

1. **"You gain nothing by continuing to fight enemies but the hard enemies, we don't need to make it explicit."** It can mean the hard enemies' arrival need not be announced. It can also mean fighting earns nothing except from hard enemies, the elites who drop relics, and that this need not be spelled out. *Chosen: the first*, for the encounter. The arrival is shown one turn ahead like any intent and is never counted down. The second reading already holds, because elites pay relics.
2. **"You can pass just by fighting."** It can mean beating the last wave passes the case, with the same rewards. It can also mean fighting keeps you alive until you crack it, which is BRIEF 1.4's "enemies keep coming until the mystery is resolved". *Chosen: the first*, the maintainer's reading. The waves are finite, and the last one beaten is a way through.
3. **"The characters will need to change their positions relative to what they're doing."** It can mean Augie and the people a step names move with the action. It can also mean everyone re-blocks, enemies included. *Chosen: the first.* Enemies keep the right of the fight line, so combat stays readable. They move only when the place changes.
4. **"If someone's mentioned in the background."** "Mentioned" can mean named by a step, or named anywhere, the lead text included. *Chosen: a step or a beat.* Someone named only in a lead, such as the cook or the vendor, appears at most as a bust in a line.
5. **"Start the confrontation afterwards."** The talk can be a line before turn 1, or a played turn with no enemies followed by the fight. *Chosen: the line.* A turn with no threat is free, and the old Stalling existed only to punish it.
6. **"Whether the actions need to be done concurrently or they can be done in parallel."** The owner's two words mean the same thing. BRIEF 5.4 reads them as one after another, or open together. A third reading is steps that must be done in the same turn, such as holding the door while she climbs out. *Chosen: in order or open together.* "Same turn" steps would need a new rule and no Act 1 scene asks for one.
7. **"Maybe around turn 5."** It can mean a value per case, or one value for the whole game. *Chosen: the author's turn per case*, 5 by default in Act 1, rolled one either way. The Jungle and the Anchor use 4, because the story says "at dark" and "closing time".
8. **"Defeat the elite and also resolve the symbols."** The Defeat can sit beside the symbols, or as a step in the sequence. *Chosen: beside them*, open together in the elite's beat (rulings item 11).

## 8. Art the scenes need that does not exist

Kept as small as the scenes allow.

**Bystander figures.** Seven images, one pose each unless noted, drawn to Augie's scale and the B style:
- Bridget, the maid: cowering, and standing to follow (2 images). She has a bust.
- The landlady, keys in hand (1). She has no bust and needs none.
- Lottie Brandt, coughing behind a hand (1). She has a bust.
- June Lacey, standing by a bench (1). She has a bust.
- Abe Sorkin, behind his counter (1). He has a bust.
- The night brakeman, drunk on a crate (1). He has no bust and needs none.

**Reused with no new art:**
- The Big One: the Sewer Rat at 1.6 times its size, darkened.
- Sorkin's runner: the Pickpocket.
- Hard-group extras under cast names: the Goon, the Mugger and the Yard Bull.
- The drifter, as a bystander: the Jungle Buzzard's idle sprite.
- Waiting figures: existing sprites, darkened.

**Backgrounds.** No new plates. Beats use holds, reframes no tighter than 70% of the plate, the boss's mirrored reverse shot, and district plates for the Gray Homburg's door and Cable Street's door. The stage data is new: marks, frames and occluders for each of about 26 Act 1 plates, and one occluder cut, Sal's desk.

**Procedural.**
- Bystander sway, as a code tween like the drunk sway.
- Augie's walk between marks: a slide with a bob, no walk cycle.
- The fire overlay at three strengths.
- The drain grate's rattle and the window's silhouettes.
- The reverse-shot cut.

## 9. Risks

- **"Keep the last one alive" may read as gamey.** It is Slay the Spire's own trick, and the plaque and the aim preview make it legible. If playtests find it confusing, the fallback is that the next group comes in at the end of the enemy turn after the board empties. That gives a breathing turn and brings back a little of the empty-board problem.
- **The fight path may make Bruiser decks ignore the case.** That is intended, at the hard group's price. Measure the share of ordinary cases passed by fighting, per archetype. The boot deck should pass most of its cases that way, and the others rarely.
- **Mid-fight camera changes may disorient.** Changes come only at beat changes, as a 300 ms cut, with reverse shots kept to the elite and boss beats.
- **Auto-placement over open steps may not do what the player meant.** An example is a lens placed on the floorboard when the player wanted the other step to fill. The rule keeps "the order you pick never matters". Watch Tier 2 reports for it before adding a choice.
- **The rolled cue adds variance.** The expert can no longer plan to the turn, which is the point. The wiki must state the odds, and the Tier 1 spread per case must still be driven by the draw, not by the roll.
- **Some old hooks go.** Two Drunks loses its "outlast" hook and the Paddy Wagon its meter. The street cases lose a little variety, and the wiki's street-case list needs new hooks over time.
- **Elite patterns must grow** for the termination check to pass. The Professor needs a change, and every future elite carries that constraint.
- **Seven new figures, painted to match the B style.** Bystanders are the first non-enemy full figures, and the image tool drifts on faces. Use the busts as references.
- **The pass check timing.** It runs with the victory check after every hit, step and defeat (rule 40). A leader scattering the board in the enemy turn passes the case then. The Tier 0 property tests must cover a pass in both turns.
- **Stage data is new authoring work.** Every case needs marks and poses. A bad mark puts Augie inside an enemy. The lint keeps his marks left of the enemy slots, and the client's stage tests should screenshot each beat of each case.

## 10. Measured baseline used here

T2, `pnpm sim:runs --bot t2 --runs 200 --workers 4`, dev seeds 0 to 200, today's content, Regular. Raw output is in this session's scratch folder: `t2-200.txt` and `t2-200.json`.

| Case | Played | HP mean | Turns | Closed by symbols / kills |
|---|---|---|---|---|
| Down in the Wine Cellar | 119 | 0.6 | 2.3 | 119 / 0 |
| Somebody's Been in Her Room | 66 | 0.4 | 2.7 | 45 / 21 |
| Smoke Over Tar Street | 101 | 0.5 | 2.3 | 101 / 0 |
| Big Sal's Back Office | 137 | 7.5 | 6.9 | 136 / 0 |
| The Ledger Cage | 155 | 6.5 | 7.8 | 152 / 0 |
| The Jungle Under the Viaduct | 199 | 0.0 | 2.0 | 3 / 196 |
| Chalk on the Water Tower | 125 | 0.2 | 1.9 | 53 / 72 |
| Ninth Street Shakedown | 148 | 0.5 | 2.2 | 62 / 86 |

Wins: 196 of 200. Encounters reaching each Heat turn, of 1,594: 79 reached the first, 25 the third and 13 the fifth. Stalling fired 57 times.

The simulated players stall on an empty board, so the HP figures for Somebody's Been in Her Room and the Jungle partly reflect that stall. The kill closes and turn counts do not depend on it.
