import * as THREE from 'three';

// What flies for the Beast's acts (acts.ts names one for each card): paper, sparks, a shout's rings, a flash, the dark.
// Each is worked out from how far the act is, so a frame looks the same however it is reached, and each is loudest on the
// blow's frame. They stand in the act's own ground (his heights from his place), so he may walk away from them.
//
// The dark comes down once an act and `flicker` twice: never more than three changes of light in a second.

export type FlyName =
  | 'none' | 'bang' | 'voice' | 'rings' | 'confetti' | 'stars' | 'sparks' | 'flash' | 'beam' | 'dust' | 'dark' | 'dim' | 'flicker'
  | 'hearts' | 'notes' | 'frost' | 'slime' | 'crumbs' | 'money' | 'parcels' | 'tap'
  | 'pounce_flash' | 'bar_clang' | 'hello_voice' | 'pop_confetti' | 'weld_sparks';

/** How far toward us the dark hangs, and he before it. The stage's camera is flat, so nothing grows by it. */
const DARK_Z = 1.4;
export const LIT_Z = 2.6;
export const isDark = (name: FlyName): boolean => name === 'dark' || name === 'dim' || name === 'flicker';

const { sin, cos, PI, max, min } = Math;
const clamp = (v: number): number => min(1, max(0, v));
/** A number of its own for each piece of a burst, 0 to 1, the same every time. */
const own = (index: number, salt: number): number => { const v = sin(index * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v); };

/** A burst of pieces: how many, their colours and shape, how far, how high and how heavy they fly, and for how long. */
type Burst = {
  readonly many: number;
  readonly colours: readonly number[];
  readonly shape: 'chip' | 'ball' | 'star' | 'heart' | 'note' | 'box';
  readonly size: number;
  readonly wide: number;
  readonly high: number;
  readonly fall: number;
  /** Where from: his hand (or his mouth), what he aims at, his feet, or from the one to the other. */
  readonly at: 'hand' | 'goal' | 'feet' | 'across';
  /** How much of the act after the blow it lasts. */
  readonly lasts: number;
};

const PARTY = [0xff38ad, 0x72ece0, 0xffc254, 0xfffdf0, 0xa56bff];
const BURSTS: Readonly<Partial<Record<FlyName, Burst>>> = {
  confetti: { many: 44, colours: PARTY, shape: 'chip', size: .045, wide: 1.1, high: 1.15, fall: 1.5, at: 'hand', lasts: .95 },
  pop_confetti: { many: 64, colours: [...PARTY, 0xffffff], shape: 'chip', size: .052, wide: 1.35, high: 1.35, fall: 1.65, at: 'hand', lasts: 1.05 },
  stars: { many: 14, colours: [0xffd84a, 0xfffdf0], shape: 'star', size: .075, wide: .75, high: .7, fall: .4, at: 'goal', lasts: .7 },
  sparks: { many: 30, colours: [0xffe27a, 0xffa03c, 0xfffdf0], shape: 'chip', size: .022, wide: .62, high: .55, fall: 1.1, at: 'goal', lasts: .5 },
  bar_clang: { many: 34, colours: [0xffedbf, 0xffd84a, 0xb7d4df, 0xffffff], shape: 'chip', size: .03, wide: .76, high: .62, fall: 1.15, at: 'goal', lasts: .56 },
  weld_sparks: { many: 42, colours: [0xfffdf0, 0xffe27a, 0xffa03c, 0x72ece0], shape: 'chip', size: .028, wide: .72, high: .7, fall: 1.25, at: 'goal', lasts: .58 },
  dust: { many: 18, colours: [0xb9c3d6, 0x9aa6bd], shape: 'ball', size: .08, wide: 1.15, high: .16, fall: .1, at: 'feet', lasts: .7 },
  hearts: { many: 9, colours: [0xff5c9e, 0xff8fc0], shape: 'heart', size: .085, wide: .5, high: 1, fall: -.05, at: 'goal', lasts: .9 },
  notes: { many: 10, colours: [0xffd84a, 0x72ece0, 0xff8fc0], shape: 'note', size: .08, wide: .9, high: 1, fall: .1, at: 'hand', lasts: .9 },
  frost: { many: 26, colours: [0xcdf5ff, 0xffffff, 0x9fe0f5], shape: 'ball', size: .055, wide: .34, high: .22, fall: .2, at: 'across', lasts: .7 },
  slime: { many: 24, colours: [0x8fe04a, 0x5fbf3a], shape: 'ball', size: .06, wide: .3, high: .3, fall: .7, at: 'across', lasts: .7 },
  crumbs: { many: 20, colours: [0xffedbf, 0xffc254, 0xe8996a], shape: 'chip', size: .035, wide: .5, high: .55, fall: 1.4, at: 'goal', lasts: .6 },
  money: { many: 26, colours: [0x7fd08a, 0xbdeac0], shape: 'chip', size: .075, wide: 1.2, high: 1.1, fall: 1, at: 'hand', lasts: .95 },
  parcels: { many: 9, colours: [0xff38ad, 0x72ece0, 0xffc254, 0xa56bff], shape: 'box', size: .13, wide: 1, high: .9, fall: 1.8, at: 'hand', lasts: .85 },
};

function flat(points: readonly (readonly [number, number])[]): THREE.BufferGeometry {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ShapeGeometry(shape);
}
/** A comic star of `rays` points. */
const starred = (rays: number, inner: number): THREE.BufferGeometry =>
  flat(Array.from({ length: rays * 2 }, (_, k) => { const r = k % 2 === 0 ? 1 : inner, a = (k * PI) / rays; return [sin(a) * r, cos(a) * r] as const; }));

const SHAPES: Readonly<Record<Burst['shape'], () => THREE.BufferGeometry>> = {
  chip: () => new THREE.BoxGeometry(1, .62, .12),
  box: () => new THREE.BoxGeometry(1, 1, 1),
  ball: () => new THREE.SphereGeometry(1, 10, 7),
  star: () => starred(5, .45),
  heart: () => flat(Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * 2 * PI; return [sin(a) ** 3, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16] as const; })),
  note: () => flat([[-.9, -1], [-.2, -1], [-.05, -.7], [-.05, .75], [.8, .45], [.8, .8], [-.2, 1.15], [-.35, 1.15], [-.35, -.35], [-.9, -.45]]),
};

export type Flies = {
  /** Draws `name` at `t` through the act: from his `hand` to the `goal`, he himself at `feet`, facing `face`. */
  readonly show: (name: FlyName, t: number, hand: THREE.Vector3, goal: THREE.Vector3, feet: { readonly x: number }, face: 1 | -1) => void;
  readonly none: () => void;
};

export function makeFlies(root: THREE.Object3D): Flies {
  const plain = (color: number, light = false) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...(light ? { blending: THREE.AdditiveBlending } : {}) });
  const hide = <T extends THREE.Object3D>(thing: T): T => { thing.visible = false; thing.frustumCulled = false; root.add(thing); return thing; };
  // Built when an act first needs them: a figure that never plays a card (the title's, a book's) carries none.
  const bursts = new Map<FlyName, THREE.InstancedMesh>();
  let rings: readonly THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] | null = null;
  let star: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null = null;
  let beam: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null = null;
  let dark: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | null = null;

  const matrix = new THREE.Matrix4(), place = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(), euler = new THREE.Euler();
  const from = new THREE.Vector3();

  function burst(name: FlyName, b: Burst, t: number, hand: THREE.Vector3, goal: THREE.Vector3, x: number, face: number): void {
    // Already open on the blow's own frame; what leaves his hand flies the way he faces.
    const across = b.at === 'across', starts = across ? .4 : .488, drift = b.at === 'hand' ? .45 * face : 0;
    const u = clamp((t - starts) / (.5 - starts + b.lasts * .5));
    if (t < starts || u >= 1) return;
    let mesh = bursts.get(name);
    if (mesh === undefined) {
      mesh = hide(new THREE.InstancedMesh(SHAPES[b.shape](), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), b.many));
      const color = new THREE.Color();
      for (let index = 0; index < b.many; index++) mesh.setColorAt(index, color.setHex(b.colours[index % b.colours.length]!));
      bursts.set(name, mesh);
    }
    mesh.visible = true;
    from.copy(b.at === 'goal' ? goal : b.at === 'feet' ? place.set(x, -.46, .5) : hand);
    for (let index = 0; index < b.many; index++) {
      const a = own(index, 1) * 2 * PI, r = .35 + .65 * own(index, 2), quick = 1 - (1 - u) ** (b.at === 'hand' ? 3 : 2);
      if (across) {
        const w = clamp(u * 1.5 - own(index, 3) * .5);
        place.lerpVectors(from, goal, w);
        place.x += cos(a) * b.wide * r * w;
        place.y += sin(a) * b.high * r * (.3 + w) - b.fall * w * w * .3;
      } else if (b.at === 'feet') place.set(from.x + cos(a) * b.wide * r * quick, from.y + b.high * own(index, 4) * quick, from.z + sin(a) * .4 * quick);
      else place.set(from.x + (cos(a) * b.wide + drift) * r * quick, from.y + (.35 + .65 * sin(a * .5)) * b.high * r * quick - b.fall * u * u * .8, from.z + .5 + sin(a) * .3 * quick);
      const flat = b.shape === 'star' || b.shape === 'heart' || b.shape === 'note';
      turn.setFromEuler(euler.set(flat ? 0 : u * 14 * own(index, 5), flat ? 0 : u * 11 * own(index, 6), flat ? .5 * sin(u * 7 + index) : a + u * 5));
      size.setScalar(b.size * (.6 + .8 * own(index, 7)) * min(1, u * 14) * min(1, (1 - u) * 4) * (b.at === 'feet' ? .5 + quick : 1));
      mesh.setMatrixAt(index, matrix.compose(place, turn, size));
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  /** A shout's arcs leave his mouth and reach what he shouts at on the blow; a ring's go out from what he struck. */
  function waves(t: number, hand: THREE.Vector3, goal: THREE.Vector3, round: boolean): void {
    const starts = round ? .5 : .4;
    if (t < starts || t > .86) return;
    rings ??= Array.from({ length: 4 }, (_, k) => hide(new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 40), plain(k % 2 === 0 ? 0xffedc5 : 0xff8fc0))));
    rings.forEach((ring, k) => {
      const u = (t - starts - k * .035) / (round ? .3 : .24);
      ring.visible = u > 0 && u < 1;
      if (!ring.visible) return;
      if (round) { ring.position.copy(hand); ring.position.z += .4; ring.rotation.set(0, 0, 0); }
      else { ring.position.lerpVectors(hand, goal, u * 1.15); ring.position.z += .3; ring.rotation.set(0, 1.1, 0); }
      ring.scale.setScalar(round ? .15 + 1.15 * u : .12 + .5 * u);
      ring.material.opacity = .95 * (1 - u) ** .7;
    });
  }

  /** A room-sized greeting, opening from his mouth instead of stopping at the nearest thing. */
  function roomVoice(t: number, mouth: THREE.Vector3): void {
    const starts = .46;
    if (t < starts || t > .92) return;
    rings ??= Array.from({ length: 4 }, (_, k) => hide(new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 40), plain(k % 2 === 0 ? 0xffedc5 : 0xff8fc0))));
    rings.forEach((ring, k) => {
      const u = (t - starts - k * .045) / .43;
      ring.visible = u > 0 && u < 1;
      if (!ring.visible) return;
      ring.position.copy(mouth);
      ring.position.z += .55;
      ring.rotation.set(0, 1.1, 0);
      ring.scale.setScalar(.12 + .95 * u);
      ring.material.opacity = .88 * (1 - u) ** .65;
    });
  }

  const show: Flies['show'] = (name, t, hand, goal, feet, face) => {
    none();
    const b = BURSTS[name];
    if (b !== undefined) burst(name, b, t, hand, goal, feet.x, face);
    if (name === 'voice') waves(t, hand, goal, false);
    if (name === 'hello_voice') roomVoice(t, hand);
    if (name === 'rings') waves(t, hand, goal, true);
    if (name === 'bang' || name === 'flash' || name === 'tap' || name === 'pounce_flash' || name === 'bar_clang') {
      const u = (t - .5) / (name === 'tap' ? .12 : .17);
      if (u >= 0 && u < 1) {
        star ??= hide(new THREE.Mesh(starred(11, .58), plain(0xffe9a0)));
        star.visible = true;
        star.material.color.setHex(name === 'flash' ? 0xffffff : name === 'tap' ? 0x9ff5ea : name === 'pounce_flash' ? 0xfff0a3 : name === 'bar_clang' ? 0xffd84a : 0xffd84a);
        star.position.copy(name === 'flash' ? hand : goal);
        // Behind the thing and before him, so the burst frames what it struck.
        star.position.z = name === 'flash' ? 1.4 : -.5;
        star.rotation.z = .3 + u * .25;
        star.scale.setScalar((name === 'tap' ? .16 : name === 'flash' ? .26 : name === 'pounce_flash' ? .42 : name === 'bar_clang' ? .34 : .5) * (.75 + .45 * (1 - (1 - u) ** 3)));
        star.material.opacity = 1 - u ** 3;
      }
    }
    if (name === 'beam' && t > .44 && t < .82) {
      // A cone of light from his hand to what he points it at.
      beam ??= hide(new THREE.Mesh(flat([[0, .06], [1, .36], [1, -.36], [0, -.06]]), plain(0xfff2b0, true)));
      beam.visible = true;
      beam.position.copy(hand);
      beam.position.z += .5;
      const across = goal.x - hand.x, up = goal.y - hand.y, long = Math.hypot(across, up) + .3;
      beam.rotation.z = Math.atan2(up, across);
      beam.scale.set(long, .7 + .3 * long, 1);
      beam.material.opacity = .62 * clamp((t - .44) / .05) * clamp((.82 - t) / .12);
    }
    if (isDark(name)) {
      dark ??= hide(new THREE.Mesh(new THREE.PlaneGeometry(40, 12), plain(0x02040c)));
      const down = clamp((t - .47) / .03) * clamp((.84 - t) / .2);
      dark.material.opacity = (name === 'dark' ? .8 : name === 'dim' ? .5 : .72) * (name === 'flicker' && t > .56 && t < .64 ? .1 : 1) * down;
      dark.visible = down > 0;
      // Over the room and what is in it, and behind him (hero.ts brings him before it): he stays lit.
      dark.position.set(0, 0, DARK_Z);
    }
  };
  const none = (): void => {
    for (const mesh of bursts.values()) mesh.visible = false;
    for (const ring of rings ?? []) ring.visible = false;
    for (const one of [star, beam, dark]) if (one !== null) one.visible = false;
  };
  return { show, none };
}
