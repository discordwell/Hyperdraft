// The bench's views: its own fight (fight.tsx), and every other page the client template's, drawn from the bench's model
// read as the template's (`asTemplate`): the chassis's part of what is seen, and the legal actions that are the
// chassis's own, by the same keys. The run layer is the template's dig grid, through Views.layer.

import type { ComponentType } from "react";
import type { Legal, ViewProps, Views } from "../../../../packages/shell/src/game.ts";
import type { Model as TModel, Shape as TShape } from "../../../../harness/scaffold/client/engine.tsx";
import { views as template } from "../../../../harness/scaffold/client/views.tsx";
import type { Model, Shape } from "./engine.tsx";
import { Fight, fireKey } from "./fight.tsx";

/** The bench's model as the template's: the chassis's observation and view, and the chassis's own legal actions. */
export function asTemplate(m: Model): TModel {
  const legal = m.legal.flatMap((l): Legal<TShape>[] => (l.action.t === "inner" ? [{ key: l.key, action: l.action.action }] : []));
  // No scene: the bench's run is no map's, and it draws no panel over its pages.
  return { obs: m.obs?.inner ?? null, shown: m.shown?.inner ?? null, view: m.view?.inner ?? null, legal, aim: null, dug: m.dug, rest: m.rest, scene: 0, shell: m.shell };
}

/** A template page drawn on the bench's model; what it sends (an action by its key, a drawer, the title) is the same. */
const page =
  (T: ComponentType<ViewProps<TShape>>) =>
  (props: ViewProps<Shape>) => <T box={props.box} model={asTemplate(props.model)} send={props.send as never} />;

export const views: Views<Shape> = {
  run: page(template.run),
  layer: (m) => template.layer(asTemplate(m)),
  fight: Fight,
  reward: page(template.reward),
  rest: template.rest === null ? null : page(template.rest),
  services: Object.fromEntries(Object.entries(template.services).map(([k, v]) => [k, page(v)])),
  ending: page(template.ending),
  drawers: Object.fromEntries(Object.entries(template.drawers).map(([k, v]) => [k, page(v)])),
  route: (m, shell) => template.route(asTemplate(m), shell),
  over: () => null,
  stage: (m, box) => template.stage(asTemplate(m), box),
  // F fires the bench.
  keys: (e, m, send) => {
    const fire = fireKey(m.legal);
    if (e.key.toLowerCase() === "f" && fire !== null && template.route(asTemplate(m), m.shell).view === "fight") {
      send({ kind: "act", key: fire });
      return true;
    }
    return false;
  },
};
