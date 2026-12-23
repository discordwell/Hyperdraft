// A hand of hers holds one of her containers out under her: somebody knocks in it, or it falls open.

import { picture } from "../../fight/foes.ts";
import { AT } from "../moments.ts";
import type { Shows } from "../scene.ts";
import { between, comes, falls, hangs, mix, nearest, passes, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";

export const container = (_what: Extract<Happens, { readonly is: "container" }>): Shows => (at, t, behind, before) => {
  const { room, k } = at, wide = Math.min(250 * k, (room.right - room.left) * 0.34), high = wide * 0.76, home = at.part(at.box.id);
  const there = { x: mix(room.left, room.right, 0.6), y: mix(room.top, room.bottom, 0.56) }, out = comes(0, 380, t);
  const jolt = rings(AT.jolt, 260, t), knock = Math.max(...AT.knocks.map((n) => rings(n, 140, t, 1.5)));
  const mid = between(home ?? there, there, out), x = mid.x + 5 * k * jolt, y = mid.y + 9 * k * jolt - 3 * k * knock, size = mix(0.25, 1, out);
  const im = picture(`box/${at.box.paint}`), light = soft(AT.light - 60, AT.light + 160, t);
  behind.save(); behind.translate(x, y); behind.rotate(0.05 * jolt + 0.012 * knock); behind.scale(size, size);
  if (im !== null) behind.drawImage(im, -wide / 2, -high / 2, wide, high);
  behind.restore();
  void before; void light; void falls;
  const arm = nearest(at, there.x), hang = hangs(at, arm);
  if (hang === null) return [];
  return [passes(hang, { arm, x: x + wide * 0.05 * size, y: y - high * 0.46 * size, size: 24, shut: 0.8, on: { x, y, r: wide * 0.42 * size } }, out)];
};
