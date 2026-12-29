/** Weaves what the board asks for, away from the page. */
import type { Dye } from './dye';
import { beastSheet, ground, treeSheet, tuft, type Beast, type GroundPlan } from './ground';
import { figure, type Cut } from './weave';

export type Job =
  | { what: 'figure'; art: string; cut: Cut; k: number; seed: number; cloth: string }
  | { what: 'ground'; plan: GroundPlan }
  | { what: 'beast'; beast: Beast; k: number }
  | { what: 'tree'; h: number; dyes: Dye[]; k: number; seed: number }
  | { what: 'tuft'; w: number; dyes: Dye[]; k: number; seed: number };

export interface Baked {
  on: ImageBitmap;
  /** The same thing come unwoven. */
  off?: ImageBitmap;
}

const paintings = new Map<string, Promise<ImageBitmap>>();
function painting(art: string): Promise<ImageBitmap> {
  let there = paintings.get(art);
  if (!there) {
    there = fetch(`${art}${art.includes('?') ? '&' : '?'}w=640`).then((r) => {
      if (!r.ok) throw new Error(`no picture: ${art}`);
      return r.blob();
    }).then((b) => createImageBitmap(b));
    paintings.set(art, there);
    there.catch(() => paintings.delete(art));
  }
  return there;
}

async function work(job: Job): Promise<{ on: OffscreenCanvas; off?: OffscreenCanvas }> {
  switch (job.what) {
    case 'figure': return figure(await painting(job.art), job.cut, job.k, job.seed, job.cloth);
    case 'ground': return { on: ground(job.plan) };
    case 'beast': return { on: beastSheet(job.beast, job.k) };
    case 'tree': return { on: treeSheet(job.h, job.dyes, job.k, job.seed) };
    case 'tuft': return { on: tuft(job.w, job.dyes, job.k, job.seed) };
  }
}

self.onmessage = async ({ data }: MessageEvent<{ n: number; job: Job }>) => {
  const { n, job } = data;
  try {
    const made = await work(job), out: Baked = { on: made.on.transferToImageBitmap(), off: made.off?.transferToImageBitmap() };
    (self as unknown as Worker).postMessage({ n, out }, [out.on, ...(out.off ? [out.off] : [])]);
  } catch {
    (self as unknown as Worker).postMessage({ n });
  }
};
