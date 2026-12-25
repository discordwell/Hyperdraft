// What the page of a run she kept reads of each state of it (the shell's kept/tell.ts): what the chassis's observation shows,
// and among her parts the dark gods' gifts, which that has nowhere. So the stop where she took one tells it, with its picture
// and what she could have had in its place, and her deck's page has all she ended with. Regression (somebody new to it,
// 2026-12-25): of eight gifts taken in a run only the one that heals was told.

import { relicsOffered } from "../../../packages/core/src/index.ts";
import type { RunLook } from "../../../packages/shell/src/kept/look.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { SkateObs } from "./shape.tsx";
import { giftPart } from "./shape.tsx";

const unsold = <T extends { readonly sold?: boolean }>(shelf: readonly T[] | undefined): readonly T[] => (shelf ?? []).filter((x) => x.sold !== true);

/** What lies there to be taken: a shop's shelf, or a reward. */
function offers({ screen: s }: SkateObs): Pick<RunLook, "offers"> {
  if (s.view === "fence") return { offers: { shop: true, cards: [...unsold(s.cards), ...unsold(s.secondShelf)].map((c) => c.card), relics: unsold(s.relics) } };
  if (s.view !== "reward" || s.choice === undefined) return {};
  const { choice: c } = s, things = c.choice === "thing" ? c.options : [];
  return { offers: { shop: false, cards: c.choice === "card" ? c.options : things.flatMap((t) => (t.gives === "card" ? [t.card] : [])), relics: [...relicsOffered(c), ...things.flatMap((t) => (t.gives === "relic" ? [t] : []))] } };
}

export function look(o: SkateObs): RunLook {
  const { act, day, hp, maxHp: most, gold, deck, relics, map } = o.run, s = o.screen;
  const gifts = o.gods.places.flatMap(({ blessing: b }) => (b === null ? [] : [{ relic: giftPart(b.id), name: b.name, text: blessingDef(b.id, debtTuning(game)).says }]));
  return {
    ...{ act, day, hp, most, gold, deck, relics: [...relics, ...gifts] },
    ...(map === undefined ? {} : { map: map as unknown as MapFacts }),
    ...(s.view === "encounter" ? { fight: { turn: s.turn, foes: s.enemies.map((e) => ({ foe: e.enemy as string, name: e.name })) } } : {}),
    ...offers(o),
  };
}
