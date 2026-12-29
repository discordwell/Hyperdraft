/** Paints what the board asks for, away from the page: glass takes tens of milliseconds a piece and the room half a second. */
import type { Scene } from '../scenes';
import { canvas, glaze, type Brush, type Glass, type Sheet } from '../glass/glaze';
import { Cartoon, cut, poly } from '../glass/draw';
import outlines from '../glass/outlines.json';
import { cracks, disc, frost } from './over';
import { blind, figure, leaded, lifted, type Edge, type Outline, type Shape } from './pane';
import { carve, field, kiln, trough, type Opening } from './room';
import { sourceOf } from './source';
import { plain, words, type Mood } from './words';

export type Job =
  | { what: 'pane'; art: string; shape: Shape; edge: Edge; w: number; h: number }
  | { what: 'figure'; art: string; shape: Shape; w: number; h: number }
  | { what: 'blind'; shape: Shape; edge: Edge; w: number; h: number }
  | { what: 'back'; edge: Edge; w: number; h: number }
  | { what: 'frost' | 'cracks'; w: number; h: number; seed: number; much?: number }
  | { what: 'room'; w: number; h: number; k: number; openings: Opening[]; table: number; phone: boolean; /** The paintings of the wall and of the table's boards. */ wall: string; boards: string }
  | { what: 'field'; w: number; h: number; k: number; whose: 'you' | 'foe'; rise: number; quarry: number; /** The landscape behind it. */ scene?: Scene }
  | { what: 'trough'; w: number; h: number; k: number; whose: 'you' | 'foe'; beds: [number, number][]; bed: [number, number] }
  | { what: 'kiln'; w: number; h: number; k: number; art: string }
  | { what: 'disc'; w: number }
  | { what: 'words'; text: string; mood: Mood; w: number; h: number; k: number }
  | { what: 'plain'; of: 'pane' | 'bar' | 'key'; mood: Mood; w: number; h: number; k: number; at?: number[] };

export interface Baked {
  on: ImageBitmap;
  off?: ImageBitmap;
  small?: ImageBitmap;
}

/** The name of a painting in the address the server gives for it. */
const nameOf = (art: string) => /([^/]+?)(?:\.\w+)?(?:\?.*)?$/.exec(art)?.[1] ?? '';
const found = outlines as unknown as Record<string, Outline>;
const paintings = new Map<string, Promise<Sheet>>();

function painting(art: string): Promise<Sheet> {
  let there = paintings.get(art);
  if (!there) {
    there = fetch(sourceOf(art)).then((r) => {
      if (!r.ok) throw new Error(`no picture: ${art}`);
      return r.blob();
    }).then((b) => createImageBitmap(b)).then(lifted);
    paintings.set(art, there);
    there.catch(() => paintings.delete(art));
  }
  return there;
}

/** Without it the window has its plain glass, and the room is drawn as it was before it was painted. */
const landscape = (art: string): Promise<ImageBitmap> => fetch(art).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`no picture: ${art}`)))).then((b) => createImageBitmap(b));

const seedOf = (text: string) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);

function question(x: Brush, w: number, h: number) {
  x.globalCompositeOperation = 'source-over';
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#f4ecff';
  x.font = `700 ${Math.round(h * 0.46)}px Georgia, serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('?', w / 2, h * 0.53);
}

/** The back of a card: quarries round one bright diamond. */
function back(edge: Edge, w: number, h: number): Glass {
  const cool = edge === 'cool';
  const a = new Cartoon(150, 200, { c: cool ? '#6d9cc8' : '#c98a4a', cut: cut.quarry(38, 50), v: 0.16, sun: [75, 100] });
  a.s(poly([75, 56], [107, 100], [75, 144], [43, 100]), cool ? '#1d50b8' : '#8e0f26').s(poly([75, 78], [91, 100], [75, 122], [59, 100]), '#fff3d2');
  return glaze(a, w, h, { came: 3, unit: Math.max(0.5, w / 80) });
}

async function paint(job: Job): Promise<Glass | { on: Sheet }> {
  switch (job.what) {
    case 'pane': return leaded(await painting(job.art), found[nameOf(job.art)], job.shape, job.w, job.h, job.edge, seedOf(job.art));
    case 'figure': return { on: figure(found[nameOf(job.art)], job.shape, job.w, job.h) };
    case 'blind': return blind(job.shape, job.w, job.h, job.edge, question);
    case 'back': return back(job.edge, job.w, job.h);
    case 'frost': return { on: frost(job.w, job.h, job.seed * 77 + 5) };
    case 'cracks': return { on: cracks(job.w, job.h, job.seed, job.much ?? 1) };
    case 'field': return field(job.w, job.h, job.k, job.whose, job.rise, job.quarry, job.scene ? await landscape(job.scene.at).catch(() => null) : null, job.scene?.from);
    case 'trough': return trough(job.w, job.h, job.k, job.beds, job.bed, job.whose);
    case 'kiln': {
      const painted = await landscape(job.art).catch(() => null);
      if (!painted) return kiln(job.w, job.h, job.k);
      const [on, x] = canvas(job.w * job.k, job.h * job.k);
      x.imageSmoothingQuality = 'high';
      x.drawImage(painted, 0, 0, on.width, on.height);
      return { on };
    }
    case 'disc': return disc(job.w);
    case 'words': return words(job.text, job.mood, job.w, job.h, job.k);
    case 'plain': return plain(job.of, job.mood, job.w, job.h, job.k, job.at);
    case 'room': {
      const { k } = job, [stones, boards] = await Promise.all([job.wall, job.boards].map((art) => landscape(art).catch(() => null))), wall = carve(Math.ceil(job.w * k), Math.ceil(job.h * k), job.openings.map((o) => (
        { ...o, x: o.x * k, y: o.y * k, w: o.w * k, h: o.h * k, rise: (o.rise ?? 0) * k }
      )), job.table * k, (job.phone ? 0.5 : 1) * k, stones, boards);
      return { on: wall };
    }
  }
}

const bitmap = (sheet: Sheet): ImageBitmap => {
  if (sheet instanceof OffscreenCanvas) return sheet.transferToImageBitmap();
  throw new Error('there is a page here');
};

const post = postMessage as (message: unknown, transfer?: Transferable[]) => void;
onmessage = async ({ data: { n, job } }: MessageEvent<{ n: number; job: Job }>) => {
  try {
    const made = await paint(job);
    const out: Baked = { on: bitmap(made.on) };
    if ('off' in made) {
      out.off = bitmap(made.off);
      out.small = bitmap(made.small);
    }
    post({ n, out }, Object.values(out));
  } catch (why) {
    post({ n, why: String(why) });
  }
};
