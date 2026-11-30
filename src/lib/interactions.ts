/** Pointer-driven details: cursor, tilt, chip scatter, magnetic button, video, toast, grain. */
import { gsap } from 'gsap';
import { profile, ui } from '../content';

const $$ = <T extends Element>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));

// ---------------------------------------------------------------- grain
export function initGrain() {
  const el = document.querySelector<HTMLElement>('.grain');
  if (!el) return;
  const S = 180;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(S, S);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  el.style.backgroundImage = `url(${c.toDataURL('image/png')})`;
}

// ---------------------------------------------------------------- toast + copy
let toastTimer = 0;
export function toast(msg: string) {
  const t = document.querySelector<HTMLElement>('.toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove('is-on'), 2200);
}

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = profile.email;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  toast(ui.copied);
}

export function initCopyButtons() {
  $$<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('.magnetic__inner') ?? btn;
    btn.addEventListener('click', async () => {
      await copyEmail();
      label.textContent = ui.copied;
      setTimeout(() => (label.textContent = ui.copyEmail), 2000);
    });
  });
}

// ---------------------------------------------------------------- cursor
export function initCursor() {
  const root = document.querySelector<HTMLElement>('.cursor');
  if (!root) return;
  document.documentElement.classList.add('has-cursor');
  const dot = root.querySelector<HTMLElement>('.cursor__dot')!;
  const ring = root.querySelector<HTMLElement>('.cursor__ring')!;
  const setDot = { x: gsap.quickSetter(dot, 'x', 'px'), y: gsap.quickSetter(dot, 'y', 'px') };
  const setRing = { x: gsap.quickSetter(ring, 'x', 'px'), y: gsap.quickSetter(ring, 'y', 'px') };
  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const ringPos = { ...pos };
  let seen = false;
  root.classList.add('is-hidden');

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pos.x = e.clientX;
    pos.y = e.clientY;
    setDot.x(pos.x);
    setDot.y(pos.y);
    if (!seen) {
      seen = true;
      ringPos.x = pos.x;
      ringPos.y = pos.y;
      root.classList.remove('is-hidden');
    }
  });
  document.documentElement.addEventListener('pointerleave', () => root.classList.add('is-hidden'));
  document.documentElement.addEventListener('pointerenter', () => seen && root.classList.remove('is-hidden'));

  gsap.ticker.add(() => {
    ringPos.x += (pos.x - ringPos.x) * 0.18;
    ringPos.y += (pos.y - ringPos.y) * 0.18;
    setRing.x(ringPos.x);
    setRing.y(ringPos.y);
  });
}

// ---------------------------------------------------------------- chips scatter
export function initChips() {
  const section = document.querySelector<HTMLElement>('.skills');
  if (!section) return;
  const chips = $$<HTMLElement>('.chip', section).map((el) => ({
    el,
    x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }),
    y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'elastic.out(1, 0.4)' }),
  }));
  const R = 130;
  const PUSH = 34;
  let raf = 0;
  let mx = 0;
  let my = 0;
  const update = () => {
    raf = 0;
    for (const c of chips) {
      const r = c.el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - (gsap.getProperty(c.el, 'x') as number);
      const cy = r.top + r.height / 2 - (gsap.getProperty(c.el, 'y') as number);
      const dx = cx - mx;
      const dy = cy - my;
      const d = Math.hypot(dx, dy);
      if (d < R) {
        const f = ((R - d) / R) * PUSH;
        c.x((dx / (d || 1)) * f);
        c.y((dy / (d || 1)) * f);
      } else {
        c.x(0);
        c.y(0);
      }
    }
  };
  section.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX;
    my = e.clientY;
    if (!raf) raf = requestAnimationFrame(update);
  });
  section.addEventListener('pointerleave', () => chips.forEach((c) => (c.x(0), c.y(0))));
}

// ---------------------------------------------------------------- magnetic
export function initMagnetic() {
  $$<HTMLElement>('.magnetic').forEach((btn) => {
    const inner = btn.querySelector<HTMLElement>('.magnetic__inner');
    const bx = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3.out' });
    const by = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3.out' });
    const ix = inner && gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'power3.out' });
    const iy = inner && gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'power3.out' });
    const zone = btn.parentElement!;
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) > 160) {
        bx(0), by(0), ix?.(0), iy?.(0);
        return;
      }
      bx(dx * 0.35);
      by(dy * 0.35);
      ix?.(dx * 0.15);
      iy?.(dy * 0.15);
    });
    zone.addEventListener('pointerleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' });
      if (inner) gsap.to(inner, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' });
    });
  });
}

// ---------------------------------------------------------------- video previews + lightbox
export function initVideos(onModal: (open: boolean) => void) {
  const previews = $$<HTMLVideoElement>('video[data-src]');
  const box = document.querySelector<HTMLElement>('.lightbox');
  if (!box) return;
  const player = box.querySelector<HTMLVideoElement>('video')!;
  const closeBtn = box.querySelector<HTMLButtonElement>('.lightbox__close')!;
  let lastFocus: HTMLElement | null = null;

  if (previews.length) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) {
            if (!v.src) v.src = v.dataset.src!;
            v.play().catch(() => {});
          } else v.pause();
        }),
      { rootMargin: '200px' },
    );
    previews.forEach((v) => io.observe(v));
  }

  const close = () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
    box.hidden = true;
    onModal(false);
    lastFocus?.focus();
  };
  $$<HTMLButtonElement>('[data-video]').forEach((btn) =>
    btn.addEventListener('click', () => {
      lastFocus = btn;
      player.src = btn.dataset.video!;
      player.muted = false;
      box.hidden = false;
      onModal(true);
      player.play().catch(() => {});
      closeBtn.focus();
    }),
  );
  closeBtn.addEventListener('click', close);
  box.addEventListener('click', (e) => e.target === box && close());
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      e.preventDefault();
      (document.activeElement === closeBtn ? player : closeBtn).focus();
    }
  });
}
