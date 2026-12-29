import * as THREE from "three";
import { unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { callHelper, composed } from "./compose-away.ts";
import { shut } from "./kit.ts";
import { wantBody } from "./body/files.ts";
import { foeHere } from "./body/foe-files.ts";
import { foeOf } from "./body/foes.ts";
import { castKind } from "./cast.ts";
import { pictureTook } from "./body/fur-much.ts";
import { HIGH, WIDE } from "./paint.ts";
import { missedIn } from "./photo.ts";
import { idleMoment, pictureQueue, type Pictures } from "./queue.ts";
import { castHim, castThing, lacks, makeSet, pose, type Set as OfPicture } from "./set.ts";
import { shotOf, type Shot } from "./shots.ts";

// Each card's picture: a still of what he does for it (shots.ts, set.ts), drawn by the game itself, before the card is shown where it can be (cards-next.ts).
// They are drawn a piece of the work in each moment the queue gives (queue.ts), on a canvas of its own, and kept for the page's life.
// The canvas stays until the last of the game's is drawn, and no longer: a browser makes one only once the graphics card is
// done with all it was given, so each new one is a wait in the middle of a fight. Where the page draws no 3D nothing is drawn
// and the card keeps its sign.

type Studio = {
  readonly renderer: THREE.WebGLRenderer;
  /** Where it is drawn, read back without a wait (`draw`). */
  readonly plate: THREE.WebGLRenderTarget;
  readonly set: OfPicture;
};

/** Does a piece of the work and marks on the page's timeline what it took (`still:canvas`, `still:pose`). */
function timed<T>(what: string, work: () => T): T {
  const start = performance.now(), made = work();
  performance.measure(`still:${what}`, { start });
  return made;
}

async function open(idle: () => Promise<void>): Promise<Studio> {
  callHelper();
  // He is on nearly every one of them, and a D-class on half of them: until their bodies are here a card wears its sign.
  await wantBody();
  await foeHere("moth");
  await idle();
  const renderer = timed("canvas", () => {
    const made = new THREE.WebGLRenderer({ alpha: true });
    // Asking after a shader's faults is one more wait on the graphics card.
    made.debug.checkShaderErrors = false;
    made.setClearColor(0x000000, 0);
    made.setSize(1, 1, false);
    return made;
  });
  await idle();
  const him = timed("him", castHim);
  await idle();
  const thing = timed("thing", castThing);
  await idle();
  const studio = timed("set", () => {
    const set = makeSet(him, thing), plate = new THREE.WebGLRenderTarget(WIDE, HIGH, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    // Set before the shaders are made: they are made for where they draw.
    renderer.setRenderTarget(plate);
    return { renderer, plate, set };
  });
  await renderer.compileAsync(studio.set.scene, studio.set.flat);
  return studio;
}

/** When the last picture came back from the graphics card. */
let back = 0;
/** Whether nobody looks at the page; off a page (a test) nothing is hidden. */
const unseen = (): boolean => typeof document !== "undefined" && document.hidden;

/**
 * Draws one card's picture: he is stood and drawn here, and what the graphics card made of him is put together beside the
 * page (compose-away.ts). It is asked for and comes back some frames later, others being drawn meanwhile: a canvas copied at
 * once waits for all the card has to do, the fight's own frames too (seconds, where the card is a program).
 */
async function draw({ renderer, plate, set }: Studio, card: string, shot: Shot, idle: () => Promise<void>): Promise<{ readonly url: string; readonly face: number; readonly image: HTMLImageElement }> {
  // Whoever else of the cast is in it, too: built now out of a painting that is not here, he would be his stand-in on this card for the page's life.
  for (const { who } of shot.staged?.others ?? []) {
    const foe = foeOf(castKind(who) ?? "");
    if (foe !== null) await foeHere(foe);
  }
  for (const make of lacks(set, shot, card)) { await idle(); timed("cast", make); }
  await idle();
  // Nor in the blur that stands in for a photograph until it comes. Regression (seen on the site, 2026-12-29): the gorilla on DUCK, a card of every deck, was
  // that blur for as long as the page was open. Only who is seen in it is waited for, and he is posed again, for another card's picture may have been taken since.
  const away = missedIn(() => void timed("pose", () => pose(set, card, shot)));
  if (away.length > 0) await Promise.all(away).then(idle);
  const { face, eye } = timed("pose", () => pose(set, card, shot)), asked = performance.now(), hid = unseen();
  const coming = timed("render", () => {
    // Set again for each: reading it back leaves the renderer on the plate's finished side, where nothing drawn is kept.
    renderer.setRenderTarget(plate);
    renderer.render(set.scene, eye);
    // Asked for in the same piece: what is drawn on the plate next comes after it in the graphics card's own queue.
    return renderer.readRenderTargetPixelsAsync(plate, 0, 0, WIDE, HIGH, new Uint8Array(WIDE * HIGH * 4));
  });
  const pixels = (await coming) as Uint8Array<ArrayBuffer>, came = performance.now();
  // Of several on their way each waits for those before it; and a page nobody looks at waits for its clock.
  if (!hid && !unseen()) pictureTook(came - Math.max(asked, back));
  back = came;
  if (renderer.getContext().isContextLost()) throw new Error("the browser took the canvas back");
  // Decoded before a card has it, and held with it, so its window is never empty for a frame. Regression (filmed,
  // 2026-12-24): let go, the browser had forgotten it when a card first came up some seconds later.
  const url = URL.createObjectURL(await composed({ name: card, shot, face, pixels }, idle)), image = new Image();
  image.src = url;
  await image.decode();
  return { url, face: face > 0 ? shot.face[0] : 1 - shot.face[0], image };
}

/** Draws each card's picture by its key in the pool, as `shotOf` says it is taken, in the queue's order (queue.ts). */
export function makePictures(shotOf: (card: string) => Shot): Pictures {
  let studio: Promise<Studio> | null = null;
  const queue = pictureQueue(async (card, pause) => {
    // A canvas the browser took back draws nothing: a new one.
    if (studio !== null && (await studio).renderer.getContext().isContextLost()) studio = null;
    studio ??= open(pause);
    return draw(await studio, card, shotOf(card), pause);
  }, idleMoment, () => {
    // Regression (2026-12-24, over a whole run): all are drawn by the third fight, and he, the moth and every thing beside them,
    // some 25 MB in the page and on the graphics card, stood for the page's life.
    void studio?.then(({ renderer }) => shut(renderer), () => {});
    studio = null;
  });
  return {
    of: (card) => (unavailable() ? "none" : queue.of(card)),
    ask: (card, told) => (unavailable() ? () => {} : queue.ask(card, told)),
    soon: (next, rest) => { if (!unavailable()) queue.soon(next, rest); },
  };
}
/** The cards' pictures on this page; the pages read them through site.tsx, since this comes behind the title. */
export const shots = makePictures(shotOf);
