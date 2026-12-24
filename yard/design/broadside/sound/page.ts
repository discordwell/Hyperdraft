// Every sound of Student Driver on one page, played by the shell's own player at the game's own levels.
import { AudioPlayer, browserWorld } from "../../../packages/shell/src/audio/player.ts";
import { DEFAULT_SETTINGS } from "../../../packages/shell/src/game.ts";
import type { Settings } from "../../../packages/shell/src/game.ts";
import type { Bed, Driver, Sound } from "../../../games/broadside/client/sound/index.ts";
import { SAID, SOUND, honk } from "../../../games/broadside/client/sound/index.ts";

let settings: Settings = DEFAULT_SETTINGS;
const player = new AudioPlayer({ sounds: SAID, beds: SOUND.beds, ...(SOUND.mix === undefined ? {} : { mix: SOUND.mix }), bed: () => null }, browserWorld(), settings);
document.addEventListener("visibilitychange", () => player.shown(document.visibilityState !== "hidden"));

const wait = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms));
/** Plays it; the first press of all has to wait for the sound to be drawn, and asks again. */
async function play(sound: Sound): Promise<void> {
  player.unlock();
  for (let i = 0; i < 40; i++) {
    player.probe();
    player.onCue({ cue: { t: "panel", panel: sound, edge: "start" }, beats: [], at: 0, dur: 0, seq: 0, snap: false, replay: 0 }, [{ sound, from: "event" }], 0);
    let said = player.probe().log[0];
    while (said === undefined) { await wait(30); said = player.probe().log[0]; }
    if (said.outcome !== "late") return;
  }
}

function make<K extends keyof HTMLElementTagNameMap>(tag: K, into: Element | null, text = "", cls = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag); if (text !== "") e.textContent = text; if (cls !== "") e.className = cls; into?.append(e); return e;
}
function button(into: Element, text: string, does: (b: HTMLButtonElement) => void, cls = ""): HTMLButtonElement {
  const b = make("button", into, text, cls); b.type = "button"; b.addEventListener("click", () => does(b)); return b;
}

const main = make("main", document.body);
const head = make("header", main); make("h1", head, "Student Driver: the sound");
const loud = make("div", head);
for (const [name, key] of [["Music", "music"], ["Sounds", "effects"]] as const) {
  const l = make("label", loud, name), i = make("input", l); i.type = "range"; i.min = "0"; i.max = "1"; i.step = "0.05"; i.value = "1";
  i.addEventListener("input", () => { settings = { ...settings, [key]: Number(i.value) }; player.setSettings(settings); });
}

// The ship. Each size of honk lights the horns that blow.
const yard = make("section", main, "", "yard"); const COUNT = [0, 2, 3, 5, 8, 10] as const;
const X = (i: number): number => 250 + i * 68;
yard.innerHTML = `<svg viewBox="0 0 1100 300" role="img" aria-label="Your ship, with ten horns down the side">
<g fill="#2a2050"><rect x="392" y="24" width="52" height="92" rx="6"/><rect x="478" y="14" width="52" height="102" rx="6"/></g><g fill="#ec4a66"><rect x="392" y="46" width="52" height="16"/><rect x="478" y="38" width="52" height="16"/></g>
<path d="M330 112h470l34 44H310z" fill="#fbf3e4"/><path d="M360 126h${430}v10H360z" fill="#9d8fcb"/>
<g transform="rotate(-2 690 66)"><rect x="592" y="24" width="206" height="78" rx="7" fill="#ffc22e" stroke="#2a2050" stroke-width="6"/><text x="695" y="57" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="32" fill="#2a2050">STUDENT</text><text x="695" y="89" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="32" fill="#2a2050">DRIVER</text></g>
<path d="M170 154h776l52 14-38 62q-6 10-20 10H226q-34 0-46-34z" fill="#1f7a5c"/><path d="M170 154h776l52 14-6 10H176z" fill="#58dcae"/><rect x="956" y="196" width="58" height="22" rx="11" fill="#cfd3e6"/><circle cx="968" cy="183" r="11" fill="#fff3bf"/>
<g fill="#2a2050"><rect x="136" y="170" width="44" height="66" rx="12"/><rect x="300" y="236" width="110" height="26" rx="13"/><rect x="760" y="236" width="110" height="26" rx="13"/></g>
${Array.from({ length: 10 }, (_, i) => { const s = 0.62 + i * 0.05; return `<g transform="translate(${X(9 - i)} 188) scale(${s})"><circle class="ring" data-i="${i}" cx="0" cy="66" r="30"/><g class="horn" data-i="${i}"><path d="M-9 0h18l4 34 16 26H-29l16-26z" fill="#e0a244"/><ellipse cx="0" cy="60" rx="29" ry="9" fill="#8a5a17"/><path d="M-9 0h7l-4 34-10 26h-13l16-26z" fill="#f6cd84"/></g></g>`; }).join("")}</svg>`;
const wheel = make("div", yard, "", "wheel");
let size = 3, both = false;
const press = button(wheel, "Honk", () => { void play(honk({ size, both })); blow(); }); press.id = "honk";
const pick = make("div", wheel, "", "size"); const slide = make("input", pick); slide.type = "range"; slide.min = "1"; slide.max = "5"; slide.step = "1"; slide.setAttribute("aria-label", "How big the honk is");
const names = make("span", pick); const words = ["Beep", "One horn", "Two", "Three", "Door to door"].map((w, i) => button(names, w, () => { set(i + 1); press.click(); }));
const side = make("label", wheel, "", "both"); const tick = make("input", side); tick.type = "checkbox"; side.append("Both sides"); tick.addEventListener("change", () => { both = tick.checked; });
function set(n: number): void { size = n; slide.value = String(n); words.forEach((w, i) => w.setAttribute("aria-current", String(i + 1 === n))); yard.querySelectorAll<SVGElement>(".horn").forEach((h) => { h.dataset["on"] = String(Number(h.dataset["i"]) < COUNT[n]!); }); }
slide.addEventListener("input", () => set(Number(slide.value))); slide.addEventListener("change", () => press.click()); set(3);
function blow(): void { for (let i = 0; i < COUNT[size]!; i++) for (const e of yard.querySelectorAll<SVGElement>(`[data-i="${i}"]`)) setTimeout(() => { e.classList.remove("blow"); void (e as unknown as SVGGraphicsElement).getBoundingClientRect(); e.classList.add("blow"); }, Math.max(0, i - 1) * 78 + 20); }

make("h2", main, "Everybody else's horn"); const others = make("div", main, "", "row");
const DRIVER: readonly (readonly [Driver, string])[] = [["courier", "Courier"], ["paper", "Paper boy"], ["sunday", "Sunday driver"], ["camper", "Camper"], ["milk", "Milk truck"], ["tailgater", "Tailgater"], ["bus", "School bus"], ["trailer", "Its back seats"], ["rig", "Big rig"], ["load", "Its trailer"], ["house", "House on a truck"], ["gloria", "Gloria"]];
for (const [who, name] of DRIVER) button(others, name, () => void play(honk({ who }))); button(others, "Everybody at once", () => void play("honk.everybody"), "wide");

make("h2", main, "A turn"); const whole = make("div", main, "", "row whole"); const turn = make("div", main, "", "turn");
const GROUPS: readonly (readonly [string, readonly (readonly [Sound, string])[]])[] = [
  ["Plan it", [["signal", "Turn signal"], ["card", "Pick up a card"], ["load.1", "Load, first"], ["load.2", "second"], ["load.3", "third"], ["wheel", "Put to the wheel"], ["undo", "Undo"], ["green", "Green light"], ["no", "Not there"], ["press", "A button"]]],
  ["Drive it", [["way.short", "Under way"], ["way.long", "farther"], ["turn.soft", "Turn"], ["turn.hard", "Hard turn"], ["brakes", "Brakes"], ["scrape", "Scrape"], ["tow", "Tow rope"], ["cone", "Traffic cone"], ["flare", "Road flare"]]],
  ["Hit things", [["hit.1", "A hit"], ["hit.2", "bigger"], ["hit.3", "biggest"], ["hurt.1", "You, hit"], ["hurt.2", "worse"], ["hurt.3", "worst"], ["bumper.holds", "Bumper holds"], ["bumper.falls", "Bumper falls off"], ["crash", "Crash"], ["wreck", "Wreck"]]],
  ["Afterwards", [["stamp", "Item done"], ["stamp.fail", "Failed"], ["coins.few", "Coins"], ["coins.many", "More coins"], ["repair", "Garage"], ["won", "Fight won"], ["lost", "Towed"]]],
];
for (const [name, list] of GROUPS) { const g = make("div", turn); make("h3", g, name); const r = make("div", g, "", "row"); for (const [id, says] of list) button(r, says, () => void play(id)); }

make("h2", main, "The places"); const places = make("div", main, "", "places");
const PLACES: readonly (readonly [string, string, readonly (readonly [Bed, string])[]])[] = [
  ["Side Streets, dawn", "#cbbcf0", [["streets", "The road"], ["streets.boss", "The School Bus"], ["gas.1", "Gas station"]]],
  ["The Freeway, noon", "#a9d3f5", [["freeway", "The road"], ["freeway.boss", "Wide Load"], ["gas.2", "Gas station"]]],
  ["The Coast Road, sunset", "#ffc2a3", [["coast", "The road"], ["coast.boss", "Gloria"], ["gas.3", "Gas station"]]],
  ["In between", "#f3e6c9", [["title", "Title"], ["map", "The map"]]],
];
const bedButtons = new Map<Bed, HTMLButtonElement>(); let now: Bed | null = null;
function put(id: Bed | null): void { now = now === id ? null : id; player.unlock(); player.setBed(now); show(); }
function show(): void { const b = player.probe(false).bed; for (const [id, e] of bedButtons) { e.classList.toggle("on", id === now); e.classList.toggle("waits", id === now && b?.playing !== true); } if (now !== null && b?.playing !== true) setTimeout(show, 120); }
for (const [name, colour, list] of PLACES) { const p = make("div", places, "", "place"); p.style.background = colour; make("b", p, name); for (const [id, says] of list) bedButtons.set(id, button(p, says, () => put(id))); }

// One whole turn, over whatever plays, to hear them against each other.
const TURN: readonly (readonly [number, Sound])[] = [[0, "card"], [500, "load.1"], [1000, "card"], [1350, "load.2"], [1850, "card"], [2200, "load.3"], [2700, "signal"], [3080, "signal"], [3460, "signal"], [3840, "signal"], [4300, "green"], [5000, "way.long"], [6000, "turn.hard"], [7300, "honk.4"], [7950, "hit.3"], [8500, "wreck"], [10900, "honk.courier"], [11200, "hurt.1"], [12000, "scrape"], [13300, "crash"], [14400, "bumper.falls"], [16800, "stamp"], [17600, "coins.many"], [19000, "won"]];
let turns = 0;
/** The player keeps to itself when a sound is ready; a turn begun before all of its sounds are would lose some. */
const drawn = player as unknown as { takesOf(id: string): Promise<unknown> };
button(whole, "Play a whole turn", async (b) => { const mine = ++turns; b.classList.add("on"); if (now === null) put("streets"); await play("press"); b.classList.add("waits"); await Promise.all(TURN.map(([, id]) => drawn.takesOf(id))); b.classList.remove("waits"); if (turns !== mine) return; const t0 = performance.now(); for (const [at, id] of TURN) { await wait(Math.max(0, at - (performance.now() - t0))); if (turns !== mine) return; void play(id); if (id === "honk.4") { set(4); blow(); } } await wait(3000); b.classList.remove("on"); }, "wide");
button(whole, "Quiet", () => { turns++; for (const e of whole.children) e.classList.remove("on", "waits"); player.skip(); if (now !== null) put(now); });
Object.assign(window, { player, play });
