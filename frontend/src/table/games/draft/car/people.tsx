/** The three others at the table, in profile and lit by the window: Ada, Bruno and Cleo. They look to the left. */
const DEFS = `<filter id="dr-tooth" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .25  0 0 0 -1.7 1.02" result="d"/><feComposite in="d" in2="SourceGraphic" operator="in" result="e"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="e"/></feMerge></filter>
<linearGradient id="dr-skL" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#ffe9cf"/><stop offset=".55" stop-color="#ffc49c"/><stop offset="1" stop-color="#ee8f7a"/></linearGradient>
<linearGradient id="dr-skS" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#d98a68"/><stop offset="1" stop-color="#8f4a3c"/></linearGradient>
<linearGradient id="dr-dkL" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#f1bd8e"/><stop offset="1" stop-color="#b8694f"/></linearGradient>
<linearGradient id="dr-dkS" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#96583f"/><stop offset="1" stop-color="#56301f"/></linearGradient>
<linearGradient id="dr-navy" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#5f86b8"/><stop offset=".3" stop-color="#1e3a68"/><stop offset="1" stop-color="#0d1b3c"/></linearGradient>
<linearGradient id="dr-must" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#ffe68a"/><stop offset=".4" stop-color="#f0b429"/><stop offset="1" stop-color="#a85a2a"/></linearGradient>
<linearGradient id="dr-verm" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#ffb59c"/><stop offset=".35" stop-color="#e5452f"/><stop offset="1" stop-color="#7e1535"/></linearGradient>
<linearGradient id="dr-ivor" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#fffdf4"/><stop offset=".5" stop-color="#efe0cf"/><stop offset="1" stop-color="#9d86b0"/></linearGradient>
<linearGradient id="dr-viol" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#e2b8ea"/><stop offset=".35" stop-color="#8b57ad"/><stop offset="1" stop-color="#3a1e62"/></linearGradient>
<linearGradient id="dr-aqua" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#e6fff2"/><stop offset=".4" stop-color="#4fc7b4"/><stop offset="1" stop-color="#0e5c74"/></linearGradient>
`;

const PERSON: Record<string, string> = {
  Bruno: `<g filter="url(#dr-tooth)">
    <path d="M150 262L232 250C270 276 312 300 330 350V470H40C44 420 60 352 104 318Z" fill="url(#dr-must)"/>
    <path d="M150 268L232 250C262 290 270 380 262 470H196C206 400 196 320 150 268Z" fill="#7d3a35" opacity=".5"/>
    <path d="M104 318C92 340 88 380 92 470H128C124 390 132 340 150 300Z" fill="#7a3b34" opacity=".45"/>
    <path d="M108 288L176 262L196 318L128 352Z" fill="url(#dr-ivor)"/><path d="M108 330L96 312L128 316L150 300L158 330L130 334L114 350Z" fill="#cf2f35"/><path d="M128 316L150 300L158 330L130 334Z" fill="#7b1536"/>
    <path d="M104 108C98 122 98 132 90 146C76 168 60 184 48 198C46 204 56 208 68 208C70 214 64 220 66 226C68 232 74 232 76 238C72 246 70 256 74 266C82 286 108 292 132 284L186 262C206 240 222 200 222 108Z" fill="url(#dr-skL)"/>
    <path d="M150 106C146 140 158 170 146 200C138 224 118 244 108 289C116 290 124 288 132 284L186 262C206 240 222 200 222 108Z" fill="url(#dr-skS)"/>
    <path d="M90 146C76 168 60 184 48 198C46 204 56 208 68 208C80 206 88 198 92 188C88 176 92 160 100 148Z" fill="#fff6e4" opacity=".55"/>
    <path d="M176 156C194 148 206 160 200 180C196 194 186 202 178 196" fill="none" stroke="#ffb49a" stroke-width="7" stroke-linecap="round"/><path d="M184 168C192 166 194 176 188 184" fill="none" stroke="#5b1f4e" stroke-width="4" stroke-linecap="round"/>
    <path d="M206 108H224C226 150 220 190 206 222C200 196 204 150 206 108Z" fill="#2a1a3c"/>
    <path d="M90 158C104 146 120 148 130 160C118 164 104 166 90 158Z" fill="#fffdf4"/><circle cx="103" cy="156" r="6.5" fill="#14243c"/><path d="M86 157C102 142 122 144 134 160" fill="none" stroke="#14243c" stroke-width="4" stroke-linecap="round"/><path d="M88 134C104 126 122 128 134 136" fill="none" stroke="#2a1a3c" stroke-width="8" stroke-linecap="round"/>
    <path d="M56 212C70 200 92 206 108 218C122 228 138 228 148 216C146 238 122 248 104 240C88 234 74 228 56 212Z" fill="#2a1a3c"/>
    <path d="M98 98C92 26 224 14 232 94Z" fill="url(#dr-navy)"/><path d="M96 104C96 90 98 80 100 74C140 62 196 60 231 82L233 100Z" fill="#b8293a"/>
    <path d="M56 100C48 92 56 88 66 92C120 106 206 104 258 84C270 80 276 88 266 96C214 126 108 128 56 100Z" fill="url(#dr-navy)"/><path d="M62 95C120 110 200 108 256 88" fill="none" stroke="#bcd6ee" stroke-width="2.5" opacity=".8"/></g>`,
  Ada: `<g filter="url(#dr-tooth)">
    <path d="M144 268L214 262C268 284 306 320 318 470H50C54 400 74 330 144 268Z" fill="url(#dr-ivor)"/><path d="M196 262L214 262C268 284 306 320 318 470H226C234 390 226 310 196 262Z" fill="#6d5596" opacity=".5"/>
    <g stroke="#25457c" stroke-width="7" fill="none" opacity=".85"><path d="M118 292C150 320 210 318 256 286"/><path d="M94 318C140 352 226 350 284 312"/><path d="M76 350C130 388 240 386 302 344"/><path d="M64 386C124 424 250 422 314 382"/></g>
    <path d="M142 236L192 222L204 276C190 300 158 302 142 282Z" fill="url(#dr-skS)"/>
    <path d="M96 128C92 146 88 156 80 172C76 180 72 188 70 194C70 200 78 202 86 202C88 208 80 212 82 218C84 222 90 222 90 228C86 234 88 244 94 252C106 264 134 262 150 252L190 222C204 196 206 160 200 128Z" fill="url(#dr-skL)"/>
    <path d="M146 124C142 160 152 190 138 214C130 230 124 246 122 261C134 261 142 257 150 252L190 222C204 196 206 160 200 128Z" fill="url(#dr-skS)" opacity=".75"/>
    <path d="M150 130C142 160 140 190 122 214C140 220 162 226 176 244C206 236 232 206 226 128Z" fill="url(#dr-navy)"/><path d="M160 142C152 170 150 192 136 210" fill="none" stroke="#9fc2e8" stroke-width="3" opacity=".7" stroke-linecap="round"/>
    <circle cx="150" cy="226" r="8" fill="#fffdf0"/><circle cx="148" cy="224" r="3" fill="#fff"/>
    <path d="M90 176C102 166 114 168 124 178C112 182 100 182 90 176Z" fill="#fffdf4"/><circle cx="101" cy="175" r="5.5" fill="#14243c"/><path d="M84 176C100 162 116 164 132 176M126 172L136 168" fill="none" stroke="#14243c" stroke-width="4.5" stroke-linecap="round"/><path d="M92 156C104 150 116 152 126 158" fill="none" stroke="#2a1a3c" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M80 214C88 208 98 212 104 218C98 226 88 226 82 220Z" fill="#c4213a"/><ellipse cx="120" cy="204" rx="13" ry="9" fill="#e8574f" opacity=".45"/>
    <path d="M78 140C76 64 130 34 176 44C226 54 246 104 238 166C224 148 190 136 150 136C122 136 98 140 78 152Z" fill="url(#dr-verm)"/><path d="M76 140C100 124 180 116 240 146V164C190 136 110 134 76 154Z" fill="#1d3767"/><path d="M194 126C214 104 236 108 244 128C240 146 214 150 194 126Z" fill="#fff3d0"/><path d="M194 126C206 128 226 126 244 128" stroke="#b9935f" stroke-width="3" fill="none"/></g>`,
  Cleo: `<g filter="url(#dr-tooth)">
    <path d="M140 262L206 256C262 280 304 322 316 470H56C60 400 82 324 140 262Z" fill="url(#dr-viol)"/><path d="M190 258L206 256C262 280 304 322 316 470H214C226 390 220 310 190 258Z" fill="#20113f" opacity=".45"/>
    <path d="M136 230L186 220L200 270C184 300 150 304 134 280Z" fill="url(#dr-dkS)"/>
    <path d="M92 122C90 140 84 150 76 168C70 178 62 186 60 192C60 200 72 200 80 202C82 206 74 210 76 218C78 224 84 224 84 230C82 238 84 248 92 256C104 266 128 264 146 252L186 222C202 196 206 160 200 122Z" fill="url(#dr-dkL)"/>
    <path d="M142 120C136 156 150 184 136 210C126 228 120 246 118 263C130 262 138 258 146 252L186 222C202 196 206 160 200 122Z" fill="url(#dr-dkS)"/>
    <path d="M176 166C190 160 200 170 194 186C190 198 182 202 176 198" fill="none" stroke="#e79a7a" stroke-width="6" stroke-linecap="round"/><circle cx="180" cy="222" r="15" fill="none" stroke="#ffd45e" stroke-width="6"/><path d="M168 212A15 15 0 0 1 190 212" fill="none" stroke="#fff6c8" stroke-width="3"/>
    <path d="M86 168C100 158 112 160 122 170C110 176 98 176 86 168Z" fill="#fffdf4"/><circle cx="98" cy="167" r="6" fill="#14243c"/><path d="M80 168C98 152 116 156 134 166L142 160" fill="none" stroke="#14243c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M86 146C100 138 116 140 130 148" fill="none" stroke="#241238" stroke-width="5" stroke-linecap="round"/>
    <path d="M74 214C84 206 96 210 104 218C96 230 84 230 76 222Z" fill="#a3123c"/>
    <path d="M150 122C144 150 150 176 146 196C152 214 168 236 196 244C228 236 240 190 226 118Z" fill="#2b1826"/><path d="M168 134C160 164 164 196 178 226" fill="none" stroke="#8a5a5e" stroke-width="3" opacity=".7" stroke-linecap="round"/>
    <circle cx="164" cy="226" r="9" fill="#ffd45e"/><circle cx="161" cy="223" r="3.4" fill="#fff6c8"/>
    <path d="M100 116C98 58 128 30 172 34C214 38 232 74 228 122Z" fill="url(#dr-must)"/><path d="M99 118C98 104 99 94 102 84C140 70 196 72 229 94L228 124Z" fill="#0f7a78"/><path d="M196 80C214 84 224 90 229 94L228 124L200 120Z" fill="#0a4a56"/>
    <path d="M30 132C40 112 90 108 140 106C200 104 262 118 296 156C300 164 292 168 282 164C220 134 150 134 96 142C66 146 40 148 32 142C28 139 28 135 30 132Z" fill="url(#dr-must)"/><path d="M34 136C80 118 200 104 290 158" fill="none" stroke="#fff3c0" stroke-width="3" opacity=".75"/>
    <path d="M222 108C240 96 256 100 258 112C258 126 240 128 224 122Z" fill="#12908a"/><path d="M224 118C240 124 252 140 248 158C236 154 224 138 220 124Z" fill="#0a5a62"/></g>`,
};

/** The lid over each one's eye: they blink, and whoever is beaten closes them. */
const LID: Record<string, [eye: string, skin: string]> = {
  Bruno: ['M88 158C104 144 121 146 132 161C118 166 103 168 88 158Z', '#f1b189'], Ada: ['M88 176C101 164 115 166 126 179C112 184 99 184 88 176Z', '#ffcfa8'], Cleo: ['M84 168C99 156 113 158 124 171C110 178 97 178 84 168Z', '#dc9c72'],
};
const lidOf = (name: string): string => (LID[name] ? `<path class="dr-lid" d="${LID[name][0]}" fill="${LID[name][1]}" stroke="#14243c" stroke-width="3"/>` : '');

/** The colours they are drawn in; once on a page. */
export const PeopleDefs = () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden dangerouslySetInnerHTML={{ __html: `<defs>${DEFS}</defs>` }} />;

export const isPerson = (name: string): boolean => name in PERSON;

/** `flip`: looks to the right. */
export const Person = ({ name, flip = false, className = '' }: { name: string; flip?: boolean; className?: string }) => (
  <svg className={`dr-person ${className}`} data-who={name} viewBox="26 0 304 470" aria-hidden style={flip ? { transform: 'scaleX(-1)' } : undefined} dangerouslySetInnerHTML={{ __html: PERSON[name] ? PERSON[name] + lidOf(name) : '' }} />
);
