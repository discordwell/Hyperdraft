// The frame's own signs, the same in every game: the wiki's book, and what its frame needs. A game's own signs come out of
// its table (ui/Glyph.tsx). The book is in the corner of every page of a run; the rest comes with the frame.

import type { ReactNode } from "react";

const line = { fill: "none", stroke: "currentColor", strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** The arrow on the shell's UNDO (ui/UndoButton.tsx); the wiki shows it over the words on how far UNDO goes. */
export const UNDO_ARROW = <path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" style={{ ...line, strokeWidth: 2.2 }} />;

const FRAME_SIGNS = {
  book: (
    <>
      <path d="M12 5.6C9.6 3.9 6.2 3.4 2.8 3.9v13.7c3.4-.5 6.8 0 9.2 1.7 2.4-1.7 5.8-2.2 9.2-1.7V3.9c-3.4-.5-6.8 0-9.2 1.7Z" {...line} strokeWidth={2.2} />
      <path d="M12 5.6v13.7" {...line} strokeWidth={2} />
      <path d="M15.2 2.6h3.6v7.6l-1.8-1.6-1.8 1.6Z" fill="currentColor" />
    </>
  ),
  find: (
    <>
      <circle cx={10.5} cy={10.5} r={6.5} {...line} strokeWidth={2.6} />
      <path d="M15.5 15.5 21 21" {...line} strokeWidth={3} />
    </>
  ),
  link: <path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2" {...line} strokeWidth={2.2} />,
  plus: <path d="M12 4.5v15M4.5 12h15" {...line} strokeWidth={3} />,
  x: <path d="M6 6l12 12M18 6 6 18" {...line} strokeWidth={3} />,
  on: <path d="M9 5l7 7-7 7" {...line} strokeWidth={3} />,
  list: (
    <>
      <path d="M9 5.5h11.5M9 12h11.5M9 18.5h11.5" {...line} strokeWidth={2.6} />
      <path d="M3.4 5.5h1.2M3.4 12h1.2M3.4 18.5h1.2" {...line} strokeWidth={3} />
    </>
  ),
  back: <path d="M20.5 12H4.5M11 5l-7 7 7 7" {...line} strokeWidth={3} />,
  undo: UNDO_ARROW,
} satisfies Readonly<Record<string, ReactNode>>;
export type FrameSign = keyof typeof FRAME_SIGNS;

export const Sign = (props: { readonly name: FrameSign; readonly size?: number | string; readonly className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" width={props.size} height={props.size} {...(props.className === undefined ? {} : { className: props.className })} style={{ flex: "none", display: "block" }}>
    {FRAME_SIGNS[props.name]}
  </svg>
);
