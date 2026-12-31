// The title, and the page of boards a run on Hard may begin with: her name, sprayed (sprayed.tsx), over their words and
// controls (title.tsx; laid out by sheet.ts), and behind them a bare wall with a gateway into the city, as wide as the page
// (art/painted/title.py), and Scuff on her board before it, as she is painted in the fights (skin/cover.tsx). One picture for
// both, so she rides on from the one page to the other. A still of her stands there until she comes (skin/site.tsx), and for
// a browser with no 3D.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { unavailable } from "../../../packages/shell/src/cinema/available.ts";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art, Picture } from "../../../packages/shell/src/ui/Art.tsx";
import { hasBeenFree } from "./done.ts";
import { storyFrom } from "./newcomer.ts";
import { paceOf, usePaceVars } from "./pace.ts";
import type { Shape } from "./shape.tsx";
import { ART, PLATE, TITLE_STILL } from "./shape.tsx";
import { Opening, useOpens } from "./opening.tsx";
import { SPRAYED, SprayedName } from "./sprayed.tsx";
import { OpeningBehind } from "./story-page.tsx";
import { CoverPicture } from "./skin/site.tsx";
import type { RidesOut } from "./title.tsx";
import { Boards, TitleWords } from "./title.tsx";
import { rides } from "./touches.ts";
import { RODE_OUT } from "./turns.ts";

/** Where she rides, by the page's form. */
const RIDES = {
  desk: { x: 0.72, wheels: 0.87, tall: 0.46 },
  phone: { x: 0.775, wheels: 0.92, tall: 0.53 },
} as const;

/** The words on a desk are laid out in the px of this page, and drawn as much smaller as his is. */
const PAGE = { w: 1728, h: 934 } as const;

/** Where the words and her name stand on a page `w` by `h`: the title's name fills the left half, over the boards it is half as large in the corner. */
function wordsOn(form: "desk" | "phone", w: number, h: number, boards: boolean) {
  if (form === "desk") {
    const k = Math.min(w / PAGE.w, h / PAGE.h);
    return { k, w: w / k, h: h / k, name: boards ? { x: 82, y: 40, scale: 0.5 } : { x: 64, y: 52, scale: 1 }, under: 0 };
  }
  // The boards need nearly all of a phone's height: her name is smaller over them, and not there on the lowest.
  const scale = boards ? (h < 360 ? 0 : Math.min(0.3, (h - 290) / SPRAYED.h)) : Math.min(0.5, (h - 158) / SPRAYED.h);
  const y = boards && scale > 0 ? 4 : 10;
  return { k: 1, w, h, name: { x: 12, y, scale }, under: Math.round(y + SPRAYED.h * scale) };
}

/** On her way out of the picture (skin/cover.tsx `LEAVES`) this long, in ms at Normal, she is past its edge, and what comes next comes from behind her. */
const LEAVES_MS = 420;

/**
 * As a run begins she rides out of the picture, once, and then it does: `leaves` while she does. A press on the way there
 * begins it at once. Nothing is waited for where nothing moves, or before the live picture stands.
 */
function useRideOut(clock: ViewClock, pace: number, up: boolean) {
  const [leaves, setLeaves] = useState<{ readonly began: number; readonly pace: number } | null>(null);
  const run = useRef<(() => void) | null>(null);
  // Nothing of the way she went last time stands on the page any more.
  useEffect(() => document.documentElement.removeAttribute(RODE_OUT), []);
  useEffect(() => {
    if (leaves === null) return;
    let done = false;
    const go = (): void => {
      if (done) return;
      done = true;
      document.documentElement.setAttribute(RODE_OUT, "");
      run.current?.();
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
  const ride: RidesOut = (begin) => {
    if (run.current !== null) return;
    if (!up || pace === 0) return begin();
    run.current = begin;
    rides("out", pace);
    setLeaves({ began: clock.now(), pace });
  };
  return { leaves, ride };
}
type ViewClock = ReturnType<typeof useStore>["clock"];

/** The painting behind the title, 3 to 2, stands on the page's foot, so that she rides on its paving on every page. In it the gateway, as shares of it (art/painted/title.py), and what the city behind that has `more` to each side. */
const PAINTING = 1536 / 1024, GATE = { x: 0.63477, y: 0.06445, w: 0.25586, h: 0.68848, more: 0.01693 } as const;
const FAR = `@keyframes skate-far { 25% { transform: translateX(${(100 * GATE.more * 0.6) / (GATE.w + 2 * GATE.more)}%) } 75% { transform: translateX(${(-100 * GATE.more * 0.6) / (GATE.w + 2 * GATE.more)}%) } }`;
/** What of it lives: the city behind the gateway goes a little to and fro, and the wall stands still. Laid over the painting once both parts are here. */
function Gate(props: { readonly w: number; readonly h: number }) {
  const { picture } = useStore().game.art, city = picture("thing/title_city"), wall = picture("thing/title_gate"), [here, setHere] = useState(0);
  const { w, h } = props, high = Math.max(h, w / PAINTING), wide = high * PAINTING;
  if (city === null || wall === null) return null;
  const at = { position: "absolute", left: (w - wide) / 2 + GATE.x * wide, top: h - high + GATE.y * high, width: GATE.w * wide, height: GATE.h * high } as const, one = (): void => setHere((n) => n + 1);
  return (
    <div style={{ ...at, overflow: "hidden", opacity: here < 2 ? 0 : 1 }}>
      <style>{FAR}</style>
      <Picture url={city} onHere={one} style={{ position: "absolute", left: -GATE.more * wide, top: 0, width: (GATE.w + 2 * GATE.more) * wide, height: "100%", animation: here < 2 ? undefined : "skate-far 39s ease-in-out infinite" }} />
      <Picture url={wall} onHere={one} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </div>
  );
}

export function Cover(props: ViewProps<Shape>) {
  usePaceVars();
  const store = useStore();
  storyFrom(store, !store.played);
  const { shell } = useSnap();
  const { w, h } = props.box.size;
  const form = props.box.form ?? "desk";
  const at = RIDES[form];
  // Somebody whom no board is laid out for has no page of them: whatever asks for it has the title.
  const boards = shell.screen === "newRun" && (store.dealsNow()?.offered.length ?? 0) > 0;
  const words = wordsOn(form, w, h, boards);
  const tall = h * at.tall;
  const still = store.clock.frozen() || levelOf(shell.settings.motion) === "off";
  const [up, setUp] = useState(false), [golden] = useState(hasBeenFree);
  const [opening, endOpening] = useOpens(still), opens = opening && !boards;
  const { leaves, ride } = useRideOut(store.clock, still ? 0 : paceOf(shell.settings), up);
  const side = { w: tall * TITLE_STILL.wide, h: tall * TITLE_STILL.high };
  return (
    <div {...(opens ? { "data-opens": "" } : {})} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div aria-hidden="true" data-region="cover-picture" style={{ position: "absolute", inset: 0, isolation: "isolate", pointerEvents: "none" }}>
        {(up || unavailable()) && <OpeningBehind box={props.box} />}
        <Art artKey={PLATE.home} w={w} h={h} fit="cover" />
        {!still && <Gate w={w} h={h} />}
        {/* She stands where the live picture will have her, and is gone before it comes: two of her are never seen through each other. */}
        <div data-cover-still="" style={{ position: "absolute", left: w * at.x - side.w * TITLE_STILL.x, top: h * at.wheels - side.h * TITLE_STILL.wheels, width: side.w, height: side.h, opacity: up ? 0 : 1 }}>
          <Art artKey={`char/${ART.hero}/${golden ? TITLE_STILL.golden : TITLE_STILL.pose}`} w={side.w} h={side.h} fit="contain" />
        </div>
        {!unavailable() && <CoverPicture still={still} golden={golden} at={at} clock={store.clock} leaves={leaves} onUp={() => setUp(true)} onTrick={rides} />}
        {/* The page's own dark under the words, gone by the time it reaches her. */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, var(--back) 8%, transparent 58%)", opacity: 0.42 }} />
      </div>
      <div data-cover={boards ? "new-run" : "title"} {...(leaves === null ? {} : { "data-rides-out": "" })} style={{ position: "absolute", left: 0, top: 0, width: words.w, height: words.h, transform: `scale(${words.k})`, transformOrigin: "0 0", "--under-name": `${words.under}px`, "--k": words.k } as CSSProperties}>
        {words.name.scale > 0 && <SprayedName scale={words.name.scale} style={{ position: "absolute", left: words.name.x, top: words.name.y }} />}
        {boards ? <Boards ride={ride} /> : <TitleWords ride={ride} />}
      </div>
      {opens && <Opening onEnd={endOpening} />}
    </div>
  );
}
