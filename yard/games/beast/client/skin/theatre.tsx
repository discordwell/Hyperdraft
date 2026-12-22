import { Group } from "three";
import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { makeStills } from "../../../../packages/shell/src/cinema/still.ts";
import { PORTER, figureOf, makeCast, makeFallen } from "./cast.ts";
import type { Act, Room } from "./hero.ts";
import { makeWorld } from "./world.ts";

// Only the fallen are laid out on the floor instead of built as standing figures.
export const cast = (key: string) => {
  const figure = figureOf(key);
  const built = figure === "fallen" ? makeFallen(key) : makeCast(key);
  if (key === PORTER) built.root.position.z = PORTER_AHEAD;
  if (key === "enemy/beast_a3_portal") built.root.position.z = -1;
  return built;
};

/** How far toward the camera the Porter stands, in his heights. */
const PORTER_AHEAD = 1;

const show = {
  makeWorld, makeCast: cast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c,
  titleHeight: 2.75, titleX: .42, titleY: -.18, turn: -.32, float: 0,
};

/** How much of his rig's size the Beast is drawn at in a fight, and how far in from where he stands, in his heights. */
const IN_A_FIGHT = { size: 0.93, right: 0.125 };

/**
 * The Beast as a fight draws him: a little smaller, further in, and his raised hand by his head. Regression (seen on the
 * pages, 2026-12-22): a rig stands centred on its whole width, and his is half as wide again as he is tall, so in every
 * fight the hand he waves with was cut off by the window's left edge.
 */
export function inFight(key: string) {
  if (key !== "hero") return cast(key);
  const { root: him, animate, plays } = makeCast(key, true);
  him.scale.setScalar(IN_A_FIGHT.size);
  him.position.set(IN_A_FIGHT.right, (IN_A_FIGHT.size - 1) / 2, 0);
  const root = new Group();
  root.add(him);
  const { size, right } = IN_A_FIGHT;
  return {
    root,
    ...(plays === undefined ? {} : { plays }),
    // His acts are worked out in his own heights from where he stands, so what the stage says is put into those, and back.
    animate: (time: number, attack: number, hit: number, act: Act | null = null, room?: Room): readonly [number, number] => {
      const to = act?.to ?? null;
      const mine = act === null || to === null ? act : { ...act, to: { across: (to.across - right) / size, up: (to.up - (size - 1) / 2) / size, tall: to.tall / size } };
      const [across, up] = animate(time, attack, hit, mine, room) ?? [0, 0];
      return [across * size, up * size];
    },
  };
}

export const Broadcast = makeTitle(show);
export const Theatre = makeStage({ ...show, makeCast: inFight });
/** Each figure as a small picture: the Site's book's pages, a past video's catch, the boss's page on the plan. */
export const stills = makeStills(show);
