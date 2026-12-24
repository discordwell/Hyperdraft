export const ink = "#13152f", ivory = "#fff6cf", gold = "#ffbd52", shine = "#fffde7", copper = "#974129", soot = "#586080", rust = "#bb5d3a", plum = "#412449";
export const palettes = [
  ["#fff7b7", "#7aefcc", "#138d95", "#244073"],
  ["#ffdc92", "#ff8853", "#c53550", "#641944"],
  ["#c9fff5", "#65e1e0", "#337bc0", "#3d256b"],
  ["#ffcbea", "#df79cf", "#8546af", "#302357"],
];
export const pigments = {
  deep: ["#48708b", "#253354", "#100c23"], silk: [shine, "#ffe4a3", "#df8463"],
  /** Pip's wings, as on the modelled Pip of the fights (skin/pip.ts), and their dark hem. */
  wing: ["#ffce68", "#eb7929", "#c4512a", "#8a3927"], hem: "#241930",
  brass: [ivory, gold, "#ba4b33", "#612440"], flame: "#fffba0", ember: "#ff8b14",
};
/** What the relics are made of (relic-art/): each stuff in the moon's light, as it is, and in shadow; `rim` is the moon's edge on all of them. */
export const stuff = {
  rim: "#e9f7ff",
  brass: { light: "#ffe09a", base: "#dda044", dark: "#8b4b33" },
  iron: { light: "#8aa3be", base: "#4b617f", dark: "#222f4b" },
  wood: { light: "#c98f60", base: "#94603f", dark: "#50302f" },
  rope: { light: "#f0dcae", base: "#cfae78", dark: "#7f6049" },
  paper: { light: "#fffaf0", base: "#efe2c6", dark: "#aa9596" },
  coral: { light: "#ffab90", base: "#ee6a5f", dark: "#9c2f50" },
  /** The same with no light behind it. */
  /** The glass of a ship's port light, lit and dark. */
  ruby: { light: "#ff7466", base: "#d42a3a", dark: "#7f1230" }, rubyOut: { light: "#a22c46", base: "#6f1830", dark: "#3f0c22" },
  coralOut: { light: "#ee6a5f", base: "#9c2f50", dark: "#5a2342" },
  shell: { light: "#fff0dd", base: "#efc3ae", dark: "#a06a80" },
  pearl: { light: "#ffffff", base: "#d9e6f0", dark: "#8195b8" },
  slate: { light: "#b9ccd9", base: "#768fa8", dark: "#37496a" },
  sea: { light: "#7fe3d6", base: "#2ba39f", dark: "#125670" },
  night: { light: "#4a6fa8", base: "#25407a", dark: "#101f48" },
  wax: { light: "#fff6df", base: "#f0d8b0", dark: "#b0836d" },
  plum: { light: "#c79ad6", base: "#84569c", dark: "#43285f" },
  leaf: { light: "#a9d6a0", base: "#5c9a77", dark: "#2a5560" },
  glass: "#a9e6f2",
  oil: { lit: "#e8962f", top: "#ffd377", dark: "#7a5a3c", skin: "#a6835a" },
  hole: "#0a1630",
} as const;
/** Fire, by what burns: its heart, its body, its edge, and the light it throws. */
export const fires = {
  warm: { heart: "#fffbe0", body: "#ffc95c", edge: "#f0803a", light: "#ffc872" },
  cold: { heart: "#ffffff", body: "#c5f2ff", edge: "#62b9f0", light: "#a9e4ff" },
  coal: { heart: "#ffe3a8", body: "#ff7d4d", edge: "#d8323f", light: "#ff7a5a" },
  blue: { heart: "#e8fbff", body: "#5fc3ff", edge: "#2d62d8", light: "#6db8ff" },
} as const;
