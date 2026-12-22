// The light of each plan. A card says which plan it is for by this alone, so the six stand apart at a glance: lantern gold
// in a navy night, green water and stone, rose smoke and embers, red violet under the water, moon silver, and dawn.
// In every one `top` to `haze` is the sky from its height to the horizon, `sea` and `deep` the water, `rim` the edge the
// light puts on a thing, `body` and `ink` a thing's near and darkest tones, and `glow`, `hot` and `warm` the light itself.

export type Light = {
  readonly top: string; readonly sky: string; readonly low: string; readonly haze: string;
  readonly sea: string; readonly deep: string;
  readonly rim: string; readonly body: string; readonly ink: string;
  readonly glow: string; readonly hot: string; readonly warm: string;
  /** One colour more, for the plan's own things. */
  readonly own: string;
};

export const lights = {
  wick: { top: "#0a1233", sky: "#1a2f63", low: "#3a5f96", haze: "#8fb0cf", sea: "#162a57", deep: "#070d24", rim: "#b7d2f2", body: "#332a55", ink: "#0c0f28", glow: "#ffd987", hot: "#fffbe9", warm: "#f3a950", own: "#ffffff" },
  wall: { top: "#052129", sky: "#0e4b51", low: "#2f9086", haze: "#a9e4c8", sea: "#12605f", deep: "#041a20", rim: "#cdf5e2", body: "#2c5a5d", ink: "#06222a", glow: "#e4ffe9", hot: "#fbfffb", warm: "#ffd98f", own: "#7fd0b4" },
  ash: { top: "#2b2442", sky: "#5f4866", low: "#a97c8b", haze: "#e6bcae", sea: "#46334f", deep: "#1e162b", rim: "#f0dbe2", body: "#40314c", ink: "#1b1429", glow: "#ff8a63", hot: "#fff0cf", warm: "#e8463f", own: "#7d6276" },
  brine: { top: "#d65594", sky: "#8a2f74", low: "#4d1d5c", haze: "#ff9fc4", sea: "#5e2166", deep: "#1e0b36", rim: "#ffb9d5", body: "#4a1a5b", ink: "#170826", glow: "#ff7fb0", hot: "#fff0f5", warm: "#e92f55", own: "#b5327e" },
  tide: { top: "#0d1a3b", sky: "#2f5187", low: "#86a5cb", haze: "#e0ebf7", sea: "#3d6096", deep: "#0b1737", rim: "#f3f8ff", body: "#23396a", ink: "#0a1431", glow: "#dfeaff", hot: "#ffffff", warm: "#ffd591", own: "#5f84bb" },
  wings: { top: "#5b83c0", sky: "#a3b8dd", low: "#f5cbb8", haze: "#ffecd0", sea: "#8f9fcb", deep: "#3a4a83", rim: "#fff8e8", body: "#34437c", ink: "#1b2147", glow: "#fff1cc", hot: "#fffef6", warm: "#f07c5c", own: "#1f9cb8" },
  /** The starting cards and the Firefly: plain night and moth-white, quieter than any plan, so a card you found stands out. */
  start: { top: "#141a38", sky: "#363d68", low: "#737ba8", haze: "#cfcadb", sea: "#2a3157", deep: "#0f1330", rim: "#ece8f4", body: "#3c3b66", ink: "#11132c", glow: "#ffe6b3", hot: "#fffdf3", warm: "#f0a876", own: "#cdf07a" },
  /** Soot and Shadow: grey. */
  junk: { top: "#8b8c96", sky: "#a5a6ae", low: "#bdbdc3", haze: "#d3d2d6", sea: "#8d8d97", deep: "#4b4b55", rim: "#ebeaec", body: "#3a3943", ink: "#17161d", glow: "#dcdce2", hot: "#f5f4f6", warm: "#6f6670", own: "#5c5a66" },
} as const satisfies Readonly<Record<string, Light>>;
export type Plan = keyof typeof lights;
