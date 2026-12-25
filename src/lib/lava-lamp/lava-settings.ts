/**
 * Every knob on the lava lamp. Colors and the gradient angle are CSS instead; see lava-lamp.css.
 * Sizes and distances are percentages of the lamp's width. [low, high] picks at random per blob.
 */
export const LAVA_DEFAULTS = {
  /**
   * Most frames drawn per second; 0 draws as many as the screen allows, usually 60. The blobs are slow
   * enough that 30 looks about the same for roughly half the work; see Performance in the README.
   */
  fps: 30,
  /** Sharpness on high-density screens; lower is cheaper and blurrier. */
  maxPixelRatio: 2,

  // ── Opening ──
  /** ms the lamp stays still and empty after loading, then ms it takes to reach full speed. */
  startDelay: 2000,
  easeIn: 2500,
  /** ms each big blob takes to slide in, and ms their entrances are spread across. */
  entry: 12000,
  entrySpread: 8000,

  // ── Big blobs ──
  ambientCount: 5,
  /** Radius. */
  blobSize: [13, 21.5] as Range,
  /** Seconds to drift from one edge to the other and back; higher is slower. */
  blobTrip: [32, 50] as Range,

  // ── Bubbles from clicks and drags ──
  interactive: true,
  maxBubbles: 40,
  /** Radius. */
  bubbleSize: [2.8, 4.7] as Range,
  /** Starting speed, and how much speed is gained each second. */
  bubbleSpeed: [0.13, 0.26] as Range,
  bubbleAcceleration: 0.43,
  /** Side-to-side drift per second. */
  bubbleSway: 0.43,
  /** Longest a fast bubble stretches; 0.35 is 35% taller. */
  bubbleStretch: 0.35,
  /** ms between bubbles while dragging. */
  dragInterval: 70,

  // ── Blob and bubble shape ──
  /** How far they squash and stretch, and seconds per squash. */
  wobble: 0.14,
  wobbleSeconds: 21,
  /** Seconds per full turn. */
  spinSeconds: 144,
  /** The bump that makes them lumpy: its size and distance from the center, relative to the blob. */
  lobeSize: 0.5,
  lobeDistance: 0.7,
  /** Seconds for the bump to circle the blob. */
  lobeSeconds: 52,
  /** How readily neighbors melt together, and how crisp their edges are. */
  goo: 0.75,
  gooSharpness: 20,

  // ── Lava resting at the edges ──
  /** How far it reaches in from the bottom and top. */
  poolBottom: 1.9,
  poolTop: 0.65,

  // ── Color and light ──
  /** Seconds for a blob to shift to its second color and back. */
  colorSeconds: 90,
  /** Degrees the background gradient rocks, how far it slides, and seconds per cycle of each. */
  gradientSway: 8.6,
  gradientSwaySeconds: 250,
  gradientSlide: 8,
  gradientSlideSeconds: 345,
  /** Strength (0 to 1) and softness of the light behind the blobs. */
  glow: 0.18,
  glowBlur: 2.6,
};

export type Range = [low: number, high: number];
export type LavaLampOptions = typeof LAVA_DEFAULTS;
