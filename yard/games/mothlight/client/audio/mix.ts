// How loud the game is as a whole, in dB for each bus. A session is heard at some -20 LUFS, its peak under -1 dB, as in
// the other games here (2026-12-23: it stood at -28.5, for its sea and its tunes are soft and lie under most of a run).
// `pnpm yard film check mothlight` says where it stands.

export const GAIN = { master: 7, music: -2, effects: 0, ui: -6 } as const;
