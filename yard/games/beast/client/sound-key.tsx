// The switch for all sound (the shell's ui/Sound.tsx) as his camera has it: in the corner of a run (run-corner.tsx) and on the title.

import type { CSSProperties } from "react";
import { Drawn, SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { KEY_FACE } from "./keys.ts";
import { QUIET_SVG, speakerSvg } from "./skin.tsx";

/** The speaker on a key of the camera: a loud card's, and the one struck out that his menu has. */
export const SoundKey = (props: { readonly style: CSSProperties }) => <SoundButton style={{ ...KEY_FACE, ...props.style }}><Drawn on={speakerSvg(3)} off={QUIET_SVG} size={24} /></SoundButton>;
