/**
 * Static SVG markup for the three project diagrams (animated in lib/diagrams.ts).
 * Pure strings so it can be pre-rendered at build time.
 */
import type { DiagramKind } from './content';

// Deterministic PRNG so build output is stable.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function compliance() {
  const docs = [
    { y: 34, label: 'RBI' },
    { y: 118, label: 'SEBI' },
    { y: 202, label: 'RBI' },
  ];
  const nodes = [
    [190, 70], [245, 52], [222, 118], [176, 160], [266, 168], [214, 214], [290, 110],
  ];
  const edges = [
    [0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [1, 6], [4, 6], [2, 6],
  ];
  const r = rng(7);
  let chunks = '';
  for (let i = 0; i < 12; i++) {
    const d = docs[i % 3];
    const target = nodes[i % nodes.length];
    chunks += `<rect class="d-chunk" x="0" y="0" width="12" height="7" rx="1.5" data-sx="${62 + r() * 10}" data-sy="${d.y + 18 + r() * 30}" data-tx="${target[0] - 6}" data-ty="${target[1] - 3.5}"/>`;
  }
  return `
<svg class="diagram diagram--compliance" viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  ${docs
    .map(
      (d) => `
  <g class="d-doc" transform="translate(16 ${d.y})">
    <path d="M0 0h40l12 12v52H0z" class="d-stroke"/>
    <path d="M40 0v12h12" class="d-stroke"/>
    <path d="M8 22h30M8 30h36M8 38h26M8 46h34" class="d-faint"/>
    <text x="0" y="78" class="d-label">${d.label}</text>
  </g>`,
    )
    .join('')}
  <text x="16" y="22" class="d-label d-label--dim">ingest</text>
  <text x="168" y="22" class="d-label d-label--dim">graph</text>
  <text x="312" y="22" class="d-label d-label--dim">act</text>
  <g class="d-edges">${edges
    .map(([a, b]) => `<line class="d-edge" x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" pathLength="1"/>`)
    .join('')}</g>
  <g class="d-chunks">${chunks}</g>
  <g class="d-nodes">${nodes
    .map(([x, y], i) => `<circle class="d-node${i === 2 ? ' d-node--hub' : ''}" cx="${x}" cy="${y}" r="${i === 2 ? 9 : 6}"/>`)
    .join('')}</g>
  <path class="d-link" d="M290 110 C 300 120, 304 132, 312 136" pathLength="1"/>
  <g class="d-card" transform="translate(312 104)">
    <rect width="78" height="88" rx="6" class="d-card__bg"/>
    <text x="9" y="18" class="d-label d-label--acid">recommend</text>
    <path d="M9 32h58M9 41h48M9 50h54" class="d-faint"/>
    <rect x="9" y="62" width="46" height="14" rx="7" class="d-cite"/>
    <text x="16" y="72" class="d-label d-label--ink">✓ cited</text>
  </g>
</svg>`;
}

function onthefly() {
  const cx = 200;
  const cy = 140;
  const R = 96;
  const labels = ['generate', 'review', 'approve', 'publish', 'feedback'];
  const nodes = labels.map((l, i) => {
    const a = (-90 + i * 72) * (Math.PI / 180);
    return { l, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, a };
  });
  return `
<svg class="diagram diagram--onthefly" viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-cx="${cx}" data-cy="${cy}" data-r="${R}">
  <circle cx="${cx}" cy="${cy}" r="${R}" class="d-loop"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" class="d-loop-prog" pathLength="1" transform="rotate(-90 ${cx} ${cy})"/>
  <text x="${cx}" y="${cy - 4}" class="d-label d-label--dim" text-anchor="middle">agent loop</text>
  <text x="${cx}" y="${cy + 12}" class="d-label d-cycle" text-anchor="middle">cycle 01</text>
  ${nodes
    .map((n, i) => {
      const lx = cx + Math.cos(n.a) * (R + 26);
      const ly = cy + Math.sin(n.a) * (R + 26) + 4;
      const anchor = Math.abs(Math.cos(n.a)) < 0.2 ? 'middle' : Math.cos(n.a) > 0 ? 'start' : 'end';
      return `
  <g class="d-agent" data-i="${i}">
    <circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="13" class="d-agent__ring"/>
    <circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="5" class="d-agent__core"/>
    <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" class="d-label">${n.l}</text>
  </g>`;
    })
    .join('')}
  <g class="d-draft">
    <rect x="-15" y="-9" width="30" height="18" rx="3" class="d-draft__bg"/>
    <path d="M-9 -3h18M-9 3h12" class="d-draft__lines"/>
  </g>
</svg>`;
}

function entity() {
  const stages = [
    { x: 92, label: 'block', sub: 'e5 + tf-idf' },
    { x: 178, label: 'match', sub: 'xgboost' },
    { x: 264, label: 'judge', sub: 'qwen·lora' },
    { x: 350, label: 'decode', sub: 'names' },
  ];
  const r = rng(42);
  const N = 40;
  let dots = '';
  for (let i = 0; i < N; i++) {
    // survives: how many stages this dot passes (0..4). 6 dots reach the end (3 pairs).
    const survive = i < 6 ? 4 : i < 11 ? 3 : i < 20 ? 2 : 1;
    dots += `<circle class="e-dot" r="2.6" cx="0" cy="0" data-y="${(40 + r() * 190).toFixed(1)}" data-s="${survive}" data-i="${i}"/>`;
  }
  return `
<svg class="diagram diagram--entity" viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path class="e-funnel" d="M20 34 L92 34 L178 74 L264 104 L350 118 L350 162 L264 176 L178 206 L92 236 L20 236 Z"/>
  <text x="20" y="22" class="d-label d-label--dim">1.7M × 10M</text>
  ${stages
    .map(
      (s, i) => `
  <g class="e-stage" data-i="${i}">
    <line x1="${s.x}" y1="30" x2="${s.x}" y2="240" class="e-stage__line"/>
    <text x="${s.x}" y="258" text-anchor="middle" class="d-label e-stage__label">0${i + 1} ${s.label}</text>
    <text x="${s.x}" y="272" text-anchor="middle" class="d-label d-label--dim">${s.sub}</text>
  </g>`,
    )
    .join('')}
  <g class="e-pairs">
    <line class="e-pair" x1="370" y1="124" x2="388" y2="124"/>
    <line class="e-pair" x1="370" y1="140" x2="388" y2="140"/>
    <line class="e-pair" x1="370" y1="156" x2="388" y2="156"/>
  </g>
  <g class="e-dots">${dots}</g>
  <text x="388" y="22" text-anchor="end" class="d-label d-label--acid e-score">F0.5 0.9898</text>
</svg>`;
}

export function diagramSvg(kind: Exclude<DiagramKind, null>): string {
  switch (kind) {
    case 'compliance':
      return compliance();
    case 'onthefly':
      return onthefly();
    case 'entity':
      return entity();
  }
}
