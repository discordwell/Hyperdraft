// The fight and the game's pictures as the rest of the client reads them: a part that comes behind the title (deep.ts; the
// shell's app/later.ts). The shell says it is loading where a fight is reached first, and a picture's frame stands bare
// until it is here. Nothing else of the client may import what deep.ts does, or the title waits for it again
// (packages/shell/test/first-script.test.ts).

import { useState } from "react";
import type { Drawn, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { laterTheatre } from "../../../packages/shell/src/cinema/later.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Settings } from "../../../packages/shell/src/ui/Settings.tsx";
import type { Shape } from "./shape.tsx";

export const DEEP = later(() => import("./deep.ts"));
export type Deep = typeof import("./deep.ts");

export const WaterStage = laterTheatre(DEEP, (m) => m.WaterStage);

/** The drawing made in code for an art key. */
export const drawing = (key: string): Drawn => (size) => DEEP.now().it?.drawing(key)(size) ?? `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"/>`;

/** The fight's page. Where the part was given up on, a way to ask for it again. */
export function Fight(props: ViewProps<Shape>) {
  const { it } = useLater(DEEP);
  if (it !== null) return <it.Fight {...props} />;
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
      <UiButton onClick={() => void DEEP.want()}>TRY AGAIN</UiButton>
    </div>
  );
}

/** The settings, a patch of sea floor (bed.tsx). Opened before the drawings are here they are the shell's own page, till they are shut. */
export function SettingsPage(props: ViewProps<Shape>) {
  const [deep] = useState(DEEP.now);
  return deep.it === null ? <Settings /> : <deep.it.SeaBed {...props} />;
}

export const fightKeys: NonNullable<Views<Shape>["keys"]> = (e, m, send) => DEEP.now().it?.fightKeys(e, m, send) ?? false;

export const sceneOf: Views<Shape>["stage"] = (m, box) => DEEP.now().it?.sceneOf(m, box) ?? null;
