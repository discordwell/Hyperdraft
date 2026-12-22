import { chart } from "./chart.ts";
import type { Actor } from "./figures.ts";
import type { Animal } from "./motion.ts";
import type { Place, Spark } from "./water.ts";
import { random } from "./forms.ts";

export type Camera = { w: number; h: number };
export type Tableau = {
  camera: Camera;
  place: Place;
  cast: Actor[];
  distance: Actor[];
  lights: Spark[];
  card?: string;
  sand?: boolean;
  solo?: boolean;
  fight?: boolean;
};
export function design(w: number, h: number) {
  const scale = Math.max(1, Math.min(w / 1440, h / 900));
  const width = Math.min(w / scale, 1440), height = Math.min(h / scale, 900);
  return { width, height, scale, left: (w - width * scale) / 2, top: (h - height * scale) / 2 };
}
export function scene(name: string, w: number, h: number): Tableau {
  const key = name.split(".")[1]!, card = name.startsWith("card.");
  const place: Place = name === "intro.1" || name === "home"
    ? "shelf"
    : name === "a2.open"
    ? "canyon"
    : name === "run.blue"
    ? "route"
    : name === "bg.bottom.boss"
    ? "boss"
    : card
    ? (key === "ink-cloud" || key === "lanternfish"
      ? "blue"
      : key === "gulper" || key === "burst-of-snow"
      ? "sparks"
      : "bottom")
    : key as Place;
  const cast: Actor[] = [], distance: Actor[] = [], lights: Spark[] = [], rand = random(159);
  const far = (
    id: Animal,
    x: number,
    y: number,
    b: number,
    roll: number,
    fog: number,
    face: 1 | -1 = 1,
    opts: Partial<Actor> = {},
  ) =>
    distance.push({
      id,
      x: x * w,
      base: y * h,
      width: b * w,
      face,
      roll,
      fog,
      rim: .05,
      z: -386,
      line: .47,
      ...opts,
    });
  const hero = (id: Animal, x: number, y: number, b: number, roll: number, options: Partial<Actor> = {}) =>
    cast.push({ id, x: x * w, base: y * h, width: b * w, roll, ...options });
  if (card) {
    switch (key) {
      case "lanternfish":
        hero("lanternfish", .50, .718, .82, .23, { rim: .26 });
        far("lanternfish", .246, .337, .348, .29, .31);
        far("lanternfish", .758, .921, .392, .28, .29);
        break;
      case "ink-cloud":
        hero("maren", .642, .824, .562, .26, { pose: "recover" });
        break;
      case "gulper":
        hero("gulper", .51, .823, .84, -.23, { face: -1 });
        break;
      case "burst-of-snow":
        hero("whisk", .5, .796, .58, .36);
        break;
      case "hairy-crab":
        hero("crab", .501, .929, .834, -.13);
        break;
      case "hot-jet":
        hero("isopod", .64, .672, .412, -.05, { pose: "hit", height: h * .518 });
        break;
    }
    return { camera: { w, h }, place, cast, distance, lights, card: key };
  }
  if (place === "shelf") {
    const home = name === "home";
    const x = home ? .792 : .779, y = home ? .827 : .737, span = home ? .369 : .431;
    far("whale", x, y, span, .126, .116, -1, {
      z: -258,
      line: 1.12,
      height: h * .74,
    });
    // Little scavengers nosing around the baleen, tail stock and open flank.
    for (
      const [dx, dy, turn] of [
        [-.454, -.137, .34],
        [-.386, -.128, .65],
        [-.327, -.122, .19],
        [.071, -.387, -.57],
        [.124, -.379, .37],
        [.295, -.271, .31],
        [.407, -.19, -.35],
        [.247, -.042, .86],
      ] as const
    ) {
      far(
        "whisk",
        x + dx * span,
        y + dy * span * w / h,
        span * (.048 + rand() * .032),
        turn,
        .23,
        turn < 0 ? -1 : 1,
        { z: 36, line: .28 },
      );
    }
    hero("maren", home ? .303 : .455, home ? .731 : .777, home ? .133 : .144, .052);
    hero("bosun", home ? .114 : .261, home ? .737 : .779, home ? .181 : .218, .11, { line: 1.31 });
    hero("whisk", home ? .157 : .33, home ? .519 : .548, home ? .06 : .073, .097, { line: 1.3 });
    lights.push([(home ? .368 : .483) * w, .689 * h, .007 * h, .87]);
  }
  if (place === "canyon") {
    hero("maren", .358, .449, .345, -.155, { pose: "reach", height: .41 * h });
    // Far below the outstretched arm, the pack converges on the canyon.
    for (let j = 0; j < 16; j++) {
      const t = j / 15, angle = 1.72 + 10.96 * t, radius = .13 - .089 * t;
      const x = .591 + radius * Math.cos(angle) + rand() * .013;
      const y = .497 + .253 * t + .055 * Math.sin(angle) + rand() * .032;
      hero("rank", x, y, .0065 + rand() * .0028, -.64 - rand() * .46, {
        fog: .42 + .377 * t,
        rim: 0,
        pose: "contact",
        signal: true,
        line: .089,
        height: .025 * h,
        z: -58 - j,
      });
    }
    lights.push([.613 * w, .879 * h, h * .023, 1.36]);
  }
  if (place === "blue") {
    // Schools sweep in over the wall at three distances.
    for (let tier = 0; tier < 3; tier++) {
      const n = [26, 22, 18][tier]!;
      for (let i = 0; i < n; i++) {
        const t = (i + rand() * .66) / n;
        const x = [.33, .098, .536][tier]! + t * [.58, .423, .438][tier]!;
        let y = [.181, .294, .33][tier]! - Math.sin(t * 3.8 + tier) * .055 + (rand() - .5) * .093;
        if (tier === 1 && x > .364 && x < .48) y -= .107;
        if (tier === 2 && y > .344) y -= .073;
        const size = (.021 + .0105 * tier) * (.78 + rand() * .51);
        far(
          i % 4 ? "lanternfish" : "hatchetfish",
          x,
          y,
          size,
          .22 * Math.cos(t * 3.8 + tier),
          .41 - tier * .123,
          tier === 2 ? -1 : 1,
          { line: .18, rim: .16 },
        );
      }
    }
  }
  if (place === "route") {
    const here = chart.flat().find((a) => a.here)!;
    const end = chart.at(-1)![0]!;
    far("whale", .565, .999, .281, .094, .08, -1, { rim: 0, z: 270, height: h * .131 });
    hero("maren", here.x / 1920, (here.y + 33) / 1080, .042, .08, { height: h * .069, line: .9 });
    hero("broadbill", end.x / 1920, (end.y + 44) / 1080, .178, .026, {
      face: -1,
      rim: .29,
      line: 1.16,
      height: .112 * h,
    });
  }
  if (place === "bottom" || place === "boss") {
    const boss = place === "boss";
    far("whale", boss ? .745 : .571, boss ? .762 : .382, boss ? .494 : .319, .004, boss ? .39 : .25, -1, {
      mat: true,
      z: -414,
    });
    const n = boss ? 26 : 9;
    for (let j = 0; j < n; j++) {
      const t = j * 6.283 / n, x = (boss ? .724 : .562) + Math.cos(t) * (boss ? .269 : .18);
      const y = (boss ? .315 : .212) + Math.sin(t) * (boss ? .137 : .07);
      far(
        "rank",
        x,
        y,
        (boss ? .076 : .034) * (.91 + .29 * Math.sin(t)),
        .24 * Math.cos(t),
        boss ? .49 : .57,
        Math.sin(t) > 0 ? -1 : 1,
        { cold: true, z: -103 },
      );
    }
  }
  const fight = name.startsWith("fight.");
  if (fight) {
    const { width, height, scale, left, top } = design(w, h);
    const foot = (id: Animal, x: number, b: number, roll: number, base = .645, options: Partial<Actor> = {}) => {
      cast.push({
        id,
        x: left + x * width * scale,
        base: top + base * height * scale,
        width: b * width * scale,
        roll,
        face: ["maren", "bosun", "whisk"].includes(id) ? 1 : -1,
        ...options,
      });
    };
    const blue = place === "blue", boss = place === "boss", sparks = place === "sparks";
    foot("maren", .115, .213, .041, .656, { arms: blue || sparks ? 8 : 7, height: .309 * height * scale });
    foot("bosun", sparks ? .371 : .354, .246, .146, .657, { torn: !blue });
    if (!sparks) {
      foot("whisk", blue ? .427 : .359, .082, .16, Math.min(.36, .453 - 86 / height), { rim: blue ? .06 : .78 });
    }
    if (blue) {
      foot("rank", .656, .219, -.25, .644);
      foot("rank", .886, .216, .31, .614, { yaw: -.36 });
    }
    if (sparks) {
      foot("gulper", .685, .342, -.015, .642);
      foot("lamp", .922, .093, .28, .549);
    }
    if (place === "bottom") {
      foot("isopod", .651, .243, .013, .661);
      foot("rank", .885, .207, -.299, .592, { cold: true });
    }
    if (boss) foot("carmine", .772, .349, -.224, .526, { yaw: -.243 });
  }
  return { camera: { w, h }, place, cast, distance, lights, fight, sand: name === "intro.1" };
}
