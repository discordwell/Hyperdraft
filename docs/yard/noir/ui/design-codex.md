# Four Dollars · Browser interface

> **Superseded on drinking (2026-12-03).** The spend penalty this draft draws for Drunk (a lower spend limit past 2) is retired. The bill replaced it (`../bible/01-mechanics.md` rules 165 to 172), and `SPEC.md` §6.5 says how the client shows it. The rest of this draft is kept as written.

**HYPERDRAFT YARD · Harrow, 1931**

“Four Dollars” is the working title from the story bible. Rule numbers refer to [the mechanics bible](../bible/01-mechanics.md). V numbers refer to [the card vocabulary](../bible/04-cards-and-relics.md#10-vocabulary-additions). The interface follows the running core when a content value differs from a story outline. The current build has one playable act and ends after its boss rewards. The other acts use the same interfaces when their content lands. [Story](../bible/02-story.md) · [Presentation](../bible/03-build-and-evals.md#5-presentation) · [Owner brief](../../BRIEF.md)

## 1. The choices

1. **Give every hand card separate Play and Spend controls.** Play commits an effect. Spend marks symbols for the end of the turn. The two controls make the owner's central choice visible before the first click. Both has its own automatic contribution. (Rules 7–10, 15, 21–29. Owner, BRIEF §§1.4, 5.)
2. **Print a receipt before ending the turn.** Preview the exact legal spend set and show what goes on the case, what is lost and whether the case closes before the enemy turn. The receipt comes from the engine. (Rules 21, 26–29, 39, 42.)
3. **Keep the case in a straight row below the stage.** The current step, its printed alternatives and committed progress stay in view. Optional work and the rival's clock sit beside the row. A killing blow can be one way through a step. (Rules 30–45, 60–62. Owner, BRIEF §1.4.)
4. **Put the Scene and Incoming above the combatants.** A room can threaten the player while the enemy row is empty. Show the Scene next to a forecast that distinguishes damage from HP lost after Block. (Rules 46–55, 153–155. Owner, BRIEF §1.4.)
5. **Keep the hand and window in engine order.** New draws arrive at the right. A staple stays on a Paired card. The window always shows which known card comes next, and scry uses insertion slots in that same row. (Rules 14, 85–94. Owner, BRIEF §1.4.)
6. **Print a card's effect and symbols in distinct places on a recognisable face.** Give a Jab, a Drink, a Habit and a scry card different subjects and play cues. Put the whole engine-printed face one click or tap away. (Rules 1–11. Owner, BRIEF §1.4 on samey cards and mechanics that pay off.)
7. **Give the board a calendar, a list and a reading pane.** The list makes time pressure scannable. The pane has room for full lead prose and both routes. Show hints, deadlines and cold outcomes before commitment. (Rules 106–122, 147–149. Owner, BRIEF §1.4.)
8. **Play the log in order, with a skip that lands on the identical state.** Keep React in charge of text and controls and Pixi in charge of the stage. A hard cut, a hit and a case stamp have distinct jobs. (Rules 39–40, 68–70, 138. Owner audio, BRIEF §5.)
9. **Keep the manual beside the game.** Teach with the controls, short contextual labels and an optional playable wine cellar. Make mouse, keyboard and touch lead to the same legal actions. (Owner, BRIEF §1.7. Brand, “The audience”.)
10. **Return to Room 9 after a telling ends.** The scene recalls the run, then a new case starts from the beginning. The profile steers the story and cold-open variety. (Rules 99, 130, 150. Owner, BRIEF §5.)

## 2. Screen inventory

The browser shell owns local navigation. The core owns the six values of `ScreenView.view`. Set a single state revision on each accepted command. Take action objects verbatim from the `Observation.legal` for that revision. During replay the previous screen remains mounted until its transition cue. Only current, settled actions are enabled. Keep the stage out of the accessibility tree and use DOM structure for the entire decision. Order keyboard navigation from run bar to stage/Scene, case/docket, hand, then window and command. One polite live region speaks completed actions and refreshed legal choices. Use an assertive message only for a rejected action that requires attention. Use node names, visible text and `aria-pressed` for marked state. Tooltips are read-only. Modal drawers trap focus and make the covered surface inert. See §5 for when a new observation takes over.

At 1440×900, run screens share the 56 px top bar at (24,16), a content rectangle at (24,84) sized 1392×716, and a 64 px action bar at (24,812). The top bar includes run stats where applicable, then Deck, Relics, Manual and Settings. At 1024×768 the shell uses 16 px sides, 48 px top and 52 px bottom bars. The inside fits 992 px. Use scroll within content regions. A drawer occupies the rightmost 384 px at 1440 and 344 px at 1024, with 16 px internal padding. Reading dialogs cap at 744 px wide and the viewport height minus 32 px. Drawers/dialogs return focus to their opener or its nearest surviving sibling. Settings and the Manual are also on the title.

| Screen or overlay | Enters and leaves | Legal actions offered | Regions |
|---|---|---|---|
| Title | Initial load or Title from Settings/Room 9. Continue reopens the exact saved screen, including a pending choice. New run opens Run start, through Room 9 if an unseen eligible scene waits. | None. Continue, New run, Manual, Settings are shell controls. | City plate. Game title; 320 px menu. Short context and HYPERDRAFT YARD mark. |
| Run start | New run from Title or Room 9. Back returns to origin. Begin creates a run at day 1. With an existing active save, confirm replacement before calling `newRun`. | None. Regular, Hard, Begin, Back. | Setup docket. Two difficulty rows; Advanced seed/variant; Begin. |
| Room 9 | Continue from a completed telling, or New run with an unseen eligible interlude. Continue to Run start or Title. A win uses the authored ending branch. | None. Continue, Skip scene, Title. | Stage panel. Transcript with speaker names. Next line and exit. |
| Day slip and board changes | `day` and ordered `leadGone`/`leadArrived` during replay. Clears at board settlement or before the next intro. | None during slip. | Small calendar slip and up to two current changes. Complete changes in desk log. |
| Act transition | `day` with a different `act`. Continue automatically into that day's cold open after the act card or Skip. | None. | Plate, act name, day, carried HP, gold and new act accent. |
| Cold-open intro | At new run or the day-1 `encounterStarted`. Timer or Skip opens encounter or whatever screen the complete log reaches. | None. | Scene plate, case name, optional authored caption, day and Heat. |
| Boss intro | Day 12 `encounterStarted`. Timer or Skip reveals the actual flag-selected encounter. | None. | Scene plate, case and boss name, day and Heat. Any published flag cue. |
| Walk the beat | Board button when `walkBeat` is legal, then an intro with the rolled case and same combat layout. | `walkBeat` on board only. | Travel title and actual case. Encounter underneath. |
| Encounter | Intro or resume. Leaves when the completed log reaches reward, board, another encounter or over. | `play`, `endTurn`. Pending answers replace these. | Run bar, stage, intent strip, case, docket, ordered hand, window, command rail. |
| Target selection | Play on a targeted card. Click/tap target or press Esc/Cancel. | Legal `play` instances for that `card`. | Source face, candidate enemy buttons, printed/counted consequence, Cancel. |
| Card/step/intent detail | Hover preview, focus inspection or explicit tap opens it. Click/tap outside or Close/Esc. | None in read-only detail. Target and pending actions remain in their own controls. | Full face or label plus printed text. For step, progress and condition. Intent, actor and forecast qualifier. |
| Scry decision | `pending.choice === "scryPlace"` after replay. Each answer places one and advances until pending clears. | `scryPlace` for active gaps and Discard. | Revealed face, remaining count, window gaps and discard action. |
| Hand decision | `pending.choice === "topdeck"` or `"exhaustFromHand"`. Clears on next settled observation without pending. | `chooseCard`; `doneChoosing` where legal. | Prompt, count, hand with the appropriate choice buttons, window/pile destinations. |
| Case closed or loss cue | `encounterEnded`. Advance after rewards/cleanup log, or skip. | None. | Closing stamp, frozen resolved stage, HP/gold delta and relic receipts as logged. |
| Lead board | After the prior day resolves or Continue. One decision moves to the next scene/day. | `follow`, `offDuty`, or `walkBeat` as allowed. | Calendar, lead index, text/route pane, recent changes, off-duty tray. |
| Rest offer and result | Select Rest on board. Show recovery and day cost before confirming. After acceptance, show result and next day. Continue, Skip or 650 ms timer returns to the new screen. | `offDuty` with `what: "rest"` on confirm. | HP before/projected in offer. Actual before/after and day on result. |
| Card reward | `RewardView.choice.choice === "card"`. Taking a card or passing consumes the offer. | `takeCard`, `skipCard`. | Case receipt, 2–4 or data-sized offers, deck/relic inspection, take/pass controls. |
| Boss relic reward | `RewardView.choice.choice === "bossRelic"`. Taking a relic advances to the next core screen. | `takeRelic`. | Case receipt. Complete effect text per relic. Separate confirm button per face. |
| Fence | Board's Fence opens stock once for the day. Leave advances the day. | `buyCard`, `buyRelic`, `removeCard`, `leaveFence`. | Six card slots, three relic slots, balance, removal service, Leave. |
| Fence removal | Remove a card in Fence. Select an instance and confirm; Cancel returns to stock. | `removeCard` on confirm. | Deck list, selected face, cost, Remove and Cancel. |
| Study | Board's Study opens upgrades. Finish or final upgrade ends the day. | `upgrade`, `finishStudy`. | Card list, current/upgraded comparison, remaining picks, Upgrade and Finish. |
| Deck drawer | Deck in shared top bar. Esc/Close returns. | None. | Count, text search, symbol and type filters, owned faces, full selected face. |
| Relic and Habit drawer | Relics in shared bar or Habits in encounter docket. Esc/Close returns. | None. | Acquisition/play order, full rules, latest fired-source marks. |
| Window and piles drawer | Open from the always-visible ordered Window strip or any pile count. Esc/Close returns. The decision while scrying stays in the encounter. | None in read-only drawer. Spend on the front Window card lives in the strip when legal (V34a). | Window, Draw count, Discard, Exhausted and Habits, with tabs and full face inspector. |
| Recent events | Board changes or encounter docket's Log button. Esc/Close returns. | None. | Last 50 public lines, scroll in event order, nested groups collapsible. |
| Settings | Top bar or Title. Close returns to the source. Title during a run saves the current revision. | None. | Audio, motion, playback speed, controls, Title and Close. |
| Manual and wiki | Manual or contextual rule link. Close returns focus. “Open wiki” opens the same static site's wiki in a new tab. | None. Executable examples run their own legal actions in a separate session. | Topic list, Rules/Examples links, Wine Cellar entry, open/close. |
| Worked example | Manual → Down in the Wine Cellar → Play example. Exit returns to Manual and restores the saved main run. | Encounter actions from the example state, plus shell Replay step and Reset example. | Same encounter UI. Small Example label and navigation in the shell. |
| Run won or lost | `OverView` after resolution, including the final reward if won. Continue to Room 9 or Title. | None. | Last case/result, act/day, difficulty, public run record, Room 9 and Title. |
| Save recovery | Storage unavailable or incompatible. Close details. Use current session if writable state is in memory. Offer new run if a previous save can't load. | None. | Short state-specific message and available local choices. |

### Every field placed

Paths name source fields. A row for an inherited field applies wherever the derived face is shown. “Always” means on the applicable settled screen when the value exists. All badges and detail text are available by keyboard and touch. Hover and long-press provide shortcuts to the same full text. “Internal” means no player-facing value. [Observation source](../../../../yard/packages/core/src/observe.ts) · [Presented view source](../../../../yard/packages/core/src/view.ts)

| Field | Screen and element | Visibility |
|---|---|---|
| `Observation.run` | Shared run bar, Deck, Relics | Always via children |
| `Observation.screen` | Screen router | Internal. Selects surface |
| `Observation.legal` | Control availability and command bindings | Indirect. Full action list stays internal |
| `LegalAction.key` | Button identity and revision guard | Internal. Stable automation attribute on controls |
| `LegalAction.action` | Value submitted by a confirmed control | Internal. Subfields mapped below |
| `RunView.act` | Run bar and calendar | Always |
| `RunView.day` | Run bar, calendar and end summary | Always |
| `RunView.difficulty` | Run bar and end summary, Regular/Hard | Always |
| `RunView.hp` | Run bar HP, rest/encounter result | Always |
| `RunView.maxHp` | HP denominator and bar range | Always |
| `RunView.gold` | Run bar and Fence balance | Always |
| `RunView.relics` | Relics count and acquisition list | Count always. Faces in drawer and latest gain on receipt |
| `RunView.relics[].relic` | Catalog and Wiki key | Internal ID |
| `RunView.relics[].name` | Relic label and gain receipt | Drawer and receipt |
| `RunView.relics[].text` | Full relic effect | Drawer and receipt details |
| `RunView.deck` | Deck count and list | Count always. Faces in drawer |
| `RunView.flags` | Published story notes and lead text | Raw IDs internal. Show only authored consequences and core text |
| `ScreenView.view` | React router/discriminant | Internal on each variant. Titles come from contents |
| `CardFaceView.card` | Art, static metadata and card Wiki link | Internal ID |
| `CardFaceView.name` | Face heading | Always on face and window chip |
| `CardFaceView.type` | Attack/Skill/Habit/Junk word and frame mark | Face and expanded chip |
| `CardFaceView.cost` | Upper-left tab | Always on face. Null has no energy numeral |
| `CardFaceView.symbols` | Bottom perforated strip, in given order with repeats | Always on face and window, also in inspect. Empty strip labelled “Junk” for Junk |
| `CardFaceView.upgraded` | Plus and “Upgraded” accessible label | On upgraded faces |
| `CardFaceView.text` | Engine-rendered effect | Face body. Entire text in inspect on demand. All reward/upgrade effects available without hover |
| `CardView.uid` | Individual copy, ordered zone edge, action and focus key | Internal ID. Use visible row ordinal to disambiguate named duplicates |
| `HandCardView.paired` | Staple on the face and “Paired” label | Always while true. Independent of neighbour |
| `HandCardView.playable` | Play affordance | Indirect. Also match `play` actions by uid |
| `IntentView.action` | Cue metadata and local intent identity | Internal ID |
| `IntentView.name` | Intent heading when distinct from `text`. Action detail and log | Inspect or when a label is needed |
| `IntentView.text` | Enemy/Scene intent badge with full popover | Always while shown. Compact badge can wrap or open detail |
| `IntentView.hesitate` | Barred intent mark plus Hesitate | Always when true |
| `IntentView.attack` | Attack mark. Null omits it | Visible with the intent |
| `IntentView.attack.perHit` | Impact value, before Block | Compact intent value and full detail |
| `IntentView.attack.hits` | Number of impacts, “× N” when multiple | Intent detail and compact multi-hit value |
| `EnemyView.uid` | Button/animation identity | Internal, order and cast distinguish enemies |
| `EnemyView.enemy` | Art catalog and enemy Wiki key | Internal ID |
| `EnemyView.name` | Enemy name/type | Always if no cast. Secondary in inspect with cast |
| `EnemyView.cast` | Display name and cast portrait | Primary when non-null |
| `EnemyView.hp` | HP numerator | Always |
| `EnemyView.maxHp` | HP denominator | Always |
| `EnemyView.block` | Shield with value | When nonzero |
| `EnemyView.statuses` | Status group below HP | Nonzero stacks, full detail on demand |
| `EnemyView.intent` | Enemy plaque above hit zone | Always if shown. Null distinguishes quiet and hidden |
| `Statuses.grit` | Grit chip | Nonzero. Name, stacks and rule 73 in detail |
| `Statuses.exposed` | Exposed chip | Nonzero. Name, stacks and rules 74, 76 in detail |
| `Statuses.shaken` | Shaken chip | Nonzero. Name, stacks and rules 75–76 in detail |
| `Statuses.bleeding` | Bleeding chip | Nonzero. Name, stacks and rule 77 in detail |
| `StepView.key` | Stable segment and event target | Internal ID |
| `StepView.name` | Step heading | Always |
| `StepView.text` | Full engine step requirement | Always at 1440 if it fits. Current goal and all alternatives in expandable detail at both sizes |
| `StepView.placed` | Filled symbol cells and numerator | While `size` is non-null |
| `StepView.size` | Symbol cell extent and denominator | While non-null. Never fake a symbol bar for Defeat/Survive |
| `StepView.survived` | Turns survived numeral | For Survive detail and compact progress. See §10 for typed goals |
| `StepView.filled` | Closed stamp and accessible completion state | Always once filled |
| `StepView.current` | Current main-tab mark. Optional uses Open | Always while true |
| `EncounterView.view` | Encounter router | Internal discriminator |
| `EncounterView.case` | Case title and scene assets | Always via children |
| `EncounterView.case.id` | Catalog, notes and fixture lookup | Internal ID |
| `EncounterView.case.name` | Stage title and close stamp | Always in encounter |
| `EncounterView.turn` | Stage clock | Always |
| `EncounterView.heatTurn` | Stage clock Heat threshold | Always, even after Heat begins |
| `EncounterView.energy` | Augie's counter above hand | Always |
| `EncounterView.drunk` | Glass and numeral | Always. Measured change in Play preview |
| `EncounterView.spendLimit` | “Marked A / B” and End turn control | Always |
| `EncounterView.block` | Shield beside HP | Always for player |
| `EncounterView.statuses` | Augie's status chips | Always for nonzero stacks; `Statuses` fields above |
| `EncounterView.hand` | Unoverlapped ordered cards | Always including empty row |
| `EncounterView.window` | Ordered rail and Window drawer | Always rail starts with next known card. All known cards scrollable |
| `EncounterView.unseenCount` | Draw count after known window | Always as a number |
| `EncounterView.discard` | Discard count and list | Count always. Faces in drawer |
| `EncounterView.exhausted` | Exhausted count and list | Count always. Faces in drawer |
| `EncounterView.habits` | In play strip and Habits drawer | Count in docket. Full list in drawer |
| `EncounterView.enemies` | Stage and semantic target row | Always. Empty Scene has no targets |
| `EncounterView.scene` | Separate Scene plaque | Always |
| `EncounterView.scene.name` | Scene label | Always |
| `EncounterView.scene.intent` | Scene's printed effect | Always when shown; Quiet if null |
| `EncounterView.steps` | Main track left to right | Always |
| `EncounterView.optional` | Side docket optional step | Always if non-null, including filled |
| `EncounterView.optional.key` | Docket and event identity | Internal ID |
| `EncounterView.optional.name` | Optional heading | Always if present |
| `EncounterView.optional.text` | Printed requirement | Docket and expanded detail |
| `EncounterView.optional.placed` | Optional progress numerator/cells | Always if present |
| `EncounterView.optional.size` | Optional symbol count | Always if present |
| `EncounterView.optional.survived` | Optional subshape | Internal. Optional goal is a symbol goal in current core |
| `EncounterView.optional.filled` | Optional “Filled” stamp | When true |
| `EncounterView.optional.current` | Open marker | When true. No second main “Current” mark |
| `EncounterView.optional.reward` | Optional printed reward | 1440 docket where it fits and full detail at both sizes |
| `EncounterView.meter` | Rival strip | Always if non-null |
| `EncounterView.meter.name` | Rival clock heading | Always if present |
| `EncounterView.meter.result` | Printed outcome | Full docket detail. Inline when space allows |
| `EncounterView.meter.filled` | Filled boxes and current count | Always if present |
| `EncounterView.meter.size` | Box count and denominator | Always if present |
| `EncounterView.pending` | Choice panel and action focus | Always if non-null |
| `EncounterView.pending.choice` | Scry, Topdeck or Exhaust affordances | Always via mode's heading |
| `EncounterView.pending.card` | Revealed face | Always for `scryPlace`. Full inspect available |
| `EncounterView.pending.remaining` | “N more after this” for scry; “N left” or “Up to N left” for hand decisions | Always in choice panel |
| `EncounterView.intentsHidden` | Hidden enemy markers and partial Incoming label | Always while true |
| `EncounterView.nextTurn` | Next turn stack | Count in docket when nonempty. Full printed strings in drawer |
| `EncounterView.nextPlayHasBoth` | “Next play has Both” | Always when true, on action strip |
| `EncounterView.bothSpends` | Automatic spend strip | When nonempty. Summary always, faces and symbols on expand |
| `EncounterView.floorOff` | Floor qualifier in receipt | On inspect while true. No false promise when false |
| `EncounterView.plays` | Near-limit counter in the docket's player strip and its played limit detail | When supplied. Current core starts showing it at play 20 (rule 160) |
| `EncounterView.plays.played` | Completed plays numerator | In the supplied label and accessible name |
| `EncounterView.plays.limit` | Plays denominator | In the supplied label and accessible name |
| `EncounterView.plays.text` | Engine-rendered count, e.g. “Plays this turn: 20 of 30” | Always while `plays` exists |
| `EncounterView.energyCarry` | “Carry N energy” on End turn detail | When non-null. Preview may change carry |
| `EncounterView.stalling` | Plaque beside Scene | Always if non-null |
| `EncounterView.stalling.loss` | HP-loss value | Always as printed in warning and breakdown |
| `EncounterView.stalling.text` | Stalling text verbatim | Always when present |
| `EncounterView.stalling.why` | Stalling detail's rule link. `"noEnemy"` links to rule 153 and `"longFight"` to 159. | On inspect. Printed loss remains visible either way |
| `EncounterView.incoming` | Persistent Scene header/forecast group | Always. Qualified when hidden |
| `EncounterView.incoming.total` | “Incoming” before Block | Always |
| `EncounterView.incoming.afterBlock` | “After Block” beside it | Always |
| `LeadView.lead` | Lead index, full pane and history reconciliation | Internal ID |
| `LeadView.title` | List row and pane heading | Always on board |
| `LeadView.text` | Lead prose including any added flag lines | In selected lead pane. Fully wraps |
| `LeadView.hints` | Ordered symbols in list, one per route in pane | Always for open lead. Labels in accessible names |
| `LeadView.routes` | Route names in supplied order. Empty means single route | Selected split lead pane |
| `LeadView.lastDay` | Inclusive deadline, calendar endpoint and Last day mark | Always for a lead that expires. Forced-day label for protected leads when known |
| `LeadView.reward` | Printed payout | Selected lead pane. Full string |
| `LeadView.cold` | Printed cold outcome | Selected lead pane. Full string, including consequence |
| `LeadView.redPencil` | Diagonal mark and “Elite” label | Always if true |
| `LeadView.soured` | “Soured” stamp | Always if true |
| `BoardView.view` | Board router | Internal |
| `BoardView.leads` | Lead index and pane | Always. Explicit empty state |
| `BoardView.offDutyLeft` | Off-duty count | Always on board. Action eligibility still reads `legal` |
| `RewardView.view` | Reward router | Internal |
| `RewardView.choice` | Current offer only | Always via variant |
| `RewardView.choice.choice` | Card or boss relic layout | Indirect via title and controls |
| `RewardView.choice.options` (card) | Offer faces. No unused placeholders | Always |
| `RewardView.choice.options` (bossRelic) | Boss relic faces | Always |
| `RewardView.choice.options[].relic` (bossRelic) | Offer identity and art | Internal ID |
| `RewardView.choice.options[].name` (bossRelic) | Relic heading | Always |
| `RewardView.choice.options[].text` (bossRelic) | Full relic effect and tradeoff | Always in face. Inspect if panel scrolls |
| `FenceView.view` | Fence router | Internal |
| `FenceView.cards` | Card stock row | Always |
| `FenceView.cards[].card` | Card offer face | Always |
| `FenceView.cards[].price` | Gold price beneath face | Always |
| `FenceView.cards[].sold` | Sold stamp, stable slot | Always while true |
| `FenceView.relics` | Relic stock row | Always |
| `FenceView.relics[].relic` | Relic identity, buy and asset key | Internal ID |
| `FenceView.relics[].name` | Relic heading | Always |
| `FenceView.relics[].text` | Full printed effect | Visible in face, overflow in inspect |
| `FenceView.relics[].price` | Gold price | Always |
| `FenceView.relics[].sold` | Sold stamp, stable slot | Always while true |
| `FenceView.removalPrice` | Removal service price and confirm | Always |
| `FenceView.removalUsed` | “Used” on removal service | Always while true |
| `StudyView.view` | Study router | Internal |
| `StudyView.left` | Upgrades left | Always |
| `StudyView.upgrades` | Eligible instance list and selected future face | Always via list. Compare complete faces |
| `OverView.view` | Ending router | Internal |
| `OverView.result` | Won/lost heading and Room 9 branch | Always |
| `View.hp` | Run/encounter HP during event replay | Always where HP is displayed |
| `View.gold` | Balance during replay | Always where gold is displayed |
| `View.deck` | Card instance order/count during replay | Count only while replaying. Settle Deck faces by uid |
| `View.encounter` | Presence of presented combat state | Internal. Null detaches live encounter. Outro can hold inert picture |
| `View.encounter.turn` | Stage clock | Always after `turnStarted`. Omit 0 during entrance |
| `View.encounter.energy` | Combat energy | Always in combat playback |
| `View.encounter.block` | Player shield | Always in combat playback |
| `View.encounter.drunk` | Glass numeral | Always in combat playback |
| `View.encounter.statuses` | Player stack badges | Nonzero during playback. See the `Statuses` fields above. |
| `View.encounter.hand` | Presented row of uids | Always during playback |
| `View.encounter.hand[].uid` | Face/transition/focus identity | Internal |
| `View.encounter.hand[].paired` | Staple | When true, beginning at `paired` |
| `View.encounter.window` | Presented known order | Always via rail |
| `View.encounter.unseen` | Draw pile count | Length only. Identities and order stay private |
| `View.encounter.discard` | Discard pile contents | Count during playback. Known faces in settled drawer |
| `View.encounter.exhausted` | Exhausted pile contents | Count during playback. Faces in settled drawer |
| `View.encounter.habits` | In-play rack | Count and firing anchor during playback |
| `View.encounter.enemies` | Presented enemy order | Always in combat playback |
| `View.encounter.enemies[].uid` | Identity for event deltas and animation anchors | Internal |
| `View.encounter.enemies[].hp` | Presented enemy HP | Always while enemy exists |
| `View.encounter.enemies[].block` | Presented enemy shield | When nonzero |
| `View.encounter.enemies[].statuses` | Enemy stack badges | Nonzero during playback. See the `Statuses` fields above. |
| `View.encounter.steps` | Main track during playback | Always in combat |
| `TrackStep.key` | Slot identity across Rewrite | Internal |
| `TrackStep.placed` | Presented symbol numerator | If symbol goal exists |
| `TrackStep.size` | Presented symbol denominator | If non-null |
| `TrackStep.survived` | Presented survival count | For Survive |
| `TrackStep.filled` | Presented completion stamp | On fill |
| `View.encounter.meter` | Presented rival numerator | When non-null |

### Every action issued

Enter and Space operate the focused native button. Arrow keys in ordered groups move focus without activating. Tab goes between groups and reaches every command. Optional keyboard shortcuts ignore repeats, modified keys, editable inputs and open dialogs. Every action control reads the current revision and rechecks its legal key on activation. Focus changes, inspecting, selecting routes/cards, marking spends and toggling optional priority are local UI operations. [Action source](../../../../yard/packages/core/src/actions.ts)

| `Action.t` | Fields supplied by matched legal action | Mouse | Keyboard | Touch |
|---|---|---|---|---|
| `play` | `card`, `target` | Click Play, then enemy if required | Focus Play, Enter; Left/Right to a legal target and Enter | Tap Play, then target plaque |
| `endTurn` | `spend`, `optionalFirst` | Click End turn after marking | Focus End turn, Enter; `E` focuses it | Tap End turn |
| `scryPlace` | `at` | Click insertion gap or Discard | Arrow through gaps, Enter; Tab to Discard | Tap gap or Discard |
| `chooseCard` | `card` | Click Put on top or Exhaust on a hand face | Focus candidate and Enter | Tap the card's choice button |
| `doneChoosing` | Only `t` | Click Done choosing | Focus Done choosing, Enter | Tap Done choosing |
| `follow` | `lead`, `route` | Select lead/route and click its Follow button | Arrow among leads; Tab to named route's Follow, Enter | Tap lead/route then Follow |
| `offDuty` | `what` | Click Study or Fence; Rest opens a confirmation then click Rest today | Tab to action, Enter. For Rest, focus Rest today and Enter | Tap Study or Fence. For Rest tap Rest today |
| `walkBeat` | Only `t` | Click Walk the beat | Focus Walk the beat, Enter | Tap Walk the beat |
| `takeCard` | `card` | Click Take under named face | Focus its Take, Enter | Tap its Take |
| `skipCard` | Only `t` | Click Pass | Focus Pass, Enter | Tap Pass |
| `takeRelic` | `relic` | Click Take beneath revealed effect | Focus its Take, Enter | Tap its Take |
| `buyCard` | `card` | Click the card's priced Buy | Focus its Buy, Enter | Tap its Buy |
| `buyRelic` | `relic` | Click the relic's priced Buy | Focus its Buy, Enter | Tap its Buy |
| `removeCard` | `card` | Select owned copy. Click priced Remove | Arrow among owned copies, focus Remove, Enter | Tap owned copy then Remove |
| `leaveFence` | Only `t` | Click Leave | Focus Leave, Enter | Tap Leave |
| `upgrade` | `card` | Select owned copy. Click Upgrade below comparison | Arrow among copies, focus Upgrade, Enter | Tap owned copy then Upgrade |
| `finishStudy` | Only `t` | Click Finish | Focus Finish, Enter | Tap Finish |

## 3. Encounter wireframes at 1440×900 and 1024×768

Coordinates are CSS pixels from the viewport's top left. Use a fluid grid with the compact arrangement below 1200 px width or 820 px height. Both widths keep the full hand in one row and reserve a persistent place for Scene, Incoming, case, window and the command. Use native horizontal scroll below 1024 px at the compact cell minima and keep the scene controls and End turn available. At text zoom, allow vertical page scrolling and longer detail panels. The stage is decorative. Every actionable plaque and value is DOM.

### 1440×900

| Region | x, y, w, h | Contents |
|---|---:|---|
| Run bar | 24, 16, 1392, 56 | Act/day, difficulty, HP/max, gold, Deck, Relics, Manual, Settings |
| Stage | 24, 84, 1056, 322 | Stage plate clipped to rect, case/Heat caption, Augie left, opponents right |
| Stage heading | 24, 84, 1056, 68 | Case + turn/Heat left (360 px), Scene centre (436 px), Incoming and after Block right (260 px). Stalling in second line of Scene. |
| Stage slots | 24, 152, 1056, 254 | Dense row of 7 × 144 px with 8 px gaps. Intent plaques y=152, 48 px tall. Foot baseline y=346; HP/status labels y=350–406. |
| Case | 24, 418, 1056, 140 | 26 px heading, up to five 204 px tabs at 9 px gap. Progress marks and full current text |
| Right docket | 1096, 84, 320, 474 | 16 px pad. Player stats y=100–144, outcome/choice y=152–370. Optional y=378–456 and rival y=464–542 when both present. Each note opens full detail. |
| Hand | 24, 570, 1392, 230 | 26 px heading. Ten cards 132×204 px at 8 px gap, max 224×204 px for fewer cards. Centred with no fan or overlap. |
| Command rail | 24, 812, 1392, 64 | Window x=24 w=656, piles x=688 w=296, spend count and cue x=992 w=196, End turn x=1200 w=216 |
| Inspect layer | 1072, 84, 344, 474 | Anchored full card/step/intent detail over docket on demand. Handle via separate panel on coarse pointers |

Typical. Regular seed 1 with Somebody's Been in Her Room selected, first draw. Shot of Rye and Case File are marked locally. Both are still in hand. Parentheses in the case show preview, vertical strokes show its live cells.

```text
┌ Act I · Day 1 · Regular     HP 70/70   Gold 99      Deck 10   Relics   Manual   Settings ┐
│ Somebody's Been in Her Room    Scene · Dot's Room                   Incoming  5        │
│ Turn 1 · Heat 5                1 Ragpicker arrives                  After Block 5      │
│                                      [Hook 5]                 ┌ You ─────────────────┐ │
│    AUGIE                             RAGPICKER                │ Energy 3  Block 0   │ │
│                                      14/14                    │ Drunk 0              │ │
│                                                              │ If you end the turn │ │
├ CASE ────────────────────────────────────────────────────────┤ The landlady +1      │ │
│ > The landlady | The loose floorboard | Down the stairs       │ Loose floorboard +2  │ │
│   1 of lips      2 of lens or book     Defeat all enemies,    │ Both steps fill      │ │
│   [ ] (+1)       [ ][ ] (+2)          or 3 of boot or key    │ 5 HP lost            │ │
├ Your hand ────────────────────────────────────────────────────┴──────────────────────┤
│   [1 Jab]       [0 Shot of Rye]   [1 Case File]      [1 Duck]      [1 Jab]                │
│   Deal 6 …      Gain 1 … Drink.   Draw 2 cards.      Gain 5 …      Deal 6 …              │
│   boot          lips             lens book         key           boot                  │
│  Play / Spend   Play / Marked    Play / Marked      Play / Spend  Play / Spend          │
├ Window · empty                 Draw 5 / Discard 0 / Exhausted 0    Marked 2/2 [End turn]┤
└───────────────────────────────────────────────────────────────────────────────────────┘
```

Crowded. The live fixture for six enemies is **Down in the Wine Cellar**. It starts with three Sewer Rats, and both arrival intents cap their type at six. In the executable setup keep just the first forced shuffle and the scripted Scene picks. End twice with an empty spend and no plays. Turn 3 has six live rats, 12 Incoming and HP 56/70. The next-largest row is the flagged midpoint with five bodies before any flee. Its one extra Buzzard, two Yard Bulls and a Goon are one-shot arrivals. The Ragman's uncapped summon is an opener only. The repeat is capped at two Debtors, in addition to the Ragman. All other staged or capped Act 1 lineups stay at four or fewer. The largest Act 1 track has **five** required steps, in Sorkin's Vault, The Roofs and The Ledger Cage. This combined layout fixture uses the Vault track, six rat slots, the Ashworth Study's optional cufflink and rival, a full hand and pending scry. Keep separate integration fixtures on the authored cases. [Cellar content](../../../../yard/packages/content-noir/src/act1/wine-cellar.ts) · [Boss tracks](../../../../yard/packages/content-noir/src/act1/spine.ts) · [Study case](../../../../yard/packages/content-noir/src/act1/cases.ts)

```text
┌ Act I · Day 12 · Regular       HP 41/70   Gold 140       Deck 24   Relics   Manual   Settings ┐
│ Sorkin's Vault · Turn 4 · Heat 10       Scene · Quiet      Incoming 12 / After Block 7      │
│           Bite 2    Bite 2    Bite 2    Bite 2    Bite 2    Bite 2    ┌ Energy 2 / Block 5 ┐ │
│ AUGIE     RAT 1     RAT 2     RAT 3     RAT 4     RAT 5     RAT 6     │ Scry · 1 more      │ │
│            5/5       5/5       5/5       5/5       5/5       5/5     │ [Revealed · Duck] │ │
│                                                                     │ Gain 5 Block.     │ │
│                                                                     │ Pick a gap below  │ │
│                                                                     │ [Discard]         │ │
├ CASE ───────────────────────────────────────────────────────────────┤ Optional          │ │
│ The vault     > The tickets   Read the debts   Defeat the  The loft │ Pocket the        │ │
│ door            3 of lens     3 of lips        Ragman      stairs   │ cufflink  0/1     │ │
│ Filled          or book       or book                     4 of boot │ The letter burns  │ │
│                 [■][ ][ ]     [ ][ ][ ]                   or lips   │ [■][■][ ][ ] 2/4  │ │
├ Your hand ────┬────────┬───────┬────────┬────────┬───────┬───────┬───┴────┬───────┬───────┤
│ Jab           │ Duck   │ Snoop │ Case   │ Sweet  │ Rough │ Rye   │ Gumshoe│ Black │ Bruise│
│ boot          │ key    │ lens  │ File   │ Talk   │ Up    │ lips  │ [pair] │ Coffee│       │
│ view          │ view   │ view  │ view   │ view   │ view  │ view  │ view   │ view  │ view  │
├ Window / next draw → [+0] [Jab] [+1] [Case File] [+2]   Piles                Scry in progress┤
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 1024×768

| Region | x, y, w, h | Contents |
|---|---:|---|
| Run bar | 16, 12, 992, 48 | Same key stats; Deck/Relics counts, 44 px Manual and Settings |
| Stage | 16, 72, 696, 248 | 56 px header (case/clock 226, Scene 270, Incoming 200). Portraits and intent plaques below |
| Slots | 16, 128, 696, 192 | Dense row of 7 × 96 px at 4 px gap. Intent y=128 h=44. Baseline y=266; HP/status y=270–320. |
| Case | 16, 332, 696, 128 | Up to five 132 px tabs at 9 px gap. 22 px heading, dense short labels, cells and requirements. Tap any tab for full view. |
| Docket | 724, 72, 284, 388 | 12 px pad; 44 px stats y=84–128. Priority region y=136–328. Optional y=336–388 and rival y=396–448 when both present |
| Hand | 16, 472, 992, 216 | 24 px heading. Ten 92×192 px cards at 8 px gap, max 176×192 px for fewer cards. No overlap |
| Command rail | 16, 700, 992, 52 | Window x=16 w=396, piles x=424 w=212, count x=648 w=164, End turn x=824 w=184 |
| Inspect layer | 664, 72, 344, 616 | Full face or printed detail in drawer, focus returned on close |

```text
┌ I · Day 1 · Regular   70/70   99 gold     Deck 10   Relics   Manual   Settings ┐
│ Somebody's Been in Her Room   Dot's Room                  Incoming 5 / 5 HP   │
│ Turn 1 / Heat 5               1 Ragpicker arrives    ┌ Energy 3 / Block 0 ┐ │
│                                [Hook 5]              │ Drunk 0             │ │
│ AUGIE                          RAGPICKER             │ If you end the turn│ │
│                                14/14                 │ 2 steps fill       │ │
│                                                      │ 5 HP lost   [Read] │ │
├ CASE ────────────────────────────────────────────────┴─────────────────────┤
│ > The landlady            The loose floorboard         Down the stairs      │
│   lips [ ] (+1)           lens / book [ ][ ] (+2)     Defeat or symbols     │
├ Your hand ──────────────────────────────────────────────────────────────────┤
│    Jab          Shot of Rye       Case File           Duck           Jab     │
│    boot         lips              lens book           key            boot    │
│    Play Spend   Play Marked       Play Marked         Play Spend    Play Spend│
├ Window · empty            Draw 5 / Discard 0 / Exh 0       2/2    [End turn] ┤
└─────────────────────────────────────────────────────────────────────────────┘
```

```text
┌ I · Day 12 · Regular    41/70    140 gold    Deck 24   Relics   Manual   Settings ┐
│ Sorkin's Vault      Scene · Quiet    Incoming 12 / 7 HP      ┌ E 2 / Block 5 ┐  │
│ Turn 4 / Heat 10                                              │ Scry 1 more  │  │
│          [Bite2][Bite2][Bite2][Bite2][Bite2][Bite2]            │ Duck · key   │  │
│ AUGIE      RAT1   RAT2   RAT3   RAT4   RAT5   RAT6             │ Gain 5 Block.│  │
│            5/5    5/5    5/5    5/5    5/5    5/5              │ [Discard]    │  │
├ CASE ─────────────────────────────────────────────────────────┤ Optional 0/1 │  │
│ Vault door | > Tickets | Read the debts | Ragman | Loft stairs│ Cufflink     │  │
│ Filled     | ■□□ 1/3   | lips / book    | Defeat | boot / lips│ Rival ■■□□   │  │
│            | lens/book |                |        |            │ Letter burns │  │
├ Hand ─────────────────────────────────────────────────────────┴───────────────┤
│ 1 Jab│1 Duck│1 Snoop│1 Case│1 Sweet│2 Rough│0 Shot│1 Gum-│1 Black │ Bruise │
│      │      │       │  File│  Talk │  Up   │ of Rye│ shoe │ Coffee  │        │
│ boot │ key  │ lens  │ lens │ lips  │ boot  │ lips │ lens │ key    │ Junk   │
│ Read │ Read │ Read  │ book │ Read  │ Read  │ Read │ key  │ Read   │ Read   │
├ Window [0] Jab [1] Case File [2]    Draw / Discard / Exh      [Scry in progress]┤
└────────────────────────────────────────────────────────────────────────────────┘
```

Group compression affects art and summaries first. At 1024, the hand art crop is 26 px tall in ten-card mode, the type can be a frame mark with full word in inspect, and long effect text opens a drawer. The dedicated effect and symbol controls stay 44 px. Keep the 44 px Spend button's printed label at narrow width and use a square check as the pressed label. The face's symbol strip also shows the checked state. Use 14 px/18 px body and numbers in dense cells, 16 px/22 px for full rules, and 18 px/22 px for titles at 1024. Desktop full rules use 16 px/22 px and stage headings 24 px/28 px. A compact title can wrap over three lines inside the face. If it still overflows, ellipsize only the summary and leave the full title on the inspect button. Show the complete rules when touching, focusing then pressing Inspect, or long-pressing the face. Required case alternatives have two goal marks (e.g. Defeat **or** symbols). Full text remains one activation away. Optional reward, rival result, full status names and delayed effects move to the docket details. Use one active enemy drawer at a time. No essential active control requires a hover.

For 1–5 opponents extend slots up to 240 px desktop or 170 px compact. Keep their left-to-right order, baseline, selection areas and DOM numbering. Pin Augie to the first 144/96 px. Six requires no horizontal scroll. For future content above six, keep Augie pinned and put the enemy row in a horizontal viewport of 144/96 px minimum slots. Focus and active actor scroll into view, with edge count of actors out of view. Never compress two enemies into one target. A Scene without enemies retains its full heading and intent.

## 4. Play against spend

### A card has two controls

The upper face is a reading surface. The bottom holds Play and Spend. Play sits beneath the effect. Spend sits beneath the perforated symbol strip. The strip shows all symbols with duplicates, in supplied order (rules 1–3, 151). The marked state has a solid outline and square check. Use “Marked” where the face width allows. The accessible name stays “Spend Shot of Rye” with pressed state and position. A disabled Play button leaves Spend and reading intact. Junk has an ink slash through the cost corner, the label Junk and its engine text. Neither Play nor Spend is issued (rule 9). Keep Pick/Discard for choices distinct from Play/Spend by name and location.

An untargeted Play issues the matching action with `target: null`. A targeted Play enters targeting even if only one target is legal. The source card pins its full text in the docket and the Scene stays a plaque. Each candidate has a 44 px Aim button at the intent plaque and a 44 px Play button within the HP area. Aim opens the full intent and preview. Its accessible name includes cast/name, HP and row position. Focus the first candidate's Aim. Pointer-enter or focus on either button previews its actor. A tap on Aim changes the preview. A tap on Play commits. Use a 160 ms entry delay and 100 ms exit grace for pointer hover. Touch may hold a face for 450 ms to inspect, with 8 px movement cancelling the hold. The card face and target detail buttons offer the same read with a tap. Escape or Cancel clears targeting and leaves the row and marks intact. Right-click and drag are optional shortcuts to inspect and aim. The regular controls cover every move. (Rules 15–16, 46, 49, 64–71.)

Play preview prints the same face, then a small result line from known `hit`, `hp`, `block`, `status`, `energy`, `drunk`, `placed` and `defeated` events. Give multi-hit blows one count per actual hit in the detail. Mark the difference between a printed amount and what lands using “Result on Ragpicker” and a shield/HP breakdown. Preserve effect order, including a status placed before the first hit, and stop at victory or a private reveal. A conditional card with 0 current hits shows what the core prints and “0 hits” in the result when known. A stage action with no known target uses the exact legal set. The UI issues no guessed target and draws no cursor line to the Scene. After playback, the whole legal set, card text and intent numbers refresh together.

### Marking and committing

- A Spend click/tap or focused activation toggles only that uid in local selection. The window's first card gets the same control if some legal `endTurn` includes its uid (Ahead of the Story, V34a). Any hand uid or front window uid is eligible only when a legal action actually includes it. A marked card remains in its original cell. Choosing Play on a marked card is allowed. Show the cue “Playing clears this mark” in its Play detail. Cancellation retains it and successful play clears it.
- Read the spend limit from `spendLimit`, and the exact permitted combinations from `legal`. The receipt counts chosen cards, e.g. “Marked 1/2,” then “+1 Both” separately. When an added mark has no matching `endTurn`, keep the previous set and announce “Spend limit reached” if at the limit, otherwise “This card can't be marked now.” Keep all legal unmark operations available.
- When the optional step is open, show an 84×44 px toggle “Optional first” in the command rail's spend-count region, default off each turn. Put the marked count beside it and let its label wrap on compact. Keep the optional note in the docket independent of the toggle. Enable it only when the legal set contains the requested priority for the marked set. Toggling changes the receipt, no engine commit. It controls where symbols go first this turn (rule 42). Direct Fill on the optional step (V15) can still occur in the log independently. Remove the toggle when the optional step fills.
- Build the lookup key by matching `t === "endTurn"`, equal ascending uid sets and equal `optionalFirst`. Submit that exact action once when End turn is pressed. An unmarked hand can end with an empty spend. The accent button stays “End turn” with a secondary “Close case” cue when the preview proves it closes in `endTurn`. Screen-reader text includes marked count and closure cue. A first, or repeated, no-spend turn uses the same control.
- After a play or pending answer, preserve still-legal marks by uid. If capacity shrank or the front Window card changed, keep the longest legal subset with preference to earliest local marks (and original order only as a UI tie-break). Keep the last valid priority or fall back to false. List any dropped names in the rail, “Duck unmarked · Spend limit 1” or “Duck unmarked · no longer in the window.” Recompute the receipt before accepting another action. Turn change and screen change clear the set.
- Engine rejections leave the animation and saved run untouched. On `reason: "illegal"`, refresh from the authoritative observation and supplied legal set, return focus to the initiating control or nearest legal one, and speak “That action is no longer available.” Mark unavailable commands with `aria-disabled="true"` and keep their reason inspectable. Their handlers report an engine-backed reason when present. Otherwise use a specific verified fact such as known cost above energy, or “Unavailable this turn.” On `reason: "over"`, display the run's ending. No invalid interaction consumes energy, spends a card or advances the day.
- Marks, priority, selection and focus are reversible until commitment. Committed plays and turns have no undo because the next draw, scry, intent, reward or lead can reveal information. Skip advances presentation to the committed result. The worked example has a separate Reset. (Rules 7, 15, 21–25, 42, 85–90, 99, 129.)

### The receipt

Run `step(noir, state, exactLegalAction)` on the current revision. `step` already copies it. Keep the result internal, walk the log depth first and memoize the filtered result by revision and `LegalAction.key`. Keep persistence, audio, committed values and the seen-card record tied to real actions. Show the receipt after the first mark, after a priority toggle and for the empty set when it has automatic effects or when End turn is inspected. The panel heading reads “If you end the turn.” Its normal text order is automatic resources, placements and fills, losses, then forecast.

- Use `spent.cards` and `spent.symbols` to show the pool. Base glyphs remain next to the originating card while it is selected. The log gives a total spend pool and counts per step, so project outline cells with `placed.n` and `after`. Repeat for `optional: true`, use `stepFilled` for completion, and show a printed Rewrite when one is known. Keep live cells solid, preview cells outlined and labelled. With a Rewrite the receipt lists placement before and after it separately. Show committed progress even when previewed progress exists.
- Print “Hunch · +N wild” and “Floor · +N wild” from `hunch.wilds` and `floor.wilds` at their actual places. A wild is never a sixth distinct kind. `symbolsLost.n` counts what could not be placed, and appears where it occurred (it can precede the Floor). Sum multiple losses only in the short summary. If `floorOff` is true, detail says “Progress already placed this turn” and links to rule 29. Exact results read the log, including V29/V30 and turn-end/Hunch triggers that grant Fills, Block or more. Link the printed rules from the receipt. (Rules 2, 26–29, 38, 42, 138; V15, V18–22, V29–30.)
- `bothSpends` gives the already played copies. Put them in a fixed “Both · automatic” lane beside the receipt with symbols, and link the next-card Both indicator to Play. Update on settle or an explicit public event. They spend outside the cap and count for Hunch and the Floor. A card carrying Both can still be deliberately spent from hand. That contributes once. A spend runs any engine-printed Spent: effect (V18, rule 10). A marked Drink can advance the case while Drunk and energy stay put, except any other events the engine actually emits. A paused play can already have recorded Both while its effect is resolving. (Rules 7–10, 21, 26, 29; V16, V18–19.)
- `cardMoved` from hand to discard shows which cards actually leave at cleanup. When the prefix through cleanup is public and the encounter survives, show “Keep” on unspent retained cards by comparing the old row against those movements and the presented hand on leaving `endTurn`. Pocket and other hand retention (V31) keep their relative hand order and Paired flags. A hand-to-window move such as Bellboy's Tip gets “Top of window” and uses the event's destination index. The card lost its hand Paired mark when it moved. If the case closes before cleanup, show the close cue and omit all cleanup promises. Always use printed Pocket text in inspect (rules 8, 14, 21, 93, 97).
- Show Drunk as a 0–4 tally and a live spend count. On Play preview, show Drunk and spend capacity before/after when observable. Drink at the limit, the first drink made free, Iron Liver, Breath Mints and Bootlegger's Truck use engine legality and observed numbers. Spend capacity is bound when End turn is committed. A turn-end Drunk change cannot retroactively buy another spend. At baseline a preview of 2 → 3 reads “Drunk 2 → 3 · Spend limit 2 → 1.” Draw the cause only if the source is known. (Rules 23–24, 80–84, 143; V20, V33, V34c–e.)
- Incoming `total` and `afterBlock` are always the core's present forecast (rules 47, 154). Show a separate receipt footer for the chosen end-turn result. Evaluate logged HP losses in `enemyTurn` only, before player-turn Bleeding or recovery, and distinguish them from closing rewards. If `encounterEnded` says victory and `enemyTurn` never starts, print “Case closes before the enemy turn.” If Survive fills after actors go, show the actual hits and subsequent close. If `stalling` is present, its printed line sits next to the Scene and the receipt identifies actual `hp.cause === "stalling"` as HP lost past Block (rules 153, 159). Long Heat fights can also show it with enemies still present. Link rule 159 when `stalling.why === "longFight"`.
- Hidden enemy intents show “Hidden,” and the main forecast reads “Shown threats” with the remaining total and after-Block number. The Scene still shows its intent. End the receipt before a reveal from the unseen deck. A draw wholly from the public Window can still be part of the exact receipt. Stop before executing a hidden enemy actor or a private random choice, and before any newly offered lead or reward. Do not display resulting HP, victory odds, positions, or changes inferred from the private tail. Printed effects can say that a draw, scry or roll follows. Use a public-prefix contract (§10). Until the engine supplies visibility at all branch points, allowlist fixtures and operations proven to have a public prefix and replace uncertain remainder with “More after draw” or “More on the enemy turn.” Never show raw preview log or projected rules from a later snapshot. Committed public cards and consequences appear normally as they happen.

Use the current build's conservative receipt gate while the engine visibility API is pending. For encounter plays, evaluate the public prefix only for the authored operation paths audited to read public quantities up to the first `shuffled`, move from `unseen`, or summon with a rolled cast. Stop after `encounterEnded` without revealing the rewards. When the enemies' intents are hidden, stop before entering `enemyTurn`. On a shown enemy turn stop before its first newly rolled `intent` for the next turn. A private or unaudited effect suppresses forecasts derived from that point, even if it produces no event. Check this policy with paired probes that deliberately change future draws and show the same visible receipt up to the boundary. The final Play and End turn previews remain available as public result summaries.

**Receipt checks.** On Regular seed 1 with Somebody's Been in Her Room selected, mark Shot of Rye and Case File before any plays. Show The landlady +1, The loose floorboard +2, two fills, and 5 HP lost. Show Drunk 0 after the commit. Turn 2, after Rough Up hits the first Ragpicker and Sweet Talk changes the second's Hook from 5 to 3, Gumshoe + Duck puts 2 keys on Down the stairs and loses 1 symbol. On turn 3 marking one Duck fills that step, no enemy turn happens, and the post-close heal is part of the case receipt. In the Ashworth Study with an open optional step, compare the same single key with both priorities: it goes to the first matching main goal with priority off and to Pocket the cufflink with priority on. Show the printed optional reward on the fill.

### Near the play cap

Put the supplied `plays.text` in a 24 px line below the energy/Block/Drunk strip when it exists. At compact size it takes the first line of the docket body. Show the last completed-plays count until the current card finishes, including when that card pauses for a choice. At `plays.played === plays.limit`, Play becomes unavailable according to `legal`. Spend and End turn still use their own legality. Use the exact count and rule 160 link when a player inspects a blocked Play. “Cards you played this turn” text stays verbatim and the receipt follows actual resolved hits (rules 160, 162–164).

### Pending choices and the ordered rows

- **Scry.** `pending.card` is the one revealed face. Display it in the docket with its full inspect affordance and `pending.remaining` additional cards after this one. Replace the window rail with a horizontally scrollable sequence of gaps and known faces. A gap immediately before known card index N issues the legal action with `at: N`. The last gap uses `window.length`. Accessible labels are “First, before Jab,” “Before Case File,” “After Case File,” and “First in window” for the empty window. Gaps are 44 px wide, chips at least 72 px wide. Pin labels “Next drawn” at the left and “Unseen N” at the right of the scroll container. Use Discard in the docket, issuing `at: "discard"`. After each commit, focus the equivalent gap index clamped to the new range, or the next choice if the pause changed. Announce the revealed card then the remaining count. Each answered card joins a single ordered window (rules 85–90), and a full window remains scrollable without reordering. A revealed card never appears in hand before draw. With empty unseen, observe the result of playing the card without any `scryPlace` prompt. Scry reads only unseen cards (rule 90).
- **Topdeck / Exhaust.** Label the selector “Put a card on top” or “Choose cards to Exhaust”. Controls occupy the Play button area and span the card width. Use `chooseCard` per allowed uid including Junk when legal. Topdeck adds each choice to index 0 and changes “Next drawn” immediately on settle (V12. Rule 89). Exhaust moves each choice to Exhausted and keeps the card's deck ownership (V13. Rules 6, 97). Done choosing appears only for a legal `doneChoosing`. No outside click or Escape skips a required answer. Esc closes inspect, then focuses the pending prompt. Suppress Play, Spend, optional priority and End turn during all pending choices. Let the player read Deck, Window, current case/intent and settings. Keep waiting source card face in the docket title when the action context or resolving event identifies it.
- **Pairs and hand.** Stable uid order from `hand`/`cardMoved.index`. Draw moves to the right. Consumption and selection close gaps without moving focus to a different duplicate. Paint both staples at `paired`. A 120 ms dotted join flashes between those two cards and then goes. Staples remain individually while still Paired even if the adjacent card leaves. The full face explains Paired text via the engine, and the drawer links rules 91–94 and 157. Future draws are never paired by screen coordinates. A pause or skipped animation yields the same staples.
- **Window and piles.** The normal window strip has left-to-right known names and symbol miniatures, first position labelled “Next.” At 1440 the strip is 656 px wide, at 1024 it is 396 px. The leading card stays visible except during intentional scroll. A Home/First button restores the leading position. A thin scrollbar and count reveal overflow. Expand Window to see each full face. Draw shows unseen count, Discard and Exhausted show counts and open their actual visible order. On compact use one 44 px Piles button with three counts and tab focus. Close any open pile drawer when a command commits and restore its entry point at settlement. Draw animation uses a blank slip until the reveal/move. A deck list can display owned cards and counts without exposing the still-hidden order. (Rules 16, 18–20, 85–93.)

## 5. Animation and sound per event

Use the log's values. Visual movement is temporary presentation over committed event values. Each table duration is a Normal blocking beat in ms. An effect may finish its interpolation during the following beats as long as it yields immediately to a new effect on that object. “Skip” always means fold the event, record its public result and play no cue. The per-row skip column specifies what survives or goes away. A dash means silence. The named patches below define all event sounds. [Event source](../../../../yard/packages/core/src/events.ts) · [Core research](../../research/tech-core.md)

| `GameEvent.e` | Motion and time | Wait/gate | Cue | Skip result |
|---|---|---|---|---|
| `cardMoved` | DOM slip from origin to destination, 76 hand draw / 100 play / 60 discard or Exhaust / 96 reveal or window insertion | Destination index applied at entry. Hide raw unseen face. Resolving stays open until it moves again | Paper; Lock for Exhaust; Feather for reveal | Snap zones. Keep current reveal only |
| `shuffled` | DOM stack squares itself, 144. Use blank backs, count only | After prior move, before first subsequent draw. Never surface `order` | Riffle | Settle count and order internally |
| `paired` | DOM staples and join, 40 blocking. Join lasts 120 | Both faces must be in hand. Adjacent motion may still be settling | Staple | Keep staples only |
| `handFull` | Hand border ticks once; “Hand full”, 120 | At attempted draw. No card movement | Tap | Keep in log. Suppress tick |
| `cardGained` | DOM receipt stamps name/upgrade, 100. In encounter show quiet addition before a move | After preceding grant. This alone is deck ownership | Ticket | Update deck count and known metadata |
| `cardRemoved` | DOM strip slides out, 70. Bulk receipts may share one strip | Removal after prior visible move/grant | Paper, one per group | Remove ownership and all associated anchors |
| `cardUpgraded` | DOM card stamp and plus, 160 | After chosen Study upgrade or shown effect | Stamp | Settle updated face |
| `hit` | Stage contact flash and stop, 80. Paper silhouette 48, shake ±4 px and recover over 160 | At contact after any wind-up; `amount` and `absorbed` label hit, HP stays on its own event | Thud for attack, Crush for Scene damage, Shield for full Block; Tap for 0 | No pose or transient damage text |
| `hp` | DOM numeral steps to `after`. Delta tag 110 for damage / 140 heal or non-hit loss | After its hit/Block if present. Bleeding/stalling need no hit | Heal, Drip or Toll. Damage hit already sounded | Exact HP. Save public log cause |
| `block` | DOM shield ticks to `after`, 45 | At event. Negative can be expiry or absorption | Shield on gain; Crack on absorption to zero if previous hit cue was Thud or Crush | Exact Block, remove expired shield |
| `status` | DOM chip inserts, changes or clears, 56 | After effect that applies it. Before nested trigger | Pin on gain. Silent on decay | Exact stack, remove zeros |
| `energy` | DOM numeral steps to `after`, 40 | After payment/grant event | Spark on grant outside turn reset | Exact energy |
| `drunk` | Glass mark at `after`, stage sway increases/decreases, 100 | At event. Bottle pose only for an identified Drink play | Pour for identified player Drink, Glass otherwise on gain | Exact Drunk, idle stance |
| `spendLimit` | DOM tick “±N spend”, 100 | In event's order. Update known total only with exact presentation value | Tap | Record modifier. Settled total from observation |
| `arrived` | Stage silhouette through right edge of its assigned slot, 136. Name/HP appear | Right after preceding arrival. Append using `enemy` uid | Step | Insert at right. Apply cast and HP |
| `defeated` | Stage instant defeat pose then 120 px exit/clip, 100 killed / 136 fled | Fold removal at entry. Exit uses inert copy. No wait for entire row to reflow | Drop or Step | Remove target and pose |
| `triggered` | DOM/source plaque underline, 72 | Flash actual `by.src` at entry. Descendants follow | Ticket for relic, Pin for habit/enemy | Log public source only |
| `intent` | DOM card snaps over, 72 | At event. Exact public text only with event-time render, otherwise keep changing intent masked until settle | Feather if visible and changed | Final public intent from settle |
| `spent` | DOM symbol pool appears by the case, 100 | Uses exact `cards` and `symbols`. Distinguish played Both already out of hand | Tally | Retain receipt line and fold subsequent moves |
| `hunch` | DOM wild stamp in the pool, 110 | Before any Hunch reaction or placement logged after it | Idea | Preserve wild count in log |
| `floor` | DOM wild stamp by case, 110 | After preceding failed placement/loss and before the resulting placement | Low Note | Preserve wild count in log |
| `placed` | DOM outline settles into solid cell(s), 90 | At current segment uid. Optional has its own target. Use `after` | Tally, one per event | Exact placed value |
| `symbolsLost` | Unused pool struck through with count, 76 | At its log position. No identity inferred | Scratch | Keep loss line |
| `survived` | One turn mark on step, 80 | After Scene/Stalling in the log | Tick | Exact duration count |
| `stepFilled` | DOM snap stamp on goal, 132 | After required placement/Defeat/Survive. Before nested on-fill effects as logged | Stamp | Filled state in exact slot |
| `rewritten` | DOM requirement flips with hard cut, 144 | Keep uid and event's `placed`, update rule from engine-rendered `to` | Scratch | Use new requirement and count |
| `meter` | DOM rival boxes fill or empty, 80 | At event. No bar overshoot | Tick | Numerator `after` |
| `meterFull` | Rival name inks in “Full”, 150 | Before actual result children | Rattle | Keep full stamp and follow logged effects |
| `encounterStarted` | Hard cut stage and case track, 240. Intro block may provide caption | Present initial values supplied by event, before arrivals/shuffle/drinks | Door | Instantiate stage and track with initial progress |
| `turnStarted` | Turn numeral and “Your turn”, 76 | Apply turn number at event, wait for following draw/hooks to accept input | Tick | Settle turn number |
| `heat` | Solid spot strip under Heat, 120 first time / 48 later | Before the Grit events. No whole-screen flash | Toll first time only | Keep Heat active |
| `encounterEnded` | DOM closing or loss stamp over frozen stage, 240 | Clear live encounter in fold immediately. Stage copy is inert during cleanup/reward | Case Closed on victory, Last Note on loss | Go to resulting screen after all events |
| `gold` | Receipt and balance flip at once, 100 | At event, even with nested grant | Coin | Exact gold and public change |
| `flag` | Underline matching authored postscript, 0 if no public line / 110 if shown | At event. Generic opaque flag ID stays private | — | Public line enters notes if any |
| `relic` | Relic enters receipt and rack, 120 | At gain event, separate from boss offer selection | Ticket | Add relic once |
| `day` | DOM calendar slip, 180 same act / 480 changed act | Open the labelled day at event. Apply subsequent board changes in log order | Tick / Door | Settle exact day and accent |
| `leadArrived` | Index slip inserts from below, 84 | After prior cold/removal events. If soured, new slip replaces the old by id plus event order | Paper | Update list. Keep arrival note |
| `leadGone` | Index slip crosses out, then exits, 100 | Use `title` and `why`. No clock-based deletion by client | Scratch if fallen through, silent for followed | Remove exact slip. Keep public reason |
| `runEnded` | Case file closes, DOM title hard cut, 280 | After last case/reward action, or loss | —, finish cue already plays | Land on current won/lost page |

For block rows, the first time is an entry gate, the second an exit gate. Nested children still use their own rows. A block with no public change and no named pause costs 0 ms.

| `BlockKind` | Motion and time (in/out) | Wait/gate | Cue | Skip result |
|---|---|---|---|---|
| `play` | Show source face and pose lane 0/0. Stage attack pull-back is 84 before first sourced contact | True play only. Choice answers reuse resolving lane. No pose guess from label. | — | Clear resolving overlay if no pending choice |
| `trigger` | Source line groups children 0/0 | Child effects stay nested; `triggered` owns emphasis | — | Keep public grouping in log |
| `turnStart` | DOM “Your turn” phase target 0/0 | Input returns only on full step settlement, even if already drawn | — | Restore controls for correct pending or ready state |
| `endTurn` | Lock marked controls, move their summary to top of case 0/0 | Runs before enemy turn or encounter finish | Tap | Clear marks once |
| `spend` | DOM ticket tray awaits pool 0/0 | Placement owns motion. May contain nested steps, triggers, spent effects. | — | Use receipt events |
| `enemyTurn` | Phase caption 64/0 | After `endTurn`, omit when absent | — | Complete all children |
| `enemyAct` | Stage actor brace, 56/0 on definite visible action. First contact gets short lunge | After Block expiry/Bleeding at entry to actual blow. Need actor uid and known attack. With current log use target contact only unless source can be identified safely. | — | No actor pose. Fold all hits/statuses |
| `sceneAct` | Light or room prop hard cut 64/0 | Scene effects use their own children and stage markers | — | No room pose. Apply effects |
| `deaths` | Keep departing sprites on inert overlay, 0/0 | Children decide each removal | — | Remove them together at final settle |
| `caseStep` | Mark focus lane 0/0 | Finish its on-fill children before moving to the next step | — | Keep sequence in receipt |
| `encounterStart` | Reserve plate and baseline 0/0 | `encounterStarted` creates view. Setup children run in order | — | Settle exact case or next screen |
| `encounterEnd` | Freeze prior stage for case receipt 0/0 | `encounterEnded` clears view. Nested rewards/cleanup still fold | — | Final screen only |
| `day` | Travel/rest/follow marker 0/0 | Can wrap another `day`. Day number changes only on event. | — | Keep lead changes in history |
| `reward` | Receipt tab feeds offers 0/0 | Open choices only if settled screen is reward | — | Mount settled offer or other screen |
| `fence` | Price column stamp 0/0 | Gold/stock change only with logs and settled observation | Tap on commit when no other cue | Show live sold state and balance |
| `study` | Comparison slot locks during stamping 0/0 | If this closes Study, go directly to next screen after replay | — | Show settled upgrades or next day |

### Timeline

1. Keep `state` (committed core) and `view` (presented values) separate. On a valid command, capture the old observation and `projectView(oldState)`, call `step` once, atomically replace the committed state and persist it. Keep the new observation behind the replay boundary. Advance traversing blocks in depth-first order, left to right with enter/exit markers. Fold at event entry, with motion overlay holding source geometry as needed. Use `foldEvents(view, [{ block: parent.block, label: parent.label, children: [event] }])` for individual updates if the core exposes no single-event fold. A batch can fold a contiguous slice in order. DOM and Pixi receive the same event serial and CSS-pixel anchors.
2. Use original event order for every numeric change, even when a block is compressed. An effect finishes before its next dependent beat. A multi-hit next contact can interrupt a previous recovery, never hide an intervening death, Rewrite or close. `hp` changes exactly on its own event. `hit.amount` is impact before Block and can exceed HP. It never substitutes for `hp.delta`. Case close stops offensive motion at `encounterEnded`. Cleanup and reward children still run (rules 39–40, 96–97). At the end of a log assert the fold equals `projectView(newState)` in development.
3. Stage rig. Plant idle feet on baseline; `scaleY` oscillates 1.0 → 1.012 → 1.0 over 2600 ms. On a sourced attack pull back 12 px over 84 ms, cut to strike and lunge up to 76 px (compact 48 px) over the next 56 ms leading to contact. Clamp inside the stage and use a 1–3 line ink smear. Short lunges for successive hits. At impact freeze the source, cut the target to its hit pose, stamp its exact silhouette paper for 48 ms, then knock it back at most 20 px and recover over 160 ms. Swap hard to idle. No pose alpha interpolation. If actor context is missing, use only the target reaction. Scene props, silhouette cards and cutout poses handles quiet investigations and empty rooms. For an effect that looks, talks, picks or studies, choose a card-catalog pose or use a hand/prop cut instead of a lunge. Drunk sway adds at most 3 px of lateral movement at 0.6 Hz. Cap paper flashes to three across the stage in any rolling 1000 ms. Additional contacts use the pose and HP movement. Hit-stop freezes the stage actors only, never DOM focus or audio. (Packet A. Art pipeline §Animation rig.)
4. Normal speed uses the table. Fast uses half each duration. Reduced motion uses 0 px distances, no flash, sway or shake, and 0–60 ms state/label changes. Instant uses 0 ms and silence for replay sound. Intro cards in §§5–6 use the same multipliers. A normal play has a 900 ms blocking budget, a play ending the case 1250 ms, an end-turn sequence 1900 ms, and a run-screen action 1200 ms. If nominal sum exceeds budget, remove intermediate zero-information waits, then proportionally scale decorative travel and repeated draw/status/coin beats. If needed play the remaining low-priority beats at 0 ms. For high-priority contact, Rewrite, fill, defeat, pending reveal and closure allocate up to 80 ms each in order from remaining budget. If their total alone exceeds the cap, scale them proportionally. Consecutive cosmetic zero waits may present in a batch. All their updates and transcript entries still occur in log order. The engine has already decided the sequence.
5. While resolving, keep one Skip button at the End turn position, visible on mouse, keyboard and tablet. `Esc` closes an active inspector first, otherwise skips replay. No queued action. The only live controls are Skip and audio mute. Do not allow a click carried over from Skip to activate an incoming button. On skip cancel all scheduled motions, audio and temporary anchors. Fold exactly the remaining events (or use a precomputed full fold of the captured start), apply public side metadata, replace screen and bind new legal actions atomically. Announce one concise summary, then focus a pending choice, a selected reward pane or the appropriate screen heading. No audio catch-up. Background-tab or WebGL loss resolves to the same settled screen. A reloaded run restores its accepted state without replaying the old sounds.
6. During replay show only the previous public metadata and event-supported changes. A prior intent may go stale mid-effect. Mark the strip “Resolving” and withhold changing forecasts and card calculations until a coherent public snapshot is available. The final `Observation` never fills future numbers into an earlier slot. Use event-time projection for optional progress, shown intents, card metadata, Rewrite and automatic Both where available (§10). Numeric folded fields always win while replay is live. For hidden intents, redact IDs and names from previews, debug DOM and transcript before public exposure. Expose actual observed damage and public moves after their commits.

For Regular seed 1 in Somebody's Been in Her Room, `endTurn` → `spend` emits `spent` for uids 8 and 9. Two `cardMoved` events go to discard, then `placed` at The landlady, its `caseStep` and `stepFilled`, then the second placement and fill. Turn 1 then logs `enemyTurn` → `enemyAct` → `hit` and `hp`, then `sceneAct` → `arrived`. On turn 3, the last spend emits one placement and fill and the log heads directly to `encounterEnd`. The HP +5 and gold +15 are nested in `reward`. Show HP 62 when Down the stairs stamps, then 67 at the heal, even on a shortened playback. This ordering came from the raw `step` log.

### Sound patches

Render offline at 48 kHz, mono, deterministic seed = content-independent hash of cue key plus variant index (0–2). Select variant by committed event serial. Use 16-bit PCM for small effects after float peak normalization. Attack 2–8 ms, decay as below. Gate bus/peaks in §7. Schedule at beat contact or entry using the Web Audio clock with a 25 ms scheduler and at most 100 ms lookahead. Hitting Skip ramps any active SFX out in 20 ms and cancels queued ones.

| Cue | Synthesis sketch |
|---|---|
| Tap | 36 ms filtered click, pink noise at 920 Hz band-pass with 8 ms decay; UI bus |
| Paper | 100 ms seed-noise sweep, band-pass 2.6 kHz → 740 Hz, soft attack |
| Feather | 76 ms thin paper sweep 3.4 → 1.5 kHz, 4 ms attack |
| Riffle | 18 short Paper grains across 144 ms, randomized seeded level ±2 dB |
| Lock | 86 ms, two square transients through 650 and 1200 Hz bands |
| Staple | 48 ms double impulse 13 ms apart, damped at 1.9 kHz |
| Ticket | 90 ms impulse and damped 410/780 Hz noise bands |
| Stamp | 130 ms paper slap and 80 Hz sine damped over 110 ms |
| Thud | 110 ms filtered noise slap with 112 → 54 Hz sine body |
| Crush | 144 ms 55 Hz thump, low-passed crackle burst, stage damage |
| Shield | 70 ms damped 1.3 kHz metallic partial over 190 Hz tap |
| Crack | 75 ms split noise burst with a 2.2 kHz band |
| Heal | 150 ms two soft sinusoids 330 then 440 Hz, 8 ms attack |
| Drip | 90 ms pitch sweep 600 → 190 Hz, quiet HP-loss cue |
| Toll | 240 ms 123 and 185 Hz decaying resonances, no sustained tail |
| Pin | 55 ms 800 Hz pulse and short 1.6 kHz overtone |
| Spark | 80 ms 330 → 440 Hz pulse, low-passed triangle |
| Pour | 180 ms band-pass noise 450–1300 Hz with bubble pulses |
| Glass | 105 ms additive 610, 1150 and 1780 Hz partials |
| Step | 116 ms filtered noise heel and softer 90 Hz toe at +38 ms |
| Drop | 135 ms low-passed noise and 72 Hz damped impact |
| Tally | 85 ms two short pitched strikes. If identity is known, boot 146 Hz, lens 220, lips 247, key 330, book 185. Wild 277. Count-only placement uses 220 Hz. |
| Idea | 140 ms 220/277 Hz ascending brushed tones |
| Low Note | 120 ms 146 → 110 Hz triangle with paper contact |
| Scratch | 110 ms seeded pulses 700–2200 Hz, fast tail |
| Tick | 44 ms 1.2 kHz tick, 6 ms decay |
| Rattle | 167 ms three damped noise ticks at 0/44/90 ms, 270 Hz body |
| Door | 200 ms noisy friction pulses through 125, 250 and 560 Hz bands, ending in 72 Hz knock |
| Coin | 120 ms impulse ringing at 690, 1320 and 2190 Hz |
| Case Closed | 320 ms two brushed tones at 196/293 Hz and a dry stamp |
| Last Note | 300 ms descending 185 → 110 Hz soft triangle, paper cutoff |

Coalesce sounds independently of state. Give each combat hit cue at most one impact per 45 ms, each Paper/Riffle group at most one trigger in 80 ms. At a tie use case close, impact, placement, gain, then interface. Cap six effect voices plus one UI voice. Pan stage cues from position with stereo pan limited to ±0.35. Captions and exact indicators communicate every sound-only distinction. [Audio research](../../research/audio.md)

## 6. Run screens

All frames in this section are 1440×900. Unless otherwise noted they use the run bar and bottom action bar from §2. Rectangles below give x, y, width, height. Text inside an example wireframe stands in for the same text in the corresponding public field. Dialog and choice actions keep their full width at the compact breakpoint. Board list/detail becomes one shared viewport with “Back to leads,” and reward/shop/Study content scrolls inside the central region. Header and bottom commands stay in place.

### Board of leads

Calendar (24,84,1392,88). Give its twelve day cells equal 104 px tracks with 8 px gaps and 28 px inset. Focused and today states have distinct outlines. Days 1 and 12 are marked “Opening” and “Boss.” Today's cell has a heavy border and underline. Selecting a day filters the record of days already played or explains the day label. It never selects a future case. The current lead has a thin bracket ending at its inclusive `lastDay`. On that day the lead reads “Last day.” A lead that never goes cold reads “Required by Day N” once its typed deadline is available. In the current build use core's “never goes cold” and display “Follow today” when the legal set forces it. Do not style a midpoint or protected elite as expiring early. (Rules 106–108, 112–121, 132, 147.)

Lead index (24,188,392,542) and reading pane (432,188,664,542). Right notes (1112,188,304,542). Index rows min. 76 px with title, hint glyph(s), deadline and “Soured” or a red-pencil slash plus “Elite.” Keep core order and stable selection by lead ID. If missing next day, focus the first legal lead, then available Off duty or Walk the beat. Reading pane 24 px inset, 20 px/30 px lead prose, at most 65 characters per line. Measure at least seven text lines for the 356-character Chalk on the Water Tower lead and the 354-character Her Employer's Letter before route controls. Display exact `text`, `reward`, `cold`. Allow pane scroll for long prose and fix the selected Follow button at its bottom. Give each route its own visible selection and labelled Follow control. Print no enemy lineup or derived deck rating. Route N uses `routes[N]` and `hints[N]`. Grey-pattern and label a closed route if its legal action is absent. Route labels come from content. Show “Choose one route” before commit. The owner wanted enough of a hint to plan a route without spelling out the encounter. (BRIEF §1.4. Rules 112–113, 119, 147.)

Off-duty bar (24,812,1392,64): remaining quota and three 160×48 px buttons. Disable missing actions even if count is positive, as on a forced-lead day. Keep walk-the-beat space only if legal. Notes list the actual day changes by biggest consequence, then offer an ordered log, so a pushed-out slip can't be read as souring. The short board animation removes each lead as `leadGone` arrives, inserts a souring lead on its `leadArrived` and then handles the regular arrival. Same ID with `soured: true` is a new slip at the new deadline. Always take expiry and reward from the refreshed observation after buying a relic that changes lifespans. Use event-specific public history wording. `followed` reads “Followed,” `closedRoute` reads “Routes closed,” `pushedOut` reads “Taken off the board,” `vanish` reads “Went cold,” `sour` reads “Soured,” and `consequence` uses the authored cold consequence from the old row. The board list scrolls beyond four entries for follow-ups. A listed “No leads” can coexist with off-duty actions. A packed board should be able to show cut slips and a split lead without truncating prose. (Rules 109–122, 148–149, 158; V32.)

```text
┌ Act I · Day 5 · Regular        HP 61/70    Gold 129        Deck   Relics   Manual   Settings ┐
│ 1 Opening | 2 | 3 | 4 | [5 Today] | 6 | 7 | 8 | 9 | 10 | 11 | 12 Boss   Selected ends 6    │
├ Leads ────────────────────────┬ Her Employer's Letter ────────────────────┬ Desk notes ──┤
│ > Her Employer's Letter      │ Bridget owes Fritz Haller eleven dollars… │ Day 5         │
│   boot / key · Open to Day 6 │ [complete engine lead text flows here]     │ A lead went   │
│ Chalk on the Water Tower     │ Reward  [printed]                          │ cold.          │
│   lens · Last day            │ Cold    [printed consequence]              │ [Read changes]│
│ Big Sal's Back Office        │ Choose one route                           │                │
│   lips · Elite · Soured      │ [boot] Closing Time at the Anchor [Follow] │                │
│ ...                          │ [key]  The Ashworth Study        [Follow]  │                │
├──────────────────────────────┴────────────────────────────────────────────┴────────────────┤
│ Off duty · 3 left                  [Rest]           [Study]           [Fence]             │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

### Card reward and boss relic

Case receipt (24,108,288,616), choices (336,108,1080,616). The receipt shows case name, actual HP regained, gold paid, relics gained and optional grants that occurred. Attribute elapsed turns to `encounterEnded.turn`. Groups only add after their corresponding event. For cards, lay out equal min. 226 px and max. 286 px faces, gap 16 px, centred. Height 428 px and 48 px take buttons. Four fit in 1080 px at 258 px each with gaps. At compact use two columns and scroll if there are four. Offers retain core order. Print upgraded state and exact full effects. “Pass” lives in the footer. Adding a card is a distinct Take press. Deck and Relics remain available for comparison. Do not preselect an offer or infer an offer size or skip from the case badge. A soured case can advance directly to board without a card choice (rules 96, 100–101, 118, 123–125; V32).

```text
┌ Act I · Day 1       HP 67/70    Gold 114                    Deck 10    Relics    Settings ┐
│ Case closed                     Choose a card                                             │
│ Somebody's Been in Her Room     ┌ Black Coffee ┐ ┌ Sucker Punch ┐  ┌ Rainy Day Fund ┐     │
│ Turn 3                          │ 1   Skill    │ │ 1   Attack   │  │ 1   Habit      │     │
│ HP recovered +5                 │ full effect  │ │ full effect  │  │ full effect   │     │
│ Gold +15                        │ key          │ │ boot · lens  │  │ key           │     │
│                                 └ [Take] ──────┘ └ [Take] ───────┘  └ [Take] ────────┘     │
│                                                                                    [Pass] │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

Boss relics use the same content rectangle and 300×344 px slips, gap 24 px, full engine effect at 18 px/26 px and explicit Take. Keep engine sentence order so any downside is read alongside the benefit. Show the actual healing receipt separately. A boss relic selection can open the card reward on the same day. There is no Pass control for boss relics unless the core adds a legal action. Act advancement follows the settled log. The Act 1-only build awards the boss relic and rare card before it declares victory.

```text
┌ Act I · Day 12          HP and gold from receipt                  Deck   Relics   Settings ┐
│ The Ragman's Loft             Choose a relic                                               │
│ Case closed                  ┌ Gin Mill ───────┐ ┌ Smoked Glasses ┐ ┌ Desk Drawer ──────┐│
│ Healing and gold             │ full engine text│ │ full engine text│ │ full engine text ││
│ recorded as awarded          │                 │ │                 │ │                  ││
│                              │ [Take Gin Mill] │ │ [Take Glasses]  │ │ [Take Drawer]     ││
│                              └─────────────────┘ └─────────────────┘ └──────────────────┘│
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

### The Fence

Card stock grid (24,108,1392,334), six 222 px wide slots with 12 px gaps. Place literal price under each face. Relic stock (24,458,1008,270), three 328 px slots at 12 px gap, and removal service (1048,458,368,270). Each price row uses a 48 px Buy control. Keep sold slots in place with a “Sold” stamp and readable text. “Half price” uses actual base price from content for the offered rarity or a typed discount bit. Otherwise show only the recorded price. Read affordability and removal eligibility from `legal`. Show known shortfall from price minus gold. The removal opens a 640×600 dialog showing owned copies and a persistent total. One explicit Remove button commits. Hangover stays visible with its printed text but has no removal action. Cancel returns to stock. Leave advances the day, even if nothing was bought. (Rules 109–110, 126–127, 135.)

```text
┌ The Fence · Act I · Day 6           HP 52/70   Gold 184                  Deck 14    Relics ┐
│ [Card 1]   [Card 2]   [Card 3]    [Card 4]   [Card 5]    [Card 6]                         │
│   50         75        25          50         Sold        150                             │
│ [Buy]      [Buy]      [Buy]       [Buy]                  [Buy]                            │
│ ──────────────────────────────────────────────────────────────────────────────────────── │
│ [Relic 1 · 150]     [Relic 2 · 250]     [Relic 3 · 300]     Remove a card                  │
│ Full effect         Full effect        Full effect         75 gold                        │
│ [Buy relic]         [Need 66 gold]      [Need 116 gold]      [Choose a card]                │
│                                                                                   [Leave] │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

```text
                  ┌ Remove a card · 75 gold ───────────────────────────┐
                  │ > Jab · first copy        [Jab]                   │
                  │   Jab · second copy       Deal 6 damage.          │
                  │   Hangover · unavailable  boot                    │
                  │ …                         [Cancel] [Remove · 75]  │
                  └────────────────────────────────────────────────────┘
```

### Study

List (24,108,400,616) with 48 px name rows and optional 44 px symbol filters. Comparison (440,108,976,616), current and upgraded faces both 300×416 with equal line-height. Join on uid, render `run.deck` and `upgrades` in full. Number, cost or phrase differences use a 2 px underline and accessible Before/After headings. Highlighting derives from a token diff of the engine's printed text, with no new rules sentence. An unavailable card remains visible with reason when known. Footer puts “Upgrades left” near the 168 px Upgrade button, with Finish on the far right. After a chosen upgrade, keep previous comparison through stamp then select next eligible uid. Zero upgrades left or exhausted candidates can advance the day immediately. (Rules 11, 106, 109–110; V32.)

```text
┌ Study · Act I · Day 6                   HP 52/70  Gold 184               Deck 14   Relics ┐
│ Deck                  Current                           Upgraded                         │
│ > Jab                 ┌ Jab ─────────────────┐          ┌ Jab + ───────────────┐          │
│   Duck                │ 1 Attack             │          │ 1 Attack            │          │
│   Case File           │ Deal 6 damage.       │          │ Full upgraded effect│          │
│   ...                 │ boot                 │          │ boot                │          │
│                       └──────────────────────┘          └─────────────────────┘          │
│ Upgrades left 2                                               [Upgrade Jab]     [Finish] │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

### Rest and the next morning

Rest confirm/result share (408,252,624,324). The offer previews the capped recovery from the same legal Rest action. It reveals no new lead or case. Show the name “Rest today” and day cost before committing. On commit read the actual heal and `day` log. Render “HP already full” when there is no heal, then still show the spent day. Use no stand-alone core Rest result state. Result can be skipped to the actual next screen. If a board is next, layout the calendar under it with new day selected. Use a 650 ms maximum hold from the last Rest beat or click Continue. If animations are Instant show the result in desk notes only. (Rules 98, 106–110, 115.)

```text
┌ Calendar · Day 3 under rest slip ─────────────────────────────────────────────────────────┐
│                    ┌ Rest ──────────────────────────────────────────┐                    │
│                    │ Day 2                                          │                    │
│                    │ HP 67 → 70                                    │                    │
│                    │ 3 HP recovered                                │                    │
│                    │ Day 3 · 3 off-duty days left      [Continue]  │                    │
│                    └────────────────────────────────────────────────┘                    │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

Day change alone is the calendar slip (456,128,528,140), 180 ms, followed by board changes in actual order. No new lead message when none arrived. Day 12 displays its boss intro. A protected lead day can allow only its Follow.

```text
┌ Previous calendar gives way to the morning ──────────────────────────────────────────────┐
│                          ┌ Act I · Day 3 ──────────────────┐                              │
│                          │ Big Sal's Back Office arrives   │                              │
│                          └─────────────────────────────────┘                              │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

### Walk the beat

If the board has only `walkBeat`, the list is empty and the action rail has one 200×48 px Walk the beat button. Use short text “No open leads. Off duty used.” The resulting intro uses (24,84,1392,716) stage with an inset title slip (64,570,560,168). Print “On the beat” and the actual case once `encounterStarted` fires. A street case gets no different combat rules or rewards screen. Cut after 240 ms or within the action budget.

```text
┌ Act I · Day 8         HP and gold carried                                                  ┐
│                  [Harrow street plate and light through a doorway]                        │
│   On the beat                                                                              │
│   [Name of the rolled street case]                                                         │
│   Turn 1 · Heat [value]                                                       [Skip]       │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

### Cold open, boss and act transition

Cold open uses a 1392×716 scene plate (24,84), name slip (64,528,680,168), and Skip in the standard right command spot. At first start add an optional caption from the story opener while the plate appears, and never require a click to finish a timer. Use 520 ms before the first hand, then follow `encounterStart` if logged. For initial `newRun`, the returned state is already inside its first encounter, so cut from caption into `observe` and its projected view. If it has already resolved, show its actual screen. Later acts can use an authored wordless scene beat at a specified trigger (§10). Keep supernatural imagery out until the Act 3 reveal. (Rules 95, 105, 107, 141, 150. Story §§5–6.)

```text
┌ The Pruitt Girl · Day 1 ─────────────────────────────────────────────────────────────────┐
│                        [Ink doorway and lamp. Augie at the threshold.]                    │
│   HARROW, 1931                                                                            │
│   Somebody's Been in Her Room                                                             │
│   Heat on turn 5                                                              [Skip]      │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

Boss intro uses the same rectangle, 480 ms in the action budget, with actual case-variant name and the boss's real name or cast. Load NPCs with exact case assets if available. A prior flag is communicated through a visible effect or label, e.g. Hesitate if the Ragman has it. Any explanation of how that outcome came about needs authored public text (rule 105). The boss track stays under the stage. Fill the last goal and show the logged reward sequence.

```text
┌ The Pruitt Girl · Day 12 ────────────────────────────────────────────────────────────────┐
│                         [The Ragman's Loft, an overhead lamp]                            │
│   The Ledger Cage                                                                        │
│   The Ragman                                                                             │
│   Heat on turn 10                                                            [Skip]       │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

On a changed-act `day`, use a hard cut lasting 480 ms inside the budget. Switch palette atomically at the cut. Drop the last act's slips in their logged order before applying the new calendar. Carry only exact run stats. No transition plate follows the final act. (Rules 97–98, 101–102, 109, 145, 158.)

```text
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│                      [The Cut, timber shoring under a red work lamp]                     │
│                                                                                           │
│                      Act II                                                               │
│                      Dry Work                                                             │
│                      Day 1 · HP from the last receipt                                    │
│                                                                               [Skip]      │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

### Title and run start

Title uses full-bleed city plate (0,0,1440,900), paper title panel (64,128,544,496), 54 px title, 16 px product mark and stacked 288×48 px buttons at x=88 from y=356. Show Continue only for a compatible save. A completed run opens its record or Room 9. A New run begins at setup. Audio starts on first direct gesture. Leaving settings/re-entering title does not reset unlock.

```text
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│      HYPERDRAFT YARD                        [Window above Cable Street]                    │
│      Four Dollars                                                                         │
│      Harrow, 1931                                                                          │
│                                                                                           │
│      [Continue]                                                                           │
│      [New run]                                                                            │
│      [Manual]                                                                             │
│      [Settings]                                                                           │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

Setup card (400,148,640,604). Default Regular. Show Regular and Hard in 552×64 px native radio rows. Put detailed differences in the manual via links to rules 130–137. Difficulty locks at Begin. Advanced opens a uint32 seed input (0–4294967295, integer decimal) and named choice of already public Act 1 cold opens for a reproducible start. Normal Begin generates the seed with browser crypto outside core and supplies the stored `Profile` to `newRun`. The core chooses an unseen cold open first, then rotates by `runsPlayed`. In Advanced choose a named variant to pass as `RunSetup.coldOpen`. That takes precedence over `Profile`. Show the explicit variant or documented first listed default in the replay run record. Seed-only simulation can use the core's rule 161 roll. Restart after death creates a new seed by default. First-run rules and current seed never alter engine values. (Rules 99, 129–130, 150, 161. Owner, BRIEF §5 on difficulty and full restart.)

```text
                      ┌ Start a run ─────────────────────────────────┐
                      │ (•) Regular                                 │
                      │ ( ) Hard           [Difficulty rules]      │
                      │                                             │
                      │ ▸ Seed and opening                          │
                      │                                             │
                      │ [Back]                          [Begin]     │
                      └─────────────────────────────────────────────┘
```

### Room 9

Stage (24,84,1392,524), dialogue footer (244,626,952,146), action bar (24,812,1392,64). One panel with a single overhead bulb, ink and paper, scene focus on Strand/desk. Use static text cut per line, manual Next line and full transcript, with 120 ms between panel cuts and no automatic unread dialogue. Skip scene records it seen. A hint uses an actual public fact recorded in the preceding run or its authored generic fallback, one per act reached. Mark the cold open seen when its intro shows. Use dialogue from Story §12, with data gating of later reveals. The extended client profile tracks completed runs, deepest act reached per run, seen scenes and public hints. Apply core `profileAfterRun` once per run ID when `runEnded` commits to update `runsPlayed` and `coldOpensSeen`. On each loss add newly eligible scenes to a pending list. Show one scene before the next run. Use the order below if several are waiting. Keep the rest pending for a subsequent loss. If the list is empty, use the generic recount. Use the win coda when appropriate. Room 9 and Tuesday's tallies change the fiction. All mechanics come from a new run. (Rules 99, 150. Owner, BRIEF §5. Story §12.)

```text
┌ Room 9 ──────────────────────────────────────────────────────────────────────────────────┐
│                                 [Bulb, desk, Strand]                                     │
│                                                                                           │
│                                                                                           │
│      STRAND                                                                               │
│      “You're drinking my coffee. Again, from the four dollars.”                           │
│ [Title]                   [Transcript]                         [Skip scene] [Next line] │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

| Priority | Room 9 scene | Eligibility from the public record |
|---:|---|---|
| 1 | Stop Telling It With the Mayor In It | Third or later death, with Mayor Hale already seen on a played stage |
| 2 | You Told It Different | First death in Act III |
| 3 | Another Dollar | First death in Act II |
| 4 | Toe Tag | Second death in Act I |
| 5 | From the Top | First death |
| Win | The file goes into the library | Full campaign victory, with the count of completed tellings |

For the one-act build the win branch files the Act I case report and uses its matching stage plate. Defer the library and the chalk closing image to full campaign victory. Persist an eligible scene ID before playback and mark it seen when the player reaches the last line or uses Skip. Returning to the title in mid-scene preserves the checkpoint. Tuesday's tally uses the count of recorded deaths. Do not increment it for practice or save restoration. [Story §12](../bible/02-story.md#12-between-runs-room-9)

### End of a run

Public record (400,156,640,568). Title plus outcome, last case, act/day, difficulty, cases closed, seed and named opening under Details. Runtime statistics come from committed actions/events. They never gate victory. For loss focus Room 9 by default and show the final public cause if known. For victory focus the coda button once the last reward is settled. Show “Act I complete” in the present build, and a story-provided final title in the full game. Preserve a readonly result until a new run begins. (Rules 39, 69, 99, 102, 150.)

```text
                ┌ Telling ended ──────────────────────────────────┐
                │ Act I · Day 6 · Regular                         │
                │ Last case  Down in the Wine Cellar              │
                │ Lost  ·  HP 0/70                                │
                │ ▸ Run details                                   │
                │ [Title]                           [Room 9]      │
                └─────────────────────────────────────────────────┘
```

```text
                ┌ Act I complete ────────────────────────────────┐
                │ The Pruitt Girl                                 │
                │ Act I · Day 12 · Regular                        │
                │ Last case  The Ledger Cage                      │
                │ ▸ Run details                                   │
                │ [Title]                           [Room 9]      │
                └─────────────────────────────────────────────────┘
```

### Reading, settings and save behaviour

The shared drawer shows a 48 px sticky header and 48 px rows. Deck groups duplicate base/upgraded copies by name in its list only. An explicit copies tab shows each uid separately for Study/removal. Filter by five symbol labels, Wild, and card type. Relics show order acquired, full engine text and any known thumbnail. Habits use rendered card text and play order. On Manual open a 744×632 reading dialog with Controls, Rules, Examples and Open wiki. Its static link is relative to the game's base URL: `wiki/index.html`. The wine cellar link is `wiki/examples/wine-cellar.html`. Preserve browser back and run focus. Keep the game itself spoiler-gated by current public act and the wiki's authored spoiler fold.

```text
┌ [Current run remains in place] ──────────────────────────────────────────────────────────┐
│                                                       ┌ Deck · 14  [Close] ─────────────┐ │
│                                                       │ Search                         │ │
│                                                       │ Symbols / Type                 │ │
│                                                       │ > Jab × 2                      │ │
│                                                       │   Case File                    │ │
│                                                       │   ...                          │ │
│                                                       │ Full face                      │ │
└───────────────────────────────────────────────────────┴────────────────────────────────┴─┘
```

```text
                    ┌ Settings / Manual ─────────────────────────────┐
                    │ Settings  Playback, motion, master and buses   │
                    │ Manual    Controls, Rules, Examples, Open wiki  │
                    │ Open one dialog at a time                       │
                    │ [Title if applicable]                  [Close]  │
                    └────────────────────────────────────────────────┘
```

Settings uses (348,128,744,632), 48 px rows with Master, Music, Ambience, Effects and Interface sliders, mute, Normal/Fast/Instant and system/reduced/full motion choice. Respect system reduced motion by default. Save options immediately. Offer a single local continue slot keyed by game and schema. Persist an envelope of committed JSON `GameState`, `schema`, `contentHash`, revision and profile with no presented animation state. Use one synchronous storage write for a commit. Validate restored data before `observe`. Keep input live if storage refuses a write and display “Progress will stay on this tab.” If version/hash is incompatible, keep one previous envelope until the player confirms reset or exports the old record. Prevent concurrent editing of the same slot using an origin lock when supported. With multiple tabs and no lock, detect another revision with storage events, stop writes in the stale tab and offer Continue from the newer save. Marks and target selection reset on resume. Pending choices and all data-affecting decisions are already committed and restore exactly. Worked examples never write this slot. (Part 3 §2, deterministic saves and rule 129.)

## 7. Tokens for skin A

Art can change through the theme manifest. Geometry and motion use named tokens. Content owns words, rules and commitments. Theme is selected at build/start, and the active act picks one spot value. The noir chrome begins at Title. The HYPERDRAFT lab frame can contain or link to Title and has its own branding tokens.

| Token | A value | Use |
|---|---|---|
| `color.ink`, `color.paper` | `#0F0D0C`, `#EFE4CB` | Base pair for stage art and DOM |
| `color.canvas`, `color.sheet`, `color.sheetText` | ink, paper, ink | Backplate, readable sheets and cards |
| `color.overlay`, `color.onOverlay` | ink, paper | Stage labels and rail |
| `color.accent` | Act I `#E8931C`; Act II `#A3161A`; Act III `#8FC43A` | Selected surface and marked emphasis |
| `color.onAccent` | ink in I and III, paper in II | Text on large spot fields |
| `color.smallOnInk`, `color.smallOnPaper` | paper, ink | Icons, captions and numbers |
| `color.eliteMark` | current accent on paper. Solid label ink on paper | Red-pencil meaning uses slash and “Elite”. In Act I render the mark amber |
| `color.focusDark`, `color.focusLight` | paper, ink | 2 px outline with 2 px offset. Two opposing outline bands over art |
| `color.scrim`, `texture.ui`, `texture.stage` | solid ink. None. None | Cover only inactive dialog regions, no tint on text or figures |
| `space` | 4, 8, 12, 16, 24, 32, 48 px | Gaps, paper margins, gutter and hit areas |
| `stroke.rule`, `stroke.focus`, `stroke.stamp` | 1, 2, 3 px | Dividers, selected states and case closure |
| `radius.sheet`, `radius.card`, `radius.chip` | 0, 2, 0 px | Paper edge, card corner, rectangular tags |
| `stroke.preview` | 2 px ink/paper outline, dash 4 px on/3 off | Ghost placements and spend pool tether |
| `type.display` | Instrument Serif regular; 54/56 title, 32/36 screen, 24/28 stage | Names and act/scene titles |
| `type.body` | Instrument Sans 400/600; 20/30 prose, 16/22 rules, 14/18 summaries | Readable labels and core text |
| `type.numeric` | IBM Plex Mono 500, tabular; 18/22 prominent, 14/18 compact | HP, energy, costs, spend and calendar |
| `type.focus` | 16/22 Instrument Sans semibold | Focus clues and control labels; 14/18 in ten-card controls |
| `size.hit` | 44 px minimum, 48 px for major commands | Buttons, gaps, tabs, action row |
| `motion.cut`, `motion.tap`, `motion.shift`, `motion.panel` | 0, 56, 120, 240 ms | Hard pose swap, counters, short translations, scene cuts |
| `motion.arrive`, `motion.travel`, `motion.breath` | 136, 480, 2600 ms | Enemy entrance, act cut, idle |
| `motion.easeOut`, `motion.easeInOut`, `motion.snap` | `cubic-bezier(.16,1,.3,1)`, `cubic-bezier(.65,0,.35,1)`, `steps(1,end)` | Landing, recovery, stamp/pose swap |
| `layer.stage`, `layer.actor`, `layer.stageEffect` | 0, 1, 2 within Pixi | Plate/props, feet-sorted cutouts, ink effects |
| `layer.live`, `layer.forecast`, `layer.transit` | 10, 20, 30 in DOM | Core labels, ghost overlays, inert animation/transition layer |
| `layer.inspect`, `layer.dialog`, `layer.announce` | 40, 50, 60 in DOM | Reading panel, modal controls, short visible status/busy cues |
| `audio.asset.music`, `audio.asset.ambience` | −18 LUFS integrated, −2 dBTP | Offline track normalization |
| `audio.asset.effect`, `audio.asset.ui` | −10 dBFS sample peak, −16 dBFS sample peak | Offline float-normalized short patches |
| `audio.gain.master`, `audio.gain.music`, `audio.gain.ambience`, `audio.gain.effects`, `audio.gain.ui` | −3, −6, −15, 0, −4 dB | Default bus trims |
| `audio.master.ceiling` | −1 dBTP | Master limiter with 5 ms lookahead and 80 ms release |
| `audio.duck.music` | −7 dB; 30 ms down/300 ms up exponential time constants | Case Closed or boss entrance. Audio independent of game state |
| `audio.music.transition` | 700 ms gain crossfade | Track changes only, no visual crossfade |
| `audio.slider` | mute at zero, −40 dB to default bus trim across other positions | Keep native iOS mute in default ambient session |

Packet A's blood red is only about 2.5:1 against ink. Put it on broad surfaces or paper. Set all small marks on ink in paper, and show a check, shape or word for every meaningful accent. Paper against red works for control text. Use flat inks, hard shadows and one overhead lamp. Keep UI entirely flat, no translucent shader or texture over text, no fade between poses, and no mixed-act plates visible at once. At actor centres keep a flat lit wall stripe so ink bodies separate even in a crowded row. Sample alley has a bright middle but dark sides, so put a 150 px tall paper wall band behind any flank slot whose sampled backdrop is dark (110 px compact). Cut that band into the stage as architecture. Preserve top-third lamps and sign silhouettes. Remove the ambient layer under text and for reduced motion. [Packet A](../style/packet-A.md) · [Probe](../style/PROBE.md)

Load font WOFF2 from the static bundle under `assets/fonts/`: `instrument-serif-regular.woff2`, `instrument-sans-regular.woff2`, `instrument-sans-semibold.woff2`, `ibm-plex-mono-medium.woff2`. Include the OFL licenses from the font packages. Preload Instrument Sans regular and use `font-display: swap`. Use Georgia, system-ui and monospace fallbacks for display, body and numeric. Recompute overflow on `document.fonts.ready`. Fonts and mock text are unrelated. Browser telemetry and rules content should work without a remote font request.

### What each card looks like

Use a cream index-slip frame with black hairlines. Use a 28 px cost tab and align the card's five rows to the table below. Full inspector has a 112 px illustration, flexible rules body and footer. Test visible overflow and reading focus on the 113-character Clear Your Head base face and 141-character Bellboy's Tip relic. Long offer names such as “The School on Cable Street” wrap to at least two lines in the board index. At minimum hand width put the cost beside a wrap-safe heading, pack the type mark with the cost, and open complete effect text from the reading body. Art carries recognition locally and never displaces an action. Use the full card names in inspector and keyboard labels.

| Face mode | Vertical rows within its hand card | Overflow |
|---|---|---|
| Desktop, 176–224 px width | Header 38, art 42, body 52, symbols 28, controls 44 px = 204 | Three short body lines at 14/17. Open full face when body wraps farther. |
| Desktop, 132–175 px width | Header 52, art 30, body 50, symbols 28, controls 44 px = 204 | Name wraps to three 16 px lines. No overlap in action row. |
| Compact, 116–176 px width | Header 38, art 38, body 44, symbols 28, controls 44 px = 192 | Full face on demand. |
| Compact, 92–115 px width | Header 54, art 26, body 40, symbols 28, controls 44 px = 192 | Effect preview two lines or a Read prompt. Controls 44+4+44 px at 92 width. |

Attack mark is a diagonally cut top corner, Skill is a straight rule, Habit is a double rule that matches the in-play rack, Junk has two crossed strokes in its cost tab. Add full type word any place it fits. No effect relies on a frame alone. Spent: and play text stay in engine order. In the full inspector, style the actual “Spent:” label as a paragraph start where the engine supplied it. Both/Pocket/Exhaust labels belong to the associated face, using content keywords and printed text. The temporary or act-long cutoff comes from the engine's printed Junk line or lifetime metadata. Upgraded cards keep the same illustration and gain a “+” mark beside the updated face. Show rarity as a small word in the expanded reward or Fence face when it explains price.

Give high-frequency faces distinctive subjects. Keep the art crop invariant within a card ID so the eye can spot a duplicate before reading it. Build code silhouettes on a 64×32 coordinate grid. Extend the motif set by ID as the catalog expands. Generic family fallback uses the first significant mechanical motif and a deliberately varied scene crop. A lone large pip is unsuitable for cards sharing a symbol.

| Face or family | Placeholder subject and gesture | Reason it reads |
|---|---|---|
| Jab / Haymaker / Flurry | White taped knuckles side-on / locked Haymaker art and wide arm / three cropped fist positions across the frame | One close hit, heavy wind-up and repeated blows have different silhouettes. Damage and hit count still come from the engine. |
| Duck / Iron Jaw | Hat dropping below a coat sleeve / face under a hard jaw shadow | Block reads as defence. The Grit payoff has a different face. |
| Snoop / Canvass / Paper Trail | Match near a hinge / repeated door outlines and one open plaque / tabs of a receipt stack | All are lens tools with distinct study/draw relationships. Scry uses slot motion. |
| Shot of Rye / Black Coffee | Locked rye crop / ink coffee cup seen overhead | One supplies energy and Drunk, the other clears Drunk and draws. Use the Drink rig only when the card actually triggers it. |
| Sweet Talk / Bluff | Two offset profiles / palm interrupting a speech line | Targeted status and a cut-to-Hesitate have distinct feedback. |
| Case File / Cross-Reference | Open folder top edge / overlapping index dividers | Draw and symbol variety can be recognised across repeated turns. |
| Con Artist / Rainy Day Fund | Two face halves separated by a doorjamb / folded notes beneath a lamp | Persistent trigger sources remain recognisable in the Habit rack. |
| Gumshoe / Ahead of the Story | Shoe heel and a doorstep / open casement with a forward tab | Distinctive mixed-suit work; Ahead of the Story changes the front-window control. |
| Bruise / Hangover / Chalked Palm | Tape roll / empty tilted glass / white chalk on black hand | All Junk still read the same rules affordance. |

Draw symbol glyphs on a 24×24 vector grid with 2 px minimum strokes: angled heel and toe for boot. Circle with offset handle for lens. Two meeting lip curves for lips. Ring and toothed shaft for key. Spine and two pages for book. Open diamond with four short ticks for wild. Each uses the same geometry on face, lead hints, step goals and the receipt. Use 18 px hand glyphs, 20 px step and 24 px detail. Progress uses 12 px squares plus numerator. A shield is a tapered outline with top bar; Grit a stepped notch, Exposed an open bracket, Shaken two misaligned dashes, Bleeding a single paper drop. Use readable text in any detail and accessible names. No red wound art. Symbol marks identify their position and eligible uses.

### Asset catalog

Generate the manifest from released `GameContent` and authored story catalog IDs. Client loads one catalog per skin. A row uses a stable `key`, `kind`, `contentId`, `skin`, `file`, `fallbackFile`, `fallbackDrawing`, `anchor` (pixel point in normalized image), `logicalSize`, `facing`, `crop`, `spotMode`, and a provenance/QC sidecar. Build status derives from files on disk and decode/approval. No CSS selectors contain art filenames. UI asks for a key and role. Only compatible approved images go into the shipped manifest.

| Key scheme | Preferred shipped file relative to `assets/noir/A/` | A stand-in or fallback |
|---|---|---|
| `actor/player/augie/<pose>` | `actor/player/augie/<pose>.webp` | Locked `detective_idle.png`, `detective_punch.png`, `detective_examine.png`. Draw flask/hurt/key/book pose if unavailable |
| `actor/enemy/<enemyId>/<pose>` | `actor/enemy/<enemyId>/<pose>.webp` | Locked `hoodlum_idle.png` and `hoodlum_attack.png` for a suitable bruiser. Locked `cultist_idle.png`/`summoned_idle.png` only in Act III. Use rat, Butler, distinct elite and Ragman silhouette families until their assets land. |
| `portrait/cast/<castSlug>` | `portrait/cast/<castSlug>.webp` | Code-drawn bust by known cast entry. Same uid/pattern even with enemy portrait fallback |
| `scene/<caseId>/plate` | `scene/<caseId>/plate.webp` | `bg_alley.png` for appropriate streets, `bg_lodge.png` for Act III. Code-drawn setting silhouette from district in other scenes. |
| `district/<districtId>/plate` | `district/<districtId>/plate.webp` | Code lamps/back walls by location in Story §3 |
| `card/<cardId>/art` | `card/<cardId>/art.webp` | Locked `card_haymaker.png` and `card_rye.png` for their faces, catalog motif drawing otherwise |
| `relic/<relicId>/art` | `relic/<relicId>/art.webp` | Code prop silhouette for catalog role |
| `story/<panelId>/plate` | `story/<panelId>/plate.webp` | Code door/bulb/desk or mirror silhouette. Act-specific gating |
| `audio/<cueOrTrack>/<variant>` | `audio/<cueOrTrack>/<variant>.wav` for cues, `.webm` or `.m4a` for tracks | Silence on fetch/decode failure. Retain identical visual outcomes |

Use approved production file first, then the palette-locked A sprite or plate named above, then matching raw A sprite processed through the same lock if a locked copy is absent, then code drawing. A missing pose can use the catalog-approved idle transform when the silhouette still reads. For a new image simply replace its preferred catalog filename and rebuild the manifest/anchors from disk. Keep the key. Crop sprite to alpha bounds, use uniform pixel scale per character from idle head/hat width, measure each pose's head to correct drift and align feet. Default idle design height 144 px desktop, 96 px compact, rats 52/38 px, Ragman up to 170/108 px with intent row never occluded. Large sprite slots crop to stage only, and targets stay in DOM. Cap stage pixel ratio to 2, max scale with CSS, load plate and current actor atlas during title/board, decode before a pose cut if available. Fall back immediately on WebGL loss to the same stage rect with CSS background and DOM silhouettes or static images. Never wait on rendering or asset fetch to return input. [Art pipeline](../../research/art-pipeline.md) · [Local art lessons](../../research/art-lessons-local.md)

Music starts once a title/control gesture resumes Web Audio. Title: Once In a While. Board/Study/Rest: Stay Around. Act I stage: Moil (trim 1750 ms lead). Fence: Drunken Saloon after normalization and seam check. Act II: Passenger. Act III: Dark Ambient Drone low under When the Shadows Gather for boss. Idle stage in Acts I–II can mix a seeded rain/air bed quiet enough for cues. Cap at the ambience bus. Use long tracks through MediaElementAudioSourceNode. Loop files under 45 s can use decoded buffers with manifest sample-exact points. Pick WebM/Opus via `canPlayType` with AAC fallback. Validate license, sample integrity, loudness, true peak, loop point and quiet cues on Chromium/Safari. Build manifest with original file, author, CC0 evidence URL, checked date, trim and measured levels. These choices encode the owner's synthesized effects/CC0 music requirement. [Owner, BRIEF §5](../../BRIEF.md#5-owners-answers-2026-12-02) · [Audio shortlist](../../research/audio.md)

## 8. First-time teaching

Every first-run clue appears next to the control it describes. The shell can remember whether the short cues were seen. It issues no play, follow, or difficulty action for the player. The marked set and forecast remain full-strength controls on later runs. Mechanic explanations come from engine-rendered text or the numbered wiki rules. UI copy names the control and what to inspect. [Brand](../../../design/brand.md) · [Owner's manual and wiki brief](../../BRIEF.md#17-a-manual-and-a-wiki-for-every-game-owner-2026-12-02)

| Mechanic | First opportunity | Later | On request |
|---|---|---|---|
| Play and spend | First hand titles “Play” / “Spend” and one 16 px line above hand, “Play the effect. Mark symbols to spend.” Spend mark lights the receipt. First turn with marks shows the projected fills and loss count without clicking a modal. | Drop helper line after one accepted End turn. Same controls stay. | Full timing in rules 7–10, 15–16 and 21–29. Point to Shot of Rye in the cellar. |
| Case | Show a “Current” tag on first step, read original goal and mark empty cells. When symbols cross a filled step, animate the next placement in order. When marking closes, show the cue before committing. | Optional and rival blocks appear only in cases with them. First Rewrite retains original location. | Rules 30–45 and 60–62, plus the Ashworth example. |
| Enemy and Scene intents | One clear heading per actor, “Scene” above room effect, “Incoming” and “After Block” visible before any decision. Under first after-Block value, “If you end the turn now.” | Same labels. First Stalling shows its actual engine line. Keep qualification under hidden intents. | Rules 46–55 and 153–155. |
| Drink | Shot of Rye already has engine Drink text. At first hover/inspect, give its pending comparison of energy and Drunk. First preview that reduces spend count uses both before/after values next to Drunk. | No warning based on count alone. Show changed spend cost when real. | Rules 80–84 and the drinking worked example. |
| Scry and window | Empty Window rail shows “Next drawn” with no face. First scry shows revealed face and gap buttons where known cards will go. Focus the first gap and label it “First in window.” Use no separate tutorial overlay. | Same gap chooser including last gap and Discard, more count(s) and front highlight. | Rules 85–90 and Scry and the window example. |
| Pairs | First pair flashes a join once, then both cards have staple marks with “Paired” in their title. First inspection opens the printed Paired Face, if one applies, and link to the rule. | Keep staple without repeating callout. Pocket stays stapled while retained. | Rules 91–94 and 157 with worked example. |
| Leads going cold | First board always shows deadline and exact cold text in the selected reading pane. A first Last day is an inline word next to the deadline. Actual expiry puts a crossed slip in the log with the real consequence. | Calendar and notices persist, no repeat prompt. | Rules 112–122 and 147–149. |

Manual links to the generated wiki and the executable practice. The first item “Down in the Wine Cellar” opens either the static example page or a separate encounter using `buildExampleState(noir, wineCellarExample.setup)`. The example's scripted actions and checks power an optional “Replay next move” button. That button uses the same legal control path and animation as manual play. Offer two clearly labelled modes in Manual. “Replay” starts from the unchanged example and exposes only its next scripted move or Replay next move. Validate the script with `runExample`, resolve any example labels to the current unit/card uids and use normal controls. “Try it” starts from the same opening with future path-dependent overrides removed before the first player decision. For the cellar use `buildExampleState(noir, { ...wineCellarExample.setup, shuffles: wineCellarExample.setup.shuffles.slice(0, 1), picks: [] })` and use its real shown Scene intent. The later forced shuffles require the scripted discard contents, so ending two turns without the script on the original example throws. Free practice uses normal future rolls and can safely play Snoop immediately to learn the window. Reset rebuilds the selected mode. The checked replay uses Jab and Rough Up, spends Shot + Snoop, then builds toward the turn-three close. Room 9 and the real profile ignore every example result. Serve any additional run-level wiki examples through the same separate session if the core build includes them. [Wine cellar example](../../../../yard/packages/content-noir/src/examples/wine-cellar.ts) · [Mechanics §7](../bible/01-mechanics.md#7-playtest-down-in-the-wine-cellar)

Unasked UI presents no tutorial modal, automatic “best move” arrow, scripted move, build advice, strategy grade or forced practice. Use “Manual” and “Read” without notifications about unopened pages. The owner asked that the wiki show rules and behaviour, with exact fixed patterns and clear approximate odds (BRIEF §1.7). Link the generated pages instead of duplicating those numbers and explanations in the client.

## 9. The ten likeliest failures

Ranked by whether they invalidate a plan, then how often a player sees them. Script browser tests through actual DOM controls and assert the settled public observation and displayed values against the core. Capture a screenshot at each named breakpoint with fonts loaded, and a trace of available actions and public event order. Keep test-only seed/fixture loading outside the player build. A model player uses the accessible UI and the public wiki. It can use any on-screen legal control and never needs internal GameState, raw events or a hidden action dispatcher. [Build and evals §4](../bible/03-build-and-evals.md#4-the-evals)

| Rank | Player sees | Catch before handoff | Guard |
|---:|---|---|---|
| 1 | Rye marked for lips is played, or a marked card still takes two jobs after Play. | Browser replay of seed 1, Shot of Rye + Case File. Assert two steps, Drunk 0, energy/HP as core returns. Mark, cancel targeting, play to consume mark, double-tap control. Test Both and V18 Spent: edge. | Separate labelled activation areas, `aria-pressed`, exact `ActionKey`, revision and busy lock. |
| 2 | Preview promises symbols or survival HP that the real turn changes. | For each fixture enumerate legal spends and both priorities. Compare public receipt values to committed prefix for Hunch, Floor, multiple losses, Rewrite, V15/V18–22, Pocket, and early close. Include Pairs, V33, the play-cap state and hidden intent changes. | Preview actual `step` log, disclose prefix boundaries, separate actual progress and outline, log-derived ground truth. |
| 3 | Case closes but an enemy still attacks, or a multi-hit Swings animation crosses a defeat and lands again. | Golden event sequence from seed 1 turn 3 and a Defeat-step close on hit 1. Assert no new combat action, damage label, or enemy turn after the close. Cover nested optional on-fill, flee and `sceneAct`. | Play the log's real child sequence, no synthetic follow-up, freeze stage only after live fold clears. |
| 4 | A skipped or fast turn strands the player, flashes a future value, or opens the wrong screen after refresh. | Run same fixture at Normal, Fast, Instant, reduced motion and with a skip injected at every leaf boundary. Deep-compare folds and public observations. Reload during scry, boss relic, day and Fence. Send repeated Enter and multi-pointer presses during replay. | Single revision/transaction, exact ordered fold, persistent accepted state, cancelled timers, atomic focus handoff. |
| 5 | Scene, Stalling or hidden threats are misread as safe. | Cases with no enemies and damage, an enemy dying to Bleeding before acting, lethal Stalling past Block, a six-rat summon cap, Hesitate, Smoked Glasses and Stalling on the 12th Heat turn with enemies present (rule 159). Compare exact `incoming` and text against observe after each play, and assert absence of hidden identities in DOM and preview. | Persistent Scene, stacked before/after labels, partial forecast qualifier, visibility-aware preview. |
| 6 | Scry reorders cards wrong or steals the choice when a face is touched. | Play Snoop in the cellar. Place first/middle/last, discard, then scry again. Verify visible ordering, actual next drawn, one activation per gap. Include a partial scry, empty unseen, handFull, topdeck order and Done choosing. | Real insertion buttons matching `at`, one paused answer at a time, separate read/commit targets, current focus by uid/index. |
| 7 | Hand crowding hides the differences between cards or makes the final enemy unreachable by touch. | At both target sizes take screenshots of the real seed/maximum layouts and the combined fixture. Assert 44 px action targets, ordered tabs, no cropped requirement without a Read control, all ten card names inspectable. Screenshot Haymaker, Duck, Snoop, Rye, Con Artist and same-symbol faces in every skin. Run baseline 200% browser text zoom and screen-reader smoke test. | Preserve control width, reduce art first, shaped permanent labels, distinctive crops, dedicated DOM target row. |
| 8 | The board conceals the last opportunity, misstates a sour or silently chooses a split route. | Replay a day when expiration and board-cap displacement both happen. Verify same-day action on `lastDay`, V32 lifespan shift, sour reward and follow-through, a closed route, day 10 Hard forced elite, day 11 forced midpoint, exhausted board and Walk the beat. | Exact deadline and `legal`, explicit route buttons, ordered lead events and attributable log. |
| 9 | A purchase, upgrade or relic behaves differently from its face, or the player loses their run to refresh. | Take a card and a boss relic (including drawbacks), shop with price equal to coins, attempt unaffordable buy and Hangover removal, close Study with an upgrade, Rest at max HP. Run both seed variants and resumed saved pending reward. Verify all prices and verbatim effect strings, no duplicate writes or grants. | Core-printed faces, stable offer slots, use actual economics, persist one accepted state, compatible schema/hash. |
| 10 | The stage or sound makes a long run tiring or hides the game on tablets. | Visual snapshots of all common poses against light/dark stage crops in each act. Compare colour token/contrast and no overlapping hit zones. Measure input to receipt paint at p95 ≤50 ms on target tablet, 95% of animated frames ≤20 ms during six-enemy turns, audio true peak ≤−1 dBTP in a hit/stamp stress mix. Simulate missing asset, blocked autoplay and WebGL loss. | Hard ink poses, solid readable plaques, duration and voice caps, Fast/Instant, reduced movement, static fallback. |

Before owner review, use at least three independent newcomers and three expert browser agents across a fixed paired seed set, with identical content, same scripted cold-open variants and both layouts represented. Newcomers can read the wiki. Experts get the strategy notes for the same content. Score time to first valid Play/Spend/End turn, attempts blocked by UI, unintentional actions after skip, share of turns using the receipt, and decision time by screen. The browser test gate is **zero unresolved legal-action dead ends and zero confirmed text/behaviour discrepancies**. Record wins, turns, HP attrition and lead choices. Use the owner's Regular newcomer target of about 25%, expert target on Hard about 25%, and the brief's Regular expert design target of at least 75% on a full balance seed pool. Use the six browser agents for discovery and interaction checks. Measure browser interactions and core outcomes separately so readiness doesn't depend on the owner spending a run debugging presentation. [Owner, BRIEF §§1.5, 5](../../BRIEF.md)

## 10. Data gaps

These are proposed inputs and event amendments. Existing settled prompts and core fields stay the source of truth. An event change is only needed if the existing log can't expose the public value at the required point. New data is public by construction. The stage never reads future/shuffled identities from `View.encounter.unseen`. The examples below use existing branded ID types. Full implementation can ship with the fallbacks indicated.

| Gap | Proposed field/event and exact type shape | Client behaviour if absent |
|---|---|---|
| Preview visibility. `step` can include unrevealed cards, hidden intents, future rolls or offer-dependent effects. Some private branches decide whether events occur at all. | Provide `previewStep(game, state, action): { readonly publicPrefix: readonly EventBlock[]; readonly stop: "complete" \| "unknownDraw" \| "unseenScry" \| "hiddenIntent" \| "privateRoll" \| "nextOffer" \| "nextDay" }` backed by the same interpreter. Mark the boundary **before** a private read, including branches with zero emitted leaves. Sanitise the prefix's block labels and omit hidden IDs. A previously known window card can be read publicly. | Limit UI to proven public prefixes. For unproven data show only printed effects and “More after draw” or “More on the enemy turn.” |
| Temporal metadata. Folded `View` has numbers and uids but has no active intent text, optional progress, timeline phase or dynamic card controls. `intent` can identify a hidden action. It also does not provide recalculated text when status/Heat changes. | Provide a public frame projection sampled at coherent boundaries with the event cursor. `type PublicReplayFrame = { readonly through: number; readonly phase: "setup" \| "player" \| "enemy" \| "result"; readonly encounter: Pick<EncounterView, "case" \| "heatTurn" \| "steps" \| "scene" \| "optional" \| "meter" \| "incoming" \| "stalling" \| "intentsHidden" \| "nextTurn" \| "nextPlayHasBoth" \| "bothSpends" \| "floorOff" \| "plays" \| "spendLimit" \| "energyCarry" \| "pending"> \| null; readonly enemyIntents: readonly { readonly uid: EnemyUid; readonly intent: IntentView \| null }[] }`. `through` is count of applied leaves. Emit only changed projection fields in production. Synthetic setup/result boundaries can carry null. Fold is still authoritative for numeric fields it owns. | Retain old metadata only while valid, apply existing `placed` and `stepFilled` to optional tracker, mask unresolved forecasts, sync exact printed fields at settlement. Render `rewritten.to` via core description functions. |
| Lasting player modifier. `spendLimit` event has delta/duration without live total, and passives or Drunk can change the total without that event. | Include `spendLimit: number` in coherent public frames as above. Optional additional denial detail for current cards: `HandCardView.playBlockedBy?: "junk" \| "energy" \| "noTarget" \| "drunkCap" \| "pending" \| "playCap"`. | Show `spendLimit` at each settled observation and clear excess marks immediately. Use the specific verified reason or generic “Unavailable this turn.” |
| Asset and motion attribution. Actor uids are absent on `EventBlock`, and `hit` names only the target. Two Ragpickers can have identical labels. Same gap for suspended play and silent new `newRun`. | `EventBlock.actor?: UnitRef \| { readonly unit: "scene" }`. `hit.source?: TriggerSource \| { readonly src: "card"; readonly card: CardUid } \| { readonly src: "scene" }` when publicly identified. Extend pending observation with `sourceCard?: CardUid` on each variant. Provide `newRunWithEvents(game, setup): { readonly state: GameState; readonly events: readonly EventBlock[]; readonly initialView: View }`. | Use UID from action for player Play, target reaction only for uncertain sources, first title cut into returned state. |
| Full art-time unit and card face metadata. `arrived.hp` gives arrival HP and `def` gives content definition. Future case tuning could spawn wounded. Newly exposed in-combat text may differ from deck face. | `arrived.maxHp: number`. For faces first made visible in `cardMoved`, or for `cardUpgraded` while shown, carry `face?: CardFaceView` with public event-time rendering. `CardView.lifetime?: CardLifetime` where needed. For Drink preview and actual animation use `GameEvent.drunk` with `source?: { readonly card: CardUid } \| { readonly enemy: EnemyUid } \| "scene" \| "turnStart"`. | Use current arrival hp as the numerator and show denominator once settled if unknown. For new faces show name/cost from known catalog, and settle exact combat effect after replay. |
| Compact goal view. `StepView.text` is rendered prose, `size` exposes only symbol count, and `survived` has no goal denominator. `placed` and `symbolsLost` lack per-symbol provenance. | `StepView.goals: readonly ({ readonly goal: "symbols"; readonly count: number; readonly accepts: readonly Sym[] } \| { readonly goal: "survive"; readonly turns: number } \| { readonly goal: "defeat"; readonly targetName: string })[]` using the same current step as printed text. For per-glyph trajectories add `placed.tokens?: readonly CardSymbol[]` (including wilds) and `symbolsLost.tokens?: readonly CardSymbol[]`. | Render printable goal text, show exact count and question in drawer. Animate count-only cells, no guessed consumed glyph or symbol-to-card path. |
| Board deadline, new lead text and route facts. Lead expiry changes can occur on relic without `leadArrived`. `lastDay` alone doesn't distinguish ordinary expiration from forced deadline or follow-up exemption. | `LeadView.deadline: { readonly kind: "expires" \| "required"; readonly day: number }`, `LeadView.followUp: boolean`, `LeadView.routeRewards?: readonly string[]`, `LeadView.routeRedPencil?: readonly boolean[]`, `LeadView.readsText?: readonly string[]` (public consequence copy). `leadDeadline` event `{ readonly e: "leadDeadline"; readonly lead: LeadId; readonly lastDay: number }`. Include public `LeadView` as optional `leadArrived.view`. | Use existing combined reward and cold text, legal route availability and board's settled deadlines. Use title from public content for arrived row and defer filled detail. |
| Run receipts and lifecycle. Last case/outcome/turn not in `RunView`. A resumed reward cannot recover the live receipt from `Observation`. | `RunView.lastEncounter: { readonly case: CaseId; readonly name: string; readonly result: "victory" \| "loss"; readonly turns: number } \| null`. `RewardView.origin?: { readonly case: CaseId; readonly tier: CaseTier; readonly hpRecovered: number; readonly goldGained: number; readonly relicsGained: readonly RelicId[]; readonly turns: number }`. `RunView.seedInfo?: { readonly seed: number; readonly coldOpen: CaseId }` expose for completed runs or explicit advanced starts only. | Persist last public case and committed reward receipt, setup metadata and run IDs in client envelope. Rehydrate a plain offer if transient history is missing. Rest deltas come from action context + heal event. |
| Story and bookend content. `FlagId` is a mechanical fact, without a public line or display timing. Room 9 scenes aren't in core content. | Authored client content `StoryPanel = { readonly id: string; readonly assetKey: string; readonly lines: readonly { readonly speaker: string; readonly text: string }[]; readonly minAct: ActNo; readonly when: "intro" \| "stepFilled" \| "bossIntro" \| "room9" \| "win"; readonly case?: CaseId; readonly step?: StepKey }`. For other conditional public cues add `{ readonly e: "storyBeat"; readonly panel: string }`. Room 9 selectors consume a persisted `{ readonly finished: readonly { readonly runId: string; readonly result: "won" \| "lost"; readonly actReached: ActNo; readonly coldOpen: CaseId }[]; readonly seen: readonly string[]; readonly seenColdOpens: readonly CaseId[] }` and public vignette conditions. | Build the first scene from Story §12. Show only authored flag responses the player is allowed to know. Wrap wordless reveal panels around actual log beats. |
| Free practice uses a different random contract from a scripted example. Later forced shuffles may reject a different discard set. | Add `buildExampleState(game, setup, opts?: { readonly mode: "scripted" \| "practice" }): GameState` for general reuse. Practice keeps intentional initial conditions and releases future forced outcomes before the first free move. | Build the cellar from the first stated shuffle only and seeded future rolls. Offer arbitrary moves in that mode. |
| Fence sale reason and affordability. Stock does not include base price, and affordability can mask card removal eligibility. | `FenceView.cards[].listPrice: number`, `FenceView.removable: readonly CardUid[]` for inspection eligibility separately from purchase. | Display recorded sale price and derive a Half price label only from known public content pricing. Show unaffordable removed service disabled, preserve exact legal keys. |

Existing static content can provide card keyword, act names, story title, rarity, enemy role and sprite/cue metadata by ID. Keep those lookups in the catalog or core rendering adapters. Deck survival, scry gap index, chosen spend set, session-local interaction marks, aggregate change receipts and all focus/view geometry are client derivations. No new simulation is needed.

## 11. Open questions

| Decision | Recommendation |
|---|---|
| Final skin and title | Adopt A provisionally and use “Four Dollars” as the title during browser playtests. Test the same six-enemy and one-enemy scenes under the final token/catalog selection. |
| Preview reach versus discovery | Ship a guaranteed public receipt for placements, Hunch, Floor, losses and closure. Use the bounded prefix contract for hidden intent, RNG or draw-dependent outcomes. Readers can choose how much detail to open. |
| Encounter audio colour | Start with one track on the Act I board and one on the stage. Keep synthesized Foley distinct and reserve stronger cues for closures and boss arrival. Listen to the CC0 choices against rules-heavy turns before choosing more. |
| Room 9 on repeat runs | Use one authored scene per eligible retelling and a skip to setup. Prioritise a first informative scene at the deepest act reached. Recheck the event trigger and branch ordering once Acts II and III are playable. |
| Elites in the board palette | Keep the word Elite and the slash pattern. Use current spot on paper. If owners insist on literal red pencil in Act I, treat it as a token change to packet A's one-spot rule and test cognitive value first. |
| Lead-day summary after reload or Fence expiry shift | Persist the player's last public receipt and add a typed deadline refresh event. This keeps day-to-day consequences reconstructible from the moment the action committed. |
| Campaign readiness | Gate the full-game ending, later case intros, scenes and music to the content manifest. Use the Act I ending/receipt now and keep longer campaign porting in data. Verify the Act III spoiler point when authored event hooks are available. |
