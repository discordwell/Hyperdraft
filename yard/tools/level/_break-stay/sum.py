"""sum.py DIR: per case and setting, how many searched fights gained by waiting, how much, and which."""
import glob, os, re, sys
from collections import defaultdict

rows = defaultdict(list)
for f in sorted(glob.glob(os.path.join(sys.argv[1], "*.txt"))):
    text = open(f).read()
    head = re.search(r"^## (\S+) (\S+) (\S+) deal (\d+) came with hp (\d+) \$(\d+)", text, re.M)
    if not head:
        rows[("BROKEN", "")].append((os.path.basename(f), 0, 0, 0, None, "")); continue
    case, ref, diff, deal, hp, gold = head.groups()
    at = re.search(r"closable on turn (\d+) at hp (\d+)", text)
    now = re.search(r"now, most health: hp (\d+)/(\d+) \$(\d+) cards (-?\d+) (\S+)", text)
    if not at or not now:
        rows[(case, diff)].append((f"{ref} deal {deal}", None, None, None, None, "never closable")); continue
    gains = re.findall(r"(\d) later, most health << (.*?): hp (\d+)", text)
    rows[(case, diff)].append((f"{ref} deal {deal} came {hp}", int(at.group(1)), int(at.group(2)), int(now.group(1)), gains, "other offers" if "other cards are offered" in text else ""))
for (case, diff), rs in sorted(rows.items()):
    played = [r for r in rs if r[1] is not None]
    won = [r for r in played if r[4]]
    print(f"{case} {diff}: {len(rs)} fights, {len(played)} came to where they could be closed, {len(won)} gained by waiting, offers differ in {sum(r[5] == 'other offers' for r in played)}")
    for r in won:
        print(f"    {r[0]}: could close T{r[1]} at {r[2]}, closing leaves {r[3]}; " + "; ".join(f"{k} later {what}" for k, what, _ in r[4]))
