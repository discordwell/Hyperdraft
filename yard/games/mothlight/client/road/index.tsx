// The road's pages, and which of them the board is: the chart, a cove, or what stands in the dark water.

import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { closes } from "../../../../packages/shell/src/ui/click.ts";
import { game } from "../../content/index.ts";
import type { Model, MothObs, Shape } from "../engine.tsx";
import { paceOf } from "../pace.ts";
import { stopsOpen } from "../grid.tsx";
import { Chart } from "./chart.tsx";
import { Cove, bedShown, sleptAt } from "./cove.tsx";
import { Dark } from "./dark.tsx";
import { Deeds } from "./deeds.tsx";
import { Quiet } from "./place.tsx";
import { LastPage as Ending } from "./ending.tsx";
import { Shop as Market } from "./shop.tsx";
import { lightSale } from "./sale.ts";
import { lostStood } from "../water.ts";

type Props = ViewProps<Shape>;
export const obsOf = (props: Props): MothObs | null => props.model.shown ?? props.model.obs;
export const moves = (props: Props): boolean => levelOf(props.model.shell.settings.motion) !== "off" && props.model.shell.settings.speed !== "instant";

/** Which of the run's stops it is at. */
export const stopOf = (o: MothObs): string => `${o.run.act} ${o.run.map?.at ?? ""}`;

/** The answer the page shows now, where anything moves. */
export const deedNow = (model: Model) => (paceOf(model) === 0 ? null : model.deed);

export function RoadPage(props: Props) {
  const { box, model, send } = props;
  const o = obsOf(props);
  if (o === null || o.screen.view !== "board") return null;
  const { lit } = model;
  if (lit?.run.map !== undefined && model.shell.settings.speed !== "instant") return <Chart key={`lit-${lit.run.act}`} box={box} map={lit.run.map} road={lit.road} lantern={lit.lantern} act={lit.run.act} open={{}} moving={moves(props)} onLit={() => send({ kind: "local", msg: { t: "swept" } })} />;
  const deed = deedNow(model);
  if (o.road.choice !== null) return <><Dark key={o.road.choice.stop} box={box} act={o.run.act} choice={o.road.choice} deck={o.run.deck} given={deed?.answer ?? null} />{deed !== null && <Deeds deed={deed} act={o.run.act} pace={paceOf(model)} send={send} />}</>;
  const off = (what: string) => model.legal.find(l => l.action.t === "offDuty" && l.action.what === what)?.key ?? null;
  if (off("rest") !== null || off("study") !== null) return <Cove box={box} act={o.run.act} rest={off("rest")} study={off("study")} bed={bedShown(model.legal, o.run, o.screen.restHeals, sleptAt(o))} hp={o.run.hp} most={o.run.maxHp} heals={o.screen.restHeals} upgrades={game.content.economy.studyUpgrades} company={o.road.company} />;
  if (o.run.map === undefined) return null;
  return <Chart key={o.run.act} box={box} map={o.run.map} road={o.road} lantern={o.lantern} act={o.run.act} open={stopsOpen(model.legal)} moving={moves(props)} note={model.rest === null ? moves(props) && o.run.map.at !== null ? null : model.got : `+${model.rest.heal} health`} />;
}

/** The chart as the drawer named `map` has it, over a fight or another page. A press on the open water puts it away; what says something under the pointer stays to be read. */
export function ChartOver(props: Props) {
  const o = obsOf(props), close = closes(() => props.send({ kind: "drawer", open: "map" }));
  if (o?.run.map === undefined) return null;
  return <div onClick={e => e.target instanceof Element && e.target.closest('button, [role="img"]') === null && close(e)}>
    <Chart box={props.box} map={o.run.map} road={o.road} lantern={o.lantern} act={o.run.act} open={{}} moving={false} />
    <Quiet name="Back" control="chart-close" onClick={close} style={{ position: "absolute", right: 14, top: 78 }} />
  </div>;
}

export function Shop(props: Props) {
  const o = obsOf(props);
  return o?.screen.view === "fence" ? <Market box={props.box} act={o.run.act} stop={stopOf(o)} stock={o.screen} gold={o.run.gold} deck={o.run.deck} legal={props.model.legal} light={lightSale(props.model.legal, o.road.sale, o.lantern.lit)} sold={o.road.sold} /> : null;
}

export function LastPage(props: Props) {
  const o = obsOf(props);
  return o?.screen.view === "over" ? <Ending box={props.box} stood={lostStood(props.model)} won={o.screen.result === "won"} run={o.run} road={o.road} send={props.send} /> : null;
}
