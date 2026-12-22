"""net.py HIDDEN PASSES OUT FILES : fit P(seat 0 wins) on sparse facts of both seats. x = [facts mine] ++ [F + facts theirs], seen from the mover"""
import sys, json, math, random, time
H, passes, out, files = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3], sys.argv[4:]
rows = []
for f in files:
    for line in open(f):
        if not line.endswith("\n"): continue
        w, a, b, turns = json.loads(line)
        held = random.Random(line[:80] + str(len(line))).random() < .1
        for mover, f0, f1, p in turns:
            mine, theirs = (f0, f1) if mover == 0 else (f1, f0)
            rows.append((held, mine, theirs, 1.0 if w == mover else 0.0, p if mover == 0 else 1 - p))
F = 1 + max(max(max(r[1]), max(r[2])) for r in rows)
test = [r for r in rows if r[0]]; train = [r for r in rows if not r[0]]
print(len(train), "train", len(test), "test", F, "facts", flush=True)
def ll(p, y): return -math.log(max(1e-6, p if y else 1 - p))
print("old value: loss %.4f brier %.4f" % (sum(ll(r[4], r[3]) for r in test) / len(test), sum((r[4] - r[3]) ** 2 for r in test) / len(test)))
rng = random.Random(3)
U = [0.0] * (2 * F); UG = [1e-3] * (2 * F)
K = max(H, 1)
W = [[rng.gauss(0, .05) for _ in range(K)] for _ in range(2 * F)]; WG = [[1e-2] * K for _ in range(2 * F)]
V = [rng.gauss(0, .3) for _ in range(K)]; VG = [1e-2] * K
def forward(xs):
    z = 0.0; h = [0.0] * K
    for i in xs: z += U[i]
    if H:
        for i in xs:
            w = W[i]
            for k in range(K): h[k] += w[k]
        for k in range(K):
            h[k] = math.tanh(h[k]); z += V[k] * h[k]
    return z, h
def sig(z): return 1 / (1 + math.exp(-max(-20, min(20, z))))
L2 = 1e-6
for n in range(passes):
    rng.shuffle(train); t0 = time.time(); rate = .03 / (1 + n)
    for _, mine, theirs, y, _ in train:
        xs = mine + [F + i for i in theirs]
        z, h = forward(xs); d = sig(z) - y
        if H:
            back = [d * V[k] * (1 - h[k] * h[k]) for k in range(K)]
            for k in range(K):
                g = d * h[k]; VG[k] += g * g; V[k] -= rate * g / math.sqrt(VG[k])
        for i in xs:
            g = d + L2 * U[i]; UG[i] += g * g; U[i] -= rate * g / math.sqrt(UG[i])
            if H:
                w, wg = W[i], WG[i]
                for k in range(K):
                    g = back[k]; wg[k] += g * g; w[k] -= rate * g / math.sqrt(wg[k])
    s = b = 0.0
    for _, mine, theirs, y, _ in test:
        p = sig(forward(mine + [F + i for i in theirs])[0]); s += ll(p, y); b += (p - y) ** 2
    print("pass %d: loss %.4f brier %.4f (%.0f s)" % (n + 1, s / len(test), b / len(test), time.time() - t0), flush=True)
    json.dump({"F": F, "H": H, "U": U, "W": W if H else [], "V": V}, open(out, "w"))
