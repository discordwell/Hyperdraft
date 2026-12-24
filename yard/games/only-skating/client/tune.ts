// Which copy of her track is heard (packages/shell/src/art/lean.ts). On a slow line the whole one took a third of what the
// first minute brings, from the story's pictures and the bodies of the first fight: there the lean copy plays until that
// fight is over, and the whole one, which came while she fought, comes out of the radio on the page after it.
//
// The lean copy is a loop the page holds, as those it draws are, and no file the browser plays: such a file waits for
// everything that is on its way, the fight under the story among it, and came twenty seconds late. This one waits for the
// story's pictures alone: beside it the third of them came five seconds after its press.

import { later } from "../../../packages/shell/src/app/later.ts";
import { hasWhole, leanFirst } from "../../../packages/shell/src/art/lean.ts";
import type { AudioBed, PageKind } from "../../../packages/shell/src/game.ts";

type Beds = Readonly<Record<string, AudioBed>>;
const LEAN = ".lean";
/** How long the lean copy takes to go round, s (tools/audio/lean.ts says it), and how many samples a second hold what is left of it. */
const ROUND = { seconds: 52.363, rate: 32_000 } as const;
/** How often the lean copy looks whether the story's pictures are here, ms. */
const LOOKS_MS = 100;

/** The first of these files the browser can read. */
async function read(ctx: BaseAudioContext, files: readonly string[]): Promise<AudioBuffer> {
  const probe = typeof Audio === "undefined" ? null : new Audio();
  const plays = (file: string): boolean => probe === null || probe.canPlayType(file.includes(".webm") ? 'audio/webm; codecs="opus"' : 'audio/mp4; codecs="mp4a.40.2"') !== "";
  let why: unknown = new Error("the browser plays none of its files");
  for (const file of files.filter(plays)) {
    const part = later(() => fetch(file).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`)))));
    try {
      if (await part.want()) return await ctx.decodeAudioData(part.now().it!);
    } catch (e) {
      why = e;
    }
  }
  throw why;
}

const round = (files: readonly string[], story: () => boolean): AudioBed => ({
  ...ROUND,
  async draw(ctx) {
    while (!story()) await new Promise((go) => setTimeout(go, LOOKS_MS));
    const it = ctx.createBufferSource();
    it.buffer = await read(ctx, files);
    it.connect(ctx.destination);
    it.start();
  },
});

const filesOf = (bed: AudioBed | undefined): readonly string[] => (bed !== undefined && "files" in bed ? bed.files : []);

/** The beds of both copies, and which of them a page plays and fetches. `calm`: a page that hears the track through the radio, or not at all yet, where one may go over into the other. `story`: whether every picture of the story still before her is here. */
export function tuneOf(whole: Beds, lean: Beds, story: () => boolean): { readonly beds: Beds; readonly plays: (page: PageKind, calm: boolean) => string | null; readonly fetches: (page: PageKind) => readonly string[] } {
  const id = Object.keys(whole)[0] ?? null, [file] = filesOf(whole[id ?? ""]), small = filesOf(lean[id ?? ""]);
  /** Null until the track is first wanted: by then the page's own script has told how fast the line is. */
  let first: boolean | null = null, fought = false, over = false;
  return {
    beds: { ...whole, ...(small.length === 0 ? {} : { [id + LEAN]: round(small, story) }) },
    plays(page, calm) {
      if (id === null || file === undefined) return id;
      first ??= small.length > 0 && leanFirst(file);
      if (page === "fight") fought = true;
      else if (fought && calm && !over) {
        over = true;
        first = false;
        hasWhole(file);
      }
      return first ? id + LEAN : id;
    },
    fetches: (page) => (first === true && page === "fight" && story() && id !== null ? [id] : []),
  };
}
