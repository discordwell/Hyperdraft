/** The two faces a board is lettered in, both in the repository under the Open Font License. */
export const FACES = {
  sign: "packages/client/src/shared/ui/faces/league-gothic-400-normal.woff2",
  words: "games/last-train/client/fonts/archivo-words.woff2",
} as const;
export type Face = keyof typeof FACES;
