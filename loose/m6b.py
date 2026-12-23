p='magic/magic.css'; s=open(p).read()
a=s.index("/* On the line between the two sides, where it covers nothing"); b=s.index("[data-busy] :is(.mx-asked, .ty-offer)")
s=s[:a]+"""/* At the hand's side, over the buttons, where the first hand is kept too: nobody stands there, and nobody walks home over it. */
.mx-asked { right: 14px; bottom: 154px; z-index: 13; display: flex; align-items: center; gap: 14px; max-width: 344px; padding: 9px 16px 10px 10px; border-radius: 14px; background: var(--mx-paper); box-shadow: 0 10px 34px rgb(20 14 30 / .35); animation: mx-asks .26s cubic-bezier(.2, .9, .3, 1.2) backwards; }
@keyframes mx-asks { from { opacity: 0; transform: translateX(40px); } }
"""+s[b:]
s=s.replace("""@media (min-width: 701px) { .mx-asked:not(.mx-ends, [data-kind=mulligan]) > div { display: flex; align-items: center; gap: 4px 16px; } .mx-asked:not([data-kind=mulligan]) .mx-answers { margin-top: 0; } }
""","")
s=s.replace("""@media (min-width: 701px) { .mx-ends { left: calc(100% - 210px); } }
.mx-ends { flex-direction: column; width: max-content; padding: 14px 16px; }""",""".mx-ends { flex-direction: column; width: max-content; max-width: none; padding: 14px 16px; }""")
s=s.replace(".mx-ends:has(.mx-seen) { left: auto; right: 14px; transform: none; } .mx-seen","  .mx-seen".strip())
s=s.replace("""  .mx-asked { width: max-content; } .mx-asked[data-kind=mulligan] { width: min(94cqw, 380px); }""","""  .mx-asked { left: 50%; right: auto; bottom: 88px; width: max-content; max-width: 94cqw; transform: translateX(-50%); } @keyframes mx-asks { from { opacity: 0; } } .mx-asked[data-kind=mulligan] { width: min(94cqw, 380px); }""")
s=s.replace(""" .mx .mx-asked:not([data-kind=mulligan]) { translate: none; bottom: 88px; }""","")
s=s.replace("""  .mx-ends:has(.mx-seen) { right: 50%; transform: translateX(50%); padding: 10px 12px; gap: 8px; } .mx-seen""","""  .mx-ends:has(.mx-seen) { padding: 10px 12px; gap: 8px; } .mx-seen""")
open(p,'w').write(s)
