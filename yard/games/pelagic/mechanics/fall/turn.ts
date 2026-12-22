// The start of her turn (T4 unit fall-round; 6.1 `hooks.turnStart`, 3.2 steps 1 and 3, promises 1, 11 and 30), after
// the ink's bill (core runs the risk module first). In order: `sinkTheDead`; what lived through the hunt's turn (Curl Up
// practised gulps its `eatsIfLives`; `survives` triggers, from turn 2); Away and Glowing end (Glowing again if
// `glowNext`, or always under Scrap of Glim's light); followers ready and no longer new, pumps gone; damage on followers
// and kin worn off (kin by `healEnemy`), the hunter's wounds kept; sources
// ready, none laid this turn, mana from them; looks, `struckThisTurn` and `putDown` reset; a waiting kit piece joins
// where a place is open, new as any follower that joins (promise 30); from the tuning's `late` turn the hunter Grows;
// last, the hunt's intents (`drawHunt`, fall-hunt).

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { healEnemy } from "../../../../packages/core/src/index.ts";
import type { FallState } from "../types.ts";
import { FALL_EV } from "../types.ts";
import { joinKit, sinkNow } from "./cardop.ts";
import { drawHunt, huntGrows } from "./foes.ts";
import { gulpMore, join, putIn, setAway, theHunter } from "./floor.ts";
import { refillMana } from "./mana.ts";
import { sureDraw } from "./hand.ts";
import { FRY } from "../../content/keys.ts";
import { byJoined, eatNow, emitFall, fireOwn, isKin, keepsake, keepsakeN } from "./round.ts";
import { fallTuning } from "./tuning.ts";

/**
 * What each follower that lived through the hunt's turn does as her next turn starts (Survive), in the order they
 * joined. Apart from the rest of the start, so the page can run it on the forecast's copy before End turn (client
 * turn.tsx `afterOf`): what the turn ends with is known then, whatever she draws.
 */
export function survivors(es: EncSim, s: FallState): void {
  for (const f of byJoined(s.followers)) {
    if (f.eatsIfLives > 0) eatNow(es, s, f, f.eatsIfLives + gulpMore(es), FALL_EV.gulp);
    f.eatsIfLives = 0;
    fireOwn(es, s, f, "survives");
    if (es.enc.outcome !== null) return;
  }
}

export function fallTurnStart(es: EncSim, s: FallState): void {
  sinkNow(es, s);
  if (es.enc.outcome !== null) return;

  if (es.enc.turn > 1) survivors(es, s);
  if (es.enc.outcome !== null) return;

  setAway(es, s, false);
  s.awayDraws = 0;
  s.glowing = s.glowNext || keepsake(es, "alwaysGlow") !== undefined;
  s.glowNext = false;

  for (const f of s.followers) {
    f.isNew = false;
    f.tapped = false;
    f.pump = { power: 0, toughness: 0 };
    f.damage = 0;
  }
  s.floorPump = { power: 0, toughness: 0 };
  for (const e of es.enc.enemies) if (isKin(es, e) && e.hp < e.maxHp) healEnemy(es, e.uid, e.maxHp - e.hp);

  s.laid = false;
  refillMana(s);
  s.looks = 0;
  s.struckThisTurn = false;
  s.putDown = 0;
  // Pearl Shell: two or more colours among her sources put food in, put down by her this turn.
  if (new Set(s.sources.flatMap((x) => x.colours)).size >= 2) putIn(es, s, keepsakeN(es, "twoColours"), true);

  const floor = fallTuning(es.game).floor;
  while (s.kitWaiting.length > 0 && s.followers.length < floor) {
    joinKit(es, s, s.kitWaiting.shift()!);
  }
  // Bright Pebble: the fight's first turn opens with fry on her floor, after the kit.
  if (es.enc.turn === 1) for (let i = 0; i < keepsakeN(es, "fryAtStart"); i++) join(es, s, FRY, null, 0);
  // A fight that runs long: from the tuning's turn the hunter Grows as each of her turns starts, before its intents are
  // shown, so the strike it shows is the strike that comes.
  const late = fallTuning(es.game).late;
  const hunter = theHunter(es);
  if (late !== null && es.enc.turn >= late.from && hunter !== null) {
    huntGrows(es, s, late.grow);
    emitFall(es, FALL_EV.late, late.grow, { foe: hunter });
  }
  // The hunt's intents as the turn starts: an Eat over an empty fall shows the next act (fall-hunt).
  drawHunt(es, s);
  // F15: the draw is fixed as the turn starts, a moment before it comes.
  sureDraw(es, s);
}
