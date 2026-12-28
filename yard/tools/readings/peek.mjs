// Is a count stuck, or only slow? This stops a playing node process for a moment, says where its run stands (act, day, turn,
// foes with their health), and lets it go on. On the machine that plays: `kill -USR1 PID` of the child under yard/builds/,
// then `node yard/tools/readings/peek.mjs [PORT]`. Look twice: another turn or another seed means that it goes on.
// Node opens port 9229 for it, and a process deep in thought keeps that port until its turn is over; so where several play,
// start the count with NODE_OPTIONS=--inspect-port=95NN and give that port here.
const port = process.argv[2] ?? "9229";
const [{ webSocketDebuggerUrl }] = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const ws = new WebSocket(webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0;
const waits = new Map(), events = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id !== undefined) { waits.get(d.id)?.(d.result ?? d.error); waits.delete(d.id); }
  else events.get(d.method)?.(d.params);
};
const send = (method, params = {}) => new Promise((r) => { waits.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const once = (method) => new Promise((r) => events.set(method, r));
await send("Debugger.enable");
const stopped = once("Debugger.paused");
await send("Debugger.pause");
const { callFrames } = await stopped;
const look = `(() => { const out = {}; const see = (name, v) => { try {
  if (v && typeof v === "object") {
    const enc = v.enc ?? v.es?.enc ?? v.state?.enc, run = v.run ?? v.state?.run ?? v;
    if (enc && enc.turn !== undefined) out[name] = { seed: run?.seed, act: run?.act, day: run?.day, turn: enc.turn, def: enc.def ?? enc.id, foes: (enc.enemies ?? []).map((e) => (e.enemy ?? e.def ?? e.id) + " " + e.hp), hp: enc.player?.hp, energy: enc.player?.energy, hand: enc.piles?.hand?.length, played: enc.playsThisTurn ?? enc.plays, outcome: enc.outcome };
    else if (v.seed !== undefined && v.act !== undefined) out[name] = { seed: v.seed, act: v.act, day: v.day, relics: v.relics?.length };
  } else if (/seed|turn$|^act$|depth|plays|steps|count/i.test(name) && typeof v !== "function") out[name] = v;
} catch {} }; NAMES; return JSON.stringify(out); })()`;
for (const f of callFrames.slice(0, 60)) {
  const names = new Set();
  for (const s of f.scopeChain) {
    if (s.type !== "local" && s.type !== "block" && s.type !== "closure") continue;
    const { result } = await send("Runtime.getProperties", { objectId: s.object.objectId, ownProperties: true });
    for (const p of result ?? []) names.add(p.name);
  }
  const calls = [...names].filter((n) => /^[A-Za-z_$][\w$]*$/.test(n) && n !== "this" && n !== "arguments").map((n) => `try { see(${JSON.stringify(n)}, ${n}); } catch {}`).join(" ");
  const { result } = await send("Debugger.evaluateOnCallFrame", { callFrameId: f.callFrameId, expression: look.replace("NAMES", () => calls), returnByValue: true });
  const said = String(result?.value ?? "");
  console.log(f.functionName || "(anonymous)", (f.url ?? "").split("/").slice(-2).join("/") + ":" + (f.location.lineNumber + 1), said === "{}" ? "" : said.slice(0, 420));
}
await send("Debugger.resume");
await send("Debugger.disable");
await send("Runtime.evaluate", { expression: "setTimeout(() => process.getBuiltinModule('node:inspector').close(), 200)" });
ws.close();
