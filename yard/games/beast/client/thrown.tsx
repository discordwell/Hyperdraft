// The lock the Doorman throws where he comes back with SCP-2317, over the stage (2026-12-24, as asked; skin/lock-throw.ts has its whole way): off
// the rail, out of his hand, on to the Beast and to the floor, where it lies until the next turn begins. With motion off it
// lies there at once. It is the picture of the open locks on the rail, and the stage has his arm.

import type { Rect } from "../../../packages/shell/src/game.ts";
import { type Chained, LockDrawn, lockHangs } from "./chained.tsx";
import { useMoves, usePace } from "./door.tsx";
import { HERO, thingFigure } from "./shape.tsx";
import { THROW, type LockAt, type Stood, lockAt } from "./skin/lock-throw.ts";

/** How many steps its way is drawn in. */
const STEPS = 48;
/** How long it takes to be gone, as the next turn begins. */
const GOES_MS = 180;
const placed = ({ x, y, turn, big }: LockAt): string => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${big.toFixed(3)})`;

export function ThrownLock(props: { readonly x: Chained; readonly cage: Rect; readonly bow: number; readonly theatre: boolean; readonly stands: ReadonlyMap<string, Stood> }) {
  const { x, cage, stands } = props, moves = useMoves(), pace = usePace();
  const him = x.flies === undefined ? undefined : stands.get(thingFigure(x.flies.by)), beast = stands.get(HERO);
  if (x.flies === undefined || him === undefined || beast === undefined) return null;
  const { lock, gone } = x.flies, { k, ...hangs } = lockHangs(cage, lock, props.bow);
  const at = (t: number): string => placed(lockAt(t, { ...hangs, big: 1 }, him, beast));
  const way = Array.from({ length: STEPS + 1 }, (_, i) => `${((100 * i) / STEPS).toFixed(2)}% { transform: ${at((THROW.lies * i) / STEPS)}; }`).join(" ");
  return (
    <div data-thrown-lock={gone ? "gone" : String(lock)} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: "var(--z-live)", pointerEvents: "none", opacity: gone ? 0 : 1, ...(moves ? { transition: `opacity ${pace * GOES_MS}ms` } : {}) }}>
      {moves && <style>{`@keyframes beast-lock-flies { ${way} }`}</style>}
      <div style={{ position: "absolute", left: 0, top: 0, transform: at(THROW.lies), ...(moves ? { animation: `beast-lock-flies ${pace * THROW.lies}ms linear both` } : {}) }}>
        <LockDrawn is="off" k={k} theatre={props.theatre} />
      </div>
    </div>
  );
}
