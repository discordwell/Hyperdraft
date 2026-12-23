def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
sub('yugioh.css',[
(".yg-court[data-turned] .yg-chain { animation: yg-aside .3s cubic-bezier(.3, 0, .3, 1); } /* it steps aside, for what it does to be seen */",
 ".yg-court[data-turned] .yg-chain { --edge: 121px; left: calc(100vw - 226px); animation: yg-aside .3s cubic-bezier(.3, 0, .3, 1); } /* it steps aside, over the piles, for what it does to be seen */\n.yg-court[data-turned] .yg-link { transform: translate(calc(var(--i) * -34px), calc(-50% - var(--i) * 40px)); }"),
("@keyframes yg-aside { from { left: 50%; margin-left: -105px; transform: scale(1.43); } }","@keyframes yg-aside { from { transform: translateX(calc(var(--edge) - 50vw)) scale(1.43); } }"),
(".yg[data-phone] .yg-chain { left: auto; right: 10px; top: 25%; width: 116px; }",".yg[data-phone] .yg-chain { --edge: 68px; left: auto; right: 10px; top: 25%; width: 116px; }"),
])
sub('Shards.tsx',[
("  const foot = footOf(node), tone","  const foot = footOf(body), tone"),
("  rays(footOf(node));","  rays(footOf(body));"),
("export function Shards() {\n  const { table } = usePlay<DuelBoard>(), given = useRef(false);\n  given.current = (table.beat as { what?: string } | null)?.what === 'tribute';\n","""const SPENT = 380;

/** A spell or trap that has done its work is not broken: it goes to the graveyard. */
function spend(copy: HTMLElement) {
  const side = copy.dataset.side, pile = document.querySelector(`.yg-pile[data-of=grave][data-side=${side}]`)?.getBoundingClientRect(), node = copy.cloneNode(true) as HTMLElement, r = copy.getBoundingClientRect();
  if (!pile?.width || !r.width) return;
  delete node.dataset.gone;
  copy.style.visibility = 'hidden';
  copy.after(node);
  node.animate([
    { translate: '0 0', scale: '1', opacity: 1, easing: 'cubic-bezier(.3, 0, .3, 1)' },
    { translate: `${pile.left + pile.width / 2 - r.left - r.width / 2}px ${pile.top + pile.height / 2 - r.top - r.height / 2}px`, scale: String(Math.min(1, pile.width / r.width)), opacity: 0.9 },
  ], { duration: SPENT, fill: 'forwards' });
  setTimeout(() => node.remove(), SPENT);
}

/** How what leaves the court goes: as the beat has it, or, after all of them, the used card itself. */
const goes = (what: string | undefined, node: HTMLElement) => (what === 'tribute' ? rise : !what && node.dataset.up !== undefined && node.classList.contains('yg-back') ? spend : fall)(node);

export function Shards() {
  const { table } = usePlay<DuelBoard>(), beat = useRef<string>();
  beat.current = (table.beat as { what?: string } | null)?.what;
"""),
("(given.current ? rise : fall)(node);","goes(beat.current, node);"),
])
