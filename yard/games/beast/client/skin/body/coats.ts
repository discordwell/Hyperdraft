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
  // SCP-106: his tar black and wet, his coat nearly as black and dry, and his skin ash, so that his skull is the lightest thing about him. In his room
  // of brown shelves all of him was the brown of them.
  tar: {
    own: `float tone = dot(diffuseColor.rgb, vec3(.3, .59, .11)), ash = smoothstep(.13, .30, tone), wet = 1. - smoothstep(.012, .045, tone); diffuseColor.rgb = mix(tone * vec3(.23, .245, .29), (tone * 1.05 + .03) * vec3(.94, 1., 1.05), ash);`,
    shine: `roughnessFactor = mix(mix(.78, .52, ash), .20, wet);`,
    lit: `{ float seen = dot(outgoingLight, vec3(.3, .59, .11)); outgoingLight = mix(seen * mix(vec3(.84, .97, 1.14), vec3(.98, 1., 1.02), smoothstep(.10, .50, seen)), outgoingLight, .22); }`,
  },
} as const satisfies Readonly<Record<string, Turns>>;
export type Coat = keyof typeof COATS;
