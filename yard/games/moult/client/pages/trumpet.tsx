// The switch for all sound (the shell's ui/Sound.tsx) on a page with no tabs to it: the title, a picture of the story, the last
// page. S is the key she sheds her shell by (tabkeys.ts).

import { Drawn, SoundButton } from "../../../../packages/shell/src/ui/Sound.tsx";
import { TRUMPET } from "./leather.ts";

const inked = (d: string): string => `<g fill="currentColor" fill-rule="evenodd">${d.replaceAll('"C"', '"currentColor"')}</g>`;
export const Trumpet = (props: { readonly className?: string }) => (
  <SoundButton row {...props}>
    <Drawn size={26} on={inked(TRUMPET.body + TRUMPET.sounds)} off={inked(TRUMPET.body + TRUMPET.still)} />
  </SoundButton>
);
