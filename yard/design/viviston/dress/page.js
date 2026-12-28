const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const add = (to, ...kids) => { to.append(...kids.filter(Boolean)); return to; };
const pic = (src, alt) => { const i = el("img"); i.src = src ?? ""; i.alt = alt; i.decoding = "async"; return i; };
const under = (sec, sky) => { if (DATA.skies[sky]) sec.style.backgroundImage = `url(${DATA.skies[sky]})`; return sec; };

for (const s of DATA.ships.filter((x) => x.picture)) {
  const sec = under(el("section", "ship"), s.sky), im = pic(s.picture, `${s.name}, a ship of ${s.of}`);
  add(sec, im, add(el("div", "t"), el("h2", "", s.name), el("p", "", s.say), el("p", "was", `was ${s.was}`)));
  if (s.people) add(sec, add(el("p", "of"), el("b", "", s.of), document.createTextNode(s.people)));
  if (s.other) {
    const b = el("button", "both", "Another version");
    let on = false;
    b.onclick = () => { on = !on; im.src = on ? s.other : s.picture; b.textContent = on ? "The first version" : "Another version"; };
    add(sec, b);
  }
  document.body.append(sec);
}
if (DATA.fight) { const sec = el("section"); sec.style.backgroundImage = `url(${DATA.fight})`; document.body.append(sec); }

const people = DATA.who.filter((x) => x.picture);
for (let i = 0; i + 2 < people.length; i += 3) {
  const sec = under(el("section", "pods"), "act1");
  add(sec, add(el("header"), el("h2", "", "Escape pods"), el("p", "", "Take one, or nobody.")));
  const press = (b) => { const same = b.getAttribute("aria-pressed") === "true"; for (const x of sec.querySelectorAll(".who")) x.setAttribute("aria-pressed", "false"); if (same) delete sec.dataset.chosen; else { b.setAttribute("aria-pressed", "true"); sec.dataset.chosen = ""; } };
  for (const w of people.slice(i, i + 3)) {
    const b = add(el("button", "who"), add(el("div", "fig"), pic(w.picture, w.name)), el("h3", "", w.name), el("small", "", w.was), el("i", "", w.first),
      add(el("dl"), el("dt", "d", "Does"), el("dd", "", w.does), el("dt", "c", "Costs"), el("dd", "", w.costs)));
    b.setAttribute("aria-pressed", "false"); b.onclick = () => press(b); sec.append(b);
  }
  const none = add(el("button", "who nobody"), el("h3", "", "Nobody"), el("i", "", "We leave them their pod, and what's in it."), el("dl"));
  none.setAttribute("aria-pressed", "false"); none.onclick = () => press(none); sec.append(none);
  document.body.append(sec);
}

const sec = add(el("section", "parts"), add(el("header"), el("h2", "", "Parts")));
for (const p of DATA.parts.filter((x) => x.picture)) {
  const g = el("div", "g", String(p.grip)); add(g, el("small", "", "grip"));
  add(sec, add(el("div", "part"), pic(p.picture, p.name), add(el("div"), g, el("h3", "", p.name), el("p", "w", p.from), el("p", "", p.text), el("p", "w", `Grows into ${p.ways[0]} or ${p.ways[1]}. Was ${p.was}.`))));
}
document.body.append(sec);

addEventListener("keydown", (e) => {
  const by = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1 }[e.key];
  if (!by || e.target.closest?.("button")) return;
  e.preventDefault();
  const all = [...document.querySelectorAll("section")], now = all.reduce((a, s, i) => (Math.abs(s.getBoundingClientRect().top) < Math.abs(all[a].getBoundingClientRect().top) ? i : a), 0);
  all[Math.max(0, Math.min(all.length - 1, now + by))].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
