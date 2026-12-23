// The `tag` and `untag` operations (Harrow's Bailiff, who takes the newest thing first). Unit: operations and text (U2).
// Execute: `tag` puts a tag on your newest relic that has none, and it is off for the fight (engine/triggers.ts relicsOn);
// with `of` of them tagged he leaves with the last, and the case closes and pays nothing. `untag` takes every tag off, and
// no other is tied in this fight, whoever brings one.
// Text, for example: tags Brass Knuckles; it is off for this fight

import type { RelicId } from "../ids.ts";
import type { EncSim, OpModule } from "../rules.ts";
import { relicDef } from "../engine/lookup.ts";
import { emitMech } from "../mechanic.ts";

/** The next he would tag: the newest without one; none once the tags are off for good. */
export const nextToTag = (es: EncSim): RelicId | null => es.enc.tagsOver === true ? null : es.run.relics.filter((r) => es.enc.tagged?.includes(r) !== true).at(-1) ?? null;

const nameOf = (es: EncSim, r: RelicId): string => relicDef(es.game.content, r).name;

/** He ties a tag on the newest, and with `of` of them tied he leaves with it. */
export function tieTag(es: EncSim, of: number): void {
  const relic = nextToTag(es);
  if (relic === null) return;
  const tagged = (es.enc.tagged ??= []);
  tagged.push(relic);
  if (tagged.length < of) {
    emitMech(es, "case", "tag", tagged.length, () => `He ties a tag on ${nameOf(es, relic)}. It is off for this fight.`, { relic });
    return;
  }
  emitMech(es, "case", "tag", tagged.length, () => `He tips his hat, and leaves with ${nameOf(es, relic)}.`, { relic });
  es.run.relics = es.run.relics.filter((r) => r !== relic);
  es.enc.unpaid = true;
  es.enc.outcome = "victory";
}

export const tag: OpModule<"tag"> = {
  execute(op, _ctx, es) {
    tieTag(es, op.of);
  },
  text(op, tc) {
    const es = tc.combat?.es ?? null;
    const relic = es === null ? null : nextToTag(es);
    if (es === null) return "tags your newest relic, and it is off for this fight";
    if (relic === null) return "finds nothing left to tag";
    return (es.enc.tagged?.length ?? 0) + 1 >= op.of ? `leaves with ${nameOf(es, relic)}, and the case pays nothing` : `tags ${nameOf(es, relic)}, and it is off for this fight`;
  },
};

export const untag: OpModule<"untag"> = {
  execute(_op, _ctx, es) {
    es.enc.tagsOver = true;
    if (es.enc.tagged === undefined) return;
    delete es.enc.tagged;
    emitMech(es, "case", "untag", 0, () => "Every tag comes off.");
  },
  text() {
    return "every tag comes off";
  },
};
