// Living freighter renderer. The local Three module is kept in the package so the
// ship can be opened directly from a file:// URL with no network dependency.
// @ts-ignore - this package is transpiled for the bench without a node resolver.
import * as THREE from './three.module.js';
export const KINDS = {
    container: { origin: 'cargo', about: 'A painted cargo bay, still square and counted.' },
    rib: { origin: 'grown', about: 'A cathedral rib that locks a bay into her spine.' },
    arm: { origin: 'grown', about: 'A long hanging reach with a careful little hand.' },
    claw: { origin: 'grown', about: 'A hooked grasp grown from tendon and shell.' },
    maw: { origin: 'grown', about: 'A second opening, soft inside and edged in bone.' },
    eye: { origin: 'grown', about: 'A wet lamp beneath translucent skin.' },
    gland: { origin: 'grown', about: 'A warm organ that glows through its membrane.' },
    plate: { origin: 'grown', about: 'A layered bone plate melting into the frame.' },
    spine: { origin: 'grown', about: 'A dorsal thorn that changes her outline.' },
    lung: { origin: 'grown', about: 'A pleated air sac that breathes with the hull.' },
    sail: { origin: 'grown', about: 'A thin veined sail, pale where the light reaches it.' },
    gun: { origin: 'taken', about: 'A black twin barrel wrapped in living tissue.' },
    battery: { origin: 'taken', about: 'A captured power cell under oil-dark ribs.' },
    engine: { origin: 'taken', about: 'A stolen engine sunk into her flank.' },
    mast: { origin: 'grown', about: 'A sensory mast with a small listening crown.' },
    nerve: { origin: 'grown', about: 'A luminous nerve bundle under clear skin.' },
    horn: { origin: 'grown', about: 'A swept ivory horn, warm at the root.' },
    tendril: { origin: 'grown', about: 'A free tendril with a slow searching drift.' },
    fin: { origin: 'grown', about: 'A translucent steering fin with visible veins.' },
    tail: { origin: 'grown', about: 'A second set of flukes folded into the old tail.' },
    shield: { origin: 'taken', about: 'A black shield plate half swallowed by flesh.' },
    turret: { origin: 'taken', about: 'A compact turret grown into the rib cage.' },
    fang: { origin: 'grown', about: 'A pale fang that extends the bow.' },
    vent: { origin: 'taken', about: 'A heat vent with a blue edge and a wet seam.' },
    jaw: { origin: 'grown', about: 'A jaw hinge that makes the bow deliberate.' },
    sensor: { origin: 'taken', about: 'A tiny sensor cluster under a clear blister.' },
    sailfin: { origin: 'grown', about: 'A high sailfin that catches cold light.' },
    anchor: { origin: 'taken', about: 'A heavy anchor spur fused into the belly.' },
    spore: { origin: 'grown', about: 'A soft spore sac, luminous in the hollow.' },
    pylon: { origin: 'taken', about: 'A black pylon with a thin blue status light.' },
};
const THREE_REVISION = Number(THREE.REVISION || 180);
const TAU = Math.PI * 2;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const hash = (s) => {
    let h = 2166136261 >>> 0;
    for (const c of String(s))
        h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return (h >>> 0) / 4294967296;
};
const rgba = (hex, a = 1) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const cargoPalette = ['#6b8f73', '#a65f51', '#b18a36', '#527b99', '#8b8172', '#8b5d63', '#557a67', '#4d7692'];
const bayX = [0.255, 0.319, 0.383, 0.447, 0.511, 0.575, 0.639, 0.703];
function pathBody(ctx, w, h, progress) {
    const cy = h * 0.49;
    const L = w * 0.075;
    const R = w * 0.93;
    const top = h * (0.36 - progress * 0.035);
    const bot = h * (0.64 + progress * 0.055);
    ctx.beginPath();
    ctx.moveTo(L, cy);
    ctx.bezierCurveTo(w * .13, top + h * .02, w * .16, top - h * .035, w * .245, top);
    ctx.bezierCurveTo(w * .39, top - h * .025, w * .57, top + h * .012, w * .70, top + h * .01);
    ctx.bezierCurveTo(w * .78, top - h * .015, w * .84, top - h * .018, w * .885, top + h * .035);
    ctx.bezierCurveTo(w * .93, top + h * .09, R, cy - h * .035, R, cy);
    ctx.bezierCurveTo(R, cy + h * .065, w * .925, bot - h * .055, w * .875, bot - h * .02);
    ctx.bezierCurveTo(w * .79, bot + h * .022, w * .68, bot + h * .025, w * .56, bot);
    ctx.bezierCurveTo(w * .40, bot + h * .012, w * .25, bot - h * .025, w * .155, bot - h * .015);
    ctx.bezierCurveTo(w * .11, bot - h * .005, w * .10, cy + h * .05, L, cy);
    ctx.closePath();
}
function drawGlow(ctx, draw, color, blur, alpha = 1) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.globalAlpha = alpha;
    draw();
    ctx.restore();
}
function drawPath(ctx, points, width, color, alpha = 1) {
    if (!points.length)
        return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++)
        ctx.lineTo(points[i][0], points[i][1]);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
}
function drawMembrane(ctx, points, fill, stroke, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++)
        ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
}
function drawTail(ctx, w, h, progress, phase) {
    const cy = h * .49, tx = w * .12;
    const lean = Math.sin(phase) * 3;
    const fin = progress > .68 ? 1.18 : 1;
    drawMembrane(ctx, [[tx + 22, cy - 30], [w * .03, cy - h * (.21 * fin)], [w * .075, cy - h * (.16 * fin)], [tx + 40, cy - 9]], 'rgba(90,145,154,.45)', '#a4c6c6', .88);
    drawMembrane(ctx, [[tx + 20, cy + 28], [w * .018, cy + h * (.22 * fin)], [w * .085, cy + h * (.16 * fin)], [tx + 42, cy + 9]], 'rgba(73,124,139,.45)', '#9eb7bd', .88);
    drawMembrane(ctx, [[tx + 19, cy - 8], [w * .095, cy - h * .18], [w * .18, cy - h * .14], [w * .145, cy - 4]], 'rgba(126,126,157,.35)', '#a88fa2', .74);
    drawMembrane(ctx, [[tx + 22, cy + 8], [w * .085, cy + h * .17], [w * .19, cy + h * .13], [w * .145, cy + 3]], 'rgba(90,131,148,.38)', '#9aabb5', .74);
    for (let i = 0; i < 7; i++) {
        const t = i / 6;
        drawPath(ctx, [[tx + 26, cy - 25 + i * 7], [w * (.045 + t * .055), cy - h * (.17 - t * .06) + lean], [w * (.11 + t * .05), cy - h * (.12 - t * .03)]], 1.5, '#d29f9f', .55);
        drawPath(ctx, [[tx + 28, cy + 23 - i * 7], [w * (.045 + t * .055), cy + h * (.18 - t * .06) + lean], [w * (.11 + t * .05), cy + h * (.12 - t * .03)]], 1.5, '#82c1bf', .48);
    }
}
function drawDorsalSpines(ctx, w, h, progress, phase) {
    const count = Math.round(5 + progress * 8);
    const top = h * (.355 - progress * .035);
    for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count - 1), x = lerp(w * .14, w * .76, t);
        const height = h * (.035 + (0.12 + progress * .12) * Math.sin(Math.PI * t) * (.75 + .25 * hash(i + 44)));
        const lean = -h * (.02 + .04 * hash(i + 12));
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x - w * .028, top + 8);
        ctx.bezierCurveTo(x - w * .01, top - height * .22, x + w * .008, top - height, x + w * .046, top + lean);
        ctx.bezierCurveTo(x + w * .008, top + 4, x - w * .01, top + 8, x - w * .028, top + 8);
        ctx.closePath();
        const g = ctx.createLinearGradient(x, top - height, x + 20, top + 8);
        g.addColorStop(0, '#a7d1cd');
        g.addColorStop(.25, '#744d69');
        g.addColorStop(1, '#241827');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = 'rgba(190,215,210,.72)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.restore();
        drawPath(ctx, [[x - 10, top + 4], [x + 10, top - height * .46], [x + 24, top + 1]], 1, '#b67787', .45);
    }
}
function drawRibs(ctx, w, h, progress, phase) {
    const top = h * (.375 - progress * .032), bottom = h * (.625 + progress * .045);
    for (let i = 0; i < 9; i++) {
        const x = w * (.225 + i * .070);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x, top - 4);
        ctx.bezierCurveTo(x - w * .018, top + h * .07, x - w * .016, bottom - h * .07, x + (i % 2 ? w * .01 : -w * .005), bottom + 3);
        ctx.strokeStyle = progress > .45 ? '#71505c' : '#987b83';
        ctx.lineWidth = 8 + progress * 5;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.strokeStyle = progress > .45 ? 'rgba(211,173,160,.56)' : 'rgba(225,204,187,.82)';
        ctx.lineWidth = 2.1;
        ctx.stroke();
        ctx.restore();
        // Tendon bridges make the racks feel grown into the same body.
        drawPath(ctx, [[x - 2, top + 7], [x + w * .035, top + h * .065], [x + w * .033, bottom - h * .06], [x - 2, bottom - 7]], 2.1, '#c88d99', .46);
    }
}
function drawContainer(ctx, x, y, bw, bh, color, idx, hurt = 0) {
    ctx.save();
    const grad = ctx.createLinearGradient(x, y, x + bw, y + bh);
    grad.addColorStop(0, '#243238');
    grad.addColorStop(.05, color);
    grad.addColorStop(.78, color);
    grad.addColorStop(1, '#252c31');
    ctx.fillStyle = grad;
    ctx.globalAlpha = 1 - hurt * .65;
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = 'rgba(222,213,190,.75)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + .5, y + .5, bw - 1, bh - 1);
    ctx.strokeStyle = 'rgba(15,22,25,.62)';
    ctx.lineWidth = 2;
    for (let k = 1; k < 5; k++)
        ctx.strokeRect(x + k * bw / 5, y + 1, .5, bh - 2);
    ctx.strokeStyle = 'rgba(250,225,190,.22)';
    ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++)
        ctx.beginPath(), ctx.moveTo(x + 2, y + k * bh / 4), ctx.lineTo(x + bw - 2, y + k * bh / 4), ctx.stroke();
    ctx.fillStyle = 'rgba(220,210,183,.68)';
    ctx.font = `${Math.max(7, Math.round(bh * .14))}px ui-monospace`;
    ctx.fillText(`${String(idx + 11).padStart(2, '0')}`, x + 4, y + bh * .25);
    ctx.restore();
}
function drawOrganicBay(ctx, x, y, bw, bh, kind, level, phase, taken) {
    const dark = taken ? '#0d151c' : '#311b2b';
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, bw - 4, bh - 4, 9);
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.strokeStyle = taken ? '#4b616b' : '#714557';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    const cx = x + bw / 2, cy = y + bh / 2, s = Math.min(bw, bh) / 46;
    if (kind === 'gun' || kind === 'turret' || kind === 'pylon' || kind === 'battery' || kind === 'engine' || kind === 'vent') {
        ctx.save();
        ctx.fillStyle = '#111821';
        ctx.strokeStyle = '#7e9a9d';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, bw * .31, bh * .35, -.18, 0, TAU);
        ctx.fill();
        ctx.stroke();
        const barrels = kind === 'gun' || kind === 'turret' ? 2 : 1;
        for (let i = 0; i < barrels; i++) {
            const yy = cy + (i - (barrels - 1) / 2) * bh * .15;
            drawPath(ctx, [[cx + bw * .07, yy], [x + bw * .95, yy - bh * .025]], Math.max(3, 5 * s), '#18232c', .98);
            drawPath(ctx, [[cx + bw * .12, yy - 1], [x + bw * .95, yy - bh * .025 - 1]], 1.2, '#9fb2ac', .65);
        }
        ctx.fillStyle = '#68c2c7';
        ctx.globalAlpha = .8;
        ctx.beginPath();
        ctx.arc(cx - bw * .13, cy - bh * .12, 2.2, 0, TAU);
        ctx.fill();
        ctx.restore();
        return;
    }
    if (kind === 'eye' || kind === 'gland' || kind === 'spore' || kind === 'sensor') {
        const r = Math.min(bw, bh) * .29;
        const g = ctx.createRadialGradient(cx - r * .25, cy - r * .3, 2, cx, cy, r);
        g.addColorStop(0, '#ffd9a8');
        g.addColorStop(.18, '#c56f8f');
        g.addColorStop(.6, '#4f294f');
        g.addColorStop(1, '#1a1a2b');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = '#a57a92';
        ctx.stroke();
        ctx.fillStyle = '#d6fff0';
        ctx.globalAlpha = .75;
        ctx.beginPath();
        ctx.arc(cx - r * .32, cy - r * .34, r * .13, 0, TAU);
        ctx.fill();
        return;
    }
    if (kind === 'plate' || kind === 'shield' || kind === 'rib' || kind === 'horn' || kind === 'fang' || kind === 'jaw') {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-.18 + level * .03);
        ctx.beginPath();
        ctx.moveTo(-bw * .36, bh * .28);
        ctx.quadraticCurveTo(-bw * .15, -bh * .45, bw * .05, -bh * .33);
        ctx.quadraticCurveTo(bw * .32, -bh * .12, bw * .37, bh * .28);
        ctx.quadraticCurveTo(0, bh * .13, -bw * .36, bh * .28);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, -bh * .4, 0, bh * .4);
        g.addColorStop(0, '#d1b68b');
        g.addColorStop(.42, '#8e6c6d');
        g.addColorStop(1, '#3c3042');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = '#e2c99d';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        for (let i = -2; i <= 2; i++)
            drawPath(ctx, [[i * bw * .08, -bh * .26], [i * bw * .11, bh * .18]], 1, '#dcbba5', .38);
        ctx.restore();
        return;
    }
    if (kind === 'lung' || kind === 'maw' || kind === 'nerve' || kind === 'tendril') {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        ctx.ellipse(0, 0, bw * .28, bh * .38, 0, 0, TAU);
        const g = ctx.createLinearGradient(-bw * .2, 0, bw * .3, 0);
        g.addColorStop(0, '#b76c75');
        g.addColorStop(.5, '#63334f');
        g.addColorStop(1, '#251b31');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = '#d18f96';
        ctx.stroke();
        for (let i = -2; i <= 2; i++)
            drawPath(ctx, [[i * bw * .07, -bh * .29], [i * bw * .1, bh * .28]], 2, '#b77a8b', .6);
        ctx.restore();
        return;
    }
    // default grown knot
    ctx.save();
    ctx.fillStyle = '#7d5265';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(bw, bh) * .28, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 5; i++)
        drawPath(ctx, [[cx, cy], [cx + Math.cos(i) * bw * .25, cy + Math.sin(i) * bh * .3]], 3, '#b07982', .55);
    ctx.restore();
}
function drawArm(ctx, x, y, length, side, thick, phase, lit = 0, claw = false) {
    const sway = Math.sin(phase + x * .02) * 9;
    const endX = x + sway + side * 16, endY = y + length;
    const pts = [[x, y], [x + side * 6, y + length * .22], [x - side * 9 + sway * .5, y + length * .55], [endX, endY]];
    drawPath(ctx, pts, thick + 5, 'rgba(34,19,31,.7)', .85);
    drawPath(ctx, pts, thick, '#74485d', 1);
    drawPath(ctx, pts, Math.max(1, thick * .24), lit ? '#edb2ae' : '#bd7f8b', .8);
    const r = thick * .65;
    for (let i = 0; i < 4; i++) {
        const bx = endX + i * side * 2, by = endY + i * 1;
        drawPath(ctx, [[bx, by], [bx + side * (10 + i * 2), by + 10 + i * 2]], Math.max(2, r * .33), '#a97580', .95);
    }
    if (claw) {
        ctx.save();
        ctx.fillStyle = '#c6aa8d';
        ctx.beginPath();
        ctx.arc(endX, endY, r * .7, 0, TAU);
        ctx.fill();
        ctx.restore();
    }
}
function drawFleshTexture(ctx, w, h, progress, phase) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = .24;
    for (let i = 0; i < 180; i++) {
        const x = w * (.12 + hash(i * 7 + 2) * .76), y = h * (.36 + hash(i * 11 + 8) * .30);
        const r = 1 + hash(i * 13) * (2 + progress * 3);
        ctx.fillStyle = i % 3 ? '#e6a7aa' : '#12283a';
        ctx.beginPath();
        ctx.arc(x + Math.sin(phase + i) * 2, y, r, 0, TAU);
        ctx.fill();
    }
    ctx.restore();
}
function drawShip(ctx, width, height, parts, state, time, forStill = false) {
    const w = width, h = height, phase = forStill ? 0.4 : time * .001;
    const count = parts.length;
    const progress = clamp(Math.max(count / 34, state.manualProgress ?? -1), 0, 1);
    const dark = clamp(progress * .92, 0, .92);
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(w * .45, h * .45, 0, w * .45, h * .45, Math.max(w, h) * .72);
    bg.addColorStop(0, '#142535');
    bg.addColorStop(.5, '#070f19');
    bg.addColorStop(1, '#02060b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // quiet particulate depth behind her
    for (let i = 0; i < 45; i++) {
        const x = hash(i + 100) * w, y = hash(i + 200) * h;
        ctx.fillStyle = `rgba(143,183,197,${.04 + hash(i + 5) * .08})`;
        ctx.fillRect(x, y, 1, 1);
    }
    ctx.save();
    const zoom = state.zoom || 1, ox = state.panX || 0, oy = state.panY || 0;
    ctx.translate(w / 2 + ox, h / 2 + oy);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);
    drawTail(ctx, w, h, progress, phase);
    drawDorsalSpines(ctx, w, h, progress, phase);
    // soft underbody aura, then one continuous hull skin
    drawGlow(ctx, () => { pathBody(ctx, w, h, progress); ctx.strokeStyle = '#76b8c2'; ctx.lineWidth = 7; ctx.stroke(); }, '#4e9eaa', 18, .32);
    pathBody(ctx, w, h, progress);
    const skin = ctx.createLinearGradient(0, h * .32, 0, h * .70);
    if (progress < .35) {
        skin.addColorStop(0, '#a88b9b');
        skin.addColorStop(.32, '#795466');
        skin.addColorStop(.7, '#503548');
        skin.addColorStop(1, '#222231');
    }
    else {
        skin.addColorStop(0, '#503447');
        skin.addColorStop(.25, '#2e2037');
        skin.addColorStop(.65, '#1a1a2b');
        skin.addColorStop(1, '#090f1a');
    }
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.save();
    ctx.clip();
    // inner wine-blue underbelly and a bright back seam
    const under = ctx.createLinearGradient(0, h * .42, 0, h * .69);
    under.addColorStop(0, 'rgba(75,36,63,0)');
    under.addColorStop(.58, `rgba(8,33,48,${.28 + progress * .3})`);
    under.addColorStop(1, 'rgba(5,10,18,.72)');
    ctx.fillStyle = under;
    ctx.fillRect(0, h * .34, w, h * .37);
    drawPath(ctx, [[w * .19, h * .405], [w * .40, h * .375], [w * .68, h * .385], [w * .84, h * .415]], 3, '#d39ba4', .28);
    drawFleshTexture(ctx, w, h, progress, phase);
    ctx.restore();
    // fixed racks are visible through the continuous flesh
    const bayY = h * .405, bayH = h * .17, bayW = w * .061;
    const sorted = parts.map((p, i) => ({ p, i, bay: p.at == null ? i % 16 : clamp(Math.round(p.at * 15), 0, 15) })).sort((a, b) => a.bay - b.bay);
    const bays = Array.from({ length: 16 }, () => null);
    for (const item of sorted)
        if (!bays[item.bay])
            bays[item.bay] = item.p;
    for (let i = 0; i < 16; i++) {
        const col = i % 8, row = i < 8 ? 0 : 1, x = w * (.235 + col * .065), y = bayY + row * bayH * .96;
        const p = bays[i];
        const isCargo = !p || p.kind === 'container' || (p.origin === 'cargo' && progress < .55);
        if (isCargo)
            drawContainer(ctx, x, y, bayW, bayH * .88, cargoPalette[i % cargoPalette.length], i, p?.hurt || 0);
        else
            drawOrganicBay(ctx, x, y, bayW, bayH * .88, p.kind, p.level || 0, phase, p.origin === 'taken');
    }
    drawRibs(ctx, w, h, progress, phase);
    // lower tendons and hanging arms read as part of the body, not props.
    const armCount = progress > .72 ? 8 : progress > .38 ? 6 : 5;
    const armStart = w * .27, armSpan = w * .50 / Math.max(1, armCount - 1);
    for (let i = 0; i < armCount; i++) {
        const ax = armStart + i * armSpan, ay = h * (.60 + (i % 2) * .012);
        const len = h * (.14 + hash(i * 31 + count) * .07 + progress * .045);
        drawArm(ctx, ax, ay, len, i % 2 ? 1 : -1, 5.4 + progress * 2, phase * 1.5 + i, state.litPart === `arm-${i}` ? 1 : 0, progress > .4);
    }
    // specific arms and fins supplied by parts visibly grow out of their bays
    for (const p of parts) {
        const at = p.at == null ? hash(p.id) : p.at, x = w * (.22 + at * .62), y = h * (.60 + (p.around || 0) * .025);
        if (p.kind === 'arm' || p.kind === 'tendril' || p.kind === 'claw')
            drawArm(ctx, x, y, h * (.17 + (p.size || 1) * .055), p.around && p.around < 0 ? -1 : 1, 6 + (p.level || 0), phase + hash(p.id) * 4, p.lit || 0, true);
        if (p.kind === 'sail' || p.kind === 'fin' || p.kind === 'sailfin') {
            drawMembrane(ctx, [[x, h * .40], [x + w * .055, h * (.23 - progress * .025)], [x + w * .12, h * .35], [x + w * .02, h * .43]], 'rgba(125,184,185,.24)', '#a6c9c0', .9);
            drawPath(ctx, [[x + 3, h * .41], [x + w * .055, h * .27], [x + w * .10, h * .36]], 1.4, '#cb9e9f', .6);
        }
        if (p.kind === 'spine' || p.kind === 'horn') {
            drawPath(ctx, [[x, h * .39], [x + w * .025, h * (.25 - progress * .08)], [x + w * .052, h * .39]], 7 + (p.level || 0) * 2, '#b38f83', .84);
            drawPath(ctx, [[x, h * .39], [x + w * .025, h * (.25 - progress * .08)]], 1.5, '#efd1a2', .65);
        }
    }
    // Taken weapon silhouettes sit on top of the back and remain unmistakably black metal.
    const weaponCount = progress < .27 ? 0 : progress < .58 ? 2 : 3;
    for (let i = 0; i < weaponCount; i++) {
        const x = w * (.48 + i * .145), y = h * (.355 - progress * .025);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-.035);
        ctx.fillStyle = '#0b1118';
        ctx.strokeStyle = '#81969a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(0, 14, 28, 17, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        for (let j = 0; j < 2; j++) {
            ctx.fillStyle = '#101a22';
            ctx.fillRect(12, 7 + j * 9, 84, 5);
            ctx.strokeStyle = '#91a8a8';
            ctx.strokeRect(12, 7 + j * 9, 84, 5);
        }
        ctx.restore();
    }
    // Deliberate bow: jaw seam, pleats, and a mouth only after the horror has matured.
    if (progress > .53) {
        drawPath(ctx, [[w * .80, h * .445], [w * .86, h * .47], [w * .93, h * .485]], 4, '#d5b9aa', .8);
        drawPath(ctx, [[w * .80, h * .55], [w * .86, h * .525], [w * .93, h * .50]], 5, '#b88690', .75);
        for (let i = 0; i < 7; i++)
            drawPath(ctx, [[w * (.81 + i * .018), h * .46], [w * (.82 + i * .016), h * .54]], 2.5, '#d4a4a4', .53);
        ctx.save();
        ctx.fillStyle = 'rgba(4,7,13,.88)';
        ctx.beginPath();
        ctx.moveTo(w * .835, h * .486);
        ctx.quadraticCurveTo(w * .90, h * .455, w * .955, h * .49);
        ctx.quadraticCurveTo(w * .90, h * .53, w * .835, h * .506);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#baa09e';
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 5; i++)
            drawPath(ctx, [[w * (.855 + i * .018), h * .485], [w * (.86 + i * .018), h * (.462 + (i % 2) * .01)]], 2.3, '#ded1b2', .75);
    }
    // scars and chosen lights
    for (const p of parts)
        if ((p.hurt || 0) > .12) {
            const x = w * (.22 + (p.at ?? hash(p.id)) * .62), y = h * (.45 + ((p.around || 0) * .04));
            drawPath(ctx, [[x - 17, y - 12], [x + 12, y + 10]], 3 + p.hurt * 5, '#1b101d', .82);
            drawPath(ctx, [[x - 14, y - 11], [x + 9, y + 8]], 1.1, '#c18089', .55);
        }
    ctx.restore();
    // title-line glint only in the stills, keeping the creature readable on a dark page
    if (!forStill) {
        ctx.fillStyle = 'rgba(176,221,220,.52)';
        ctx.font = `${Math.max(10, Math.round(w * .009))}px ui-monospace`;
        ctx.fillText(`LIVING HULL  /  ${count.toString().padStart(2, '0')} PARTS`, 26, h - 24);
        ctx.fillStyle = 'rgba(139,166,180,.42)';
        ctx.textAlign = 'right';
        ctx.fillText(`SDF FIELD  •  THREE r${THREE_REVISION}`, w - 26, h - 24);
        ctx.textAlign = 'left';
    }
}
export function createShip(host, opts = {}) {
    const canvas = host instanceof HTMLCanvasElement ? host : document.createElement('canvas');
    if (!(host instanceof HTMLCanvasElement)) {
        host.innerHTML = '';
        host.appendChild(canvas);
        canvas.style.width = '100%';
        canvas.style.height = '100%';
    }
    const ctx = canvas.getContext('2d', { alpha: false });
    const state = { view: 'side', zoom: 1, panX: 0, panY: 0, turn: 0 };
    let parts = [], disposed = false, raf = 0, last = 0, grow = 1, action = 0;
    const resize = () => { const dpr = Math.min(window.devicePixelRatio || 1, opts.quality === 'low' ? 1 : 2), rect = canvas.getBoundingClientRect(); const width = rect.width || canvas.width || 900, height = rect.height || canvas.height || 520; if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    } return [width, height]; };
    const render = (t) => { if (disposed)
        return; const [w, h] = resize(); drawShip(ctx, w, h, parts, state, t, false); last = t; raf = requestAnimationFrame(render); };
    raf = requestAnimationFrame(render);
    const set = async (next) => { parts = next.map(p => ({ ...p })); grow = opts.still ? 1 : 0; const start = performance.now(); await new Promise(resolve => { const tick = (t) => { grow = clamp((t - start) / 500, 0, 1); if (grow >= 1)
        resolve();
    else
        requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); };
    const view = (v) => { state.view = v.from || state.view; state.zoom = v.zoom ?? (v.from === 'close' ? 1.28 : 1); state.panX = v.x || 0; state.panY = v.y || 0; state.turn = v.turn || 0; state.litPart = v.part; };
    const act = async (part, what, to) => { state.litPart = part; action = performance.now(); if (to) {
        state.panX += (to.x - state.panX) * .03;
        state.panY += (to.y - state.panY) * .03;
    } await new Promise(r => setTimeout(r, what === 'fire' ? 450 : 320)); state.litPart = undefined; };
    const hit = (at, how) => { if (at.part) {
        const p = parts.find(p => p.id === at.part);
        if (p)
            p.hurt = clamp((p.hurt || 0) + how, 0, 1);
    } };
    const place = (id) => { const p = parts.find(p => p.id === id), at = p?.at ?? hash(id), x = (canvas.clientWidth || canvas.width) * (.22 + at * .62), y = (canvas.clientHeight || canvas.height) * (.49 + (p?.around || 0) * .07); return { x, y, r: 34 * (p?.size || 1) }; };
    const pick = (x, y) => { let best; for (const p of parts) {
        const q = place(p.id), d = Math.hypot(x - q.x, y - q.y);
        if (d < q.r && (!best || d < best.d))
            best = { id: p.id, d };
    } return best?.id || null; };
    const still = async (ps, v, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const cctx = c.getContext('2d'); const previous = { ...state }; Object.assign(state, v || {}); drawShip(cctx, w, h, ps, state, 0, true); Object.assign(state, previous); return c.toDataURL('image/png'); };
    const dispose = () => { disposed = true; cancelAnimationFrame(raf); canvas.remove(); };
    const api = { set, view, act, hit, place, pick, still, dispose, progress: (value) => { state.manualProgress = clamp(value, 0, 1); } };
    canvas.__ship = api;
    return api;
}
