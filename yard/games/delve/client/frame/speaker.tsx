// The sign of the switch for all sound (the shell's ui/Sound.tsx): on its stone (corner.tsx) and on the title.

import { Drawn } from "../../../../packages/shell/src/ui/Sound.tsx";
import { INK } from "../skin.tsx";

const ink = (d: string, fill: string): string => `<path d="${d}" fill="${fill}" stroke="${INK.key}" stroke-width="1.4" stroke-linejoin="miter"/>`, cut = (d: string, w: number, of: string): string => `<path d="${d}" fill="none" stroke="${of}" stroke-width="${w}" stroke-linejoin="miter"/>`;
const STRUCK = "M3 2.4L21.4 21.6";
/** Cut square, as his deck and his map are, and pale where it lies on a dark plate; struck through in the ink of a hit while nothing is heard. */
function drawn(cone: string, waves: string): { readonly on: string; readonly off: string } {
  const horn = ink("M1.6 8.4H7L13 2.6V21.4L7 15.6H1.6Z", cone) + ink("M1.6 8.4H7V15.6H1.6Z", INK.paper);
  return { on: horn + cut("M16.4 8.2L18.2 12L16.4 15.8M19.6 4.8L22.8 12L19.6 19.2", 2.2, waves), off: horn + cut(STRUCK, 5, INK.key) + cut(STRUCK, 2.4, INK.hit) };
}
const SIGNS = { stone: drawn(INK.slate, INK.unread), plate: drawn(INK.paperDim, INK.paper) } as const;
export const Speaker = (props: { readonly size: number; readonly lies: keyof typeof SIGNS }) => <Drawn size={props.size} {...SIGNS[props.lies]} />;
