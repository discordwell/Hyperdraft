// Every foe's body, by its id. Each is put together by a function of its own (foes/), out of one kit of shapes.

import { bodyOf } from "./bodies.ts";
import { abbot } from "./foes/abbot.ts";
import { acolyte } from "./foes/acolyte.ts";
import { albatross } from "./foes/albatross.ts";
import { angler } from "./foes/angler.ts";
import { beadle } from "./foes/beadle.ts";
import { greatBell } from "./foes/bell.ts";
import { bellows } from "./foes/bellows.ts";
import { blackPearl } from "./foes/blackpearl.ts";
import { bollard } from "./foes/bollard.ts";
import { candle } from "./foes/candle.ts";
import { catfish } from "./foes/catfish.ts";
import { choirGull } from "./foes/choirgull.ts";
import { chorister } from "./foes/chorister.ts";
import { ebb, flow } from "./foes/brothers.ts";
import { clam } from "./foes/clam.ts";
import { deadLight, deadLightLit, keeper } from "./foes/deadlight.ts";
import { deadweight } from "./foes/deadweight.ts";
import { dial } from "./foes/dial.ts";
import { droplet } from "./foes/droplet.ts";
import { diamondRing, lastDark, lastEclipse, totality } from "./foes/eclipse.ts";
import { effigy } from "./foes/effigy.ts";
import { first } from "./foes/first.ts";
import { gargoyle } from "./foes/gargoyle.ts";
import { gloam } from "./foes/gloam.ts";
import { swallowed } from "./foes/swallowed.ts";
import { heron } from "./foes/heron.ts";
import { horse } from "./foes/horse.ts";
import type { Build, Model } from "./foes/kit.ts";
import { assemble } from "./foes/kit.ts";
import { port, starboard } from "./foes/lamps.ts";
import { lamprey } from "./foes/lamprey.ts";
import { leech } from "./foes/leech.ts";
import { master } from "./foes/master.ts";
import { moonDrop } from "./foes/moondrop.ts";
import { mourner } from "./foes/mourner.ts";
import { fallen } from "./foes/fallen.ts";
import { nautilus } from "./foes/nautilus.ts";
import { blackback, egg } from "./foes/nest.ts";
import { organ, pipeEel } from "./foes/organ.ts";
import { organist } from "./foes/organist.ts";
import { precentor } from "./foes/precentor.ts";
import { rib } from "./foes/rib.ts";
import { seal } from "./foes/seal.ts";
import { sexton } from "./foes/sexton.ts";
import { shipwright } from "./foes/shipwright.ts";
import { snuffer } from "./foes/snuffer.ts";
import { sprat } from "./foes/sprat.ts";
import { urchin } from "./foes/urchin.ts";
import { verger } from "./foes/verger.ts";
import { whale } from "./foes/whale.ts";
import { pane, rose } from "./foes/window.ts";
import type { Place } from "./places.ts";

/** `place`: where it stands, if not under its act's sky (places.ts). */
type Made = Build | { readonly build: Build; readonly ragged?: boolean; readonly inside?: boolean; readonly place?: Place };

const BODIES: Readonly<Record<string, Made>> = {
  // A few of the first five names stand another way in a later act.
  "2_gull": choirGull, "3_jelly": moonDrop, "3_gull": heron, "3_crab": blackPearl, "3_boss": lastEclipse,
  post: bollard, clam: { build: clam, inside: true }, sprat, puff: bellows, seal,
  port, star: starboard, snuff: { build: snuffer, inside: true }, master: { build: master, inside: true },
  wright: { build: shipwright, inside: true }, catfish: { build: catfish, inside: true },
  horse: { build: horse, inside: true }, nest: { build: blackback, inside: true }, egg: { build: egg, inside: true },
  wax: { build: acolyte, inside: true }, leech, beadle: { build: beadle, inside: true }, stone: { build: gargoyle, inside: true },
  effigy: { build: effigy, inside: true }, chorister: { build: chorister, inside: true }, window: rose, pane: { build: pane, inside: true },
  cantor: { build: precentor, inside: true }, verger: { build: verger, inside: true }, bell: { build: greatBell, inside: true },
  organ, pipe: { build: pipeEel, inside: true }, organist: { build: organist, inside: true },
  ebb: { build: ebb, inside: true }, flow: { build: flow, inside: true }, abbot: { build: abbot, inside: true },
  candle: { build: candle, inside: true }, sexton: { build: sexton, inside: true },
  drop: droplet, angler: { build: angler, inside: true }, gloam: { build: gloam, ragged: true }, urchin,
  weight: { build: deadweight, inside: true }, lamprey: { build: lamprey, inside: true }, dial: { build: dial, inside: true }, mourner: { build: mourner, inside: true }, nautilus: { build: nautilus, inside: true }, fallen: { build: fallen, inside: true },
  albatross: { build: albatross, inside: true },
  ring: diamondRing, total: totality, last: { build: lastDark, ragged: true },
  light: { build: deadLight, inside: true }, keeper: { build: keeper, inside: true }, lit: { build: deadLightLit, inside: true },
  whale: { build: whale, inside: true }, rib: { build: rib, inside: true, place: "belly" }, heart: { build: swallowed, inside: true, place: "belly" },
};

export function makeFoe(key: string): Model {
  const [, act, name = ""] = /moth_([123])_(\w+)$/.exec(key) ?? [];
  const made = BODIES[`${act}_${name}`] ?? BODIES[name] ?? first(bodyOf(key)?.body ?? "crab");
  return typeof made === "function" ? assemble(key, Number(act ?? 1), made) : assemble(key, Number(act ?? 1), made.build, made);
}

const placed = (key: string): Place | null => { const made = BODIES[/moth_[123]_(\w+)$/.exec(key)?.[1] ?? ""]; return typeof made === "object" ? (made.place ?? null) : null; };
/** Where a fight goes on that these stand in. */
export const placeOf = (keys: readonly string[]): Place | null => { for (const key of keys) { const p = placed(key); if (p !== null) return p; } return null; };
