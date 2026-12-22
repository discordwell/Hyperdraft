/** Paints away from the page: a cat takes some 20 milliseconds, the room half a second. */
import { paint, type Job } from './jobs';

const post = postMessage as (message: unknown, transfer?: Transferable[]) => void;
onmessage = ({ data: { n, job } }: MessageEvent<{ n: number; job: Job }>) => {
  try {
    const out: Record<string, ImageBitmap> = {};
    for (const [name, sheet] of Object.entries(paint(job))) out[name] = (sheet as unknown as OffscreenCanvas).transferToImageBitmap();
    post({ n, out }, Object.values(out));
  } catch (why) {
    post({ n, why: String(why) });
  }
};
