import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { ArrowLeft, Heart, Music2, VolumeX, Download } from 'lucide-react'
import confetti from 'canvas-confetti'
import QRCode from 'qrcode'
import { birthday } from './config'
import { BirthdayMusic } from './audio'
import './App.css'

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
  const [page, setPage] = useState('cover')
  const [leaving, setLeaving] = useState(false)
  const [opened, setOpened] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [blown, setBlown] = useState(false)
  const timer = useRef<number | null>(null)
  const music = useRef<BirthdayMusic | null>(null)
  const order = ['cover','message','gifts','memory','collage','flowers','cake','song','final']
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); music.current?.dispose() }, [])
  async function toggleMusic() {
    music.current ??= new BirthdayMusic()
    if (playing) { music.current.pause(); setPlaying(false) }
    else setPlaying(await music.current.play(birthday.music ? asset(birthday.music) : ''))
  }
  function go(next: string) {
    if (timer.current !== null || next === page) return
    if (reducedMotion()) { setPage(next); return }
    setLeaving(true)
    timer.current = window.setTimeout(() => { setPage(next); setLeaving(false); timer.current = null }, 260)
  }
  function open() {
    if (opened) return
    setOpened(true)
    if (document.fullscreenEnabled && !document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => undefined)
    if (!playing) void toggleMusic()
    if (timer.current !== null) return
    timer.current = window.setTimeout(() => { timer.current = null; go('message') }, reducedMotion() ? 0 : 950)
  }
  function advance() {
    if (page === 'cover') { open(); return }
    if (page === 'cake' && !blown) { setBlown(true); celebrate(); return }
    const next = order[order.indexOf(page)+1]
    if (next) go(next)
  }
  function tap(event: MouseEvent<HTMLElement>) {
    if (!(event.target instanceof Element) || event.target.closest('button,a,input,textarea,video') || leaving || window.getSelection()?.toString()) return
    advance()
  }
  function photo(i: number) {
    const item = birthday.memories[i % birthday.memories.length]
    return item?.photo ? <img src={asset(item.photo)} alt={item.title}/> : <span className="photo-empty">♡<small>Add photo {i+1}</small></span>
  }
  return <main className="video-birthday" onClick={tap}>
    {page !== 'cover' && <button className="video-back" aria-label="Return to gifts" onClick={() => go(page === 'gifts' ? 'message' : 'gifts')}><ArrowLeft size={19}/></button>}
    {page !== 'cover' && <button className="video-sound" aria-label={playing ? 'Mute music' : 'Play music'} onClick={() => void toggleMusic()}>{playing ? <Music2 size={19}/> : <VolumeX size={19}/>}</button>}
    <section key={page} className={`video-page ${leaving ? 'video-exit' : ''} video-${page}`}>
      {page === 'cover' && <><h1 className="cover-script">Happy Birthday, Love!</h1><button className="cover-envelope" onClick={open} aria-label="Open envelope"><Envelope opened={opened}/></button><p className="video-hint">tap the envelope for the surprise...</p></>}
      {page === 'message' && <><div className="message-photos"><div className="video-polaroid">{photo(0)}</div><div className="balloon-pair" aria-hidden="true"><Heart fill="currentColor"/><Heart fill="currentColor"/></div></div><div className="video-letter"><h1>To my love,</h1>{birthday.letter.map((line,i)=><p key={i}>{line}</p>)}<p>Happy Birthday, {birthday.name}! ♡</p><p>Forever yours,<br/>{birthday.sender}</p></div><button className="video-next" onClick={()=>go('gifts')}>Gifts for you →</button></>}
      {page === 'gifts' && <><h1>Gifts for you</h1><div className="video-gifts">
        <button onClick={()=>go('message')}><Envelope small/><span>Message</span></button>
        <button onClick={()=>go('memory')}><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#d5a06f" stroke="#a46e46" strokeWidth="2"><circle cx="29" cy="22" r="13"/><circle cx="71" cy="22" r="13"/><ellipse cx="50" cy="69" rx="26" ry="28"/><ellipse cx="23" cy="62" rx="13" ry="17"/><ellipse cx="77" cy="62" rx="13" ry="17"/><ellipse cx="32" cy="88" rx="17" ry="11"/><ellipse cx="68" cy="88" rx="17" ry="11"/><circle cx="50" cy="35" r="30"/></g><ellipse cx="50" cy="46" rx="14" ry="10" fill="#f3d6ac"/><circle cx="39" cy="32" r="3" fill="#43271c"/><circle cx="61" cy="32" r="3" fill="#43271c"/><ellipse cx="50" cy="42" rx="5" ry="4" fill="#43271c"/><path d="M50 78C15 58 42 47 50 61C58 47 85 58 50 78" fill="#f4b2bb"/></svg><span>Memories</span></button>
        <button onClick={()=>go('flowers')}><span className="gift-bouquet" aria-hidden="true">✿<i>✿</i>✿<b>❧</b></span><span>Flowers</span></button>
      </div><button className="video-next" onClick={()=>go('cake')}>Birthday surprise →</button></>}
      {page === 'memory' && <><h1>Memories made with you</h1><div className="memory-composition"><div className="filmstrip">{birthday.memories.map((_,i)=><div key={i}>{photo(i)}</div>)}</div><article className="white-letter"><p>Every photo holds a story, a moment filled with laughter, love, and memories that I will always cherish.</p>{birthday.memories.map((m,i)=><p key={i}>{m.caption}</p>)}<span className="corner-flower">✿</span></article></div><button className="video-next" onClick={()=>go('collage')}>More memories →</button></>}
      {page === 'collage' && <><h1>Our little moments</h1><div className="video-collage">{Array.from({length:5},(_,i)=><div key={i} className="video-polaroid">{photo(i)}</div>)}<svg viewBox="0 0 300 350" aria-hidden="true"><path d="M70 35C250 10 240 160 85 130S20 290 240 300" fill="none" stroke="#f7cec1" strokeDasharray="4 5"/></svg></div><button className="video-next" onClick={()=>go('gifts')}>Back to gifts →</button></>}
      {page === 'flowers' && <><h1>Flowers for you</h1><div className="gingham"><article className="white-letter"><p>I wish I could give you these flowers in person.</p><p>May your birthday be filled with beautiful moments, and may you always remember how much you are loved.</p><p>Happy Birthday, my love! ♡</p><span className="corner-flower">✿</span></article><div className="flower-sticker" aria-hidden="true">💐</div><span className="mini-record" aria-hidden="true"/></div><button className="video-next" onClick={()=>go('gifts')}>Back to gifts →</button></>}
      {page === 'cake' && <><h1>Make a birthday wish</h1><Cake blown={blown}/><button className="video-next" onClick={advance}>{blown ? 'Continue →' : 'Blow out the candles ♡'}</button></>}
      {page === 'song' && <><h1>Song for you</h1><div className="song-composition"><div className="song-player"><div className={`vinyl ${playing?'spinning':''}`}><span>♡</span></div><button onClick={()=>void toggleMusic()}>{playing?'Pause':'Play'} our melody</button></div><div className="song-photos"><div className="video-polaroid">{photo(0)}</div><div className="video-polaroid">{photo(1)}</div></div></div><button className="video-next" onClick={()=>go('final')}>One last thing →</button></>}
      {page === 'final' && <><div className="final-cover">{photo(0)}<h1>HAPPY BIRTHDAY</h1><p>{birthday.name} ♡</p></div><button className="video-next" onClick={saveKeepsake}>Save a keepsake</button><button className="video-next" onClick={()=>{setOpened(false);setBlown(false);go('cover')}}>Replay surprise</button></>}
    </section>
    {page !== 'cover' && page !== 'final' && <p className="video-footer">tap anywhere to continue ♡</p>}
  </main>
}

export default function App() { return new URLSearchParams(window.location.search).has('qr') ? <QRView /> : <Surprise /> }
