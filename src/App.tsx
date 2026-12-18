import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { Heart, Download } from 'lucide-react'
import confetti from 'canvas-confetti'
import QRCode from 'qrcode'
import { birthday } from './config'
import './App.css'
import BouquetAssembly from './BouquetAssembly'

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

function Cake({ blown, blowing }: { blown: boolean; blowing: boolean }) {
  const heart = 'M180 128 C142 65 37 69 28 132 C17 190 109 223 180 265 C251 223 343 190 332 132 C323 69 218 65 180 128Z'
  return <div className={`wish-cake ${blown ? 'wish-blown' : blowing ? 'wish-blowing' : ''}`} role="img" aria-label={blown ? 'Heart-shaped cake with extinguished number 22 candles' : 'Vintage heart-shaped birthday cake with two lit number 2 candles'}>
    <div className="wish-candle-glow" />
    <svg viewBox="0 0 360 340" aria-hidden="true">
      <defs>
        <linearGradient id="wish-side" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f4d9b6"/><stop offset=".5" stopColor="#fff2d9"/><stop offset="1" stopColor="#cfab83"/></linearGradient>
        <radialGradient id="wish-top" cx=".45" cy=".35" r=".75"><stop stopColor="#fffaf0"/><stop offset="1" stopColor="#e8c8a4"/></radialGradient>
        <linearGradient id="wish-icing"><stop stopColor="#590817"/><stop offset=".5" stopColor="#b84150"/><stop offset="1" stopColor="#780b20"/></linearGradient>
        <linearGradient id="wish-plate" x2="0" y2="1"><stop stopColor="#fff4dc"/><stop offset="1" stopColor="#b89573"/></linearGradient>
        <linearGradient id="wish-number"><stop stopColor="#fff8df"/><stop offset=".5" stopColor="#e5bb77"/><stop offset="1" stopColor="#ad713f"/></linearGradient>
        <radialGradient id="wish-fire"><stop stopColor="#fff"/><stop offset=".45" stopColor="#ffe6a1"/><stop offset="1" stopColor="#e79038"/></radialGradient>
        <filter id="wish-shadow"><feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#180005" floodOpacity=".45"/></filter>
        <g id="wish-rosette"><circle r="9" fill="#79152a"/><path d="M-6 1Q-7-8 2-7Q10-4 5 3Q1 8-4 3Q-5-2 1-3Q5-1 1 2" stroke="#d27478" strokeWidth="1.8" fill="none"/></g>
      </defs>
      <ellipse cx="180" cy="288" rx="169" ry="27" fill="#190006" opacity=".55"/>
      <ellipse cx="180" cy="278" rx="171" ry="30" fill="url(#wish-plate)" stroke="#fce1b4" strokeWidth="2"/>
      <g filter="url(#wish-shadow)">
        <path d={heart} transform="translate(0 33)" fill="url(#wish-side)" stroke="#bd9274" strokeWidth="2"/>
        <path d="M28 132V165C17 223 109 256 180 298C251 256 343 223 332 165V132" fill="url(#wish-side)" stroke="#bd9274" strokeWidth="1.5"/>
        <path d={heart} fill="url(#wish-top)" stroke="#e9caaa" strokeWidth="2"/>
        <path d={heart} fill="none" stroke="url(#wish-icing)" strokeWidth="10" strokeLinecap="round" strokeDasharray="2 10"/>
        <path d="M36 175Q51 190 66 186Q83 215 100 208Q120 238 137 230Q158 258 180 252Q202 258 223 230Q240 238 260 208Q277 215 294 186Q309 190 324 175" stroke="#8f2034" strokeWidth="4" fill="none"/>
        <g>{[[50,135],[69,108],[99,101],[129,112],[180,150],[231,112],[261,101],[291,108],[310,135],[294,172],[267,194],[236,215],[207,235],[180,251],[153,235],[124,215],[93,194],[66,172]].map(([x,y],i)=><use key={i} href="#wish-rosette" transform={`translate(${x} ${y}) scale(.85)`}/>)}</g>
        <text x="180" y="191" textAnchor="middle" fill="#86172b" fontFamily="Great Vibes, cursive" fontSize="25">Happy Birthday</text>
        <text x="180" y="216" textAnchor="middle" fill="#86172b" fontFamily="Great Vibes, cursive" fontSize="26">Mahal</text>
      </g>
      {[0,1].map(i=><g className={`wish-number wish-number-${i}`} key={i} transform={`translate(${139+i*81} 0)`}>
        <text x="0" y="132" textAnchor="middle" fontSize="96" fontWeight="bold" fontFamily="Georgia, serif" stroke="#8f2337" strokeWidth="6" paintOrder="stroke" fill="url(#wish-number)">2</text>
        <path d="M0 60V51" stroke="#422020" strokeWidth="2.5"/>
        {!blown && <g className="wish-flame" key={blowing ? 'gust' : 'lit'}><ellipse cx="0" cy="36" rx="13" ry="19" fill="#ffae54" opacity=".24"/><path d="M0 13Q-21 36-9 45Q0 52 9 45Q20 35 0 13Z" fill="url(#wish-fire)"/><ellipse cx="0" cy="40" rx="3" ry="7" fill="#fffbea"/></g>}
        {(blowing || blown) && <path key="smoke" className="wish-smoke" d="M0 51C-12 35 15 29 0 16S-5 -1 7 -10" stroke="#e2c9bf" fill="none" strokeWidth="3" strokeLinecap="round"/>}
      </g>)}
    </svg>
  </div>
}

function BirthdayWish({ onBack, allOpened }: { onBack: () => void; allOpened: boolean }) {
  const [blown, setBlown] = useState(false)
  const [blowing, setBlowing] = useState(false)
  const blowTimer = useRef<number | null>(null)
  const [micLevel, setMicLevel] = useState(0)
  const [micError, setMicError] = useState('')
  const [mic, setMic] = useState<'idle' | 'requesting' | 'listening' | 'unavailable'>('idle')
  const [finished, setFinished] = useState(false)
  const session = useRef<{stream?: MediaStream; context?: AudioContext; frame?: number; active: boolean}>({active:false})
  const mounted = useRef(true)
  const done = useRef(false)
  function stopListening() {
    const s = session.current
    s.active = false
    if (s.frame !== undefined) cancelAnimationFrame(s.frame)
    s.stream?.getTracks().forEach(track => track.stop())
    if (s.context && s.context.state !== 'closed') void s.context.close().catch(()=>{})
    session.current = {active:false}
  }
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; stopListening(); if (blowTimer.current !== null) window.clearTimeout(blowTimer.current) }
  }, [])
  useEffect(() => {
    if (!blown) return
    const id = window.setTimeout(()=>setFinished(true), 1600)
    return () => window.clearTimeout(id)
  }, [blown])
  function blowOut() {
    if (done.current || !mounted.current) return
    done.current = true
    stopListening()
    setMic('idle')
    setBlowing(true)
    setMicLevel(0)
    blowTimer.current = window.setTimeout(() => {
      setBlown(true)
      setBlowing(false)
      celebrate()
    }, 2600)
  }
  async function enableMic() {
    if (done.current || session.current.active) return
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      setMicError('Microphone requires HTTPS or localhost and a supported browser.')
      setMic('unavailable'); return
    }
    const s = {active:true} as typeof session.current
    session.current = s
    setMicError('')
    setMic('requesting')
    try {
      // Resume from the actual button gesture, before the asynchronous permission prompt.
      const context = new AudioContext()
      s.context = context
      const resume = context.resume()
      void resume.catch(()=>{})
      const stream = await navigator.mediaDevices.getUserMedia({audio:true})
      if (!mounted.current || !s.active || done.current) { stream.getTracks().forEach(t=>t.stop()); return }
      s.stream = stream
      await resume
      if (!mounted.current || !s.active || done.current) return
      if (context.state !== 'running') await context.resume()
      const analyser = context.createAnalyser()
      analyser.fftSize = 1024
      context.createMediaStreamSource(stream).connect(analyser)
      const samples = new Float32Array(analyser.fftSize)
      const started = performance.now()
      let baseline = .003
      let sustained = 0
      let lastMeter = 0
      setMic('listening')
      function measure() {
        if (!s.active || !mounted.current || done.current) return
        analyser.getFloatTimeDomainData(samples)
        let sum = 0
        for (const sample of samples) sum += sample * sample
        const rms = Math.sqrt(sum / samples.length)
        const now = performance.now()
        if (now-lastMeter >= 80) { setMicLevel(Math.min(100, Math.round(rms*1200))); lastMeter = now }
        if (now-started < 350) baseline = baseline*.9 + Math.min(rms,.025)*.1
        else {
          const threshold = Math.max(.009, Math.min(.045, baseline*2.2+.003))
          if (rms > threshold) {
            if (!sustained) sustained = now
            if (now-sustained >= 100) { blowOut(); return }
          } else sustained = 0
        }
        s.frame = requestAnimationFrame(measure)
      }
      s.frame = requestAnimationFrame(measure)
    } catch (error) {
      if (session.current === s) {
        stopListening()
        if (mounted.current && !done.current) {
          setMicError(error instanceof Error && error.name === 'NotAllowedError' ? 'Microphone permission denied. Allow it in browser site settings and try again.' : 'Could not access your microphone. Check the selected input device and browser permissions.')
          setMic('unavailable')
        }
      }
    }
  }
  return <div className={`wish-experience ${blown ? 'wish-celebrated' : ''}`}>
    <p className="wish-eyebrow">A little birthday surprise</p>
    <h1>{blown ? 'Happy 22nd Birthday, Mahal! ♡' : 'Make a wish, Mahal'}</h1>
    <Cake blown={blown} blowing={blowing}/>
    {!blown ? <div className="wish-controls">
      <p>Close your eyes and make a wish.</p>
      <p className="wish-instruction">{mic === 'listening' ? 'Now blow gently towards your microphone!' : 'Blow out your candles and let your wish come true.'}</p>
      <button type="button" className="wish-mic" onClick={()=>void enableMic()} disabled={blowing||mic==='requesting'||mic==='listening'}>{mic==='requesting'?'Allow microphone access…':mic==='listening'?'Listening for your wish…':'Enable microphone ♡'}</button>
      {mic==='listening' && <div className="wish-input-meter"><meter min={0} max={100} value={micLevel} aria-label="Microphone input level"/><small>Microphone input · blow gently</small><button type="button" className="video-next" onClick={()=>{stopListening();setMic('idle');setMicLevel(0)}}>Retry microphone</button></div>}
      {mic==='unavailable' && <p className="wish-instruction" role="status">{micError} You can still tap to blow out the candles.</p>}
      <button type="button" className="video-next" onClick={blowOut} disabled={blowing}>{blowing ? "Making your wish come true…" : "Tap to blow out the candles ♡"}</button>
      <p className="wish-privacy">Microphone audio is processed on your device only, never recorded or uploaded.</p>
    </div> : <p className="wish-congratulations" role="status">May all your wishes come true, Mahal.</p>}
    {finished && <div className="wish-finale">
      <div className="wish-keepsake"><img src={asset(birthday.messagePhotos[0])} alt="A special moment together"/></div>
      <h2>Happy Monthsary, Mahal!</h2>
      <p>Another birthday, another month together, and so many more memories to make. I hope this year brings you everything your heart wishes for.</p>
      <p>Here's to more birthdays and monthsaries together. ♡</p>
    </div>}
    <button className="video-next wish-back" type="button" onClick={onBack}>{allOpened ? 'Next →' : 'Back to gifts →'}</button>
  </div>
}

function celebrate() {
  if (reducedMotion()) return
  const colors = ['#d9a24f', '#fff0dc', '#a62c49', '#ffdf9f', '#eaa0ae']
  void confetti({ particleCount: 90, spread: 85, startVelocity: 35, origin: { y: 0.58 }, colors, disableForReducedMotion: true })
  void confetti({ particleCount: 45, angle: 60, spread: 65, origin: { x: 0, y: 0.7 }, colors, disableForReducedMotion: true })
  void confetti({ particleCount: 45, angle: 120, spread: 65, origin: { x: 1, y: 0.7 }, colors, disableForReducedMotion: true })
}

function RomanticEnding({ onReplay }: { onReplay: () => void }) {
  const [stage, setStage] = useState(() => reducedMotion() ? 3 : 0)
  useEffect(() => {
    if (reducedMotion()) return
    const timers = [2000, 7000, 10500].map((delay, i) => window.setTimeout(()=>setStage(i+1),delay))
    return () => timers.forEach(timer=>window.clearTimeout(timer))
  }, [])
  return <div className="cinematic-ending">
    <img className="ending-photo" src={asset("images/IMG_20261213_160839_432.jpg")} alt="A cherished photograph of us together"/>
    <div className="ending-shade" aria-hidden="true"/>
    <div className="ending-dust" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{'--dust-x': `${(i*37+11)%100}%`, '--dust-delay': `${-i*.8}s`, '--dust-time': `${8+i%5}s`} as CSSProperties}/>)}</div>
    <div className="ending-dedication" aria-live="polite">
      {stage === 1 && <p className="ending-intro">Of all the moments in my life,<br/>my favorites are the ones with you.</p>}
      {stage >= 2 && <div className="ending-title"><h1>HAPPY MONTHSARY<br/>&amp; 22ND BIRTHDAY</h1><h2>Mahal ♡</h2></div>}
      {stage >= 3 && <div className="ending-close"><p>Here’s to many more years of us.</p><button type="button" className="video-next" onClick={onReplay}>Replay our memories ♡</button></div>}
    </div>
  </div>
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

function FlowerGift({ onSong, onFinish, allOpened }: { onSong: () => void; onFinish: () => void; allOpened: boolean }) {
  const [ready, setReady] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  function openLetter() {
    const modal = dialog.current
    const envelope = trigger.current?.querySelector('.flower-envelope-art')
    if (!modal || modal.open || !envelope) return
    const bounds = envelope.getBoundingClientRect()
    modal.style.setProperty('--envelope-x', `${bounds.left + bounds.width / 2 - window.innerWidth / 2}px`)
    modal.style.setProperty('--envelope-y', `${bounds.top + bounds.height / 2 - window.innerHeight / 2}px`)
    modal.showModal()
    modal.querySelector('.flower-letter-panel')?.scrollTo(0, 0)
  }
  const envelopeArt = <span className="flower-envelope-art" aria-hidden="true">
    <span className="flower-envelope-back"/>
    <span className="flower-envelope-note"><span>♡</span><i/><i/><i/></span>
    <span className="flower-envelope-front"/>
    <span className="flower-envelope-flap"><span className="flower-envelope-seal">♡</span></span>
  </span>
  return <div className="flower-opening">
    <header className="flower-combined-heading"><h1>Flowers for you, Mahal! ♡</h1></header>
    <BouquetAssembly onComplete={setReady}/>
    <div className="flower-actions">
      <button ref={trigger} type="button" className="flower-envelope-trigger" hidden={!ready} onClick={openLetter} aria-haspopup="dialog">
        {envelopeArt}
        <span>Open my letter</span>
      </button>
      <button className="video-next" onClick={onFinish}>{allOpened ? 'Next →' : 'Back to gifts →'}</button>
    </div>
    <dialog ref={dialog} className="flower-letter-modal" aria-labelledby="flower-letter-title" onClose={()=>trigger.current?.focus()}>
      <div className="flower-letter-opening-stage" aria-hidden="true">{envelopeArt}</div>
      <div className="flower-letter-panel" onAnimationEnd={event=>{
        if (event.target === event.currentTarget && dialog.current?.open) closeButton.current?.focus({preventScroll:true})
      }}>
      <button ref={closeButton} type="button" className="flower-letter-close" aria-label="Close letter" onClick={()=>dialog.current?.close()}>×</button>
      <div className="flower-letter-shell">
        <article className="flower-letter-paper">
          <h2 id="flower-letter-title">Flowers for you, Mahal! ♡</h2>
          <p>Virtual flowers muna for now, HAHAHA. Pero sana kahit simpleng surprise lang ito, mapasaya pa rin kita at mapangiti ngayong special day mo.</p>
          <p>If there's one thing I want you to always remember, it's that you deserve to receive beautiful things, not just on your birthday or our monthsary, but even on ordinary days.</p>
          <p>Thank you for being my pahinga, my favorite person, and someone I can always be myself with. Sobrang saya ko na ikaw ang kasama ko sa mga simpleng moments ng buhay ko.</p>
          <p>Sana kahit gaano pa karaming birthdays at monthsaries ang dumaan, hindi ako magsawang pasayahin ka, at hindi ka rin magsawang tumanggap ng flowers galing sa akin.</p>
          <p>These flowers may be virtual, but my love for you will always be real.</p>
          <p>Happy Birthday and Happy Monthsary, Mahal! ♡</p>
        </article>
        <div className="flower-letter-song">
          <button type="button" className="flower-vinyl-button" aria-label="Open your song" onClick={()=>{dialog.current?.close(); onSong()}}><img className="flower-vinyl-art" src={asset("images/vinyl-slow.gif")} alt=""/><svg className="vinyl-click-label" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="vinyl-label-curve" d="M 28,51 Q 60,12 92,51"/></defs><text><textPath href="#vinyl-label-curve" startOffset="50%" textAnchor="middle">Click Here</textPath></text></svg></button>
          <span>Open your song</span>
        </div>
      </div>
      </div>
    </dialog>
  </div>
}

function Surprise() {
  const [page, setPage] = useState('cover')
  const [leaving, setLeaving] = useState(false)
  const [opened, setOpened] = useState(false)
  const [giftsSeen, setGiftsSeen] = useState(false)
  const [openedGifts, setOpenedGifts] = useState<string[]>([])
  const allOpened = ['message', 'memory', 'flowers', 'cake'].every(gift => openedGifts.includes(gift))
  const backgroundAudio = useRef<HTMLAudioElement>(null)
  const [musicMuted, setMusicMuted] = useState(false)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const giftGrid = useRef<HTMLDivElement>(null)
  function startMusic() {
    const audio = backgroundAudio.current
    if (!audio || audio.muted || page === 'song') return
    audio.volume = .15
    void audio.play().catch(()=>{})
  }
  useEffect(() => {
    const audio = backgroundAudio.current
    if (!audio) return
    audio.volume = .15
    if (page === 'song' || musicMuted) audio.pause()
    else void audio.play().catch(()=>{})
  }, [page, musicMuted])
  const messageScene = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!['message', 'memory', 'song'].includes(page) || !messageScene.current) return
    const selectors = page === 'song' ? 'h1, .song-video, .song-stamp, .song-decoration, .video-next' : page === 'memory' ? 'h1, .filmstrip, .white-letter' : '.message-photos, .video-letter h1, .video-letter p, .video-next'
    const elements = messageScene.current.querySelectorAll<HTMLElement>(selectors)
    const animations = Array.from(elements, (element, index) => element.animate(
      [{ opacity: 0, filter: 'blur(14px)' }, { opacity: 1, filter: 'blur(0px)' }],
      { duration: 1500, delay: 300 + index * (page === 'message' ? 650 : 500), easing: 'ease-in-out', fill: 'both' }
    ))
    return () => animations.forEach(animation => animation.cancel())
  }, [page])

  useEffect(() => {
    if (page !== 'memory' || !messageScene.current) return
    const gallery = messageScene.current.querySelector<HTMLElement>('.memory-gallery')
    if (!gallery) return
    const canvas = gallery.querySelector<HTMLElement>('.video-collage')
    const photos = Array.from(gallery.querySelectorAll<HTMLElement>('.video-polaroid'))
    if (!canvas) return
    const animations: Animation[] = []
    let revealed = false
    function revealOnScroll() {
      if (!gallery || !canvas || revealed || window.scrollY < 24) return
      const bounds = gallery.getBoundingClientRect()
      if (bounds.top > window.innerHeight * 0.8 || bounds.bottom < 0) return
      revealed = true
      animations.push(canvas.animate(
        [{ opacity: 0, filter: 'blur(12px)' }, { opacity: 1, filter: 'blur(0px)' }],
        { duration: 1800, easing: 'ease-in-out', fill: 'both' }
      ))
      photos.forEach((photo, i) => animations.push(photo.animate(
        [{ opacity: 0, filter: 'blur(18px)' }, { opacity: 1, filter: 'blur(0px)' }],
        { duration: 2100, delay: 350 + i * 500, easing: 'ease-in-out', fill: 'both' }
      )))
      gallery.classList.add('gallery-revealed')
      window.removeEventListener('scroll', revealOnScroll)
    }
    window.addEventListener('scroll', revealOnScroll, { passive: true })
    return () => { window.removeEventListener('scroll', revealOnScroll); animations.forEach(animation => animation.cancel()); gallery.classList.remove('gallery-revealed') }
  }, [page])

  useEffect(() => {
    if (page !== 'gifts' || giftsSeen || !giftGrid.current) return
    const grid = giftGrid.current
    const animations: Animation[] = []
    const sequence = ['.reveal-teddy', '.reveal-letter', '.reveal-flowers', '.reveal-cake']
    sequence.forEach((selector, index) => {
      const gift = grid.querySelector<HTMLElement>(selector)
      if (!gift) return
      animations.push(gift.animate([{ opacity: 0, filter: 'blur(14px)' }, { opacity: 1, filter: 'blur(0px)' }], {
        duration: 1300, delay: 450 + index * 500, easing: 'ease-in-out', fill: 'both'
      }))
    })
    return () => animations.forEach(animation => animation.cancel())
  }, [page, giftsSeen])
  const timer = useRef<number | null>(null)
  const order = ['cover','gifts','message','memory','flowers','cake','final']
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current) }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [page])
  function go(next: string) {
    if (timer.current !== null || next === page) return
    if (page === 'gifts') {
      setGiftsSeen(true)
      if (['message', 'memory', 'flowers', 'cake'].includes(next)) setOpenedGifts(previous => previous.includes(next) ? previous : [...previous, next])
    }
    if (next === 'cover') setOpened(false)
    if (reducedMotion()) { setPage(next); return }
    setLeaving(true)
    timer.current = window.setTimeout(() => { setPage(next); setLeaving(false); timer.current = null }, 260)
  }
  function finishGift() { go(allOpened ? 'final' : 'gifts') }
  function open() {
    startMusic()
    if (opened) return
    setOpened(true)
    if (timer.current !== null) return
    timer.current = window.setTimeout(() => { timer.current = null; go('gifts') }, reducedMotion() ? 0 : 850)
  }
  function advance() {
    if (page === 'cover') { open(); return }
    if (page === 'gifts' || page === 'message' || page === 'memory' || page === 'flowers' || page === 'song' || page === 'cake') return
    const next = order[order.indexOf(page)+1]
    if (next) go(next)
  }
  function tap(event: MouseEvent<HTMLElement>) {
    if (!(event.target instanceof Element) || event.target.closest('button,a,input,textarea,video,iframe') || leaving || window.getSelection()?.toString()) return
    advance()
  }
  function photo(i: number) {
    const item = birthday.memories[i % birthday.memories.length]
    return item?.photo ? <img src={asset(item.photo)} alt={item.title}/> : <span className="photo-empty">♡<small>Add photo {i+1}</small></span>
  }
  return <main className="video-birthday" onClick={tap}>
    <audio ref={backgroundAudio} src={asset(birthday.music)} preload="auto" loop muted={musicMuted} onPlay={()=>setMusicPlaying(true)} onPause={()=>setMusicPlaying(false)} onError={()=>setMusicPlaying(false)}/>
    {page !== 'song' && <button type="button" className="romance-music-toggle" aria-label={musicPlaying ? 'Pause background music' : 'Play background music'} onClick={()=>{if(musicPlaying){setMusicMuted(true);backgroundAudio.current?.pause()}else{setMusicMuted(false);const audio=backgroundAudio.current;if(audio){audio.muted=false;audio.volume=.15;void audio.play().catch(()=>{})}}}}>{musicPlaying ? '♫' : '♪'}</button>}
    <section key={page} ref={['message', 'memory', 'flowers', 'song'].includes(page) ? messageScene : undefined} className={`video-page ${leaving ? 'video-exit' : ''} video-${page} ${page === 'flowers' ? 'flower-combined-page' : ''} ${page === 'gifts' && giftsSeen ? 'gifts-seen' : ''}`}>
      {page === 'cover' && <><h1 className="cover-script">Happy Monthsary &amp; Birthday, Mahal! ♡</h1><button className="cover-envelope" onClick={open} aria-label="Open envelope"><img className={opened ? "cover-image opening-image" : "cover-image"} src={asset("images/crimson-envelope.png")} alt="Crimson envelope with antique gold wax seal"/></button><p className="video-hint">tap the envelope for the surprise...</p></>}
      {page === 'message' && <><div className="message-photos"><div className="video-polaroid message-photo-first"><img src={asset(birthday.messagePhotos[0])} alt="Our memory together"/></div><div className="video-polaroid message-photo-second"><img src={asset(birthday.messagePhotos[1])} alt="Another special moment together"/></div><div className="balloon-pair balloon-left" aria-hidden="true"><Heart fill="currentColor"/><Heart fill="currentColor"/></div><div className="balloon-pair balloon-right" aria-hidden="true"><Heart fill="currentColor"/><Heart fill="currentColor"/></div></div><article className="video-letter"><h1>Happy Birthday and Happy Monthsary, Mahal! ♡</h1>{birthday.letter.map((line,i)=><p key={i}>{line}</p>)}<p>Forever yours,<br/>{birthday.sender}</p></article><button className="video-next" onClick={finishGift}>{allOpened ? 'Next →' : 'Back to gifts →'}</button></>}
      {page === 'gifts' && <><h1>Gifts for you</h1><div className="video-gifts" ref={giftGrid}>
        <button className="reveal-letter" onClick={()=>go('message')}><img className="gift-image" src={asset("images/envelope.png")} alt=""/><span>Message</span></button>
        <button className="reveal-teddy" onClick={()=>go('memory')}><img className="gift-image" src={asset("images/teddy-bear.png")} alt=""/><span>Memories</span></button>
        <button className="reveal-flowers" onClick={()=>go('flowers')}><img className="gift-image" src={asset("images/flowers.png")} alt=""/><span>Flowers</span></button>
        <button className="reveal-cake" onClick={()=>go('cake')}><svg className="gift-image cake-gift-art" viewBox="0 0 150 150" aria-hidden="true"><defs><linearGradient id="giftCakePink" x2="0" y2="1"><stop stopColor="#ffe5d8"/><stop offset="1" stopColor="#eaa1ac"/></linearGradient></defs><ellipse cx="75" cy="126" rx="61" ry="9" fill="#e8c3aa"/><path d="M22 80 Q75 60 128 80 V116 Q75 137 22 116Z" fill="url(#giftCakePink)" stroke="#b96c76" strokeWidth="1.5"/><ellipse cx="75" cy="80" rx="53" ry="17" fill="#fff3dc"/><path d="M22 80 Q30 99 39 85 Q49 110 61 88 Q74 111 86 88 Q98 108 109 85 Q122 101 128 80" fill="#fff3dc" stroke="#d88c96" strokeWidth="1.5"/><path d="M25 109 Q75 129 125 109" fill="none" stroke="#c85570" strokeWidth="5" strokeDasharray="3 5" strokeLinecap="round"/><g fill="#b92743"><circle cx="39" cy="75" r="7"/><circle cx="110" cy="75" r="7"/><circle cx="75" cy="87" r="7"/></g><g stroke="#f6b7c5" strokeWidth="7" strokeLinecap="round"><path d="M49 72 V43"/><path d="M75 68 V34"/><path d="M101 72 V43"/></g><g stroke="#b84260" strokeWidth="2"><path d="M46 49l6 5m-6 3l6 5M72 40l6 5m-6 3l6 5M98 49l6 5m-6 3l6 5"/></g><g fill="#ffd483" stroke="#e99646"><path d="M49 36 Q38 29 49 17 Q60 29 49 36"/><path d="M75 27 Q64 20 75 8 Q86 20 75 27"/><path d="M101 36 Q90 29 101 17 Q112 29 101 36"/></g></svg><span>Birthday Cake</span></button>
      </div></>}
      {page === 'memory' && <><h1>Memories Made With You</h1><div className="memory-composition"><div className="filmstrip">{Array.from({length:4},(_,i)=><div key={i}>{photo(i)}</div>)}</div><article className="white-letter">{birthday.memoryLetter.map((line,i)=><p key={i}>{line}</p>)}<img className="memory-floral memory-hibiscus" src={asset("images/red-hibiscus.png")} alt=""/><img className="memory-floral memory-lilies" src={asset("images/red-lilies.png")} alt=""/></article></div><div className="memory-gallery"><div className="video-collage"><div className="collage-backdrop">{photo(10)}</div><svg viewBox="0 0 300 350" aria-hidden="true"><path d="M70 35C250 10 240 160 85 130S20 290 240 300" fill="none" stroke="#f7cec1" strokeDasharray="3 5"/></svg>{Array.from({length:6},(_,i)=><div key={i} className="video-polaroid">{photo(i+4)}</div>)}</div></div><button className="video-next" onClick={finishGift}>{allOpened ? 'Next →' : 'Back to gifts →'}</button></>}
      {page === 'flowers' && <FlowerGift onSong={()=>go('song')} onFinish={finishGift} allOpened={allOpened}/>}
      {page === 'song' && <><h1>A Song for You</h1><div className="song-scrapbook"><div className="song-video"><iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(birthday.youtubeVideoId)}?rel=0&playsinline=1`} title="A song for you on YouTube" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><a className="song-fallback" href={`https://www.youtube.com/watch?v=${encodeURIComponent(birthday.youtubeVideoId)}`} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></div><img className="song-decoration song-stars" src={asset("images/Embossed burgundy velvet star cluster.png")} alt=""/><img className="song-decoration song-lilies" src={asset("images/red-lilies.png")} alt=""/><div className="song-stamp song-stamp-one"><img src={asset("images/IMG_20261213_160839_432.jpg")} alt="A special memory together"/></div><div className="song-stamp song-stamp-two"><img src={asset("images/IMG_20261213_160929_089.jpg")} alt="Another special memory together"/></div></div><button className="video-next" onClick={finishGift}>{allOpened ? 'Next →' : 'Back to gifts →'}</button></>}
      {page === 'cake' && <BirthdayWish onBack={finishGift} allOpened={allOpened}/>}
      {page === 'final' && <RomanticEnding onReplay={()=>{setOpened(false);setOpenedGifts([]);setGiftsSeen(false);go('cover')}}/>}
    </section>
    {page !== 'cover' && page !== 'gifts' && page !== 'message' && page !== 'memory' && page !== 'flowers' && page !== 'song' && page !== 'cake' && page !== 'final' && <p className="video-footer">tap anywhere to continue ♡</p>}
  </main>
}

export default function App() { return new URLSearchParams(window.location.search).has('qr') ? <QRView /> : <Surprise /> }


