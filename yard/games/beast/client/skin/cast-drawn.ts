// How far each boss is drawn round the place it stands on by the 3D stage, all of it, in its own heights: to the left, to the
// right, and up from its feet; at rest, and as its next move, its own rule or its sleep has it stand (skin/foe-acts.ts). Two
// at once have a line of their own where that is more than both, or much less. The ring round it and every press on it go by
// these (aim.ts `bodies`). The cast itself comes behind the title (site.tsx), so they are written down here;
// test/tables.ts writes them anew. A figure with no line goes by its size at rest: the
// ordinary things' bodies are being made anew, and get their lines after that (2026-12-24).

export type Round = readonly [left: number, right: number, up: number];

export const CAST_DRAWN: Readonly<Record<string, Readonly<Record<string, Round>> & { readonly rest: Round }>> = {
  "enemy/beast_a2_scp_1471": { rest: [0.54, 0.28, 1], lays: [0.54, 0.28, 1], lays_by: [0.54, 0.28, 1], sleeps: [0.78, 0.31, 0.94] },
  "enemy/beast_a2_scp_3199": { rest: [0.83, 0.26, 1], cranes: [0.79, 0.3, 1], egg: [0.83, 0.26, 1], tiny: [0.83, 0.26, 1], sleeps: [0.83, 0.26, 1] },
  "enemy/beast_a3_gate_two": { rest: [0.5, 0.5, 1.02], bows: [0.55, 0.5, 1.03], flaps: [0.55, 0.5, 1.05], winds: [0.4, 0.75, 1.14], rings: [0.52, 0.55, 1.07], reaches: [0.68, 0.46, 1.08], opens: [0.5, 0.55, 1.02], sleeps: [0.5, 0.5, 1.02] },
  "enemy/beast_director": { rest: [0.27, 0.31, 1], braced_2: [0.27, 0.3, 1], orders: [0.27, 0.3, 1], switches: [0.28, 0.29, 1], sleeps: [0.27, 0.3, 1] },
  "enemy/beast_grey": { rest: [0.31, 0.61, 1], sleeps: [0.57, 0.62, 1.05] },
  "enemy/beast_scp_2006": { rest: [0.41, 0.58, 1], boos: [0.41, 0.58, 1], gathers: [0.42, 0.59, 1.02], seen_it: [0.41, 0.58, 1], sleeps: [0.41, 0.58, 1] },
  "enemy/beast_scp_939": { rest: [0.62, 0.57, 1], springs: [0.58, 0.62, 1], hears: [0.62, 0.57, 1], sleeps: [0.62, 0.57, 1] },
  "enemy/scp_3125": { rest: [0.47, 0.47, 0.99], sleeps: [0.47, 0.47, 0.99] },
  "enemy/villain": { rest: [0.42, 0.27, 1], bows: [0.47, 0.19, 0.99], flaps: [0.48, 0.25, 1], winds: [0.41, 0.37, 1.11], rings: [0.44, 0.29, 1.04], reaches: [0.6, 0.17, 1.01], opens: [0.43, 0.29, 0.99], sleeps: [0.43, 0.27, 1] },
};
