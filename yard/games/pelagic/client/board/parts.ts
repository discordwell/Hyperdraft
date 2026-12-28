// A hunter that is several bodies in the water (mechanics/fall/parts.ts): the Man o' War. Her sail is the hunter, and the
// other three hang from it, each by a stalk and always at the same place, so that whoever is struck is known by where it
// hangs. Which of hers goes for which of them is board.ts `strikesPart`; what each has is on its plate.

import { subjectOf } from "../../skin/cast.ts";
import { p as C } from "../../skin/palette.ts";
import type { Board, Kin } from "./board.ts";
import type { Measure, Pt } from "./measure.ts";
import { clamp } from "./measure.ts";
import type { Actor, Goal, Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { strand } from "./skin-paint.ts";
import { FIG } from "../shape.tsx";

/** Where each hangs (or swims, with no stem): the two that strike in front, the brood behind them under the hunter's life. `stem`: where its stalk leaves the sail and where it comes to its picture, in halves of either's width. */
const HANGS: Readonly<Record<string, { readonly at: (m: Measure) => Pt; readonly stem?: readonly [from: number, to: number]; readonly ink?: string }>> = {
  war_mouth: { at: (m) => ({ x: m.front - 196, y: m.y(436) }), stem: [-0.34, 0.7], ink: "#7a7ce6" },
  war_sting: { at: (m) => ({ x: m.front - 22, y: m.y(476) }), stem: [-0.04, 0.12], ink: "#5f68dc" },
  // Broken off, the back half swims by itself under the front one.
  fire_half: { at: (m) => ({ x: m.front - 30, y: m.y(500) }) },
  // On a desk low on the bed, under the rule beneath the hunter's life: that lay over the upper half of it (a player, 2026-12-28).
  war_brood: { at: (m) => ({ x: m.W - 176, y: m.y(m.phone ? 560 : 604) }), stem: [0.36, 0.04], ink: "#6f74e0" },
};
const hangOf = (k: Pick<Kin, "art">) => HANGS[subjectOf(k.art)?.id ?? ""];
export const hangsAt = (k: Pick<Kin, "art">, m: Measure): Pt | null => hangOf(k)?.at(m) ?? null;

/** How one of them hangs: it sways on its stalk, and one that will strike is drawn up for it. */
export function partGoal(k: Kin, g: Goal, sway: (hz: number, by: number) => number): void {
  g.rot = sway(0.9, 0.05);
  g.tense = k.dies === null && k.does === "strike" ? 1 : 0;
  g.tired = 0;
  g.beside = false;
}

/** The stalks, behind every body: each from the sail to whoever hangs by it, till that one is down. */
export function paintStalks(g: G, s: Scene): void {
  const { board: b, clock } = s;
  if (b.hunter?.body == null) return;
  const H = s.actor(b.hunter.fig);
  if (H === undefined || H.gone) return;
  for (const k of b.kin) {
    const hang = hangOf(k);
    const a = s.actor(k.fig);
    if (hang?.stem === undefined || a === undefined || a.gone) continue;
    const alpha = clamp(a.fade) * (1 - 0.7 * clamp(a.dead)) * clamp(H.fade);
    if (alpha < 0.02) continue;
    const from = { x: H.x + H.w * 0.5 * hang.stem[0], y: H.y + H.h * 0.4 };
    const to = { x: a.x + a.w * 0.5 * hang.stem[1], y: a.y - a.h * 0.5 + 7 };
    const pts = strand(from, to, { sag: Math.min(26, Math.abs(to.x - from.x) * 0.1), wave: s.calm ? 0 : 5, phase: clock * 1.3 + a.seed }, 26);
    const way = new Path2D();
    pts.forEach((q, i) => (i === 0 ? way.moveTo(q.x, q.y) : way.lineTo(q.x, q.y)));
    g.save();
    g.globalAlpha = alpha;
    g.lineCap = "round";
    g.lineJoin = "round";
    for (const [ink, wide] of [[C.ink, 13], [hang.ink!, 8.5], ["rgba(214,222,255,.55)", 2]] as const) {
      g.strokeStyle = ink;
      g.lineWidth = wide;
      g.stroke(way);
    }
    g.restore();
  }
}

/** The bodies of it that stand, as they are drawn. */
export const bodiesOf = (s: Pick<Scene, "board" | "actor">): readonly Actor[] =>
  [...(s.board.hunter?.body == null || s.board.hunter.body.plate.toughness === 0 ? [] : [s.board.hunter.fig]), ...s.board.kin.filter((k) => k.part).map((k) => FIG.foe(k.uid))].flatMap((id) => s.actor(id) ?? []).filter((a) => !a.gone && a.dead < 0.5);
