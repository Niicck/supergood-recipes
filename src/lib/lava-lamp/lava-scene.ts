/**
 * Builds a lava lamp's SVG structure around the SVG's [data-lava-shape] elements: the shapes become a
 * clip path, filled with a gradient liquid, a glow, and two goo-filtered layers for blobs and bubbles.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
let sceneCount = 0;

export class LavaScene {
  /** Gradient stops per --lava-liquid-N pair; palettes can also set exact colors via --lava-stop-1…13. */
  static readonly STEPS_PER_PAIR = 4;

  readonly svg: SVGSVGElement;
  readonly width: number;
  readonly height: number;
  readonly id = `lava-${++sceneCount}`;
  readonly gradient: SVGLinearGradientElement;
  readonly blobLayer: SVGGElement;
  readonly bubbleLayer: SVGGElement;

  constructor(svg: SVGSVGElement) {
    this.svg = svg;
    const { width, height } = svg.viewBox.baseVal;
    this.width = width;
    this.height = height;

    const defs = this.create('defs');
    this.gradient = this.buildGradient();
    defs.append(this.gradient, this.buildClip(), this.buildGoo());

    const fill = this.create('g', { class: 'lava-fill', 'clip-path': `url(#${this.id}-clip)` });
    this.blobLayer = this.create('g', { class: 'lava-blobs', filter: `url(#${this.id}-goo)` });
    this.bubbleLayer = this.create('g', { class: 'lava-bubbles', filter: `url(#${this.id}-goo)` });
    fill.append(
      this.create('rect', { class: 'lava-liquid', width, height, fill: `url(#${this.id}-liquid)` }),
      this.create('ellipse', { class: 'lava-glow', cx: width / 2, cy: height * 0.45, rx: width * 0.45, ry: height * 0.5 }),
      this.blobLayer,
      this.bubbleLayer,
    );

    svg.append(defs, fill);
    svg.classList.add('lava-ready');
  }

  create<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, String(value));
    return el;
  }

  /** Stops mixed in oklch, so blends stay vivid instead of passing through RGB's gray midpoint. */
  private buildGradient() {
    const gradient = this.create('linearGradient', {
      id: `${this.id}-liquid`,
      class: 'lava-liquid-gradient',
      gradientUnits: 'userSpaceOnUse',
    });
    const colors = [1, 2, 3, 4].map(i => `var(--lava-liquid-${i})`);
    const steps = LavaScene.STEPS_PER_PAIR;
    const total = (colors.length - 1) * steps;
    for (let i = 0; i <= total; i++) {
      const pair = Math.min(Math.floor(i / steps), colors.length - 2);
      const amount = 100 - ((i - pair * steps) / steps) * 100;
      const mixed = `color-mix(in oklch, ${colors[pair]} ${amount}%, ${colors[pair + 1]})`;
      const stop = this.create('stop', { offset: i / total });
      stop.style.stopColor = `var(--lava-stop-${i + 1}, ${mixed})`;
      gradient.append(stop);
    }
    return gradient;
  }

  private buildClip() {
    const clip = this.create('clipPath', { id: `${this.id}-clip` });
    clip.append(...this.svg.querySelectorAll('[data-lava-shape]'));
    return clip;
  }

  /** Blur, then sharpen the alpha: nearby shapes melt into one blob. */
  private buildGoo() {
    const margin = this.width * 0.05;
    const filter = this.create('filter', {
      id: `${this.id}-goo`,
      filterUnits: 'userSpaceOnUse',
      x: -margin,
      y: -margin,
      width: this.width + margin * 2,
      height: this.height + margin * 2,
    });
    filter.append(
      this.create('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: this.width * 0.0075, result: 'blur' }),
      this.create('feColorMatrix', { in: 'blur', mode: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9' }),
    );
    return filter;
  }
}
