// A comic saved as one picture or as a PDF, made in the browser: nothing is sent anywhere. Each page is drawn once more
// with its letters and its pictures inside it, for a drawing that is loaded as a picture may fetch nothing.

import { artOf } from "./art.ts";
import { FACE, drawn } from "./draw.ts";
import letters from "./letters.woff2";
import { PAGE, type Page } from "./page.ts";

const held = new Map<string, Promise<string>>();
/** The file at an address, written out. */
const inline = (url: string): Promise<string> => { const it = held.get(url) ?? fetch(url).then((r) => r.blob()).then((blob) => new Promise<string>((done, fails) => { const f = new FileReader(); f.onload = () => done(String(f.result)); f.onerror = () => fails(f.error); f.readAsDataURL(blob); })); held.set(url, it); return it; };

/** A page on a canvas, `k` dots to a unit. */
async function painted(page: Page, k: number): Promise<HTMLCanvasElement> {
  let svg = drawn(page, { art: artOf }).replace("<svg ", `<svg width="${PAGE.w * k}" height="${PAGE.h * k}" `);
  const urls = [...new Set([...svg.matchAll(/<image href="([^"]+)"/g)].map((m) => m[1]!))];
  for (const url of urls) { const data = await inline(url.replaceAll("&amp;", "&")); svg = svg.replaceAll(`<image href="${url}"`, `<image href="${data}"`); }
  svg = svg.replace("<defs>", `<defs><style>@font-face{font-family:"${FACE}";src:url(${await inline(letters)}) format("woff2")}</style>`);
  const img = new Image(), at = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    img.src = at; await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: PAGE.w * k, height: PAGE.h * k }), g = c.getContext("2d")!;
    // WebKit has the letters and the pictures inside only at a later drawing of a picture it has just loaded.
    for (let i = 0; i < 3; i++) { g.drawImage(img, 0, 0, c.width, c.height); await new Promise((done) => setTimeout(done, 80)); }
    g.drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(at); }
}
const blobOf = (c: HTMLCanvasElement, type: string, q: number): Promise<Blob> => new Promise((done, fails) => c.toBlob((b) => (b === null ? fails(new Error("no picture")) : done(b)), type, q));

/** All pages side by side, three across at the most, on one sheet. */
async function sheet(pages: readonly Page[]): Promise<Blob> {
  const k = pages.length > 4 ? 1 : 1.4, gap = 40, across = Math.min(3, pages.length), down = Math.ceil(pages.length / across), w = PAGE.w * k, h = PAGE.h * k;
  const c = Object.assign(document.createElement("canvas"), { width: gap + across * (w + gap), height: gap + down * (h + gap) }), g = c.getContext("2d")!;
  g.fillStyle = "#101c22"; g.fillRect(0, 0, c.width, c.height);
  for (const [i, page] of pages.entries()) g.drawImage(await painted(page, k), gap + (i % across) * (w + gap), gap + Math.floor(i / across) * (h + gap));
  return blobOf(c, "image/png", 1);
}

/** One page of paper for each, 24 by 32 centimetres, as an album is. */
async function pdf(pages: readonly Page[]): Promise<Blob> {
  const w = 680, h = 907, k = 1.6, parts: (string | Uint8Array)[] = [], at: number[] = []; let size = 0;
  const put = (x: string | Uint8Array): void => { parts.push(x); size += typeof x === "string" ? new TextEncoder().encode(x).length : x.length; };
  const thing = (body: () => void): void => { at.push(size); put(`${at.length} 0 obj\n`); body(); put("\nendobj\n"); };
  put("%PDF-1.4\n");
  thing(() => put("<< /Type /Catalog /Pages 2 0 R >>"));
  thing(() => put(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`));
  for (const [i, page] of pages.entries()) {
    const jpg = new Uint8Array(await (await blobOf(await painted(page, k), "image/jpeg", 0.9)).arrayBuffer()), draw = `q ${w} 0 0 ${h} 0 0 cm /P Do Q`;
    thing(() => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /P ${5 + i * 3} 0 R >> >> /Contents ${4 + i * 3} 0 R >>`));
    thing(() => put(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
    thing(() => { put(`<< /Type /XObject /Subtype /Image /Width ${PAGE.w * k} /Height ${PAGE.h * k} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); put(jpg); put("\nendstream"); });
  }
  const table = size;
  put(`xref\n0 ${at.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${at.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

export type As = "picture" | "pdf";
/** Saves it under this name. */
export async function save(pages: readonly Page[], name: string, as: As): Promise<void> {
  const blob = await (as === "pdf" ? pdf(pages) : sheet(pages)), a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `${name}.${as === "pdf" ? "pdf" : "png"}` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
