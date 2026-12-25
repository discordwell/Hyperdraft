// The page: one drawing, W wide. What it foretells is step() on a copy.
const W = 1728, HANDH = 250, CW = 168, CH = 232, $v = document.getElementById("v"), NS = "http://www.w3.org/2000/svg";
let H, SB, yG, yU, yR, cols = [];
const widths = [200, 140, 265, 220, 270, 220, 265];
const LAYERS = ["bg", "hi", "taps", "ghosts", "foes", "you", "marks", "fx", "hud", "hand", "tip", "menu"], L = {};
for (const n of LAYERS) { const g = document.createElementNS(NS, "g"); g.id = n; $v.append(g); L[n] = g; }

let S, hist = [], drag = null, sel = null, hover = null, busy = false, fast = false, menuOpen = false, view = null, opt = { fight: "small", hard: false, deck: "plain", seed: 1 };
try { Object.assign(opt, JSON.parse(localStorage.getItem("house.opt") || "{}")); } catch {}

function layout() {
  const w = innerWidth, h = innerHeight; H = Math.max(798, Math.min(1150, (W * h) / w)); $v.setAttribute("viewBox", `0 0 ${W} ${H}`);
  SB = H - HANDH; yG = SB - 34; const lift = Math.max(218, SB * .4); yU = yG - lift; yR = yG - lift - 6;
  let x = 60; cols = widths.map((w) => { const c = { x, w, c: x + w / 2 }; x += w; return c; });
  L.bg.innerHTML = house(); draw();
}
const floorAt = (r, x) => r === 0 ? yR : r === 1 ? yG : r === 4 ? (yG + yU) / 2 : r > 4 ? yU : yG;
const ceil = (r) => r < 4 ? yG - 232 : Math.max(58, yU - 236);

function bricks(x, y, w, h, c) { let d = ""; for (let r = 0; r * 26 < h; r++) { d += `M${x} ${y + r * 26} H${x + w} `; for (let q = r % 2 ? 26 : 0; q < w; q += 52) d += `M${x + q} ${y + r * 26} V${Math.min(y + h, y + r * 26 + 26)} `; } return `<path d="${d}" stroke="${c}" stroke-width="2" fill="none"/>`; }
const windowLit = (x, y, w, h) => R(x - 8, y - 8, w + 16, h + 16, C.ink) + R(x, y, w, h, C.win) + R(x, y + h * .55, w, h * .45, C.win2, 'opacity=".55"') + R(x + w / 2 - 3, y, 6, h, C.ink) + R(x, y + h / 2 - 3, w, 6, C.ink) + R(x - 14, y + h + 6, w + 28, 10, C.snow, 'rx="5"');
const windowNight = (x, y, w, h) => R(x - 8, y - 8, w + 16, h + 16, C.side) + R(x, y, w, h, "#0d1f52") + O(x + w * .3, y + h * .3, 2.5, C.snow) + O(x + w * .7, y + h * .55, 2, C.snow) + R(x + w / 2 - 3, y, 6, h, C.side) + R(x, y + h - 8, w, 8, C.snow2);

function house() {
  const [a, b, c, d, e, f, g] = cols, end = g.x + g.w, top = ceil(6), cl = ceil(2); let o = "";
  o += `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1540"/><stop offset="1" stop-color="#27509b"/></linearGradient><linearGradient id="scr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe27a" stop-opacity="0"/><stop offset="1" stop-color="#ffe27a" stop-opacity=".5"/></linearGradient></defs>`;
  o += R(-600, -200, W + 1200, H + 400, "url(#sky)");
  for (let i = 0; i < 60; i++) o += O((i * 397) % W, 6 + (i * 71) % (SB * .55), 1 + (i % 3) * .7, C.snow, `opacity="${.35 + (i % 4) * .15}"`);
  o += P(`M-600 ${yG - 70} Q200 ${yG - 170} 700 ${yG - 60} T1900 ${yG - 100} L2400 ${H + 300} L-600 ${H + 300}Z`, "#3a62ad") + P(`M-600 ${yG + 6} Q400 ${yG - 14} 900 ${yG + 4} T2400 ${yG} L2400 ${H + 300} L-600 ${H + 300}Z`, "#dfe9fb");
  o += R(-600, SB, W + 1200, H, C.deep) + R(-600, SB, W + 1200, 5, C.ice, 'opacity=".5"');
  // the outside: under the roof place, and under landing and desk
  o += R(a.x, yR, a.w, yG - yR + 10, C.side) + bricks(a.x, yR, a.w, yG - yR + 10, "#1d3470") + windowLit(a.x + 66, yR + 74, 76, 76);
  o += P(`M${a.x - 30} ${yR + 16} L${a.x - 10} ${yR - 4} L${b.x} ${yR - 4} L${b.x} ${yR + 16}Z`, C.snow) + P(`M${a.x - 30} ${yR + 16} L${b.x} ${yR + 16} L${b.x} ${yR + 28} Q${a.x + 120} ${yR + 22} ${a.x + 60} ${yR + 34} Q${a.x} ${yR + 22} ${a.x - 30} ${yR + 30}Z`, C.snow2);
  // chimney
  o += R(b.x, yR - 78, b.w, yG - yR + 78, "#0a1230") + R(b.x, yR - 78, 18, yG - yR + 78, "#b4384a") + bricks(b.x, yR - 78, 18, yG - yR + 78, C.red2) + R(b.x + b.w - 18, yR - 78, 18, yG - yR + 78 - 112, "#7d1f33") + R(b.x - 10, yR - 92, b.w + 20, 18, C.snow, 'rx="8"') + P(`M${b.x + 18} ${yG} l14 -22 l16 14 l18 -26 l18 22 l16 -10 l14 22Z`, "#1a2650");
  // roof over the living room and hall
  o += P(`M${c.x} ${cl - 8} L${c.x} ${cl - 44} L${e.x} ${cl - 70} L${e.x} ${cl - 8}Z`, C.side) + P(`M${c.x - 6} ${cl - 30} L${c.x - 2} ${cl - 56} L${e.x} ${cl - 84} L${e.x} ${cl - 56}Z`, C.snow);
  // rooms
  const room = (r, x, w, y, y2, fill) => R(x, y, w, y2 - y, fill);
  o += room(2, c.x, c.w, cl, yG, C.wall) + room(3, d.x, d.w, cl, yG, C.wall2);
  o += R(e.x, top, e.w, yG - top, "#1f3a78") + room(5, f.x, f.w, top, yU, C.wall) + room(6, g.x, g.w, top, yU, C.wall2);
  o += R(f.x, yU, end - f.x, yG - yU + 10, C.side) + bricks(f.x, yU, end - f.x, yG - yU + 10, "#1d3470") + windowLit(f.x + 90, yU + 70, 84, 84) + windowLit(g.x + 110, yU + 70, 84, 84);
  o += P(`M${end} ${top - 14} l26 -12 V${yG - 8} l-26 18Z`, "#0d1a42") + R(e.x - 14, top - 22, end - e.x + 50, 22, C.snow, 'rx="10"') + R(e.x - 14, top - 6, end - e.x + 34, 8, C.snow2);
  o += R(e.x - 6, top, 10, cl - top, C.side) + R(d.x - 5, cl, 10, 46, C.side) + R(e.x - 5, cl, 10, 46, C.side) + R(f.x - 5, top, 10, 40, C.side) + R(g.x - 5, top, 10, 40, C.side);
  // stairs
  const ym = (yG + yU) / 2, k = 5, sw = 48; let st = `M${e.x} ${yG + 10} `; for (let i = 1; i <= k; i++) st += `V${yG + ((ym - yG) * i) / k} H${e.x + (sw * i) / k} `; for (let i = 0; i < k; i++) st += `H${f.x - sw + (sw * i) / k} V${ym + ((yU - ym) * (i + 1)) / k} `;
  o += P(st + `H${f.x} V${yG + 10}Z`, "#5d7fc4") + P(`M${e.x + 14} ${yG + 10} L${e.x + sw + 6} ${ym + 14} H${f.x - sw + 10} L${f.x} ${yU + 30} V${yG + 10}Z`, C.side);
  o += R(b.x + b.w - 18, yG, c.w + d.w + 18, 10, "#5d7fc4") + R(f.x, yU, end - f.x, 10, "#5d7fc4");
  // what stands there: hearth and tree, door and coats, rail, desk and sleeper
  o += R(c.x - 18, yG - 122, 40, 12, C.snow2) + P(`M${c.x + 190} ${yG - 6} l50 0 l-18 -44 l12 0 l-22 -44 l10 0 l-22 -46 l-22 46 l10 0 l-22 44 l12 0 l-18 44Z`, C.green2) + O(c.x + 212, yG - 34, 6, C.red) + O(c.x + 196, yG - 72, 5, C.win) + O(c.x + 214, yG - 100, 5, C.red) + windowNight(c.x + 66, cl + 34, 74, 66);
  o += R(d.x + 128, yG - 158, 74, 158, C.green2) + R(d.x + 134, yG - 152, 62, 152, "#256f52") + O(d.x + 186, yG - 76, 5, C.win) + O(d.x + 165, yG - 116, 15, "none", `stroke="${C.red}" stroke-width="7"`) + R(d.x + 26, cl + 62, 78, 7, C.ice) + P(`M${d.x + 38} ${cl + 69} l22 0 l4 60 l-30 0Z`, C.red2) + P(`M${d.x + 76} ${cl + 69} l18 0 l6 46 l-28 0Z`, "#3c62b8");
  o += windowNight(f.x + 70, top + 44, 78, 78) + LINE(`M${f.x + 6} ${yU - 62} H${f.x + 58} M${f.x + 10} ${yU} V${yU - 62} M${f.x + 32} ${yU} V${yU - 62} M${f.x + 54} ${yU} V${yU - 62}`, "#5d7fc4", 6);
  for (let i = 0; i < 26; i++) o += O((i * 211 + 40) % W, 0, 2 + (i % 3), C.snow, `class="flake" opacity=".55" style="animation-duration:${9 + (i % 7) * 2}s;animation-delay:-${(i * 1.7) % 20}s"`);
  return o;
}
function desk(gave) {
  const x = cols[6].x + 118, y = yU;
  return (gave ? R(cols[5].x, ceil(6), cols[5].w + cols[6].w, yU - ceil(6), "url(#scr)") : "")
    + R(x, y - 74, 146, 10, "#8aa6de") + R(x + 6, y - 64, 10, 64, "#5d7fc4") + R(x + 128, y - 64, 10, 64, "#41609f")
    + R(x + 82, y - 146, 56, 58, C.ink, 'rx="4"') + R(x + 87, y - 141, 46, 46, gave ? C.win : "#28467f") + (gave ? LINE(`M${x + 97} ${y - 118} l9 10 l16 -20`, C.green, 7) : O(x + 110, y - 118, 5, C.red)) + R(x + 104, y - 88, 12, 14, C.ink)
    + `<g data-d="tip:desk">` + P(`M${x - 34} ${y} V${y - 52} H${x + 4} V${y}Z`, "#41609f") + P(`M${x - 30} ${y - 40} Q${x - 34} ${y - 100} ${x + 10} ${y - 104} Q${x + 44} ${y - 104} ${x + 48} ${y - 78} L${x + 4} ${y - 74} L${x + 4} ${y - 40}Z`, C.green) + O(x + 50, y - 92, 19, "#f0c9a8") + P(`M${x + 34} ${y - 92} Q${x + 32} ${y - 116} ${x + 54} ${y - 113} Q${x + 72} ${y - 108} ${x + 68} ${y - 96} Q${x + 52} ${y - 104} ${x + 34} ${y - 92}Z`, C.ink) + "</g>"
    + (gave ? G(x + 24, y - 76, .7, ART.gift()) : `<g class="z">${ic("zz", x + 66, y - 146, .8)}</g>`);
}

// where things stand
const folk = (s, r) => s.foes.filter((f) => f.at === r && f.kind !== "tap");
function foePos(s, f) {
  if (f.kind === "tap") return { x: cols[f.at].x + cols[f.at].w * (f.at === 3 ? .95 : .8), y: floorAt(f.at, cols[f.at].c) };
  const c = cols[f.at], list = folk(s, f.at), i = list.indexOf(f) === -1 ? 0 : list.indexOf(f), k = list.length, sp = Math.min(98, c.w * .42);
  const x = c.c + (f.at === 1 ? 0 : c.w * (f.at === 6 ? -.24 : .17)) + (i - (k - 1) / 2) * sp; return { x, y: floorAt(f.at, x) };
}
function youPos(s) {
  const c = cols[s.at], x = s.at === 1 ? c.c : s.at === 6 ? c.x + c.w * (folk(s, 6).length ? .42 : .24) : c.c - (folk(s, s.at).length > 1 ? c.w * .36 : folk(s, s.at).length ? c.w * .27 : 0);
  return { x, y: s.at === 1 ? yG - 118 : floorAt(s.at, x) };
}
const FSCALE = { walker: .98, lump: .95, follower: 1.02 };

function put(layer, id, x, y, k, inner, cls = "mv", data = "", from) {
  let g = document.getElementById(id);
  if (!g) { g = document.createElementNS(NS, "g"); g.id = id; if (from) g.style.transform = from; layer.append(g); if (from) g.getBoundingClientRect(); }
  if (g.getAttribute("class") !== cls) g.setAttribute("class", cls);
  if (data && g.dataset.d !== data) g.dataset.d = data;
  const t = `translate(${x}px,${y}px) scale(${k})`; if (g.style.transform !== t) g.style.transform = t;
  if (g._in !== inner) { g._in = inner; g.innerHTML = inner; }
  g._on = true; return g;
}
const sweep = (layer) => { for (const g of [...layer.children]) { if (!g._on) g.remove(); g._on = false; } };

let facing = 1;
const badge = (x, y, icon, text, col, bg = "#0a1431", s = 1) => G(x, y, s, R(-44, -23, 88, 46, bg, `rx="23" stroke="${col}" stroke-width="3"`) + ic(icon, -19, 0, .82, col) + T(18, 1, 32, text, C.snow));

function labels(s0, s, f1) {
  let o = "";
  for (const f of s.foes) {
    const p = foePos(s, f), was = s0.foes[f.id];
    if (f.kind === "tap") { if (f.size) o += badge(p.x - 6, p.y - 34, "noise", f.size, C.ice, "#0a1431", .82); continue; }
    const h = f.asleep ? (f.kind === "lump" ? 112 : f.kind === "follower" ? 88 : 236) : f.kind === "lump" ? 222 : f.kind === "follower" ? 206 : 232, mates = folk(s, f.at).filter((q) => q.id < f.id && !q.asleep === !f.asleep).length, y = Math.max(92, p.y - h * FSCALE[f.kind] - 8) - (f.at === 1 || cols[f.at].w < 200 ? 0 : 0) + mates * 50, n = f1 && !f1.over ? f1.foes[f.id] : null;
    if (f.asleep) { const hot = f.left !== was.left; o += badge(p.x - 6, y, "ear", f.left, hot ? C.win : C.ice, hot ? "#5b4a12" : "#0a1431"); if (n && (n.left < f.left || !n.asleep)) o += G(p.x + 36, y - 30, .9, R(-22, -19, 44, 38, n.asleep ? "#2a4fa0" : C.red, 'rx="19"') + T(0, 1, 26, n.asleep ? "−" + (f.left - n.left) : "!")); }
    else if (f.daze) o += badge(p.x - 6, y, "star", f.daze, C.win);
    else o += badge(p.x - 6, y, "claw", f.hit, C.red, was.asleep ? "#7a1226" : "#0a1431", was.asleep ? 1.25 : 1);
  }
  return o;
}

function preview(key) { return key ? step(S, key).state : S; }

function draw() {
  if (!S || !H) return;
  const s = view || S, key = !busy && (drag?.key || (sel !== null && hover?.key) || (hover?.d?.startsWith("walk:") && legal(S).some((o) => o.key === hover.d) && hover.d)) || null, p = busy ? s : preview(key), fc = busy || over(p) ? null : forecast(p), f1 = fc?.state;
  // foes and you, where they are
  L.taps.innerHTML = desk(s.gave) + s.foes.filter((f) => f.kind === "tap").map((f) => { const q = foePos(s, f); return `<g data-d="foe:${f.id}">${G(q.x, q.y, 1, ART.tap(f.size))}</g>` + `<g class="btn" data-d="shut">${O(q.x - 6, q.y - 138, 34, "transparent")}${G(q.x - 6, q.y - 138, 1, ART.wheel())}${f.size && s.at === f.at && !busy && s.energy > 0 ? `<g class="glow">${O(q.x - 6, q.y - 138, 31, "none", `stroke="${C.win}" stroke-width="5"`)}</g>` + cost(q.x + 26, q.y - 166, 1) : ""}</g>`; }).join("");
  for (const f of s.foes) if (f.kind !== "tap") {
    const q = foePos(s, f), k = FSCALE[f.kind], left = f.kind === "walker" ? (f.at <= f.lo ? false : f.at >= f.hi ? true : f.dir < 0) : s.at <= f.at;
    put(L.foes, "foe" + f.id, q.x, q.y, k, `<g class="${f.asleep ? "sleep" : ""}" ${f.daze ? 'transform="rotate(12)"' : ""}><g transform="scale(${left ? 1 : -1} 1)">${ART[f.kind](!f.asleep)}</g></g>` + (f.daze ? ic("star", -24, -196, .7) + ic("star", 20, -206, .55) : ""), "mv", "foe:" + f.id);
  }
  sweep(L.foes);
  const y = youPos(s); put(L.you, "santa", y.x, y.y, .98, `<g transform="scale(${facing} 1)">${ART.santa(!s.gave)}</g>`, "mv grab", "santa"); L.you.firstChild._on = false;
  // what would be: your ghost, theirs, rooms that hear
  let hi = "", gh = "", m = "";
  if (drag || sel !== null) for (const k of dragKeys()) {
    const t = k.split(":").pop();
    if (t[0] === "r") { const r = +t.slice(1); hi += frame(r, k === key); }
    else if (t[0] === "f") { const f = S.foes[+t[1]], q = foePos(S, f), on = k === key; hi += `<ellipse cx="${q.x}" cy="${q.y - 4}" rx="80" ry="15" fill="${C.win}" opacity="${on ? .9 : .4}"/>`; if (t[2] && (on || !key)) { const dx = t[2] === ">" ? 1 : -1; m += LINE(`M${q.x + dx * 66} ${q.y - 70} l${dx * 40} 0 m${-dx * 16} -16 l${dx * 16} 16 l${-dx * 16} 16`, C.win, 9); } }
    else if (k === "give") hi += frame(6, k === key); else if (k === key) hi += frame(S.at, true);
  }
  if (key) {
    const evs = step(S, key).events, q = youPos(p); if (p.at !== S.at) gh += `<g opacity=".6">${G(q.x, q.y, .98, `<g transform="scale(${p.at > S.at ? 1 : -1} 1)">${ART.santa(!p.gave)}</g>`)}</g>`;
    for (const e of evs) if (e.t === "noise") { hi += [-1, 0, 1].map((d) => cols[e.room + d] ? zone(e.room + d, d ? .2 : .32, C.ice) : "").join(""); m += badge(cols[e.room].c - 10, floorAt(e.room, cols[e.room].c) - (e.room === 1 ? 270 : 26), "noise", e.k, C.snow, "#2a4fa0", 1.05); }
    for (const f of p.foes) if (f.at !== S.foes[f.id].at) { const g = foePos(p, f); gh += `<g opacity=".55">${G(g.x, g.y, FSCALE[f.kind], ART[f.kind](!f.asleep))}</g>`; }
  }
  if (f1) {
    for (const f of p.foes) { const n = f1.foes[f.id]; if (f.kind === "tap" || n.at === f.at) continue; const q = foePos(p, f), t = foePos(f1, n), b = (q.x + t.x) / 2; gh += `<g opacity=".3">${G(t.x, t.y, FSCALE[f.kind], `<g transform="scale(${t.x < q.x ? 1 : -1} 1)">${ART[f.kind](true)}</g>`)}</g>`; const d = Math.sign(t.x - q.x); m += LINE(`M${q.x} ${q.y - 14} Q${b} ${Math.min(q.y, t.y) - 74} ${t.x - d * 12} ${t.y - 22}`, C.red, 6, 'stroke-dasharray="3 14"') + LINE(`M${t.x - d * 32} ${t.y - 28} L${t.x - d * 8} ${t.y - 16} L${t.x - d * 16} ${t.y - 42}`, C.red, 7); }
  }
  m = labels(S && !busy ? S : s, p, f1) + m;
  if (!busy && !over(s)) {
    const lost = S.hp - (f1 || p).hp, q = youPos(p); if (lost > 0) m += G(q.x, Math.max(60, q.y - 214), 1.15, R(-52, -25, 104, 50, C.red, 'rx="25"') + ic("claw", -26, 0, .8, C.snow) + T(16, 1, 34, "−" + lost));
    if (held(p)) m += `<g transform="translate(${q.x} ${q.y + 8})">${R(-40, -19, 80, 38, C.red, 'rx="19"')}${ic("boot", -17, 0, .62)}${T(16, 1, 25, "+" + held(p))}</g>`;
    if (!drag && sel === null) for (const o of legal(S)) if (o.kind === "walk") { const r = +o.key.slice(6), d = r - S.at, h = 1 + held(S); m += `<g class="btn" data-d="${o.key}">${O(y.x + d * 74, y.y - 66, 34, "transparent")}${LINE(`M${y.x + d * 62} ${y.y - 88} l${d * 20} 20 l${-d * 20} 20`, C.snow, 10, 'class="bb"')}${hover?.d === o.key ? cost(y.x + d * 78, y.y - 118, h) : ""}</g>`; }
  }
  L.hi.innerHTML = hi; L.ghosts.innerHTML = gh; L.marks.innerHTML = m;
  hud(s, p, f1); hand(s); tip(); menu(s);
}
const zone = (r, o, c = C.win) => { const q = cols[r]; const t = r === 0 ? 70 : r === 1 ? yR - 74 : ceil(r); return R(q.x, t, q.w, floorAt(r, q.c) - t, c, `opacity="${o}"`); };
const frame = (r, on) => zone(r, on ? .22 : .06) + zone(r, 1).replace(/fill="[^"]*"/, `fill="none" stroke="${C.win}" stroke-width="${on ? 7 : 4}" ${on ? "" : 'stroke-dasharray="16 12"'}`);
const cost = (x, y, k, hot) => O(x, y, 22, hot ? C.red : C.win) + T(x, y + 1, 30, k, hot ? C.snow : C.ink);

function hud(s, p, f1) {
  let o = ""; const y0 = SB + 52;
  const after = f1 ? f1.hp : p.hp;
  o += `<g data-d="tip:hp">${R(20, SB + 14, 200, 84, "transparent")}${ic("heart", 58, y0 + 4, 1.7)}${T(124, y0 + 4, 48, s.hp)}${after < s.hp ? LINE(`M160 ${y0 + 4} l22 0 m-9 -9 l9 9 l-9 9`, C.red, 5) + T(218, y0 + 4, 48, after, "#ff7d8c") : ""}</g>`;
  o += `<g data-d="tip:energy">${R(20, SB + 104, 200, 56, "transparent")}`; for (let i = 0; i < Math.max(ENERGY, s.energy); i++) o += O(50 + i * (s.energy > 4 ? 32 : 48), SB + 130, 19, i < p.energy ? C.win : i < s.energy ? "#8c7a30" : "#22376e", `stroke="${C.win2}" stroke-width="3"`); o += "</g>";
  let x = 54; const chip = (icon, v, c, d) => { o += `<g data-d="tip:${d}">${R(x - 26, SB + 172, 84, 56, "transparent")}${ic(icon, x, SB + 200, 1, c)}${T(x + 36, SB + 201, 30, v)}</g>`; x += 86; };
  if (p.coat) chip("coat", p.coat, C.ice, "coat"); if (p.snow) chip("flake", p.snow, C.snow, "snow"); if (p.bells) chip("bell", p.bells, C.win, "bells"); if (p.thunder) chip("bolt", p.thunder, C.win, "thunder"); if (p.rebound) chip("bounce", p.rebound, C.win, "rebound");
  // the night
  const n0 = 420, dx = 58; o += `<g data-d="tip:night">${R(n0 - 40, 4, s.night * dx + 90, 60, "#0a1431", 'rx="30" opacity=".75"')}`;
  for (let i = 1; i <= s.night; i++) o += (i === s.turn ? O(n0 + (i - 1) * dx, 34, 26, "#2a4fa0") : "") + `<g opacity="${i < s.turn ? .25 : 1}">${ic("moon", n0 + (i - 1) * dx, 34, i === s.turn ? 1 : .72, i === s.turn ? C.win : C.snow2)}</g>`;
  { const x = n0 + s.night * dx; o += P(`M${x - 22} 46 A22 22 0 0 1 ${x + 22} 46Z`, C.red) + LINE(`M${x} 10 v5 M${x - 25} 20 l5 5 M${x + 25} 20 l-5 5 M${x - 30} 47 H${x + 30}`, C.red, 4); } o += "</g>";
  const b = (x, y, w, h, t, d, on, col, tc = C.ink, s = 34) => `<g class="btn" data-d="${d}" opacity="${on ? 1 : .35}">${R(x, y + 6, w, h, "rgba(0,0,0,.4)", 'rx="16"')}${R(x, y, w, h, col, 'rx="16" class="bb"')}${T(x + w / 2, y + h / 2 + 1, s, t, tc)}</g>`;
  o += b(1492, SB + 26, 206, 84, "END TURN", "end", !busy && !over(s), f1?.over === "lost" ? C.red : C.win, f1?.over === "lost" ? C.snow : C.ink, 32) + b(1492, SB + 134, 206, 66, "UNDO", "undo", !busy && !over(s) && hist.length, "#33549c", C.snow, 30);
  o += `<g class="btn" data-d="menu">${R(1650, 10, 60, 52, "#0a1431", 'rx="12" class="bb"')}${LINE("M1666 25 h28 M1666 36 h28 M1666 47 h28", C.snow, 5)}</g>`;
  L.hud.innerHTML = o;
}

function face(id, s) {
  const c = CARDS[id], k = costOf(s, id), nz = c.noise ? Math.max(0, c.noise - s.snow) : 0, hot = nz >= 3; let mid = "";
  const big = (icon, t, col, y = 104) => t === undefined || t === "" ? ic(icon, CW / 2, y, 2.1, col) : ic(icon, String(t).length > 1 ? 46 : 54, y, 1.75, col) + T(String(t).length > 1 ? 116 : 118, y + 2, String(t).length > 1 ? 50 : 62, t);
  const small = (icon, t, col) => ic(icon, 62, 160, .8, col) + T(100, 161, 30, t);
  if (c.charge) mid = big("boot", c.move, C.snow, 96) + ic("star", 84, 154, .8); else if (c.shoulder) mid = big("boot", 1, C.snow, 96) + small("push", 1, C.win);
  else if (c.drift) mid = big("boot", 1 + s.silent, C.snow, 96) + small("flake", "+", C.snow); else if (c.move) mid = big("boot", c.move, C.snow);
  else if (c.coat) mid = big("coat", c.coat); else if (c.push) mid = big("push", c.push, c.soft ? C.ice : C.win, c.soft ? 96 : 104) + (c.soft ? small("zz", "", C.ice) : "");
  else if (c.hush) mid = big("ear", "+" + c.hush, C.ice); else if (c.lull) mid = big("zz", "", C.ice); else if (c.breath) mid = big("cards", c.breath, C.snow, 96) + G(84, 156, .75, I.noise() + LINE("M-24 18 L24 -18", C.red, 6));
  else if (c.power) mid = big({ snow: "flake", bells: "bell", thunder: "bolt", rebound: "bounce" }[c.power], "", undefined); else if (c.daze) mid = big("star", c.daze);
  return R(0, CH, CW, 44, "transparent") + R(0, 5, CW, CH, "rgba(0,0,0,.45)", 'rx="16"') + R(0, 0, CW, CH, c.power ? "#1d5a4b" : nz ? "#2c4d97" : "#3d74b8", `rx="16" stroke="${C.snow2}" stroke-width="3" class="bb"`) + P(`M${CW - 14} 2 Q${CW - 1} 3 ${CW - 1} 16 V${CH - 16} Q${CW - 1} ${CH - 2} ${CW - 14} ${CH - 1}Z`, "rgba(0,0,0,.22)")
    + O(26, 26, 20, k > c.cost ? C.red : C.win) + T(26, 27, 29, k, k > c.cost ? C.snow : C.ink) + T(c.name.length > 6 ? 106 : 100, 27, c.name.length > 6 ? 19 : 23, c.name) + mid
    + (c.power ? "" : R(12, 182, CW - 24, 40, hot ? C.red2 : "rgba(8,16,42,.75)", 'rx="20"') + ic("noise", 62, 202, .75, nz ? C.snow : "#6f8fd1") + T(104, 203, 32, nz, nz ? C.snow : "#9db6ea"));
}
function hand(s) {
  const list = s.hand, carry = !s.gave, k = list.length + (carry ? 1 : 0), sp = Math.min(CW + 14, 1230 / Math.max(k, 1)), x0 = 240 + (1230 - sp * k) / 2;
  if (carry) { const d = drag?.kind === "gift"; put(L.hand, "gift", d ? drag.x : x0 + 78, d ? drag.y + 40 : SB + 180, d ? 1.1 : 1.9, ART.gift(), d ? "mv card held" : "mv card", "gift"); }
  list.forEach((h, i) => {
    const d = drag?.kind === "card" && drag.u === h.u && drag.moved, up = !busy && (hover?.d === "card:" + h.u || sel === h.u), ok = costOf(s, h.c) <= s.energy, x = x0 + (i + (carry ? 1 : 0)) * sp;
    const g = put(L.hand, "c" + h.u, d ? drag.x + 26 : x, d ? drag.y + 34 : SB + 12 - (up ? 16 : 0) - (sel === h.u ? 16 : 0), d ? .55 : 1, face(h.c, s), d ? "mv card held" : "mv card", "card:" + h.u, `translate(${60}px,${H + 60}px) scale(.5)`);
    g.style.opacity = d ? .9 : ok ? 1 : .5;
  });
  sweep(L.hand);
}

const TIPS = {
  tiptoe: "Go 1 room.", run: "Go up to 2 rooms. Only the room you stop in hears you, and the rooms next to it.", hide: "Takes 6 off what hits you this turn.", shove: "Push somebody here or next door 1 room on. Two that bump are dazed for 2 turns.", hush: "Sleepers here and next door can take 3 more noise again.",
  lull: "Somebody awake here or next door falls asleep.", snowfall: "All night: everything you do is 1 quieter.", drift: "Go 1 room, and 1 more for each silent card before it this turn.", breath: "Draw 2, if you made no noise this turn.", rug: "Move a sleeper here or next door 1 room on. It sleeps through it.",
  charge: "Go up to 3 rooms. Nobody holds you, and whoever is awake on the way is dazed.", hoho: "Then everybody awake here and next door is dazed for a turn.", thunder: "All night: when somebody wakes, 1 energy and 1 card.", bells: "All night: noise you make is armour too.",
  bowl: "Push somebody here or next door 3 rooms on, or until they bump.", snowball: "Daze somebody up to 2 rooms away for a turn. The noise is there, not here.", rebound: "All night: at every bump, 1 energy and 1 card.", shoulder: "Go 1 room and push whoever is there 1 room on.",
  hp: "Health. The second number: what is left of it if you end the turn now.", energy: "Energy, new every turn.", coat: "Taken off the next hits, this turn.", snow: "Everything you do is this much quieter.", bells: "Your noise is armour, this many times.", thunder: "Energy and cards when somebody wakes.", rebound: "Energy and cards at a bump.", night: "One moon is one turn. Be out on the roof before the sun.",
  desk: "Sleeps like a stone. Nothing wakes this one tonight.", gift: "Leave it on the desk. Your hand is free then: 5 cards a turn, not 4.", santa: "You. Drag yourself next door: 1 energy, noise 2.", shut: "Turn the tap off: 1 energy, in its room.",
  end: "Everybody awake moves and strikes, then a new hand.", undo: "Back one step.",
};
const FOETIP = { walker: (f) => f.asleep ? "Asleep." : `Walks up and down, one room a turn. Hits you if it walks into you, and its tick is 1 noise.`, lump: (f) => f.asleep ? `Asleep. ${f.left} more noise wakes it, and then it fills the room.` : `Awake it fills the room: it hits you as you come in, and again if you stay.`, follower: (f) => f.asleep ? `Asleep. ${f.left} more noise wakes it, and then it comes after you.` : `Comes after you, two rooms a turn.`, tap: (f) => f.size ? `Runs until you shut it: 1 more each turn. Whoever steps in it is that much louder.` : "Shut." };
function tip() {
  let t = "", x = 0, y = 0; const d = hover?.d || (sel !== null ? "card:" + sel : ""), [a, b] = d.split(":");
  if (!drag?.moved && !busy && !menuOpen && d) {
    if (a === "card") { const h = S.hand.find((q) => q.u === +b), g = document.getElementById("c" + b); if (h && g) { t = TIPS[h.c]; x = +g.style.transform.match(/translate\(([\d.-]+)/)[1] + CW / 2; y = SB - 44; } }
    else if (a === "foe") { const f = S.foes[+b], q = foePos(S, f); t = FOETIP[f.kind](f) + (up(f) ? " Holds you: leaving its room costs 1 more." : ""); x = q.x; y = q.y > yU + 40 ? q.y - 300 : q.y + 50; }
    else if (a === "tip") { t = TIPS[b]; x = b === "night" ? 640 : b === "desk" ? 1500 : 240; y = b === "night" ? 110 : b === "desk" ? yU + 50 : SB - 44; } else if (a === "santa" || a === "walk") { t = TIPS.santa; x = youPos(S).x + 60; y = youPos(S).y + 46; } else if (TIPS[a]) { t = TIPS[a]; x = a === "gift" ? 320 : a === "shut" ? foePos(S, S.foes.find((f) => f.kind === "tap")).x : 1540; y = a === "shut" ? yG - 330 : SB - 44; }
  }
  if (!t) { L.tip.innerHTML = ""; return; }
  const words = t.split(" "), lines = [""]; for (const w of words) { if ((lines.at(-1) + w).length > 38) lines.push(""); lines[lines.length - 1] += w + " "; }
  const w = Math.max(...lines.map((l) => l.length)) * 14.5 + 40, h = lines.length * 34 + 22; x = Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, x)); y = Math.max(8, Math.min(H - h - 6, y - h / 2));
  L.tip.innerHTML = `<g pointer-events="none">${R(x - w / 2, y, w, h, C.snow, 'rx="14"')}${lines.map((l, i) => T(x, y + 28 + i * 34, 27, l.trim(), C.ink)).join("")}</g>`;
}

function menu(s) {
  let o = lessonBar(); const btn = (x, y, w, t, d, on) => `<g class="btn" data-d="${d}">${R(x, y, w, 60, on ? C.win : "#33549c", 'rx="12" class="bb"')}${T(x + w / 2, y + 31, 27, t, on ? C.ink : C.snow)}</g>`;
  if (menuOpen) {
    o += R(-600, -200, 3000, 2000, "rgba(6,12,34,.6)", 'data-d="menu"') + R(880, 74, 830, 430, C.deep, `rx="20" stroke="${C.ice}" stroke-width="3" data-d="x"`);
    Object.entries(FIGHTS).forEach(([k, f], i) => { o += btn(910 + i * 260, 100, 245, f.name, "set:fight:" + k, opt.fight === k); });
    o += btn(910, 176, 245, "Regular", "set:hard:0", !opt.hard) + btn(1170, 176, 245, "Hard", "set:hard:1", opt.hard);
    Object.entries(DECKS).forEach(([k, d], i) => { o += btn(910 + i * 195, 268, 182, d.name, "set:deck:" + k, opt.deck === k); });
    o += T(1000, 391, 30, "Seed " + opt.seed) + btn(1105, 360, 245, "New seed", "set:seed:new") + btn(1365, 360, 245, "Again", "set:seed:same") + btn(910, 430, 245, "Tutorial", "lesson");
  } else if (!opt.taught && les === null && !over(s)) { o += `<g class="btn" data-d="lesson">${R(1440, 10, 190, 52, C.win, 'rx="12" class="bb"')}${T(1535, 37, 28, "Tutorial", C.ink)}</g>`;
  } else if (over(s) && !busy && les === null) {
    const won = s.over === "won", cx = 610, y = 78; o += R(cx - 330, y, 660, 240, C.deep, `rx="24" stroke="${won ? C.green : C.red}" stroke-width="6"`) + T(cx, y + 58, 50, won ? "Out by the roof" : s.hp ? "Morning" : "Caught") + ic("heart", cx - 110, y + 116, 1.1) + T(cx - 56, y + 117, 38, s.hp) + ic("moon", cx + 50, y + 116, 1.1, C.win) + T(cx + 110, y + 117, 38, s.turn);
    o += btn(cx - 300, y + 160, 290, "Again", "set:seed:same") + btn(cx + 10, y + 160, 290, "New seed", "set:seed:new", true);
  }
  L.menu.innerHTML = o;
}

// ---- the lesson: six small steps on the real board
const quiet = { ears: 3, left: 3, dir: 1, asleep: 1, daze: 0, size: 0, lo: 1, hi: 6, pace: 2 };
const scene = (o, foes, cards) => ({ ...start({ seed: 1, fight: "small", deck: "plain" }), draw: [{ u: 90, c: "run" }, { u: 91, c: "tiptoe" }], hand: cards.map((c, i) => ({ u: 50 + i, c })), ...o, foes: foes.map((f, id) => ({ ...quiet, id, ...f })) });
const LESSON = [
  { say: "Noise wakes whoever is there or next door. Go to the living room and let it sleep.", s: () => scene({ at: 1 }, [{ kind: "follower", at: 3, left: 2, hit: 7 }], ["tiptoe", "run"]), ok: (s) => s.at === 2 && s.foes[0].asleep, bad: (s) => !s.foes[0].asleep },
  { say: "It will walk where the dots lead. Be somewhere else, and end the turn.", s: () => scene({ at: 2, energy: 1 }, [{ kind: "walker", at: 3, lo: 2, hi: 5, dir: -1, asleep: 0, left: 0, hit: 9 }], ["tiptoe"]), ok: (s) => s.turn > 1 && s.hp === s.max, bad: (s) => s.hp < s.max },
  { say: "Push one into the other: the bump dazes both for this turn.", s: () => scene({ at: 2 }, [{ kind: "follower", at: 3, asleep: 0, left: 0, hit: 7 }, { kind: "lump", at: 4, hit: 11 }], ["shove"]), ok: (s) => s.foes[1].daze > 0, bad: (s, k) => k === "end" || s.energy < 1 },
  { say: "Awake, it holds you: leaving costs 1 more. Get back to the chimney.", s: () => scene({ at: 2, energy: 2 }, [{ kind: "follower", at: 2, asleep: 0, left: 0, hit: 7 }], ["hide"]), ok: (s) => s.at === 1, bad: (s, k) => k === "end" || (s.energy < 2 && s.at !== 1) },
  { say: "Leave the present on the desk: your hand is free, for one card more every turn.", s: () => scene({ at: 6 }, [{ kind: "lump", at: 4, hit: 11 }], ["tiptoe"]), ok: (s) => s.gave, bad: (s, k) => k === "end" || s.at !== 6 },
  { say: "Now all the way back up, before the sun. Out by the roof.", s: () => scene({ at: 2, gave: true, turn: 7 }, [{ kind: "follower", at: 3, hit: 7 }], ["run"]), ok: (s) => s.over === "won", bad: (s, k) => k === "end" },
];
let les = null;
function lesson(i) { les = i < LESSON.length ? i : null; if (les === null) { opt.taught = true; begin(); return; } S = LESSON[i].s(); hist = []; sel = drag = hover = view = null; menuOpen = false; facing = i > 4 ? -1 : 1; L.foes.innerHTML = L.hand.innerHTML = ""; draw(); }
async function after(key) { if (les === null) return; const l = LESSON[les], i = les; if (l.ok(S, key)) { busy = true; await wait(650); busy = false; if (les === i) lesson(i + 1); } else if (l.bad(S, key) || over(S)) { busy = true; await wait(900); busy = false; if (les === i) lesson(i); } }
function lessonBar() {
  if (les === null) return ""; const t = LESSON[les].say, w = 1060, x = 150, y = 74, lines = [""];
  for (const v of t.split(" ")) { if ((lines.at(-1) + v).length > 46) lines.push(""); lines[lines.length - 1] += v + " "; }
  let o = R(x, y, w, 44 + lines.length * 36, C.snow, 'rx="16"') + lines.map((l, i) => T(x + w / 2 - 60, y + 26 + i * 36, 30, l, C.ink)).join(""); LESSON.forEach((_, i) => { o += O(x + w / 2 - 135 + i * 30, y + 26 + lines.length * 36 - 4, 7, i === les ? C.red : i < les ? C.green : C.snow2); });
  return o + `<g class="btn" data-d="skip">${R(x + w - 126, y + 14, 112, 50, "#33549c", 'rx="12" class="bb"')}${T(x + w - 70, y + 40, 26, "Skip")}</g>`;
}

// ---- doing things
const wait = (ms) => new Promise((r) => { const t0 = performance.now(); (function f() { fast || performance.now() - t0 >= ms ? r() : setTimeout(f, 16); })(); });
function fx(html, ms = 1100) { const g = document.createElementNS(NS, "g"); g.innerHTML = html; g.setAttribute("pointer-events", "none"); L.fx.append(g); setTimeout(() => g.remove(), ms); }
const pop = (x, y, t, c) => fx(`<g transform="translate(${x} ${y})"><g class="pop">${T(0, 0, 58, t, c, 'stroke="#08102a" stroke-width="10" paint-order="stroke"')}</g></g>`);
let actx; function sound(f, d, v, type = "sine", to = f * .5) { try { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(actx.destination); o.start(); o.stop(t + d); } catch {} }

async function playEvents(prev, next, evs) {
  busy = true; fast = false; $v.classList.remove("fast"); view = copy(prev); view.hand = next.hand.filter((h) => prev.hand.some((q) => q.u === h.u));
  for (const e of evs) {
    const f = e.id !== undefined ? view.foes[e.id] : null; let ms = 0; const at = () => (f ? foePos(view, f) : youPos(view));
    if (e.t === "you") { facing = e.to > e.from ? 1 : -1; view.at = e.to; ms = 260; sound(180, .12, .08); }
    else if (e.t === "step" || e.t === "push") { f.at = e.to; ms = 380; if (e.t === "push") sound(110, .2, .15, "triangle"); }
    else if (e.t === "noise") { const c = cols[e.room], y = e.room === 1 ? yG - 160 : floorAt(e.room, c.c) - 80, k = 180 + e.k * 34; fx([0, 1].map((i) => `<ellipse class="ring" style="animation-delay:${i * .12}s" cx="${c.c}" cy="${y}" rx="${k}" ry="${k * .42}" fill="none" stroke="${e.mine ? C.snow : C.ice}" stroke-width="${3 + e.k * 1.6}"/>`).join(""), 900); sound(90 + e.k * 12, .16 + e.k * .04, .05 + e.k * .03, "square"); for (const q of view.foes) if (q.asleep && Math.abs(q.at - e.room) <= 1) q.left = Math.max(0, q.left - e.k); ms = e.mine ? 240 : 320; }
    else if (e.t === "wake") { f.asleep = 0; const q = at(); pop(q.x, Math.max(120, q.y - 210), "!", C.win); sound(420, .25, .12, "sawtooth", 700); ms = 380; }
    else if (e.t === "sleep") { f.asleep = 1; f.left = f.ears; f.daze = 0; ms = 200; } else if (e.t === "daze") { f.daze = f.daze || 1; ms = 120; }
    else if (e.t === "bump") { f.daze = e.wall ? 1 : 2; if (e.other !== undefined) { view.foes[e.other].daze = 2; view.foes[e.other].asleep = 0; } const q = at(); pop(q.x, Math.max(120, q.y - 200), "★", C.win); sound(70, .3, .3, "square"); ms = 300; }
    else if (e.t === "undaze") f.daze = 0; else if (e.t === "hush") f.left = next.foes[e.id].left; else if (e.t === "grow") { f.size = e.size; ms = 160; } else if (e.t === "shut") { f.size = 0; ms = 160; }
    else if (e.t === "hit") { view.hp = e.hp; view.coat -= e.kept; const q = youPos(view); pop(q.x, Math.max(110, q.y - 190), e.k - e.kept ? "−" + (e.k - e.kept) : "0", e.k - e.kept ? "#ff7d8c" : C.ice); L.you.classList.remove("shake"); void L.you.getBoundingClientRect(); L.you.classList.add("shake"); sound(140, .3, .3, "sawtooth", 50); ms = 460; }
    else if (e.t === "coat") view.coat += e.k; else if (e.t === "give") { view.gave = true; sound(520, .5, .12, "sine", 1040); ms = 420; }
    else if (e.t === "end") { view.hand = []; ms = 120; } else if (e.t === "turn") view.turn = e.turn; else if (e.t === "won") ms = 300;
    if (ms) { draw(); await wait(ms); }
  }
  view = null; busy = false; fast = false; $v.classList.remove("fast"); draw();
}
function act(key) {
  if (busy || over(S) || !legal(S).some((o) => o.key === key)) return false;
  const r = step(S, key), prev = S; if (key === "end" || r.events.some((e) => e.t === "draw")) hist = []; else hist.push(S);
  S = r.state; sel = null; drag = null; hover = null; playEvents(prev, S, r.events).then(() => { if (over(S) && les === null) { opt.taught = true; draw(); } return after(key); }); return true;
}
function begin() { les = null; S = start({ seed: opt.seed, fight: opt.fight + (opt.hard ? "!" : ""), deck: opt.deck }); hist = []; sel = null; drag = null; view = null; facing = 1; menuOpen = false; L.foes.innerHTML = L.hand.innerHTML = ""; try { localStorage.setItem("house.opt", JSON.stringify(opt)); } catch {} draw(); }

// ---- the hand of whoever plays
const pt = (e) => { const m = $v.getScreenCTM(); return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }; };
const dOf = (e) => (e.target.closest?.("[data-d]") || document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-d]"))?.dataset.d || "";
function dragKeys() {
  const all = legal(S); if (drag?.kind === "santa") return all.filter((o) => o.kind === "walk").map((o) => o.key); if (drag?.kind === "gift") return all.filter((o) => o.kind === "give").map((o) => o.key);
  const u = drag?.kind === "card" ? drag.u : sel; return u === null || u === undefined ? [] : all.filter((o) => o.key.startsWith(`card:${u}:`)).map((o) => o.key);
}
function aim(x, y) {
  const keys = dragKeys(); if (y > SB + 6 || !keys.length) return null;
  if (keys[0] === "give") return x > cols[6].x - 40 ? "give" : null;
  const t = keys[0].split(":").pop(); if (t === "me") return keys[0];
  if (t[0] === "r") { const r = cols.findIndex((c) => x >= c.x && x < c.x + c.w); return keys.find((k) => k.endsWith(":r" + r)) || null; }
  let b = null, bd = 150; for (const k of keys) { const q = k.split(":").pop(), f = S.foes[+q[1]], p = foePos(S, f), dx = x - p.x; let d = Math.abs(dx); if (q[2]) { const both = keys.includes(k.slice(0, -1) + (q[2] === ">" ? "<" : ">")); if (both && (q[2] === ">" ? dx < 0 : dx >= 0)) d += 1000; } if (d < bd) { bd = d; b = k; } }
  return b;
}
$v.addEventListener("pointerdown", (e) => {
  try { actx ||= new AudioContext(); } catch {}
  if (busy) { fast = true; $v.classList.add("fast"); return; }
  const d = dOf(e), p = pt(e); try { $v.setPointerCapture(e.pointerId); } catch {}
  const [a, b] = d.split(":");
  drag = { kind: a === "card" ? "card" : a === "santa" ? "santa" : a === "gift" ? "gift" : "none", u: +b, d, x: p.x, y: p.y, x0: p.x, y0: p.y, moved: false, key: null };
  if (a === "card" && sel !== null && sel !== +b) sel = null; hover = { d }; if (e.pointerType !== "mouse" || a === "card") draw();
});
$v.addEventListener("pointermove", (e) => {
  if (busy) return; const p = pt(e);
  if (drag) { drag.x = p.x; drag.y = p.y; if (!drag.moved && Math.hypot(p.x - drag.x0, p.y - drag.y0) > 12) { drag.moved = true; if (drag.kind === "card") { sel = null; L.hand.append(document.getElementById("c" + drag.u)); } } if (drag.moved && drag.kind !== "none") { drag.key = aim(p.x, p.y); draw(); } return; }
  const d = dOf(e), key = sel !== null ? aim(p.x, p.y) : null; if (hover?.d !== d || hover?.key !== key) { hover = { d, key }; draw(); }
});
$v.addEventListener("pointerup", (e) => {
  if (!drag) return; const g = drag, p = pt(e); drag = null;
  if (g.moved && g.kind !== "none") { if (g.key && act(g.key)) return; draw(); return; }
  const d = g.d, [a, b, c] = d.split(":");
  if (a === "lesson") { lesson(0); return; } if (a === "skip") { lesson(LESSON.length); return; }
  if (menuOpen || over(S)) { if (a === "set") { if (b === "seed") { if (c === "new") opt.seed = 1 + Math.floor(Math.random() * 99999); } else opt[b] = b === "hard" ? c === "1" : c; begin(); return; } if (a === "menu") { menuOpen = !menuOpen; draw(); } return; }
  if (a === "card") { sel = sel === +b ? null : +b; hover = { d }; draw(); return; }
  if (sel !== null) { const k = aim(p.x, p.y); if (k && a !== "end" && a !== "undo") { act(k); return; } sel = null; }
  if (a === "end") act("end"); else if (a === "undo") undo(); else if (a === "menu") { menuOpen = true; draw(); } else if (a === "walk") act(d); else if (a === "shut" && act("shut")) return; else { hover = { d }; draw(); }
});
$v.addEventListener("pointercancel", () => { drag = null; draw(); });
function undo() { if (busy || over(S) || !hist.length) return; S = hist.pop(); sel = null; draw(); }
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if (busy) { fast = true; return; }
  if (k === "e") act("end"); else if (k === "u" || k === "z") undo(); else if (k === "escape") { sel = null; menuOpen = false; draw(); } else if (k === "n") { opt.seed++; begin(); }
  else if (/^[1-9]$/.test(k)) { const h = S.hand[+k - 1]; if (h) { sel = sel === h.u ? null : h.u; const ks = dragKeys(); hover = { d: "card:" + h.u, key: ks[0] || null }; draw(); } }
  else if (k === "arrowleft" || k === "arrowright") { if (sel === null) act("walk:r" + (S.at + (k === "arrowright" ? 1 : -1))); else { const ks = dragKeys(), i = ks.indexOf(hover?.key); hover = { d: "card:" + sel, key: ks[(i + 1 + ks.length) % ks.length] }; draw(); } }
  else if (k === "enter" || k === " ") { if (sel !== null && hover?.key) act(hover.key); else if (S.at === DESK && !S.gave) act("give"); }
});
addEventListener("resize", layout);
window.__toy = { get state() { return S; }, get busy() { return busy; }, set(o) { Object.assign(opt, o); begin(); }, lesson, get les() { return les; }, legal: () => legal(S), step, start,
  place(d) { const el = document.querySelector(`[data-d="${d}"]`).getBoundingClientRect(); return { x: el.x + el.width / 2, y: el.y + el.height / 2 }; },
  room(r) { const m = $v.getScreenCTM(); return { x: cols[r].c * m.a + m.e, y: (floorAt(r, cols[r].c) - 60) * m.d + m.f }; },
  foe(id, side = 0) { const m = $v.getScreenCTM(), q = foePos(S, S.foes[id]); return { x: (q.x + side * 40) * m.a + m.e, y: (q.y - 60) * m.d + m.f }; } };
begin(); layout();
