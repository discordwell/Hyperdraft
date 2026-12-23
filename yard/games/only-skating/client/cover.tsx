// The title and the new-run page: her name, sprayed (sprayed.tsx), over the shell's own words and controls
// (packages/shell/src/app/Title.tsx, NewRun.tsx; laid out by sheet.ts), and behind them the whole page wide Scuff on her
// board under the city's bells, drawn by the look's own code as the fights are (skin/cover.tsx). One picture for both, so
// she rides on from the one page to the other. The city's plate and her own final stand under it until it comes
// (skin/site.tsx), and for a browser with no 3D.

import type { CSSProperties } from "react";
import { NewRun } from "../../../packages/shell/src/app/NewRun.tsx";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { unavailable } from "../../../packages/shell/src/cinema/available.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { PLAN_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { PLAN_PAGE, openWiki } from "../../../packages/shell/src/wiki/store.ts";
import type { Shape } from "./shape.tsx";
import { ART, PLATE } from "./shape.tsx";
import { SPRAYED, SprayedName } from "./sprayed.tsx";
import { CoverPicture } from "./skin/site.tsx";

/** Where she rides, by the page's form. */
const RIDES = {
  desk: { x: 0.72, wheels: 0.87, tall: 0.54 },
  phone: { x: 0.8, wheels: 0.92, tall: 0.62 },
} as const;

/** The words on a desk are laid out in the px of this page, and drawn as much smaller as his is. */
const PAGE = { w: 1728, h: 934 } as const;

/** Where the words and her name stand on a page `w` by `h`: the title's name fills the left half, the new-run page's is half as large in the corner. */
function wordsOn(form: "desk" | "phone", w: number, h: number, newRun: boolean) {
  if (form === "desk") {
    const k = Math.min(w / PAGE.w, h / PAGE.h);
    return { k, w: w / k, h: h / k, name: newRun ? { x: 82, y: 40, scale: 0.5 } : { x: 64, y: 52, scale: 1 }, under: 0 };
  }
  const scale = newRun ? Math.min(0.3, (h - 200) / SPRAYED.h) : Math.min(0.5, (h - 140) / SPRAYED.h);
  const y = newRun ? 4 : 10;
  return { k: 1, w, h, name: { x: 12, y, scale }, under: Math.round(y + SPRAYED.h * scale) };
}

export function Cover(props: ViewProps<Shape>) {
  const store = useStore();
  const { shell } = useSnap();
  const { w, h } = props.box.size;
  const form = props.box.form ?? "desk";
  const at = RIDES[form];
  const newRun = shell.screen === "newRun";
  const words = wordsOn(form, w, h, newRun);
  const tall = Math.round(h * at.tall);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div aria-hidden="true" data-region="cover-picture" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Art artKey={PLATE.home} w={w} h={h} fit="cover" />
        <div style={{ position: "absolute", left: Math.round(w * at.x - tall / 2), top: Math.round(h * at.wheels) - tall, width: tall, height: tall }}>
          <Art artKey={`char/${ART.hero}/idle`} w={tall} h={tall} fit="contain" />
        </div>
        {!unavailable() && <CoverPicture still={store.clock.frozen() || levelOf(shell.settings.motion) === "off"} at={at} clock={store.clock} />}
        {/* The page's own dark under the words, gone by the time it reaches her. */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, var(--back) 8%, transparent 58%)", opacity: 0.88 }} />
      </div>
      <div data-cover={newRun ? "new-run" : "title"} style={{ position: "absolute", left: 0, top: 0, width: words.w, height: words.h, transform: `scale(${words.k})`, transformOrigin: "0 0", "--under-name": `${words.under}px` } as CSSProperties}>
        <SprayedName scale={words.name.scale} style={{ position: "absolute", left: words.name.x, top: words.name.y }} />
        {newRun ? <NewRun /> : <Title more={store.planned && <TipButton words={PLAN_TIP} data-control="plan" onClick={() => openWiki(PLAN_PAGE)}>PLAN A RUN</TipButton>} />}
      </div>
    </div>
  );
}
