// The bench's views: its own fight (fight.tsx) and shop (fence.tsx), and every other page the client template's, drawn from the bench's model
// read as the template's (`asTemplate`): the chassis's part of what is seen, and the legal actions that are the
// chassis's own, by the same keys. The run layer is the template's dig grid, through Views.layer.

import type { ComponentType } from "react";
import type { Legal, ViewProps, Views } from "../../../../packages/shell/src/game.ts";
import type { Model as TModel, Shape as TShape } from "../../../../harness/scaffold/client/engine.tsx";
import { views as template } from "../../../../harness/scaffold/client/views.tsx";
import type { Model, Shape } from "./engine.tsx";
import { SLOTS } from "./engine.tsx";
import { Fight, fireKey } from "./fight.tsx";
import { PhoneFight } from "./phone/fight.tsx";
import { DeskFence, PhoneFence } from "./fence.tsx";
import { PhoneReward, PhoneRest, PhoneRun, PhoneStudy } from "./phone/pages.tsx";
import { phoneScene } from "./phone/table.ts";

/** The bench's model as the template's: the chassis's observation and view, and the chassis's own legal actions. */
export function asTemplate(m: Model): TModel {
  const legal = m.legal.flatMap((l): Legal<TShape>[] => (l.action.t === "inner" ? [{ key: l.key, action: l.action.action }] : []));
  // No scene: the bench's run is no map's, and it draws no panel over its pages.
  return { obs: m.obs?.inner ?? null, shown: m.shown?.inner ?? null, view: m.view?.inner ?? null, legal, aim: null, dug: m.dug, rest: m.rest, scene: 0, fired: null, shell: m.shell };
}

/**
 * A page on the box's form (game.ts `DesignBox.form`): the bench's phone page where it has one (phone/pages.tsx), else
 * the template's, which fits a phone's box as it is (the deck's drawer). It gives no ending: the shell draws its own there.
 */
const formed =
  (T: ComponentType<ViewProps<TShape>>, P: ComponentType<ViewProps<TShape>> = T) =>
  (props: ViewProps<Shape>) => {
    const V = props.box.form === "phone" ? P : T;
    return <V box={props.box} model={asTemplate(props.model)} send={props.send as never} />;
  };

const PHONE_SERVICES: Readonly<Record<string, ComponentType<ViewProps<TShape>>>> = { study: PhoneStudy };

/** The shop on the box's form (fence.tsx), its deck open to take a card out as the bench's slice holds it. */
function FormFence(props: ViewProps<Shape>) {
  const F = props.box.form === "phone" ? PhoneFence : DeskFence;
  return <F box={props.box} model={asTemplate(props.model)} send={props.send as never} removing={props.model.removing} open={(open) => props.send({ kind: "local", msg: { t: "removing", open } })} />;
}

/** The fight on the box's form: the desk's table (fight.tsx), or the phone's (phone/fight.tsx). */
function FormFight(props: ViewProps<Shape>) {
  return props.box.form === "phone" ? <PhoneFight {...props} /> : <Fight {...props} />;
}

export const views: Views<Shape> = {
  run: formed(template.run, PhoneRun),
  layer: (m) => template.layer(asTemplate(m)),
  fight: FormFight,
  reward: formed(template.reward, PhoneReward),
  rest: template.rest === null ? null : formed(template.rest, PhoneRest),
  services: Object.fromEntries(Object.entries(template.services).map(([k, v]) => [k, k === "fence" ? FormFence : formed(v, PHONE_SERVICES[k])])),
  drawers: Object.fromEntries(Object.entries(template.drawers).map(([k, v]) => [k, formed(v)])),
  corner: formed(template.corner!),
  full: template.full!,
  wide: template.wide!,
  drawerRoom: (name, m, box) => template.drawerRoom!(name, asTemplate(m), box),
  route: (m, shell) => template.route(asTemplate(m), shell),
  over: () => null,
  stage: (m, box) => (box.form === "phone" ? phoneScene(asTemplate(m), box, SLOTS) : template.stage(asTemplate(m), box)),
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
