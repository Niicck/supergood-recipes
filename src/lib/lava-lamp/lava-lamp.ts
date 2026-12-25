/**
 * A lava lamp inside an SVG's [data-lava-shape] paths. Lumpy blobs slide in from the edges and drift
 * up and down, shifting between --lava-blob-N colors; presses spawn bubbles; the liquid gradient
 * sways. This moves everything; LavaRenderer paints it. It only runs while someone could be watching:
 * see canRun.
 * Other scripts can reach an instance with LavaLamp.for(svg) to spawn blobs or read `blobs`.
 */
import { LavaRenderer, type LavaShape } from './lava-renderer';
import { LAVA_DEFAULTS, type LavaLampOptions, type Range } from './lava-settings';

type BlobKind = 'pool' | 'ambient' | 'spawned';

export interface LavaBlob {
  kind: BlobKind;
  /** The two --lava-blob-N colors this blob drifts between. */
  colors: [number, number];
  /** Per-blob offset so wobble, spin and color drift stay out of sync. */
  seed: number;
  /** When the blob starts sliding in from offscreen, in ms of running time; 0 shows it at once. */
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

const instances = new WeakMap<SVGSVGElement, LavaLamp>();
const random = (min: number, max: number) => min + Math.random() * (max - min);
const pick = ([low, high]: Range) => random(low, high);
const smooth = (progress: number) => {
  const t = Math.min(Math.max(progress, 0), 1);
  return t * t * (3 - 2 * t);
};

export class LavaLamp {
  static readonly DEFAULTS = LAVA_DEFAULTS;

  readonly svg: SVGSVGElement;
  /** Created the first time the lamp is on screen. Stays undefined without WebGL 2: the shapes keep still. */
  private renderer: LavaRenderer | undefined;
  /** Can be changed while running; counts, sizes and trips only affect new blobs. */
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
  /** ms the lamp has actually been running, so a paused lamp picks up where it left off. */
  private elapsed = 0;
  private frame = 0;
  private clock = 0;
  private lastTime = 0;
  private lastSpawn = 0;
  private dragging = false;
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
    this.width = svg.viewBox.baseVal.width;
    this.height = svg.viewBox.baseVal.height;
    this.unit = this.width / 100;
    instances.set(svg, this);

    this.addPools();
    this.addAmbientBlobs();
    this.readGradientAngle();
    if (this.options.interactive) this.bindPointer();
    this.watchVisibility();
    this.watchStyleChanges();
  }

  /** Re-reads the CSS colors and --lava-angle and redraws; call after changing them. */
  refresh() {
    this.readGradientAngle();
    this.renderer?.readColors();
    this.render();
  }

  /**
   * Adds a bubble at viewBox coordinates in one fixed --lava-blob-N color. It rises out the top
   * (direction -1) or sinks out the bottom (direction 1).
   */
  spawn(x: number, y: number, { r = pick(this.options.bubbleSize) * this.unit, color = 1, direction = -1 as 1 | -1 } = {}): LavaBlob {
    const spawned = this.blobs.filter(b => b.kind === 'spawned');
    if (spawned.length >= this.options.maxBubbles) this.remove(spawned[0]);
    const blob = this.add('spawned', x, y, r, color);
    blob.colors = [color, color];
    blob.direction = direction;
    blob.vy = direction * pick(this.options.bubbleSpeed) * this.unit;
    this.start();
    return blob;
  }

  remove(blob: LavaBlob) {
    const index = this.blobs.indexOf(blob);
    if (index >= 0) this.blobs.splice(index, 1);
  }

  /** Converts a pointer position on screen to viewBox coordinates. */
  toSvgPoint(clientX: number, clientY: number) {
    const point = new DOMPoint(clientX, clientY).matrixTransform(this.svg.getScreenCTM()!.inverse());
    return { x: point.x, y: point.y };
  }

  private add(kind: BlobKind, x: number, y: number, r: number, color = Math.ceil(random(0, 4))): LavaBlob {
    const blob: LavaBlob = {
      kind, x, y, r, vy: 0, top: y, bottom: y, period: 1, phase: 0, time: 0, direction: -1,
      colors: [color, (color % 4) + 1],
      seed: random(0, 100),
      entryAt: kind === 'spawned' || this.reducedMotion
        ? 0
        : this.options.startDelay + random(0, this.options.entrySpread),
      hiddenY: y,
    };
    this.blobs.push(blob);
    return blob;
  }

  /** Resting lava at the bottom and a sliver at the top, like a lamp's pools. */
  private addPools() {
    const u = this.unit;
    const { poolBottom, poolTop } = this.options;
    const big = this.width * 0.7;
    const bottom = this.add('pool', this.width / 2, this.height + big - poolBottom * u, big, 1);
    bottom.hiddenY = bottom.y + (poolBottom + 4.6) * u;
    const top = this.add('pool', this.width * 0.62, -big * 0.6 + poolTop * u, big * 0.6, 2);
    top.hiddenY = top.y - (poolTop + 5.85) * u;
  }

  private addAmbientBlobs() {
    const { ambientCount: count, blobSize, blobTrip, lobeSize, lobeDistance } = this.options;
    for (let i = 0; i < count; i++) {
      const r = pick(blobSize) * this.unit;
      const blob = this.add('ambient', ((i + 0.5) / count) * this.width + random(-6.5, 6.5) * this.unit, 0, r);
      blob.top = -r * 0.5;
      blob.bottom = this.height + r * 0.5;
      blob.period = pick(blobTrip);
      // Alternate edges, starting at the end of the path nearest the edge it enters from.
      const fromTop = i % 2 === 0;
      blob.phase = (fromTop ? 0 : Math.PI) + random(-0.3, 0.3);
      // Just far enough out that the blob and its orbiting lobe are fully hidden.
      const reach = r * Math.max(1.35, lobeDistance + lobeSize * 1.24 + 0.03);
      blob.hiddenY = fromTop ? -reach : this.height + reach;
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
      if (this.dragging && performance.now() - this.lastSpawn > this.options.dragInterval) spawnAt(e);
    });
    const stop = () => { this.dragging = false; };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => this.svg.addEventListener(type, stop));
  }

  /** CSS gradient angles point up at 0deg and turn clockwise; SVG's x axis points right. */
  private readGradientAngle() {
    const degrees = parseFloat(getComputedStyle(this.svg).getPropertyValue('--lava-angle')) || 135;
    this.gradientAngle = ((degrees - 90) * Math.PI) / 180;
  }

  /** Theme or palette switches on <html> or <body> can change the lamp's colors. */
  private watchStyleChanges() {
    const observer = new MutationObserver(() => this.refresh());
    for (const el of [document.documentElement, document.body]) observer.observe(el, { attributes: true });
  }

  /** An SVG hidden by CSS, like in a theme with its own title, never counts as on screen. */
  private watchVisibility() {
    new IntersectionObserver(entries => {
      this.onScreen = entries.at(-1)!.isIntersecting;
      if (this.onScreen) this.renderer ??= LavaRenderer.create(this.svg, this.options, () => this.render());
      this.update();
    }).observe(this.svg);
    document.addEventListener('visibilitychange', () => this.update());
  }

  /** On screen, in a visible tab, with something to move. */
  private get canRun() {
    return this.renderer && this.onScreen && !document.hidden && this.hasMotion;
  }

  private update() {
    this.canRun ? this.start() : this.stop();
  }

  private get hasMotion() {
    return !this.reducedMotion || this.blobs.some(b => b.kind === 'spawned');
  }

  /** 0 before the blob's entryAt, easing to 1 once it has fully slid in. */
  private entryProgress(blob: LavaBlob) {
    return blob.entryAt ? smooth((this.elapsed - blob.entryAt) / this.options.entry) : 1;
  }

  /** 0 while holding still after load, easing up to 1. */
  private get ambientSpeed() {
    return smooth((this.elapsed - this.options.startDelay) / this.options.easeIn);
  }

  private start() {
    if (this.frame || !this.canRun) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    // A few ms of slack, since screens don't refresh at exact intervals.
    const minGap = this.options.fps ? 1000 / this.options.fps - 4 : 0;
    if (now - this.lastTime < minGap) return;
    const passed = Math.min(Math.max(now - this.lastTime, 0), 250);
    this.elapsed += passed;
    this.step(passed / 1000);
    this.lastTime = now;
    this.render();
    if (!this.hasMotion) this.stop();
  };

  private step(dt: number) {
    const { bubbleAcceleration, bubbleSway } = this.options;
    if (!this.reducedMotion) this.clock += dt * this.ambientSpeed;
    for (const blob of [...this.blobs]) {
      if (blob.kind === 'ambient') {
        if (!this.reducedMotion && this.entryProgress(blob) >= 1) blob.time += dt;
        this.placeAmbient(blob);
      }
      if (blob.kind !== 'spawned') continue;
      blob.vy += blob.direction * bubbleAcceleration * this.unit * dt;
      blob.y += blob.vy * dt;
      blob.x += Math.sin(this.clock * 0.5 + blob.r) * bubbleSway * this.unit * dt;
      if (blob.y + blob.r * 2 < 0 || blob.y - blob.r * 2 > this.height) this.remove(blob);
    }
  }

  private render() {
    const shapesOf = (blobs: LavaBlob[]) => blobs.flatMap(blob => this.buildShapes(blob));
    this.renderer?.draw({
      axis: this.buildGradientAxis(),
      blobs: shapesOf(this.blobs.filter(b => b.kind !== 'spawned')),
      bubbles: shapesOf(this.blobs.filter(b => b.kind === 'spawned')),
    });
  }

  /** Radians traveled so far by something that repeats every `seconds`. */
  private cycle(seconds: number) {
    return (this.clock / seconds) * Math.PI * 2;
  }

  /** The liquid gradient at --lava-angle, gently swaying and sliding. */
  private buildGradientAxis(): [number, number, number, number] {
    const { gradientSway, gradientSwaySeconds, gradientSlide, gradientSlideSeconds } = this.options;
    const angle = this.gradientAngle + ((gradientSway * Math.PI) / 180) * Math.sin(this.cycle(gradientSwaySeconds));
    const cx = this.width / 2 + gradientSlide * this.unit * Math.sin(this.cycle(gradientSlideSeconds));
    const cy = this.height / 2;
    // Long enough that the ends of the gradient reach the box's corners.
    const half = (this.width * Math.abs(Math.cos(angle)) + this.height * Math.abs(Math.sin(angle))) / 2;
    const dx = Math.cos(angle) * half;
    const dy = Math.sin(angle) * half;
    return [cx - dx, cy - dy, cx + dx, cy + dy];
  }

  /** The blob's body, plus the smaller lobe orbiting it that makes it lumpy. */
  private buildShapes(blob: LavaBlob): LavaShape[] {
    const { wobble, wobbleSeconds, spinSeconds, lobeSize, lobeDistance, lobeSeconds, colorSeconds, bubbleStretch } = this.options;
    const { kind, x, r, seed, colors } = blob;
    const y = blob.hiddenY + (blob.y - blob.hiddenY) * this.entryProgress(blob);
    const mix = 0.5 - 0.5 * Math.sin(this.cycle(colorSeconds) + seed);
    if (kind === 'pool') return [{ x, y, rx: r, ry: r, angle: 0, colors, mix }];

    const squash = wobble * Math.sin(this.cycle(wobbleSeconds) + seed);
    // Bubbles stretch into teardrops the faster they go.
    const stretch = kind === 'spawned' ? 1 + Math.min(Math.abs(blob.vy) / (13 * this.unit), bubbleStretch) : 1;
    const angle = seed + this.cycle(spinSeconds) * (seed > 50 ? 1 : -1);
    const orbit = angle + seed + this.cycle(lobeSeconds);
    const lobe = r * lobeSize * (1 + 0.24 * Math.sin(this.cycle(lobeSeconds * 0.55) + seed));
    return [
      { x, y, rx: r * (1 + squash), ry: r * (1 - squash) * stretch, angle, colors, mix },
      {
        x: x + Math.cos(orbit) * r * lobeDistance,
        y: y + Math.sin(orbit) * r * lobeDistance,
        rx: lobe, ry: lobe, angle: 0, colors, mix,
      },
    ];
  }
}
