// The triton's shell that all sound is switched by (the shell's ui/Sound.tsx), in its bubble: one of a run's signs
// (corner.tsx), and by itself over the pictures of the story. Apart from those signs, which come behind the title.

import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { HEARD, SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { bubbleArt, tritonArt } from "../skin/line.ts";
import { cornerRoom } from "./frame.ts";
import type { Shape } from "./shape.tsx";

export const Bubble = (props: { readonly each: number }) => <span data-hangs="" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0 }} dangerouslySetInnerHTML={{ __html: bubbleArt(props.each) }} />;

/** The shell, 48 by 34, four fifths of its bubble wide. */
export function Triton({ each }: { readonly each: number }) {
  const k = (0.8 * each) / 48;
  return (
    <>
      <Bubble each={each} />
      {(["on", "off"] as const).map((is) => (
        <span key={is} {...HEARD[is]} aria-hidden="true" style={{ position: "absolute", left: (each - 48 * k) / 2, top: (each - 34 * k) / 2, transform: `scale(${k})`, transformOrigin: "0 0" }} dangerouslySetInnerHTML={{ __html: tritonArt[is] }} />
      ))}
    </>
  );
}

/** Where the snail is on a page of a run. */
export function TritonAlone({ box }: ViewProps<Shape>) {
  const { each, top, right, gap } = cornerRoom(box.form === "phone");
  return (
    <div style={{ position: "relative", width: each + right, height: each + top }}>
      <SoundButton style={{ position: "absolute", minWidth: 0, minHeight: 0, padding: 0, background: "none", left: -gap / 2, top, width: each, height: each }}><Triton each={each} /></SoundButton>
    </div>
  );
}
