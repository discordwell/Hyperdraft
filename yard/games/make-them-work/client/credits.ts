// The page CREDITS, reached from the title and the settings (packages/protocol credits.ts): whose letters the game uses, and
// that it is a parody, for since 2026-12-31 logos of real companies hang in some of its pictures.

import { type Credits, creditOf } from "../../../packages/protocol/src/credits.ts";

const OPEN_FONT = "the SIL Open Font License 1.1";

export const CREDITS: Credits = [
  { title: "Parody", lines: [{ line: "This is a parody. The companies whose logos hang in some of its pictures had no part in it.", page: null }] },
  { title: "Music", lines: [{ line: "Music made with Suno.", page: null }] },
  {
    title: "Letters",
    lines: [
      creditOf({ title: "Archivo Narrow", by: "The Archivo Narrow Project Authors", licence: OPEN_FONT, page: "https://github.com/Omnibus-Type/ArchivoNarrow" }),
      creditOf({ title: "Kalam", by: "Indian Type Foundry", licence: OPEN_FONT, page: "https://github.com/itfoundry/kalam" }),
    ],
  },
];
