// What every part's tests read the pack against (A3 r1's contract, 2026-12-17; the run's results/A3/r1/p1/contract.md):
// the skeleton's checks, each listing what is not yet as the skeleton says, so a part's test fails by design until the
// part has built it and names what is left. The contract's file: no part writes it.

import type { CardDef, Op } from "../../../../packages/core/src/index.ts";
import { cardId, relicId } from "../../../../packages/core/src/index.ts";
import type { CardData, PoolCardEv } from "../../mechanics/types.ts";
import { CAGE, DARE, POOL_WORDS } from "../../mechanics/types.ts";
import { PREFIX } from "../../mechanics/cage/cards.ts";
import type { Part } from "../../mechanics/cage/ops/family.ts";
import { familyOf, trophyRule } from "../../mechanics/cage/ops/index.ts";
import { applyCardEv } from "../../mechanics/cage/rules.ts";
import { cageScales } from "../../mechanics/cage/scales.ts";
import { cageOpText } from "../../mechanics/cage/words.ts";
import { game } from "../../content/index.ts";
import type { CardSkel, OpWord } from "../../content/pool/skeleton.ts";
import { CARDS, MARKS, SPIKES, TROPHIES } from "../../content/pool/skeleton.ts";
import { fakeRoom } from "../helpers/fake-room.ts";

export type CardKey = keyof typeof CARDS;

/** The skeleton's cards a part writes, by key. */
export const cardsOf = (part: Part): CardKey[] => (Object.keys(CARDS) as CardKey[]).filter((k) => CARDS[k].part === part);

/** The pool words a part's family builds. */
export const wordsOf = (part: Part): readonly PoolCardEv[] => Object.values(POOL_WORDS).flat().filter((w) => familyOf(w)?.part === part);

/** A card of the pack by its skeleton key, or undefined while it is not written. */
export const packCard = (k: string): CardDef | undefined => (game.content.cards as Readonly<Record<string, CardDef | undefined>>)[cardId(`${PREFIX}${k}`)];

/** A face's words as the skeleton names them: its operations in order, an aimed card's leading `aimed` and its last `loud` aside. */
export function faceWords(effect: readonly Op[]): OpWord[] {
  return effect.flatMap((o): OpWord[] => {
    if (o.op === "block" || o.op === "topdeck" || o.op === "scry") return [o.op];
    if (o.op === "exhaustFromHand") return ["giveAway"];
    if (o.op === "mech" && o.id === DARE) return [o.ev as OpWord];
    if (o.op === "mech" && o.id === CAGE) return o.ev === "aimed" || o.ev === "loud" ? [] : [o.ev as OpWord];
    return [o.op as OpWord];
  });
}

/** How a written card differs from its skeleton entry, each difference a line; empty when it is as the skeleton says. */
export function shapeFaults(k: CardKey): string[] {
  const want: CardSkel = CARDS[k];
  const def = packCard(k);
  if (def === undefined) return [`${k} (${want.name}) is not written`];
  if (def.type === "junk") return [`${k} is junk`];
  const data = def.mech?.[CAGE] as Partial<CardData> | undefined;
  const got = {
    name: def.name,
    rarity: def.rarity,
    group: data?.group,
    route: data?.route,
    role: data?.role,
    aimed: def.type === "attack",
    usedUp: def.base.keywords.includes("exhaust"),
    power: data?.power === true,
    pocket: def.base.keywords.includes("pocket"),
    kept: (def as { readonly kept?: true }).kept === true,
    fenceOnly: def.fenceOnly === true ? true : undefined,
    base: faceWords(def.base.effect),
    better: faceWords(def.upgraded.effect),
  };
  const out: string[] = [];
  for (const [f, v] of Object.entries(got)) {
    const w = (want as unknown as Readonly<Record<string, unknown>>)[f];
    if (JSON.stringify(v) !== JSON.stringify(w)) out.push(`${k}: ${f} is ${JSON.stringify(v)}, the skeleton's ${JSON.stringify(w)}`);
  }
  const reads = cageScales(game, def);
  if (want.reads !== null && !reads.includes(want.reads)) out.push(`${k}: grows with ${JSON.stringify(reads)}, the skeleton's ${want.reads}`);
  return out;
}

/** Every difference between a part's cards in the pack and the skeleton. */
export const cardFaults = (part: Part): string[] => cardsOf(part).flatMap(shapeFaults);

/** Why playing a pool word once on a fake room throws (its family not built), or null where it plays. */
export function plays(ev: PoolCardEv): string | null {
  const room = fakeRoom(
    [
      { nerve: 10, push: 3, fright: 6, hit: 4 },
      { nerve: 12, push: 4, fright: 2, hit: 5 },
      { nerve: 8, push: 3, fright: 8, hit: 3 },
    ],
    { inside: [3], s: { hype: 6, bars: 9, noise: 4 }, block: 6, used: 3 },
  );
  try {
    applyCardEv(room.s, room.port, ev, 3, 1, room.ctx);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

/** A pool word's clause on a card, as the cage says it (`cardOp.text`). */
export const says = (ev: PoolCardEv): string => cageOpText(ev, 3, (noun) => `3${noun(3) === "" ? "" : ` ${noun(3)}`}`);

/** The trophies a part builds the rule and words of. */
export const trophiesOf = (part: Part): (keyof typeof TROPHIES)[] => (Object.keys(TROPHIES) as (keyof typeof TROPHIES)[]).filter((k) => TROPHIES[k].builder === part);

/** What is missing of a trophy a family builds: its rule in its builder's family, its words from data. */
export function trophyRuleFaults(part: Part): string[] {
  // The probe's trophies keep their rules where they are (rules.ts, index.ts, the dare): only a new one is a family's.
  return trophiesOf(part).filter((k) => !TROPHIES[k].probe).flatMap((k) => {
    const r = trophyRule(k);
    if (r === undefined) return [`${k} (${TROPHIES[k].name}): no family builds its rule`];
    if (r.by.part !== part) return [`${k}: built by ${r.by.part}, the skeleton's ${part}`];
    const text = r.text(game);
    // One ends with a card's name, "Hello, Everybody!".
    return /^[A-Z].*[.!]$/.test(text) ? [] : [`${k}: its words are not a sentence: ${JSON.stringify(text)}`];
  });
}

/** Every trophy of the skeleton without a relic in the pack (P-trophies writes each). */
export const relicsMissing = (): string[] => (Object.keys(TROPHIES) as (keyof typeof TROPHIES)[]).filter((k) => !(relicId(`${PREFIX}${k}`) in game.content.relics)).map(String);

/** A status or mark no card of the pack puts on a thing, where no rule does. */
export function marksUnapplied(): string[] {
  const cards = Object.values(game.content.cards).filter((d) => d.type !== "junk");
  const used = new Set(cards.flatMap((d) => [...faceWords(d.base.effect), ...faceWords(d.upgraded.effect)]));
  return Object.entries(MARKS).flatMap(([k, m]) => (m.byRule !== null || m.words.some((w) => used.has(w)) ? [] : [`${k} (${m.name}): no card of the pack puts it on (${m.words.join(", ")})`]));
}

/** What a route's spike lacks in the pack: its scalers (each growing with its count), its partners, each as the skeleton says. */
export function spikeFaults(route: keyof typeof SPIKES): string[] {
  const sp = SPIKES[route];
  const out: string[] = [];
  for (const k of sp.scalers) {
    const def = packCard(k);
    if (def === undefined) out.push(`${route}: its scaler ${k} is not written`);
    else if (!cageScales(game, def).includes(sp.count)) out.push(`${route}: its scaler ${k} does not grow with ${sp.count} (${cageScales(game, def).join(", ") || "nothing"})`);
  }
  for (const k of sp.partners) if (packCard(k) === undefined) out.push(`${route}: its partner ${k} is not written`);
  for (const k of [...sp.scalers, ...sp.partners]) {
    const def = packCard(k);
    const data = def === undefined || def.type === "junk" ? undefined : (def.mech?.[CAGE] as Partial<CardData> | undefined);
    if (data !== undefined && data.group !== CARDS[k].group) out.push(`${route}: ${k} is tagged ${String(data.group)}, the skeleton's ${CARDS[k].group}`);
  }
  return out;
}
