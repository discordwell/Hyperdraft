t=open('Dealt.tsx').read()
a=t.index("export function Dealt()")
t=t[:a]+"""export function Dealt() {
  const { table } = usePlay<DuelBoard>();
  useLayoutEffect(() => {
    const court = document.querySelector<HTMLElement>('.yg-court');
    if (!court || table.step?.n !== 0 || table.coming || still() || typeof court.animate !== 'function') return;
    let frame = 0;
    const covered = () => !!document.querySelector('.t-intro');
    const begin = () => {
      frame = requestAnimationFrame(() => { // everything has its place by then
        deal();
        delete court.dataset.deals;
      });
    };
    const watch = new MutationObserver(() => {
      if (covered()) return;
      watch.disconnect();
      begin();
    });
    court.dataset.deals = '';
    if (covered()) watch.observe(document.body, { childList: true, subtree: true }); // the first pages lie over it
    else begin();
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      delete court.dataset.deals;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
"""
open('Dealt.tsx','w').write(t)
p='yugioh.css'; t=open(p).read()
t=t.replace("/* ---- a turn begins */","/* ---- a turn begins */\n.yg-court[data-deals] :is(.t-hand-card, .yg-theirs-card) { opacity: 0; }",1)
open(p,'w').write(t)
