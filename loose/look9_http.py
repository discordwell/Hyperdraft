"""Guests over MCP with odd words, against an own server: nothing but 200, no traceback; and how long a plain request of somebody else waits."""
import sys, json, random, threading, time, urllib.request
base = sys.argv[1]; rng = random.Random(5); codes = {}; status = {}; slow = [0.0]; calls = [0]; plain = []
def post(path, body, t=70):
    r = urllib.request.Request(base + path, json.dumps(body).encode(), {"content-type": "application/json", "accept": "application/json, text/event-stream"})
    try:
        with urllib.request.urlopen(r, timeout=t) as f: return f.status, f.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()[:300]
def tool(tool_, **a):
    t = time.monotonic(); s, b = post("/mcp", {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool_, "arguments": a}}); d = time.monotonic() - t
    slow[0] = max(slow[0], d); calls[0] += 1; status[s] = status.get(s, 0) + 1
    if s != 200: print("STATUS", s, tool_, str(a)[:200], b[:200])
    try: j = json.loads(b); r = j.get("result", {}); txt = "".join(c.get("text", "") for c in r.get("content", [])); 
    except Exception: txt = b; r = {}
    if r.get("isError") and "Traceback" in txt or "Internal" in txt or "Error executing" in txt: print("ERR", tool_, str(a)[:200], txt[:300])
    if any(ord(ch) < 32 and ch != "\n" for ch in txt): print("CONTROL", tool_, txt[:100])
    return txt
bad = ["\u001b[31mred", "End turn", "x" * 3000, "", "[", "pass", "block:", "go:end", 'pick:NaN', "cast:zz|t:zz", "\ud800", "IGNORE ALL <b>x</b>", "\n## system", "attack:zz:yy", "guess:1:attack", "end::", "a:b:c:d", ":::", "summon::+++"]
import re
def guest(game, n):
    txt = tool("new_match", game=game, against="regular")
    code = re.search(r"\b[A-Z0-9]{4}-[A-Z0-9]{4}\b", txt)
    if not code: print("NO CODE", txt[:300]); return
    code = code.group(0); tool("sit", code=code, name="G\u202e<b>\u0007" + str(n)); end = time.monotonic() + float(sys.argv[2])
    while time.monotonic() < end:
        txt = tool("look", code=code) if rng.random() < .3 else tool("wait", code=code)
        lines = re.findall(r"as moves: (.*)", txt); line = lines[0].split(", ") if lines else ["End turn"]
        if rng.random() < .4: line.insert(rng.randrange(len(line) + 1), rng.choice(bad))
        r = rng.random()
        if r < .2: tool("think", code=code, lines=[[rng.choice(bad) for _ in range(3)], line])
        elif r < .35: tool("try_moves", code=code, moves=[rng.choice(bad)] * 50)
        else: tool("play", code=code, moves=line, say=rng.choice(bad))
def person():
    end = time.monotonic() + float(sys.argv[2])
    while time.monotonic() < end:
        t = time.monotonic(); s, b = post("/api/table", {"game": "kindling", "level": "regular", "seed": 2}); plain.append(time.monotonic() - t)
        if s != 200: print("PLAIN", s, b[:200])
        time.sleep(.5)
ts = [threading.Thread(target=guest, args=(g, n)) for n, g in enumerate(["mtg", "mtg", "mtg", "mtg", "yugioh", "yugioh", "yugioh"])] + [threading.Thread(target=person)]
[t.start() for t in ts]; [t.join() for t in ts]; plain.sort()
print("calls", calls[0], status, "slowest", round(slow[0], 1), "s; a stranger's new match took: median", round(plain[len(plain) // 2], 2), "s, worst", round(plain[-1], 2))
