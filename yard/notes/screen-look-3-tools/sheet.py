# Contact sheets of a play's stills: 3 by 3 at a third of 1440 each, labelled by name.
import sys, glob, os
from PIL import Image, ImageDraw
SH = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages/client/shots/v2/look3/"
OUT = "/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/sheets/"
os.makedirs(OUT, exist_ok=True)
tag = sys.argv[1]
pat = sys.argv[2] if len(sys.argv) > 2 else ""
files = sorted(f for f in glob.glob(f"{SH}{tag}-*.png") if pat in f)
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
cw = 1440 // cols
for k in range(0, len(files), cols * cols):
    chunk = files[k:k + cols * cols]
    ims = [Image.open(f).convert("RGB") for f in chunk]
    ch = int(cw * ims[0].height / ims[0].width)
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new("RGB", (cw * cols, (ch + 14) * rows), "white")
    d = ImageDraw.Draw(sheet)
    for i, (f, im) in enumerate(zip(chunk, ims)):
        x, y = (i % cols) * cw, (i // cols) * (ch + 14)
        sheet.paste(im.resize((cw, ch), Image.LANCZOS), (x, y + 14))
        d.text((x + 3, y + 1), os.path.basename(f)[:-4], fill="black")
    p = f"{OUT}{tag}{pat}-{k // (cols*cols)}.png"
    sheet.save(p)
    print(p)
