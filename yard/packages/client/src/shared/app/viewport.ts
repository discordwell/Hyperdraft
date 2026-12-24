// The window as the design box reads it (SPEC §5.4): its size in CSS pixels, its pixel ratio, the safe-area insets and
// which way it is held, read once an animation frame and handed to React through useSyncExternalStore (the owner,
// 2026-12-06, BRIEF 5.13: resizing "just kind of awkwardly pops in").
//
// The shell grew out of this fork, and its viewport.ts is this file's, plus what a phone needs (the YARD kit, DESIGN
// 1.1): the dynamic viewport (`innerWidth` by `innerHeight`, as `100dvh`), `visualViewport` and the device's turn
// listened to, a turn's size read again once it settles, and the safe-area insets read from a probe padded by
// `env(safe-area-inset-*)`. It holds only React and the shell's pure layout module, so it is imported whole.

export type { Viewport } from "../../../../shell/src/app/viewport.ts";
export { useViewport } from "../../../../shell/src/app/viewport.ts";
