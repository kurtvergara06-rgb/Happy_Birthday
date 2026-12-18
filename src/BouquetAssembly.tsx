import { useLayoutEffect, useRef, useState } from 'react'
import './BouquetAssembly.css'

const duration = 16000
const roses = [
  [119, 130, .83, -12, 0], [207, 103, .96, 9, 1], [293, 132, .82, 22, 2],
  [76, 195, .72, -29, 2], [341, 195, .72, 20, 0],
  [155, 182, 1.02, -18, 2], [253, 181, 1.05, 15, 0],
  [118, 249, .78, 12, 1], [291, 250, .82, -8, 1], [207, 245, 1.07, -6, 0],
] as const
const leaves = [
  [60, 155, -60, .95], [348, 145, 55, .95], [110, 93, -38, .72],
  [300, 88, 29, .7], [57, 243, -76, 1], [357, 246, 75, 1],
  [102, 309, -63, 1.13], [313, 309, 60, 1.13], [150, 322, -43, .8],
  [272, 323, 42, .82], [192, 310, -20, .7], [236, 310, 20, .72],
  [84, 219, -42, .58], [335, 224, 35, .58], [200, 62, 12, .65],
] as const
const rings = [
  { count: 6, size: 1, angle: 0 },
  { count: 5, size: .73, angle: 29 },
  { count: 4, size: .48, angle: 65 },
  { count: 3, size: .29, angle: 102 },
]
const petal = 'M-8 9 C-29 5 -47 -16 -42 -35 C-39 -51 -24 -61 -9 -55 C3 -63 30 -50 36 -34 C46 -14 23 5 -8 9Z'
const petalHighlight = 'M-35 -31 C-31 -46 -21 -53 -10 -49 C3 -55 22 -43 29 -32'
const random = (seed: number) => { const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n) }

function BouquetAssembly({ onContinue }: { onContinue: () => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [run, setRun] = useState(0)
  const [ready, setReady] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useLayoutEffect(() => {
    if (!playing || !svg.current) return
    const pieces = [...svg.current.querySelectorAll<SVGElement>('[data-assembly]')]
    if (typeof SVGElement.prototype.animate !== 'function') {
      const fallback = window.setTimeout(() => { setPlaying(false); setReady(true) }, 0)
      return () => window.clearTimeout(fallback)
    }
    const animations = pieces.map((piece, i) => {
      const angle = random(i + 1) * Math.PI * 2
      const distance = 120 + random(i + 31) * 160
      const dx = Math.cos(angle) * distance
      const dy = Math.sin(angle) * distance
      const rotation = (random(i + 81) - .5) * 148
      const start = Number(piece.dataset.assembly)
      const travel = 1900 + random(i + 52) * 850
      return piece.animate([
        { opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(${rotation}deg)`, offset: 0 },
        { opacity: .8, transform: `translate(${dx * .52}px, ${dy * .52 - 15}px) rotate(${rotation * .5}deg)`, offset: .43 },
        { opacity: 1, transform: 'translate(0px, 0px) rotate(0deg)', offset: 1 },
      ], { delay: start, duration: travel, easing: 'cubic-bezier(.22,.65,.3,1)', fill: 'both' })
    })
    const timer = window.setTimeout(() => { setPlaying(false); setReady(true) }, duration)
    return () => { window.clearTimeout(timer); animations.forEach(animation => animation.cancel()) }
  }, [playing, run])

  function replay() {
    setReady(false)
    setPlaying(true)
    setRun(previous => previous + 1)
  }

  return <div className="bouquet-assembly">
    <div className="bouquet-assembly-sky" aria-hidden="true">
      {Array.from({ length: 58 }, (_, i) => <i key={i} style={{
        left: `${random(i + 100) * 100}%`, top: `${random(i + 250) * 100}%`,
        width: i % 7 === 0 ? 3 : 1.5, height: i % 7 === 0 ? 3 : 1.5,
        animationDelay: `${-random(i + 500) * 6}s`,
      }}/>)}
    </div>
    <div className="bouquet-assembly-heading"><h1>Flowers for you, Mahal!</h1><span aria-hidden="true">♡</span></div>
    <svg ref={svg} className={`bouquet-assembly-art ${playing ? 'is-assembling' : ''}`} viewBox="0 0 420 465" role="img" aria-label="A bouquet of burgundy and pink roses, green leaves, and a golden ribbon">
      <defs>
        <radialGradient id="assembly-rose-0" cx=".38" cy=".22" r=".85"><stop stopColor="#f4a3ac"/><stop offset=".42" stopColor="#c94965"/><stop offset="1" stopColor="#64142f"/></radialGradient>
        <radialGradient id="assembly-rose-1" cx=".37" cy=".18" r=".9"><stop stopColor="#ffe0d5"/><stop offset=".42" stopColor="#e89a9e"/><stop offset="1" stopColor="#a6405e"/></radialGradient>
        <radialGradient id="assembly-rose-2" cx=".35" cy=".2" r=".92"><stop stopColor="#d46b82"/><stop offset=".5" stopColor="#9e254a"/><stop offset="1" stopColor="#410b23"/></radialGradient>
        <linearGradient id="assembly-leaf" x1="0" x2="1" y1=".2" y2="1"><stop stopColor="#9aa77c"/><stop offset=".42" stopColor="#46684b"/><stop offset="1" stopColor="#173e31"/></linearGradient>
        <linearGradient id="assembly-ribbon" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e7c890"/><stop offset=".3" stopColor="#a97037"/><stop offset=".55" stopColor="#f7dda8"/><stop offset="1" stopColor="#825122"/></linearGradient>
        <radialGradient id="assembly-halo"><stop stopColor="#d8837b" stopOpacity=".18"/><stop offset="1" stopColor="#d8837b" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="210" cy="215" rx="205" ry="220" fill="url(#assembly-halo)"/>
      {roses.map(([x,y], i) => <g key={i} data-assembly={450 + i * 165}>
        <path d={`M${x} ${y+17} Q${x * .45 + 115} 296 ${201 + i * 2} ${429 - (i % 3) * 6}`} fill="none" stroke="#284737" strokeWidth="5.5" strokeLinecap="round"/>
        <path d={`M${x} ${y+17} Q${x * .45 + 115} 296 ${201 + i * 2} ${429 - (i % 3) * 6}`} fill="none" stroke="#8b9a67" strokeOpacity=".55" strokeWidth="1.2"/>
      </g>)}
      {leaves.map(([x,y,angle,scale],i) => <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
        <g data-assembly={1700 + i * 230}>
          <path d="M0 40 Q-40 7 -7 -51 Q24 -31 23 -8 Q21 22 0 40Z" fill="url(#assembly-leaf)" stroke="#b0b889" strokeOpacity=".48" strokeWidth=".7"/>
          <path d="M0 40 Q4 3 -7 -51 M3 14 L-14 -7 M3 3 L15 -13 M0 -10 L-16 -24 M-2 -22 L9 -31" stroke="#c4c69a" strokeOpacity=".48" strokeWidth=".9" fill="none"/>
        </g>
      </g>)}
      {roses.map(([x,y,size,angle,tone], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
        <g data-assembly={3400 + i * 550}><path d="M-26 17 Q-49 -7 -24 -34 Q1 -57 30 -34 Q53 -7 28 20 Q0 39 -26 17Z" fill="#53172c" /></g>
        {rings.map((ring, r) => Array.from({length:ring.count}, (_, p) => <g key={`${r}-${p}`} transform={`rotate(${ring.angle + p * 360 / ring.count}) scale(${ring.size})`}>
          <g data-assembly={3600 + i * 550 + r * 630 + p * 135}>
            <path d={petal} fill={`url(#assembly-rose-${tone})`} stroke={tone === 1 ? '#b55b73' : '#76243d'} strokeWidth=".85"/>
            <path d={petalHighlight} fill="none" stroke={tone === 1 ? '#fff6df' : '#f3b1b3'} opacity=".55" strokeWidth="1.15" strokeLinecap="round"/>
          </g>
        </g>))}
        <g data-assembly={6200 + i * 550}><path d="M-8 1 Q-14 -17 4 -15 Q19 -10 9 3 Q3 11 -8 1Z" fill={`url(#assembly-rose-${tone})`} stroke="#7a2944" strokeWidth=".9"/><path d="M-5 -7 Q2 -13 8 -5 Q10 1 2 2" fill="none" stroke="#ffe4d9" opacity=".55"/></g>
      </g>)}
      <g data-assembly="12100"><path d="M211 365 C184 334 143 330 150 354 C157 374 182 379 211 372Z" fill="url(#assembly-ribbon)" stroke="#efd5a0" strokeWidth=".8"/><path d="M205 369 Q174 351 158 351" fill="none" stroke="#885a33" strokeWidth="1.1"/></g>
      <g data-assembly="12400"><path d="M211 364 C238 337 278 331 269 355 C260 378 237 380 211 372Z" fill="url(#assembly-ribbon)" stroke="#efd5a0" strokeWidth=".8"/><path d="M217 369 Q242 352 262 351" fill="none" stroke="#885a33" strokeWidth="1.1"/></g>
      <g data-assembly="12600"><path d="M206 370 Q182 396 174 424 L189 418 L199 430 Q204 397 216 379Z" fill="url(#assembly-ribbon)" stroke="#e6bc7e" strokeWidth=".7"/></g>
      <g data-assembly="12750"><path d="M216 370 Q245 396 254 421 L238 416 L229 430 Q221 398 207 378Z" fill="url(#assembly-ribbon)" stroke="#e6bc7e" strokeWidth=".7"/></g>
      <g data-assembly="13000"><path d="M201 361 Q212 357 221 363 L221 376 Q211 381 202 375Z" fill="url(#assembly-ribbon)" stroke="#ffe0aa" strokeWidth="1"/></g>
    </svg>
    <div className="bouquet-assembly-actions">
      <button type="button" onClick={onContinue} className="bouquet-letter-button">{ready ? 'Read my letter →' : 'Skip to letter →'}</button>
      {ready && <button type="button" onClick={replay} className="bouquet-replay-button">{run === 0 && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Play animation' : 'Replay animation'}</button>}
    </div>
  </div>
}

export default BouquetAssembly
