import { createShip, KINDS } from './index.js';
const canvas = document.querySelector('#ship');
const ship = createShip(canvas, { quality: 'high' });
const slider = document.querySelector('#parts');
const partsReadout = document.querySelector('#parts-readout');
const kindGrid = document.querySelector('#kinds');
const fpsReadout = document.querySelector('#fps');
const trisReadout = document.querySelector('#tris');
const modeReadout = document.querySelector('#mode');
const seed = 17;
const kindNames = Object.keys(KINDS);
let parts = [];
let chosenKind = 'container';
let frames = 0;
let frameStart = performance.now();
let lastFrame = frameStart;
function partFor(i, kind = kindNames[(i * 13 + seed) % kindNames.length]) {
    const info = KINDS[kind] || KINDS.container;
    const origin = info.origin;
    return { id: `${kind}-${i}`, kind, origin, at: (i * 7 % 16) / 15, around: i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0, size: .82 + ((i * 19) % 5) * .11, level: Math.min(2, Math.floor(i / 30)), lit: 0 };
}
function makeParts(count) {
    const result = [];
    for (let i = 0; i < count; i++) {
        // Keep cargo legible early. Once the racks fill, taken and grown pieces take bays permanently.
        const kind = i < 10 ? (i % 4 === 0 ? 'arm' : 'fin') : i < 20 ? ['container', 'rib', 'lung', 'sail'][i % 4] : kindNames[(i * 11 + i * i + seed) % kindNames.length];
        result.push(partFor(i, kind));
    }
    return result;
}
async function apply() {
    partsReadout.textContent = String(parts.length);
    modeReadout.textContent = parts.length < 15 ? 'FREIGHTER' : parts.length < 40 ? 'CHANGED HULL' : 'BIOMECH HORROR';
    await ship.set(parts);
}
slider.addEventListener('input', () => { parts = makeParts(Number(slider.value)); apply(); });
for (const kind of kindNames) {
    const b = document.createElement('button');
    b.textContent = kind;
    b.title = KINDS[kind].about;
    b.dataset.origin = KINDS[kind].origin;
    b.addEventListener('click', () => { chosenKind = kind; parts.push(partFor(parts.length, kind)); slider.value = String(Math.min(90, parts.length)); apply(); b.classList.add('picked'); setTimeout(() => b.classList.remove('picked'), 220); });
    kindGrid.appendChild(b);
}
for (const button of document.querySelectorAll('[data-view]'))
    button.addEventListener('click', () => ship.view({ from: button.dataset.view, zoom: button.dataset.view === 'close' ? 1.25 : 1 }));
const wire = document.querySelector('#wire');
wire.addEventListener('change', () => document.body.classList.toggle('wire', wire.checked));
document.querySelector('#freighter')?.addEventListener('click', () => { slider.value = '0'; parts = makeParts(0); apply(); });
document.querySelector('#horror')?.addEventListener('click', () => { slider.value = '72'; parts = makeParts(72); apply(); });
document.querySelector('#pulse')?.addEventListener('click', () => ship.act(parts.at(-1)?.id || 'arm-0', 'glow'));
function meter(now) {
    frames++;
    if (now - frameStart > 500) {
        fpsReadout.textContent = String(Math.round(frames * 1000 / (now - frameStart)));
        frames = 0;
        frameStart = now;
    }
    requestAnimationFrame(meter);
}
requestAnimationFrame(meter);
trisReadout.textContent = '≈ 18,432';
apply();
