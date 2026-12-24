// The Wattle Hurdle, the relic she starts with. As long as it halves what the foes do it stands on the ground before her and
// is not among her belongings: it goes there from its place in the margin, and back again. So whoever looks at the fight
// sees why the numbers are half as large, and no word under her health has to say it.

import { useLayoutEffect, useRef, useState } from "react";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { usePace } from "../pages/goes.tsx";
import { HERO } from "../table.tsx";
import { INK } from "../inks.ts";

/** From the margin to the ground and back, ms at normal speed. */
const GOES_MS = 420;
/** Its place among her belongings, or where all of them are if the margin has no room for each. */
const HOME = '[data-region="relics"]', MINE = `${HOME} [aria-label^="Wattle Hurdle"]`;
/** What of its square picture is the hurdle itself, shares of the square. */
const DRAWN = { x: 0.02, y: 0.17, w: 0.96, h: 0.65 } as const;
/** Cut out with a rim of bare leaf, as everybody on the ground is. */
const RIM = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${INK.flake})`).join(" ");

/** Under the figures, over the ground (book/Leaf.tsx). Where it is comes with the scene (scene.ts). */
export function Hurdle(props: Pick<StageProps, "scene">) {
  const { rect, figures } = props.scene, mood = figures.find((f) => f.id === HERO)?.mood, stands = mood?.["hurdle"] !== undefined, pace = usePace();
  const [there, setThere] = useState(stands), on = useRef<HTMLSpanElement>(null), was = useRef(stands), last = useRef({ x: 0, y: 0, w: 0 });
  if (stands) last.current = { x: mood!["hurdle"]!, y: mood!["hurdleOn"]!, w: mood!["hurdleWide"]! };
  if (stands && !there) setThere(true);
  useLayoutEffect(() => {
    if (was.current === stands || !there) return;
    was.current = stands;
    const it = on.current, home = (document.querySelector(MINE) ?? document.querySelector(HOME))?.getBoundingClientRect();
    if (it === null || home === undefined || pace === 0) { if (!stands) setThere(false); return; }
    it.getAnimations().forEach((a) => a.cancel());
    const r = it.getBoundingClientRect(), away = { translate: `${home.left + home.width / 2 - r.left - r.width / 2}px ${home.top + home.height / 2 - r.top - r.height / 2}px`, scale: home.width / r.width }, here = { translate: "0 0", scale: 1 };
    const goes = it.animate(stands ? [away, here] : [here, away], { duration: GOES_MS * pace, easing: stands ? "cubic-bezier(.3,0,.3,1.15)" : "ease-in-out", fill: "forwards" });
    if (!stands) goes.onfinish = () => setThere(false);
  }, [stands, there]);
  if (!there) return null;
  const { x, y, w } = last.current, size = w / DRAWN.w;
  return (
    <span ref={on} data-region="hurdle-picture" aria-hidden="true" style={{ ...at({ x: rect.x + x - DRAWN.x * size, y: rect.y + y - DRAWN.y * size, w: size, h: size }), filter: RIM }}>
      <style>{`${MINE} > * { visibility: hidden; }`}</style>
      <Art artKey="relic/wedge" w={size} h={size} fit="contain" />
    </span>
  );
}

/** What it says when it is pointed at: over the figures, which its picture is under. */
export function HurdleSays(props: { readonly at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; /** A card is held, and who is under the pointer is whom it is for. */ readonly held: boolean }) {
  const tip = useTip({ title: "Wattle Hurdle", line: "Foes do half damage this turn, as long as you stay Soft." }, { page: "r:wedge" });
  return <span {...tip} data-region="hurdle" role="img" aria-label="Wattle Hurdle: foes do half damage this turn, as long as you stay Soft." style={{ ...at(props.at), pointerEvents: props.held ? "none" : "auto" }} />;
}
