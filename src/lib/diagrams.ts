/** Looping GSAP timelines for the project-card diagrams. Play only while visible. */
import { gsap } from 'gsap';

const ds = (k: string) => (_: number, el: Element) => (el as SVGElement).dataset[k] ?? '0';
const $$ = <T extends Element>(root: ParentNode, s: string) => Array.from(root.querySelectorAll<T>(s));

function compliance(svg: SVGSVGElement) {
  const docs = $$(svg, '.d-doc');
  const chunks = $$<SVGRectElement>(svg, '.d-chunk');
  const nodes = $$(svg, '.d-node');
  const edges = $$(svg, '.d-edge');
  const link = svg.querySelector('.d-link');
  const card = svg.querySelector('.d-card');

  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4, paused: true });
  tl.set(chunks, { attr: { x: ds('sx'), y: ds('sy') }, opacity: 0 })
    .set(nodes, { scale: 0, transformOrigin: '50% 50%', opacity: 1 })
    .set(edges, { strokeDashoffset: 1, opacity: 1 })
    .set(link, { strokeDashoffset: 1, opacity: 1 })
    .set(card, { opacity: 0, scale: 0.6, transformOrigin: '50% 50%' })
    .fromTo(docs, { opacity: 0.3 }, { opacity: 1, duration: 0.35, stagger: 0.12 })
    .to(chunks, { opacity: 1, duration: 0.2, stagger: 0.04 }, '<0.2')
    .to(
      chunks,
      {
        attr: { x: ds('tx'), y: ds('ty') },
        duration: 1,
        ease: 'power3.inOut',
        stagger: 0.05,
      },
      '<0.15',
    )
    .to(nodes, { scale: 1, duration: 0.45, ease: 'back.out(2.2)', stagger: 0.06 }, '-=0.6')
    .to(chunks, { opacity: 0, duration: 0.25 }, '-=0.25')
    .to(edges, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out', stagger: 0.05 }, '-=0.3')
    .to(link, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.inOut' }, '-=0.1')
    .to(card, { opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.8)' })
    .to({}, { duration: 1.8 })
    .to([card, link, edges, nodes], { opacity: 0, duration: 0.45 });
  return { tl, finalAt: 0.8 };
}

function onthefly(svg: SVGSVGElement) {
  const cx = Number(svg.dataset.cx);
  const cy = Number(svg.dataset.cy);
  const R = Number(svg.dataset.r);
  const agents = $$(svg, '.d-agent');
  const draft = svg.querySelector('.d-draft')!;
  const prog = svg.querySelector('.d-loop-prog');
  const cycle = svg.querySelector('.d-cycle')!;
  const state = { a: 0 };
  let loops = 1;

  const place = () => {
    const ang = ((-90 + state.a * 72) * Math.PI) / 180;
    gsap.set(draft, { x: cx + Math.cos(ang) * R, y: cy + Math.sin(ang) * R });
    gsap.set(prog, { strokeDashoffset: 1 - state.a / 5 });
  };
  const activate = (i: number) => agents.forEach((g, j) => g.classList.toggle('is-active', j === i % 5));

  const tl = gsap.timeline({ repeat: -1, paused: true, onRepeat: () => (cycle.textContent = `cycle ${String(++loops % 100).padStart(2, '0')}`) });
  tl.set(state, { a: 0, onComplete: place }).call(() => activate(0));
  for (let i = 1; i <= 5; i++) {
    tl.to({}, { duration: 0.45 })
      .to(state, { a: i, duration: 0.75, ease: 'power2.inOut', onUpdate: place })
      .call(() => activate(i));
  }
  tl.to({}, { duration: 0.3 });
  place();
  activate(0);
  return { tl, finalAt: 0.5 };
}

function entity(svg: SVGSVGElement) {
  const stages = $$(svg, '.e-stage');
  const xs = stages.map((s) => Number(s.querySelector('line')!.getAttribute('x1')));
  const dots = $$<SVGCircleElement>(svg, '.e-dot');
  const pairs = $$(svg, '.e-pair');
  const score = svg.querySelector('.e-score');
  const squeeze = [0.82, 0.5, 0.3, 0.18];
  const cyMid = 135;

  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.3, paused: true });
  tl.call(() => {
    stages.forEach((s) => s.classList.remove('is-on'));
    dots.forEach((d) => d.classList.remove('is-match'));
  })
    .set(dots, {
      attr: { cx: (i: number) => 22 + ((i * 37) % 40), cy: ds('y') },
      opacity: 0,
    })
    .set(pairs, { opacity: 0 })
    .set(score, { opacity: 0.25 })
    .to(dots, { opacity: 1, duration: 0.3, stagger: 0.01 });

  for (let k = 0; k < 4; k++) {
    const alive = dots.filter((d) => Number(d.dataset.s) > k);
    const dropped = dots.filter((d) => Number(d.dataset.s) === k);
    tl.call(() => stages[k].classList.add('is-on'), undefined, '+=0.15');
    if (dropped.length) tl.to(dropped, { opacity: 0, attr: { cy: '+=14' }, duration: 0.35, ease: 'power1.in' }, '<');
    tl.to(
      alive,
      {
        attr: {
          cx: () => xs[k] - 6 + Math.random() * 12,
          cy: (_: number, el: Element) => cyMid + (Number((el as SVGElement).dataset.y) - cyMid) * squeeze[k],
        },
        duration: 0.7,
        ease: 'power3.inOut',
        stagger: 0.008,
      },
      '<',
    );
  }
  const finals = dots.filter((d) => Number(d.dataset.s) === 4);
  tl.to(finals, {
    attr: { cx: (i: number) => (i % 2 ? 388 : 370), cy: (i: number) => 124 + Math.floor(i / 2) * 16 },
    duration: 0.6,
    ease: 'power3.inOut',
  })
    .call(() => finals.forEach((d) => d.classList.add('is-match')))
    .to(pairs, { opacity: 1, duration: 0.3, stagger: 0.1 })
    .to(score, { opacity: 1, duration: 0.3 }, '<')
    .to({}, { duration: 1.6 })
    .to([dots, pairs], { opacity: 0, duration: 0.4 });
  return { tl, finalAt: 0.86 };
}

export function initDiagrams(reduced: boolean) {
  const svgs = $$<SVGSVGElement>(document, '.diagram');
  const all = svgs.map((svg) => {
    if (svg.classList.contains('diagram--compliance')) return compliance(svg);
    if (svg.classList.contains('diagram--onthefly')) return onthefly(svg);
    return entity(svg);
  });
  if (reduced) {
    all.forEach(({ tl, finalAt }) => tl.progress(finalAt).pause());
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const i = svgs.indexOf(e.target as SVGSVGElement);
        if (i < 0) return;
        if (e.isIntersecting) all[i].tl.play();
        else all[i].tl.pause();
      }),
    { threshold: 0.15 },
  );
  svgs.forEach((s) => io.observe(s));
}
