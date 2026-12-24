// A Style whose own doing brings its moment again does not answer itself (mechanics/line/effects.ts `answering`): its plaque
// lights as it does its part and is then struck through, as a feat already spent is, so she sees which card the circle
// ended on. The rule is among its words under the pointer (mechanics/line/words.ts `endsAt`).

import type { CardFace } from "../../../packages/shell/src/game.ts";
import type { Fired } from "../../../packages/shell/src/ui/InPlay.tsx";
import { plaquesOf } from "../../../packages/shell/src/ui/InPlay.tsx";

/** The card that did something last; `stops`: and does it no more this time. */
export type Lit = Fired & { readonly stops?: true };

const STOPS_MS = 1600;

/** The stroke through the plaque of the card that stopped; nothing for one that did not, or lies in no plaque. */
export function Stopped(props: { readonly fired: Lit | null; readonly faces: readonly CardFace[] }) {
  const { fired } = props;
  const on = fired?.stops === true ? plaquesOf(props.faces).find((p) => p.uids.includes(fired.uid)) : undefined;
  if (fired === null || on === undefined) return null;
  // The name goes by turns, so the same card stopped twice is struck twice.
  const name = `skate-stops-${fired.n % 2}`;
  return (
    <style data-stopped={on.uids[0]}>{`@keyframes ${name} { 0%, 14% { opacity: 1; transform: scaleX(0) } 34%, 80% { opacity: 1; transform: none } 100% { opacity: 0; transform: none } }
[data-in-play][data-card-uid="${on.uids[0]}"] > span::after { content: ""; position: absolute; left: 5px; right: 5px; top: calc(50% - 1.5px); height: 3px; border-radius: 2px; background: var(--hot); transform-origin: 0 50%; opacity: 0; pointer-events: none; animation: ${name} ${STOPS_MS}ms ease-out }`}</style>
  );
}
