// node count/trace.mjs <folder> <player> <seed> [from decision]: one hill, decision by decision, with the chances the player saw.
const [dir, name, seed, from = 0] = process.argv.slice(2);
const { start, known, dig, deep, bearSign, W, FINDS, R, HAS } = await import(`${dir}/rules.mjs`);
const { PLAYERS, chances } = await import(`${dir}/players.mjs`);
const n = Number(seed), met = n % 2 === 0 ? Object.fromEntries(FINDS.map((f, i) => [f, (i * n) % 7])) : {};
let s = start({ seed: n, hard: process.argv[6] !== "regular", met }); const memory = {};
const xy = (i) => (i === "b" ? "b" : `${i % W},${Math.floor(i / W)}`), pct = (c) => Object.entries(c).map(([k, v]) => `${k[0]}${(100 / (1 + Math.exp(-v))).toFixed(0)}`).join(" ");
console.log("rooms", s.rooms.map((r) => `${r.kind}${r.asks ? ":" + r.asks : ""}@${r.x},${r.y}`).join(" "));
for (let d = 0; !s.end && d < 400; d++) {
  const blocks = PLAYERS[name](s, memory), r = dig(s, blocks, true), sig = bearSign(s);
  if (d >= Number(from)) console.log(`${d} L${deep(s)} at ${xy(s.at)} hp ${s.health} lvl ${s.level}+${s.ore} g${s.gold} breath ${s.breath} moss ${s.moss} ahead ${s.ahead} bear ${xy(s.bear.at)} ${s.bear.hers ? "hers" : s.bear.up ? `comes ${sig.comes} cost ${sig.cost}` : `asleep cost ${sig.cost}`} [${pct(chances(known(s)))}] digs ${blocks.map(xy).join(" ")} -> ${r.events.filter((e) => !["swing", "breaks", "shows", "hears", "noise", "comes", "over"].includes(e.e)).map((e) => e.e + (e.cost !== undefined ? ":" + e.cost : e.ore ? "+" + e.ore : e.what ? ":" + e.what : e.kind ? ":" + e.kind : "")).join(" ")}${r.events.some((e) => e.rises) ? " RISES" : ""}`);
  s = r.state;
}
console.log(s.end, s.health, s.short, "level", s.level, "over", s.over, "swings", s.swings);
