# T7 r1 p0: unit-2-fight

The fight unit of the slice. It builds the fight page, its layout and stage scene, the card face's head, and the
gesture table, to the architect's contract (`run/results/T7/r1/p0/architect.md`, the shape.tsx table).

## What was done

Files (all under `yard/games/pelagic/client/`):

- `cards.tsx`: `headOf(card, tier)`, `headOfFace(face)` (the one cast), `faceOf(c, uid)`, `upgradesOf(cardId, upgraded)`,
  as the contract names them. Also `pipsOf(cost)` (one colour a pip, for the skin's cost marks), `glyphOfCard`,
  `KIND_WORD`, `cardOfFace`, `printedFaceOf`. The head is read from the pack's data (`cardOf`, `faceAt`, `costOf` under
  the tuning), never from the words. A face's `cost` is null; the head carries the cost.
- `table.tsx`: `layoutOf(box, fall, foes, opts)` for both forms, and `sceneOf(m, box)` with figures by `FIG` id. The
  stage sits under the run bar's real height (bar.tsx `barHeight`). On a phone the controls stand in a rail at the
  right. Also the parts the frames unit should share so its facts match the page: `foeIntent`, `statusChips`,
  `followerChips`, `foePlate`, `heroPlate`, `presentedHand`, `layoutFor`, `backdropOf`.
- `fight.tsx`: `Fight` and `fightKeys`. It draws, from `mechOf(pageObs(m)).fall`: the floor in two rows; each
  follower's power and toughness (a part grown past the printed is ringed), damage, its order in the draft, New and
  Rested; each foe's plate and intent (strike number with Through, Beckon, Gape, Twice, At glow; a dark hunter's
  intent unread); guard lines and the kin's blocks as red lines; the fall and what was put down; the sources as
  colour tokens, the mana now and each colour's pool; the ink (its count and bill in the tooltip) and the Bite (its
  price); the outcome strip; END TURN (DONE in the spend step); the hand with its limit and its piles; the spend step
  (each card a mark, BACK); the scry a follower's join asks (Whisk), as a panel over the stage with a press for each
  answer. `data-thing` names a wiki page on every thing with a meaning (term ids from `content/terms.ts`).
- `gestures.tsx`: the gesture table. A shut ring's Eat is a drag of the follower onto the fall; its guard, a drag onto
  the strike's chip. With the ring open, both are presses.
- Tests: `test/fight.test.tsx` (11), `test/hand.test.tsx` (3, the template's rewritten), `test/aim.test.tsx` (6),
  `test/cards.test.tsx` (5). All 25 pass. tsc is clean on my files in both client configs.

What the tests hold, read from the pack and a dev seed (7), never fixed content:

- Every FallView, InkView and outcome number the page draws equals the module's, at desk and phone.
- Every legal action of a turn has its control where its gesture finds it: the fight's start, a follower joined, its
  ring open, food in the fall (an Eat by a drag), the hand past its limit, the spend step, a scry.
- Every part stands inside the box at every size of both grids. The tallest figure is past half the figure band
  (`screen.figure-size`). END TURN, ink and Bite and a hand card are at least a finger's size on a phone.
- What the outcome strip claims END TURN does to the hunter's and Maren's health is what the engine's step does.
- Every aimed card of the pool (nip, jet, grab, long_jet, read from the fall data's `aim`) is played by a drag and
  by a press then a press. While it is held every foe it can go to is ringed and no other. A kin card never goes to
  the hunter (LN2061c).
- Every card of the pool at both tiers has its head from the pack's data, one mark a pip, and its upgrades.
- No file of the unit has a context-menu handler (LN2064a).
- I mutated the ring outline and the fall's drop name to check the tests: each mutation failed them.

## For the integrator and the other units

- shape.tsx: `PgAction`'s client branch `{ t: "client" } & ClientKey` is `never` (both name `t`). The engine unit
  casts; gestures.tsx reads client keys from the key with `readKey`. Suggested: `{ t: "client"; key: ClientKey }`.
- shape.tsx `VALUE.foeHp`, `VALUE.grown`, `VALUE.sources`, `VALUE.bold` are not drawn. Foe health is the shell
  plate's `valueField.hp(FIG.foe(uid))` (`e<uid>.hp`). Grown and Bold are the foes' status chips. Drop them or say
  which to draw.
- frames: `facts.tsx` and `beats.tsx` still import the template's `HERO` and `enemyId` from table.tsx, which are
  gone. Use `FIG.hero` and `FIG.foe(uid)`. Until then, the client's frame tests fail at `facts.tsx` line 58. Build
  `facts.figures` from `foeIntent`, `statusChips` and `followerChips` so `screen.truth` compares like with like.
  `truth` must give `hero.hp` and `e<uid>.hp` for the outcome's claims, and `where` must give `card:<uid>` for the
  hand's "leaves" claims (the template's do).
- words: index.tsx should take `gestures` from gestures.tsx. Its inline gesture calls `endTurnKey` with the pack's raw
  legal list, which no longer finds END TURN. The words table's `kinds` keys are `follower`, `trick`, `source`.
- look: the skin's card cost slot draws `headOfFace(face).cost` with `pipsOf` (LN2052, LN2088).

## Open

- The phone's two-row floor is tight. At 712x300, far-row plates overlap the near row's figures. One row (most fights)
  is clear. It needs the composed screens, which units do not run.
- The page has not run in a browser in this unit (no `pnpm gfx`). Words at rest, covered controls, contrast and text
  size are reasoned, not measured. The first fight's text at rest is the bar's depth, END TURN and seven card names.

## Left

- Nothing of the unit's list is left unbuilt.
- The rival's hand (F1's deck foe) is a count in a tooltip, not drawn face up.

## Decisions

- The scry a follower's join asks is drawn on the fight page. Without it, playing Whisk stalls the turn.
- A shut ring's Eat and guard are made by a drag. With the ring open, they are presses.
- The outcome claims Maren's loss only when there is no Bite, no ink and nothing unknown. The hunter's loss is
  always claimed.
- Phone hand cards are 80 by 92, wider than a card's shape, to meet the shell's whole-card least (80).
- Toughness is drawn as the module's `now.toughness`. Damage is a separate red mark.
- A toggle the module will not change is drawn as its state with the reason in its tooltip, not a disabled button.
- A strike's guard chip stands left of its intent row, above the intent layer.
- A plain card's title has no tier word, so the hand's words at rest stay few.

Done: the unit's four files and four tests. Open: the two items above.
