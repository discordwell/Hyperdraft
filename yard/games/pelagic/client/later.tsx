// The fight and the game's pictures as the rest of the client reads them: a part that comes behind the title (deep.ts; the
// shell's app/later.ts). The shell says it is loading where a fight is reached first, and a picture's frame stands bare
// until it is here. Nothing else of the client may import what deep.ts does, or the title waits for it again
// (packages/shell/test/first-script.test.ts).

import type { Drawn, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { laterTheatre } from "../../../packages/shell/src/cinema/later.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Shape } from "./shape.tsx";

export const DEEP = later(() => import("./deep.ts"));
export type Deep = typeof import("./deep.ts");

export const WaterStage = laterTheatre(DEEP, (m) => m.WaterStage);

/** The drawing made in code for an art key. */
export const drawing = (key: string): Drawn => (size) => DEEP.now().it?.drawing(key)(size) ?? `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"/>`;

/** A page drawn with it. Where the part was given up on, a way to ask for it again. */
const page = (which: "Fight" | "Won") => function Later(props: ViewProps<Shape>) {
  const { it } = useLater(DEEP);
  const It = it?.[which];
  if (It !== undefined) return <It {...props} />;
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
      <UiButton onClick={() => void DEEP.want()}>TRY AGAIN</UiButton>
    </div>
  );
};
export const Fight = page("Fight");
/** The page after a hunt, which stands in the hunt's own water (reward.tsx). */
export const Won = page("Won");

export const fightKeys: NonNullable<Views<Shape>["keys"]> = (e, m, send) => DEEP.now().it?.fightKeys(e, m, send) ?? false;

export const sceneOf: Views<Shape>["stage"] = (m, box) => DEEP.now().it?.sceneOf(m, box) ?? null;
