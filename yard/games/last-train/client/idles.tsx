// Her smoke where she stands in a page's own picture and not on the stage: in the engine shed her engine is before the
// shed's wall, and the stage's smoke would be behind it. The same painted rolls as there (rail/rolls.ts), two puffs a
// second out of her stack, going up and curling; with the player's motion off they hang there, as over her on the stage.
//
// Regression (a stranger's look, 2026-12-24): she smoked on the platform, and a moment later in the shed her stack was cold.

import type { CSSProperties } from "react";
import { PUFF, puffAt } from "./near-css.ts";
import { ROLLS, SMOKE, roll } from "./rail/rolls.ts";
import type { Model } from "./shape.tsx";
import { moves } from "./staged.tsx";

/** Her stack's mouth on her picture, shares of its width and height, and how wide a puff ends, of her width. */
const MOUTH = { x: 0.177, y: 0.045, puff: 0.135 } as const;
const [W, H] = [192, 128];

const drawn = new Map<number, readonly string[]>();
/** The three rolls in an act's colours as addresses of pictures; none where nothing can be drawn. */
function rollsOf(act: 1 | 2 | 3): readonly string[] {
  if (typeof document === "undefined") return [];
  let urls = drawn.get(act);
  if (urls === undefined) {
    urls = ROLLS.flatMap((_, i) => {
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [W, H];
      const c = canvas.getContext("2d");
      if (c === null) return [];
      roll(c, i, ...SMOKE[act]);
      return [canvas.toDataURL()];
    });
    drawn.set(act, urls);
  }
  return urls;
}

/** It lies under her in the frame her picture fills, so it comes out from behind the rim of the stack. */
export function Idles(props: { readonly model: Model; readonly act: number }) {
  const rolls = rollsOf(Math.max(1, Math.min(3, props.act)) as 1 | 2 | 3);
  const live = moves(props.model);
  const at: CSSProperties = { position: "absolute", left: `${(MOUTH.x - MOUTH.puff / 2) * 100}%`, top: `${MOUTH.y * 100}%`, width: `${MOUTH.puff * 100}%`, aspectRatio: `${W} / ${H}`, marginTop: `${(-MOUTH.puff / 2) * (H / W) * 100}%`, backgroundSize: "100% 100%" };
  return (
    <span aria-hidden="true" data-idles={live ? "moves" : "still"} style={{ position: "absolute", inset: 0 }}>
      {rolls.length > 0 &&
        Array.from({ length: PUFF.n }, (_, i) => (
          <span key={i} style={{ ...at, backgroundImage: `url(${rolls[i % rolls.length]!})`, animationDelay: `${(-PUFF.ms * i) / PUFF.n}ms`, ...puffAt((i + 0.4) / PUFF.n, i % 2 === 0 ? 1 : -1) }} />
        ))}
    </span>
  );
}
