from PIL import Image
o='~/lab/small14/out/'; im=Image.new('RGB',(1600,844))
for i in range(4): im.paste(Image.open(f'{o}dheld-phone-{i}.png').convert('RGB'),(400*i,0))
im.save(o+'dheld-phone.jpg',quality=85)
