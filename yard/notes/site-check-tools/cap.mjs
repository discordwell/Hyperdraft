// The disk cap and the free-space floor, probed: one new run, and one chunk for a run the store already holds (any
// run id on the volume, such as one attack.mjs stored). Restart the runlog service with RUNLOG_MAX_BYTES or
// RUNLOG_FREE_FLOOR set, then:
//   node cap.mjs <label> <held run id>
const ROUTE = `${process.env.SITE ?? "http://127.0.0.1:8130"}/roguelike/four-dollars/runlog`;
const h = (runId) => ({ t: "head", format: 1, game: "noir", build: { commit: "deadbeef", contentHash: "ffff", schema: 1, tuning: null }, setup: { seed: 1, difficulty: "regular", coldOpen: "x" }, runId, playerId: "p-cap-0000000001", startedAt: null, who: { kind: "human" }, start: "s0", source: "live" });
const post = async (body, xff) => { const r = await fetch(ROUTE, { method: "POST", body: JSON.stringify(body), headers: { "x-forwarded-for": xff } }); return `${r.status} ${await r.text()}`; };
const tag = process.argv[2];
const fresh = `r-cap-new-${Date.now()}`;
console.log(`${tag}: a new run ->`, await post({ runId: fresh, chunk: 0, lines: [h(fresh)] }, "198.51.100.60").catch((e) => e.message));
// A run already held goes on to its own cap.
console.log(`${tag}: a held run's next chunk ->`, await post({ runId: process.argv[3], chunk: 1, lines: [{ t: "act", n: 40 + Math.floor(Math.random()*1000), key: "x", ms: 1 }] }, "198.51.100.61"));
