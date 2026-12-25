// The lamp the Beast has to himself, wherever he is drawn: warm, before him and over his shoulder. The stage's three lamps are
// for a whole cast against a dark room and gave his fur a third of the light it was painted in, so that he was a brown bear
// beside his own picture (2026-12-24). His hoodie has hardly any of it: the turquoise is as bright as painted without.

import * as THREE from "three";

/** Which way it is from him (to the picture's right, up, to us), its colour, how far it goes round him, and how much of it his cloth takes, and what of him is dark: his hair and his beard, which stay chestnut. */
const LAMP = { way: [-0.34, 0.26, 0.9], color: [1, 0.93, 0.82], power: 1.3, round: 0.45, cloth: 0.12, chestnut: 0.5 } as const;
const vec = (of: readonly number[]): string => `vec3(${of.map((n) => n.toFixed(4)).join(", ")})`;

/** How much of the stage's small red lamp beside him he takes, and the most of it, for it is five times as strong while he strikes: all of it had the paw next to it traffic orange, and his hoodie milk in every blow. */
const RED = { takes: 0.1, most: 0.1 } as const;
/** A lamp behind him in its own colour lights his hoodie; on his fur and his shoes it would be green and blue, so there it is nearly white. */
const BEHIND = { warm: [1.1, 1, 0.86], much: 0.9 } as const;

/**
 * His hoodie is a thick soft fleece: seen large it has a nap, finer than his own folds, and light catches in it where it turns
 * away. Small, as he stands in a fight, only that light is left: a nap finer than the picture's points would crawl.
 */
const FLEECE = `#ifdef USE_MAP
	if (hisCloth > 0.) {
		vec2 weave = vMapUv * 700.;
		float seen = clamp(1.35 - 1.1 * max(length(dFdx(weave)), length(dFdy(weave))), 0., 1.), nap = 0.;
		if (seen > 0.) for (int k = 0; k < 2; k++) {
			vec2 at = weave * (k == 0 ? 1. : 2.3), cell = floor(at), in_ = fract(at);
			in_ *= in_ * (3. - 2. * in_);
			vec4 four = fract(sin(vec4(dot(cell, vec2(12.99, 78.23)), dot(cell + vec2(1., 0.), vec2(12.99, 78.23)), dot(cell + vec2(0., 1.), vec2(12.99, 78.23)), dot(cell + 1., vec2(12.99, 78.23)))) * 43758.5);
			nap += (mix(mix(four.x, four.y, in_.x), mix(four.z, four.w, in_.x), in_.y) - .5) * (k == 0 ? .24 : .2);
		}
		float turns = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
		outgoingLight *= 1. + hisCloth * nap * seen;
		outgoingLight += diffuseColor.rgb * hisCloth * turns * turns * turns * .3;
	}
	#endif`;

/** A thin edge of light in the colour of the room's own lamps down his side away from his lamp (`Man.lit`): `n`, which way a place of him looks, in the picture. */
const EDGE = (n: string): string => `pow(1. - clamp(${n}.z, 0., 1.), 3.2) * smoothstep(.15, .7, ${n}.x)`;

export const HIS_LAMP = {
  edge: EDGE,
  way: `normalize(${vec(LAMP.way)})`,
  color: vec(LAMP.color.map((c) => c * LAMP.power)),
  round: LAMP.round.toFixed(3),
  red: (light: string): string => `min(${light} * ${RED.takes.toFixed(3)}, vec3(${RED.most.toFixed(3)}))`,
  behind: BEHIND.much.toFixed(2),
  warm: vec(BEHIND.warm),
  /** How much of it a colour takes, by how red it is: caramel, white and skin all of it. */
  chestnut: (red: string): string => `mix(${LAMP.chestnut.toFixed(2)}, 1., smoothstep(.16, .42, ${red}))`,
} as const;

/** The same in plain numbers, for the wiki's plate, which has no shaders (../plain/plate.ts): which way the lamp is from the one who looks, and what a colour gives back of it whose surface faces it so far, -1 to 1. */
export const LAMP_FROM: readonly [number, number, number] = LAMP.way;
export function inPlain(own: readonly [number, number, number], facing: number): readonly [number, number, number] {
  const smooth = (from: number, to: number, v: number): number => THREE.MathUtils.smoothstep(v, from, to), faces = Math.max(0, (facing + LAMP.round) / (1 + LAMP.round)) ** 2;
  const much = LAMP.power * faces * (1 - (1 - LAMP.cloth) * smooth(0.02, 0.12, own[1] - own[0])) * (LAMP.chestnut + (1 - LAMP.chestnut) * smooth(0.16, 0.42, own[0]));
  return [own[0] * LAMP.color[0] * much, own[1] * LAMP.color[1] * much, own[2] * LAMP.color[2] * much];
}

/** A surface's share of his lamp, laid over what the stage's own gave it. What is bright already gets less, so his teeth and his shoes stay white and keep their folds. */
const ON_SKIN = `{ float hisFaces = clamp((dot(normal, normalize(${vec(LAMP.way)})) + ${LAMP.round.toFixed(3)}) / ${(1 + LAMP.round).toFixed(3)}, 0., 1.);
	vec3 hisLight = diffuseColor.rgb * ${vec(LAMP.color.map((c) => c * LAMP.power))} * hisFaces * hisFaces * mix(1., ${LAMP.cloth.toFixed(3)}, hisCloth) * ${HIS_LAMP.chestnut("diffuseColor.r")};
	#ifdef USE_AOMAP
	hisLight *= ambientOcclusion;
	#endif
	outgoingLight += hisLight * (1. - clamp(outgoingLight, 0., 1.));
	outgoingLight += hisRoom * ${EDGE("normal")} * (.1 + .9 * diffuseColor.rgb);
	${FLEECE}
	}`;

const LIGHTS = "#include <lights_fragment_begin>", BESIDE = "getPointLightInfo( pointLight, geometryPosition, directLight );", AFAR = "getDirectionalLightInfo( directionalLight, directLight );";
/** Has a surface of his that stands in the stage's lamps stand in his own too; any other (his fur, strand by strand: fur-draw.ts) stays as it is. The shell may have written the lamps' part out already (cinema/figure/copy.ts). */
export function inHisLamp(fragment: string): string {
  if (!fragment.includes("#include <lights_physical_fragment>")) return fragment;
  return fragment.replace(LIGHTS, THREE.ShaderChunk.lights_fragment_begin)
    .replace("#include <lights_physical_fragment>", "$&\n\tfloat hisCloth = smoothstep(.02, .12, diffuseColor.g - diffuseColor.r);")
    .replace(BESIDE, `$&\n\t\tdirectLight.color = ${HIS_LAMP.red("directLight.color")};`)
    .replace(AFAR, `$&\n\t\tif (directLight.direction.z < 0.) directLight.color = mix(directLight.color, vec3(dot(directLight.color, vec3(.25, .5, .25))) * ${HIS_LAMP.warm}, ${HIS_LAMP.behind} * (1. - hisCloth));`)
    .replace("#include <opaque_fragment>", `${ON_SKIN}\n\t$&`);
}
