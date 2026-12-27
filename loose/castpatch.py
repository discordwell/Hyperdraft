p='~/lab/critic9/c-tools/hand.mjs'; s=open(p).read()
s=s.replace("H.move = (x, y","""// every picture the browser draws, 864 wide, while `act` runs and for `ms` after it (or until `until()`)
let cdp; H.cast = async (name, act, ms = 3000, until) => { const d = `${dir()}/f-${name}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); cdp ??= await page.context().newCDPSession(page); let i = 0, t0 = 0; const last = []
  const on = ({ data, metadata, sessionId }) => { const t = Math.round(metadata.timestamp * 1000); t0 ||= t; writeFileSync(`${d}/${String(i++).padStart(3, '0')}_${String(t - t0).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) }
  cdp.on('Page.screencastFrame', on); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 1000, maxHeight: 560, everyNthFrame: 1 }); await act(); const b = Date.now(); while (Date.now() - b < ms) { if (until && Date.now() - b > 900 && await until()) break; await wait(200) }
  await cdp.send('Page.stopScreencast'); cdp.off('Page.screencastFrame', on); return `${i} pictures in ${Date.now() - b} ms: f-${name}` }
H.mineNow = async () => { const s = await H.now(); return s.over || (s.turn === 'you' && !(await H.watching())) }
H.move = (x, y""",1)
s=s.replace("import { mkdirSync, readFileSync, readdirSync }","import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync }")
open(p,'w').write(s)
p='~/lab/critic9/c-tools/sheet.py'; s=open(p).read()
s=s.replace("ims=[]\nlast=None","step=int(sys.argv[7]) if len(sys.argv)>7 else 0\nif step:\n    k=[];t=-10**9\n    for x in fs:\n        if int(x[-9:-4])-t>=step: k.append(x); t=int(x[-9:-4])\n    fs=k\nims=[]")
s=s.replace("# sheet.py <game> <film> [cols=4] [width=480] [x0,y0,x1,y1] [from-to]","# sheet.py <game> <film> [cols=4] [width=480] [x0,y0,x1,y1|-] [from-to] [at least so many ms apart]")
open(p,'w').write(s)
