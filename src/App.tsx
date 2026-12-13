import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, Download, Heart, Maximize, Minimize, Music2, VolumeX, RotateCcw, Sparkles, X } from 'lucide-react'
import confetti from 'canvas-confetti'
import QRCode from 'qrcode'
import { birthday } from './config'
import { BirthdayMusic } from './audio'
import './App.css'

const scenes = ['Welcome', 'Gifts', 'Celebration', 'Flowers', 'Memories', 'Reasons', 'Love letter', 'Song for you', 'Keepsake']
const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const starStyle = (i: number): CSSProperties => ({
  '--x': `${((i * 61.83 + 13) % 100).toFixed(2)}%`,
  '--y': `${((i * 37.19 + 7) % 93).toFixed(2)}%`,
  '--size': `${i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1}px`,
  '--duration': `${3 + i % 5}s`,
  '--delay': `${-i * 0.37}s`,
} as CSSProperties)

function Starfield() {
  return <div className="starfield" aria-hidden="true">
    {Array.from({ length: 70 }, (_, i) => <i key={i} style={starStyle(i)} />)}
    <span className="shooting-star" /><span className="shooting-star second" />
    <div className="petals">{Array.from({ length: 12 }, (_, i) => <b key={i} style={{ ...starStyle(i), '--drift': `${i % 2 ? 40 : -35}px` } as CSSProperties} />)}</div>
  </div>
}

function Envelope({ opened = false, small = false }: { opened?: boolean; small?: boolean }) {
  return <span aria-hidden="true" className={`envelope ${opened ? 'is-open' : ''} ${small ? 'mini-envelope' : ''}`}>
    <span className="envelope-back" /><span className="envelope-letter"><Heart fill="currentColor" /><i /><i /></span>
    <span className="envelope-front" /><span className="envelope-flap" />
    <span className="wax"><Heart fill="currentColor" strokeWidth={1.4} /></span>
    {opened && <span className="envelope-sparkle">✧</span>}
  </span>
}

function Cake({ blown }: { blown: boolean }) {
  return <div className={`cake-stage couture-cake ${blown ? 'blown' : ''}`} aria-label={blown ? 'Birthday cake with candles extinguished' : 'Strawberry rose birthday cake with five lit candles'} role="img">
    <div className="cake-glow" />
    <div className="cake-orbit" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ '--angle': `${i * 22.5}deg`, '--delay': `${-i * .32}s` } as CSSProperties}>✦</i>)}</div>
    <div className="cake">
      <svg className="cake-art" viewBox="0 0 360 280" aria-hidden="true">
        <defs>
          <linearGradient id="sponge"><stop stopColor="#9f456f"/><stop offset=".24" stopColor="#f4b2c4"/><stop offset=".52" stopColor="#ffddd5"/><stop offset=".83" stopColor="#e79aaf"/><stop offset="1" stopColor="#9e4c70"/></linearGradient>
          <radialGradient id="icing" cx=".35" cy=".2" r=".9"><stop stopColor="#fff8ea"/><stop offset=".65" stopColor="#f9c7c7"/><stop offset="1" stopColor="#b66b8c"/></radialGradient>
          <linearGradient id="dish" x2=".1" y2="1"><stop stopColor="#fff0d9"/><stop offset=".48" stopColor="#e6b4bc"/><stop offset="1" stopColor="#81516e"/></linearGradient>
          <radialGradient id="fruit" cx=".32" cy=".23" r=".8"><stop stopColor="#ffb69a"/><stop offset=".4" stopColor="#e95771"/><stop offset="1" stopColor="#8b2046"/></radialGradient>
          <radialGradient id="rose" cx=".35" cy=".2"><stop stopColor="#fff0e3"/><stop offset=".55" stopColor="#f4a5b7"/><stop offset="1" stopColor="#ac4e76"/></radialGradient>
          <filter id="cake-shadow"><feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#351127" floodOpacity=".35"/></filter>
          <pattern id="crumb" width="9" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".7" fill="#fff0da" opacity=".4"/><circle cx="7" cy="8" r=".65" fill="#a24f73" opacity=".23"/></pattern>
          <g id="berry"><path d="M0 0C-22-12-26 9-14 25Q0 45 14 25C26 9 22-12 0 0Z" fill="url(#fruit)"/><path d="M0 1L-12-5-4-5 0-13 5-5 13-7 6 2Z" fill="#729264"/>{Array.from({length:12},(_,j)=><ellipse key={j} cx={(j%3-1)*8+(Math.floor(j/3)%2)*3} cy={6+Math.floor(j/3)*7} rx="1.2" ry="2" fill="#ffe0aa" transform={`rotate(16 ${(j%3-1)*8} ${6+Math.floor(j/3)*7})`}/>)}</g>
          <g id="rosette"><circle r="14" fill="url(#rose)"/>{Array.from({length:6},(_,j)=><ellipse key={j} rx="8" ry="5" cy="-6" transform={`rotate(${j*60})`} fill="url(#rose)" stroke="#b76b86" strokeWidth=".6"/>)}<path d="M-5 3Q-8-6 2-6Q9-4 4 3Q0 6-2 1Q-2-2 2-1" fill="none" stroke="#b76b86" strokeWidth="1.2"/></g>
        </defs>
        <g filter="url(#cake-shadow)">
          <ellipse cx="180" cy="242" rx="169" ry="30" fill="#80536e"/>
          <ellipse cx="180" cy="235" rx="170" ry="30" fill="url(#dish)" stroke="#ffe6cb" strokeWidth="1.4"/>
          <path d="M39 133Q180 91 321 133V218C321 257 39 257 39 218Z" fill="url(#sponge)"/>
          <path d="M39 133Q180 91 321 133V218C321 257 39 257 39 218Z" fill="url(#crumb)"/>
          <path d="M40 200Q180 240 320 200M40 208Q180 248 320 208" fill="none" stroke="#fff0d9" strokeWidth="1.4" opacity=".7"/>
          <ellipse cx="180" cy="132" rx="141" ry="43" fill="url(#icing)"/>
          <path d="M39 133Q180 198 321 133L321 153Q310 177 296 154Q280 191 266 164Q249 198 232 173Q216 205 199 178Q180 205 161 178Q144 205 128 173Q111 198 94 164Q80 191 64 154Q50 177 39 153Z" fill="url(#icing)" stroke="#f9d9d0" strokeWidth=".9"/>
          {Array.from({length:13},(_,i)=> <use key={i} href="#rosette" transform={`translate(${54+i*21} ${142+25*Math.sin(i*Math.PI/12)}) scale(.65)`}/>)}
          {Array.from({length:12},(_,i)=> <circle key={i} cx={58+i*22} cy={220+15*Math.sin(i*Math.PI/11)} r="3.5" fill="#fff1d9" stroke="#d998a8" strokeWidth=".6"/>)}
          <path d="M180 222C171 214 155 206 161 195C166 185 176 190 180 196C184 190 194 185 199 195C205 206 189 214 180 222Z" fill="#a93762" stroke="#f4b4be" strokeWidth="1.8"/>
          <use href="#berry" transform="translate(74 105) rotate(-24) scale(.83)"/>
          <use href="#berry" transform="translate(286 105) rotate(24) scale(.83)"/>
          <use href="#rosette" transform="translate(106 133) scale(1.05)"/>
          <use href="#rosette" transform="translate(254 133) scale(1.05)"/>
          <use href="#rosette" transform="translate(180 148) scale(.8)"/>
          {Array.from({length:22},(_,i)=><circle key={i} cx={88+(i*43)%184} cy={107+(i*17)%30} r={i%3===0?2:1.1} fill={i%2?'#fce8ba':'#df879f'}/>)}
        </g>
      </svg>
      <div className="candles">{Array.from({ length: 5 }, (_, i) => <div className="candle" key={i} style={{ '--delay': `${i * -0.24}s`, '--candle-height': `${i === 2 ? 56 : i % 2 ? 47 : 40}px` } as CSSProperties}><span className="flame" /><span className="wick" /><span className="candle-smoke" /></div>)}</div>
    </div>
  </div>
}

function celebrate() {
  if (reducedMotion()) return
  const colors = ['#fcb7ce', '#fff0dc', '#d9a3f7', '#ffdf9f', '#c0b6ff']
  void confetti({ particleCount: 90, spread: 85, startVelocity: 35, origin: { y: 0.58 }, colors, disableForReducedMotion: true })
  void confetti({ particleCount: 45, angle: 60, spread: 65, origin: { x: 0, y: 0.7 }, colors, disableForReducedMotion: true })
  void confetti({ particleCount: 45, angle: 120, spread: 65, origin: { x: 1, y: 0.7 }, colors, disableForReducedMotion: true })
}

function PrimaryButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" className="primary-button" onClick={onClick}>{children}<ArrowRight size={17} aria-hidden="true" /></button>
}

function saveKeepsake() {
  const canvas = document.createElement('canvas')
  canvas.width = 1080; canvas.height = 1440
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const bg = ctx.createLinearGradient(0, 0, 650, 1440)
  bg.addColorStop(0, '#10152f'); bg.addColorStop(0.58, '#34234b'); bg.addColorStop(1, '#87536c')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1440)
  ctx.fillStyle = '#f6d8ef'
  for (let i = 0; i < 210; i++) { ctx.globalAlpha = 0.25 + (i % 5) / 7; ctx.beginPath(); ctx.arc((i * 97.37) % 1080, (i * 149.17) % 1440, i % 9 === 0 ? 3 : 1.4, 0, Math.PI * 2); ctx.fill() }
  ctx.globalAlpha = 1; ctx.strokeStyle = '#f8b7d3'; ctx.lineWidth = 3; ctx.strokeRect(58, 58, 964, 1324)
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffeff5'
  ctx.font = 'italic 55px Georgia'; ctx.fillText('A Little Universe for You', 540, 210)
  ctx.font = '86px Georgia'; ctx.fillText('Happy Birthday', 540, 575)
  ctx.font = 'italic 80px Georgia'; ctx.fillText(birthday.name, 540, 700, 870)
  ctx.font = '100px Georgia'; ctx.fillText('♡', 540, 850)
  ctx.font = 'italic 36px Georgia'; ctx.fillText('With all my love,', 540, 1100); ctx.fillText(birthday.sender, 540, 1160, 850)
  canvas.toBlob(blob => { if (!blob) return; const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'a-little-universe-keepsake.png'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) }, 'image/png')
}

function QRView() {
  const [qr, setQr] = useState('')
  const [error, setError] = useState('')
  const url = new URL(window.location.href); url.searchParams.delete('qr'); url.hash = ''
  const destination = url.toString()
  useEffect(() => {
    let cancelled = false
    void QRCode.toDataURL(destination, { width: 800, margin: 3, errorCorrectionLevel: 'M', color: { dark: '#21162d', light: '#ffffff' } }).then(data => { if (!cancelled) setQr(data) }).catch(() => { if (!cancelled) setError('Could not generate the QR code. Reload to try again.') })
    return () => { cancelled = true }
  }, [destination])
  const local = ['localhost', '127.0.0.1'].includes(url.hostname) || /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(url.hostname)
  return <main className="universe qr-page"><Starfield /><section className="qr-card"><Heart fill="none" /><h1>For you ♡</h1><p>Scan this. I made something just for you.</p>{qr && <img className="qr-image" src={qr} alt="QR code for the birthday surprise" />}{error && <p role="alert">{error}</p>}<p className="qr-url">{destination}</p>{local && <p className="qr-warning">This is a local address. Open this page on the deployed public website to make a QR code she can scan anywhere.</p>}{qr && <a className="primary-button" href={qr} download="birthday-surprise-qr.png">Download QR code <Download size={17} /></a>}<a className="text-button" href={destination}>Preview the surprise</a></section></main>
}

function Surprise() {
  const [scene, setScene] = useState(0)
  const [transitioning, setTransitioning] = useState(false)
  const transitionTimer = useRef<number | null>(null)
  useEffect(() => () => { if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current) }, [])
  const [blown, setBlown] = useState(false)
  const [reason, setReason] = useState<number | null>(null)
  const [read, setRead] = useState<number[]>([])
  const [playing, setPlaying] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const music = useRef<BirthdayMusic | null>(null)
  const sceneRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const lastReason = useRef<HTMLButtonElement | null>(null)
  const started = useRef(false)

  useEffect(() => {
    const onFull = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFull)
    return () => { document.removeEventListener('fullscreenchange', onFull); music.current?.dispose(); music.current = null }
  }, [])
  useEffect(() => { if (started.current) sceneRef.current?.focus({ preventScroll: true }) }, [scene])
  useEffect(() => {
    if (reason !== null && dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal()
    if (reason === null && dialogRef.current?.open) dialogRef.current.close()
  }, [reason])

  async function toggleMusic() {
    music.current ??= new BirthdayMusic()
    if (playing) { music.current.pause(); setPlaying(false) }
    else setPlaying(await music.current.play(birthday.music ? asset(birthday.music) : ''))
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => undefined)
    else void document.documentElement.requestFullscreen?.().catch(() => undefined)
  }
  function go(next: number) {
    const destination = Math.min(scenes.length - 1, Math.max(0, next))
    if (transitionTimer.current !== null || destination === scene) return
    setReason(null)
    if (reducedMotion()) { setScene(destination); return }
    setTransitioning(true)
    transitionTimer.current = window.setTimeout(() => {
      setScene(destination)
      setTransitioning(false)
      transitionTimer.current = null
    }, 280)
  }
  function start() {
    started.current = true
    if (document.fullscreenEnabled && !document.fullscreenElement) toggleFullscreen()
    if (!playing) void toggleMusic()
    go(1)
  }
  function blowCandles() { if (!blown) { setBlown(true); celebrate() } }
  function openReason(i: number, button: HTMLButtonElement) { lastReason.current = button; setRead(previous => previous.includes(i) ? previous : [...previous, i]); setReason(i) }
  function closeReason() { setReason(null); requestAnimationFrame(() => lastReason.current?.focus()) }
  function replay() { setBlown(false); setRead([]); go(0) }

  function tapAnywhere(event: MouseEvent<HTMLElement>) {
    const target = event.target
    // Interactive controls keep their own actions; never advance twice.
    if (!(target instanceof Element) || target.closest('button, a, dialog, .top-bar, input, textarea, select, [role="button"]')) return
    if (transitioning || reason !== null || scene === scenes.length - 1 || window.getSelection()?.toString()) return
    if (scene === 0) { start(); return }
    if (scene === 1) { go(2); return }
    if (scene === 2 && !blown) { blowCandles(); return }
    if (scene === 6) { go(7); celebrate(); return }
    go(scene + 1)
  }

  return <main className={`universe scrapbook scene-${scene}`} onClick={tapAnywhere}>
    <div className="scrap-back" aria-hidden="true" /><div className="scrap-lace" aria-hidden="true" />
    <header className="top-bar">
      {scene > 0 ? <button className="icon-button" type="button" aria-label="Previous scene" onClick={() => go(scene - 1)}><ArrowLeft size={19} /></button> : <span className="brand-heart"><Heart size={21} strokeWidth={1.2} /></span>}
      <div className="progress" aria-label={`${scenes[scene]}, scene ${scene + 1} of ${scenes.length}`} role="status">{scenes.map((name, i) => <span key={name} className={i === scene ? 'current' : i < scene ? 'passed' : ''} />)}</div>
      <div className="controls"><button type="button" className="icon-button" aria-label={playing ? 'Mute music' : 'Play music'} aria-pressed={playing} onClick={() => void toggleMusic()}>{playing ? <Music2 size={18} /> : <VolumeX size={18} />}</button>{document.fullscreenEnabled && <button type="button" className="icon-button fullscreen" aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={toggleFullscreen}>{fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}</button>}</div>
    </header>
    <section key={scene} ref={sceneRef} className={`scene ${transitioning ? "scene-exiting" : ""}`} tabIndex={-1} aria-label={scenes[scene]}>
      {scene === 0 && <div className="scene-content opening">
        <span className="small-caption">A birthday surprise, just for you</span>
        <div className="opening-message"><span className="scrap-kicker">A LITTLE GIFT FROM ME TO YOU</span><span className="ribbon-bow" aria-hidden="true">୨ৎ</span><h1>Happy birthday,<br /><em>{birthday.name}.</em></h1><div className="opening-envelope"><Envelope /></div><p className="scrap-caption">Made with love, just for you.</p></div>
        <div className="scene-bottom"><PrimaryButton onClick={start}>Tap anywhere to continue</PrimaryButton><p className="hint">Best enjoyed with sound on ♡</p></div>
      </div>}
      {scene === 1 && <div className="scene-content gift-scene">
        <span className="scrap-kicker">UNWRAP A LITTLE HAPPINESS</span><h1>Gifts for you ♡</h1><p className="subtext">Pick a gift, or tap anywhere to explore.</p>
        <div className="gift-grid">
          <button className="gift-tile" onClick={() => go(6)}><Envelope small /><span>Message</span></button>
          <button className="gift-tile" onClick={() => go(4)}><span className="gift-art" aria-hidden="true">🧸</span><span>Memories</span></button>
          <button className="gift-tile" onClick={() => go(3)}><span className="gift-art" aria-hidden="true">💐</span><span>Flowers</span></button>
          <button className="gift-tile" onClick={() => go(2)}><span className="gift-art" aria-hidden="true">🎂</span><span>Birthday cake</span></button>
          <button className="gift-tile" onClick={() => go(5)}><span className="gift-art" aria-hidden="true">💌</span><span>Little reasons</span></button>
          <button className="gift-tile" onClick={() => go(7)}><span className="mini-record" aria-hidden="true" /><span>Song for you</span></button>
        </div><div className="scene-bottom"><PrimaryButton onClick={() => go(2)}>Start the surprise</PrimaryButton></div>
      </div>}
      {scene === 2 && <div className="scene-content cake-scene">
        <div className="cake-title"><span className="small-caption">Your special day</span><h1>Happy Birthday,<br /><em>{birthday.name}!</em></h1><p className="subtext">Close your eyes and make a wish.</p></div>
        <Cake blown={blown} />
        <div className="scene-bottom">{blown ? <PrimaryButton onClick={() => go(3)}>Your wish is on its way</PrimaryButton> : <button type="button" className="primary-button" onClick={blowCandles}>Blow out the candles <Sparkles size={17} /></button>}<p className="hint" role="status">{blown ? 'May your wish come true ♡' : 'Tap to blow them out.'}</p></div>
      </div>}
      {scene === 3 && <div className="scene-content flower-scene"><h1>Flowers for you</h1><article className="paper flower-paper"><div className="bouquet" aria-hidden="true">{['🌷','🌸','🌹','🌷','🌸'].map((flower,i)=><span key={i} style={{'--i':i} as CSSProperties}>{flower}</span>)}</div><h2>To my favorite person,</h2><p>If I could, I would bring you flowers every day. May your birthday bloom with happiness, and may you always know how loved you are.</p><p>With all my love ♡</p></article><div className="scene-bottom"><PrimaryButton onClick={() => go(4)}>Our little memories</PrimaryButton></div></div>}
      {scene === 4 && <div className="scene-content memories-scene"><h1>Our <em>little moments.</em></h1><p className="subtext">The things that make our story ours.</p><div className="memory-list">{birthday.memories.map((memory, i) => <article className="memory" key={memory.title}><span className="timeline-dot"><Heart size={12} fill="currentColor" /></span><div className={`polaroid photo-${i}`}>{memory.photo ? <img src={asset(memory.photo)} alt={memory.title} /> : <div className="memory-placeholder" aria-hidden="true"><span>✧</span><Heart strokeWidth={1.25} size={25} /></div>}<span>♡</span></div><div className="memory-copy"><h2>{memory.title}</h2>{memory.date && <p className="memory-date">{memory.date}</p>}<p>{memory.caption}</p></div></article>)}</div><div className="scene-bottom"><PrimaryButton onClick={() => go(5)}>There’s more</PrimaryButton></div></div>}
      {scene === 5 && <div className="scene-content reasons-scene"><h1>Reasons why<br /><em>I love you.</em></h1><p className="subtext">Open each little envelope.</p><div className="reason-grid">{birthday.reasons.map((_, i) => <button type="button" key={i} className={`reason-card ${read.includes(i) ? 'is-read' : ''}`} aria-label={`Read love note ${i + 1}${read.includes(i) ? ', already read' : ''}`} onClick={event => openReason(i, event.currentTarget)}><Envelope small opened={read.includes(i)} /><span>{read.includes(i) ? <Check size={13} /> : `♡ ${i + 1}`}</span></button>)}</div><p className="hint" aria-live="polite">{read.length} of {birthday.reasons.length} notes opened</p><div className="scene-bottom"><PrimaryButton onClick={() => go(6)}>One last letter</PrimaryButton></div></div>}
      {scene === 6 && <div className="scene-content letter-scene"><h1>A letter <em>for you.</em></h1><article className="paper"><span className="paper-flourish">❦</span><h2>My love,</h2>{birthday.letter.map((line, i) => <p key={i}>{line}</p>)}<p className="signature">Forever yours,<br />{birthday.sender} ♡</p></article><div className="scene-bottom"><PrimaryButton onClick={() => { go(7); celebrate() }}>One final surprise</PrimaryButton></div></div>}
      {scene === 7 && <div className="scene-content song-scene"><h1>A song for you</h1><article className="record-card"><div className={`vinyl ${playing ? 'spinning' : ''}`} aria-hidden="true"><span>♡</span></div><p>Every melody reminds me of you.</p><button type="button" className="primary-button" onClick={() => void toggleMusic()}>{playing ? 'Pause music' : 'Play our melody'} <Music2 size={17}/></button></article><div className="scene-bottom"><PrimaryButton onClick={() => go(8)}>One last surprise</PrimaryButton></div></div>}
      {scene === 8 && <div className="scene-content ending"><div className="end-heart"><Heart size={63} strokeWidth={1} /></div><h1>Happy birthday,<br /><em>{birthday.name}!</em></h1><div className="final-photos">{birthday.memories.map((m,i)=><div className="polaroid" key={i}>{m.photo ? <img src={asset(m.photo)} alt={m.title}/> : <div className="memory-placeholder">♡</div>}</div>)}</div><p className="subtext">Today and always, you are my favorite person.</p><div className="end-actions"><button type="button" className="primary-button" onClick={saveKeepsake}>Save a keepsake <Download size={17} /></button><button type="button" className="secondary-button" onClick={() => go(4)}>Revisit our memories <Heart size={17} /></button><button type="button" className="secondary-button" onClick={() => go(6)}>Read my letter again <ArrowRight size={17} /></button><button type="button" className="text-button" onClick={replay}><RotateCcw size={13} /> Replay the surprise</button></div><p className="hint">Made with all my love ♡</p></div>}
    </section>
    <style>{`
      .scene.scene-exiting {
        animation: birthday-scene-exit 280ms ease-in both !important;
        pointer-events: none;
      }
      .scene.scene-exiting * { pointer-events: none !important; }
      @keyframes birthday-scene-exit {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-6px); }
      }
      @media (prefers-reduced-motion: reduce) {
        .scene.scene-exiting { animation: none !important; }
      }
    `}</style>
    <dialog ref={dialogRef} className="love-dialog" onCancel={event => { event.preventDefault(); closeReason() }} onClick={event => { if (event.target === event.currentTarget) closeReason() }}><button type="button" aria-label="Close love note" className="close-note" onClick={closeReason}><X size={20} /></button><Heart className="note-heart" fill="currentColor" size={30} /><h2>Just a little reminder…</h2><p>{reason !== null && birthday.reasons[reason]}</p><button type="button" className="primary-button" onClick={closeReason}>With love <Heart size={16} /></button></dialog>
  </main>
}

export default function App() { return new URLSearchParams(window.location.search).has('qr') ? <QRView /> : <Surprise /> }
