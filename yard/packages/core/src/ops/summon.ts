// The `summon` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rules 54-55: encounter.addEnemy up to `upTo` of that enemy on the board.
// Text, for example: 1 Sewer Rat arrives; a Goon arrives, up to 2 Goons; Big Sal arrives, unless already in the fight
//
// An arrival takes the slot data the case gives its enemy type: the step "its
// case's step" means for that type (rule 142). It shows a cast name only when
// the summon names one (rule 146 otherwise names the case's own enemies), each
// arrival rolling its own from a `fromClosed` list. In combat the text shows how many
// will arrive now under the cap ("1 Sewer Rat arrives"); outside it, the cap
// is printed ("1 Sewer Rat arrives, up to 6 Sewer Rats"). In combat one who comes under a name of his own is said by
// it, as he will stand there ("Leon Hatch arrives"); outside it his kind is said, which the wiki has a page for.

import type { OpModule } from "../rules.ts";
import { addEnemy, arrivalOrigin, castName, defeatEnemy } from "../engine/encounter.ts";
import { rngKeys } from "../rng-keys.ts";
import { arriving } from "../engine/forecast.ts";
import { enemyCount, enemyNames } from "../text/grammar.ts";
import { caseHere } from "../run/jobs.ts";
import { fixedCast } from "../content.ts";

export const summon: OpModule<"summon"> = {
  execute(op, ctx, es) {
    const kase = caseHere(es);
    const slot = kase.enemies.find((s) => s.enemy === op.enemy);
    const ownStep = slot?.ownStep ?? null;
    // What the room brings comes from where the room acts (the cellar's drain); an enemy's call comes in at the edge.
    const from = ctx.source.src === "scene" ? (kase.scene.at ?? null) : null;
    for (let i = 0; i < op.count; i++) {
      if (arriving(es, op) === 0) return;
      const origin = arrivalOrigin(es, op.enemy);
      const cast = op.cast === undefined ? null : castName(es, rngKeys.arrivalCast(es.enc.key, origin), op.cast);
      const { source } = ctx;
      const caller = (op.before === true || op.inPlace === true) && source.src === "enemy" ? es.enc.enemies.findIndex((e) => e.uid === source.enemy) : -1;
      addEnemy(es, op.enemy, { origin, cast, ownStep, from, ...(caller === -1 ? {} : { at: caller }) });
      if (op.inPlace === true && source.src === "enemy") defeatEnemy(es, source.enemy, "fled");
    }
  },
  text(op, tc) {
    // How many arrive is a count of the board: known only for an arrival that happens now.
    const now = tc.combat !== null && tc.combat.countsUnknown !== true ? tc.combat.es : null;
    const n = now === null ? op.count : arriving(now, op);
    const cast = now !== null && n === 1 ? fixedCast(op.cast) : null;
    const who = n === 0 ? `no ${enemyNames(tc, op.enemy)}` : (cast ?? enemyCount(tc, op.enemy, n));
    if (op.inPlace === true) return `${who} takes his place`;
    const verb = n === 1 ? "arrives" : "arrive";
    // One of a kind (an elite, a boss, a "The" name) reads by name, so a cap of one is said as what it means: "Ashworth's
    // Reflection arrives, up to Ashworth's Reflection" said its name twice (the Her Mark 4c look, finding 7).
    const oneOfAKind = !enemyCount(tc, op.enemy, 1).startsWith("1 ");
    const cap = now === null && op.upTo !== null ? (oneOfAKind && op.upTo === 1 ? ", unless already in the fight" : `, up to ${enemyCount(tc, op.enemy, op.upTo)}`) : "";
    const inAll = now === null && op.inAll !== undefined ? `, ${op.inAll} a fight` : "";
    return `${who} ${verb}${cap}${inAll}`;
  },
};

