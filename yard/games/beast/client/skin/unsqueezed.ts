/**
 * How a figure of iron is drawn that the stage has `x` by `y` of its size: the stage squeezes a figure flatter by a part and six tenths of that broader (packages/shell/src/stage/rig.ts `sx`, `sy`), and what is
 * left without it is how large it is on its way: what makes good the rest is `wide` and `tall`. `foot`: how far under its middle it stands, in its heights; `up`: what keeps it on the floor, for the stage has its middle over
 * its feet by so much of its height (stage.tsx `UNIT`, `MIDDLE`).
 */
export function unsqueezed(x: number, y: number, foot = -.5): { readonly wide: number; readonly tall: number; readonly up: number } {
  const size = (x + .6 * y) / 1.6;
  return { wide: size / x, tall: size / y, up: (size / y - 1) * (.53 / .92 + foot) };
}
