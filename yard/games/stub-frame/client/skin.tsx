// The frame fixture's skin (packages/shell/src/game.ts `Skin`): the client template's plain look with the frame's inks
// (`ShellTokens.frame`): a pale page round the window, the window's line, a hot mark for the face's ring and the
// progress line's fill, and a caption's ink. Every colour of this client lives here (the colour lint).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { plain } from "../../../harness/scaffold/client/skin.tsx";

const INK = { page: "#e9e3d3", line: "#2a2f38", mark: "#d83f8f", trough: "#a7afbb", caption: "#1f3a33", onCaption: "#efe9dc", face: "#7a4f7d", eye: "#efe9dc", pupil: "#16181d" } as const;

export const framed: Skin = {
  ...plain,
  id: "framed",
  title: "Framed",
  tokens: { ...plain.tokens, frame: { page: INK.page, line: INK.line, mark: INK.mark, trough: INK.trough, caption: { fill: INK.caption, text: INK.onCaption } } },
};

/** The inks of the host's face, drawn in code (index.tsx). */
export const FACE = { fur: INK.face, eye: INK.eye, pupil: INK.pupil, mark: INK.mark } as const;

export const skins: SkinSet = { skins: [framed], pick: () => framed };
