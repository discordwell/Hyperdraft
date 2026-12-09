// The `mend` operation (X4c; ask T4-mend-enemy): an enemy mends, beside the player's `heal`.
// Execute: each enemy the target names (the actor itself, or every enemy of a type on the board) gains HP, never above
// its max HP; its event is `hp`, cause "heal", on the enemy.
// Text, for example: mends 12; mends Aldous Stowe 12

import type { OpModule } from "../rules.ts";
import { healEnemy } from "../engine/damage.ts";
import { evalAmount, selectEnemies } from "../engine/interpreter.ts";
import { enemyByUid } from "../engine/lookup.ts";
import { quantity, words } from "../text/grammar.ts";

export const mend: OpModule<"mend"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.amount, ctx);
    if (n <= 0) return;
    for (const uid of selectEnemies(es, op.target, ctx)) healEnemy(es, uid, n);
  },
  text(op, tc) {
    const who = op.target.sel === "self" ? "" : (tc.game.content.enemies[op.target.enemy]?.name ?? op.target.enemy);
    // What lands, as the intent's part says it (the X4c check's nit): in a fight with one enemy to mend, capped by the HP
    // it is short at the state the text reads (an intent's, as its actor comes to act).
    const c = tc.combat;
    const one = c === null || c.countsUnknown === true ? [] : selectEnemies(c.es, op.target, c.ctx);
    const e = one.length === 1 && c !== null ? enemyByUid(c.es, one[0]!) : null;
    const short = e === null ? null : Math.max(0, e.maxHp - e.hp);
    return words("mends", who, quantity(tc, op.amount, () => "", short === null ? {} : { fix: (n) => Math.min(n, short) }));
  },
};
