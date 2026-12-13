# A Little Universe for You ♡

An original, mobile-first birthday surprise. React + TypeScript + Vite; static hosting, no backend or paid API.

## Local development

```powershell
npm install
npm run dev -- --host 0.0.0.0
```

Open the Local URL on your computer, or the displayed Network URL on a phone connected to the same Wi-Fi. This is a development server; stop with Ctrl+C.

```powershell
npm run lint
npm run build
npm run preview
```

## Personalization

Edit `src/config.ts` to change the recipient's name, your name, memory titles/dates/captions, the six love notes and the final letter. The initial content is generic; no relationship dates or photos have been assumed.

Place optional photos in `public/images/` and set each `photo` value to e.g. `images/our-photo.webp`. Empty photos display decorative art. If you have rights to an instrumental recording, place it in `public/music/` and set `music` to e.g. `music/our-song.mp3`. Otherwise, the app plays a simple original synthesized melody. Playback starts only after interaction; the music toggle is always available.

Open the invitation, tap to blow out the candles, read the love notes and save the PNG keepsake at the end. The opening gesture requests fullscreen when the browser supports it. iOS browsers and in-app QR browsers may keep their browser bars; fullscreen is not guaranteed.

## Deployment and QR

Link this repository to a static host. Use `npm run build` as the build command and `dist` as the output directory. The app does not require an API server or database. After deployment, open the public site and append `?qr` to its URL (or `&qr` if it already has query parameters). The QR page lets you download a QR PNG that points to the surprise, excluding the QR parameter. Do not print a code made from localhost or a private network address.

No indexing is requested, but this is not access control. Anyone with a public URL may view the deployed surprise. Keep personal photos and messages out of public source control and public builds unless you are comfortable sharing them. The QR code is simply a link, not a password.
