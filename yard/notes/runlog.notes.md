# Run log, recorder and reading tool (BRIEF 5.13, 2026-12-06)

Branch `yard-ux`. The owner: "It can just be the game state: what's played, what happens on each turn, and what cards
they choose. Basically what are their options, what do they do, and what's the status? Think about how to represent it
in a smart way."

## Progress

- [x] format + replay in protocol, property test, refusal test (1099c555)
- [x] tally (footer summary)
- [x] recorder (generic) + client session + history + outbox + Settings + look-ups (0f4e3aaa, bdf2c3fc)
- [x] sim bots + text game + play:session write the format (0e242482)
- [x] tools server (POST /runlog) (0f4e3aaa), in `pnpm game`
- [x] reading tool: decisions, report, bot comparison, many logs (9ac5c44a)
- [x] converter from a save envelope (protocol `runLogFromSave`; `pnpm sim:runlog` reads saves directly)
- [x] wiki home page and Settings say what is recorded
- [ ] owner-runs: the folder was empty at 17:07, 19:20 and 19:40 (no run-*.json yet); see "Reading the owner's runs"
- [x] loops green: `pnpm game` (3103 tests), trace gate 101 items identical, `pnpm gfx` (373 frames, 721 pictures, 0
  failing; drawn 16/16), `pnpm gfx:input` (130/130); pushed

## What was built

| Piece | Where |
|---|---|
| Format, hash, replay, refusal, footer fold, recorder, builder from keys, save converter | `packages/protocol/src/runlog/` |
| Browser side: player id, history, outbox, sending, switch | `packages/client/src/shared/session/runlog.ts` |
| Recording in the session (commit, undo, look, abandon, page hidden, save) | `packages/client/src/shared/session/session.ts` |
| Look-ups | `packages/client/src/shared/app/looks.ts` (Peek, Tip report; the store: drawers, piles, enemies, steps, days off, places; wiki links) |
| Settings switch | `packages/client/src/run/Settings.tsx` RECORD RUNS (`Settings.record`, default on) |
| Build settings | `VITE_YARD_RUNLOG` (default `runlog`, beside the page; `off` sends nowhere), `VITE_YARD_COMMIT` (default `git rev-parse` + `-dirty`) in `vite.config.ts` |
| Sim | `pnpm sim:runs --runlog DIR`; `packages/sim/src/runlog.ts` (harness hook, overrides in the header's `variant`) |
| Text game | `pnpm play --runlog FILE [--who human\|NAME]`; `play:session` writes `runlog.jsonl` after each batch |
| Server | `node tools/play-server/serve.ts --dir <built client> --logs <folder> [--port 4840]`; handler `tools/play-server/handler.ts`; vite dev mounts it (`packages/client/.runlog/`) |
| Reader | `pnpm sim:runlog <files or folders> [--out DIR] [--bot SKILL\|none] [--fight-rollouts N] [--run-rollouts N] [--commit C]` |

### The format (JSON lines, one file per run)

```
{"t":"head","format":1,"game":"noir","build":{"commit":"0f4e3aaa","contentHash":"f5bb…","schema":10,"tuning":"8626…"},
 "setup":{"seed":3,"difficulty":"regular","coldOpen":"fulton_street_at_dawn","profile":{…}},"runId":"r-…","playerId":"p-…",
 "startedAt":"…","who":{"kind":"human"},"start":"<hash of newRun's state>","source":"live"}
{"t":"act","n":1,"key":"play:6","ms":4210,"look":["peek:c6","tip:Exposed"]}
{"t":"act","n":2,"key":"endTurn:3,9","ms":8800,"undo":["play:4"]}
… {"t":"act","n":50,"key":"…","hash":"<state hash after it>"} …
{"t":"end","n":612,"hash":"…","endedAt":"…","summary":{"result":"won","act":3,"day":12,"hp":34,"maxHp":70,"gold":120,
 "deck":["jab","haymaker+",…],"relics":[…],"cases":[{"case":…,"name":…,"tier":…,"act":1,"day":1,"how":"cracked","turns":3,
 "hpLost":2,"biggest":{"turn":1,"dealt":12}},…],"ended":{"screen":"over","act":3,"day":12,"case":null,"turn":null,"by":null}}}
```

Options, status and what happened are never stored: at action n they are core's `legalActions`, `observe` and the step's
events, rebuilt by `replayRunLog`. A log is ~25 KB for a 500-action run.

## Where the design changed, and why

1. **An undo and append-only chunks.** A chunk sent mid-turn could hold an action the player then took back. The
   recorder holds actions an undo could still take back (the session's undo stack) and sends only settled lines; a
   step that reveals anything (and so clears the undo stack) settles them. A sent line is never withdrawn.
2. **Idempotent by line, not only by chunk number.** The server (and the reader) keep the first header, the first
   action n and the first footer, and append the rest. A resent chunk, a beacon racing a POST, or a chunk re-cut after a
   reload (the outbox and the recorder's sent count are written in two steps) all change nothing. A lost chunk shows
   as a missing action number, never as a shorter run.
3. **Decision kinds read against the game.** The maintainer listed "a reward pick, a play, a spend, a discard, a
   target, a scry, a lead, a day off, a purchase". A target is part of a play (the option names the enemy and its HP);
   a lead and a day off are one decision, the board's day (follow, day off or walk the beat), so agreement by kind
   compares like with like; a discard is a card's hand choice (`hand`: Exhaust or put on top); a purchase is the
   Fence's (`fence`: buy, remove, leave). Kinds: play, spend, scry, hand, pick, relic, day, fence, study.
4. **Abandoned** is when a new run takes the save slot: the session (or, from the title, the saved slot's record) is
   finished as abandoned, kept in the history and sent. A save from another build is abandoned the same way when the
   next run starts; its state is read as plain JSON for the summary, and kept unfinished if that fails.
5. **Runs started before the recorder.** `Session.resume` of a save with no record rebuilds it from the journal's keys
   (source "save") and records live from there; `pnpm sim:runlog` reads a save file directly.
6. **The hash** is a pure 64-bit hash of canonical JSON (protocol `stateHash`): WebCrypto is async and Node's crypto is
   not in the browser. Not a security hash; it proves fidelity.
7. **A host with no endpoint** (404, 405, 501) is asked once a page; the queue waits (capped at 600 chunks; the history
   still holds every finished run). So shipping this client before the hosted site mounts the handler costs one failed
   request a page and nothing else.
8. **Test pages record nothing**: a page under `?hooks` has no box. The graphics loop's server answers POST runlog 204
   anyway, so a played run's POST is never a failed load in a spec.
9. **A sim run under overrides** names them in the header (`variant`), and the reader applies them before replaying.
10. **Rollouts start from the true state.** The player's choice and the bot's are each played on by the bot from the
    same true state; rule 129's keyed rolls make the pair differ only by the choice. It measures this run's future, not
    an expectation over hidden draws: rank by it, do not quote one row as a fact.

## The hosted site (for the maintainer; nothing deployed)

The client posts to `runlog` beside its page: on the shelf that is `POST /roguelike/four-dollars/runlog`. The FastAPI
server serves the build with `app.mount` (`src/server/roguelike.py mount_roguelikes`), which answers POST with 405, so
today the client asks once a page and keeps its queue. To take the logs, add a route for each game **before** its
mount (a Mount matches every method under its path), writing under a persistent folder (a volume in
docker-compose.prod.yml, say `runlogs/<game>/`). The contract is `tools/play-server/handler.ts`'s:

- body: one chunk, `{"runId", "chunk", "lines": [...]}`, any content type (sendBeacon sends text/plain), at most 1 MB
  (413 past it);
- `runId` must match `^[A-Za-z0-9-]{8,64}$` (it is the file name); each line's `t` is head, act (with an integer
  `n` >= 1 and a `key`) or end; a header must name the chunk's run (400 with the reason otherwise);
- append to `<folder>/<runId>.jsonl` each line whose identity (`head`, `act:<n>`, `end`) the file does not hold yet, one
  append at a time per run, starting on a new line when the file ends mid-line (a torn write); answer 200
  `{"ok": true, "appended": k}`. Read the whole body before answering 413, so the client gets the 413 and drops the
  chunk (a reset connection reads as offline, and the chunk would be sent again for ever).

A Python port, for `src/server/runlog.py`:

```python
import json, re, threading
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, Response

RUN_ID = re.compile(r"^[A-Za-z0-9-]{8,64}$")
_locks: dict[str, threading.Lock] = {}

def _ident(line: dict) -> str:
    return f"act:{line['n']}" if line.get("t") == "act" else str(line.get("t"))

def _ok_line(line, run_id: str) -> bool:
    if not isinstance(line, dict): return False
    t = line.get("t")
    if t == "act": return isinstance(line.get("n"), int) and line["n"] >= 1 and isinstance(line.get("key"), str)
    if t == "head": return line.get("runId") == run_id
    return t == "end"

def mount_runlog(app: FastAPI, url: str, folder: Path) -> None:
    @app.post(url, include_in_schema=False)
    async def runlog(request: Request):
        body = await request.body()
        if len(body) > 1 << 20: return Response(status_code=413)
        try: chunk = json.loads(body)
        except ValueError: return JSONResponse({"ok": False, "error": "the body is not JSON"}, 400)
        run_id = chunk.get("runId") if isinstance(chunk, dict) else None
        lines = chunk.get("lines") if isinstance(chunk, dict) else None
        if not isinstance(run_id, str) or not RUN_ID.match(run_id) or not isinstance(lines, list) or not all(_ok_line(l, run_id) for l in lines):
            return JSONResponse({"ok": False, "error": "not a run log chunk"}, 400)
        file = folder / f"{run_id}.jsonl"
        with _locks.setdefault(run_id, threading.Lock()):
            held, text = set(), file.read_text() if file.exists() else ""
            for raw in text.splitlines():
                try: held.add(_ident(json.loads(raw)))
                except (ValueError, KeyError): pass
            fresh = []
            for l in lines:
                if _ident(l) not in held: held.add(_ident(l)); fresh.append(l)
            folder.mkdir(parents=True, exist_ok=True)
            # After a torn line (a write cut short) the next line starts on its own, or it is glued on and lost.
            torn = "\n" if text and not text.endswith("\n") else ""
            if fresh:
                with file.open("a") as f: f.write(torn + "".join(json.dumps(l, separators=(",", ":")) + "\n" for l in fresh))
        return {"ok": True, "appended": len(fresh)}
```

and in `mount_roguelikes`, before `app.mount(url, …)`: `mount_runlog(app, f"{url}/runlog", RUNLOG_DIR / game.name)`.
Reading them: copy the folder down and `pnpm sim:runlog <folder>`. If the host serves Node instead, mount
`runlogHandler(folder)` from `tools/play-server/handler.ts` as it is.

## The local play copy

`pnpm client:build` (with `YARD_ART_OUT`), copy `packages/client/dist` where the owner plays from, then
`node tools/play-server/serve.ts --dir <that folder> --logs yard/playtests/owner-runs/logs --port 4840`. Every run the
owner plays lands there as it is played (at each case's end, each new day, the end, a hidden tab), and
`pnpm sim:runlog yard/playtests/owner-runs/logs` reads them.

## Reading the owner's runs

The owner-runs folder held no run-*.json at 17:07 or 19:20. When it does: `pnpm sim:runlog <owner-runs> --out
<owner-runs>` reads each save directly, converting it with the commit beside it (`<name>.commit` or BUILT-FROM.txt)
or `--commit 17a6f39b`. A save whose content hash this build does not have is refused, naming the commit; then read it
from a checkout of that commit in a scratch folder, with this branch's `packages/protocol/src/runlog` and
`packages/sim/src/runlog*.ts` copied in (the format is new at yard-ux).

17a6f39b (the owner's play build of 1204, BUILT-FROM.txt) is before the scry rule's rework (3169ccba, SCHEMA 10), so
this build refuses its saves by content hash: they need that scratch checkout. A run played on a build from yard-ux on
is recorded live and read here directly.

## Log

- 18:50 protocol/src/runlog: format, hash (64-bit, canonical JSON, pure), replay with refusals, tally, recorder, build.
  Random policy dies on day 1-2; the property test leans on plays (reaches day 10). Long runs: sim soak test (expert).
- 19:06 client: Session records (run mode + a RunLogBox); save carries `rec`; history/outbox in localStorage;
  Settings RECORD RUNS; looks via shared/app/looks.ts (Peek, Tip report; store: drawers, piles, inspect, day off, hub
  places; wiki links by a capture click listener). Hooks pages (`?hooks`) record nothing. gfx/serve.ts answers POST
  runlog 204 so a run's POST is never a failed load. vite dev mounts the handler (packages/client/.runlog/).
  Client suite 344/344.
- 19:08 sim --runlog, play --runlog, play:session runlog.jsonl. Recording costs ~2% of an expert run.
- 19:17 sim:runlog: a greedy bot compared with its own run agrees on every decision (the comparison is sound).
- 19:19 pnpm game green (357 s on a load of 21-45; 3103 tests). The manual is at its 12,000-word budget, so the
  recording note is on the wiki's home page instead.
- 19:36 Storage budgets: the history keeps at most 30 runs and 1.2 M characters, the outbox 0.4 M, oldest first out,
  so the save always fits in the browser's ~5 MB beside them (regression test). Look-ups between two actions capped at
  64, then one "more". Targeted tests green after both; pushed.

## The look's defects (notes/ux-look.md, 72755576), fixing

- [x] 1 RECORD RUNS off then on mid-run: server copy without its start
- [x] 2 reader skips a log whose header is past 4,000 characters
- [x] 4 reader all or nothing: a torn line refuses the run; a torn append glues the next line on
- [x] 5 between-fight costs are single playouts, no caveat
- [x] 6 time per decision not comparable (no speed, input, window; ms includes animation)
- [x] 7 abandoned runs count as losses in pick and build win rates
- [x] 8 a save's own record ignored by the reader (no times, undos, looks; in play reads ABANDONED)
- [x] 9 a body over 1 MB gets a reset, not 413
- [x] 10 look names: dayoff on a taken day, pile:deck, tooltip titles with live numbers
- [x] committed 6f0e9a76 (targeted tests green: protocol 18, sim runlog-read 10, client runlog 15 + client suite 351, play-server 5)
- [x] loops: pnpm game at 93b006c1 green (3112 tests, 1116 s, load ~300); at 66b25f4f 3112 of 3113, the one a
  5 s timeout in protocol/test/truth/properties.test.ts at load ~430 (6.3 s; alone it passes in 9 s of wall time),
  rerun with 4 workers: green (3113 tests, 929 s); trace gate 101 identical; pnpm gfx green (373 frames, 721 pictures, 0 failing; drawn 16/16;
  client unit tests); pnpm gfx:input green (131, the new 5K drag check among them)
- [x] pushed (origin/yard-ux)

### How each was fixed (6f0e9a76)

- 1: off holds the queue (nothing sent) and `Session.sendChunk` takes no lines unless `box.sending`; on again the next
  chunk starts at the last line sent. The flush race (a chunk queued as a flush ended waited for the next flush) is
  fixed in the same commit: `flushing` is let go inside the loop's last step, and a flush starts only with a queue.
- 2, 4: protocol `readRunLog`/`assembleLines` (lenient, problems named), `parseRunLog`/`assembleLog` strict on top. The
  reader uses the lenient one; LoadedLog/ReadRun carry `problems`; the report says "Read short: ..."; the CLI prints
  them. The handler adds a newline before appending after a torn line (and the Python port above does the same).
- 5: `compareRun(..., { futures })`: future k reseeds `run.seed` for both sides alike; cost = mean, `range` = low/high.
- 6: `RunLogAction.wait` (recorder `ready()`, called from Store.onSettle; first call after an action counts; an undo
  puts back the wait of the action before); header `client` {speed, input, width, height, dpr}. Own time = ms - wait.
  Older logs (no client) keep their times in the run report with a line saying they include the animation, and are
  left out of the corpus's time table.
- 7: corpus win rates over won + lost only; `unfinished` its own column; builds have `ended`.
- 8: `runLogFromSave` reads `rec` (replayed and checked against the saved state), `from: "record" | "journal"`.
- 9: readBody reads through past the limit, answers 413 with a reason.
- 10: back-out only for dayoff (askDayOff to another or null, goHub); PILES without deck; `tipLook` (numbers as #).
- Missing 1 (the owner's "what happens on each turn", the look's Partly): `pnpm sim:runlog` writes
  `<run id>.turns.md`, each action named as the text game names it and the game's own log of it (protocol narrate,
  turns numbered), by day and case, HP where it changed (sim `turnsReport`). Read on the look's logs:
  shots/ux-fix/runlog/report/ (the look's 4 runs and 4 broken logs: 7 read, the headerless run 4 refused with its
  reason, the torn, cut and lost ones read short and say why).
- In the real client (shots/ux-fix/switch.ts, no hooks, two builds served by tools/play-server): a run started with
  RECORD RUNS off, two turns ended, the page hidden, recording switched on in Settings, a turn more, hidden again.
  cc59b23a's server copy: action 3 alone, no header ("does not read: no header line, though it holds 1 actions").
  This branch: head, 1, 2, 3, reads whole, its header naming the client.
- Trace gate: 101 items, 0 differ (233 s, 4 workers).
