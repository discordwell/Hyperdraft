// The Devil as a shadow on the stage (shadow.ts has how his painting goes to one): on the title's moon (heaven.ts), and in
// the moon he fights from (lamp.ts).

import { Filter, GlProgram } from "pixi.js";
import { SHADOW } from "./shadow.ts";

const vertex = `
  in vec2 aPosition;
  out vec2 vTextureCoord;
  out float vDown;
  uniform vec4 uInputSize, uOutputFrame, uOutputTexture;
  void main() {
    vec2 at = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    gl_Position = vec4(at.x * (2. / uOutputTexture.x) - 1., at.y * (2. * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z, 0., 1.);
    vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
    vDown = at.y;
  }
`;
// All of him in one: the paint gone to plum, and thinned out from one row down to another.
const fragment = `
  in vec2 vTextureCoord;
  in float vDown;
  out vec4 finalColor;
  uniform sampler2D uTexture;
  uniform vec4 uInk;
  uniform vec2 uFade;
  uniform float uThere;
  uniform float uDim;
  void main() {
    vec4 c = texture(uTexture, vTextureCoord);
    vec3 ink = uDim * uInk.rgb * c.a + uInk.a * dot(c.rgb, vec3(.2126, .7152, .0722));
    finalColor = vec4(ink, c.a) * uThere * clamp((uFade.y - vDown) / (uFade.y - uFade.x), 0., 1.);
  }
`;

export type Shade = {
  readonly filter: Filter;
  /** The rows of the page he thins out from and is gone at; he does not until they are said. */
  fades(from: number, to: number): void;
  /** How much of him is there, 0 to 1. */
  there(share: number): void;
  /** How much of his own plum he has, 1 with a light behind him: in the dark he is darker than the sky. */
  dims(share: number): void;
};

/**
 * Rows no page has, for one who does not thin out. Regression (a film, 2026-12-24): they were a million and two, more than a
 * number of 16 bits holds, which is what a phone reckons this in, and there the Devil in the moon was not to be seen.
 */
const NOWHERE = [30_000, 60_000] as const;

export function makeShade(): Shade {
  const fade = new Float32Array(NOWHERE);
  const filter = new Filter({
    glProgram: GlProgram.from({ vertex, fragment, name: "devil-shadow" }),
    resources: { shadow: { uInk: { value: new Float32Array(SHADOW.ink), type: "vec4<f32>" }, uFade: { value: fade, type: "vec2<f32>" }, uThere: { value: 1, type: "f32" }, uDim: { value: 1, type: "f32" } } },
  });
  return {
    filter,
    fades(from, to) {
      fade[0] = from;
      fade[1] = to;
    },
    there(share) {
      filter.resources["shadow"].uniforms.uThere = share;
    },
    dims(share) {
      filter.resources["shadow"].uniforms.uDim = share;
    },
  };
}
