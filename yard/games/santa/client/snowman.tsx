// The snowman before a hard house. (the owner, 2026-12-25: "a snowman in front of every Elite would make for a good visual signal; you don't have to
// say it but players can see quickly") So nothing says it.

import type { ReactNode } from "react";
import { Ink } from "./ink.tsx";
import type { Area } from "./town.ts";

/** From his foot at (0, 0), a hundred high. */
export function Snowman(props: { readonly area: Area; readonly dark: boolean }): ReactNode {
  return (
    <g>
      <path d="M-24 -46L-42 -62M-37 -58L-45 -55M24 -48L43 -64M38 -60L46 -58" stroke="var(--k)" strokeWidth="4.4" strokeLinecap="round" fill="none" />
      <Ink d="M-29 -2C-40 -18 -27 -38 0 -38S40 -18 29 -2C18 4 -18 4 -29 -2Z" fill="#f6f9ff" w={4} /><path d="M29 -2C40 -16 32 -33 12 -37C26 -26 26 -8 8 1C16 2 24 1 29 -2Z" fill="#a9bdf0" />
      <Ink d="M-22 -38C-30 -52 -18 -66 0 -66S30 -52 22 -38C14 -32 -14 -32 -22 -38Z" fill="#f6f9ff" w={4} /><path d="M22 -38C29 -50 22 -62 9 -65C19 -56 19 -42 6 -35C13 -34 19 -35 22 -38Z" fill="#a9bdf0" />
      <Ink d="M-16 -64C-22 -76 -12 -86 0 -86S22 -76 16 -64C10 -59 -10 -59 -16 -64Z" fill="#f6f9ff" w={4} />
      <circle cx="-6" cy="-75" r="2.6" fill="var(--k)" /><circle cx="6" cy="-75" r="2.6" fill="var(--k)" /><circle cx="0" cy="-52" r="2.8" fill="var(--k)" /><circle cx="0" cy="-43" r="2.8" fill="var(--k)" />
      <path d="M-1 -72L-17 -67L-1 -67Z" fill="#e8792c" stroke="var(--k)" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M-18 -63C-8 -57 10 -57 18 -63L18 -57C10 -51 -8 -51 -18 -57ZM8 -56L18 -57L17 -40L9 -40Z" fill="var(--coat)" stroke="var(--k)" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M-20 -84H20M-13 -86V-104H13V-86" fill="var(--k)" stroke="var(--k)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><path d="M-13 -90H13" stroke="var(--coat)" strokeWidth="5" />
    </g>
  );
}
