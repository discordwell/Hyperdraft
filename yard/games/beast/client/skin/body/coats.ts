// What the colours of a body out of a painting are turned to in the fights' own light. It was painted against a dark hall under a
// warm lamp, and the stage's lamps are warm again: twice warm, chalk was flesh, and tar chocolate (2026-12-25).

/** `own`: what its paint is by itself, in \`diffuseColor\`, before any light; `shine`: how smooth and how much of a metal it is there; `lit`: what the light made of it, in \`outgoingLight\`. */
type Turns = { readonly own: string; readonly shine: string; readonly lit: string };
export const COATS = {
  // SCP-096: chalk white, and the hollows between its ribs a cold grey.
  chalk: {
    own: `float chalk = dot(diffuseColor.rgb, vec3(.3, .59, .11)); chalk = mix(chalk, 1., .17) * smoothstep(-.02, .30, chalk); diffuseColor.rgb = chalk * mix(vec3(.70, .84, 1.04), vec3(.97, 1., 1.02), smoothstep(.22, .75, chalk));`,
    shine: "",
    lit: `{ float seen = dot(outgoingLight, vec3(.3, .59, .11)); outgoingLight = mix(seen * mix(vec3(.80, .97, 1.20), vec3(.98, 1., 1.02), smoothstep(.10, .55, seen)), outgoingLight, .16); }`,
  },
} as const satisfies Readonly<Record<string, Turns>>;
export type Coat = keyof typeof COATS;
