import{j as t}from"./vendor-react-DpIfDvtm.js";function x({isValid:a,isHovered:n,hasActiveCard:s,activeAccent:r}){if(!s||!a)return null;const i=r??"#60a5fa",c=n?5:3,e=n?1:.85,u=n?32:18,p=n?"none":"card-zone-pulse 1.6s ease-in-out infinite";return t.jsxs(t.Fragment,{children:[t.jsx("style",{children:`
        @keyframes card-zone-pulse {
          0%, 100% { opacity: 0.85; }
          50%      { opacity: 1; }
        }
      `}),t.jsx("span",{"aria-hidden":"true",style:{position:"absolute",inset:0,pointerEvents:"none",borderRadius:"inherit",boxShadow:`inset 0 0 0 ${c}px ${i}${o(e)}, 0 0 ${u}px ${i}${o(e*.55)}, inset 0 0 24px ${i}${o(e*.18)}`,transition:"box-shadow 120ms ease",animation:p,zIndex:5}})]})}function o(a){return Math.round(Math.max(0,Math.min(1,a))*255).toString(16).padStart(2,"0")}export{x as Z};
