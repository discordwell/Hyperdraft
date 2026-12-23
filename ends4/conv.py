import sys,json,pathlib; sys.path.insert(0,'/tmp/ends4/r')
import compose
out=pathlib.Path('~/wt/bounds-3/frontend/src/table/games/finance/letters'); out.mkdir(exist_ok=True); wide={}; total=0
from PIL import Image
for raw in sorted(pathlib.Path('/tmp/ends4/all').glob('*.raw')):
    name=raw.stem if raw.stem.startswith('blue-') else 'gold-'+raw.stem
    im=compose.pics(str(raw))[0]; im.save(out/f'{name}.webp',quality=82,method=6,alpha_quality=88); wide[name[5:]]=round(im.width/im.height,3); total+=(out/f'{name}.webp').stat().st_size
(out/'wide.json').write_text(json.dumps(wide,sort_keys=True)+'\n'); print(len(wide),total)
sh=Image.new('RGB',(13*150,4*180),(150,170,210))
for i,f in enumerate(sorted(out.glob('*.webp'))):
    im=Image.open(f); im=im.resize((int(im.width*170/im.height),170)); sh.paste(im,((i%13)*150,(i//13)*180),im)
sh.save('/tmp/ends4/sheet.jpg')
