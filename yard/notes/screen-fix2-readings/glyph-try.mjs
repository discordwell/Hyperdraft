// Draw candidate glyphs beside their confusable partners at 44, 22 and 15 px on chips, as the fight does.
import { writeFileSync } from "node:fs";
const S = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const CUT = (w = 1.4) => `stroke="var(--cut)" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
const TUMBLER = "M3.8 3.2h16.4l-1.9 18H5.7Zm2.3 2.1.6 6.3h10.6l.6-6.3Z";
const G = JSON.parse(process.argv[2] ?? "{}");
const cand = {
  grit_old: `<rect x="2" y="15.6" width="20.4" height="6.6" rx="3.3"/><ellipse cx="14.6" cy="15.4" rx="6.2" ry="5.4"/><path d="M2.4 19.4 3.4 8.2h5.6l.4 11.2Z"/><rect x="1.6" y="1.4" width="8.8" height="7.6" rx="3"/><path d="M3.6 5.2h4.8M9.6 11.4v6.4" ${CUT(1.3)}/>`,
  grit_new: `<circle cx="12" cy="6.4" r="3.4"/><path d="M7.6 11.4h8.8l-1.2 10.8H8.8Z"/><path d="M2.6 13.6h18.8" ${S} stroke-width="4.2"/><ellipse cx="6.4" cy="11.4" rx="3.2" ry="2.6"/><ellipse cx="17.6" cy="11.4" rx="3.2" ry="2.6"/><path d="M2.6 13.6V5.4M21.4 13.6V5.4" ${S} stroke-width="3.6"/><circle cx="2.6" cy="3.6" r="2.4"/><circle cx="21.4" cy="3.6" r="2.4"/>`,
  boot: `<path fill-rule="evenodd" d="M5.5 2H13v9.1l5.7 2.3c1.7.7 2.8 1.9 2.8 3.4V18H5.5z M4 19.6h18.5V22H4z"/>`,
  dead: `<rect x="4.4" y="1.6" width="15.2" height="20.8" rx="2.2"/><path d="M4.6 11.4h14.8" ${CUT(1.6)}/><path d="M8 13.8l8 6.2M16 13.8l-8 6.2" ${CUT(2.4)}/>`,
  refused_old: `<path fill-rule="evenodd" d="${TUMBLER}" opacity=".55"/><path d="M3 21 21 3" ${S} stroke-width="3"/>`,
  refused_new: `<g transform="translate(12 12) scale(.56) translate(-12 -12.2)"><path fill-rule="evenodd" d="${TUMBLER}"/></g><circle cx="12" cy="12" r="9.6" ${S} stroke-width="2.6"/><path d="M5.2 5.2 18.8 18.8" ${S} stroke-width="2.6"/>`,
  rewrite_old: `<path d="M7.2 9.2h11.4a2 2 0 0 1 2 2v1.6a2 2 0 0 1-2 2H7.2L2.2 12Z"/><path d="M7.6 9.4v5.2M16.8 9.4v5.2" ${CUT(1.3)}/><path d="M2.6 18.4h9.4" ${S} stroke-width="1.8"/>`,
  rewrite_new: `<path d="M9.2 1.6h5.6v13.2L12 19.6l-2.8-4.8Z"/><path d="M9.4 5h5.2M9.6 14.4h4.8" ${CUT(1.3)}/><path d="M3 22.2h18" ${S} stroke-width="2"/>`,
  gun: `<path d="M1 12c1.4-2.8 4-4.2 7.6-4.2v8.4C5 16.2 2.4 14.8 1 12Z"/><rect x="9.6" y="7.8" width="6" height="8.4" rx=".4"/><rect x="16.4" y="6.8" width="1.8" height="10.4" rx=".4"/><path d="M19.6 8.6h3.4M19.6 12h4M19.6 15.4h3.4" ${S} stroke-width="1.5"/>`,
  knife_old: `<path d="M9.4 11.4C12.8 7.6 17.2 4.2 21.8 2.2 20 6.8 16.6 11.2 12.6 14.6Z"/><path d="M6.2 10.4 13.6 17.8" ${S} stroke-width="2.8"/><path d="M9.6 14.4 4.6 19.4" ${S} stroke-width="3.4"/><circle cx="3.6" cy="20.4" r="2"/>`,
  knife_new: `<g transform="rotate(-42 12 12)"><rect x="-1.4" y="10" width="9.2" height="4.2" rx="1.6"/><path d="M8.4 8.6h9.4c3 .3 5.4 1.6 6.6 3.6-2.6 2.2-6.6 3.2-11 3.2H8.4Z"/></g><circle cx="3.4" cy="18.6" r=".8" fill="var(--cut)"/>`,
  club_old: `<path d="M21.9 20.1 8 3.2A3.4 3.4 0 0 0 3.2 8L20.1 21.9Z"/><circle cx="21.6" cy="21.6" r="2"/><path d="M11.6 2.2l1 2.4M2.2 11.6l2.4 1" ${S} stroke-width="1.8"/>`,
  club_new: `<g transform="rotate(45 12 12)"><path d="M-1.6 12a4.4 4.4 0 0 1 4.4-4.4h3.8l11 3.2v2.4l-11 3.2H2.8A4.4 4.4 0 0 1-1.6 12Z"/><circle cx="23.4" cy="12" r="1.9"/></g>`,
  miss: `<path d="M3.6 10.2a2.3 2.3 0 0 1 4.6-.3V8.6a2.3 2.3 0 0 1 4.6 0v.1a2.3 2.3 0 0 1 4.6.2v.7a2.3 2.3 0 0 1 4.4 1v4.6c0 3.4-2.4 5.8-5.8 5.8H9.7c-3.5 0-6.1-2.6-6.1-6.1Z"/><path d="M3 3.4 21 20.6" stroke="var(--cut)" stroke-width="4.6" stroke-linecap="round"/><path d="M3 3.4 21 20.6" ${S} stroke-width="2.4"/>`,
  pipGhost_old: `<circle cx="12" cy="12" r="7.6" ${S} stroke-width="2.4" stroke-dasharray="3 2.8"/><circle cx="12" cy="12" r="4.6"/>`,
  pipGhost_new: `<circle cx="12" cy="12" r="7.6" ${S} stroke-width="2.6"/><path d="M12 4.4a7.6 7.6 0 0 0 0 15.2Z"/>`,
  pip: `<circle cx="12" cy="12" r="7.4" ${S} stroke-width="2.8"/>`,
  pipOn: `<circle cx="12" cy="12" r="8.8"/>`,
  exposed: `<circle cx="12" cy="12" r="8.3" ${S} stroke-width="3.2"/><circle cx="12" cy="12" r="3.6"/>`,
  ...G,
};
const chip = { harm: ["#C62C27", "#F3ECDA", "#7A1A16"], hurt: ["#F3ECDA", "#C62C27", "#C62C27"], self: ["#3E5268", "#F3ECDA", "#22303F"], case: ["#E8C547", "#22303F", "#7A6A20"], board: ["#F3ECDA", "#22303F", "#22303F"] };
const fam = { grit_old: "self", grit_new: "self", boot: "board", dead: "hurt", refused_old: "hurt", refused_new: "hurt", rewrite_old: "case", rewrite_new: "case", gun: "harm", knife_old: "harm", knife_new: "harm", club_old: "harm", club_new: "harm", miss: "hurt", pipGhost_old: "case", pipGhost_new: "case", pip: "board", pipOn: "board", exposed: "hurt" };
const svg = (s, px, colour, cut) => `<svg width="${px}" height="${px}" viewBox="0 0 24 24" style="overflow:visible;color:${colour}" fill="currentColor">${s.replaceAll("var(--cut)", cut)}</svg>`;
const cells = Object.entries(cand).map(([k, s]) => { const [bg, fg, rim] = chip[fam[k] ?? "board"]; return `<div style="background:#3E5268;border-radius:6px;padding:6px;display:flex;flex-direction:column;align-items:center;gap:6px;width:90px"><div style="font:11px sans-serif;color:#F3ECDA">${k}</div>${svg(s, 44, "#F3ECDA", "#3E5268")}${svg(s, 22, "#F3ECDA", "#3E5268")}<span style="display:inline-flex;padding:3px;border-radius:4px;background:${bg};border:2px solid ${rim}">${svg(s, 15, fg, bg)}</span></div>`; }).join("");
writeFileSync("glyph-try.html", `<!doctype html><body style="margin:0;background:#253140"><div style="display:flex;flex-wrap:wrap;gap:8px;padding:10px">${cells}</div></body>`);
