(async () => {
  const { symbols } = await window.__yard.symbols(1);
  document.getElementById("yard-symbols")?.remove();
  document.querySelectorAll("[data-bare]").forEach((e) => e.remove());
  const ON = { attack: "harm", room: "harm", block: "self", status: "hurt", drinking: "hurt", board: "board", case: "case", reward: "case", you: "harm", table: "self", card: "self", symbol: "board", step: "board" };
  const host = document.createElement("div");
  host.setAttribute("data-bare", "1");
  host.style.cssText = "position:fixed;inset:0;z-index:99999;background:#253140;padding:14px;display:grid;grid-template-columns:repeat(12,1fr);gap:8px;align-content:start;font-family:sans-serif;color:#F3ECDA";
  window.__bareExtra = undefined;
  const pick = window.__bareNames ?? symbols.map((s) => s.name);
  const order = window.__bareOrder ?? pick.map((_, i) => i);
  const map = {};
  order.forEach((oi, k) => {
    const s = symbols.find((x) => x.name === pick[oi]);
    if (!s) return;
    map[k + 1] = s.name;
    const fam = ON[s.family];
    const cell = document.createElement("div");
    cell.style.cssText = "background:#3E5268;border-radius:6px;padding:6px;display:flex;flex-direction:column;align-items:center;gap:4px";
    const svg = (px, colour, cut) => `<svg width="${px}" height="${px}" viewBox="0 0 24 24" style="overflow:visible;color:${colour}" fill="currentColor"><g style="--cut:${cut}">${s.svg.replaceAll("var(--cut)", cut)}</g></svg>`;
    cell.innerHTML = `<div style="font-size:13px;font-weight:bold">${k + 1}</div>${svg(22, "#F3ECDA", "#3E5268")}<span style="display:inline-flex;padding:3px;border-radius:4px;background:var(--chip-${fam});color:var(--chip-${fam}-glyph);border:2px solid var(--chip-${fam}-rim)">${svg(15, "var(--chip-" + fam + "-glyph)", "var(--chip-" + fam + ")")}</span>`;
    host.appendChild(cell);
  });
  (document.querySelector("[data-region=app]") ?? document.body).appendChild(host);
  return map;
})()
