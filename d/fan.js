const S = async () => page.evaluate(async (i) => (await (await fetch('/api/table/' + i + '?since=999999')).json()).last, page.url().split('/').pop())
const T = size === 'phone' ? (p) => page.touchscreen.tap(p.x, p.y) : (p) => page.mouse.click(p.x, p.y)
const p = await loc('Mogg Fanatic'), out = [await S()]; await T(p); await wait(900); await shot('fan1' + size); await T(p); await wait(900); out.push('after second', await S()); await shot('fan2' + size); await T(p); await wait(900); await T(p); await wait(700); out.push('after fourth', await S())
const q = await loc('Pia and'); await T(q); await wait(900); await shot('fan3' + size); return out
