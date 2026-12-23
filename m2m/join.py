import sys; from PIL import Image
out, h, *f = sys.argv[1:]; im = [Image.open(x).convert("RGB") for x in f]; im = [i.resize((round(i.width * int(h) / i.height), int(h))) for i in im]
o = Image.new("RGB", (sum(i.width + 8 for i in im), int(h))); x = 0
for i in im: o.paste(i, (x, 0)); x += i.width + 8
o.save(out)
