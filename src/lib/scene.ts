/**
 * "Signal from noise" — one fixed full-viewport particle field.
 * Every particle carries three target positions (noise / graph / initials)
 * and the vertex shader blends between them, so morphing costs ~nothing on
 * the CPU. Edges of the graph are a LineSegments mesh sharing the same shader.
 */
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  BufferGeometry,
  BufferAttribute,
  Float32BufferAttribute,
  ShaderMaterial,
  Points,
  LineSegments,
  Color,
  Vector2,
  Vector3,
  Vector4,
  NormalBlending,
} from 'three';

export type Theme = 'ink' | 'paper';

export interface SceneOptions {
  mobile: boolean;
  reduced: boolean;
  initials: string;
}

export interface ParticleScene {
  setGraph(v: number): void;
  setKC(v: number): void;
  setTheme(t: Theme): void;
  setPointer(nx: number, ny: number, active: boolean): void;
  /** 0–1 multiplier on particle/line opacity (lowered behind text-heavy sections). */
  setIntensity(v: number): void;
}

const THEMES: Record<Theme, { color: Color; accent: Color; points: number; lines: number }> = {
  ink: { color: new Color('#efe9df'), accent: new Color('#ff4a1c'), points: 0.75, lines: 0.22 },
  paper: { color: new Color('#15120f'), accent: new Color('#c2330e'), points: 0.34, lines: 0.17 },
};

// Shared GLSL: computes the blended world position for a particle.
const MORPH = /* glsl */ `
  uniform float uTime;
  uniform float uGraph;
  uniform float uKC;
  uniform vec2 uView;
  uniform vec3 uMouse;
  uniform vec4 uKCT;
  attribute vec3 aNoise;
  attribute vec3 aGraph;
  attribute vec3 aGOff;
  attribute vec3 aKC;
  attribute vec4 aRand; // x: seed, y: delay, z: size, w: 0 member · 0.6 hub · 1 accent hub

  vec3 noisePos() {
    vec3 p = vec3(aNoise.x * uView.x * 1.08, aNoise.y * uView.y * 1.08, aNoise.z * 3.0);
    float t = uTime * 0.22 + aRand.x * 6.2831;
    p += vec3(sin(t * 1.3 + aRand.y * 10.0), cos(t * 1.1 + aRand.x * 7.0), sin(t * 0.7)) * vec3(0.38, 0.38, 0.5);
    return p;
  }
  vec3 graphPos() {
    vec3 p = vec3(aGraph.x * uView.x * 0.9, aGraph.y * uView.y * 0.82, aGraph.z * 2.4) + aGOff;
    float a = uTime * 0.035;
    float c = cos(a), s = sin(a);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p += 0.04 * vec3(sin(uTime * 0.6 + aRand.x * 6.28), cos(uTime * 0.5 + aRand.y * 6.28), 0.0);
    return p;
  }
  vec3 kcPos() {
    vec3 p = vec3(aKC.x * uKCT.x + uKCT.z, aKC.y * uKCT.y + uKCT.w, aKC.z);
    p.xy += 0.012 * vec2(sin(uTime * 1.4 + aRand.x * 20.0), cos(uTime * 1.2 + aRand.y * 20.0));
    return p;
  }
  float gAmt() { return smoothstep(0.0, 1.0, clamp(uGraph * 1.6 - aRand.y * 0.6, 0.0, 1.0)); }
  float kAmt() { return smoothstep(0.0, 1.0, clamp(uKC * 1.5 - aRand.y * 0.5, 0.0, 1.0)); }
  vec3 morph(float g, float k) {
    vec3 pos = mix(mix(noisePos(), graphPos(), g), kcPos(), k);
    vec2 d = pos.xy - uMouse.xy;
    float dist = length(d);
    float f = uMouse.z * smoothstep(1.5, 0.0, dist) * (1.0 - k * 0.7);
    pos.xy += normalize(d + 1e-4) * f * 0.85;
    return pos;
  }
`;

const POINT_VERT = /* glsl */ `
  ${MORPH}
  uniform float uPR;
  varying float vAlpha;
  varying float vHub;
  void main() {
    float g = gAmt();
    float k = kAmt();
    vec3 pos = morph(g, k);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float hub = step(0.5, aRand.w);
    float size = aRand.z * mix(1.0, 1.0 + hub * 0.9, g * (1.0 - k));
    gl_PointSize = size * uPR * (22.0 / -mv.z);
    vAlpha = mix(0.55, 1.0, hub) * mix(0.72, 1.0, max(g, k));
    vHub = step(0.9, aRand.w) * g * (1.0 - k);
  }
`;

const POINT_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vHub;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.4, d) * vAlpha * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(uColor, uAccent, vHub * 0.9), a);
  }
`;

const LINE_VERT = /* glsl */ `
  ${MORPH}
  varying float vA;
  void main() {
    float g = gAmt();
    float k = kAmt();
    vec3 pos = morph(g, k);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    vA = g * (1.0 - k);
  }
`;

const LINE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vA;
  void main() {
    float a = vA * uOpacity;
    if (a < 0.005) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

// Seeded random for a stable layout.
function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sample points that fill the initials, normalised so x ∈ [-1, 1]. */
async function sampleInitials(text: string, count: number, rand: () => number) {
  const face = 'normal 400 340px "Instrument Serif"';
  try {
    await Promise.race([
      (async () => {
        await document.fonts.load(face);
        if (!document.fonts.check(face)) await document.fonts.ready;
      })(),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
  } catch {
    /* fall back to whatever serif is available */
  }
  const W = 900;
  const H = 420;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff';
  ctx.font = `${face}, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, H / 2 + 10);
  const m = ctx.measureText(text);
  const tw = m.width;
  const data = ctx.getImageData(0, 0, W, H).data;
  const pts: number[] = [];
  let minY = H;
  let maxY = 0;
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (data[(y * W + x) * 4 + 3] > 140) {
        pts.push(x, y);
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const out = new Float32Array(count * 3);
  if (!pts.length) return { pts: out, aspect: 0.45 };
  const half = tw / 2;
  const cy = (minY + maxY) / 2;
  for (let i = 0; i < count; i++) {
    const j = Math.floor(rand() * (pts.length / 2)) * 2;
    out[i * 3] = (pts[j] + (rand() - 0.5) * 2 - W / 2) / half;
    out[i * 3 + 1] = -(pts[j + 1] + (rand() - 0.5) * 2 - cy) / half;
    out[i * 3 + 2] = (rand() - 0.5) * 0.3;
  }
  return { pts: out, aspect: (maxY - minY) / tw };
}

export async function createScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<ParticleScene> {
  const N = opts.mobile ? 800 : 2000; // mobile ≈ 40% of desktop
  const rand = mulberry(1337);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // Software GL (no GPU acceleration) can't sustain a per-frame loop: fall back to the static graph.
  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const glName = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (/swiftshader|llvmpipe|softpipe|software/i.test(glName)) opts = { ...opts, reduced: true };
  const pr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 10;

  // ----- layout -----------------------------------------------------------
  const noise = new Float32Array(N * 3);
  const graph = new Float32Array(N * 3);
  const gOff = new Float32Array(N * 3);
  const kc = new Float32Array(N * 3);
  const rnd = new Float32Array(N * 4);

  const H = Math.round(N / 22);
  const hubs: number[][] = [];
  for (let tries = 0; hubs.length < H && tries < 20000; tries++) {
    const p = [rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1];
    const minD = 0.22;
    if (hubs.every((h) => Math.hypot((h[0] - p[0]) * 1.6, h[1] - p[1], (h[2] - p[2]) * 0.6) > minD)) hubs.push(p);
  }
  const hubOf = new Int32Array(N);
  for (let i = 0; i < N; i++) {
    noise[i * 3] = rand() * 2 - 1;
    noise[i * 3 + 1] = rand() * 2 - 1;
    noise[i * 3 + 2] = rand() * 2 - 1;
    const isHub = i < hubs.length;
    const h = isHub ? i : Math.floor(rand() * hubs.length);
    hubOf[i] = h;
    graph.set(hubs[h], i * 3);
    if (!isHub) {
      // member: on a small shell around its hub
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const r = 0.05 + Math.pow(rand(), 1.6) * 0.3;
      const s = Math.sqrt(1 - u * u);
      gOff[i * 3] = s * Math.cos(th) * r;
      gOff[i * 3 + 1] = s * Math.sin(th) * r;
      gOff[i * 3 + 2] = u * r;
    }
    rnd[i * 4] = rand();
    rnd[i * 4 + 1] = rand();
    rnd[i * 4 + 2] = (isHub ? 2.2 : 1.2) + rand() * 0.9;
    rnd[i * 4 + 3] = isHub ? (rand() < 0.18 ? 1 : 0.6) : 0;
  }
  kc.set(graph); // placeholder until the font is sampled

  // ----- edges ------------------------------------------------------------
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  const addEdge = (a: number, b: number) => {
    const k = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (a !== b && !seen.has(k)) {
      seen.add(k);
      edges.push([a, b]);
    }
  };
  hubs.forEach((h, i) => {
    const near = hubs
      .map((o, j) => ({ j, d: Math.hypot((o[0] - h[0]) * 1.6, o[1] - h[1], (o[2] - h[2]) * 0.6) }))
      .sort((a, b) => a.d - b.d)
      .slice(1, 4);
    near.forEach((n) => addEdge(i, n.j));
  });
  for (let i = hubs.length; i < N; i++) if (rand() < 0.6) addEdge(i, hubOf[i]);

  // ----- geometry ---------------------------------------------------------
  const pGeo = new BufferGeometry();
  pGeo.setAttribute('position', new Float32BufferAttribute(new Float32Array(N * 3), 3));
  pGeo.setAttribute('aNoise', new BufferAttribute(noise, 3));
  pGeo.setAttribute('aGraph', new BufferAttribute(graph, 3));
  pGeo.setAttribute('aGOff', new BufferAttribute(gOff, 3));
  const pKC = new BufferAttribute(kc, 3);
  pGeo.setAttribute('aKC', pKC);
  pGeo.setAttribute('aRand', new BufferAttribute(rnd, 4));

  const E = edges.length;
  const lAttr = (src: Float32Array, size: number) => {
    const arr = new Float32Array(E * 2 * size);
    edges.forEach(([a, b], e) => {
      for (let k = 0; k < size; k++) {
        arr[e * 2 * size + k] = src[a * size + k];
        arr[e * 2 * size + size + k] = src[b * size + k];
      }
    });
    return arr;
  };
  const lGeo = new BufferGeometry();
  lGeo.setAttribute('position', new Float32BufferAttribute(new Float32Array(E * 6), 3));
  lGeo.setAttribute('aNoise', new BufferAttribute(lAttr(noise, 3), 3));
  lGeo.setAttribute('aGraph', new BufferAttribute(lAttr(graph, 3), 3));
  lGeo.setAttribute('aGOff', new BufferAttribute(lAttr(gOff, 3), 3));
  const lKC = new BufferAttribute(lAttr(kc, 3), 3);
  lGeo.setAttribute('aKC', lKC);
  lGeo.setAttribute('aRand', new BufferAttribute(lAttr(rnd, 4), 4));

  const shared = {
    uTime: { value: 0 },
    uGraph: { value: opts.reduced ? 1 : 0 },
    uKC: { value: 0 },
    uView: { value: new Vector2(1, 1) },
    uMouse: { value: new Vector3(99, 99, 0) },
    uKCT: { value: new Vector4(1, 1, 0, 0) },
  };
  const startTheme = THEMES[(document.documentElement.dataset.theme as Theme) || 'ink'];
  const pMat = new ShaderMaterial({
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    uniforms: {
      ...shared,
      uPR: { value: pr },
      uColor: { value: startTheme.color.clone() },
      uAccent: { value: startTheme.accent.clone() },
      uOpacity: { value: startTheme.points },
    },
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
  });
  const lMat = new ShaderMaterial({
    vertexShader: LINE_VERT,
    fragmentShader: LINE_FRAG,
    uniforms: {
      ...shared,
      uColor: { value: startTheme.color.clone() },
      uOpacity: { value: startTheme.lines },
    },
    transparent: true,
    depthWrite: false,
  });
  const points = new Points(pGeo, pMat);
  const lines = new LineSegments(lGeo, lMat);
  points.frustumCulled = false;
  lines.frustumCulled = false;
  scene.add(lines, points);

  // ----- sizing -----------------------------------------------------------
  let kcAspect = 0.45;
  const view = shared.uView.value;
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    view.y = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    view.x = view.y * camera.aspect;
    // Desktop: initials fill the empty right half beside the contact headline.
    // Narrow screens: they sit in the upper part, above it.
    const wide = w / h > 1.1 && !opts.mobile;
    const halfW = wide
      ? Math.min(view.x * 0.34, (view.y * 0.5) / kcAspect)
      : Math.min(view.x * 0.8, (view.y * 0.3) / kcAspect);
    shared.uKCT.value.set(halfW, halfW, wide ? view.x * 0.44 : 0, wide ? view.y * 0.12 : view.y * 0.5);
    if (opts.reduced) render();
  }
  resize();
  window.addEventListener('resize', resize);

  sampleInitials(opts.initials, N, rand).then(({ pts, aspect }) => {
    kcAspect = aspect || 0.45;
    kc.set(pts);
    pKC.needsUpdate = true;
    lKC.array.set(lAttr(kc, 3));
    lKC.needsUpdate = true;
    resize();
  });

  // ----- state + loop -----------------------------------------------------
  const target = { graph: shared.uGraph.value, kc: 0, mx: 99, my: 99, ms: 0 };
  const mouse = shared.uMouse.value;
  const themeTarget = { ...startTheme };
  let intensity = 1;
  const t0 = performance.now();

  function render() {
    renderer.render(scene, camera);
  }

  function tick() {
    const t = (performance.now() - t0) / 1000;
    shared.uTime.value = t;
    shared.uGraph.value += (target.graph - shared.uGraph.value) * 0.08;
    shared.uKC.value += (target.kc - shared.uKC.value) * 0.08;
    mouse.x += (target.mx - mouse.x) * 0.12;
    mouse.y += (target.my - mouse.y) * 0.12;
    mouse.z += (target.ms - mouse.z) * 0.06;
    camera.position.x += (target.mx * 0.04 - camera.position.x) * 0.03;
    camera.position.y += (target.my * 0.04 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
    const pu = pMat.uniforms;
    const lu = lMat.uniforms;
    (pu.uColor.value as Color).lerp(themeTarget.color, 0.06);
    (pu.uAccent.value as Color).lerp(themeTarget.accent, 0.06);
    (lu.uColor.value as Color).lerp(themeTarget.color, 0.06);
    pu.uOpacity.value += (themeTarget.points * intensity - pu.uOpacity.value) * 0.06;
    lu.uOpacity.value += (themeTarget.lines * intensity - lu.uOpacity.value) * 0.06;
    render();
  }

  let running = false;
  function setRunning(on: boolean) {
    if (opts.reduced || on === running) return;
    running = on;
    renderer.setAnimationLoop(on ? tick : null);
  }
  setRunning(!document.hidden);
  document.addEventListener('visibilitychange', () => setRunning(!document.hidden));
  if (opts.reduced) render();

  return {
    setGraph(v) {
      if (!opts.reduced) target.graph = v;
    },
    setKC(v) {
      if (!opts.reduced) target.kc = v;
    },
    setTheme(t) {
      Object.assign(themeTarget, THEMES[t]);
      if (opts.reduced) {
        const pu = pMat.uniforms;
        (pu.uColor.value as Color).copy(themeTarget.color);
        (pu.uAccent.value as Color).copy(themeTarget.accent);
        (lMat.uniforms.uColor.value as Color).copy(themeTarget.color);
        pu.uOpacity.value = themeTarget.points * intensity;
        lMat.uniforms.uOpacity.value = themeTarget.lines * intensity;
        render();
      }
    },
    setIntensity(v) {
      intensity = v;
      if (opts.reduced) {
        pMat.uniforms.uOpacity.value = themeTarget.points * intensity;
        lMat.uniforms.uOpacity.value = themeTarget.lines * intensity;
        render();
      }
    },
    setPointer(nx, ny, active) {
      target.mx = nx * view.x;
      target.my = ny * view.y;
      target.ms = active ? 1 : 0;
    },
  };
}
