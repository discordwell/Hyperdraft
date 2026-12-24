// How far each figure of the 3D cast is drawn round the place it stands on, all of it, in its own heights: to the left, to the
// right, and up from its feet; at rest, and as its next move, its own rule or its sleep has it stand (skin/foe-acts.ts). Two
// at once have a line of their own where that is more than both, or much less. The ring round a thing and every press on it
// go by these (aim.ts `bodies`), and the row ends inside the picture by them (art.tsx `figureRight`). The cast itself comes
// behind the title (site.tsx), so they are written down here. test/whole-row.test.tsx measures every one and says the line
// to write.
//
// Regression (2026-12-24): the ring knew a thing as it stands at rest alone. Before its blow The Tapper leans back to the
// right, and a third of its slab stood out of its ring, its corner past what a press counts as on it.

export type Round = readonly [left: number, right: number, up: number];

export const CAST_DRAWN: Readonly<Record<string, Readonly<Record<string, Round>> & { readonly rest: Round }>> = {
  "enemy/beast_a2_clerk": { rest: [0.33, 0.33, 1], cocks: [-0.07, 0.6, 1.16], snaps: [0.45, 0.32, 1.04], sleeps: [0.45, 0.26, 0.82], "snaps+cocks": [0.1, 0.57, 1.25] },
  "enemy/beast_a2_copy": { rest: [0.71, 0.72, 1], cocks: [0.2, 0.69, 1.04], apes: [0.91, 0.67, 1.07], sleeps: [0.77, 0.67, 0.78], "apes+cocks": [0.4, 0.61, 1.17] },
  "enemy/beast_a2_head": { rest: [0.65, 0.66, 1], cocks: [0.38, 0.84, 1.18], order: [0.65, 0.66, 1.35], sleeps: [0.81, 0.53, 0.91], "order+cocks": [0.37, 0.84, 1.4] },
  "enemy/beast_a2_lab_rat": { rest: [1, 1.06, 1], crouches: [0.69, 0.77, 1.23], sleeps: [1.07, 0.93, 0.95] },
  "enemy/beast_a2_masked": { rest: [0.24, 0.24, 0.99], cocks: [0.49, 0.41, 0.97], sleeps: [0.35, 0.17, 0.8] },
  "enemy/beast_a2_patient": { rest: [0.25, 0.25, 1], cocks: [0.15, 0.65, 1.09], sleeps: [0.4, 0.21, 0.77] },
  "enemy/beast_a2_quiet": { rest: [0.43, 0.4, 1.01], looms: [0.39, 0.48, 1.06], sleeps: [0.55, 0.38, 0.82] },
  "enemy/beast_a2_scp_049": { rest: [0.37, 0.37, 1.01], writes: [0.51, 0.37, 0.96], sleeps: [0.54, 0.36, 0.76] },
  "enemy/beast_a2_scp_106": { rest: [0.63, 0.61, 1.08], in_wall: [0.54, 0.61, 1.08], sleeps: [0.78, 0.59, 0.8] },
  "enemy/beast_a2_scp_1471": { rest: [0.2, 0.2, 0.99], lays: [0.54, 0.2, 0.99], lays_by: [0.62, 0.2, 0.99], sleeps: [0.32, 0.2, 0.77] },
  "enemy/beast_a2_scp_3199": { rest: [0.29, 0.27, 1], tilts: [0.05, 0.51, 1], egg: [0.24, 0.19, 0.58], sleeps: [0.48, 0.16, 0.72], "egg+tilts": [0.05, 0.38, 0.58] },
  "enemy/beast_a2_scp_914": { rest: [0.47, 0.47, 1.01], ajar: [0.47, 0.47, 1.05], gapes: [0.48, 0.52, 1.07], fine: [0.47, 0.47, 0.98], veryFine: [0.47, 0.47, 0.98], rough: [0.47, 0.47, 0.98], coarse: [0.47, 0.47, 0.98], sleeps: [0.67, 0.46, 0.87] },
  "enemy/beast_a2_security": { rest: [0.41, 0.41, 0.99], aims: [0.31, 0.49, 0.92], sleeps: [0.54, 0.39, 0.81] },
  "enemy/beast_a2_specimen": { rest: [0.26, 0.26, 1], crouches: [0.16, 0.39, 0.79], sleeps: [0.41, 0.22, 0.8] },
  "enemy/beast_a2_typewriter": { rest: [0.85, 0.85, 1], winds_on: [0.56, 1.16, 1.07], sleeps: [1.03, 0.73, 0.93] },
  "enemy/beast_a2_vents": { rest: [0.7, 0.69, 1.02], crouches: [0.63, 0.85, 0.8], hides: [0.52, 0.52, 1], sleeps: [0.73, 0.52, 0.91], "hides+crouches": [0.44, 0.65, 0.86] },
  "enemy/beast_a2_white": { rest: [0.53, 0.5, 1], cocks: [0.41, 0.95, 1.18], sleeps: [0.69, 0.39, 0.82] },
  "enemy/beast_a3_big_moth": { rest: [0.39, 0.39, 1.02], spreads: [0.44, 0.59, 0.97], leans: [0.92, -0.07, 1.03], sleeps: [0.55, 0.27, 0.84], "leans+spreads": [1, 0.08, 1.02] },
  "enemy/beast_a3_crawler": { rest: [1.05, 1.04, 0.99], lifts: [0.91, 1.13, 0.99], sleeps: [1.07, 0.96, 1.03] },
  "enemy/beast_a3_door": { rest: [0.77, 0.49, 1], sleeps: [0.72, 0.48, 0.86] },
  "enemy/beast_a3_extra_dog": { rest: [0.24, 0.24, 1.01], crouches: [0.14, 0.36, 0.8], sleeps: [0.42, 0.23, 0.77] },
  "enemy/beast_a3_extra_dog_up": { rest: [0.23, 0.23, 1], crouches: [0.13, 0.35, 0.82], sleeps: [0.41, 0.17, 0.75] },
  "enemy/beast_a3_gate_guard": { rest: [0.44, 0.44, 1], cocks: [0.15, 0.66, 0.97], sleeps: [0.6, 0.33, 0.77] },
  "enemy/beast_a3_gate_two": { rest: [0.54, 0.54, 1.02], bows: [0.56, 0.53, 0.98], flaps: [0.56, 0.53, 1.02], winds: [0.43, 0.72, 1.09], rings: [0.54, 0.54, 1.06], reaches: [0.83, 0.47, 1.02], opens: [0.57, 0.6, 0.97], sleeps: [0.66, 0.51, 0.77] },
  "enemy/beast_a3_pole": { rest: [0.29, 0.29, 0.99], bends: [0.04, 0.36, 1.1], sleeps: [0.47, 0.15, 0.8] },
  "enemy/beast_a3_portal": { rest: [0.32, 0.32, 0.99], sleeps: [0.44, 0.24, 0.77] },
  "enemy/beast_a3_scp_035": { rest: [0.42, 0.41, 1], fell: [0.57, 0.42, 0.37], sleeps: [0.55, 0.38, 0.78] },
  "enemy/beast_a3_scp_079": { rest: [0.73, 0.73, 1.01], sleeps: [0.93, 0.59, 0.86] },
  "enemy/beast_a3_scp_682": { rest: [0.83, 0.83, 1.03], sleeps: [0.94, 0.8, 0.77] },
  "enemy/beast_a3_spider": { rest: [0.47, 0.46, 0.99], thins: [0.46, 0.46, 1.09], sleeps: [0.59, 0.45, 0.77] },
  "enemy/beast_a3_storm_arm": { rest: [0.33, 0.33, 1.02], coils: [0.27, 0.44, 0.98], sleeps: [0.43, 0.3, 0.8] },
  "enemy/beast_a3_terminal": { rest: [0.59, 0.6, 0.99], sleeps: [0.73, 0.5, 0.81] },
  "enemy/beast_bear": { rest: [0.53, 0.52, 1.04], cocks: [0.17, 0.69, 1.06], sleeps: [0.61, 0.45, 0.88] },
  "enemy/beast_chair": { rest: [0.34, 0.34, 1], rears: [0.24, 0.7, 0.87], sleeps: [0.48, 0.33, 0.86] },
  "enemy/beast_director": { rest: [0.5, 0.5, 0.99], orders: [0.53, 0.47, 1.01], switches: [0.5, 0.5, 1.05], sleeps: [0.72, 0.38, 0.86] },
  "enemy/beast_eyes": { rest: [0.36, 0.35, 1], sleeps: [0.4, 0.33, 0.79] },
  "enemy/beast_gold": { rest: [0.28, 0.28, 1], cocks: [0.15, 0.48, 1.16], sleeps: [0.46, 0.15, 0.78] },
  "enemy/beast_grey": { rest: [0.22, 0.59, 1], sleeps: [0.36, 0.57, 0.88] },
  "enemy/beast_guard": { rest: [0.45, 0.44, 1.01], cocks: [-0.1, 0.94, 0.97], sleeps: [0.65, 0.39, 0.78] },
  "enemy/beast_hands": { rest: [0.59, 0.54, 1.03], draws: [0.23, 0.76, 0.84], holds: [0.41, 0.7, 0.95], sleeps: [0.73, 0.5, 0.76], "holds+draws": [0.21, 0.57, 0.99] },
  "enemy/beast_monitor": { rest: [0.38, 0.4, 1], sleeps: [0.46, 0.36, 0.81] },
  "enemy/beast_moth": { rest: [0.65, 0.55, 1.02], spreads: [0.51, 0.6, 1.17], sleeps: [0.83, 0.45, 0.87] },
  "enemy/beast_old_wing": { rest: [0.4, 0.41, 1], cocks: [0.5, 0.97, 1.12], sleeps: [0.51, 0.39, 0.81] },
  "enemy/beast_rats": { rest: [1.07, 1.06, 1], heaps: [0.74, 0.91, 1.21], sleeps: [1.12, 0.93, 0.93] },
  "enemy/beast_scp_096": { rest: [0.26, 0.25, 1], sobs: [0.13, 0.48, 0.57], seen: [0.61, 0.3, 1.06], sleeps: [0.45, 0.25, 0.77] },
  "enemy/beast_scp_1048": { rest: [0.65, 0.46, 0.99], sleeps: [0.71, 0.38, 0.84] },
  "enemy/beast_scp_173": { rest: [0.35, 0.35, 1.05], watched: [0.47, 0.22, 1.06], sleeps: [0.49, 0.3, 0.84] },
  "enemy/beast_scp_2006": { rest: [0.63, 0.64, 1.01], boos: [0.63, 0.64, 1.02], gathers: [0.64, 0.64, 1.07], seen_it: [0.43, 0.64, 0.95], sleeps: [0.82, 0.59, 0.92], "seen_it+boos": [0.43, 0.64, 0.95], "seen_it+gathers": [0.44, 0.64, 0.99] },
  "enemy/beast_scp_939": { rest: [0.89, 0.91, 1], springs: [0.77, 0.9, 0.84], hears: [0.88, 0.91, 0.98], sleeps: [0.94, 0.88, 0.81], "hears+springs": [0.77, 0.9, 0.84] },
  "enemy/beast_shoes": { rest: [0.79, 0.77, 1.07], heels: [0.44, 0.97, 1.01], sleeps: [0.86, 0.75, 0.73] },
  "enemy/beast_shoes_up": { rest: [0.78, 0.76, 1.55], heels: [0.41, 0.94, 1.41], sleeps: [1, 0.63, 1.12] },
  "enemy/beast_tapper": { rest: [0.33, 0.33, 1], tilts: [0.15, 0.64, 1.03], sleeps: [0.54, 0.31, 0.86] },
  "enemy/beast_third_chair": { rest: [0.33, 0.33, 0.99], tilts: [0.12, 0.63, 1.01], sleeps: [0.44, 0.29, 0.76] },
  "enemy/beast_twin": { rest: [0.37, 0.35, 0.99], cocks: [0.31, 0.58, 1.05], sleeps: [0.46, 0.34, 0.86] },
  "enemy/fence_walker": { rest: [0.22, 0.23, 1.02], strides: [0.14, 0.32, 1.03], stalks: [0.28, 0.27, 1], sleeps: [0.44, 0.2, 0.75] },
  "enemy/kennel_dog": { rest: [0.31, 0.33, 1.01], crouches: [0.08, 0.58, 0.69], listens: [0.1, 0.5, 1.07], sleeps: [0.48, 0.24, 0.73], "listens+crouches": [0, 0.69, 0.68] },
  "enemy/runner": { rest: [0.63, 0.63, 1], looms: [0.57, 0.75, 1.14], sleeps: [0.63, 0.63, 0.89] },
  "enemy/scp_3125": { rest: [0.48, 0.48, 1.01], sleeps: [0.61, 0.4, 0.78] },
  "enemy/villain": { rest: [0.39, 0.38, 0.99], bows: [0.44, 0.35, 0.95], flaps: [0.43, 0.37, 1], winds: [0.29, 0.55, 1.11], rings: [0.4, 0.4, 1.05], reaches: [0.56, 0.28, 1], opens: [0.41, 0.43, 0.96], sleeps: [0.61, 0.28, 0.81] },
};
