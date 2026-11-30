# Kavya Chetwani — Portfolio

A single long-scroll portfolio: **"Signal from noise"**. A three.js particle field starts as random noise, pulls into a connected node-graph as you scroll, and settles into the initials **KC** at the contact section.

Stack: Vite · vanilla TypeScript · three.js · GSAP + ScrollTrigger · Lenis.

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

```bash
npm run build        # type-check + production build → dist/
npm run preview      # serve the production build
npm run og           # regenerate public/og.png + favicons (KC monogram)
```

Press `/` anywhere on the site (or click `>_` bottom-right) for the terminal easter egg.

## Editing content

**Everything** (text, numbers, links, section labels, terminal copy, SEO tags) lives in [`src/content.ts`](src/content.ts). The page is pre-rendered from it at build time, so all text ships in the HTML.

- **Project links:** fill `github` / `demo` on any project. Empty = the button is hidden.
- **Demo videos:** put the file in `public/videos/` and set `demoVideo: '/videos/your-file.mp4'`. When set, the card shows a muted looping preview (lazy-loaded) instead of the diagram; clicking it opens a full-screen player with sound. Use H.264 MP4 or WebM, ideally under ~8 MB.
- **Résumé:** drop your PDF at `public/Kavya_Chetwani_Resume.pdf`. The nav pill, the contact button and the terminal `resume` command all point there.
- **`[square brackets]`** inside experience bullets and the about text mark highlighted phrases or metrics.
- **`seo.siteUrl`:** set it to your final domain so Open Graph images use absolute URLs. On Vercel this is filled in automatically from `VERCEL_PROJECT_PRODUCTION_URL` if you leave it empty.

## Deploy to Vercel

Option A — dashboard:
1. Push this folder to a GitHub repo.
2. In Vercel → **Add New… → Project** → import the repo.
3. Framework preset: **Vite** (auto-detected). Build command `npm run build`, output `dist`. Deploy.

Option B — CLI:

```bash
npm i -g vercel
vercel          # first run links the project, creates a preview
vercel --prod   # production deploy
```

`vercel.json` already sets long-lived caching for hashed assets.

## Notes

- **Performance:** three.js is lazy-loaded after first paint; render loop pauses when the tab is hidden; DPR capped at 2; mobile uses 40% of the desktop particle count. On machines with no GPU acceleration (software WebGL) the scene falls back to a static graph.
- **Reduced motion:** with `prefers-reduced-motion`, there's no smooth scroll, particle morphing, marquee or word-by-word reveal. The graph is static and content simply fades in.
- **Accessibility:** semantic landmarks, a single `h1`, vermillion focus rings, a keyboard-accessible terminal (focus-trapped, `Esc` closes), and award rows as buttons with `aria-expanded`. On paper backgrounds the accent uses a deeper vermillion (`#C2330E`) so text passes WCAG AA.
- **Fonts:** Instrument Serif + JetBrains Mono (Google Fonts), General Sans (Fontshare), loaded without blocking render.
