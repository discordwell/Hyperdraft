"""read.py <log ...>: what each held board paid for closing now and after each turn more."""
import json
import sys

for f in sys.argv[1:]:
    print("==", f)
    for l in open(f):
        if not l.startswith("{"):
            if "real" in l or "rror" in l:
                print("  ", l.strip()[:300])
            continue
        o = json.loads(l)
        if "no" in o:
            print("BOARD", o["board"], o["s"], "never could:", o["no"], "hp", o["hp0"], "->", o["hp"])
        elif "canCloseOn" in o:
            c = o["closedNow"]
            print("BOARD", o["board"], o["s"], "day", o["day"], "start", o["start"]["hp"], "/", o["start"]["max"], "$", o["start"]["gold"], "| can close T", o["canCloseOn"], "|", c if c == "lost" else f"T{c['turn']} hp {c['hp']} gold {c['gold']} {c.get('way')}")
        elif "t" in o:
            p = o["ifClosed"]
            close = "cannot close" if not p else f"closing gives hp {p['hp']} gold {p['gold']}"
            print(f"  T{o['t']}: {close} | stays: hp {o['hp']} gold {o['gold']} | {o['foes']} | {o['room'][:70]} | {o['did'][:80]}")
        elif "held" in o:
            t = o["closedThen"]
            print("   held", o["held"], "then", t if t == "lost" else f"T{t['turn']} hp {t['hp']} gold {t['gold']}")
        else:
            print("  ", l.strip()[:300])
