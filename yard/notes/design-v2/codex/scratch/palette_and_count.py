from PIL import Image, ImageFont, ImageDraw
from pathlib import Path
import json
import numpy as np

p=Path("yard/notes/design-v2/codex/scratch")
out=Path("art-runs/yard-noir/review/ui-v2/codex")
primary=("turn1","elite-three","bystander-arrival","encounter-comparison")
buckets=("red","orange","yellow","green","cyan","blue","purple")
pooled={0.50:np.zeros(len(buckets),dtype=np.int64),0.35:np.zeros(len(buckets),dtype=np.int64)}
masked_total=0
colors={}
for name in primary:
    photo=Image.open(out/f"{name}-1440x900.png").convert("RGB")
    mask=np.asarray(Image.open(p/f"{name}-mask.png").convert("RGB"))
    keep=np.min(mask,axis=2)>245
    masked_total+=int(np.sum(keep))
    hsv=np.asarray(photo.convert("HSV"),dtype=float)[keep,:]
    h=hsv[:,0]*360/255
    s=hsv[:,1]/255
    v=hsv[:,2]/255
    bins=np.digitize(np.where(h>=345,0,h),[15,45,70,170,195,270])
    for cutoff in pooled:
        good=(s>=cutoff)&(v>=.17)
        counts=np.bincount(bins[good],minlength=len(buckets))
        pooled[cutoff]+=counts
        colors.setdefault(name,{})[cutoff]=counts.tolist()
        print(name, "mask", int(keep.sum()), "cutoff",cutoff, "sat",int(counts.sum()),list(np.round(counts*100/counts.sum(),2)))
for cutoff, counts in pooled.items():
    print("pooled", masked_total, "cutoff",cutoff, "sat",int(counts.sum()),list(np.round(counts*100/counts.sum(),2)))
print("bucket order:",buckets)
(p/"palette-results.json").write_text(json.dumps(dict(labels=buckets, results=colors, totals={s:v.tolist() for s,v in pooled.items()}, maskPixels=masked_total),indent=2))

pairs=(
    ("encounter","encounter-comparison"),
    ("encounter-big-sal","restyle-big-sal"),
    ("encounter-boss","restyle-boss"),
    ("encounter-rain","restyle-rain"),
    ("encounter-crowded","restyle-crowded"),
)
def node_count(file):
    return sum(n["words"] for n in json.loads(file.read_text()) if not n["rules"])
for old,new in pairs:
    for dims in ("1440x900","1024x768"):
        old_path=p/f"baseline-{old}-{dims}.text.json"
        new_path=(out if new=="encounter-comparison" and dims.startswith("1440") and (out/f"{new}-{dims}.text.json").exists() else p)/f"{new}-{dims}.text.json"
        print(old,dims,node_count(old_path),node_count(new_path))

original=Image.open("yard/packages/client/shots/skin-b/B-encounter-1440x900.png").convert("RGB")
restyle=Image.open(out/"encounter-comparison-1440x900.png").convert("RGB")
gap, top = 16, 38
canvas=Image.new("RGB",(original.width+gap+restyle.width,original.height+top),"#253140")
canvas.paste(original,(0,top))
canvas.paste(restyle,(original.width+gap,top))
d=ImageDraw.Draw(canvas)
f=ImageFont.load_default(size=20)
d.text((18,7),"TODAY",font=f,fill="#F3ECDA")
d.text((original.width+gap+18,7),"DESIGN",font=f,fill="#F2D03C")
canvas.save(out/"encounter-side-by-side.png")
