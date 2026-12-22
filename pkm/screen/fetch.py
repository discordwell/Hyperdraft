import json,urllib.request,concurrent.futures as f,os
p=json.load(open('/tmp/pkm/screen/printings.json'))
os.makedirs('/tmp/pkm/screen/scans',exist_ok=True)
def get(kv):
    n,i=kv; o=f'/tmp/pkm/screen/scans/{i}.webp'
    if os.path.exists(o): return
    try:
        d=urllib.request.urlopen(f'http://127.0.0.1:8281/api/pic/pokemon/{i}?w=640',timeout=60).read(); open(o,'wb').write(d)
    except Exception as e: print(n,i,e)
with f.ThreadPoolExecutor(4) as ex: list(ex.map(get,p.items()))
print(len(os.listdir('/tmp/pkm/screen/scans')))
