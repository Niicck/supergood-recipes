// Usage: npm run build-title [-- --word WELCOME --cut 0.5 --stretch 2.6 --mobile-stretch 5.6]
// Traces the home page title from the Danfo font into SVG outlines, with the bottom of the letters
// stretched, and writes them to src/generated/welcome-title.json for the WelcomeTitle component.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import opentype from 'opentype.js';

const { values: args } = parseArgs({
  options: {
    word: { type: 'string', default: 'WELCOME' },
    cut: { type: 'string', default: '0.5' }, // fraction of letter height, from the top, where the stretch starts
    stretch: { type: 'string', default: '2.6' },
    'mobile-stretch': { type: 'string', default: '5.6' },
  },
});

const FONT_FILE = 'node_modules/@fontsource/danfo/files/danfo-latin-400-normal.woff';
const OUT_FILE = 'src/generated/welcome-title.json';
const SIZE = 100;
const PAD = 2;

const font = opentype.parse(readFileSync(FONT_FILE).buffer);

/** Outline of the word with everything below the cut line stretched downward by `stretch`. */
function buildVariant(stretch) {
  const path = font.getPath(args.word, 0, 0, SIZE);
  const { x1, y1, x2, y2 } = path.getBoundingBox();
  const cutY = y1 + (y2 - y1) * Number(args.cut);
  const stretchY = y => (y > cutY ? cutY + (y - cutY) * stretch : y);

  for (const cmd of path.commands) {
    for (const key of ['y', 'y1', 'y2']) if (key in cmd) cmd[key] = stretchY(cmd[key]) - y1 + PAD;
    for (const key of ['x', 'x1', 'x2']) if (key in cmd) cmd[key] = cmd[key] - x1 + PAD;
  }

  const width = x2 - x1 + PAD * 2;
  const height = stretchY(y2) - y1 + PAD * 2;
  return {
    stretch,
    viewBox: [0, 0, round(width), round(height)],
    cutY: round(cutY - y1 + PAD),
    d: path.toPathData(2),
  };
}

const round = n => Math.round(n * 100) / 100;

const output = {
  word: args.word,
  cut: Number(args.cut),
  variants: {
    desktop: buildVariant(Number(args.stretch)),
    mobile: buildVariant(Number(args['mobile-stretch'])),
  },
};

mkdirSync('src/generated', { recursive: true });
writeFileSync(OUT_FILE, JSON.stringify(output, null, 2) + '\n');
console.log(`Wrote ${OUT_FILE}: "${args.word}", cut ${args.cut}, stretch ${args.stretch} / mobile ${args['mobile-stretch']}`);
