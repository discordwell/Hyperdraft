import json
import re

R = """cats-1 y
cats-2 y
cats-3 n h y
cats-4 y n n h n n
cats-5 n y n n
cats-6 n n n n n h
cats-7 y n n n
cats-8 h h h
cats-9 n
cats-10 n n y n n
cats-11 n n n
cats-12 n h h h n
cats-13 n n n y n n
cats-14 y n y n
yugioh-1 y
yugioh-2 n
yugioh-3 y
yugioh-4 n n y y
yugioh-5 n n n y y
yugioh-6 y n y n y n
yugioh-7 n n
yugioh-8 n
yugioh-9 n y n
yugioh-10 n y n n
yugioh-11 n n
yugioh-12 n y n n n n
yugioh-13 n
yugioh-14 n n n n y
pokemon-1 y y n
pokemon-2 y n n
pokemon-3 y
pokemon-4 y h n y
pokemon-5 n n y n n
pokemon-6 h y y n y
pokemon-7 n n h n n
pokemon-8 y y
pokemon-9 n n h y n h
pokemon-10 n h y
pokemon-11 y y h n n
pokemon-12 y h n h
pokemon-13 n n n n
pokemon-14 n y n y
finance-1 y
finance-2 y
finance-3 h h n y n
finance-4 y n n y n n
finance-5 n n n
finance-6 n h n y
finance-7 n y
finance-8
finance-9 n
finance-10 y h h y
finance-11 n n n
finance-12 y
finance-13 y n n h n h
finance-14 n y n n
clankers-1
clankers-2 y
clankers-3 h n n h n n
clankers-4 y
clankers-5 n n n y n n
clankers-6 y n n
clankers-7 n
clankers-8 n n n h n
clankers-9 n n
clankers-10 y n n n n n
clankers-11 y y y
clankers-12 h y y
clankers-13 n h h n y
clankers-14 y n y n
depths-1 y n
depths-2 n n n n n h
depths-3 h
depths-4 y n y
depths-5 n n n n h
depths-6 n
depths-7 n n n n
depths-8 n n n h y
depths-9 n
depths-10 y n y n n
depths-11 h y
depths-12 n
depths-13 y n h
depths-14 n n h n"""

D = "~/lab/ask14/held2/"
WORD = dict(y="yes", h="half", n="no")
out = {}
for line in R.split("\n"):
    parts = line.split()
    out[parts[0]] = [WORD[p] for p in parts[1:]]

count = {}
for line in open(D + "judge-b.txt"):
    if line.startswith("## "):
        k = line[3:].strip()
        count[k] = 0
    elif re.match(r"  \[\d+\] ", line):
        count[k] += 1

assert list(count) == list(out), set(count) ^ set(out)
bad = [(k, count[k], len(out[k])) for k in count if count[k] != len(out[k])]
assert not bad, bad
with open(D + "judged-b.json", "w") as f:
    json.dump(out, f, indent=1)
print(len(json.load(open(D + "judged-b.json"))), sum(count.values()))
