/**
 * Pure string renderers. No DOM access here — this module is imported by
 * vite.config.ts to pre-render the page into index.html at build/dev time,
 * so every word ships in the initial HTML (fast first paint + good SEO).
 */
import {
  profile,
  links,
  marquee,
  about,
  stats,
  experience,
  projects,
  awards,
  skills,
  education,
  beyond,
  contact,
  loader,
  ui,
  seo,
  type Project,
} from './content';
import { diagramSvg } from './diagrams-markup';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** "[phrase]" → <mark>phrase</mark> */
const hl = (s: string) => esc(s).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');

const pad = (n: number) => String(n).padStart(2, '0');

/** "01 — about" → acid number tag + label */
const eyebrow = (s: string) => {
  const m = s.match(/^(\d+)\s*—\s*(.*)$/);
  return m ? `<span class="tagnum">${esc(m[1])}</span>${esc(m[2])}` : esc(s);
};

const arrow = `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13L13 3M5 3h8v8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;

// ---------------------------------------------------------------------------

function renderLoader() {
  return `
<div class="loader" id="loader" aria-hidden="true">
  <div class="loader__half loader__half--top"></div>
  <div class="loader__half loader__half--bottom"></div>
  <div class="loader__inner">
    <p class="loader__line mono">
      <span class="loader__k">epoch</span> ${loader.epochs}
      <span class="loader__sep">·</span>
      <span class="loader__k">loss</span> ${loader.lossStart.toFixed(4)} → <span class="loader__loss">${loader.lossStart.toFixed(4)}</span>
      <span class="loader__ready"><span class="loader__sep">·</span> ready</span>
    </p>
    <div class="loader__bar"><span></span></div>
    <p class="loader__skip mono">${esc(ui.loaderSkip)}</p>
  </div>
</div>`;
}

function renderNav() {
  return `
<header class="nav" id="nav">
  <div class="nav__progress" aria-hidden="true"><span></span></div>
  <a href="#top" class="nav__mono" aria-label="${esc(profile.initials)} — ${esc(profile.name)}, back to top" data-cursor="top">${esc(profile.initials)}</a>
  <nav class="nav__links" aria-label="Primary">
    <a href="#work" data-cursor="view">${esc(ui.nav.work)}</a><span aria-hidden="true">·</span>
    <a href="#awards" data-cursor="view">${esc(ui.nav.awards)}</a><span aria-hidden="true">·</span>
    <a href="#contact" data-cursor="view">${esc(ui.nav.contact)}</a>
    <a href="${esc(profile.resume)}" class="pill" target="_blank" rel="noopener" data-cursor="open">${esc(ui.nav.resume)}</a>
  </nav>
</header>`;
}

function splitChars(word: string) {
  return [...word]
    .map((c) => `<span class="char" aria-hidden="true">${esc(c)}</span>`)
    .join('');
}

function renderHero() {
  const [first, ...rest] = profile.name.split(' ');
  const last = rest.join(' ');
  return `
<section class="hero" id="top" data-theme="ink" aria-label="Introduction">
  <div class="hero__chip mono"><span class="pulse" aria-hidden="true"></span>${esc(profile.availability)}</div>
  <h1 class="hero__name" aria-label="${esc(profile.name)}">
    <span class="hero__line">${splitChars(first)}</span>
    <span class="hero__line hero__line--2"><em>${splitChars(last)}</em></span>
  </h1>
  <div class="hero__foot">
    <p class="hero__tag">${esc(profile.tagline)}</p>
    <p class="hero__meta mono">${profile.meta.map(esc).join('<span class="dot" aria-hidden="true"> · </span>')}</p>
  </div>
  <a href="#about" class="hero__scroll mono" data-cursor="view"><span class="hero__scroll-line" aria-hidden="true"></span>${esc(ui.scroll)}</a>
</section>`;
}

function renderMarquee() {
  const run = marquee.map((m) => `<span>${esc(m)}</span><span class="star" aria-hidden="true">✦</span>`).join('');
  return `
<div class="marquee" aria-label="${esc(marquee.join(', '))}" role="img">
  <div class="marquee__band">
    <div class="marquee__track" aria-hidden="true">
      <div class="marquee__run">${run}</div><div class="marquee__run">${run}</div><div class="marquee__run">${run}</div><div class="marquee__run">${run}</div>
    </div>
  </div>
</div>`;
}

function renderAbout() {
  // Split into words; words inside [..] get the accent class.
  const parts: string[] = [];
  const re = /\[([^\]]+)\]([^\s[]*)|([^\s[\]]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(about.text))) {
    if (m[1]) {
      const ws = m[1].split(/\s+/);
      ws.forEach((w, i) => {
        const tail = i === ws.length - 1 && m![2] ? `<span class="w-p">${esc(m![2])}</span>` : '';
        parts.push(`<span class="w"><span class="w--hl">${esc(w)}</span>${tail}</span>`);
      });
    } else if (m[3]) parts.push(`<span class="w">${esc(m[3])}</span>`);
  }
  return `
<section class="about" id="about" data-theme="paper" data-particles="0.6" aria-labelledby="about-h">
  <div class="glyph glyph--1" aria-hidden="true">{ }</div>
  <div class="glyph glyph--2" aria-hidden="true">→</div>
  <div class="glyph glyph--3" aria-hidden="true">∑</div>
  <div class="wrap">
    <h2 class="eyebrow mono" id="about-h">${eyebrow(ui.sections.about)}</h2>
    <p class="about__text">${parts.join(' ')}</p>
  </div>
</section>`;
}

function renderStats() {
  return `
<section class="numbers" id="numbers" data-theme="ink" aria-labelledby="numbers-h">
  <div class="wrap">
    <h2 class="eyebrow mono" id="numbers-h">${eyebrow(ui.sections.numbers)}</h2>
    <ul class="numbers__grid">
      ${stats
        .map((s) => {
          const final =
            s.value === null
              ? esc(s.display ?? '')
              : `${esc(s.prefix ?? '')}${s.value.toFixed(s.decimals ?? 0)}${esc(s.suffix ?? '')}`;
          const data =
            s.value === null
              ? ''
              : ` data-count="${s.value}" data-decimals="${s.decimals ?? 0}" data-prefix="${esc(s.prefix ?? '')}" data-suffix="${esc(s.suffix ?? '')}"`;
          return `
      <li class="stat reveal">
        <span class="stat__num mono"${data}>${final}</span>
        <span class="stat__label">${esc(s.label)}</span>
        <span class="stat__detail mono">${esc(s.detail)}</span>
      </li>`;
        })
        .join('')}
    </ul>
  </div>
</section>`;
}

function renderExperience() {
  return `
<section class="exp" id="experience" data-theme="paper" data-particles="0.15" aria-labelledby="exp-h">
  <div class="wrap">
    <h2 class="eyebrow mono" id="exp-h">${eyebrow(ui.sections.experience)}</h2>
    <div class="exp__list">
      <div class="exp__line" aria-hidden="true"><span></span></div>
      ${experience
        .map(
          (e) => `
      <article class="role">
        <span class="role__dot" aria-hidden="true"></span>
        <header class="role__head">
          <h3 class="role__company">${esc(e.company)}</h3>
          <p class="role__meta mono">${esc(e.role)}${e.location ? ` · ${esc(e.location)}` : ''} <span class="role__dates">${esc(e.dates)}</span></p>
        </header>
        <ul class="role__bullets">${e.bullets.map((b) => `<li>${hl(b)}</li>`).join('')}</ul>
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>`;
}

function linkButtons(p: Project) {
  const btns: string[] = [];
  if (p.github)
    btns.push(`<a class="btn btn--ghost" href="${esc(p.github)}" target="_blank" rel="noopener" data-cursor="open">GitHub ${arrow}</a>`);
  if (p.demo)
    btns.push(`<a class="btn btn--ghost" href="${esc(p.demo)}" target="_blank" rel="noopener" data-cursor="open">Demo ${arrow}</a>`);
  return btns.length ? `<div class="card__links">${btns.join('')}</div>` : '';
}

function renderMedia(p: Project) {
  if (p.demoVideo) {
    return `
    <button class="card__media card__media--video" type="button" data-video="${esc(p.demoVideo)}" aria-label="Play ${esc(p.title)} demo video with sound" data-cursor="play">
      <video muted loop playsinline preload="none" data-src="${esc(p.demoVideo)}" aria-hidden="true"></video>
      <span class="card__play mono">${esc(ui.playVideo)}</span>
    </button>`;
  }
  if (p.diagram) {
    return `<div class="card__media" role="img" aria-label="Animated diagram of the ${esc(p.title)} pipeline">${diagramSvg(p.diagram)}</div>`;
  }
  return '';
}

function renderCard(p: Project, i: number) {
  const n = `<span class="card__idx mono">${pad(i + 1)}</span>`;
  if (p.featured) {
    return `
  <article class="card card--featured">
    ${renderMedia(p)}
    <div class="card__body">
      ${n}
      ${p.badge ? `<p class="badge mono">${esc(p.badge)}</p>` : ''}
      <h3 class="card__title">${esc(p.title)}${p.subtitle ? `<span class="card__sub">${esc(p.subtitle)}</span>` : ''}</h3>
      <p class="card__pitch">${esc(p.pitch)}</p>
      ${p.description ? `<p class="card__desc">${esc(p.description)}</p>` : ''}
      ${p.insight ? `<p class="card__insight"><span class="mono">${esc(ui.keyInsight)}</span>${esc(p.insight)}</p>` : ''}
      <ul class="tags" aria-label="Tech stack">${p.stack.map((s) => `<li class="tag mono">${esc(s)}</li>`).join('')}</ul>
      ${linkButtons(p)}
    </div>
  </article>`;
  }
  return `
  <article class="card card--small">
    <div class="card__body">
      ${n}
      ${p.badge ? `<p class="badge mono">${esc(p.badge)}</p>` : ''}
      <h3 class="card__title">${esc(p.title)}</h3>
      <p class="card__pitch">${esc(p.pitch)}</p>
      <ul class="tags" aria-label="Tech stack">${p.stack.map((s) => `<li class="tag mono">${esc(s)}</li>`).join('')}</ul>
      ${linkButtons(p)}
    </div>
  </article>`;
}

function renderProjects() {
  const gh = links.find((l) => l.label === 'GitHub');
  return `
<section class="projects" id="work" data-theme="ink" aria-labelledby="work-h">
  <div class="projects__pin">
    <div class="projects__head wrap">
      <h2 class="eyebrow mono" id="work-h">${eyebrow(ui.sections.work)}</h2>
      <p class="projects__hint mono" aria-hidden="true">${esc(ui.projectsHint)} <span class="projects__count">01 / ${pad(projects.length)}</span></p>
    </div>
    <div class="projects__track" tabindex="0" aria-label="Projects, scrollable horizontally">
      <div class="projects__intro">
        <p class="projects__kicker">${esc(ui.projectsKicker).replace(/\*([^*]+)\*/g, '<em>$1</em>')}</p>
      </div>
      ${projects.map(renderCard).join('')}
      ${
        gh
          ? `<a class="card card--more" href="${esc(gh.url)}" target="_blank" rel="noopener" data-cursor="open">
        <span class="mono">${esc(gh.handle)}</span>
        <span class="card--more__t">${esc(ui.moreOnGithub)} <span aria-hidden="true">→</span></span>
      </a>`
          : ''
      }
    </div>
    <div class="projects__bar" aria-hidden="true"><span></span></div>
  </div>
</section>`;
}

function renderAwards() {
  return `
<section class="awards" id="awards" data-theme="paper" data-particles="0.3" aria-labelledby="awards-h">
  <div class="wrap">
    <h2 class="eyebrow mono" id="awards-h">${eyebrow(ui.sections.awards)} <span class="awards__count">${pad(awards.length)}</span></h2>
    <ol class="awards__list">
      ${awards
        .map(
          (a, i) => `
      <li class="award">
        <button class="award__row" type="button" aria-expanded="false" aria-controls="award-${i}" data-cursor="">
          <span class="award__idx mono">${pad(i + 1)}</span>
          <span class="award__title">${esc(a.title)}</span>
          <span class="award__meta mono"><span>${esc(a.event)}</span><span>${esc(a.date)}</span></span>
        </button>
        <div class="award__story" id="award-${i}"><div><p>${esc(a.story)}</p></div></div>
      </li>`,
        )
        .join('')}
    </ol>
  </div>
</section>`;
}

function renderSkills() {
  return `
<section class="skills" id="skills" data-theme="ink" data-particles="0.15" aria-labelledby="skills-h">
  <div class="wrap">
    <h2 class="eyebrow mono" id="skills-h">${eyebrow(ui.sections.skills)}</h2>
    <div class="skills__groups">
      ${skills.groups
        .map(
          (g) => `
      <div class="skills__group reveal">
        <h3 class="skills__cat mono">${esc(g.category)}</h3>
        <ul class="chips">${g.items.map((s) => `<li class="chip mono">${esc(s)}</li>`).join('')}</ul>
      </div>`,
        )
        .join('')}
    </div>
    <p class="skills__cert mono"><span>${esc(ui.certifications)}</span> ${esc(skills.certifications)}</p>

    <h2 class="eyebrow mono edu__h" id="edu-h">${eyebrow(ui.sections.education)}</h2>
    <div class="edu">
      ${education.main
        .map(
          (e) => `
      <article class="edu__item reveal">
        <p class="edu__dates mono">${esc(e.dates)}</p>
        <h3 class="edu__school">${esc(e.school)}</h3>
        <p class="edu__degree">${esc(e.degree)}</p>
        <p class="edu__detail mono">${esc(e.detail)}</p>
      </article>`,
        )
        .join('')}
    </div>
    <p class="edu__school-line mono">${esc(education.school)}</p>
  </div>
</section>`;
}

function renderBeyond() {
  return `
<section class="beyond" id="beyond" data-theme="paper" data-particles="0.35" aria-labelledby="beyond-h">
  <div class="wrap">
    <h2 class="eyebrow mono" id="beyond-h">${eyebrow(ui.sections.beyond)}</h2>
    <div class="beyond__grid">
      ${beyond
        .map(
          (b) => `
      <article class="bcard reveal">
        ${b.dates ? `<p class="bcard__dates mono">${esc(b.dates)}</p>` : '<p class="bcard__dates mono" aria-hidden="true">&nbsp;</p>'}
        <h3 class="bcard__role">${esc(b.role)}</h3>
        <p class="bcard__org">${esc(b.org)}</p>
        ${b.detail ? `<p class="bcard__detail">${esc(b.detail)}</p>` : ''}
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>`;
}

function renderContact() {
  return `
<section class="contact" id="contact" data-theme="ink" aria-labelledby="contact-h">
  <div class="wrap contact__inner">
    <p class="eyebrow mono">${eyebrow(ui.sections.contact)}</p>
    <h2 class="contact__h" id="contact-h">${esc(contact.headline)}</h2>
    <div class="contact__actions">
      <button class="btn btn--primary magnetic" type="button" data-copy="${esc(profile.email)}" data-cursor="copy">
        <span class="magnetic__inner">${esc(ui.copyEmail)}</span>
      </button>
      <a class="btn btn--ghost" href="${esc(profile.resume)}" download data-cursor="open">${esc(ui.downloadResume)}</a>
    </div>
    <p class="contact__email mono">${esc(profile.email)}</p>
    <ul class="contact__links">
      ${links
        .map(
          (l) =>
            `<li><a href="${esc(l.url)}" target="_blank" rel="noopener" data-cursor="open"><span>${esc(l.label)}</span> ${arrow}</a></li>`,
        )
        .join('')}
    </ul>
  </div>
</section>`;
}

function renderFooter() {
  return `
<footer class="footer mono">
  <p>${esc(contact.footer)}</p>
  <p class="footer__hint">${esc(ui.footerHint).replace('/', '<kbd>/</kbd>')}</p>
</footer>`;
}

function renderChrome() {
  return `
<canvas class="gl" id="gl" aria-hidden="true"></canvas>
<div class="grain" aria-hidden="true"></div>
<div class="cursor" aria-hidden="true"><div class="cursor__ring"><span class="cursor__label"></span></div><div class="cursor__dot"></div></div>
<div class="toast mono" role="status" aria-live="polite"></div>
<div class="term-bubble mono" aria-hidden="true">${esc(ui.terminalBubble)}</div>
<button class="term-btn mono" type="button" aria-label="Open terminal (shortcut: slash)" aria-haspopup="dialog" data-cursor="open">&gt;_</button>
<div class="term" role="dialog" aria-modal="true" aria-label="Terminal" hidden>
  <div class="term__bar mono"><span>kavya@portfolio: ~</span><button type="button" class="term__close" aria-label="Close terminal">esc</button></div>
  <div class="term__out mono" aria-live="polite"></div>
  <form class="term__form mono" autocomplete="off">
    <label for="term-input" class="term__prompt">→</label>
    <input id="term-input" class="term__input" type="text" spellcheck="false" autocapitalize="off" aria-label="Terminal command" />
  </form>
</div>
<div class="lightbox" role="dialog" aria-modal="true" aria-label="Demo video" hidden>
  <button class="lightbox__close mono" type="button" aria-label="Close video">close ✕</button>
  <video controls playsinline></video>
</div>`;
}

export function renderPage(): string {
  return `
${renderLoader()}
${renderChrome()}
${renderNav()}
<main id="main">
${renderHero()}
${renderMarquee()}
${renderAbout()}
${renderStats()}
${renderExperience()}
${renderProjects()}
${renderAwards()}
${renderSkills()}
${renderBeyond()}
${renderContact()}
</main>
${renderFooter()}`;
}

export const meta = seo;
