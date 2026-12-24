// A body's file (public/bodies/<painting>.bin, made by tools/relief/bodies.py), read: what it says of him and his mesh, in
// his painting's own pixels. The page builds his body from it (body.ts), and the build the outline he waits in (outline.ts).

/** The joints, in the order bodies.py writes them; each turns with the one it hangs on. */
export const JOINTS = ["root", "hips", "chest", "head", "upA", "loA", "handA", "upB", "loB", "handB", "coatA", "coatB", "legA", "shinA", "legB", "shinB"] as const;
export type Joint = (typeof JOINTS)[number];
export const HANGS: Readonly<Record<Joint, Joint | null>> = { root: null, hips: "root", chest: "hips", head: "chest", upA: "chest", loA: "upA", handA: "loA", upB: "chest", loB: "upB", handB: "loB", coatA: "chest", coatB: "chest", legA: "hips", shinA: "legA", legB: "hips", shinB: "legB" };

/** What a joint does: radians about x (nod), y (turn: positive turns the front to the screen's right) and z (positive leans left); the hips also go across and up, in the painting's pixels. */
export type Turn = { readonly x?: number; readonly y?: number; readonly z?: number; readonly across?: number; readonly up?: number };
export type Pose = Partial<Record<Joint, Turn>>;

/** A blow of a person's own, where the common one does not do (cast/<id>.json `strike`): how he is wound up, how far past the painted blow he comes before he settles in it, and how many seconds his arm `takes` (a gun comes up, a fist is through at once). */
export type Strike = { readonly wound?: Pose; readonly past?: Pose; readonly takes?: number };

/**
 * A blow, a flinch or a fall that has no painting, made of the body he stands in (cast/<id>.json `acts`, by the pose's name):
 * how he is drawn back through the wind-up, how he stands as it lands, and how far past that he comes before he settles.
 * Every turn is from the painting of his rest. The act `move` is what he does on a turn he strikes nobody (a man claps, a
 * woman waves), over and back `beats` times a second between `wound` and `lands` for as long as his turn lasts. One who
 * `rocks` when he is hit goes over and back about his feet in one piece, less each time. A pose that is no blow may take its
 * time: `takes` seconds to get there.
 */
export type Act = { readonly wound?: Pose; readonly lands: Pose; readonly past?: Pose; readonly beats?: number; readonly rocks?: boolean; readonly takes?: number };

/**
 * What one who is no living man does at rest in place of a man's breath and shifting (cast/<id>.json `rest`): every `every`
 * seconds, `at` seconds in, he goes over to `to`, stays there a while and goes back, all of it in `takes` seconds.
 */
export type Slow = { readonly every: number; readonly at?: number; readonly takes: number; readonly to: Pose };

/** Cloth or hair that drifts where there is no wind (`stirs`): it hangs at `from`, is free at `to`, and goes `sway` pixels to each side in `every` seconds, as far as `wide` from that line. */
export type Stir = { readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly wide: number; readonly sway: number; readonly every: number };

/**
 * Water or wet paint that runs down him (`runs`), in `box` (left, top, right, bottom): the paint there goes down `falls` pixels in
 * `every` seconds, over and over, and its lower end hangs up to `hangs` pixels lower by turns. With `light` only the paint
 * brighter than that runs, 0 to 1: the water and not the coat under it.
 */
export type Run = { readonly box: readonly [number, number, number, number]; readonly falls: number; readonly every: number; readonly hangs?: number; readonly light?: number };

/**
 * How his standing body goes down into the painting of him beaten (cast/<id>.json `defeat`, `falls`): where the ankle of each
 * leg is in it (none for a gown to the floor), `knees: "back"` where they are bent away from whom he faces, and `floor`, the
 * height he himself is on the floor at, where something painted before him lies lower: he goes down where he stood, and it
 * lies in front of him.
 */
export type Falls = { readonly feet: readonly (readonly [number, number])[]; readonly knees?: "back"; readonly floor?: number };

/** What a body's file says of it, beside its mesh (bodies.py `build`). */
export type Head = {
  readonly w: number;
  readonly h: number;
  readonly tall: number;
  readonly n: number;
  readonly t: number;
  readonly joints: readonly (readonly [number, number, number])[];
  readonly tips: readonly (readonly [number, number])[];
  readonly holds: "A" | "B" | "";
  readonly arms: string;
  readonly ankles: readonly (readonly [number, number] | null)[];
  readonly soles: readonly (readonly [number, number, number])[];
  readonly sheet: readonly [number, number];
  /** Each part's box in the painting, and its front (full size) and back (a quarter) on the sheet. */
  readonly tiles: readonly (readonly [number, number, number, number, number, number])[];
  /** His shadow on the sheet: where, how large, the painting's pixels in one of its own, and how far past the painting it goes. */
  readonly shade: readonly [number, number, number, number, number, number];
  readonly strike?: Strike;
  readonly acts?: Readonly<Record<string, Act>>;
  readonly clasp?: boolean;
  readonly rest?: readonly Slow[];
  readonly stirs?: readonly Stir[];
  readonly runs?: readonly Run[];
  readonly falls?: Falls;
};

/** A mesh as bodies.py packs it: corners in the painting's pixels, whose part and which side they are, what hides them, and their joints. */
export type Mesh = {
  /** Across, down and toward the viewer. */
  readonly at: Float32Array;
  readonly part: Uint8Array;
  readonly back: Uint8Array;
  readonly hidden: Float32Array;
  readonly bone: Float32Array;
  readonly weight: Float32Array;
  readonly index: Uint16Array;
};

/** Reads bodies.py `pack`: each number is a step from the one before (low bytes, then high bytes), all of it pressed. */
export async function unpack(bin: ArrayBuffer): Promise<{ readonly head: Head; readonly mesh: Mesh }> {
  const size = new DataView(bin).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, size))) as Head;
  const raw = new Uint8Array(await new Response(new Blob([bin.slice(4 + size)]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
  const { n, t } = head;
  let o = 0;
  const step = (v: number): number => (v & 1 ? -(v + 1) / 2 : v / 2);
  const run = (count: number, bytes: 1 | 2, put: (i: number, v: number) => void): void => {
    let v = 0;
    for (let i = 0; i < count; i++) {
      v += step(raw[o + i]! + (bytes === 2 ? raw[o + count + i]! * 256 : 0));
      put(i, v);
    }
    o += count * bytes;
  };
  const mesh: Mesh = { at: new Float32Array(n * 3), part: new Uint8Array(n), back: new Uint8Array(n), hidden: new Float32Array(n), bone: new Float32Array(n * 3), weight: new Float32Array(n * 3), index: new Uint16Array(t * 3) };
  for (let k = 0; k < 3; k++) run(n, 2, (i, v) => void (mesh.at[i * 3 + k] = v / 4));
  run(n, 1, (i, v) => {
    mesh.part[i] = v >> 1;
    mesh.back[i] = v & 1;
  });
  run(n, 1, (i, v) => void (mesh.hidden[i] = v / 15));
  for (let k = 0; k < 3; k++) run(n, 1, (i, v) => void (mesh.bone[i * 3 + k] = v));
  for (let k = 0; k < 3; k++) run(n, 1, (i, v) => void (mesh.weight[i * 3 + k] = v));
  // They are packed as rounded fiftieths, three that may come to 49 or 51: a corner two hundredths short of whole is drawn
  // that much nearer his feet than the one beside it, and a coat's hem comes out in teeth.
  for (let i = 0; i < n * 3; i += 3) {
    const all = mesh.weight[i]! + mesh.weight[i + 1]! + mesh.weight[i + 2]!;
    for (let k = i; k < i + 3; k++) mesh.weight[k] = mesh.weight[k]! / all;
  }
  let high = 0;
  for (let i = 0; i < t * 3; i++) {
    const v = high - (raw[o + i]! + raw[o + t * 3 + i]! * 256);
    mesh.index[i] = v;
    if (v === high) high++;
  }
  return { head, mesh };
}
