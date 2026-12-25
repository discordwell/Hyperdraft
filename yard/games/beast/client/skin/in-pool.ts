// Where SCP-106 is in his pool, as his figure has it from one picture to the next (big/scp_106.ts): he goes down through it,
// it slides over the floor to the Beast, and he comes up there, all of it his body's own while the stage has him at his place.
// The page draws what he holds in his chest by it (../in-wall.tsx). No three, so that the page may import it.

export type InPool = {
  /** How far his chest is from where it is at his place, across and down, in the heights the page gives him. */
  readonly across: number;
  readonly down: number;
  /** How far down in it he is, 0 to 1: with half of it his chest is under. */
  readonly sunk: number;
};

let is: InPool | null = null;
export const inPoolIs = (now: InPool | null): void => {
  is = now;
};
export const inPool = (): InPool | null => is;
