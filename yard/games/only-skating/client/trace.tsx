// Whoever went down the hole meets one of the undercity again, once, later in the run: a picture with a sign, that asks
// nothing and does nothing. Which one is the seed's, among those she met there and not the one who came up with her:
//
// - the worms, in Act 2's first Shop, among the customers;
// - Lost Property, at Act 2's first Stash, with a card of her first deck in its mouth that she no longer has;
// - the Inspector, at that Stash;
// - Bedtime, at the Rest before Act 2's boss, which every road ends in: on a road that met no Shop, or no Stash, whoever
//   would have been there waits here;
// - Quiet Please, among the Last Park's crowd as it asks what she came to do (crowd.tsx).

import type { ReactNode } from "react";
import type { CardFaceView, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { offerView } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { PartKey } from "../content/keys.ts";
import { fight, part } from "../content/keys.ts";
import type { Figure } from "./quits.tsx";
import { FIGURES, SIGN, Standing } from "./quits.tsx";
import type { SkateObs, Trace } from "./shape.tsx";
import { mechOf } from "./shape.tsx";
import { faceOf } from "./table.tsx";

type Who = Trace["who"];

/** Each of them: the fight she met it in, the part it comes up as, its figure, how tall it stands (a share of the page's height), and its sign. */
const BACK: Readonly<Record<Who, { readonly met: string; readonly quits?: PartKey; readonly figure: Figure; readonly tall: number; readonly says: string }>> = {
  worms: { met: "a1-under-robe", quits: "can_of_worms", figure: FIGURES.handful, tall: 0.2, says: "Just browsing" },
  lost: { met: "a1-under-hush", quits: "finders_keepers", figure: FIGURES.lost, tall: 0.3, says: "Yours?" },
  inspector: { met: "a1-under-safety", quits: "stamp_of_approval", figure: FIGURES.inspector, tall: 0.42, says: "Not up to code" },
  bedtime: { met: "a1-under-safety", figure: FIGURES.bedtime, tall: 0.46, says: "You're late" },
  quiet: { met: "a1-under-hush", figure: FIGURES.quiet, tall: 0.5, says: "Shhh" },
};
const WHO: readonly Who[] = ["worms", "lost", "inspector", "bedtime", "quiet"];
/** The kind of stop each of them turns up at in Act 2, the first of it she comes to. */
const PLACE: Readonly<Record<Exclude<Who, "quiet">, "shop" | "stash" | "rest">> = { worms: "shop", lost: "stash", inspector: "stash", bedtime: "rest" };

/** Which of them this run meets again; null for a run that never went down. */
function whoOf(state: GameState): Who | null {
  const { run } = state;
  const may = WHO.filter((w) => {
    const { met, quits } = BACK[w];
    return run.closed.includes(fight(met)) && (quits === undefined || !run.relics.includes(part(quits)));
  });
  return may.length === 0 ? null : may[(run.seed as number) % may.length]!;
}

/** A card of her first deck she no longer has, as it was. */
function lostCard(g: Game, state: GameState): CardFaceView | null {
  const left = Object.values(state.run.deck).map((c) => c.card);
  for (const id of g.content.starterDeck) {
    const at = left.indexOf(id);
    if (at < 0) return offerView(g, { card: id, tier: 0 }, new Set(), state.run);
    left.splice(at, 1);
  }
  return null;
}

/** Whether she stands at Act 2's first stop of this kind, or, on a road that met none, at the Rest every road ends in. */
function atFirst(obs: Observation, kind: "shop" | "stash" | "rest"): boolean {
  const map = obs.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  if (map === undefined || here === undefined || obs.run.act !== 2) return false;
  const met = map.stops.filter((s) => s.been === "taken" && s.kind === kind);
  if (kind !== "rest" && met.length > 0) return met.length === 1 && here.kind === kind;
  return here.kind === "rest" && here.row === map.rows - 1;
}

/** Who has turned up on this page, or null. */
export function traceIn(g: Game, state: GameState, obs: Observation): Trace | null {
  const who = whoOf(state);
  if (who === null) return null;
  if (who === "quiet") return (mechOf(obs)?.line.crowd?.asks ?? null) === null ? null : { who };
  if (obs.screen.view === "encounter" || !atFirst(obs, PLACE[who])) return null;
  const card = who === "lost" ? lostCard(g, state) : null;
  return card === null ? { who } : { who, card };
}

/** Them, on the foot of a box `w` by `h`, at its left or its right, `foot` over it where something stands there; or in the row they are put in (`row`). A picture, never a control. */
export function TurnedUp(props: { readonly o: Observation | null; readonly w: number; readonly h: number; readonly side: "left" | "right" | "row"; readonly foot?: number }): ReactNode {
  const phone = useForm() === "phone";
  const trace = (props.o as SkateObs | null)?.trace;
  if (trace === undefined) return null;
  const { figure, tall: share, says } = BACK[trace.who];
  const tall = props.h * share;
  return (
    <div data-region="turned-up" data-who={trace.who} aria-hidden="true" className="col" style={{ ...(props.side === "row" ? { alignSelf: "center" } : { position: "absolute", [props.side]: props.w * 0.03, bottom: (props.foot ?? 0) + props.h * 0.03 }), alignItems: "center", gap: phone ? 3 : 8, pointerEvents: "none" }}>
      <span className="display" style={{ ...SIGN, transform: "rotate(-3deg)", fontSize: phone ? "var(--fs-sm)" : "var(--fs-lg)" }}>{says}</span>
      <span style={{ position: "relative" }}>
        <Standing figure={figure} tall={tall} />
        {trace.card !== undefined && (
          <span style={{ position: "absolute", left: "38%", top: "43%", transform: "rotate(11deg)" }}>
            <Card face={faceOf(trace.card, 0)} w={Math.round(tall * 0.34)} h={Math.round(tall * 0.48)} />
          </span>
        )}
      </span>
    </div>
  );
}
