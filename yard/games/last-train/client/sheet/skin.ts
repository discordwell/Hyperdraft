// The inks of the chart's country (sheet/land.tsx), an act each: the game's own (../skin.tsx) are the machines', the
// line's and the furniture's. Every colour of the client lives in a skin file (test/art.test.tsx).

/** An act's land: the sky's top and foot, five steps of ground from the far edge to the near, a mark on it and a pale one, its stone. */
export type LandInks = { readonly sky: readonly [string, string]; readonly ground: readonly string[]; readonly mark: string; readonly pale: string; readonly field: string };

const LANDS: Readonly<Record<number, LandInks>> = {
  1: { sky: ["#45297E", "#A58AD6"], ground: ["#8E70C1", "#8568B8", "#7B5FAE", "#7257A4", "#694F9B"], mark: "#4A3574", pale: "#A78FD2", field: "#8E9A8A" },
  2: { sky: ["#234A8A", "#8DBBE2"], ground: ["#6A90BD", "#6187B4", "#587DAA", "#5074A0", "#486B97"], mark: "#2C4569", pale: "#8FB2D6", field: "#7E9FAF" },
  3: { sky: ["#1D5544", "#8FD6A0"], ground: ["#5A9782", "#528D79", "#4A8370", "#427967", "#3B6F5E"], mark: "#234A3E", pale: "#86B89F", field: "#7C8494" },
};
export const landInks = (act: number): LandInks => LANDS[act] ?? LANDS[1]!;

/** What an ink is lit toward, the works' steam and the mesas of the last act's skyline. */
export const LIT = "#FFFFFF";
export const STEAM = "#DCEBF7";
export const MESA = "#7E6AA8";
