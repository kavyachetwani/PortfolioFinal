import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { profile, loader as loaderCfg } from './content';
import type { ParticleScene, Theme } from './lib/scene';
import { initDiagrams } from './lib/diagrams';
import { initTerminal } from './lib/terminal';
import {
  initGrain,
  initCursor,
  initChips,
  initMagnetic,
  initVideos,
  initCopyButtons,
  copyEmail,
} from './lib/interactions';

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element>(s: string, root: ParentNode = document) => root.querySelector<T>(s)!;
const $$ = <T extends Element>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));

const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 767px)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches && !mobile;

// ============================================================ smooth scroll
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  // Pin spacers change the page height; keep Lenis' scroll limit in sync.
  ScrollTrigger.addEventListener('refresh', () => lenis?.resize());
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToHash(hash: string) {
  const target = hash === '#top' ? 0 : document.querySelector<HTMLElement>(hash);
  if (target === null) return;
  // A pinned section moves inside its spacer; scroll to where the pin starts.
  const dest = target instanceof HTMLElement && target.parentElement?.classList.contains('pin-spacer') ? target.parentElement : target;
  if (lenis) lenis.scrollTo(dest, { duration: 1.4 });
  else if (target === 0) window.scrollTo({ top: 0 });
  else target.scrollIntoView();
  if (target instanceof HTMLElement) {
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
}
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const hash = a.getAttribute('href')!;
  if (hash.length < 2) return;
  e.preventDefault();
  scrollToHash(hash === '#main' ? '#top' : hash);
  history.replaceState(null, '', hash === '#top' ? location.pathname : hash);
});

if (import.meta.env.DEV) Object.assign(window, { __lenis: lenis, __st: ScrollTrigger });

/**
 * One-shot "play when it scrolls into view" — IntersectionObserver instead of
 * ScrollTrigger, so these never add to ScrollTrigger.refresh() layout cost.
 */
const enterIO = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      enterIO.unobserve(e.target);
      onEnterMap.get(e.target)?.();
      onEnterMap.delete(e.target);
    }),
  { rootMargin: '0px 0px -12% 0px' },
);
const onEnterMap = new Map<Element, () => void>();
function onEnter(el: Element, cb: () => void) {
  onEnterMap.set(el, cb);
  enterIO.observe(el);
}
/** Paused tween/timeline that plays when `el` enters the viewport. */
function playOnEnter(el: Element, anim: gsap.core.Animation) {
  anim.pause();
  onEnter(el, () => anim.play());
}

const lockScroll = (on: boolean) => (on ? lenis?.stop() : lenis?.start());

// ============================================================ particle scene (lazy)
let scene: ParticleScene | null = null;
const sceneState = { graph: reduced ? 1 : 0, kc: 0, theme: 'ink' as Theme, intensity: 1 };
const canvas = $<HTMLCanvasElement>('#gl');
const startScene = () =>
  import('./lib/scene')
    .then(({ createScene }) => createScene(canvas, { mobile, reduced, initials: profile.initials }))
    .then((s) => {
      scene = s;
      s.setTheme(sceneState.theme);
      s.setGraph(sceneState.graph);
      s.setKC(sceneState.kc);
      s.setIntensity(sceneState.intensity);
      gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.out' });
    })
    .catch((err) => {
      console.warn('WebGL unavailable, continuing without particles.', err);
      canvas.remove();
    });

if (!reduced && finePointer) {
  window.addEventListener('pointermove', (e) => {
    scene?.setPointer((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, true);
  });
  document.documentElement.addEventListener('pointerleave', () => scene?.setPointer(0, 0, false));
}

// ============================================================ themes
function setTheme(t: Theme) {
  if (sceneState.theme === t) return;
  sceneState.theme = t;
  html.dataset.theme = t;
  scene?.setTheme(t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'ink' ? '#15120F' : '#EFE9DF');
}
/**
 * Theme = whichever section sits under the 55% line of the viewport.
 * Rect-based so it stays correct through the pinned section and through
 * instant jumps (anchor links, terminal) that skip over triggers.
 */
function initThemes() {
  const sections = $$<HTMLElement>('main section[data-theme]');
  const update = () => {
    const line = innerHeight * 0.55;
    for (const sec of sections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) {
        sceneState.intensity = Number(sec.dataset.particles ?? 1);
        scene?.setIntensity(sceneState.intensity);
        return setTheme(sec.dataset.theme as Theme);
      }
    }
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
  update();
}

// ============================================================ nav + progress
function initNav() {
  const nav = $<HTMLElement>('#nav');
  const bar = $<HTMLElement>('.nav__progress span');
  let lastY = scrollY;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      gsap.set(bar, { scaleX: self.progress });
      const y = self.scroll();
      if (Math.abs(y - lastY) > 4) {
        nav.classList.toggle('is-hidden', y > lastY && y > 240);
        lastY = y;
      }
      // Noise → graph over the first half of the page.
      const g = gsap.utils.clamp(0, 1, (self.progress - 0.03) / 0.42);
      sceneState.graph = reduced ? 1 : g * g * (3 - 2 * g);
      scene?.setGraph(sceneState.graph);
    },
  });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));

  // Graph → "KC" as the contact section arrives.
  ScrollTrigger.create({
    trigger: '#contact',
    start: 'top 85%',
    end: 'top 20%',
    onUpdate: (self) => {
      sceneState.kc = self.progress;
      scene?.setKC(self.progress);
    },
  });
}

// ============================================================ loader + hero intro
function heroIntro() {
  if (reduced) return;
  gsap.set('.hero .char', { yPercent: 110, y: 0 });
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.hero .char', { yPercent: 0, y: 0, duration: 1.3, stagger: 0.04 }, 0)
    .to('.hero__tag', { opacity: 1, duration: 1 }, 0.55)
    .from('.hero__tag', { y: 24, duration: 1.2 }, 0.55)
    .to(['.hero__meta', '.hero__chip'], { opacity: 1, duration: 1, stagger: 0.1 }, 0.75)
    .to('.hero__scroll', { opacity: 1, duration: 1 }, 1);
  return tl;
}

function runLoader(done: () => void) {
  if (!html.classList.contains('is-loading')) return done();
  const el = $<HTMLElement>('#loader');
  const lossEl = $<HTMLElement>('.loader__loss', el);
  const finish = () => {
    html.classList.remove('is-loading');
    el.remove();
    try {
      sessionStorage.setItem('kc-loaded', '1');
    } catch {
      /* private mode */
    }
  };
  lockScroll(true);
  const loss = { v: loaderCfg.lossStart };
  const tl = gsap.timeline({
    onComplete: () => {
      finish();
      lockScroll(false);
    },
  });
  if (reduced) {
    tl.to(el, { opacity: 0, duration: 0.4, delay: 0.3 }).call(done, undefined, 0.3);
  } else {
    tl.to(loss, {
      v: loaderCfg.lossEnd,
      duration: 0.75,
      ease: 'power3.out',
      onUpdate: () => (lossEl.textContent = loss.v.toFixed(4)),
    })
      .to('.loader__bar span', { scaleX: 1, duration: 0.75, ease: 'power3.out' }, 0)
      .to('.loader__ready', { opacity: 1, duration: 0.15 })
      .addLabel('split', '+=0.12')
      .to('.loader__inner', { opacity: 0, duration: 0.25 }, 'split')
      .to('.loader__half--top', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, 'split')
      .to('.loader__half--bottom', { yPercent: 100, duration: 0.9, ease: 'expo.inOut' }, 'split')
      .call(done, undefined, 'split+=0.35');
  }
  const skip = () => {
    if (tl.progress() < tl.labels.split / tl.duration()) tl.seek('split');
  };
  el.addEventListener('click', skip, { once: true });
  window.addEventListener('keydown', skip, { once: true });
}

// ============================================================ scroll motion
function initMotion() {
  // Projects: pinned horizontal scroll on ≥768px.
  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    const track = $<HTMLElement>('.projects__track');
    const bar = $<HTMLElement>('.projects__bar span');
    const count = $<HTMLElement>('.projects__count');
    const cards = $$<HTMLElement>('.card', track);
    const total = String(cards.length - 1).padStart(2, '0');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.projects',
        start: 'top top',
        end: () => `+=${dist()}`,
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          gsap.set(bar, { scaleX: self.progress });
          const i = Math.min(cards.length - 1, Math.round(self.progress * (cards.length - 1)));
          count.textContent = `${String(Math.max(1, i)).padStart(2, '0')} / ${total}`;
        },
      },
    });
    // Keyboard users: focus inside the track scrolls the page to that card.
    track.addEventListener('focusin', (e) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('.card');
      const st = ScrollTrigger.getAll().find((s) => s.pin === $('.projects'));
      if (!card || !st) return;
      const p = gsap.utils.clamp(0, 1, (card.offsetLeft - innerWidth * 0.1) / dist());
      lenis?.scrollTo(st.start + p * (st.end - st.start), { immediate: true });
    });
  });

  // Hero drifts up and dims as you leave it.
  gsap.to('.hero__name', {
    yPercent: -14,
    opacity: 0.25,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  // Marquee: speed + direction follow scroll velocity.
  {
    const track = $<HTMLElement>('.marquee__track');
    const run = $<HTMLElement>('.marquee__run');
    let x = 0;
    let dir = -1;
    let boost = 0;
    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(track);
    gsap.ticker.add((_t, dt) => {
      if (!visible) return;
      const v = lenis ? lenis.velocity : 0;
      if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1;
      boost += (Math.min(Math.abs(v) * 0.6, 14) - boost) * 0.1;
      x += dir * (0.06 * dt + boost);
      const w = run.offsetWidth;
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
  }

  // About: word-by-word fill + parallax glyphs.
  // Words are dimmed only once the section is near, so nothing sits at low contrast off-screen.
  new IntersectionObserver(
    ([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      gsap.fromTo(
        '.about .w',
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: '.about__text', start: 'top 82%', end: 'bottom 50%', scrub: 0.5 },
        },
      );
    },
    { rootMargin: '100% 0px 100% 0px' },
  ).observe($('.about__text'));
  [
    ['.glyph--1', -60, 8],
    ['.glyph--2', -140, -6],
    ['.glyph--3', -30, 4],
  ].forEach(([sel, y, r]) =>
    gsap.fromTo(
      sel as string,
      { yPercent: 0, rotation: 0 },
      {
        yPercent: y as number,
        rotation: r as number,
        ease: 'none',
        scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true },
      },
    ),
  );

  // Generic reveal.
  $$<HTMLElement>('.reveal').forEach((el) =>
    playOnEnter(el, gsap.from(el, { y: 48, opacity: 0, duration: 1.1, ease: 'expo.out' })),
  );
  $$<HTMLElement>('.eyebrow').forEach((el) =>
    playOnEnter(el, gsap.from(el, { opacity: 0, x: -20, duration: 0.9, ease: 'expo.out' })),
  );

  // Experience: line draws, roles emerge from it.
  gsap.fromTo(
    '.exp__line span',
    { scaleY: 0 },
    { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.exp__list', start: 'top 70%', end: 'bottom 70%', scrub: 0.4 } },
  );
  $$<HTMLElement>('.role').forEach((role) => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    playOnEnter(role, tl);
    tl.from($('.role__dot', role), { scale: 0, duration: 0.6, ease: 'back.out(3)' })
      .from($('.role__company', role), { x: -70, opacity: 0, duration: 1.1 }, 0.05)
      .from($('.role__meta', role), { x: -40, opacity: 0, duration: 1 }, 0.15)
      .from($$('.role__bullets li', role), { x: -30, opacity: 0, duration: 1, stagger: 0.08 }, 0.25);
  });

  // Awards stagger in.
  playOnEnter($('.awards__list'), gsap.from('.award', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06 }));

  // Contact headline.
  playOnEnter($('.contact__h'), gsap.from('.contact__h', { yPercent: 25, opacity: 0, duration: 1.4, ease: 'expo.out' }));
}

function initCounts() {
  $$<HTMLElement>('.stat__num').forEach((el) => {
    const final = el.textContent ?? '';
    if (reduced) return;
    if (el.dataset.count) {
      const to = Number(el.dataset.count);
      const dec = Number(el.dataset.decimals || 0);
      const pre = el.dataset.prefix ?? '';
      const suf = el.dataset.suffix ?? '';
      const o = { v: 0 };
      el.textContent = `${pre}${(0).toFixed(dec)}${suf}`;
      onEnter(el, () =>
        gsap.to(o, {
          v: to,
          duration: 1.8,
          ease: 'expo.out',
          onUpdate: () => (el.textContent = `${pre}${o.v.toFixed(dec)}${suf}`),
          onComplete: () => (el.textContent = final),
        }),
      );
    } else {
      // Non-numeric ("Expert"): scramble-resolve.
      const glyphs = '01#%&*+<>/\\=';
      onEnter(el, () => {
          const o = { p: 0 };
          gsap.to(o, {
            p: 1,
            duration: 1.4,
            ease: 'power2.out',
            onUpdate: () => {
              const n = Math.floor(o.p * final.length);
              el.textContent =
                final.slice(0, n) +
                Array.from({ length: final.length - n }, () => glyphs[(Math.random() * glyphs.length) | 0]).join('');
            },
            onComplete: () => (el.textContent = final),
          });
      });
    }
  });
}

function initAwards() {
  $$<HTMLButtonElement>('.award__row').forEach((btn) => {
    const li = btn.parentElement!;
    btn.addEventListener('click', () => {
      const open = !li.classList.contains('is-open');
      $$('.award.is-open').forEach((o) => {
        o.classList.remove('is-open');
        o.querySelector('.award__row')!.setAttribute('aria-expanded', 'false');
      });
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    li.addEventListener('mouseenter', () => finePointer && btn.setAttribute('aria-expanded', 'true'));
    li.addEventListener('mouseleave', () => finePointer && !li.classList.contains('is-open') && btn.setAttribute('aria-expanded', 'false'));
  });
}

function initReducedReveal() {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }),
    { rootMargin: '0px 0px -10% 0px' },
  );
  $$('.reveal').forEach((el) => io.observe(el));
}

// ============================================================ boot
initGrain();
initCopyButtons();
initAwards();
initDiagrams(reduced);
initVideos(lockScroll);
initTerminal({ scrollTo: scrollToHash, copyEmail, onOpenChange: () => $('.term-bubble').classList.remove('is-on') });
if (finePointer && !reduced) {
  initCursor();
  initChips();
  initMagnetic();
} else if (finePointer) {
  initCursor();
}
// Order matters: the pinned section must exist before triggers below it are measured.
if (reduced) initReducedReveal();
else initMotion();
initThemes();
initNav();
initCounts();

runLoader(() => {
  heroIntro();
  showTerminalHint();
});

/** Brief "try me" bubble beside the >_ button on every page load. */
function showTerminalHint() {
  const bubble = $<HTMLElement>('.term-bubble');
  const term = $<HTMLElement>('.term');
  setTimeout(() => {
    if (!term.hidden) return;
    bubble.classList.add('is-on');
    setTimeout(() => bubble.classList.remove('is-on'), 4000);
  }, 2000);
}
// Start WebGL after first paint so it never blocks the hero.
const idle = (cb: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 600 }) : setTimeout(cb, 200));
idle(startScene);

// Fonts change layout metrics → recompute triggers once they land.
// (ScrollTrigger already refreshes on window load.)
document.fonts?.ready.then(() => document.readyState === 'complete' && ScrollTrigger.refresh());
