// How far each boss is drawn round the place it stands on by the 3D stage, all of it, in its own heights: to the left, to the
// right, and up from its feet; at rest, and as its next move, its own rule or its sleep has it stand (skin/foe-acts.ts). Two
// at once have a line of their own where that is more than both, or much less. The ring round it and every press on it go by
// these (aim.ts `bodies`). The cast itself comes behind the title (site.tsx), so they are written down here;
// test/whole-row.test.tsx measures every one and says the line to write. A figure with no line goes by its size at rest: the
// ordinary things' bodies are being made anew, and get their lines after that (2026-12-24).

export type Round = readonly [left: number, right: number, up: number];

export const CAST_DRAWN: Readonly<Record<string, Readonly<Record<string, Round>> & { readonly rest: Round }>> = {
  "enemy/beast_a2_scp_1471": { rest: [0.2, 0.2, 0.99], lays: [0.54, 0.2, 0.99], lays_by: [0.62, 0.2, 0.99], sleeps: [0.32, 0.2, 0.77] },
  "enemy/beast_a2_scp_3199": { rest: [0.38, 0.34, 0.99], cranes: [0.26, 0.46, 1.09], egg: [0.26, 0.28, 0.71], tiny: [0.59, 0.35, 1.08], sleeps: [0.24, 0.34, 0.71], "egg+cranes": [0.22, 0.32, 0.71], "tiny+cranes": [0.37, 0.38, 1.05] },
  "enemy/beast_a3_gate_two": { rest: [0.54, 0.54, 1.02], bows: [0.56, 0.53, 0.98], flaps: [0.56, 0.53, 1.02], winds: [0.43, 0.72, 1.09], rings: [0.54, 0.54, 1.06], reaches: [0.83, 0.47, 1.02], opens: [0.57, 0.6, 0.97], sleeps: [0.66, 0.51, 0.77] },
  "enemy/beast_director": { rest: [0.5, 0.5, 0.99], orders: [0.53, 0.47, 1.01], switches: [0.5, 0.5, 1.05], sleeps: [0.72, 0.38, 0.86] },
  "enemy/beast_grey": { rest: [0.22, 0.59, 1], sleeps: [0.36, 0.57, 0.88] },
  "enemy/beast_scp_2006": { rest: [0.63, 0.64, 1.01], boos: [0.63, 0.64, 1.02], gathers: [0.64, 0.64, 1.07], seen_it: [0.43, 0.64, 0.95], sleeps: [0.82, 0.59, 0.92], "seen_it+boos": [0.43, 0.64, 0.95], "seen_it+gathers": [0.44, 0.64, 0.99] },
  "enemy/beast_scp_939": { rest: [0.69, 0.75, 1], springs: [0.51, 0.93, 0.81], hears: [0.74, 0.77, 0.96], sleeps: [0.61, 0.58, 0.61], "hears+springs": [0.53, 0.93, 0.81] },
  "enemy/scp_3125": { rest: [0.48, 0.48, 1.01], sleeps: [0.61, 0.4, 0.78] },
  "enemy/villain": { rest: [0.39, 0.38, 0.99], bows: [0.44, 0.35, 0.95], flaps: [0.43, 0.37, 1], winds: [0.29, 0.55, 1.11], rings: [0.4, 0.4, 1.05], reaches: [0.56, 0.28, 1], opens: [0.41, 0.43, 0.96], sleeps: [0.61, 0.28, 0.81] },
};
