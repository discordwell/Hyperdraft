# Pelagic T3, round 2: the screen looker

Seat: looker-screen, 2026-12-19. Lane: gameplay, head 3688d0b94. I change no code.

## What I read, and how

- The mechanic: `docs/yard/pelagic/mechanic/synthesis.md`, whole, with draft-2 where the synthesis keeps its sections
  (9.1, 11.4).
- The size grid: `SIZE_GRID` in `yard/harness/targets.ts`, five desk sizes from 1024x768 to 2560x1440. It holds no
  phone size. LN2009 asks for phones; that row is T7's.
- The screen. Pelagic has no client yet (`game.json` names none), so no page of the mechanic can be drawn. The screen
  read here is T6's kept look, which LN2057 (c) says the mechanic must be shown on: the composed screens in the
  graphics lane at `art-runs/yard-pelagic/final/lime-mat/screens/` (nine screens at 1024x768 and 2560x1440, with
  masks), made by `node games/pelagic/skin/render.ts` from `yard/`. I opened the six fights, the bosses and the Gang
  page at both sizes.
- What the screen reads through: `yard/packages/shell/src/game.ts` (CardFace, CardSlots), `ui/hand.ts`,
  `ui/plate/IntentChips.tsx`, `layout/screens.ts`; `yard/packages/core/src/mechanic.ts` (`observe`, `counts`,
  `CountDef`, `endTurn.forecast`), `core/src/plan.ts` (`endTurnPlan`); `docs/yard/harness/X4-contract.md`.
- A measure: every figure's box on the 1024x768 masks (a script in my scratch folder). Maren is 233x201 px; a
  follower 157 to 208 px wide; a foe 188 to 517 px wide. Maren's side of the floor holds Maren and two followers. The
  foe side holds one to three figures. The kept layout places each figure by a share of the design box's width and
  height (`design()` in `yard/games/pelagic/skin/screens.ts`), and the box runs from 1024x768 to 1440x900 at every
  size of the grid, so the floor holds about as many figures at every size. The two rendered ends bound the three
  sizes between them, which T6's script does not render.

## Findings, worst first

**1. The floor has no limit, and the mechanic fills it past what the kept screen can hold (worst 3).** `canPlay`
(section 6.1) refuses "a follower with the floor full", but no section says how many followers a floor holds. Only the
kin have a limit: six (3.2, step 6f). The mechanic's own fights fill it:
- Carmine's fight opens with the kit (section 12, draft-2 11.4): up to nine followers on Maren's side. Carmine calls a
  ring of four squid on turn 1 (draft-2 9.1, kept by section 10). The fall holds 20 in the middle of the floor.
- Shoal wants many small bodies at once (8.1); draft-2 sized a school at five to seven. Win in a crowd asks for five
  followers or more at the win, in every fight (section 12).
- Auntie Glim calls kin. On `boss-glim-1024x768.png` she alone fills the foe side (467x330 px).

How to see it: open `boss-carmine-1024x768.png`. Maren's side holds Maren, Whisk and Bosun. The foe side holds Carmine
and two squid against the right edge. The opening the mechanic writes holds ten figures a side. At the kept scale they
overlap, and their labels cover each other. The same holds at 2560x1440. Two more effects follow:
- Words at rest. A plain Shoal turn (Maren, Bosun, Whisk, three Lanternfish, a Lantern Shark, a Hatchetfish; a hunter
  and three kin; six cards in the hand; the ink and Bite buttons) reads about 35 words with the kept look's labels.
  That is over `screen.words-at-rest-fight`. The kept two-against-two fights read 23 to 25.
- Frame time. T6 measured the shell's stage with five figures (LN2048). The mechanic's floor holds three times as many.

The fix in the document: name the floor's limit for followers, and size it with the kin's six for the kept floor at
1024x768. Say how a full floor is drawn (rows, a smaller scale, or a stack), and how the kit and Carmine's ring fit it.
Rows LN2057 (c), LN2003.

**2. Three of the five orders have no mark, and no order has a gesture (worst 2).** Section 3.2, step 5 gives each
ready follower strike, guard, eat, tend or wait. The game proposes orders. The kept look marks two of them: a claw on a
striker, and a shield line for a guard. Eat, tend and wait have no mark in table 3.1 or anywhere else. So a proposed
"eat", the defining mechanic's own verb, cannot be seen before the turn ends. The document also never says how a
person changes an order or picks the strike a guard meets. A follower with Tend (Sea Lily, Tube Worms, Vent Shrimp,
Hairy Crab) can both eat and tend, and both orders point at the same thing, the fall. So "drag the follower to the
fall" cannot tell them apart. LN2061 (c) asks for both gestures on everything that takes a target, and LN2009 asks
that no control rest on a pointer.

How to see it: `fight-blue-1024x768.png`. Whisk carries the claw badge and Bosun the shield line. A third follower
set to eat would look like one set to wait. The fix: a mark for each order in table 3.1, and the gesture that sets
each, tap and drag, with eat and tend made different.

**3. A guard and a kin's block are one line (worst 2).** Step 5 draws "each guard as a line from the follower to the
strike it meets, and each block the kin will make". Both are lines between two figures across the floor. The kept look
has one: "a block as a line with a shield". On `fight-blue-1024x768.png` the shield line between Bosun and a squid
could mean either thing: Bosun guards the squid's Strike 5, or the squid will step in front of Bosun's strike. A floor
with several guards on one strike, plus the kin's blocks, draws many such lines that cross. The order in which several
guards take a strike (smallest first) has no mark. The fix: two looks, and say which end of a guard's line is the
strike (its intent chip). Rows LN2003, LN2057 (c).

**4. Nothing tells the screen what is on the floor (worst 2).** Followers, their power and toughness, grown, new and
rested, the orders, the sources and mana, the fall and Bold all live in `fall`'s state (6.1, "Where things live"). A
screen draws a module's state from the observation's `mech[id]`, which a module fills only through its `observe`
member (`core/src/mechanic.ts`). Tables 6.1 and 6.2 name no `observe`, `narrate` or `tell`, though the document says
everything T4 writes is in it. `standing` gives each follower's card and nothing else. The fix: an `observe` row for
each module that lists what the screen draws: each follower with its numbers, status and order; sources lit and spent;
mana by colour; the fall; sunk this turn; Bold; the bill owed.

**5. The preview is given to a member that cannot carry it, and it leaves out Bold (worst 2).** Section 6.1 says
`endTurn.forecast` gives "the cards spent from the hand, the blocks, what dies, the fall after the round, what reaches
Maren, the bill". In core, `forecast` returns a list of card fires (`PayloadFire`: place, card, tier, which fire). It
holds none of those. They reach a screen through `endTurnPlan` (`core/src/plan.ts`): the module's events of the turn's
end with their `about`, and the hunt's hits past Block. Bold, the price of a quiet turn, is in no preview list.
Beckon's pull and what the hunt's Feed will take are not in it either. LN2059 (b) and LN502 ask for a price shown
before the player commits. Promise 13 says how Bold fires, and a player cannot see it coming. The fix: name
`endTurnPlan` and the events `fall` emits as the preview's channel. Add Bold firing, Beckon's pull and the hunt's Feed
to what the screen shows before End turn.

**6. "Lit" is a status on a floor that is always drawn lit (worst 2).** Table 3.1 draws the floor as "the lit ground".
The kept look is a pool of lit ground under one light, and every fight in all three depths draws it bright
(`fight-sparks-1024x768.png` included). In the mechanic, though, "Lit" is a state of this turn alone (8.4). It is the
answer to the Sparks' dark hunters: their strike stays hidden "while the floor is unlit". A player looks at a lit
floor and is told that it is unlit. "Lit" also means a source with mana left (3.1), and a rested follower is "its light
low". The fix: a look for an unlit floor that the kept style can draw, and a word that is not also the look's own.

**7. Picking the cards to spend uses the same press as playing them (worst 2).** Step 5: above the hand's limit,
"choose which are spent. The hand marks them: the newest, until you pick others." The pick is made in the main phase,
on the hand, before End turn. In the same phase a press on a card picks it to play (LN2061 (c)). The document says
nothing to tell the two apart. Magic asks for the discard as a step of its own, at the end of the turn. The fix: a
spend step after End turn is pressed, while the hand is above its limit. Or name the gesture that marks a card and
does not play it.

**8. Two of the six counts do not fit a count's type (worst 2).** Section 14.4 says each count is a `CountDef`. A
CountDef is one number for the fight, or one on each foe (`on: "fight" | "foe"`). Grown is "on each body", and
followers are not foes: they live in `fall`'s state, so a follower's grown cannot be declared. Mana by colour is three
numbers. The counts checks (LN172, LN174) read the screen's counts by these declarations. The fix: say how each maps.
For example: grown on kin and the hunter `on: "foe"`; a follower's grown shown in its numbers, with a mark that tells
grown from printed; and mana as one count a colour, or one total.

**9. The round's strip has no room or rule at rest (worst 1).** Step 6 shows the round "as a strip under the floor".
At 1024x768 the floor's lowest labels end near 490 px and the hand row begins near 590 px, with the sources panel
on the left in that band. The document does not say whether the strip stands at rest or only while the round
resolves. At rest its six named steps add words on top of finding 1's count. The fix: show it only while the round
resolves, or say where it stands.

**10. The sources row runs out, and it shows the same thing as the mana count (worst 1).** A fight lasts about ten
turns (15.4), at one source a turn. The kept sources panel at 1024x768 holds five marks beside the hand. Sources are
"lit while unspent" (3.1), and the mana count shows unspent mana by colour as well. Two displays of one state is
LN174's fault, unless each asks something of its own. The fix: say what each shows (the sources: what was laid and
which colours; the mana: what is left to pay), and how ten sources are drawn.

**11. The ink's bill has two places, and one is not drawn (worst 1).** Table 3.1 puts the bill owed "as a mark on the
deck". Section 6.2 puts it on the Inks count. No kept fight draws the deck or the spent pile, at either size. The
screen bible's combat row (`yard/games/pelagic/bible/screens.json`) asks that every pile open by touch. The fix: one
place.

**12. States on the screen with no term (worst 1).** LN2011 asks that every mechanic be a keyword with a popout. The
term table (section 13) leaves out: Away (a status, 8.4); sunk by you this turn (a count drawn on the Vent Keeper,
14.4); wait (an order); the hand's limit, Maren's arms, eight and then seven; "practised", the tier word a practised
card carries (6.1 `tierWord`); and "dealt again" (3.2). The fix: add them, or say which is not a rule word.

**13. The deck foe's public hand has no place (worst 1).** Fork F1's other arm (section 10) plays from a hand held face
up. The kept fight has one hand row, Maren's, at the bottom. The fix: say where the rival's hand stands if T5 builds it.

## Read, and not a defect of this stage

- **The cost on a card's face (LN2052).** The shell's `CardFace.cost` is one number. `CardSlots.cost` lets a game draw
  its own mark from its own pack, so a cost of a generic part and coloured marks can be drawn with no ask. The kept
  faces show coloured marks only, with no generic part. That is T7's (LN2052).
- **A hand of ten.** `ui/hand.ts` lays a hand side by side down to 80 px, then fans by spines, up to eighteen cards
  at 1024x768. The limit of eight and the cap of ten fit.
- **Intents.** The marks of 3.2 (Through, Beckon, Gape, Twice, At light; Feed, Call, Grow, Guard) fit the shell's
  intent chips (a glyph, a number, a count of hits). The dark hunter's hidden strike is the shell's unread stamp.
- **The Gang page.** The kept page at 1024x768 holds the minus and plus buttons for each colour, Balance mana and the
  one line. The second fact (a colour short) and the overrule line need a second line. The panel has room for it
  under the button.
- **The shop.** Seven cards at the kept card size take about 940 px, one row at 1024x768, with the keepsakes below.

## The gate, through this lens

- **The contract fits (6.1).** It does not, for the screen: no `observe` (finding 4); the preview is given to
  `forecast`, which cannot carry it (finding 5); two counts do not fit `CountDef` (finding 8).
- **Three or more growth systems (L9).** Six are named (section 7). Two of them are drawn on the floor: sources and
  the floor itself. The floor grows with no limit (finding 1), and the sources row runs out (finding 10). Practice's
  tier word has no term (finding 12).
- **The risk writes none of the defining state (L62).** Nothing on the screen breaks it. Ink's count reaches the
  screen as the chassis status Inked on Maren, which `fall` reads and does not write. The bill's place is finding 11.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN2001 to LN2066. LN2066 came while I worked.

| Row | | How |
|---|---|---|
| LN2001 | not mine | The title, T2 |
| LN2002 | not mine | T1's; the kept look is the deep sea |
| LN2003 | taken | The table a Magic player knows on sight: findings 1 and 3 |
| LN2004 | taken | Read: the starter puts nothing on the floor before a card is played; no screen finding |
| LN2005, LN2006 | taken | The Gang page read at both sizes against 11.2; it fits (above) |
| LN2007 | not mine | T1's research |
| LN2008 | taken | Read: the lean's weights are on the reward screen's help, reached by a press; no finding |
| LN2009 | taken | Read for touch: findings 2 and 7. The size grid has no phone size; the phone box is T7's |
| LN2010 | not mine | The wiki in the game, T7 |
| LN2011 | taken | Finding 12 |
| LN2012 | not mine | W1 |
| LN2013, LN2014 | taken | Read: makers and bridges are the pool's, not the screen's; no finding |
| LN2015 | not mine | Events, T2 |
| LN2016 | not mine | T7; the kept header shows keepsakes as things held |
| LN2017, LN2018 | not mine | T4, T6 |
| LN2019, LN2020, LN2021 | not mine | The King Below's faults (LN2022) |
| LN2022 | taken | LN2019 to LN2021 listed as not mine |
| LN2023 to LN2026 | not mine | T1 |
| LN2027 | not mine | T2; the kept marks are Pelagic's own |
| LN2028 | taken | Read: no instants, one armed answer; Jet Away's status Away has no term (finding 12) |
| LN2029 | taken | Finding 13 |
| LN2030 | taken | The button's line read on the kept Gang page; it fits |
| LN2031 | taken | Read with LN2008; no finding |
| LN2032 | not mine | T4; finding 12 names terms the table leaves out |
| LN2033 to LN2038, LN2040 | not mine | T6 and T7's look and slice |
| LN2039 | not mine | T4's terms file |
| LN2041, LN2042, LN2043 | taken | Read: the story's findings for T3 touch no screen state; no finding |
| LN2044, LN2045 | not mine | T6, T7 |
| LN2046 | not mine | T4 |
| LN2047 | not mine | T6 |
| LN2048 | not mine | T7's frame time; finding 1 names what the mechanic adds to it |
| LN2049, LN2050, LN2051 | not mine | T7, G1 |
| LN2052 | not mine | T7's; read, and the shell's cost slot serves it (above) |
| LN2053 | not mine | T4 |
| LN2054, LN2055, LN2056 | not mine | T7 |
| LN2057 | taken | (c): findings 1, 2, 3, 6 |
| LN2058 | not mine | T5 |
| LN2059 | taken | (b): finding 5 |
| LN2060 | not mine | T4 |
| LN2061 | not mine | T7's slice; (c) bears on findings 2 and 7 |
| LN2062 | taken | (b): the shop read for room at 1024x768; (e): the button's screens are T3-button-screens; no finding |
| LN2063 | not mine | T4 |
| LN2064 | not mine | T7 |
| LN2065 | not mine | T5 |
| LN2066 | not mine | T4's asks |

## Done

- The mechanic read whole against the kept screen at both rendered sizes, and against what the shell and core give a
  screen.
- Thirteen findings, worst first, each with where it shows and how to see it again.

## Open

- No client exists, so no page of the mechanic was drawn. The three middle sizes of the grid are not rendered by T6's
  script. The kept layout scales by shares of its box, so the two ends bound them.
- I filed no ask. Finding 4 or 5 may want one only if T4 finds that `observe` and `endTurnPlan` cannot carry the
  floor. That is the fixer's call.
