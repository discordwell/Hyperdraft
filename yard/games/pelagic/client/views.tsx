// Pelagic's pages (packages/shell/src/game.ts `Views`): the title and the fight, the pages between two hunts out of their
// part of the script (pages.tsx), and the picture an act begins on, over its first page. Where the run is, is route.ts's.
// The title waits for this file, so what is drawn after it is never imported here (packages/shell/test/first-script.test.ts).

import { useEffect, useRef } from "react";
import type { DesignBox, Rect, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { SKIN_INKS, Waiting } from "../../../packages/shell/src/app/waiting.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { GANG_DRAWER, KEEPSAKE_DRAWER, MAP_DRAWER } from "./drawers.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { layerOf } from "./grid.tsx";
import { Again, Fight, PAGES, type Pages, SettingsPage, fightKeys, sceneOf } from "./later.tsx";
import type { Dressed } from "./pages.tsx";
import { SERVICE, route } from "./route.ts";
import { ScenePage } from "./scenes.tsx";
import type { ActBegun, Model, Shape } from "./shape.tsx";
import { ART, pageObs } from "./shape.tsx";
import { Title } from "./title.tsx";
import { TRIAL, triedNow } from "./trying.ts";
import { TritonAlone } from "./triton.tsx";

// ---- the picture an act begins on, over its first page --------------------------------------------------------------------

/** The act whose picture stands over the page now: the one just begun, once its slope is the page. */
export function begunNow(m: Pick<Model, "obs" | "shown" | "local">): ActBegun | null {
  const o = pageObs(m);
  return m.local.scene !== null && o?.run.act === m.local.scene && o.screen.view === "board" ? m.local.scene : null;
}

/** The picture an act begins on, over the whole window; a press anywhere, CONTINUE or a key goes on to its slope. */
function Begun(props: ViewProps<Shape>) {
  const act = begunNow(props.model);
  const go = useRef<HTMLButtonElement>(null);
  // CONTINUE takes the focus, so Enter and Space go on; Escape does by the slice's `cancel`.
  useEffect(() => go.current?.focus({ preventScroll: true }), [act]);
  if (act === null) return null;
  const on = () => props.send({ kind: "local", msg: { t: "scene", act: null } });
  return (
    <div data-region="scene-over" onClick={on} style={{ position: "absolute", inset: 0 }}>
      <ScenePage
        picture={ART.act(act, pageObs(props.model)?.won ?? null)}
        region="scene-picture"
        box={props.box}
        level={levelOf(props.model.shell.settings.motion)}
        right={
          <TipButton buttonRef={go} focusOpens={false} words={{ title: "Continue", line: "On to the slope." }} data-control="scene-continue" data-move-on="scene" style={{ flex: "none" }} onClick={(e) => (e.stopPropagation(), on())}>
            CONTINUE
          </TipButton>
        }
      />
    </div>
  );
}

// ---- the pages -------------------------------------------------------------------------------------------------------------

/** A page between two hunts. Come to before its part of the script, it says that the game is on its way, as the shell says it of a fight. */
function Between(props: Dressed & { readonly page: keyof Pages["pages"] }) {
  const { it, lost } = useLater(PAGES);
  const { title } = useStore().game.words;
  if (it === null) return lost ? <Again part={PAGES} /> : <Waiting title={title} inks={SKIN_INKS} at="absolute" />;
  const { page, ...rest } = props, Page = it.pages[page];
  return <Page {...rest} />;
}

/** The whole page. */
const whole = ({ size }: DesignBox): Rect => ({ x: 0, y: 0, w: size.w, h: size.h });

/** The pages, dressed as `dress` says (dress.tsx), or plain with none. */
export function viewsOf(dress: Dress | null): Views<Shape> {
  const between = (page: keyof Pages["pages"]): Views<Shape>["run"] => (p) => <Between {...p} dress={dress} page={page} />;
  const drawer = (name: keyof Pages["drawers"]): Views<Shape>["run"] => function Drawer(p) {
    const Here = useLater(PAGES).it?.drawers[name];
    return Here === undefined ? null : <Here {...p} />;
  };
  return {
    // One page to React, so Maren goes on without a cut from the title to how hard and back.
    title: Title,
    run: between("run"),
    layer: layerOf,
    fight: Fight,
    reward: between("reward"),
    rest: between("rest"),
    services: { [SERVICE.fence]: between("shop"), [SERVICE.unknown]: between("unknown"), [SERVICE.treasure]: between("treasure") },
    ending: between("ending"),
    drawers: { [GANG_DRAWER]: drawer(GANG_DRAWER), [MAP_DRAWER]: drawer(MAP_DRAWER), [KEEPSAKE_DRAWER]: drawer(KEEPSAKE_DRAWER) },
    // Both are pages of their own over the page she is on, and the run's signs lie over them.
    full: { [GANG_DRAWER]: whole, [MAP_DRAWER]: whole },
    // The cards a page offers lie in the map's own open water (map-over.tsx).
    keepsOffers: () => true,
    corner: function Corner(p) {
      const Signs = useLater(PAGES).it?.RunCorner;
      return Signs === undefined ? null : <Signs {...p} />;
    },
    sound: TritonAlone,
    settings: SettingsPage,
    route,
    // The picture is a page of its own: `scene:<act>` (page.ts SCENE_OVER).
    over: (m) => {
      // A boss opened directly (trying.ts) is followed by no page of a run.
      const tried = triedNow() === null ? null : TRIAL.now().it, o = tried === null ? null : pageObs(m);
      if (tried !== null && o !== null && o.screen.view !== "encounter" && o.screen.view !== "board") return { name: `${SCENE_OVER}:trial`, view: tried.AfterTrial };
      const act = begunNow(m);
      return act === null ? null : { name: `${SCENE_OVER}:${act}`, view: Begun };
    },
    stage: sceneOf,
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}

export const views: Views<Shape> = viewsOf(DRESS);
