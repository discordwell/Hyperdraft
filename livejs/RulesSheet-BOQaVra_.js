const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/DraftWiki-D7HDDQQ7.js","assets/vendor-react-DpIfDvtm.js","assets/index-OEE0WNsZ.js","assets/index-Eu0fjCI_.css","assets/modes-D_WMu6rg.js","assets/LoadGame-BTwm0whi.js","assets/LoadGame-BhUO09x3.css","assets/engineMeta-kWD0MFFG.js","assets/DraftWiki-C6a5mm6N.css"])))=>i.map(i=>d[i]);
import{y as b,_ as v}from"./index-OEE0WNsZ.js";import{r as l,b as w,j as o,m as x}from"./vendor-react-DpIfDvtm.js";import{g as h,L as S}from"./engineMeta-kWD0MFFG.js";const T=`## Winning and losing

Sink the enemy Flagship. Each Flagship has hull 25, sits at Periscope, never moves and deals no damage. You lose when your Flagship sinks, when you have no other Vessel in play, in hand or in your deck, or when you must draw from an empty deck.

## A turn

Dive: your Vessels untap, you gain 1 Torpedo and 1 Sonar charge, and draw 1. The first player skips the first draw. Maneuver, Engagement, Regroup (a second main phase) and Surface follow. At Surface you discard down to 8 cards, and detection from combat ends; a card's detection lasts through the next turn. You start with 5 cards and no mulligan.

## Charges

Unspent charges stay. The Dive gain stops at the turn number, counting both players' turns. A card can gain past that, and no pool passes 10. Costs read 2T (Torpedo), 1S (Sonar), or 2 for either pool.

## Depth

The bands are Surface, Periscope, Mid, Deep and Crush. Diving one band costs 1 Sonar; surfacing one band is free. Deploying a Vessel below its own band costs 1 Sonar a band. A Crush-Dive ability works when its Vessel dives or surfaces, once each turn. A Mine at a band hits the first enemy Vessel that dives or surfaces into it, never one deployed there and never a Bottom-crawler, then is gone.

## Combat

A Vessel can attack and intercept from your next turn on. Each ready Vessel may attack one enemy Vessel or the enemy Flagship. It fires from its band or any shallower one. Damage drops by 1 per band between the firing band and the target, to a minimum of 1. Homing ignores this. An attacked Vessel does not fire back. Attacking taps a Vessel until your next Dive, so it cannot intercept. Damage never heals.

## Detection and interception

The defender may spend Sonar to detect each attacker: 1, 2, 2, 3 and 4 from Surface to Crush, +1 for Silent Running. A smaller spend is lost. Only a detected attacker can be intercepted: 1 to 1, by an untapped Vessel that can act, within 1 band of the attack's target (2 with Reach). The two trade damage; the target is spared.
`,E=`## Zones

The Book (deck), Hand (max 7), Trading Floor (battlefield — Traders with their attached Derivatives, Assets, up to 3 Structures), Liquidated (graveyard), Written Off (exile), the Dark Pool (shared face-down slot for one Dark Pool Order), the Derivatives Desk (per-player staging for up to 3 unattached Derivatives; the next Trader you play takes them).

## Turn structure

Pre-Market (your Liquidity maximum rises by 1, to at most 10, and refills; your cards untap) · Research (draw 1) · Trading Session (play cards, declare attackers, declare blockers, simultaneous damage; damage stays on a Trader across turns) · Settlement (post-combat main) · Market Close (Leverage is billed, end-of-turn triggers, discard to 7: you choose which).

## Win condition

Reduce the opponent's Capital Reserve from 30 to 0. Monopoly Position wins instead at 20 Portfolio Value counters.

## One quirk to know

**Leverage counters cost you Capital Reserve.** At your Market Close, each Leverage counter on your cards bills you 1 Capital Reserve, for as long as the counter stays.
`,_=`## Zones

Deck, hand (10 max), board (7 minion slots per side), graveyard, secrets area, hero, hero power. Boards are the whole arena — no separate combat row.

## Turn structure

Draw step (gain a mana crystal, draw one, fatigue if the deck is empty) · Main phase (play cards, attack, fire hero power, all in any order) · End step. There's no priority stack and no combat phase — when you attack, you point and click.

## Win condition

Kill the opposing hero (30 HP, sometimes armored). Fatigue damage from drawing on an empty deck scales by 1 each draw, so a long game ends itself.

## One quirk to know

**Mana is a ramp on rails.** You start with 1 crystal on turn 1, gain one per turn, cap at 10. There's no land flooding, no mana screw, no choice about your curve — every game is the same economic shape, which is why deck *tempo* matters more than ramp. Battlecries and deathrattles fire on enter and on death respectively; taunt forces attacks to go through it first.
`,A=`## Winning and losing

Each avatar starts at 20 HP and never heals above 20. A player loses when their avatar drops to 0 HP with no Bed, when they reach 5 oil counters, or when they must draw from an empty deck.

## A turn

Your mobs untap. Your structures give their start-of-turn materials or cards, and each Compleated mob you control deals 1 damage to you. Draw 1 card, then act in any order and end the turn. You start with 6 cards.

## Materials and biomes

Cards cost wood, stone, iron, redstone and diamond. Unspent materials stay for later turns. Your three biomes are Forest (1 wood), Hills (1 stone) and Cave (1 stone, 1 iron). Each biome can be mined once a turn, by your avatar or by a Worker.

## Avatar

Your avatar takes one action a turn: mine a biome, explore a biome, or attack a column. Exploring upgrades a biome to richer yields, at most twice. The avatar's attack hits a column the way a mob's does, cannot be blocked, and deals your weapon's damage, or 1 with no weapon. It has the Siege, Infect, Aerial and Climb of your weapon and armor. Armor takes its value off any damage to you. A tool adds its material when your avatar mines. A new weapon, armor or tool replaces the old one.

## Workers

A Worker is a mob that can mine a biome. Mining taps it, and it cannot mine the turn it is played unless it has Haste. Some add a material of their own.

## Your 3×3

Structures and blocks go in the empty cells of your 3×3. The bottom row is the front. Damage stays on a card from turn to turn, and a card is destroyed when its damage reaches its second number.

## Targets

A card that names a target asks for it before you play it, and the board lights what it may pick. "A target" means an enemy mob, the front card of an enemy column, or the enemy avatar. An action with no legal target cannot be played; a mob with none is played without one.

## Combat

A mob can attack from your next turn on, or at once with Haste. You may send several mobs in one attack, each at a column, and they deal damage in the order you picked them. A mob hits the front card in its column, or the avatar if the column is empty. Aerial passes over blocks and Climb passes over Walls. The defender blocks each attacker with one untapped mob that has not blocked this turn, but only Aerial or Reach mobs can block Aerial. A blocker takes damage up to its remaining HP and the rest goes on to the column. A blocker hits back with its full power, bonuses included, unless the attacker has Ranged. When an unblocked Siege attack hits a block that still stands, that block is destroyed.

## Day and night

Day and night swap every round, starting with day. By day, your first mine each turn gives 1 more, and your first structure or block costs 1 less wood or stone. By night, Hostile mobs have 1 more power, attacking or blocking.

## Beds

A Bed is a structure. If your avatar drops to 0 HP while a Bed is in your 3×3, it comes back at 20 HP and loses all its gear. The Bed stays. With no Bed, you lose.

## Oil counters

An Infect attack that hits your avatar gives you oil counters equal to the damage, and some cards give them too. At 5 oil counters you lose, whatever your HP and even with a Bed.
`,C=`## Zones

Library, hand, battlefield, graveyard, exile, stack, command. The stack is the workspace where spells and abilities wait to resolve — anything cast or triggered queues there before it touches the board.

## Turn structure

Beginning (untap, upkeep, draw) · Pre-combat main · Combat (begin, attackers, blockers, damage, end) · Post-combat main · Ending (end step, cleanup). Players pass priority back and forth inside each step; nothing happens while someone still has something to say.

## Win condition

Reduce the opponent to 0 life, or force a draw they can't make. Twelve real Standard sets are loaded — Eldraine through Final Fantasy — so the legal pool is the actual current game.

## One quirk to know

**The stack resolves last-in-first-out.** Cast Lightning Bolt at a creature, opponent responds with Counterspell, you respond with Negate — Negate resolves first, then Counterspell fizzles, then your Bolt finally lands. The fights happen on top of the spell, not in place of it.
`;function j(e){if(!(e instanceof HTMLElement))return!1;const n=e.tagName.toLowerCase();return!!(n==="input"||n==="textarea"||n==="select"||e.isContentEditable)}function D(e){l.useEffect(()=>{const n=a=>{a.key==="?"&&(a.repeat||j(a.target)||(a.preventDefault(),e()))};return document.addEventListener("keydown",n),()=>document.removeEventListener("keydown",n)},[e])}const F=Object.assign({"../../data/rulesSheets/depths.md":T,"../../data/rulesSheets/finance.md":E,"../../data/rulesSheets/hearthstone.md":_,"../../data/rulesSheets/minecraft.md":A,"../../data/rulesSheets/mtg.md":C}),B=Object.fromEntries(Object.entries(F).map(([e,n])=>[e.replace(/^.*\/([^/]+)\.md$/,"$1"),n])),P=l.lazy(b(()=>v(()=>import("./DraftWiki-D7HDDQQ7.js"),__vite__mapDeps([0,1,2,3,4,5,6,7,8])).then(e=>({default:e.WikiBody}))));let m={open:!1,pageSheet:null};const g=new Set;function u(e){m={...m,...e};for(const n of g)n()}function L(e){return g.add(e),()=>{g.delete(e)}}function R(){return m}function q(e){l.useEffect(()=>(u({pageSheet:e}),()=>u({pageSheet:null})),[e])}const W=[[/\/game\/[^/]+\/pkm(?:\/|$)/,"pokemon"],[/\/game\/[^/]+\/mc(?:\/|$)/,"minecraft"]];function H(e){for(const[n,a]of W)if(n.test(e))return a}function O(e,n,a){var s;if(e){const i=h(e);if(i)return i}if(n){const i=h(n);if(i)return i}const t=(s=x("/deckbuilder/:game",a))==null?void 0:s.params.game;if(t){const i=h(t);if(i)return i}const r=H(a);if(r){const i=h(r);if(i)return i}return S[0]}function M(e){const n=[],a=e.replace(/\r\n/g,`
`).split(/\n\s*\n/);for(const t of a){const r=t.trim();if(r){if(r==="---"){n.push({kind:"hr"});continue}if(r.startsWith("## ")){n.push({kind:"h2",text:r.slice(3).trim()});continue}if(r.startsWith("### ")){n.push({kind:"h3",text:r.slice(4).trim()});continue}n.push({kind:"p",text:r.replace(/\n/g," ")})}}return n}function V(e){const n=[];let a=0,t=0;for(;t<e.length;){if(e.startsWith("**",t)){const s=e.indexOf("**",t+2);if(s!==-1){n.push(o.jsx("strong",{style:{color:"var(--ink)",fontWeight:600},children:e.slice(t+2,s)},a++)),t=s+2;continue}}if(e[t]==="*"){const s=e.indexOf("*",t+1);if(s!==-1){n.push(o.jsx("em",{style:{fontStyle:"italic",color:"var(--sodium)"},children:e.slice(t+1,s)},a++)),t=s+1;continue}}if(e[t]==="`"){const s=e.indexOf("`",t+1);if(s!==-1){n.push(o.jsx("code",{style:{fontFamily:"var(--font-mono)",fontSize:"0.9em",background:"var(--paper-3)",padding:"1px 5px",border:"1px solid var(--rule-2)"},children:e.slice(t+1,s)},a++)),t=s+1;continue}}let r=t+1;for(;r<e.length&&!"*`".includes(e[r]);)r++;n.push(e.slice(t,r)),t=r}return n}function z({md:e}){const n=l.useMemo(()=>M(e),[e]);return o.jsx(o.Fragment,{children:n.map((a,t)=>a.kind==="h2"?o.jsx("h2",{style:{margin:"24px 0 6px",fontFamily:"var(--font-mono)",fontSize:11,fontWeight:500,letterSpacing:".14em",textTransform:"uppercase",color:"var(--ink-3)"},children:a.text},t):a.kind==="h3"?o.jsx("h3",{style:{margin:"18px 0 4px",fontFamily:"var(--font-serif)",fontSize:22,fontWeight:400,letterSpacing:"-.015em",color:"var(--ink)"},children:a.text},t):a.kind==="hr"?o.jsx("hr",{style:{margin:"20px 0",border:0,borderTop:"1px solid var(--rule)"}},t):o.jsx("p",{style:{margin:"0 0 14px",fontFamily:"var(--font-sans)",fontSize:14.5,lineHeight:1.55,color:"var(--ink-2)"},children:V(a.text)},t))})}function $({engineId:e,sheets:n=B}={}){const a=w(),{open:t,pageSheet:r}=l.useSyncExternalStore(L,R),s=l.useRef(null),i=l.useRef(null),d=l.useMemo(()=>O(e,r,a.pathname),[e,r,a.pathname]),p=n[d.id],f=l.useCallback(c=>u({open:c}),[]),k=l.useCallback(()=>u({open:!m.open}),[]);return D(k),l.useEffect(()=>()=>u({open:!1}),[]),l.useEffect(()=>{if(!t)return;const c=y=>{y.key==="Escape"&&(y.preventDefault(),f(!1))};return document.addEventListener("keydown",c),()=>document.removeEventListener("keydown",c)},[t]),l.useEffect(()=>{var c;t&&((c=i.current)==null||c.focus())},[t]),t?o.jsx("div",{ref:s,role:"presentation",onClick:c=>{c.target===s.current&&f(!1)},style:{position:"fixed",inset:0,zIndex:1e3,background:"color-mix(in oklab, var(--ink) 22%, transparent)",backdropFilter:"blur(4px) saturate(1.02)",display:"flex",justifyContent:"flex-end"},children:o.jsxs("aside",{role:"dialog","aria-modal":"true","aria-label":`${d.name} rules sheet`,"data-testid":"lab-rules-sheet",style:{width:"min(480px, 100%)",height:"100vh",background:"var(--paper)",borderLeft:"1px solid var(--rule)",boxShadow:"0 0 60px -20px rgba(20,24,40,.40)",overflowY:"auto",padding:"28px 32px 40px",fontFamily:"var(--font-sans)"},onClick:c=>c.stopPropagation(),children:[o.jsxs("header",{style:{display:"flex",justifyContent:"space-between",alignItems:"baseline",borderBottom:"1px solid var(--rule)",paddingBottom:14,marginBottom:6},children:[o.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:4},children:[o.jsxs("span",{style:{fontFamily:"var(--font-mono)",fontSize:10.5,fontWeight:500,letterSpacing:".14em",textTransform:"uppercase",color:"var(--ink-3)"},children:[d.code," · ",p===void 0?"wiki":"rules sheet"]}),o.jsx("h1",{style:{margin:0,fontFamily:"var(--font-serif)",fontSize:30,fontWeight:400,lineHeight:1.05,letterSpacing:"-.015em",color:"var(--ink)"},children:d.title})]}),o.jsx("button",{ref:i,type:"button",onClick:()=>f(!1),"aria-label":"Close rules sheet",style:{border:"1px solid var(--rule)",background:"var(--paper)",color:"var(--ink-2)",fontFamily:"var(--font-mono)",fontSize:10.5,letterSpacing:".14em",textTransform:"uppercase",padding:"5px 10px",cursor:"pointer"},children:"esc"})]}),p!==void 0?o.jsx(z,{md:p}):o.jsxs(o.Fragment,{children:[o.jsx("a",{href:`/draft/${d.id}/wiki`,target:"_blank",rel:"noopener noreferrer",style:{display:"inline-block",marginTop:14,fontFamily:"var(--font-mono)",fontSize:10.5,letterSpacing:".14em",textTransform:"uppercase",color:"var(--ink-2)"},children:"Full wiki ↗"}),o.jsx(l.Suspense,{fallback:null,children:o.jsx(P,{game:d.id,sheetNote:!1})})]}),o.jsxs("footer",{style:{marginTop:28,paddingTop:14,borderTop:"1px solid var(--rule)",display:"flex",justifyContent:"space-between",fontFamily:"var(--font-mono)",fontSize:10.5,letterSpacing:".12em",textTransform:"uppercase",color:"var(--ink-3)"},children:[o.jsx("span",{children:"? · toggle"}),o.jsx("span",{children:"HD-RULES-SHEET"})]})]})}):null}export{$ as R,q as u};
