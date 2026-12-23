// The title and the new-run page: her name, sprayed (sprayed.tsx), over the shell's own words and controls
// (packages/shell/src/app/Title.tsx, NewRun.tsx; laid out by sheet.ts), and behind them the whole page wide Scuff on her
// board under the city's bells, drawn by the look's own code as the fights are (skin/cover.tsx). One picture for both, so
// she rides on from the one page to the other. The city's plate and her own final stand under it until it comes
// (skin/site.tsx), and for a browser with no 3D.

import { game } from "../content/index.ts";
import { underIt } from "./hard.ts";
import type { CSSProperties, MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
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
import { storyFrom } from "./next.ts";
import { paceOf, usePaceVars } from "./pace.ts";
import type { Shape } from "./shape.tsx";
import { ART, PLATE } from "./shape.tsx";
import { SPRAYED, SprayedName } from "./sprayed.tsx";
import { CoverPicture } from "./skin/site.tsx";
import { rides } from "./touches.ts";

/** What each setting does, under it. */
const UNDER = underIt(game.content);

/** Where she rides, by the page's form. */
const RIDES = {
  desk: { x: 0.72, wheels: 0.87, tall: 0.46 },
  phone: { x: 0.8, wheels: 0.92, tall: 0.53 },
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

/** Her still as the live picture has her in its first frame: so many times her height there, its middle and its foot beside hers (both of that height). */
const STILL = { size: 2.07, across: -0.037, under: 0.14 } as const;

/** On her way out of the picture (skin/cover.tsx `LEAVES`) this long, in ms at Normal, she is past its edge, and what comes next comes from behind her. */
const LEAVES_MS = 420;
/** What starts a run on the new-run page: START, and a deal laid out in its place. */
const STARTS = '[data-control="start"], [data-deal]';

/**
 * On START she rides out of the picture, and then the run begins: `leaves` while she does. A press on the way there begins
 * it at once. Nothing is waited for where nothing moves, or before the live picture stands.
 */
function useRideOut(clock: ViewClock, pace: number, up: boolean) {
  const [leaves, setLeaves] = useState<{ readonly began: number; readonly pace: number } | null>(null);
  const pressed = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (leaves === null) return;
    let done = false;
    const go = (): void => {
      if (done) return;
      done = true;
      pressed.current?.click();
    };
    clock.loop(() => {
      if (!done && clock.now() - leaves.began >= LEAVES_MS * leaves.pace) go();
      return !done;
    });
    addEventListener("pointerdown", go, true);
    addEventListener("keydown", go, true);
    return () => {
      done = true;
      removeEventListener("pointerdown", go, true);
      removeEventListener("keydown", go, true);
    };
  }, [leaves, clock]);
  const onClickCapture = (e: MouseEvent<HTMLElement>): void => {
    const start = (e.target as Element).closest<HTMLElement>(STARTS);
    if (start === null || leaves !== null || !up || pace === 0) return;
    e.stopPropagation();
    pressed.current = start;
    rides("out", pace);
    setLeaves({ began: clock.now(), pace });
  };
  return { leaves, onClickCapture };
}
type ViewClock = ReturnType<typeof useStore>["clock"];

export function Cover(props: ViewProps<Shape>) {
  usePaceVars();
  const store = useStore();
  storyFrom(store);
  const { shell } = useSnap();
  const { w, h } = props.box.size;
  const form = props.box.form ?? "desk";
  const at = RIDES[form];
  const newRun = shell.screen === "newRun";
  const words = wordsOn(form, w, h, newRun);
  const tall = h * at.tall;
  const still = store.clock.frozen() || levelOf(shell.settings.motion) === "off";
  const [up, setUp] = useState(false);
  const { leaves, onClickCapture } = useRideOut(store.clock, still ? 0 : paceOf(shell.settings), up);
  const side = tall * STILL.size;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div aria-hidden="true" data-region="cover-picture" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <Art artKey={PLATE.home} w={w} h={h} fit="cover" />
        {/* She stands where the live picture will have her, and is gone before it comes: two of her are never seen through each other. */}
        <div data-cover-still="" style={{ position: "absolute", left: w * at.x + tall * STILL.across - side / 2, top: h * at.wheels + tall * STILL.under - side, width: side, height: side, opacity: up ? 0 : 1 }}>
          <Art artKey={`char/${ART.hero}/idle`} w={side} h={side} fit="contain" />
        </div>
        {!unavailable() && <CoverPicture still={still} at={at} clock={store.clock} leaves={leaves} onUp={() => setUp(true)} onTrick={rides} />}
        {/* The page's own dark under the words, gone by the time it reaches her. */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, var(--back) 8%, transparent 58%)", opacity: 0.88 }} />
      </div>
      <div data-cover={newRun ? "new-run" : "title"} {...(leaves === null ? {} : { "data-rides-out": "" })} onClickCapture={onClickCapture} style={{ position: "absolute", left: 0, top: 0, width: words.w, height: words.h, transform: `scale(${words.k})`, transformOrigin: "0 0", "--under-name": `${words.under}px` } as CSSProperties}>
        <SprayedName scale={words.name.scale} style={{ position: "absolute", left: words.name.x, top: words.name.y }} />
        {newRun ? <NewRun says={UNDER} /> : <Title newRunSays={false} more={store.planned && <TipButton words={PLAN_TIP} data-control="plan" onClick={() => openWiki(PLAN_PAGE)}>PLAN A RUN</TipButton>} />}
      </div>
    </div>
  );
}
