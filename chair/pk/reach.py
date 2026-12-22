"""Plays over the wire until blocks can be declared with something else to do beside them."""
import json, sys, time, urllib.request, urllib.error, collections
B = "http://127.0.0.1:%s/api/table" % sys.argv[1]
def call(p, body=None):
    r = urllib.request.Request(B + p, data=None if body is None else json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    try: return json.load(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e: return {"error": e.code, "text": e.read().decode()[:300]}
end = time.time() + 80
for seed in range(int(sys.argv[2]), 99):
    m = call("", dict(game="mtg", level="regular", seed=seed, deck=sys.argv[3], foe_deck=sys.argv[4])); i = m["id"]; odd = collections.Counter(); cast = 0
    while time.time() < end:
        s = call(f"/{i}?since=999999")
        if s["over"]: break
        if s["turn"] != "you": time.sleep(.15); continue
        ms = [x for x in s["moves"] if not x.get("why_not")]; ks = collections.Counter(x["kind"] for x in ms)
        if ks["guard"] and any(x["kind"] in ("cast", "use", "ability", "activate") for x in ms):
            print("AT", i, seed, dict(ks), s["ask"], [x["label"] for x in ms]); sys.exit()
        odd.update(ks)
        if ks['guard']: print('  blocks', i, s['last'], {k: v for k, v in ks.items() if k != 'stop'}, [x['label'] + ': ' + x['why_not'] for x in s['moves'] if x.get('why_not')][:6])
        def rank(x):
            k = x["kind"]
            return 20 if k in ("hold", "stop", "guard", "unguard") else 5 if k == "block" else 9 if k in ("attack", "drop") else 8 if k in ("pass", "end", "done", "keep") else 1 if "land" in k else 2 if k == "play" else (3 if cast < 2 else 12) if k == "cast" and not x["targets"] else 13 if k in ("mana", "tap", "act") else 6 if k in ("choose", "pick") else 12
        b = min(ms, key=rank); cast += b["kind"] == "cast"; r = call(f"/{i}/move", dict(move=b["id"], at=s["last"]))
        if "error" in r: print("refused", r)
    print(i, seed, "no", dict(odd))
    if time.time() > end: break
