# Arjun & Kiara

This wedding invitation runs on Next.js 15 with the App Router, TypeScript, Tailwind CSS, Motion, and GSAP.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` and `npm start` to preview the production build. The build downloads Great Vibes and Cormorant Garamond through `next/font/google`.

## Hero artwork

Place transparent PNGs in `public/hero/`. Starter artwork is included. When replacing a file, keep approximately the same proportions and trim excess transparent margins so the layers continue to line up. Missing files show a color placeholder.

| File | Depth |
| --- | ---: |
| `book-base.png` | −120 px |
| `palace-back.png` | −60 px |
| `palace-mid.png` | −20 px |
| `couple.png` | 0 px |
| `trees-left.png` | 30 px |
| `trees-right.png` | 30 px |
| `peacock-left.png` | 30 px |
| `peacock-right.png` | 30 px |
| `elephant-left.png` | 20 px |
| `elephant-right.png` | 20 px |
| `pond-front.png` | 40 px |
| `banner.png` | 60 px |

Keep the banner blank. The names are rendered as live text. The layout, artwork and intro timing are configured in `components/hero/PopUpHero.tsx` and `components/hero/PopUpHero.module.css`.

## Music and the invitation link

The music button loads `public/audio/shehnai.mp3` when tapped. The “Open Invitation” button scrolls to `#details` in `app/page.tsx`. On devices that require permission for tilt controls, the button also requests sensor access on tap.

The included audio is the Freesound MP3 preview of *praysong front of the temple gate* by bohitomi, used unchanged under CC BY 4.0. [Recording](https://freesound.org/people/bohitomi/sounds/261868/) · [License](https://creativecommons.org/licenses/by/4.0/)
