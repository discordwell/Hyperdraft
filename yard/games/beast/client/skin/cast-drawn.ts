// How far each boss is drawn round the place it stands on by the 3D stage, all of it, in its own heights: to the left, to the
// right, and up from its feet; at rest, and as its next move, its own rule or its sleep has it stand (skin/foe-acts.ts). Two
// at once have a line of their own where that is more than both, or much less. The ring round it and every press on it go by
// these (aim.ts `bodies`). The cast itself comes behind the title (site.tsx), so they are written down here;
// test/whole-row.test.tsx measures every one and says the line to write. A figure with no line goes by its size at rest: the
// ordinary things' bodies are being made anew, and get their lines after that (2026-12-24).

export type Round = readonly [left: number, right: number, up: number];

export const CAST_DRAWN: Readonly<Record<string, Readonly<Record<string, Round>> & { readonly rest: Round }>> = {
  "enemy/beast_a2_scp_1471": { rest: [0.19, 0.19, 0.99], lays: [0.54, 0.19, 0.99], lays_by: [0.62, 0.19, 0.99], sleeps: [0.32, 0.19, 0.76] },
  "enemy/beast_a2_scp_3199": { rest: [0.36, 0.34, 1], cranes: [0.21, 0.51, 0.93], egg: [0.26, 0.28, 0.71], tiny: [0.57, 0.35, 1.08], sleeps: [0.25, 0.34, 0.71], "egg+cranes": [0.23, 0.31, 0.71], "tiny+cranes": [0.34, 0.4, 0.91] },
  "enemy/beast_a3_gate_two": { rest: [0.53, 0.54, 1], bows: [0.64, 0.54, 0.98], flaps: [0.53, 0.54, 1.01], winds: [0.42, 0.71, 1.09], rings: [0.53, 0.55, 1.05], reaches: [0.7, 0.49, 1.04], opens: [0.62, 0.63, 0.95], sleeps: [0.58, 0.59, 0.99] },
  "enemy/beast_director": { rest: [0.44, 0.5, 2.17], braced_2: [0.44, 0.5, 2.17], orders: [0.44, 0.5, 2.17], switches: [0.44, 0.5, 2.17], sleeps: [0.44, 0.5, 2.17] },
  "enemy/beast_grey": { rest: [0.22, 0.59, 1], sleeps: [0.36, 0.57, 0.88] },
  "enemy/beast_scp_2006": { rest: [0.49, 0.5, 1], boos: [0.49, 0.5, 1], gathers: [0.49, 0.49, 1.01], seen_it: [0.41, 0.5, 0.97], sleeps: [0.41, 0.34, 0.72] },
  "enemy/beast_scp_939": { rest: [0.69, 0.75, 1], springs: [0.51, 0.93, 0.81], hears: [0.74, 0.77, 0.96], sleeps: [0.61, 0.58, 0.61], "hears+springs": [0.53, 0.93, 0.81] },
  "enemy/scp_3125": { rest: [0.44, 0.44, 0.99], sleeps: [0.39, 0.42, 0.92] },
  "enemy/villain": { rest: [0.27, 0.27, 1], bows: [0.31, 0.19, 0.96], flaps: [0.27, 0.25, 1], winds: [0.17, 0.37, 1.03], rings: [0.28, 0.29, 1.04], reaches: [0.37, 0.16, 0.97], opens: [0.26, 0.3, 0.94], sleeps: [0.28, 0.33, 1.05] },
};
