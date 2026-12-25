# lava-lamp

Fills any SVG shape with an animated, interactive lava lamp: a swaying gradient liquid, gooey
blobs that drift up and down, and bubbles spawned by clicking or dragging. It's painted with WebGL on a
canvas laid over the SVG, so it's light on the CPU. Browsers without WebGL 2 show the still shape.

## Use

```html
<svg viewBox="0 0 465 135" data-lava-lamp>
  <path data-lava-shape d="…" />
</svg>
```

```ts
import { LavaLamp } from './lava-lamp'; // also brings in lava-lamp.css

LavaLamp.mountAll();                        // every svg[data-lava-lamp]
new LavaLamp(svg, { ambientCount: 3 });     // or one, with options
```

Shapes must be `<path>` elements; together they become the stencil. Sizes and speeds scale with the
viewBox width.

## Settings

Every setting, with its default and what it does, is in `lava-settings.ts`: frame rate, blob and
bubble sizes and speeds, wobble, goo, glow, gradient sway and entrance timing. Edit it there for every
lamp, or pass options for one. To try values live, from a script with access to the lamp:

```ts
LavaLamp.for(svg).options.fps = 60;
```

## Performance

Rough CPU use of Firefox's graphics process, where 100% is one core (2019 Intel MacBook Pro, Retina,
lamp 1035px wide, measured on the prototype of this renderer):

| `fps` | CPU |
| --- | --- |
| `0` (60 on this screen) | 12-15% |
| `30` (default) | 6-9% |

The lamp only runs while it's on screen in a visible tab, even if another window has focus. Otherwise it
draws nothing, and picks up where it left off. If CSS hides the SVG, WebGL never starts.

## Styling

Set these custom properties anywhere up the tree; defaults are in `lava-lamp.css`.

| Property | |
| --- | --- |
| `--lava-liquid-1` … `-4` | Liquid gradient colors, blended in oklch |
| `--lava-stop-1` … `-13` | Exact gradient stops, overriding the blend |
| `--lava-angle` | Gradient direction, as in `linear-gradient()` |
| `--lava-blob-1` … `-4` | Blob colors; blobs drift between neighbors |
| `--lava-glow` | Soft light behind the blobs |

After changing any of these somewhere other than `<html>` or `<body>` attributes, call `lamp.refresh()`.

The SVG gets `.lava-ready` once the lamp is running; the canvas is `.lava-canvas`.

## Files

- `lava-settings.ts`: the settings
- `lava-lamp.ts`: moves the blobs and handles presses
- `lava-renderer.ts`: paints them, including the shader

## API

`LavaLamp.for(svg)` returns the running lamp. On it: `spawn(x, y, { r, color, direction })`,
`remove(blob)`, `toSvgPoint(clientX, clientY)`, `refresh()`, and `blobs`.
