// The moving lights over a painting of the road: how each looks and how it moves (road/living.ts lays them). Small, slow
// and never all at once: the eye is on the choice.

import { CHART } from "./chart.ts";

const FLAME = { heart: "#fff6d8", glow: "#ffd58a", edge: "#f2a24a" } as const;
/** The painting's own flame again, for its tongues to stand up out of. */
export const TONGUES = `<svg viewBox="-5 -10 10 10" width="100%" height="100%" style="display:block;overflow:visible">${[[1, FLAME.edge], [0.74, FLAME.glow], [0.44, FLAME.heart]].map(([k, color]) => `<path transform="scale(${k})" d="M0 0C-3.400 0-4.600-2.600-3.600-5C-3-6.500-1.200-7.200-.8-10C1.400-8.400 4.300-5.600 4-2.700C3.800-.9 2.200 0 0 0Z" fill="${color}"/>`).join("")}</svg>`;

export const livingStyle = `
.road-picture{container-type:size}
.road-living{position:absolute;left:0;top:50%;width:max(100cqw,calc(100cqh*1728/898));aspect-ratio:1728/898;transform:translateY(-50%);pointer-events:none}
.road-living i{position:absolute;display:block}
.road-star{border-radius:50%;background:radial-gradient(circle,#f4f8ff 16%,rgba(214,230,255,.4) 34%,transparent 66%);animation:road-star 8s ease-in-out infinite}
.road-glints{inset:0;animation:road-glints 5s ease-in-out infinite}
.road-glint{border-radius:2px}
.road-flicker{border-radius:50%;background:radial-gradient(circle,rgba(${CHART.glow},.42),rgba(${CHART.glow},.13) 40%,transparent 70%);animation:road-flicker 5s linear infinite}
.road-lick{transform-origin:50% 100%;-webkit-mask:linear-gradient(0deg,transparent 34%,#000 62%);mask:linear-gradient(0deg,transparent 34%,#000 62%);animation:road-lick 2.4s ease-in-out infinite}
.road-mote{border-radius:50%;animation:road-mote 6s linear infinite}
@keyframes road-star{0%,56%,100%{opacity:0;transform:scale(.6)}76%{opacity:.95;transform:none}}
@keyframes road-glints{0%,100%{opacity:0;transform:translateX(-5px)}42%{opacity:.8}74%{opacity:.12;transform:translateX(6px)}}
@keyframes road-flicker{0%,100%{opacity:.4}6%{opacity:.62}11%{opacity:.34}27%{opacity:.8}33%{opacity:.52}49%{opacity:.95}54%{opacity:.44}71%{opacity:.76}80%{opacity:.5}}
@keyframes road-lick{0%,100%{transform:none}22%{transform:scale(.99,1.09) skewX(2.5deg)}40%{transform:scale(1.02,1.02) skewX(-1.5deg)}63%{transform:scale(.98,1.13) skewX(-3deg)}82%{transform:scale(1.01,1.04) skewX(1deg)}}
@keyframes road-mote{0%{opacity:0;transform:none}18%{opacity:.9}70%{opacity:.5}100%{opacity:0;transform:translate(var(--x),-84px)}}
`;
