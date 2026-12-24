/** Hews one relief away from the page: some 300 milliseconds, the unpacking of the painting among them. */
import { carve } from './carve';

export interface Order { painting: string; figure: string; size: number }

const post = postMessage as (message: Uint8ClampedArray | null, transfer?: Transferable[]) => void;
async function hew({ painting, figure, size }: Order) {
  const [all, him] = await Promise.all([painting, figure].map(async (from) => createImageBitmap(await (await fetch(from)).blob())));
  const pen = new OffscreenCanvas(size, size).getContext('2d', { willReadFrequently: true })!;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(all, 0, 0, size, size);
  pen.globalCompositeOperation = 'destination-in'; // of the painting, what lies within his outline
  pen.drawImage(him, 0, 0, size, size);
  const out = carve(pen.getImageData(0, 0, size, size).data, size);
  post(out, [out.buffer]);
}
onmessage = ({ data }: MessageEvent<Order>) => { hew(data).catch(() => post(null)); };
