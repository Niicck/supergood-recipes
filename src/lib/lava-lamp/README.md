# lava-lamp

Fills any SVG shape with an animated, interactive lava lamp: a swaying gradient liquid, gooey
blobs that drift up and down, and bubbles spawned by clicking or dragging.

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

Any shape element works as `[data-lava-shape]` (path, text, rect, use…); they become the clip path.
Sizes and speeds scale with the viewBox width.

## Options

`ambientCount`, `maxBubbles`, `interactive`, `startDelay`, `easeIn`, `entry`, `entrySpread`
(times in ms). Defaults are in `LavaLamp.DEFAULTS`.

## Styling

Set these custom properties anywhere up the tree; defaults are in `lava-lamp.css`.

| Property | |
| --- | --- |
| `--lava-liquid-1` … `-4` | Liquid gradient colors, blended in oklch |
| `--lava-stop-1` … `-13` | Exact gradient stops, overriding the blend |
| `--lava-angle` | Gradient direction, as in `linear-gradient()` |
| `--lava-blob-1` … `-4` | Blob colors; blobs drift between neighbors |
| `--lava-glow` | Soft light behind the blobs |

After changing `--lava-angle` somewhere other than `<html>` or `<body>` attributes, call `lamp.refresh()`.

Generated classes: `.lava-fill`, `.lava-liquid`, `.lava-glow`, `.lava-blobs`, `.lava-bubbles`, and
`.lava-blob` with `--pool`, `--ambient` or `--spawned`.

## API

`LavaLamp.for(svg)` returns the running lamp. On it: `spawn(x, y, { r, color, direction })`,
`remove(blob)`, `toSvgPoint(clientX, clientY)`, `refresh()`, and `blobs`.
