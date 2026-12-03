// Who acts in an enemy turn (SPEC §8.3). An `enemyAct` block's label is the
// enemy's name, so two Sewer Rats are one label. The core runs one block per
// enemy of the row as the enemy turn starts, left to right, skipping one that
// is gone, so the actor is derived exactly: snapshot the presented row on
// entering `enemyTurn`, and on each `enemyAct` move past every uid no longer
// on the board; the uid under the cursor acts. Request K1 asks the core to
// carry the uid on the block; when it lands, `actor` on the block wins.

import type { EnemyUid, EventBlock } from "@yard/core";

export class ActorCursor {
  private row: readonly EnemyUid[] = [];
  private at = 0;

  /** On entering an `enemyTurn` block, with the presented row at that moment. */
  enterTurn(presented: readonly EnemyUid[]): void {
    this.row = [...presented];
    this.at = 0;
  }

  /** On entering an `enemyAct` block: the acting enemy, or null when the derivation runs out (a core change to check). */
  enterAct(block: EventBlock, presented: readonly EnemyUid[]): EnemyUid | null {
    const carried = (block as { readonly actor?: EnemyUid }).actor;
    while (this.at < this.row.length && !presented.includes(this.row[this.at]!)) this.at++;
    const derived = this.row[this.at] ?? null;
    if (derived !== null) this.at++;
    return carried ?? derived;
  }
}
