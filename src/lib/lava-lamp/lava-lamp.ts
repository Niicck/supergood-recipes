/**
 * A lava lamp inside an SVG's [data-lava-shape] elements (see LavaScene). Lumpy blobs slide in from
 * the edges and drift up and down, shifting between --lava-blob-N colors; presses spawn bubbles; the
 * liquid gradient sways. Sizes are relative to the viewBox width, and the loop pauses off screen.
 * Other scripts can reach an instance with LavaLamp.for(svg) to spawn blobs or read `blobs`.
 */
import { LavaScene } from './lava-scene';

type BlobKind = 'pool' | 'ambient' | 'spawned';

export interface LavaBlob {
  el: SVGGElement;
  body: SVGEllipseElement;
  /** A smaller circle orbiting the body; through the goo filter it makes the blob lumpy. */
  lobe?: SVGCircleElement;
  kind: BlobKind;
  /** The two --lava-blob-N colors this blob drifts between. */
  colors: [number, number];
  /** Per-blob offset so wobble, spin and color drift stay out of sync. */
  seed: number;
  /** When the blob starts sliding in from offscreen (performance.now() ms); 0 shows it at once. */
  entryAt: number;
  /** Where it waits, past the top or bottom edge, before entering. */
  hiddenY: number;
  x: number;
  y: number;
  r: number;
  vy: number;
  /** Ambient blobs: the vertical range they travel and how long one trip takes (seconds). */
  top: number;
  bottom: number;
  period: number;
  phase: number;
  /** Ambient blobs: seconds traveled along their path, which starts once they've slid in. */
  time: number;
  /** Spawned bubbles: -1 floats up, 1 sinks. */
  direction: 1 | -1;
}

export interface LavaLampOptions {
  ambientCount: number;
  maxBubbles: number;
  /** Clicks and drags spawn bubbles. */
  interactive: boolean;
  /** ms the lamp holds still and empty after creation, then eases into motion over easeIn ms. */
  startDelay: number;
  easeIn: number;
  /** ms each blob takes to slide in from an edge, with entrances staggered across entrySpread ms. */
  entry: number;
  entrySpread: number;
}

const instances = new WeakMap<SVGSVGElement, LavaLamp>();
const random = (min: number, max: number) => min + Math.random() * (max - min);

export class LavaLamp {
  static readonly DEFAULTS: LavaLampOptions = {
    ambientCount: 5,
    maxBubbles: 40,
    interactive: true,
    startDelay: 2000,
    easeIn: 2500,
    entry: 12000,
    entrySpread: 8000,
  };

  readonly svg: SVGSVGElement;
  readonly scene: LavaScene;
  readonly options: LavaLampOptions;
  readonly width: number;
  readonly height: number;
  /** 1% of the viewBox width; all sizes and speeds are in these units. */
  readonly unit: number;
  readonly blobs: LavaBlob[] = [];
  /** From --lava-angle, in radians in SVG's coordinate system. */
  private gradientAngle = Math.PI / 4;

  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private onScreen = false;
  private frame = 0;
  private clock = 0;
  private lastTime = 0;
  private lastSpawn = 0;
  private dragging = false;
  private readonly createdAt = performance.now();
  /** Each press spawns one color, and presses alternate between rising and sinking. */
  private pressCount = 0;
  private pressColor = 1;
  private pressDirection: 1 | -1 = -1;

  static for(svg: SVGSVGElement): LavaLamp | undefined {
    return instances.get(svg);
  }

  /** Starts a lamp in every matching SVG that doesn't have one yet. */
  static mountAll(selector = 'svg[data-lava-lamp]', options: Partial<LavaLampOptions> = {}) {
    return [...document.querySelectorAll<SVGSVGElement>(selector)].map(svg => instances.get(svg) ?? new LavaLamp(svg, options));
  }

  constructor(svg: SVGSVGElement, options: Partial<LavaLampOptions> = {}) {
    this.svg = svg;
    this.options = { ...LavaLamp.DEFAULTS, ...options };
    this.scene = new LavaScene(svg);
    this.width = this.scene.width;
    this.height = this.scene.height;
    this.unit = this.width / 100;
    instances.set(svg, this);

    this.addPools();
    this.addAmbientBlobs();
    this.refresh();
    if (this.options.interactive) this.bindPointer();
    this.watchVisibility();
    this.watchStyleChanges();
  }

  /** Re-reads CSS-driven settings (like --lava-angle) and redraws; call after changing them. */
  refresh() {
    this.readGradientAngle();
    this.render();
  }

  /**
   * Adds a bubble at viewBox coordinates in one fixed --lava-blob-N color. It rises out the top
   * (direction -1) or sinks out the bottom (direction 1).
   */
  spawn(x: number, y: number, { r = random(2.8, 4.7) * this.unit, color = 1, direction = -1 as 1 | -1 } = {}): LavaBlob {
    const spawned = this.blobs.filter(b => b.kind === 'spawned');
    if (spawned.length >= this.options.maxBubbles) this.remove(spawned[0]);
    const blob = this.add('spawned', x, y, r, color);
    blob.colors = [color, color];
    blob.direction = direction;
    blob.vy = direction * random(0.13, 0.26) * this.unit;
    this.start();
    return blob;
  }

  remove(blob: LavaBlob) {
    blob.el.remove();
    this.blobs.splice(this.blobs.indexOf(blob), 1);
  }

  /** Converts a pointer position on screen to viewBox coordinates. */
  toSvgPoint(clientX: number, clientY: number) {
    const point = new DOMPoint(clientX, clientY).matrixTransform(this.svg.getScreenCTM()!.inverse());
    return { x: point.x, y: point.y };
  }

  private add(kind: BlobKind, x: number, y: number, r: number, color = Math.ceil(random(0, 4))): LavaBlob {
    const el = this.scene.create('g', { class: `lava-blob lava-blob--${kind}` });
    const body = this.scene.create('ellipse');
    el.append(body);
    let lobe: SVGCircleElement | undefined;
    if (kind !== 'pool') {
      lobe = this.scene.create('circle');
      el.append(lobe);
    }
    (kind === 'spawned' ? this.scene.bubbleLayer : this.scene.blobLayer).append(el);
    const blob: LavaBlob = {
      el, body, lobe, kind, x, y, r, vy: 0, top: y, bottom: y, period: 1, phase: 0, time: 0, direction: -1,
      colors: [color, (color % 4) + 1],
      seed: random(0, 100),
      entryAt: kind === 'spawned' || this.reducedMotion
        ? 0
        : this.createdAt + this.options.startDelay + random(0, this.options.entrySpread),
      hiddenY: y,
    };
    this.blobs.push(blob);
    return blob;
  }

  /** Resting lava at the bottom and a sliver at the top, like a lamp's pools. */
  private addPools() {
    const u = this.unit;
    const big = this.width * 0.7;
    const bottom = this.add('pool', this.width / 2, this.height + big - 1.9 * u, big, 1);
    bottom.hiddenY = bottom.y + 6.5 * u;
    const top = this.add('pool', this.width * 0.62, -big * 0.6 + 0.65 * u, big * 0.6, 2);
    top.hiddenY = top.y - 6.5 * u;
  }

  private addAmbientBlobs() {
    const count = this.options.ambientCount;
    for (let i = 0; i < count; i++) {
      const r = random(13, 21.5) * this.unit;
      const blob = this.add('ambient', ((i + 0.5) / count) * this.width + random(-6.5, 6.5) * this.unit, 0, r);
      blob.top = -r * 0.5;
      blob.bottom = this.height + r * 0.5;
      blob.period = random(32, 50);
      // Alternate edges, starting at the end of the path nearest the edge it enters from.
      const fromTop = i % 2 === 0;
      blob.phase = (fromTop ? 0 : Math.PI) + random(-0.3, 0.3);
      // Just far enough out that the blob and its orbiting lobe are fully hidden.
      blob.hiddenY = fromTop ? -r * 1.35 : this.height + r * 1.35;
      this.placeAmbient(blob);
    }
  }

  private placeAmbient(blob: LavaBlob) {
    const t = (blob.time / blob.period) * Math.PI * 2 + blob.phase;
    blob.y = blob.top + (blob.bottom - blob.top) * (0.5 - 0.5 * Math.cos(t));
  }

  private bindPointer() {
    const spawnAt = (e: PointerEvent) => {
      const { x, y } = this.toSvgPoint(e.clientX, e.clientY);
      this.spawn(x, y, { color: this.pressColor, direction: this.pressDirection });
      this.lastSpawn = performance.now();
    };
    this.svg.addEventListener('pointerdown', e => {
      this.dragging = true;
      this.pressColor = (this.pressCount % 4) + 1;
      this.pressDirection = this.pressCount % 2 === 0 ? -1 : 1;
      this.pressCount++;
      spawnAt(e);
    });
    this.svg.addEventListener('pointermove', e => {
      if (this.dragging && performance.now() - this.lastSpawn > 70) spawnAt(e);
    });
    const stop = () => { this.dragging = false; };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => this.svg.addEventListener(type, stop));
  }

  /** CSS gradient angles point up at 0deg and turn clockwise; SVG's x axis points right. */
  private readGradientAngle() {
    const degrees = parseFloat(getComputedStyle(this.svg).getPropertyValue('--lava-angle')) || 135;
    this.gradientAngle = ((degrees - 90) * Math.PI) / 180;
  }

  /** Theme or palette switches on <html> or <body> can change --lava-angle. */
  private watchStyleChanges() {
    const observer = new MutationObserver(() => this.refresh());
    for (const el of [document.documentElement, document.body]) observer.observe(el, { attributes: true });
  }

  /** Only animate while on screen and the tab is visible. */
  private watchVisibility() {
    new IntersectionObserver(([entry]) => {
      this.onScreen = entry.isIntersecting;
      this.onScreen ? this.start() : this.stop();
    }).observe(this.svg);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.stop() : this.start()));
  }

  private get hasMotion() {
    return !this.reducedMotion || this.blobs.some(b => b.kind === 'spawned');
  }

  /** 0 before the blob's entryAt, easing to 1 once it has fully slid in. */
  private entryProgress(blob: LavaBlob) {
    const t = Math.min(Math.max((performance.now() - blob.entryAt) / this.options.entry, 0), 1);
    return t * t * (3 - 2 * t);
  }

  /** 0 while holding still after load, easing up to 1. */
  private get ambientSpeed() {
    const progress = (performance.now() - this.createdAt - this.options.startDelay) / this.options.easeIn;
    const t = Math.min(Math.max(progress, 0), 1);
    return t * t * (3 - 2 * t);
  }

  private start() {
    if (this.frame || !this.onScreen || document.hidden || !this.hasMotion) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tick = (now: number) => {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.step(dt);
    this.render();
    this.frame = 0;
    this.start();
  };

  private step(dt: number) {
    if (!this.reducedMotion) this.clock += dt * this.ambientSpeed;
    for (const blob of [...this.blobs]) {
      if (blob.kind === 'ambient') {
        if (!this.reducedMotion && this.entryProgress(blob) >= 1) blob.time += dt;
        this.placeAmbient(blob);
      }
      if (blob.kind !== 'spawned') continue;
      blob.vy += blob.direction * 0.43 * this.unit * dt; // spawned bubbles speed up as they rise or sink
      blob.y += blob.vy * dt;
      blob.x += Math.sin(this.clock * 0.5 + blob.r) * 0.43 * this.unit * dt;
      if (blob.y + blob.r * 2 < 0 || blob.y - blob.r * 2 > this.height) this.remove(blob);
    }
  }

  private render() {
    this.renderGradient();
    for (const blob of this.blobs) this.renderBlob(blob);
  }

  /** The liquid gradient at --lava-angle, gently swaying and sliding. */
  private renderGradient() {
    const { gradient } = this.scene;
    const angle = this.gradientAngle + 0.15 * Math.sin(this.clock / 40);
    const cx = this.width / 2 + this.width * 0.08 * Math.sin(this.clock / 55);
    const cy = this.height / 2;
    // Long enough that the ends of the gradient reach the box's corners.
    const half = (this.width * Math.abs(Math.cos(angle)) + this.height * Math.abs(Math.sin(angle))) / 2;
    const dx = Math.cos(angle) * half;
    const dy = Math.sin(angle) * half;
    gradient.setAttribute('x1', (cx - dx).toFixed(2));
    gradient.setAttribute('y1', (cy - dy).toFixed(2));
    gradient.setAttribute('x2', (cx + dx).toFixed(2));
    gradient.setAttribute('y2', (cy + dy).toFixed(2));
  }

  private renderBlob(blob: LavaBlob) {
    const { el, body, lobe, kind, x, r, seed } = blob;
    const y = blob.hiddenY + (blob.y - blob.hiddenY) * this.entryProgress(blob);
    const t = this.clock;
    const isPool = kind === 'pool';

    const wobble = (isPool ? 0.015 : 0.14) * Math.sin(t * 0.3 + seed);
    // Rising bubbles stretch into teardrops the faster they go.
    const rise = kind === 'spawned' ? 1 + Math.min(Math.abs(blob.vy) / (13 * this.unit), 0.35) : 1;
    body.setAttribute('cx', x.toFixed(2));
    body.setAttribute('cy', y.toFixed(2));
    body.setAttribute('rx', (r * (1 + wobble)).toFixed(2));
    body.setAttribute('ry', (r * (1 - wobble) * rise).toFixed(2));
    if (!isPool) {
      const spin = (seed * 37 + t * 2.5 * (seed > 50 ? 1 : -1)) % 360;
      el.setAttribute('transform', `rotate(${spin.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})`);
    }

    if (lobe) {
      const orbit = t * 0.12 + seed;
      lobe.setAttribute('cx', (x + Math.cos(orbit) * r * 0.7).toFixed(2));
      lobe.setAttribute('cy', (y + Math.sin(orbit) * r * 0.7).toFixed(2));
      lobe.setAttribute('r', (r * (0.5 + 0.12 * Math.sin(t * 0.22 + seed))).toFixed(2));
    }

    const [from, to] = blob.colors;
    const mix = Math.round(50 + 50 * Math.sin(t * 0.07 + seed));
    const fill = from === to
      ? `var(--lava-blob-${from})`
      : `color-mix(in oklch, var(--lava-blob-${from}) ${mix}%, var(--lava-blob-${to}))`;
    if (el.style.fill !== fill) el.style.fill = fill;
  }
}
