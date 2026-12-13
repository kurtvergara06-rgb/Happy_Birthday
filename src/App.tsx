import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, Download, Heart, Maximize, Minimize, Music2, VolumeX, RotateCcw, Sparkles, X } from 'lucide-react'
import confetti from 'canvas-confetti'
import QRCode from 'qrcode'
import { birthday } from './config'
import { BirthdayMusic } from './audio'
import './App.css'

const scenes = ['Welcome', 'Invitation', 'Celebration', 'Wish', 'Memories', 'Reasons', 'Love letter', 'Final surprise', 'Keepsake']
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

function Constellation({ children }: { children: ReactNode }) {
  return <div className="constellation">
    <div className="heart-outline" aria-hidden="true">{Array.from({ length: 86 }, (_, i) => {
      const t = i / 86 * Math.PI * 2
      const x = 16 * Math.sin(t) ** 3
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      return <i key={i} style={{ left: `${50 + x * 2.68}%`, top: `${44 - y * 2.84}%`, '--delay': `${-i * 0.05}s`, '--size': `${i % 9 === 0 ? 4 : 2}px` } as CSSProperties} />
    })}</div>
    <div className="heart-message">{children}</div>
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
  return <div className={`cake-stage ${blown ? 'blown' : ''}`} aria-label={blown ? 'Birthday cake with candles extinguished' : 'Birthday cake with five lit candles'} role="img">
    <div className="cake-glow" />
    <div className="cake">
      <div className="plate" />
      <div className="cake-body"><div className="frosting-lines" /><div className="icing-drops">{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</div><Heart className="cake-heart" fill="currentColor" strokeWidth={1.5} /></div>
      <div className="cake-top"><span className="berry left-berry" /><span className="berry right-berry" /><span className="cream cream-one" /><span className="cream cream-two" /></div>
      <div className="candles">{Array.from({ length: 5 }, (_, i) => <div className="candle" key={i} style={{ '--delay': `${i * -0.24}s`, '--candle-height': `${i === 2 ? 56 : i % 2 ? 47 : 40}px` } as CSSProperties}><span className="flame" /><span className="wick" /></div>)}</div>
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
  const [opened, setOpened] = useState(false)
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
  function go(next: number) { setScene(Math.min(scenes.length - 1, Math.max(0, next))); setReason(null) }
  function start() {
    started.current = true
    if (document.fullscreenEnabled && !document.fullscreenElement) toggleFullscreen()
    if (!playing) void toggleMusic()
    go(1)
  }
  function openEnvelope() { setOpened(true) }
  function blowCandles() { if (!blown) { setBlown(true); celebrate() } }
  function openReason(i: number, button: HTMLButtonElement) { lastReason.current = button; setRead(previous => previous.includes(i) ? previous : [...previous, i]); setReason(i) }
  function closeReason() { setReason(null); requestAnimationFrame(() => lastReason.current?.focus()) }
  function replay() { setOpened(false); setBlown(false); setRead([]); go(0) }

  function tapAnywhere(event: MouseEvent<HTMLElement>) {
    const target = event.target
    // Interactive controls keep their own actions; never advance twice.
    if (!(target instanceof Element) || target.closest('button, a, dialog, .top-bar, input, textarea, select, [role="button"]')) return
    if (reason !== null || scene === scenes.length - 1 || window.getSelection()?.toString()) return
    if (scene === 0) { start(); return }
    if (scene === 1) {
      if (!opened) openEnvelope()
      else { go(2); celebrate() }
      return
    }
    if (scene === 2 && !blown) { blowCandles(); return }
    if (scene === 6) { go(7); celebrate(); return }
    go(scene + 1)
  }

  return <main className={`universe scene-${scene}`} onClick={tapAnywhere}>
    <div className="landscape" aria-hidden="true" /><div className="vignette" aria-hidden="true" /><Starfield />
    <header className="top-bar">
      {scene > 0 ? <button className="icon-button" type="button" aria-label="Previous scene" onClick={() => go(scene - 1)}><ArrowLeft size={19} /></button> : <span className="brand-heart"><Heart size={21} strokeWidth={1.2} /></span>}
      <div className="progress" aria-label={`${scenes[scene]}, scene ${scene + 1} of ${scenes.length}`} role="status">{scenes.map((name, i) => <span key={name} className={i === scene ? 'current' : i < scene ? 'passed' : ''} />)}</div>
      <div className="controls"><button type="button" className="icon-button" aria-label={playing ? 'Mute music' : 'Play music'} aria-pressed={playing} onClick={() => void toggleMusic()}>{playing ? <Music2 size={18} /> : <VolumeX size={18} />}</button>{document.fullscreenEnabled && <button type="button" className="icon-button fullscreen" aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={toggleFullscreen}>{fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}</button>}</div>
    </header>
    <section key={scene} ref={sceneRef} className="scene" tabIndex={-1} aria-label={scenes[scene]}>
      {scene === 0 && <div className="scene-content opening">
        <span className="small-caption">A birthday surprise, just for you</span>
        <div className="opening-message"><span className="little-star">✧</span><h1>Of all the people<br />in this universe,<br /><em>I’m glad I found you.</em></h1><Heart className="opening-heart" size={38} strokeWidth={1.1} /></div>
        <div className="scene-bottom"><PrimaryButton onClick={start}>Tap anywhere to continue</PrimaryButton><p className="hint">Best enjoyed with sound on ♡</p></div>
      </div>}
      {scene === 1 && <div className="scene-content envelope-scene">
        <h1>I have something<br /><em>special for you.</em></h1><p className="subtext">A little gift from my heart to yours.</p>
        <button type="button" className="envelope-button" aria-label={opened ? 'Envelope opened' : 'Open your birthday envelope'} onClick={openEnvelope}><Envelope opened={opened} /></button>
        <div className="scene-bottom">{opened ? <PrimaryButton onClick={() => { go(2); celebrate() }}>See your surprise</PrimaryButton> : <button type="button" className="primary-button" onClick={openEnvelope}>Tap to open <Heart size={17} /></button>}<p className="hint">{opened ? 'Made with love, always.' : 'There’s a little magic inside.'}</p></div>
      </div>}
      {scene === 2 && <div className="scene-content cake-scene">
        <div className="cake-title"><span className="small-caption">Your special day</span><h1>Happy Birthday,<br /><em>{birthday.name}!</em></h1><p className="subtext">Close your eyes and make a wish.</p></div>
        <Cake blown={blown} />
        <div className="scene-bottom">{blown ? <PrimaryButton onClick={() => go(3)}>Your wish is on its way</PrimaryButton> : <button type="button" className="primary-button" onClick={blowCandles}>Blow out the candles <Sparkles size={17} /></button>}<p className="hint" role="status">{blown ? 'May your wish come true ♡' : 'Tap to blow them out.'}</p></div>
      </div>}
      {scene === 3 && <div className="scene-content wish-scene"><Constellation><h1>May all your<br />wishes come true,<br /><em>not just today,<br />but always.</em></h1><Heart size={25} strokeWidth={1.2} /></Constellation><div className="scene-bottom"><PrimaryButton onClick={() => go(4)}>A few little memories</PrimaryButton></div></div>}
      {scene === 4 && <div className="scene-content memories-scene"><h1>Our <em>little moments.</em></h1><p className="subtext">The things that make our story ours.</p><div className="memory-list">{birthday.memories.map((memory, i) => <article className="memory" key={memory.title}><span className="timeline-dot"><Heart size={12} fill="currentColor" /></span><div className={`polaroid photo-${i}`}>{memory.photo ? <img src={asset(memory.photo)} alt={memory.title} /> : <div className="memory-placeholder" aria-hidden="true"><span>✧</span><Heart strokeWidth={1.25} size={25} /></div>}<span>♡</span></div><div className="memory-copy"><h2>{memory.title}</h2>{memory.date && <p className="memory-date">{memory.date}</p>}<p>{memory.caption}</p></div></article>)}</div><div className="scene-bottom"><PrimaryButton onClick={() => go(5)}>There’s more</PrimaryButton></div></div>}
      {scene === 5 && <div className="scene-content reasons-scene"><h1>Reasons why<br /><em>I love you.</em></h1><p className="subtext">Open each little envelope.</p><div className="reason-grid">{birthday.reasons.map((_, i) => <button type="button" key={i} className={`reason-card ${read.includes(i) ? 'is-read' : ''}`} aria-label={`Read love note ${i + 1}${read.includes(i) ? ', already read' : ''}`} onClick={event => openReason(i, event.currentTarget)}><Envelope small opened={read.includes(i)} /><span>{read.includes(i) ? <Check size={13} /> : `♡ ${i + 1}`}</span></button>)}</div><p className="hint" aria-live="polite">{read.length} of {birthday.reasons.length} notes opened</p><div className="scene-bottom"><PrimaryButton onClick={() => go(6)}>One last letter</PrimaryButton></div></div>}
      {scene === 6 && <div className="scene-content letter-scene"><h1>A letter <em>for you.</em></h1><article className="paper"><span className="paper-flourish">❦</span><h2>My love,</h2>{birthday.letter.map((line, i) => <p key={i}>{line}</p>)}<p className="signature">Forever yours,<br />{birthday.sender} ♡</p></article><div className="scene-bottom"><PrimaryButton onClick={() => { go(7); celebrate() }}>One final surprise</PrimaryButton></div></div>}
      {scene === 7 && <div className="scene-content finale"><span className="small-caption">In this little universe of ours</span><Constellation><h1>Happy Birthday,<br /><em>{birthday.name}!</em></h1><p>I love you beyond the stars.</p></Constellation><div className="scene-bottom"><PrimaryButton onClick={() => go(8)}>Keep this moment</PrimaryButton></div></div>}
      {scene === 8 && <div className="scene-content ending"><div className="end-heart"><Heart size={63} strokeWidth={1} /></div><h1>A little universe<br /><em>for you.</em></h1><p className="subtext">Today and always, you are my favorite person.</p><div className="end-actions"><button type="button" className="primary-button" onClick={saveKeepsake}>Save a keepsake <Download size={17} /></button><button type="button" className="secondary-button" onClick={() => go(4)}>Revisit our memories <Heart size={17} /></button><button type="button" className="secondary-button" onClick={() => go(6)}>Read my letter again <ArrowRight size={17} /></button><button type="button" className="text-button" onClick={replay}><RotateCcw size={13} /> Replay the surprise</button></div><p className="hint">Made with all my love ♡</p></div>}
    </section>
    <dialog ref={dialogRef} className="love-dialog" onCancel={event => { event.preventDefault(); closeReason() }} onClick={event => { if (event.target === event.currentTarget) closeReason() }}><button type="button" aria-label="Close love note" className="close-note" onClick={closeReason}><X size={20} /></button><Heart className="note-heart" fill="currentColor" size={30} /><h2>Just a little reminder…</h2><p>{reason !== null && birthday.reasons[reason]}</p><button type="button" className="primary-button" onClick={closeReason}>With love <Heart size={16} /></button></dialog>
  </main>
}

export default function App() { return new URLSearchParams(window.location.search).has('qr') ? <QRView /> : <Surprise /> }
