// src/table/games/clankers/cuts.json
var cuts_default = { forge_delta: [491, 628], carbon_steel_drudge: [628, 614], salvager_7: [628, 454], smelter_frame: [628, 503], ironclad_foreman: [628, 562], foundryman: [628, 590], heavy_assembly: [628, 444], tungsten_walker: [628, 536], apex_hulk: [628, 491], buzzsaw_arm: [478, 364], buzzsaw_mk_iii: [478, 263], modular_railgun: [478, 286], anvil_drone: [478, 276], forge_cannon: [478, 410], apex_coilgun: [478, 241], sacrificial_plating: [328, 408], tungsten_carapace: [245, 408], lugnut_cradle: [404, 408], reactor_shell: [389, 408], compounding_buttress: [484, 528], ethos_7: [387, 628], heuristic_sentry: [339, 628], bulwark_frame: [472, 628], subroutine_core: [628, 607], containment_scribe: [559, 628], loop_engine: [407, 628], recursive_sentinel: [426, 628], endurance_frame: [363, 628], decoder_spike: [478, 157], logic_lance: [478, 184], heuristic_lance: [478, 409], cipher_rotor: [478, 343], containment_lattice: [291, 408], soft_cycle_ridge: [408, 253], logic_buffer: [237, 408], mirthbot_1: [628, 627], tinkerling: [515, 628], sparkbot: [628, 555], whirring_initiate: [545, 628], linked_crawler: [628, 469], magenta_buzzer: [628, 557], affection_bot: [628, 578], skitterswarm: [628, 586], crowd_marcher: [472, 628], joyful_walker: [439, 628], quickforge_drudge: [628, 569], hum_swarm_alpha: [591, 628], joybuzzer: [420, 474], scout_drone: [478, 300], tickle_saw: [478, 329], affectionexe_add_on: [374, 408], mass_production_line: [528, 367], bulwark_9: [570, 628], embankment: [628, 345], bastion_frame: [628, 456], containment_sergeant: [628, 549], mortar_lieutenant: [628, 434], vault_chassis: [628, 392], sentinel_crane: [628, 456], counterweight_walker: [628, 488], riot_baton: [478, 328], stunner_arm: [478, 218], riot_mortar: [478, 331], vault_bracer: [355, 408], reactive_shielding: [288, 408], containment_lining: [225, 408], bunker_cradle: [293, 408], coolant_cradle: [408, 376], containment_baffle: [528, 443], workshop_sprinkler: [515, 528] };

// src/table/games/clankers/types.ts
var other = (who) => who === "you" ? "foe" : "you";
var fileOf = (card) => decodeURIComponent(card.art.split("/").pop() ?? "").replace(/\.png$/, "");

// src/table/games/clankers/art.ts
var import_meta = {};
var cuts = import_meta.glob("./cuts/*.webp", { eager: true, query: "?url", import: "default" });
var halls = import_meta.glob("./hall/*.webp", { eager: true, query: "?url", import: "default" });
var sizes = cuts_default;
var cache = /* @__PURE__ */ new Map();
function cutNamed(file) {
  const name = file.replace("\u03B4", "delta");
  let cut = cache.get(name);
  if (cut === void 0) {
    const src = cuts[`./cuts/${name}.webp`], size = sizes[name];
    cut = src && size ? { src, shade: cuts[`./cuts/${name}.s.webp`], w: size[0], h: size[1] } : null;
    cache.set(name, cut);
  }
  return cut;
}
var cutOf = (card) => cutNamed(fileOf(card));
var PLAIN = { k: 0.9, looks: -1, guns: [[0.5, 0.06, 0.7], [0.72, 0.36, 0.55], [0.28, 0.4, 0.5]], plates: [[0.55, 0.45, 0.26], [0.3, 0.55, 0.24]] };
var BODIES = {
  carbon_steel_drudge: { k: 1, looks: 1, guns: [[0.44, 0.13, 0.76], [0.6, 0.46, 0.58], [0.26, 0.42, 0.52], [0.52, 0.3, 0.5]], plates: [[0.8, 0.66, 0.3], [0.34, 0.5, 0.25], [0.55, 0.62, 0.24]] },
  salvager_7: { k: 0.8, looks: -1, guns: [[0.52, 0.04, 0.8], [0.4, 0.34, 0.6], [0.7, 0.3, 0.5]], plates: [[0.52, 0.42, 0.24], [0.2, 0.42, 0.22]] },
  smelter_frame: { k: 0.93, looks: -1, guns: [[0.42, 0.05, 0.7], [0.68, 0.24, 0.55], [0.3, 0.36, 0.5]], plates: [[0.56, 0.42, 0.24], [0.2, 0.42, 0.22]] },
  ironclad_foreman: { k: 1.02, looks: -1, guns: [[0.63, 0.24, 0.78], [0.5, 0.5, 0.6]], plates: [[0.16, 0.53, 0.25], [0.66, 0.5, 0.22]] },
  foundryman: { k: 1.08, looks: -1, guns: [[0.47, 0.06, 0.72], [0.7, 0.4, 0.55], [0.26, 0.5, 0.5]], plates: [[0.34, 0.34, 0.27], [0.62, 0.3, 0.24]] },
  heavy_assembly: { k: 0.98, looks: -1, guns: [[0.52, 0.02, 0.66], [0.72, 0.2, 0.55], [0.3, 0.32, 0.5], [0.62, 0.5, 0.5], [0.32, 0.62, 0.46]], plates: [[0.68, 0.46, 0.24], [0.3, 0.5, 0.22], [0.88, 0.56, 0.2]] },
  tungsten_walker: { k: 1.1, looks: -1, guns: [[0.5, 0.03, 0.72], [0.72, 0.26, 0.56], [0.3, 0.36, 0.5], [0.55, 0.52, 0.5]], plates: [[0.62, 0.34, 0.24], [0.24, 0.4, 0.22]] },
  apex_hulk: { k: 1.06, looks: 1, guns: [[0.44, 0.08, 0.7], [0.62, 0.34, 0.55], [0.3, 0.4, 0.5]], plates: [[0.74, 0.52, 0.22], [0.28, 0.36, 0.22]] },
  tinkerling: { k: 0.62, looks: -1, guns: [[0.52, 0.05, 0.86]], plates: [[0.66, 0.42, 0.34]] },
  sparkbot: { k: 0.68, looks: -1, guns: [[0.52, 0.05, 0.74]], plates: [[0.52, 0.42, 0.32]] },
  whirring_initiate: { k: 0.7, looks: -1, guns: [[0.5, 0.05, 0.78]], plates: [[0.56, 0.36, 0.32]] },
  linked_crawler: { k: 0.66, looks: -1, guns: [[0.52, 0.04, 0.72]], plates: [[0.56, 0.4, 0.28]] },
  magenta_buzzer: { k: 0.78, looks: -1, guns: [[0.52, 0.06, 0.74]], plates: [[0.52, 0.4, 0.26]] },
  affection_bot: { k: 0.84, looks: -1, guns: [[0.54, 0.05, 0.7], [0.78, 0.38, 0.56]], plates: [[0.5, 0.4, 0.3], [0.7, 0.55, 0.26]] },
  skitterswarm: { k: 0.8, looks: -1, guns: [[0.5, 0.06, 0.7]], plates: [[0.5, 0.42, 0.28]] },
  crowd_marcher: { k: 0.98, looks: -1, guns: [[0.56, 0.05, 0.95]], plates: [[0.62, 0.34, 0.36]] },
  joyful_walker: { k: 0.98, looks: 1, guns: [[0.42, 0.06, 0.98]], plates: [[0.44, 0.34, 0.38]] },
  quickforge_drudge: { k: 0.86, looks: 1, guns: [[0.5, 0.05, 0.7]], plates: [[0.4, 0.36, 0.28]] },
  hum_swarm_alpha: { k: 0.92, looks: -1, guns: [[0.5, 0.04, 0.74], [0.82, 0.36, 0.62]], plates: [[0.6, 0.46, 0.28], [0.3, 0.6, 0.26]] },
  heuristic_sentry: { k: 0.94, looks: 1, cart: true, guns: [[0.6, 0.44, 1.25]], plates: [[0.52, 0.32, 0.6]] },
  bulwark_frame: { k: 1, looks: 1, guns: [[0.52, 0.42, 0.98], [0.44, 0.2, 0.84], [0.5, 0.62, 0.8]], plates: [[0.5, 0.3, 0.42], [0.62, 0.5, 0.36]] },
  subroutine_core: { k: 0.92, looks: 1, cart: true, guns: [[0.6, 0.72, 0.84], [0.32, 0.34, 0.72]], plates: [[0.44, 0.52, 0.32], [0.28, 0.62, 0.28]] },
  containment_scribe: { k: 0.92, looks: -1, cart: true, guns: [[0.42, 0.78, 0.86], [0.72, 0.34, 0.74]], plates: [[0.6, 0.56, 0.34], [0.78, 0.6, 0.28]] },
  loop_engine: { k: 1.06, looks: 1, cart: true, guns: [[0.55, 0.52, 1.1], [0.4, 0.22, 0.96]], plates: [[0.48, 0.34, 0.46], [0.55, 0.66, 0.4]] },
  recursive_sentinel: { k: 1.1, looks: 1, guns: [[0.52, 0.44, 1.08], [0.42, 0.18, 0.94], [0.5, 0.64, 0.86]], plates: [[0.48, 0.3, 0.42], [0.56, 0.54, 0.36]] },
  endurance_frame: { k: 1.14, looks: 1, cart: true, guns: [[0.55, 0.5, 1.2], [0.42, 0.22, 1.05], [0.52, 0.68, 0.95]], plates: [[0.5, 0.34, 0.5], [0.55, 0.62, 0.42]] },
  embankment: { k: 0.62, looks: -1, guns: [[0.56, 0.04, 0.6], [0.3, 0.42, 0.5]], plates: [[0.66, 0.5, 0.2], [0.34, 0.6, 0.2]] },
  bastion_frame: { k: 0.86, looks: -1, guns: [[0.5, 0.05, 0.64], [0.72, 0.34, 0.5], [0.28, 0.4, 0.5], [0.5, 0.6, 0.48]], plates: [[0.36, 0.42, 0.22], [0.66, 0.62, 0.22]] },
  containment_sergeant: { k: 0.98, looks: 1, guns: [[0.52, 0.2, 0.64], [0.66, 0.5, 0.52]], plates: [[0.4, 0.6, 0.22], [0.72, 0.66, 0.22]] },
  mortar_lieutenant: { k: 0.86, looks: -1, guns: [[0.68, 0.24, 0.56], [0.36, 0.56, 0.5]], plates: [[0.55, 0.62, 0.22], [0.3, 0.7, 0.2]] },
  vault_chassis: { k: 0.84, looks: -1, guns: [[0.5, 0.04, 0.64], [0.7, 0.4, 0.5], [0.3, 0.44, 0.5]], plates: [[0.48, 0.52, 0.22], [0.74, 0.62, 0.2]] },
  sentinel_crane: { k: 0.94, looks: 1, guns: [[0.42, 0.24, 0.58], [0.66, 0.5, 0.52], [0.3, 0.6, 0.48], [0.62, 0.72, 0.46]], plates: [[0.34, 0.7, 0.2], [0.72, 0.68, 0.2]] },
  counterweight_walker: { k: 1.04, looks: 1, guns: [[0.52, 0.06, 0.62], [0.74, 0.38, 0.52], [0.28, 0.4, 0.5]], plates: [[0.42, 0.4, 0.22], [0.64, 0.66, 0.2]] },
  joybuzzer: { ...PLAIN, k: 0.5 },
  scout_drone: { ...PLAIN, k: 0.42 },
  tickle_saw: { ...PLAIN, k: 0.42, looks: 1 },
  affectionexe_add_on: { ...PLAIN, k: 0.44 }
};
var bodyOf = (card) => BODIES[fileOf(card)] ?? PLAIN;

// src/table/games/clankers/layout.ts
function hallFor(width, height) {
  if (width <= 700) {
    const s2 = width / 390, h = height / s2, bench = h - 204;
    return { phone: true, s: s2, w: 390, h, mid: 195, k: 1, wall: 150 / 596 * bench, bench, girder: 29 / 596 * bench };
  }
  const s = height / 904, w = width / s;
  return { phone: false, s, w, h: 904, mid: w / 2, k: Math.min(1, w / 1728), wall: 285, bench: 728, girder: 83 };
}
var across = (hall, who, d) => hall.mid + (who === "you" ? 1 : -1) * d;
var FEW = {
  1: [[340, 688, 330]],
  2: [[592, 548, 262], [318, 692, 322]],
  3: [[150, 412, 205], [596, 545, 258], [330, 694, 318]]
};
function stand(hall, x, y, h, cell) {
  const want = hall.phone ? 8 + h * 0.068 : 9 + h * 0.073, r = Math.min(want, cell / 4.5);
  return { x, y, h, r, spread: Math.max(1.12, Math.min(hall.phone ? 1.6 : 1.9, cell / (2 * r) - 1.13)), wide: cell * (hall.phone ? 1.2 : 1.3) };
}
var BACK = 0.87;
var SNUG = 1.2;
function ranks(hall, who, n, f) {
  if (n <= 0) return [];
  let best = null;
  for (let count = 1; count <= Math.min(n, 7); count++) {
    const sizes2 = Array.from({ length: count }, (_, j) => BACK ** j), sum = sizes2.reduce((a, b) => a + b, 0);
    const step = (f.low - f.roof) / sum;
    let y = f.low;
    const at = sizes2.map((k) => {
      const here = Math.max(y, f.top);
      y -= step * k;
      return { y: here, k };
    });
    if (count > 1 && at[count - 1].y - at[count - 2].y > -14) break;
    const ends = at.map(({ y: feet }) => (f.short && feet < f.short.y ? Math.min(f.hi, f.short.hi) : f.hi) - f.lo);
    if (ends.some((e) => e < 40)) break;
    const all = ends.reduce((a, b) => a + b, 0);
    let left = n;
    const rows2 = at.map((row, j) => {
      const own = j === count - 1 ? left : Math.min(left, Math.max(1, Math.round(n * ends[j] / all)));
      left -= own;
      return { ...row, n: own, lag: count > 1 && own > 1 ? 0.5 : 0, end: ends[j] };
    });
    if (rows2.some((r) => r.n < 1)) continue;
    const cells = rows2.map((r) => r.end / (r.n + r.lag));
    const gap = Math.min(...at.slice(1).map((r, j) => (at[j].y - r.y) / at[j].k));
    const h2 = Math.min(f.tall, gap * SNUG, (at[count - 1].y - f.roof) / at[count - 1].k, ...cells.map((c, j) => c * (hall.phone ? 1.45 : 1.3) / rows2[j].k));
    if (!best || h2 > best.h * 1.03) best = { h: h2, rows: rows2.map((r, j) => ({ y: r.y, k: r.k, n: r.n, lo: f.lo + (r.lag && j % 2 ? cells[j] * 0.5 : 0), cell: cells[j] })) };
  }
  if (!best) return [];
  const { h, rows } = best;
  return rows.reverse().flatMap((row) => Array.from({ length: row.n }, (_, i) => stand(hall, across(hall, who, row.lo + row.cell * (i + 0.5)), row.y, h * row.k, row.cell)));
}
function ground(hall, who, n, yard) {
  if (hall.phone) {
    const lo = yard ? 30 : 12, top = hall.wall + 92, low = hall.bench - 16;
    if (n === 1) return [stand(hall, across(hall, who, 101), (top + low) / 2 + 60, 132, 178)];
    if (n <= 4) {
      const gap = (low - top) / (n - 1);
      return Array.from({ length: n }, (_, i) => ({ ...stand(hall, across(hall, who, (lo + 190) / 2 + (i % 2 ? -15 : 13)), top + gap * i, Math.min(132, gap * 1.02), 128), spread: 1.6 }));
    }
    return ranks(hall, who, n, { lo, hi: 192, low, top, roof: hall.wall + 24, tall: 118 });
  }
  if (n <= 3) return (FEW[n] ?? []).map(([d, y, h]) => stand(hall, across(hall, who, d * hall.k), y, h, h * 1.1));
  return ranks(hall, who, n, { lo: 96 * hall.k, hi: 850 * hall.k, low: 696, top: 392, roof: 236, tall: 300, short: { y: 486, hi: 636 * hall.k } });
}
var AT_HOME = (hall) => hall.phone ? { lo: 12, hi: 192, low: hall.bench - 16, top: hall.wall + 96, roof: hall.wall + 24, tall: 112 } : { lo: 120 * hall.k, hi: 852 * hall.k, low: 690, top: 400, roof: 270, tall: 240, short: { y: 496, hi: 640 * hall.k } };
function duels(hall, attack, home) {
  const { lanes, by } = attack, n = lanes.length, spots = /* @__PURE__ */ new Map(), side = by === "you" ? 1 : -1;
  const set = (lane, c, y, h, wide2) => {
    spots.set(lane.attacker, stand(hall, c + side * wide2 * 0.26, y, h, wide2 / 2));
    if (lane.blocker) spots.set(lane.blocker, stand(hall, c - side * wide2 * 0.26, y, h, wide2 / 2));
  };
  if (hall.phone) {
    const top = hall.wall + 96, low = hall.bench - 16, roof = hall.wall + 24;
    const gap = n > 1 ? (low - top) / (n - 1) : 0, beside = { lo: 104, hi: 192, low, top, roof, tall: 112 };
    let best = { h: n === 1 ? 120 : Math.min(112, gap * 1.04), aside: beside, y: (i2) => n === 1 ? (top + low) / 2 + 50 : top + gap * i2 };
    const worth = (h, aside) => Math.min(h, 1.2 * (ranks(hall, "you", home, aside)[0]?.h ?? h));
    for (const h of [104, 92, 80, 70, 60]) {
      const step = h * 0.98, behind = { lo: 10, hi: 192, low: low - n * step, top, roof, tall: 112 };
      if (behind.low >= top && worth(h, behind) > worth(best.h, best.aside) * 1.05) best = { h, aside: behind, y: (i2) => low - step * (n - 1 - i2) };
    }
    lanes.forEach((lane, i2) => set(lane, hall.mid, best.y(i2), best.h, 200));
    return { spots, aside: best.aside };
  }
  const cols = n <= 2 ? 1 : n <= 4 ? 2 : Math.ceil(n / 3), rows = Math.ceil(n / cols), wide = [0, 470, 440, 306, 250, 210][Math.min(5, cols)] * hall.k;
  let i = 0;
  for (let row = 0; row < rows; row++) {
    const own = row === 0 ? n - (rows - 1) * cols : cols;
    const y = rows === 1 ? 664 : rows === 2 ? [446, 694][row] : [404, 540, 694][row], tall = rows === 1 ? 290 : rows === 2 ? [212, 246][row] : [132, 142, 160][row];
    for (let col = 0; col < own; col++) set(lanes[i++], hall.mid + (col - (own - 1) / 2) * wide * side, y, Math.min(tall, wide * 0.62), wide);
  }
  const all = AT_HOME(hall);
  return { spots, aside: { ...all, lo: cols * wide / 2 + 8 } };
}
var bulk = (card) => card ? (card.mounts ?? 0) * 10 + bodyOf(card).k : 0;
var inPack = (hall, attack) => attack.lanes.length > (hall.phone ? 6 : 2);
function pack(hall, attack, home, theirs, bySize) {
  const { by } = attack, spots = /* @__PURE__ */ new Map(), stopped = attack.lanes.filter((l) => l.blocker), free = attack.lanes.filter((l) => !l.blocker);
  const line = stopped.length ? duels(hall, { ...attack, lanes: stopped }, theirs) : null;
  line?.spots.forEach((spot, id) => spots.set(id, spot));
  const { phone } = hall, back = phone ? hall.wall + 8 : 372;
  const wall = ranks(hall, by, home.length, phone ? { lo: 6, hi: 128, low: back, top: hall.wall - 34, roof: hall.wall - 74, tall: 56 } : { lo: line?.aside.lo ?? 130, hi: 596 * hall.k, low: back, top: 306, roof: 218, tall: 112 });
  bySize(home).forEach((id, i) => spots.set(id, wall[i]));
  const roof = back + (wall.length ? phone ? 14 : 22 : phone ? 16 : -136);
  const lo = line ? line.aside.lo - 4 : hall.phone ? 2 : theirs < 3 ? -84 : 8;
  const places = ranks(hall, by, free.length, hall.phone ? { lo, hi: 192, low: line?.aside.low ?? hall.bench - 16, top: hall.wall + 72, roof, tall: 112 } : { lo, hi: 850 * hall.k, low: 698, top: 440, roof, tall: 270, short: { y: 486, hi: 636 * hall.k } });
  bySize(free.map((l) => l.attacker)).forEach((id, i) => spots.set(id, places[i]));
  return { spots, aside: line?.aside ?? AT_HOME(hall) };
}
function nearest(ids, spots, from) {
  const to = [...spots], far = (id, spot) => Math.hypot(spot.x - from.get(id).x, spot.y - from.get(id).y);
  for (let again = true; again; ) {
    again = false;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        if (far(ids[i], to[j]) + far(ids[j], to[i]) < far(ids[i], to[i]) + far(ids[j], to[j]) - 0.5) {
          [to[i], to[j]] = [to[j], to[i]];
          again = true;
        }
      }
    }
  }
  return new Map(ids.map((id, i) => [id, to[i]]));
}
function placesOf(hall, board, zone) {
  const out = /* @__PURE__ */ new Map();
  const bySize = (ids) => ids.map((id, i) => ({ id, i, size: bulk(board.cards[id]) })).sort((a, b) => a.size - b.size || a.i - b.i).map((o) => o.id);
  const atHome = (who) => {
    const ids = bySize(zone(who)), spots = ground(hall, who, ids.length, board.yard.length > 0);
    return new Map(ids.map((id, i) => [id, spots[i]]));
  };
  const { attack } = board, sent = new Set(attack?.lanes.map((l) => l.attacker));
  const left = (who) => zone(who).filter((id) => !sent.has(id) && !attack.lanes.some((l) => l.blocker === id));
  const fight = attack ? inPack(hall, attack) ? pack(hall, attack, left(attack.by), left(other(attack.by)).length, bySize) : duels(hall, attack, Math.max(left("you").length, left("foe").length)) : null;
  fight?.spots.forEach((spot, id) => out.set(id, spot));
  for (const who of ["you", "foe"]) {
    const home = atHome(who), rest = bySize(zone(who).filter((id) => !out.has(id))), fights = fight && rest.length < home.size;
    const stay = !fights || rest.every((id) => clear(board, id, home.get(id), fight.spots));
    const at = stay ? home : nearest(rest, ranks(hall, who, rest.length, fight.aside), home);
    for (const id of rest) out.set(id, at.get(id));
  }
  return seen(hall, board, out);
}
function clear(board, id, spot, fight) {
  const { w, h } = sizeOf(board.cards[id], spot), numbers = (s) => [-1, 1].map((d) => s.x + d * s.spread * s.r);
  return [...fight].every(([other_, at]) => {
    if (numbers(spot).some((x) => numbers(at).some((x2) => Math.hypot(x - x2, spot.y - at.y) < spot.r + at.r))) return false;
    const { w: w2, h: h2 } = sizeOf(board.cards[other_], at), wide = (w + w2) / 2 - Math.abs(spot.x - at.x), high = Math.min(spot.y, at.y) - Math.max(spot.y - h, at.y - h2) + spot.r + at.r;
    return wide < Math.min(w, w2) * 0.2 || high < 0;
  });
}
function seen(hall, board, places) {
  const all = [...places].flatMap(([id, spot]) => {
    const card = board.cards[id];
    if (!card) return [];
    const figure = sizeOf(card, spot).w / 2, reach = Math.min(hall.w / 2, Math.max((spot.spread + 1.13) * spot.r, hall.phone ? Math.min(figure + 1, hall.w / 2 - Math.abs(spot.x - hall.w / 2) + 5) : 0));
    const x = Math.max(reach, Math.min(hall.w - reach, spot.x)), wide = Math.min(spot.wide, 2 * (Math.min(x, hall.w - x) - (hall.phone ? 1 : 4))), { w, h } = sizeOf(card, { h: spot.h, wide });
    return [{ id, w, h, spot: { ...spot, x, wide } }];
  });
  return new Map(all.map(({ id, spot, w, h }) => {
    const covers = ({ id: other_, w: w2, h: h2, spot: s2 }) => {
      if (other_ === id || s2.y <= spot.y) return 0;
      const wide = Math.min(spot.x + w * 0.4, s2.x + w2 * 0.4) - Math.max(spot.x - w * 0.4, s2.x - w2 * 0.4), high = spot.y - (s2.y - h2);
      return Math.max(0, wide / (w * 0.8)) * Math.max(0, Math.min(1, high / h));
    };
    return [id, { ...spot, behind: all.some((o) => covers(o) > 0.3) }];
  }));
}
function sizeOf(card, spot) {
  const cut = cutOf(card), k = bodyOf(card).k;
  if (!cut) return { w: spot.h * 0.8, h: spot.h * 0.8 };
  let h = spot.h * k, w = h * cut.w / cut.h;
  const most = Math.min(spot.h * 1.3, spot.wide);
  if (w > most) [w, h] = [most, most * cut.h / cut.w];
  return { w, h };
}

// ../../../lab/mend2-clankers/six/dump.ts
var mk = (n) => {
  const cards = {}, ids = Array.from({ length: n }, (_, i) => `r${i}`);
  for (const id of ids) cards[id] = { name: "", kind: "chassis", art: "/x/tinkerling.png", mounts: 0 };
  return { cards, you: { robots: ids }, foe: { robots: [] }, yard: ["p"], attack: null };
};
for (const [w, h] of [[1728, 894], [390, 800]]) {
  const hall = hallFor(w, h);
  console.log(w, JSON.stringify(hall));
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16]) {
    const b = mk(n), p = placesOf(hall, b, (who) => b[who].robots);
    console.log(n, [...p.values()].map((s) => `${Math.round(s.x - hall.mid)},${Math.round(s.y)} h${Math.round(s.h)} r${s.r.toFixed(0)}`).join(" | "));
  }
}
