// A wave's tell where it will come in (rule 179; ui-v2 D12): the paper door
// with the faces of who comes in and how many, standing over the figures
// waiting for that wave (their rims lit, stage/actors.ts), else over the way
// in the wave comes by (a window, the drain), else at the picture's right
// edge, and in each case above whatever stands under it, so it covers no face
// and no other chip. No words and no count of turns: who is coming, and how
// many, read by eye; its tooltip and its accessible name say it.

import type { Mark, TellView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import { CHIP_H } from "../shared/layout/encounter.ts";
import { enemyShare } from "../shared/layout/figures.ts";
import { standAt } from "../shared/layout/stand.ts";
import { tellChip } from "./chips.ts";
import { ChipRow } from "./IntentChips.tsx";
import type { EncounterModel, Extra } from "./model.ts";
import type { ScreenPlan } from "./plan.ts";

/** About a door chip's width with one or two faces and a count, at u = 1: what it keeps clear of under it. */
const CHIP_W = 120;
/** The gap a tell keeps over what stands under it. */
const GAP = 8;

/**
 * Where the tell's chip row stands: over its wave's waiting figures, else over the heads of who would stand at its way
 * in (as small as the picture's perspective makes them there), else at the right edge over the heads' line; and in each
 * case above every head and chip under it.
 */
export function tellSlot(m: EncounterModel, tell: TellView, tallest: number): ChipSlot {
  return standSlot(
    m,
    m.extras.filter((e) => e.kind === "waiting" && e.wave === tell.wave),
    tell.at,
    tallest,
  );
}

/**
 * Where a row of chips stands for someone not on the fight line yet: over the given waiting figures, else over the
 * heads of who would stand at `at`, else at the right edge; and above every head and chip under it.
 */
export function standSlot(m: EncounterModel, waiting: readonly Extra[], at: Mark | null, tallest: number): ChipSlot {
  const l = m.layout;
  const u = l.u;
  const half = (CHIP_W * u) / 2;
  const mark = at === null ? null : standAt(l.picture, at);
  const x0 = waiting.length > 0 ? waiting.reduce((s, e) => s + e.feet.x, 0) / waiting.length : mark !== null ? mark.x : l.backdrop.w - 8 - half;
  const x = Math.max(8 + half, Math.min(l.backdrop.w - 8 - half, x0));
  let foot = waiting.length > 0 ? Math.min(...waiting.map((e) => e.box.y)) : mark !== null ? mark.y - l.figureH * tallest * mark.scale : l.floor - l.figureH;
  // Above every enemy's head and chips, and the Scene's chips, that stand under its span.
  const under = (a: number, w: number) => a < x + half && a + w > x - half;
  l.enemySlots.forEach((s, i) => {
    if (!under(s.x, s.w)) return;
    const chips = l.chips[i];
    foot = Math.min(foot, l.floor - (l.enemyDrawn[i] ?? 0), chips === undefined ? Infinity : chips.foot - CHIP_H * u);
  });
  if (under(l.scene.x, l.scene.w)) foot = Math.min(foot, l.scene.y);
  if (under(l.augie.feet.x - l.augie.height * 0.2, l.augie.height * 0.4)) foot = Math.min(foot, l.augie.feet.y - l.augie.height);
  foot = Math.max(l.runBar.y + l.runBar.h + CHIP_H * u + 4, foot - GAP * u);
  const from = Math.max(4, x - 2 * half);
  return { x: from, w: Math.min(l.backdrop.w - 4, x + 2 * half) - from, foot, over: x, align: "centre" };
}

export function TellChip(props: { readonly m: EncounterModel; readonly plan: ScreenPlan | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const store = useStore();
  const { m, plan } = props;
  // With a spend staged, the tell is the plan's: who the wave brings if the turn ends with that spend, which a fill in it
  // can change (the coal chute blocked brings 3 where nothing spent brings 2; game2-check question 2), so END TURN's plan
  // and the tell never disagree. The plan has none when the spend closes the case or brings the told wave in now (its
  // chips then stand over its figures). Between replays and with nothing staged, the stage's (rule 179).
  const tell = plan !== null && plan.staged ? plan.plan.tell : snap.stage !== null ? snap.stage.tell : m.enc.scene.tell;
  if (tell === null) return null;
  // Where something hidden acts first (Smoked Glasses' hidden intents, a pick not rolled), rule 55's cap may cut the
  // count below what the plan reads: the count is then a bound.
  const bound = plan !== null && plan.plan.unknown.some((u) => u.why !== "unseenCard");
  const tallest = Math.max(...tell.arrivals.map((a) => enemyShare(store.game.content, a.enemy)));
  return <ChipRow m={m} chips={[tellChip(tell, bound)]} slot={tellSlot(m, tell, tallest)} reduced={props.reduced} row={{ "aria-label": tell.text, "data-tell": tell.text, "data-tell-wave": tell.wave, "data-tell-count": tell.arrivals.reduce((n, a) => n + a.count, 0) }} />;
}
