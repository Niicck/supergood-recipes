/**
 * Paints a lava lamp with WebGL, on a canvas laid over the SVG. The SVG's [data-lava-shape]
 * elements become a stencil; the shader fills it with the liquid gradient, glow, blobs and bubbles.
 */
import type { LavaLampOptions } from './lava-settings';

/** An ellipse in viewBox units, colored `mix` of the way from one --lava-blob-N to another. */
export interface LavaShape {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** Radians. */
  angle: number;
  colors: [from: number, to: number];
  mix: number;
}

export interface LavaFrame {
  /** Liquid gradient line: x1, y1, x2, y2. */
  axis: [number, number, number, number];
  blobs: LavaShape[];
  /** Drawn above the blobs, and only melt into each other. */
  bubbles: LavaShape[];
}

type Rgb = [number, number, number];

const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform highp sampler2D uStencil;
uniform highp sampler2D uShapes; // one row per shape: [x y rx ry] [cos sin - -] [r g b -]
uniform int uBlobCount;          // rows below this are blobs; the rest are bubbles
uniform int uShapeCount;
uniform vec2 uPixels;
uniform vec2 uView;
uniform vec4 uAxis;
uniform vec3 uStops[13];
uniform vec3 uGlowColor;
uniform float uGlow;
uniform float uGlowBlur;
uniform float uGoo;
uniform float uGooSharpness;
out vec4 outColor;

// Roughly the signed distance to an ellipse centered on the origin.
float ellipse(vec2 p, vec2 r) {
  p += 1e-3; // avoids 0/0 at the center
  float k = length(p / r);
  return k * (k - 1.0) / length(p / (r * r));
}

// How covered a point is, at distance d from a blurred edge.
float soften(float d, float blur) {
  return 1.0 / (1.0 + exp(clamp(1.7 * d / blur, -20.0, 20.0)));
}

// Stacks blurred shapes, then sharpens the result so neighbors melt together.
vec4 goo(vec2 p, int from, int to) {
  vec4 sum = vec4(0.0);
  for (int i = from; i < to; i++) {
    vec4 shape = texelFetch(uShapes, ivec2(0, i), 0);
    vec2 q = p - shape.xy;
    float reach = max(shape.z, shape.w) + uGoo * 4.0;
    if (dot(q, q) > reach * reach) continue;
    vec2 turn = texelFetch(uShapes, ivec2(1, i), 0).xy;
    q = vec2(q.x * turn.x + q.y * turn.y, q.y * turn.x - q.x * turn.y);
    float a = soften(ellipse(q, shape.zw), uGoo);
    sum = vec4(texelFetch(uShapes, ivec2(2, i), 0).rgb * a, a) + sum * (1.0 - a);
  }
  return vec4(sum.rgb / max(sum.a, 1e-4), clamp((sum.a - 0.45) * uGooSharpness, 0.0, 1.0));
}

vec3 liquid(vec2 p) {
  vec2 axis = uAxis.zw - uAxis.xy;
  float t = clamp(dot(p - uAxis.xy, axis) / dot(axis, axis), 0.0, 1.0) * 12.0;
  int stop = min(int(t), 11);
  return mix(uStops[stop], uStops[stop + 1], t - float(stop));
}

void main() {
  ivec2 pixel = ivec2(gl_FragCoord.x, uPixels.y - gl_FragCoord.y);
  float stencil = texelFetch(uStencil, pixel, 0).a;
  if (stencil == 0.0) { outColor = vec4(0.0); return; }
  vec2 p = (vec2(pixel) + 0.5) / uPixels * uView;

  vec3 color = liquid(p);
  float glow = soften(ellipse(p - uView * vec2(0.5, 0.45), uView * vec2(0.45, 0.5)), uGlowBlur);
  color = mix(color, uGlowColor, uGlow * glow);
  vec4 blobs = goo(p, 0, uBlobCount);
  color = mix(color, blobs.rgb, blobs.a);
  vec4 bubbles = goo(p, uBlobCount, uShapeCount);
  color = mix(color, bubbles.rgb, bubbles.a);
  outColor = vec4(color * stencil, stencil);
}`;

const GRADIENT_STOPS = 13;
const FLOATS_PER_SHAPE = 12;
const BLOB_COLORS = 4;
/** Blends are precomputed in this many steps, then interpolated. */
const MIX_STEPS = 16;

export class LavaRenderer {
  readonly canvas: HTMLCanvasElement;
  private program!: WebGLProgram;
  private stencil!: WebGLTexture;
  private shapes!: WebGLTexture;
  private readonly uniforms = new Map<string, WebGLUniformLocation | null>();
  private stops: Rgb[] = [];
  private glowColor: Rgb = [0, 0, 0];
  /** Keyed "from-to": the steps from one blob color to another. */
  private readonly mixes = new Map<string, Rgb[]>();

  /** Undefined when the browser can't do WebGL 2; the SVG then just shows its still shapes. */
  static create(svg: SVGSVGElement, options: LavaLampOptions, onChange: () => void): LavaRenderer | undefined {
    const gl = document.createElement('canvas').getContext('webgl2', { antialias: false, depth: false });
    return gl ? new LavaRenderer(svg, options, gl, onChange) : undefined;
  }

  /** onChange runs when the canvas was resized or restored and needs a new frame. */
  private constructor(
    private readonly svg: SVGSVGElement,
    private readonly options: LavaLampOptions,
    private readonly gl: WebGL2RenderingContext,
    onChange: () => void,
  ) {
    this.canvas = gl.canvas as HTMLCanvasElement;
    this.canvas.className = 'lava-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.setUp();
    this.readColors();
    this.mount();

    new ResizeObserver(() => { this.resize(); onChange(); }).observe(svg);
    // Browsers can take the graphics context away, for example after sleep.
    this.canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      svg.classList.remove('lava-ready');
      this.canvas.hidden = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.setUp();
      svg.classList.add('lava-ready');
      this.resize();
      onChange();
    });
  }

  draw({ axis, blobs, bubbles }: LavaFrame) {
    const { gl, canvas, options } = this;
    if (canvas.hidden || gl.isContextLost()) return;
    const { width, height } = this.svg.viewBox.baseVal;
    const unit = width / 100;
    this.uploadShapes([...blobs, ...bubbles]);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1i(this.uniform('uBlobCount'), blobs.length);
    gl.uniform1i(this.uniform('uShapeCount'), blobs.length + bubbles.length);
    gl.uniform2f(this.uniform('uPixels'), canvas.width, canvas.height);
    gl.uniform2f(this.uniform('uView'), width, height);
    gl.uniform4fv(this.uniform('uAxis'), axis);
    gl.uniform3fv(this.uniform('uStops'), this.stops.flat());
    gl.uniform3fv(this.uniform('uGlowColor'), this.glowColor);
    gl.uniform1f(this.uniform('uGlow'), options.glow);
    gl.uniform1f(this.uniform('uGlowBlur'), Math.max(options.glowBlur, 0.01) * unit);
    gl.uniform1f(this.uniform('uGoo'), Math.max(options.goo, 0.01) * unit);
    gl.uniform1f(this.uniform('uGooSharpness'), options.gooSharpness);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** The browser resolves var() and color-mix(); a 2D canvas turns the results into RGB. */
  readColors() {
    // Without color-mix(), blends jump from one color to the other halfway.
    const canMix = CSS.supports('color', 'color-mix(in oklch, red, blue)');
    const blend = (from: string, to: string, amount: number) =>
      canMix ? `color-mix(in oklch, ${from} ${100 - amount * 100}%, ${to})` : amount < 0.5 ? from : to;

    const stops = Array.from({ length: GRADIENT_STOPS }, (_, i) => {
      const position = (i / (GRADIENT_STOPS - 1)) * 3;
      const pair = Math.min(Math.floor(position), 2);
      return `var(--lava-stop-${i + 1}, ${blend(`var(--lava-liquid-${pair + 1})`, `var(--lava-liquid-${pair + 2})`, position - pair)})`;
    });
    const pairs = Array.from({ length: BLOB_COLORS }, (_, i) => [i + 1, ((i + 1) % BLOB_COLORS) + 1]);
    const mixes = pairs.flatMap(([from, to]) => Array.from({ length: MIX_STEPS + 1 }, (_, step) =>
      blend(`var(--lava-blob-${from})`, `var(--lava-blob-${to})`, step / MIX_STEPS)));

    const colors = this.resolveColors(['var(--lava-glow)', ...stops, ...mixes]);
    [this.glowColor] = colors.splice(0, 1);
    this.stops = colors.splice(0, GRADIENT_STOPS);
    for (const [from, to] of pairs) this.mixes.set(`${from}-${to}`, colors.splice(0, MIX_STEPS + 1));
  }

  private resolveColors(colors: string[]): Rgb[] {
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    this.svg.append(probe);
    const context = Object.assign(document.createElement('canvas'), { width: colors.length, height: 1 }).getContext('2d')!;
    colors.forEach((color, i) => {
      probe.style.color = color;
      context.fillStyle = getComputedStyle(probe).color;
      context.fillRect(i, 0, 1, 1);
    });
    probe.remove();
    const { data } = context.getImageData(0, 0, colors.length, 1);
    return colors.map((_, i) => [data[i * 4] / 255, data[i * 4 + 1] / 255, data[i * 4 + 2] / 255]);
  }

  private shapeColor({ colors: [from, to], mix }: LavaShape): Rgb {
    if (from === to) return this.mixes.get(`${from}-${(from % BLOB_COLORS) + 1}`)![0];
    const steps = this.mixes.get(`${from}-${to}`)!;
    const position = mix * MIX_STEPS;
    const [a, b] = [steps[Math.floor(position)], steps[Math.ceil(position)]];
    return a.map((value, i) => value + (b[i] - value) * (position % 1)) as Rgb;
  }

  private mount() {
    const parent = this.svg.parentElement!;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    this.svg.after(this.canvas);
    this.svg.classList.add('lava-ready');
    this.resize();
  }

  /** Lines the canvas up with the SVG and redraws the stencil at that size. */
  private resize() {
    const { canvas, svg, gl } = this;
    const box = svg.getBoundingClientRect();
    canvas.hidden = !box.width || !box.height || gl.isContextLost();
    if (canvas.hidden) return;

    Object.assign(canvas.style, { left: '0', top: '0', width: `${box.width}px`, height: `${box.height}px` });
    const origin = canvas.getBoundingClientRect();
    Object.assign(canvas.style, { left: `${box.left - origin.left}px`, top: `${box.top - origin.top}px` });

    const ratio = Math.min(devicePixelRatio, this.options.maxPixelRatio);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    this.uploadStencil();
  }

  private uploadStencil() {
    const { gl, canvas, svg } = this;
    const { width, height } = svg.viewBox.baseVal;
    const picture = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height });
    const context = picture.getContext('2d')!;
    context.scale(canvas.width / width, canvas.height / height);
    for (const path of svg.querySelectorAll('path[data-lava-shape]')) context.fill(new Path2D(path.getAttribute('d')!));
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.stencil);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  }

  private uploadShapes(shapes: LavaShape[]) {
    const { gl } = this;
    // At least one row, since a texture can't be empty.
    const rows = new Float32Array(Math.max(shapes.length, 1) * FLOATS_PER_SHAPE);
    shapes.forEach((shape, i) => {
      const { x, y, rx, ry, angle } = shape;
      rows.set([x, y, rx, ry, Math.cos(angle), Math.sin(angle), 0, 0, ...this.shapeColor(shape), 0], i * FLOATS_PER_SHAPE);
    });
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.shapes);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 3, rows.length / FLOATS_PER_SHAPE, 0, gl.RGBA, gl.FLOAT, rows);
  }

  private setUp() {
    const { gl } = this;
    this.uniforms.clear();
    this.program = this.buildProgram();
    this.stencil = this.buildTexture(gl.TEXTURE0);
    this.shapes = this.buildTexture(gl.TEXTURE1);
    gl.useProgram(this.program);
    gl.uniform1i(this.uniform('uStencil'), 0);
    gl.uniform1i(this.uniform('uShapes'), 1);
  }

  private buildProgram() {
    const { gl } = this;
    const program = gl.createProgram();
    const sources = [[gl.VERTEX_SHADER, VERTEX_SHADER], [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]] as const;
    for (const [type, source] of sources) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      const failed = !gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost();
      if (failed) throw new Error(`Lava shader: ${gl.getShaderInfoLog(shader)}`);
    }
    gl.linkProgram(program);
    return program;
  }

  private buildTexture(unit: number) {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  private uniform(name: string) {
    if (!this.uniforms.has(name)) this.uniforms.set(name, this.gl.getUniformLocation(this.program, name));
    return this.uniforms.get(name)!;
  }
}
