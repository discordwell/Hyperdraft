"""lay.py PICTURES LIST FOLDER: lays the chosen story pictures of a game into a new folder for one reader (PAPER.md).

PICTURES: the folder story.sh filled. LIST: one line a picture, "NAME | when it is seen"; "-" in place of NAME opens a new part
("- | another run, ..."). Writes FOLDER/{without-words,with-words}/NN.jpg and FOLDER/when.txt. A folder that is there already is not written over.
"""
import os
import shutil
import sys

if len(sys.argv) != 4:
    sys.exit(__doc__)
src, lst, out = sys.argv[1:]
rows = [[x.strip() for x in line.split("|", 1)] for line in open(lst) if line.strip()]
gone = [name for name, _ in rows if name != "-" and not (os.path.exists(f"{src}/{name}.jpg") and os.path.exists(f"{src}/{name}-p.jpg"))]
if gone:
    sys.exit(f"not there: {gone}")
if os.path.exists(out):
    sys.exit(f"{out} is there already: name a new folder")
for d in ("with-words", "without-words"):
    os.makedirs(f"{out}/{d}")
n, when = 0, []
for name, what in rows:
    if name == "-":
        when.append(f"\n{what}")
        continue
    n += 1
    shutil.copy(f"{src}/{name}.jpg", f"{out}/with-words/{n:02d}.jpg")
    shutil.copy(f"{src}/{name}-p.jpg", f"{out}/without-words/{n:02d}.jpg")
    when.append(f"{n:02d}  {what}")
with open(f"{out}/when.txt", "w") as f:
    f.write("\n".join(when).strip() + "\n")
print(f"{n} pictures in {out}")
