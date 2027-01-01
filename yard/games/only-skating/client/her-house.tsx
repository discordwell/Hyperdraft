// Her Highness's house (skin/cutouts/house.ts), told by the fight: how many of them look at Scuff, one for each card of the
// kind she called that lies in her line; where Her Highness stands once she is out; each great leap of hers, as it lands; and
// that she is down. Nothing waits for any of it.

import { useEffect, useRef } from "react";
import type { EnemyView } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { foe } from "../content/keys.ts";
import type { Draws, FightLayout } from "./shape.tsx";
import { HOUSE_SAYS } from "./skin/cutouts/house.ts";
import { play } from "./spot-play.ts";
import { useSince } from "./sum.tsx";
import { heardNow } from "./touches.ts";

/** The move that brings the house down, by its name (content/park.ts). */
export const LEAP = "Grand Jeté";
/** From when she draws back for it until she is with Scuff, ms at Normal. */
const LANDS = 620;

const HER = foe("receiver");
/** Whether she has gone down for good: the fight is won, and she is no longer among those who stand. */
export const isOver = (all: readonly Pick<EnemyView, "enemy">[], standing: readonly Pick<EnemyView, "enemy">[], won: boolean): boolean => won && all.some((e) => e.enemy === HER) && !standing.some((e) => e.enemy === HER);

/** `n`: the cards of the called kind in Scuff's line as the page shows it now. `line`: Her Highness's own (`LineView.herLine`). `draws`: who has just drawn back for a blow. `over`: she is down for good. */
export function HerHouse(props: { readonly n: number; readonly foes: readonly Pick<EnemyView, "uid" | "enemy" | "intent">[]; readonly line: readonly string[] | null; readonly draws: Draws | null; readonly over: boolean; readonly l: FightLayout }) {
  const { n, foes, draws, over, l } = props, store = useStore();
  const her = foes.find((e) => e.enemy === HER), uid = (her?.uid as number | undefined) ?? null, stands = l.foes.find((f) => f.uid === uid), last = useRef<{ x: number; y: number } | null>(null);
  if (stands !== undefined) last.current = { x: (stands.feet.x - l.stage.x) / l.stage.w, y: (stands.feet.y - l.stage.y) / l.stage.h };
  const where = last.current, out = uid !== null || over, leaping = her?.intent?.name === LEAP && uid !== null && draws?.foe === uid ? draws : null;
  // The leap she is in counts from the moment she lands it on Scuff, and her line has it once the turn is over.
  const t = useSince(leaping), this_ = leaping === null ? null : `${leaping.replay}:${leaping.at}`, landed = useRef<string | null>(null);
  if (t !== null && t >= LANDS) landed.current = this_;
  const lands = this_ !== null && landed.current === this_, leaps = (props.line ?? []).filter((m) => m === LEAP).length + (lands ? 1 : 0);
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  useEffect(() => play(HOUSE_SAYS.turned, n), [n]);
  useEffect(() => play(HOUSE_SAYS.out, out ? 1 : 0, where ?? undefined), [out, where?.x]);
  useEffect(() => play(HOUSE_SAYS.leaps, leaps), [leaps]);
  useEffect(() => {
    if (lands) heardNow([{ sound: "house.applauds" }]);
  }, [lands]);
  useEffect(() => play(HOUSE_SAYS.over, over ? 1 : 0), [over]);
  useEffect(() => {
    if (still) store.stageApi?.draw();
  }, [still, n, out, leaps, over]);
  return null;
}
