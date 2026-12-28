// node count/draw.mjs <folder> <seed> [regular]: the hill as it is laid, with its rooms, what is in it, and the least noise from shelf to shelf.
const [folder, seed, which = "hard"] = process.argv.slice(2);
const { start, reach, sign, W, H, HALL_Y, BANDS, R, HAS } = await import(`${folder}/rules.mjs`);
const s = start({ seed: Number(seed), hard: which !== "regular" });
const what = { [HAS.ORE]: "o", [HAS.GOLD]: "$", [HAS.GEODE]: "G", [HAS.MOSS]: "m", [HAS.CHEST]: "c", [HAS.LAMP]: "l", [HAS.ANVIL]: "A", [HAS.HEAP]: "h", [HAS.SLEEPER]: "z", [HAS.MINER]: "M", [HAS.SEAM]: "S" };
const rock = { [R.OPEN]: ".", [R.EARTH]: "e", [R.STONE]: "s", [R.SLATE]: "#", [R.LOOSE]: "L", [R.SPRING]: "~", [R.KEG]: "K", [R.CART]: "C", [R.HOLLOW]: "_", [R.HALL]: "H" };
const letter = { fight: "f", hard: "F", ask: "?", stall: "t", bunk: "b", den: "B", vault: "V" };
console.log(`seed ${seed} ${s.kind}, ${which}: health ${s.health}, breath ${s.breath}; keepsakes ${s.chests.join(" ")}`);
for (let y = 1; y <= HALL_Y; y++) console.log(String(y).padStart(3), Array.from({ length: W }, (_, x) => { const i = y * W + x; if (s.rock[i] === R.ROOM) return letter[s.rooms.find((r) => r.cells.includes(i)).kind].padEnd(2); return `${rock[s.rock[i]]}${what[s.has[i]] ?? " "}`; }).join(" "));
for (const r of s.rooms) console.log(`shelf ${r.band} x ${r.x} ${r.kind}${r.asks ? `:${r.asks}` : ""} ${JSON.stringify(sign(s, r))}`);
let ore = 0; s.has.forEach((h, i) => { if (s.rock[i] !== R.ROOM) ore += h === HAS.ORE ? 1 : h === HAS.GEODE || h === HAS.HEAP ? 3 : 0; });
console.log(`ore outside rooms and slate ${ore}`);
for (let b = -1; b < BANDS; b++) for (const from of b < 0 ? [null] : s.rooms.filter((r) => r.band === b && r.kind !== "den" && r.kind !== "vault")) {
  const t = from === null ? s : { ...s, rock: s.rock.map((k, i) => (from.cells.includes(i) ? R.OPEN : k === R.OPEN ? R.EARTH : k)) }, c = reach(t).cost;
  const to = b === BANDS - 1 ? [["hall", Math.min(...Array.from({ length: W }, (_, x) => c[HALL_Y * W + x]))]] : s.rooms.filter((r) => r.band === b + 1).map((r) => [`${r.kind}@${r.x}`, Math.min(...r.cells.map((i) => c[i]))]);
  console.log(`${from === null ? "top" : `${from.kind}@${from.x}`} -> ${to.map(([n, v]) => `${n} ${v}`).join(", ")}`);
}
