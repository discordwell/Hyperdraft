from PIL import Image
im=Image.open('~/wt/bounds-3/frontend/src/table/games/finance/art/street-desk0.webp').convert('RGBA').resize((1728,934))
for row,(b,word) in enumerate([('','YOU WON'),('blue-','YOU LOS')]):
    x=250
    for c in word:
        if c==' ': x+=70; continue
        l=Image.open(f'/tmp/ends4/tw/{b}{c}.webp').convert('RGBA'); im.alpha_composite(l,(x,130+row*300)); x+=l.width+8
im.convert('RGB').save('/tmp/ends4/try.jpg',quality=85)
