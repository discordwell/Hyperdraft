// Gunnora's cards, in a file each by how they are used, and which of the five ways of playing her each one serves.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { blowCards } from "./blows.ts";
import { castCards } from "./casts.ts";
import { limbCards } from "./limbs.ts";
import { moultCards } from "./moults.ts";
import { shellCards } from "./shell.ts";
import { softCards } from "./soft.ts";

export const cards: CardDef[] = [...blowCards, ...shellCards, ...moultCards, ...softCards, ...limbCards, ...castCards];

/** The long shell, quick change, butter, short-handed, empty suits (DESIGN.md). For what is offered and for the test players: no page says it. */
export type Way = "long" | "quick" | "butter" | "short" | "suits";
export const leans: Readonly<Record<string, readonly Way[]>> = {
  crusher: ["long"], eyes: ["quick"], cut: [], plate: [],
  bigger: ["long"], legs: ["butter"], paper: ["quick"], twogrew: ["quick", "short"], set: ["butter"], tomorrow: ["quick"], slab: [], over: ["butter"], miss: ["short", "suits"], mend: [], rivet: ["long"], shutin: ["suits"],
  pickin: [], behind: ["long"], busy: ["quick", "butter"], front: ["butter"], room: ["butter", "quick"], scab: ["butter", "long"], pay: ["long"], letthem: ["long"], scraps: ["long", "suits"], second: ["long", "suits"], hole: [], attention: ["quick"], setting: ["long"], halfway: ["long"], skin: ["quick", "long"], skinoff: ["quick"], drop: ["butter"], tryon: ["suits"],
  missedme: ["butter"], windback: ["quick", "long"], same: ["long"], stick: ["butter"], stool: ["quick"], rap: ["quick", "butter"], takedoor: ["long"], pad: ["long"], tight: ["long"], count: ["butter"], better: ["short"], clout: ["suits"], drag: ["suits"],
  joint: [], nut: [], backswing: ["butter"], twomoves: ["butter"], show: [], grip: ["butter"], comeon: ["butter"], wait: [], notyet: ["long"], backout: ["long"], door: ["quick", "butter"],
  brace: ["long"], cover: ["quick"], elbow: ["long"], shoulder: ["long", "suits"], back: ["long"], sit: ["long"], nail: ["long", "butter"], rivets: ["long"], isthat: ["long"], barely: ["butter"],
  stretch: ["quick", "long"], first: ["quick"], swing: ["quick"], split: ["quick"], half: ["long"], holdit: ["quick"], spall: ["quick"], lot: ["quick", "long"], cant: ["quick", "butter"],
  slip: ["butter"], left: ["butter"], under: ["butter"], stripped: ["butter"], teneral: ["butter"],
  arm: ["short"], newone: ["short"], plenty: ["short"], eatone: ["short"], four: ["short"], chew: ["short"], one: ["short"], after: ["short"], holding: ["short"], milk: ["quick"],
  claw: ["suits"], loaded: ["suits"], worry: ["suits"], eat: ["suits", "quick"], stand: ["suits"], topple: ["suits"], climb: ["suits", "long"], inside: ["suits"], rope: ["suits"],
};
