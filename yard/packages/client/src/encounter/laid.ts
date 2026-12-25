// Any symbol goes on the man himself once every other step of his case is full, each worth so much of his health
// (mechanics case/lays.ts). One reading of it for the page, off what the page shows at this moment, so his tile, the
// number under his health and the paper on his bar (CaseBand.tsx, EnemyPlate.tsx) never say three things.

import type { EncounterView, SpendLanding, StepKey } from "@yard/core";
import { openBeatIndex, symbolsOfHealth } from "@yard/core";
import { useSyncExternalStore } from "react";
import { useStore } from "../shared/app/context.tsx";
import { stepsOf } from "./beats.ts";
import { fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";

/** His health, the symbols on him, and how many more put him down. */
export type Stand = { readonly hp: number; readonly placed: number; readonly toGo: number };

/** `then`: the same with what is in the clip and in the hand let go; null while that changes nothing. `open`: he takes symbols already, and not only with that. */
export type Laid = Stand & { readonly uid: number; readonly step: StepKey; readonly worth: number; readonly open: boolean; readonly then: Stand | null };

/** What the page would make of the turn: the spend's landing, each man's health after the card in hand, what a card played puts on a step, and what whoever you have pinned it on will put there. */
export type LaidThen = { readonly landing: SpendLanding | null; readonly cuts: ReadonlyMap<number, number>; readonly put: ReadonlyMap<StepKey, number>; readonly owes: ReadonlyMap<StepKey, number> };

type Shown = {
  readonly beats: readonly { readonly steps: readonly { readonly key: StepKey; readonly placed: number; readonly filled: boolean }[] }[];
  readonly enemies: readonly { readonly uid: number; readonly hp: number }[];
};

export function laidOf(enc: EncounterView, shown: Shown, kindOf: (uid: number) => string | null, incoming: (step: StepKey) => number, then: LaidThen | null): Laid | null {
  const beats = shown.beats.length > 0 ? shown.beats : enc.beats;
  const at = new Map(stepsOf(beats).map((s) => [s.key, s]));
  for (const step of stepsOf(enc.beats)) {
    const fall = step.goals.find((g) => g.goal === "defeat");
    const mine = at.get(step.key);
    if (fall?.goal !== "defeat" || fall.symbolWorth === undefined || mine === undefined || mine.filled) continue;
    const he = shown.enemies.find((e) => kindOf(e.uid) === fall.enemy && e.hp > 0);
    if (he === undefined) return null;
    const worth = fall.symbolWorth;
    const stand = (hp: number, placed: number): Stand => ({ hp, placed, toGo: Math.max(0, symbolsOfHealth(hp, worth) - placed) });
    const open = beats[openBeatIndex(beats)]?.steps.some((s) => s.key === step.key) === true && stepsOf(enc.beats).every((s) => s === step || !s.goals.some((g) => g.goal === "symbols") || at.get(s.key)?.filled === true);
    const now = stand(he.hp, Math.max(0, mine.placed - incoming(step.key)));
    const after = then?.landing?.steps.find((x) => x.step === step.key && !x.optional)?.after ?? then?.put.get(step.key) ?? now.placed;
    const next = stand(then?.cuts.get(he.uid) ?? he.hp, after);
    const changes = next.hp !== now.hp || next.placed !== now.placed;
    // Before it opens a blow is only a blow; what fills the last of the others may put something on him too.
    if (!open && after <= 0) return null;
    return { ...now, uid: he.uid, step: step.key, worth, open, then: changes ? next : null };
  }
  return null;
}

/** The same for a part of the page that draws it. */
export function useLaid(m: EncounterModel, then: LaidThen | null): Laid | null {
  const fx = fxOf(useStore());
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  return laidOf(m.enc, m.pv, m.kindOf, (k) => fx.incoming(k), then);
}
