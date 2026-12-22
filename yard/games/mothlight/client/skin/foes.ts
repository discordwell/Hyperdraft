// Every foe's body, by its id. Each is put together by a function of its own (foes/), out of one kit of shapes.

import { bodyOf } from "./bodies.ts";
import { bellows } from "./foes/bellows.ts";
import { bollard } from "./foes/bollard.ts";
import { clam } from "./foes/clam.ts";
import { first } from "./foes/first.ts";
import type { Build, Model } from "./foes/kit.ts";
import { assemble } from "./foes/kit.ts";
import { port, starboard } from "./foes/lamps.ts";
import { seal } from "./foes/seal.ts";
import { snuffer } from "./foes/snuffer.ts";
import { sprat } from "./foes/sprat.ts";

type Made = Build | { readonly build: Build; readonly ragged?: boolean; readonly inside?: boolean };

const BODIES: Readonly<Record<string, Made>> = {
  post: bollard, clam: { build: clam, inside: true }, sprat, puff: bellows, seal,
  port, star: starboard, snuff: { build: snuffer, inside: true },
};

export function makeFoe(key: string): Model {
  const [, act, name = ""] = /moth_([123])_(\w+)$/.exec(key) ?? [];
  const made = BODIES[name] ?? first(bodyOf(key)?.body ?? "crab");
  return typeof made === "function" ? assemble(key, Number(act ?? 1), made) : assemble(key, Number(act ?? 1), made.build, made);
}
