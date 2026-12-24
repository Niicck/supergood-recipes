/**
 * Lava lamp blobs inside an SVG title (see WelcomeTitle.astro): ambient blobs drift up and down,
 * clicks and drags spawn bubbles that rise out of the top, and the loop pauses when off screen.
 * Other scripts can reach an instance with LavaLamp.for(svg) to spawn blobs or read `blobs`.
 */

type BlobKind = 'pool' | 'ambient' | 'spawned';

export interface LavaBlob {
  el: SVGCircleElement;
  kind: BlobKind;
  x: number;
  y: number;
  r: number;
  vy: number;
  /** Ambient blobs: the vertical range they travel and how long one trip takes (seconds). */
  top: number;
  bottom: number;
  period: number;
  phase: number;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const instances = new WeakMap<SVGSVGElement, LavaLamp>();
const random = (min: number, max: number) => min + Math.random() * (max - min);

export class LavaLamp {
  static readonly MAX_SPAWNED = 40;
  static readonly AMBIENT_COUNT = 7;

  readonly svg: SVGSVGElement;
  readonly layer: SVGGElement;
  readonly width: number;
  readonly height: number;
  readonly blobs: LavaBlob[] = [];

  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private onScreen = false;
  private frame = 0;
  private clock = 0;
  private lastTime = 0;
  private lastSpawn = 0;
  private dragging = false;

  static for(svg: SVGSVGElement): LavaLamp | undefined {
    return instances.get(svg);
  }

  constructor(svg: SVGSVGElement) {
    this.svg = svg;
    this.layer = svg.querySelector<SVGGElement>('.welcome-blobs')!;
    [, , this.width, this.height] = svg.getAttribute('viewBox')!.split(' ').map(Number);
    instances.set(svg, this);

    this.addPools();
    this.addAmbientBlobs();
    this.render();
    this.bindPointer();
    this.watchVisibility();
  }

  /** Adds a bubble at viewBox coordinates that rises and leaves through the top. */
  spawn(x: number, y: number, r = random(8, 15)): LavaBlob {
    const spawned = this.blobs.filter(b => b.kind === 'spawned');
    if (spawned.length >= LavaLamp.MAX_SPAWNED) this.remove(spawned[0]);
    const blob = this.add('spawned', x, y, r);
    blob.vy = random(-8, -3);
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

  private add(kind: BlobKind, x: number, y: number, r: number): LavaBlob {
    const el = document.createElementNS(SVG_NS, 'circle');
    el.classList.add('welcome-blob', `welcome-blob--${kind}`);
    this.layer.append(el);
    const blob: LavaBlob = { el, kind, x, y, r, vy: 0, top: y, bottom: y, period: 1, phase: 0 };
    this.blobs.push(blob);
    return blob;
  }

  /** Resting lava at the bottom and a sliver at the top, like a lamp's pools. */
  private addPools() {
    const big = this.width * 0.7;
    this.add('pool', this.width / 2, this.height + big - 9, big);
    this.add('pool', this.width * 0.62, -big * 0.6 + 3, big * 0.6);
  }

  private addAmbientBlobs() {
    for (let i = 0; i < LavaLamp.AMBIENT_COUNT; i++) {
      const r = random(13, 26);
      const blob = this.add('ambient', ((i + 0.5) / LavaLamp.AMBIENT_COUNT) * this.width + random(-15, 15), 0, r);
      blob.top = -r * 0.5;
      blob.bottom = this.height + r * 0.5;
      blob.period = random(6, 11);
      blob.phase = random(0, Math.PI * 2);
      this.placeAmbient(blob);
    }
  }

  private placeAmbient(blob: LavaBlob) {
    const t = (this.clock / blob.period) * Math.PI * 2 + blob.phase;
    blob.y = blob.top + (blob.bottom - blob.top) * (0.5 - 0.5 * Math.cos(t));
  }

  private bindPointer() {
    const spawnAt = (e: PointerEvent) => {
      const { x, y } = this.toSvgPoint(e.clientX, e.clientY);
      this.spawn(x, y);
      this.lastSpawn = performance.now();
    };
    this.svg.addEventListener('pointerdown', e => {
      this.dragging = true;
      spawnAt(e);
    });
    this.svg.addEventListener('pointermove', e => {
      if (this.dragging && performance.now() - this.lastSpawn > 45) spawnAt(e);
    });
    const stop = () => { this.dragging = false; };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => this.svg.addEventListener(type, stop));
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
    if (!this.reducedMotion) this.clock += dt;
    for (const blob of [...this.blobs]) {
      if (blob.kind === 'ambient') this.placeAmbient(blob);
      if (blob.kind !== 'spawned') continue;
      blob.vy -= 14 * dt; // buoyancy: spawned bubbles speed up as they rise
      blob.y += blob.vy * dt;
      blob.x += Math.sin(this.clock * 2 + blob.r) * 4 * dt;
      if (blob.y + blob.r < -10) this.remove(blob);
    }
  }

  private render() {
    for (const { el, x, y, r } of this.blobs) {
      el.setAttribute('cx', x.toFixed(2));
      el.setAttribute('cy', y.toFixed(2));
      el.setAttribute('r', r.toFixed(2));
    }
  }
}
