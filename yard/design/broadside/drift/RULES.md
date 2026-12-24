# Drift

**What can I always do?** Each turn I may drag my ship to choose a small velocity impulse, including holding course, then spend the same three action points on cards or helm. Velocity persists after the turn, so a hand with no movement card still moves and can always steer a little. End Turn is always legal.

**What does moving cost?** Helm impulses and cards spend one of three action points. A helm impulse changes velocity by one unit and does no damage by itself. Speed is useful because the automatic side gun adds one damage for each whole unit of speed, but changing velocity consumes the point that could have fired a card. A ship at speed zero loses its guard and takes two extra enemy damage, so stopping is a deliberate risk.

**Why invest in position?** Every ship has a broadside wedge on each side of its heading. At range six or less a side gun fires for two plus speed, and cards multiply that shot, pass close to targets, push them into mines, or bend a course around the gravity well. Mines and torpedoes keep their velocity and remain on the board, so a launch this turn can close a route next turn. The best turn is a risky line that crosses a foe's stern while leaving the next broadside live.

**How do I read and plan against enemies that move too?** Enemy ghosts, headings, firing wedges, and exact damage are shown for the end of the current turn. The pale second ghost shows where their current velocity carries them next turn, while each hull carries a one-line intent such as “closes” or “orbits”. Their current intent is deterministic and uses the ship's visible rule, but the next intent is allowed to change when your end position changes. Forecast and resolution call the same pure function, so the number on the board is the number that happens.

## Turn

1. Draw to five cards and refresh three action points. The board shows each ship's present course, current-turn ghost, next-turn pale ghost, broadside wedges, and projected hits.
2. Drag the player hull or a ghost to spend one point on a velocity impulse. Play cards from the hand, paying their printed cost. Cards can damage, add velocity to a ship, or put a mine or torpedo on the board. Targets and legal placements snap to the same forecast grid.
3. Press End Turn. Player and foe velocities receive their printed intent impulses, gravity wells bend every moving thing, then all ships and loose objects drift. Side guns fire from the new positions. Torpedoes hit the first ship in their path and mines trigger when a ship enters their ring. Enemy guns fire after their movement. Dead ships and spent ordnance leave.
4. Draw five new cards, recompute enemy intents, and repeat. At turn 12 the well surges for two extra damage to every ship at speed zero. Winning destroys all foes. Losing reaches zero hull.

## Numbers

Board x -9..9, y -6..6. Speeds cap at 3.0. Player hull 36. Three action points. Side-gun range 6, base 2 plus floor(speed), with a 1.5 damage multiplier on a stern-side crossing. Speed zero takes +2 damage from enemy guns. Gravity well at (0,0) adds 0.20 velocity toward its centre each turn. Player cards usually cost one point, with two-point cards marked 2.

Foes use one of four visible rules. **Dart** closes by 0.55 toward the player and fires 5 in a side wedge. **Looper** adds a 0.65 perpendicular impulse around the well and fires 4. **Lancer** keeps its course, fires a 7-range bow line for 6, and launches a 1-speed torpedo every other turn. **Core** closes by 0.35, has 48 hull, and fires 7 from both side wedges. A foe at speed zero loses its guard too. Foes begin outside range, so turn-one damage is avoidable.

## Fights and growth

**first — Crossing:** two Darts and one Looper, 20–28 hull each. The first question is whether to cross the centre or seed a mine lane. **hard — Three currents:** Dart, Looper, Lancer, and a second Dart enter on turns 2 and 4. Their three movement rules make the gravity well a route, not a corner. **boss — The Anchor:** Core plus two Darts, with a rock that blocks neither ship but splits torpedo paths. The Core's speed and side wedges make circling alone fail.

The starter is ten cards and slightly weak. The late builds are fourteen cards. **Wake** stacks speed and makes passing fire grow without a ceiling. **Minefield** grows mine damage and can chain a triggered mine into a new drifting mine. **Wellrunner** grows gravity pull and can slingshot a foe through its own projected line. Bridge cards connect Wake/Minefield and Minefield/Wellrunner. Four artifacts occupy the run and alter a multiplier rather than adding flat health.

Every card has a distinct job. I cut all 360-degree guns, hard walls, hidden enemy orders, and a separate movement currency because each made the position question disappear or made the preview lie. I also cut a full two-turn exact enemy plan. The second ghost is a readable carry of current velocity, while the current intent is exact. That keeps the two-turn picture useful without turning the fight into a solved script.
