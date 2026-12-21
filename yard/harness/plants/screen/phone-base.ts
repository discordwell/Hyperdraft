// What the phone checks' plants start from (the YARD kit, DESIGN 1.1): a clean phone read, written beside the base
// fight page's desk facts as the facts step's phone pass writes it (loops/phone-facts.ts): the fight at every size of
// the phone grid in the phone form at scale 1, with a finger's press area of the floor on everything it presses, no
// title and no hover rule, nothing past the box, words at the phone's floors (the desk page's words, drawn larger), its
// anchors of words opened by a finger and its turn upright and back keeping its place. Every phone check passes it as
// it is; a plant changes one thing.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { PhoneFile, PhoneIndex, PhoneRead } from "../../../packages/shell/gfx/phone.ts";
import type { Ctx } from "../../checks/types.ts";
import type { FactsIndex, FrameFactsV2 } from "../../checks/screen/facts.ts";
import { factsSubdir } from "../../checks/screen/facts.ts";
import { PHONE_NAMES, RULES } from "../../checks/screen/phone.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const PHONE_FRAME = "plant/phone-fight";

/** A clean phone read of the fight at a phone size `w` by `h`. */
export function cleanRead(w: number, h: number): PhoneRead {
  const press = (id: string, tag: string, acts: boolean, tip: string | null, x: number, y: number, bw: number, bh: number) => ({ id, tag, acts, tip, within: null, box: { x, y, w: bw, h: bh }, hit: { w: bw, h: bh, x: x + bw / 2, y: y + bh / 2 }, scrolls: false, disabled: false, under: null });
  return {
    version: 3,
    form: "phone",
    input: "touch",
    asks: [{ ask: "turn", words: "Turn the phone.", shown: false }],
    app: { x: 0, y: 0, w, h, k: 1 },
    appInert: false,
    window: { w, h },
    scroll: { w, h, x: 0, y: 0 },
    zoom: 1,
    presses: [press("tip:Health", "span", false, "Health", 12, 12, 96, 44), press("move-on:end-turn", "button", true, "End turn", w - 128, h - 60, 112, 48), press("card:1", "div", false, null, 200, h - 150, 96, 134)],
    titles: [],
    hoverRules: [],
    outside: [],
    boxes: [],
    scrolledWords: [],
    touch: { root: "pan-x pan-y", body: "pan-x pan-y", app: "auto", cards: [{ id: "card:1", action: "none" }] },
  };
}

/** The clean phone pages, one a phone size: the base fight's facts at its narrowest size, words drawn at the floors. */
export function cleanPages(): Record<string, Mutable<PhoneFile>> {
  const f = baseFrameV2("fight");
  const desk = f.pages["1024x768"] as FrameFactsV2;
  const out: Record<string, Mutable<PhoneFile>> = {};
  for (const size of PHONE_NAMES) {
    const [w, h] = size.split("x").map(Number) as [number, number];
    out[size] = structuredClone({ ...desk, frame: { id: PHONE_FRAME, tags: f.tags, hash: `${f.hash}-phone` }, size: { w, h }, build: "plant", text: desk.text.map((t) => ({ ...t, font: Math.max(t.font, RULES) })), phone: cleanRead(w, h) }) as Mutable<PhoneFile>;
  }
  return out;
}

/** The clean phone section: its anchors opened by a finger, its turn keeping its place. */
export function cleanIndex(): Mutable<PhoneIndex> {
  return {
    walker: "plant",
    form: "phone",
    device: { scale: 3, touch: true, mobile: true },
    sizes: [...PHONE_NAMES],
    frames: [],
    tips: [
      {
        frame: PHONE_FRAME,
        kind: "fight",
        size: PHONE_NAMES[0]!,
        anchors: 2,
        tries: [
          { id: "tip:Health", tip: "Health", by: "tap", reached: true, opened: "Health" },
          { id: "move-on:end-turn", tip: "End turn", by: "hold", reached: true, opened: "End turn", lifted: "End turn", acted: false },
        ],
        untried: [],
      },
    ],
    turns: [{ frame: PHONE_FRAME, kind: "fight", size: PHONE_NAMES[0]!, upright: { ask: "turn", words: "Turn the phone.", shown: true, appInert: true }, back: { sameApp: true, sameStage: true, kept: { of: 143, kept: 143 }, kind: "fight", over: null, revision: 3, ask: null }, before: { kind: "fight", over: null, revision: 3 } }],
  };
}

/**
 * The base fight's desk facts and the clean phone read under a planted root, `change` made to the phone pages (by
 * size) and the phone section first; `form` "desk" writes a phone section of a game drawn in the desk form alone.
 */
export function plantPhoneRoot(ctx: Ctx, plant: string, change: (pages: Record<string, Mutable<PhoneFile>>, index: Mutable<PhoneIndex>) => void = () => {}, form: "phone" | "desk" = "phone"): Ctx {
  const planted = plantRoot(ctx, plant, [baseFrameV2("fight")]);
  const dir = join(planted.root, factsSubdir(ctx.gameId));
  const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as FactsIndex & { phone?: PhoneIndex };
  const pages = cleanPages();
  const phone = cleanIndex();
  change(pages, phone);
  if (form === "desk") {
    index.phone = { walker: "plant", form: "desk", device: phone.device, sizes: [], frames: [], tips: [], turns: [] };
  } else {
    const files: Record<string, string> = {};
    for (const [size, page] of Object.entries(pages)) {
      files[size] = `phone-0-${size}.json`;
      writeFileSync(join(dir, files[size]), JSON.stringify(page));
    }
    index.phone = { ...phone, frames: [{ id: PHONE_FRAME, tags: pages[PHONE_NAMES[0]!]!.frame.tags, hash: pages[PHONE_NAMES[0]!]!.frame.hash, files }] };
  }
  writeFileSync(join(dir, "index.json"), `${JSON.stringify(index, null, 1)}\n`);
  return planted;
}
