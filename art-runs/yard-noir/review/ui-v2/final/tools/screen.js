// Renders one combat-screen mock from window.SPEC, laid out for the window's size.
// The spec is shaped like the encounter observation of encounter-v2.md section 5.
(function () {
  const ART = "../../../final/B/";
  const SPEC = window.SPEC, CH = window.CHARS, G = window.GLYPHS;
  const W = innerWidth, H = innerHeight;
  const u = Math.max(0.8, Math.min(W / 1440, H / 900));
  document.documentElement.style.setProperty("--u", u + "px");
  if (new URLSearchParams(location.search).has("measure")) document.body.classList.add("measure");

  // glyph defs, once
  const defs = Object.entries(G).map(([k, v]) => `<symbol id="g-${k}" viewBox="0 0 24 24" fill="currentColor">${v}</symbol>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute">${defs}</svg>`);
  const g = (k, cls = "") => `<svg class="g ${cls}" viewBox="0 0 24 24" aria-hidden="true"><use class="sh" href="#g-${k}"/><use href="#g-${k}"/></svg>`;
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };

  // head crops: centre x, y and radius as shares of the canvas height
  const HEADS = {
    ragpicker: [0.43, 0.22, 0.075], mugger: [0.32, 0.20, 0.075], goon: [0.46, 0.11, 0.08], sewer_rat: [0.15, 0.50, 0.17],
    peacoat: [0.40, 0.10, 0.07], pickpocket: [0.47, 0.11, 0.08], big_sal: [0.47, 0.13, 0.075], ragman: [0.45, 0.18, 0.08], yard_bull: [0.55, 0.11, 0.08],
  };
  const TOPS = { ragpicker: 4, mugger: 14, goon: 4, sewer_rat: 91, peacoat: 5, pickpocket: 4, big_sal: 4, ragman: 4, yard_bull: 4, augie: 6 };
  function head(kind, px) {
    const c = CH[kind], [hx, hy, hr] = HEADS[kind];
    const ch = c.canvas[1], cw = c.canvas[0];
    const scale = px / (2 * hr * ch);
    const bw = cw * scale, bh = ch * scale;
    const x = hx * cw * scale - px / 2, y = hy * ch * scale - px / 2;
    return `<span class="head" style="background-image:url(${ART}char.${kind}.idle.webp);background-size:${bw}px ${bh}px;background-position:${-x}px ${-y}px"></span>`;
  }

  // ---------- frame ----------
  const runH = Math.round(36 * u), tableH = Math.round(240 * u);
  const stageH = H - runH - tableH;
  const feetY = stageH - Math.round(80 * u);
  const k = Math.max(W / 1672, stageH / 941, feetY / (0.82 * 941));
  const PW = 1672 * k, PH = 941 * k, PL = (W - PW) / 2, PT = feetY - 0.82 * PH;
  const X = (x) => PL + x * PW;
  const Y = (y) => PT + y * PH;
  const sc = PH / 1882; // sprite px per canvas px

  // run bar
  const r = SPEC.run;
  const days = Array.from({ length: 12 }, (_, i) => `<i class="${i < r.day - 1 ? "done" : i === r.day - 1 ? "now" : ""}"></i>`).join("");
  document.body.appendChild(el(`<div id="runbar" style="height:${runH}px"><div class="rb-l"><span>ACT 1 <span class="y">THE PRUITT GIRL</span></span><span>DAY</span><span class="days">${days}</span><span>GOLD ${r.gold}</span></div>
    <div class="rb-r"><span class="btn">DECK ${r.deck}</span><span class="btn">CASEBOOK</span><span class="btn">LOG</span><span class="btn">≡</span></div></div>`));

  const stage = el(`<div id="stage" style="top:${runH}px;height:${stageH}px"></div>`);
  document.body.appendChild(stage);
  const add = (html, parent = stage) => { const e = el(html); parent.appendChild(e); return e; };

  // plate, mirrored for a reverse shot
  const place = SPEC.stage.place;
  const plateStyle = (extra = "") => `left:${PL}px;top:${PT}px;width:${PW}px;height:${PH}px;background-image:url(${ART}${place.plate}.webp);background-size:${PW}px ${PH}px;${extra}`;
  add(`<div class="plate ${place.mirror ? "mirror" : ""}" style="${plateStyle("z-index:1")}"></div>`);

  // sprites
  function sprite(kind, pose, x, opts = {}) {
    const c = CH[kind], s = sc * (opts.scale || 1);
    const w = c.canvas[0] * s, h = c.canvas[1] * s;
    const facesRight = c.facing === "right";
    const want = opts.face || (kind === "augie" ? "right" : "left");
    const mirrored = (want === "right") !== facesRight;
    const anchor = mirrored ? c.canvas[0] - c.anchor : c.anchor;
    const fy = feetY - (opts.lift || 0) * PH;
    const left = X(x) - anchor * s, top = fy - c.baseline * s;
    const file = `${ART}char.${kind}.${pose}.webp`;
    const cls = ["fig", opts.cls || "", mirrored ? "flip" : ""].join(" ");
    const e = add(`<div class="${cls}" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px;z-index:${opts.z || 5}"><img src="${file}" alt=""></div>`, opts.parent);
    const headTop = top + (TOPS[kind] || 0) * s;
    const [hx] = HEADS[kind] || [0.5];
    const headX = left + (mirrored ? (1 - hx) : hx) * w;
    return { e, left, top, w, h, headTop, headX, fy };
  }
  const pool = (cx, w, fy) => add(`<div class="pool" style="left:${cx - w / 2}px;top:${fy - 12 * u}px;width:${w}px;height:${24 * u}px;z-index:4"></div>`);

  // bystanders: a bust behind the plate's own foreground
  for (const p of SPEC.stage.people || []) {
    const hpx = p.h * PH;
    add(`<div class="fig bystander" style="left:${X(p.x) - hpx / 2}px;top:${Y(p.y)}px;width:${hpx}px;height:${hpx}px;z-index:2"><img src="${ART}${p.img}.webp" alt="${p.name}" style="${p.face === "left" ? "transform:scaleX(-1)" : ""}"></div>`);
  }
  // waiting figures and the dark figures of a tell
  for (const wf of SPEC.stage.waiting || []) {
    const box = wf.clip ? add(`<div style="position:absolute;inset:0;z-index:2;clip-path:polygon(${wf.clip.map(([x, y]) => `${X(x)}px ${Y(y)}px`).join(",")})"></div>`) : stage;
    sprite(wf.enemy, "idle", wf.x, { scale: wf.scale || 0.85, lift: wf.lift || 0, cls: wf.dark ? "dark" : "waiting", z: 2, parent: box });
  }
  // occluders: the plate redrawn over whoever stands behind its foreground
  for (const poly of SPEC.stage.occluders || []) {
    add(`<div class="occ ${place.mirror ? "mirror" : ""}" style="${plateStyle(`z-index:3;clip-path:polygon(${poly.map(([x, y]) => `${(place.mirror ? 1 - x : x) * PW}px ${y * PH}px`).join(",")})`)}"></div>`);
  }
  if (place.raining) add(`<div class="rain" style="z-index:9"></div>`);

  // ---------- intents ----------
  function part(p) {
    if (p.k === "hit") {
      const riders = (p.applies || []).map((a) => `<span class="rider">${g(a.status)}<span class="n">${a.stacks}</span></span>`).join("");
      const num = `<span class="n ${p.bythen ? "bythen" : ""}">${p.perHit}${p.bythen ? `<span class="mk">${g(p.bythen)}</span>` : ""}</span>`;
      return `<div class="chip harm" data-part="hit">${g(p.how)}${p.hits > 1 ? `<span class="x">${p.hits}×</span>` : ""}${num}${riders}</div>`;
    }
    if (p.k === "room") return `<div class="chip harm">${g(p.how)}<span class="n">${p.n}</span></div>`;
    if (p.k === "status") return `<div class="chip harm">${g(p.status)}<span class="n">${p.stacks}</span></div>`;
    if (p.k === "block") return `<div class="chip self">${g("shield")}<span class="n">${p.n}</span>${p.grit ? `${g("grit")}<span class="n">+${p.grit}</span>` : ""}</div>`;
    if (p.k === "grit") return `<div class="chip self">${g("grit")}<span class="n">+${p.n}</span></div>`;
    if (p.k === "arrive") return `<div class="chip ${p.none ? "none" : "board"}">${g("arrive")}<span class="heads">${p.heads.map((h) => head(h, 30 * u)).join("")}</span><span class="n">${p.count}</span>${p.tail ? `<span class="tail"></span>` : ""}</div>`;
    if (p.k === "junk") return `<div class="chip harm">${g("junk")}<span class="n">${p.n || 1}</span></div>`;
    if (p.k === "pour") return `<div class="chip harm">${g("pour")}<span class="n">+${p.n}</span></div>`;
    if (p.k === "flee") return `<div class="chip board">${g("flee")}</div>`;
    if (p.k === "hesitate") return `<div class="chip none">${g("hesitate")}</div>`;
    if (p.k === "advance") return `<div class="chip case">${g("advance")}<span class="n">+${p.n}</span></div>`;
    if (p.k === "rewrite") return `<div class="chip case">${g("rewrite")}</div>`;
    return "";
  }

  // ---------- figures on the fight line ----------
  const placed = { enemies: [] };
  const n = SPEC.enemies.length;
  // the manifest's three slots; more than three spread from further left to the same right edge
  const x0 = n <= 3 ? 0.62 : 0.62 - 0.07 * (n - 3);
  const xs = n <= 3 ? [0.62, 0.77, 0.92].slice(0, n) : Array.from({ length: n }, (_, i) => x0 + (i * (0.92 - x0)) / (n - 1));
  const spacing = n > 1 ? (xs[1] - xs[0]) * PW : 200 * u;

  const a = SPEC.augie;
  const aug = sprite("augie", a.pose, a.at, { face: a.face || "right", z: 6, lift: a.lift || 0 });
  pool(X(a.at), aug.w * 0.55, aug.fy);
  placed.augie = aug;

  SPEC.enemies.forEach((en, i) => {
    const x = en.x ?? xs[i];
    const sp = sprite(en.kind, en.pose || "idle", x, { z: 5 + (i % 2) });
    pool(X(x), Math.min(sp.w * 0.7, spacing * 0.9), sp.fy);
    placed.enemies.push({ ...sp, x, en });
  });

  // ---------- case band ----------
  const band = add(`<div id="band" style="left:${10 * u}px;top:${10 * u}px"></div>`);
  function symRow(accepts) {
    return accepts.map((s, i) => (i ? `<span class="sl"></span>` : "") + g(s)).join("");
  }
  function pips(count, placedN, ghost = 0) {
    return `<span class="pips">${Array.from({ length: count }, (_, i) => `<span class="pip ${i < placedN ? "on" : i < placedN + ghost ? "ghost" : ""}"></span>`).join("")}</span>`;
  }
  function tab(onFill) {
    if (!onFill) return "";
    return `<span class="tab">${onFill.map((o) => (o.g ? g(o.g) : "") + (o.head ? head(o.head, 20 * u) : "")).join("")}</span>`;
  }
  function tile(st, state) {
    const id = st.key ? `data-step="${st.key}"` : "";
    if (state === "done") return `<div class="tile done" ${id}>${g("tick", "tick")}</div>`;
    const nm = state === "open" ? `<span class="nm">${st.name}</span>` : "";
    if (st.defeat) return `<div class="tile ${state}" ${id}><span class="ko">${g("ko")}${head(st.defeat, 28 * u)}</span>${tab(st.onFill)}</div>`;
    return `<div class="tile ${state}" ${id}>${nm}<span class="sy">${symRow(st.accepts)}</span>${pips(st.count, st.placed || 0, st.ghost || 0)}${tab(st.onFill)}</div>`;
  }
  SPEC.beats.forEach((b, bi) => {
    if (bi) band.appendChild(el(`<span class="joiner ${SPEC.beats[bi - 1].state === "done" ? "done" : ""}">${g("chevron")}</span>`));
    if (b.steps.length === 1) band.insertAdjacentHTML("beforeend", tile(b.steps[0], b.state));
    else band.insertAdjacentHTML("beforeend", `<div class="beat group">${b.steps.map((s) => tile(s, b.state)).join(`<span class="joiner">${g("plus")}</span>`)}</div>`);
  });
  if (SPEC.optional) {
    const o = SPEC.optional;
    band.insertAdjacentHTML("beforeend", `<span class="orbar" style="opacity:0"></span><div class="optional"><div class="tile"><span class="sy">${symRow(o.accepts)}</span>${pips(o.count, o.placed || 0)}</div></div><span class="optional" style="align-self:center"><span class="rw">${g("coin")}+${o.gold}</span></span>`);
  }
  if (SPEC.fightThrough) {
    const f = SPEC.fightThrough;
    const hats = f.open ? `<span class="hats">${Array.from({ length: f.standing }, () => g("hat")).join("")}</span>` : "";
    band.insertAdjacentHTML("beforeend", `<span class="orbar"></span><div class="fistt ${f.open ? "on" : ""}" data-fist><div class="tile ${f.open ? "" : "locked"}"><span class="sy">${g("fist")}</span>${hats}</div></div>`);
  }
  const bandRect = band.getBoundingClientRect();

  // ---------- intents over heads, and the room's intents where they happen ----------
  placed.enemies.forEach((p, i) => {
    const parts = p.en.intent || [];
    if (!parts.length) return;
    const row = add(`<div class="chips" data-intent="${i}">${parts.map(part).join("")}</div>`);
    const rw = row.offsetWidth, rh = row.offsetHeight;
    let left = p.headX - rw / 2, top = p.headTop - rh - 14 * u;
    left = Math.min(Math.max(left, 6), W - rw - 6);
    const hitsBand = top < bandRect.bottom - runH + 6 && left < bandRect.right;
    if (top < 6 || hitsBand) { left = p.headX - rw - 46 * u; top = p.headTop + 34 * u; }
    row.style.left = left + "px"; row.style.top = top + "px";
    p.chips = row;
  });
  for (const s of SPEC.scene || []) {
    const row = add(`<div class="chips" data-scene>${s.parts.map((q) => part({ ...q, tail: s.tail !== false })).join("")}</div>`);
    row.style.left = X(s.at[0]) - row.offsetWidth / 2 + "px";
    row.style.top = Math.max(8 * u, Y(s.at[1]) - row.offsetHeight) + "px";
  }

  // ---------- plates under feet ----------
  function statusRow(list) {
    return `<div class="srow">${(list || []).map((s) => {
      if (s.k === "drunk") {
        const bills = s.miss > 0 || s.dead > 0;
        const ch = bills ? `<span class="sep"></span>${g("miss")}<span class="pc">${s.miss}<small>%</small></span><span class="sep"></span>${g("dead")}<span class="pc">${s.dead}<small>%</small></span>` : "";
        return `<span class="st drunk ${bills ? "bills" : ""}" data-status="drunk">${g("drunk")}<span class="n">${s.n}</span>${ch}</span>`;
      }
      if (s.k === "next") return `<span class="st good" data-status="next">${g(s.g)}<span class="n">+${s.n}</span>${g("next")}</span>`;
      const good = s.k === "grit";
      return `<span class="st ${good ? "good" : "bad"}" data-status="${s.k}">${g(s.k)}<span class="n">${s.n}</span></span>`;
    }).join("")}</div>`;
  }
  function hpBar(hp, max, loss) {
    const f = Math.max(0, hp - (loss || 0)) / max, l = Math.min(loss || 0, hp) / max;
    return `<div class="bar"><span class="fill" style="width:${f * 100}%"></span>${loss ? `<span class="loss" style="left:${f * 100}%;width:${l * 100}%"></span>` : ""}</div>`;
  }
  const blk = (n) => n ? `<span class="blk">${g("shield")}<span>${n}</span></span>` : "";
  placed.enemies.forEach((p, i) => {
    const en = p.en, w = Math.min(spacing - 14 * u, 176 * u);
    add(`<div class="fplate" data-plate="${i}" style="left:${X(p.x) - w / 2}px;top:${p.fy + 8 * u}px;width:${w}px"><div class="hprow">${blk(en.block)}<span class="hpn">${en.hp}<small>/${en.max}</small></span>${hpBar(en.hp, en.max)}</div>${statusRow(en.statuses)}</div>`);
  });
  {
    const w = 262 * u;
    const left = Math.max(8 * u, X(a.at) - w * 0.42);
    const inc = SPEC.incoming;
    const tagHtml = inc.after > 0 ? `<span class="tag" data-heart>${g("heart")}<span class="n">−${inc.after}${inc.unknown ? "?" : ""}</span></span>`
      : inc.total > 0 ? `<span class="tag safe" data-heart>${g("shield")}${g("tick")}</span>` : "";
    add(`<div class="fplate" data-plate="augie" style="left:${left}px;top:${aug.fy + 8 * u}px;width:${w}px"><div class="hprow">${blk(a.block)}<span class="hpn">${a.hp}<small>/${a.max}</small></span>${hpBar(a.hp, a.max, inc.after)}${tagHtml}</div>${statusRow(a.statuses)}</div>`);
  }

  // the line, over the one who says it
  if (SPEC.line) {
    const L = SPEC.line;
    const e = add(`<div class="line">${L.says}</div>`);
    e.style.left = X(L.at[0]) + "px"; e.style.top = Y(L.at[1]) - e.offsetHeight + "px";
  }

  // ---------- the table ----------
  const table = el(`<div id="table" style="height:${tableH}px"></div>`);
  document.body.appendChild(table);
  const tadd = (html) => { const e = el(html); table.appendChild(e); return e; };
  const t = SPEC.table;
  const bs = 112 * u;
  const pts = Array.from({ length: 24 }, (_, i) => { const ang = (i / 24) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 0.66 : 1; return `${50 + 47 * rr * Math.cos(ang)},${50 + 47 * rr * Math.sin(ang)}`; }).join(" ");
  tadd(`<div class="burst" style="left:${14 * u}px;top:${12 * u}px;width:${bs}px;height:${bs}px"><svg viewBox="0 0 100 100" width="100%" height="100%"><polygon points="${pts}" fill="#26272B" transform="translate(2.5 3)"/><polygon points="${pts}" fill="#F2D03C" stroke="#D2312B" stroke-width="3.5" stroke-linejoin="miter"/></svg><span class="val"><span style="font-size:${62 * u}px">${t.energy[0]}</span><span style="font-size:${28 * u}px;margin-top:${22 * u}px">/${t.energy[1]}</span></span></div>`).querySelector(".val").style.cssText += "display:flex;align-items:center;justify-content:center";
  const pileY = tableH - 50 * u;
  tadd(`<div class="pile" style="left:${14 * u}px;top:${pileY}px">${g("deck")}<span class="n">${t.draw}</span></div>`);
  tadd(`<div class="pile" style="left:${84 * u}px;top:${pileY}px">${g("discard")}<span class="n">${t.discard}</span></div>`);
  if (t.window) tadd(`<div class="pile" style="left:${14 * u}px;top:${pileY - 42 * u}px">${g("eye")}<span class="n">${t.window}</span></div>`);

  const cw = 142 * u, chh = 204 * u, gap = 12 * u;
  const rightCol = 318 * u;
  const handL = 150 * u, handR = W - rightCol - 10 * u;
  const handW = t.hand.length * cw + (t.hand.length - 1) * gap;
  const hx0 = handL + Math.max(0, (handR - handL - handW) / 2);
  t.hand.forEach((c, i) => {
    const syms = c.symbols.map((s) => `<span class="sym">${g(s)}</span>`).join("");
    const deadMk = c.dead ? `<span class="deadmk">${g("dead")}</span>` : "";
    const linkMk = c.paired && !c.dead ? `<span class="link">${g("link")}</span>` : "";
    const lift = c.lift ? -14 * u : 0;
    tadd(`<div class="card ${c.type} ${c.staged ? "staged" : ""}" data-card="${i}" style="left:${hx0 + i * (cw + gap)}px;top:${16 * u + lift}px;width:${cw}px;height:${chh}px">
      <div class="hdr"><span class="cost">${c.cost}</span><span class="cn" data-cardword>${c.name.toUpperCase()}</span></div>
      <div class="art" style="background-image:url(${ART}card.${c.art}.webp)"></div>
      <span class="ty" data-cardword>${c.type.toUpperCase()}</span>
      <div class="rt" data-rules>${c.text}</div>
      <div class="sb ${c.dead ? "dead" : ""}">${syms}${deadMk}${linkMk}</div>
      ${c.miss ? `<span class="missmk">${g("miss")}</span>` : ""}
    </div>`);
  });
  const sw = 92 * u, sh = 122 * u, sx = W - rightCol + 14 * u;
  for (let i = 0; i < t.spendLimit; i++) {
    const st = (t.staged || [])[i];
    if (st) tadd(`<div class="slot full" style="left:${sx + i * (sw + 12 * u)}px;top:${14 * u}px;width:${sw}px;height:${sh}px"><div class="mart" style="background-image:url(${ART}card.${st.art}.webp)"></div><div class="msy">${st.symbols.map((s) => g(s)).join("")}</div></div>`);
    else tadd(`<div class="slot" style="left:${sx + i * (sw + 12 * u)}px;top:${14 * u}px;width:${sw}px;height:${sh}px">${g("spend")}</div>`);
  }
  tadd(`<div class="undo" style="left:${sx}px;top:${150 * u}px;width:${50 * u}px;height:${50 * u}px">${g("undo")}</div>`);
  // END TURN: B's stylised pennant, kept by the owner (2026-12-03)
  const pw = 236 * u, ph = 92 * u;
  const jag = (y0, y1, n, amp) => Array.from({ length: n + 1 }, (_, i) => `${8 + i * (184 / n)},${(i % 2 ? y0 + amp : y0) + ((i * 37) % 5) * 0.4}`).join(" ");
  tadd(`<div class="pennant" style="left:${W - pw - 6 * u}px;top:${tableH - ph - 34 * u}px;width:${pw}px;height:${ph}px">
    <svg viewBox="0 0 200 80" width="100%" height="100%" preserveAspectRatio="none"><g transform="rotate(-9 100 40)">
      <polygon points="0,22 ${jag(18, 0, 16, 2.6)} 200,14 186,36 200,58 ${jag(62, 0, 16, -2.6).split(" ").reverse().join(" ")} 0,66 14,44" fill="#26272B" transform="translate(3 4)"/>
      <polygon points="0,22 ${jag(18, 0, 16, 2.6)} 200,14 186,36 200,58 ${jag(62, 0, 16, -2.6).split(" ").reverse().join(" ")} 0,66 14,44" fill="#D2312B"/>
      <path d="M20 30 Q100 24 182 22 M24 52 Q100 47 180 44" stroke="#7E2420" stroke-width="3" fill="none" opacity=".55"/>
    </g></svg><span class="lbl" style="font-size:${38 * u}px">END TURN</span></div>`);

  // ---------- an open tooltip ----------
  if (SPEC.tip) {
    const T = SPEC.tip;
    let target;
    if (T.on.startsWith("intent:")) target = document.querySelector(`[data-intent="${T.on.slice(7)}"]`);
    else if (T.on.startsWith("status:")) { const [, who, st] = T.on.split(":"); target = document.querySelector(`[data-plate="${who}"] [data-status="${st}"]`); }
    else if (T.on === "fist") target = document.querySelector("[data-fist]");
    else target = document.querySelector(T.on);
    const rr = target.getBoundingClientRect();
    const tip = el(`<div class="tip"><div class="tt">${T.g ? g(T.g) : ""}<span>${T.title}</span></div><div class="tl">${T.line}</div>${T.why ? `<div class="tw">${T.why}</div>` : ""}</div>`);
    document.body.appendChild(tip);
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let left = rr.left + rr.width / 2 - tw / 2, top = T.below ? rr.bottom + 10 * u : rr.top - th - (10 + (T.dy || 0)) * u;
    if (T.side === "left") { left = rr.left - tw - 12 * u; top = T.top ? rr.top - 6 * u : rr.top + rr.height / 2 - th / 2; }
    if (T.side === "right") { left = rr.right + 12 * u; top = rr.top + rr.height / 2 - th / 2; }
    left = Math.min(Math.max(left, 8), W - tw - 8); top = Math.min(Math.max(top, runH + 4), H - th - 8);
    tip.style.left = left + "px"; tip.style.top = top + "px";
    const ring = el(`<div class="focusring"></div>`);
    document.body.appendChild(ring);
    Object.assign(ring.style, { left: rr.left - 4 + "px", top: rr.top - 4 + "px", width: rr.width + 8 + "px", height: rr.height + 8 + "px" });
  }
  document.body.dataset.ready = "1";
})();
