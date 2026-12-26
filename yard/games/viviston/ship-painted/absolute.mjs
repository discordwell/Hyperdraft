// The pictures of the last ship, made from the photograph of the largest of the Court until the look of the ships is chosen (asked for so, 2026-12-23): the ship laid level, so that its long dark opening lies along the
// row of its shutters, without the small craft round it, and dark enough for the numbers before it; and one shutter in the same metal, shut and open.
//   node absolute.mjs <folder of the paintings>, and then: node craft.mjs <the same folder> everythingInItsPlace station stationOpen
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { im } from './pix.mjs';

const from = process.argv[2]; if (from === undefined) throw new Error('say where the pictures are');
const out = join(from, 'craft'); mkdirSync(out, { recursive: true });

const level = ['-background', 'none', '-rotate', '26.05', '-trim', '+repage'], size = im([join(from, 'navy/court-largest.webp'), ...level, '-format', '%wx%h', 'info:']).toString().trim();
// The largest piece that hangs together is the hull; all else is let go.
const hull = im([join(from, 'navy/court-largest.webp'), ...level, '-alpha', 'extract', '-threshold', '20%', '-define', 'connected-components:keep-top=2', '-define', 'connected-components:mean-color=true', '-connected-components', '8', '-threshold', '20%', '-blur', '0x0.8', 'png:-']);
execFileSync('convert', [join(from, 'navy/court-largest.webp'), ...level, '(', '+clone', '-alpha', 'extract', 'png:-', '-compose', 'Multiply', '-composite', ')', '-alpha', 'off', '-compose', 'CopyOpacity', '-composite', '-trim', '+repage', '-resize', '100%x82%!', '-channel', 'RGB', '-evaluate', 'multiply', '0.62', '-modulate', '100,112', '+channel', '-define', 'webp:lossless=true', join(out, 'everythingInItsPlace.webp')], { input: hull });

const W = 600, H = 400, lens = (w, h) => `M${300 - w} 200 Q300 ${200 - 2 * h} ${300 + w} 200 Q300 ${200 + 2 * h} ${300 - w} 200Z`;
/** The blades: they stand side by side, and stand on edge once it is open. */
const blades = (open) => Array.from({ length: 13 }, (_, i) => { const x = 78 + i * 34.2, w = open ? 7 : 33; return `<path d="M${x} 40 q${open ? 6 : 22} 160 0 320 h${w} q${open ? 6 : 22} -160 0 -320Z" fill="url(#blade)" stroke="#07090c" stroke-width="2"/>`; }).join('');
const shutter = (open) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ccd0"/><stop offset=".35" stop-color="#8d9298"/><stop offset=".6" stop-color="#4a4f56"/><stop offset="1" stop-color="#83878d"/></linearGradient>
<linearGradient id="blade" x1="0" x2="1"><stop offset="0" stop-color="#6d7178"/><stop offset=".25" stop-color="#33373d"/><stop offset="1" stop-color="#0d0f12"/></linearGradient>
<radialGradient id="fire" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#ffd98a"/><stop offset=".45" stop-color="#e0891f"/><stop offset="1" stop-color="#4a1d05"/></radialGradient>
<clipPath id="hole"><path d="${lens(238, 118)}"/></clipPath></defs>
<path d="${lens(290, 172)}" fill="url(#shell)"/><path d="${lens(268, 150)}" fill="none" stroke="#2a2d31" stroke-width="4"/><path d="${lens(250, 130)}" fill="#0a0b0d" stroke="#b98a35" stroke-width="7" stroke-dasharray="5 3"/>
<g clip-path="url(#hole)"><rect width="${W}" height="${H}" fill="${open ? 'url(#fire)' : '#0a0b0d'}"/>${blades(open)}</g></svg>`;
for (const [name, open] of [['station', false], ['stationOpen', true]]) execFileSync('convert', ['png:-', '-define', 'webp:lossless=true', join(out, `${name}.webp`)], { input: execFileSync('rsvg-convert', [], { input: shutter(open) }) });
console.log('the ship', size, 'and its shutter');
