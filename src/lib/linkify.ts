function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Tokenizing linkifier — plain text is HTML-escaped, URLs become anchors.
// Supports [label](url) markdown links and bare https?:// URLs.
export function linkify(text: string): string {
  const patterns: { re: RegExp; render: (m: RegExpMatchArray) => string }[] = [
    {
      re: /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/,
      render: m =>
        `<a href="${escHtml(m[2])}" target="_blank" rel="noopener noreferrer">${escHtml(m[1])}</a>`,
    },
    {
      re: /https?:\/\/[^\s<>"]+/,
      render: m =>
        `<a href="${escHtml(m[0])}" target="_blank" rel="noopener noreferrer">${escHtml(m[0])}</a>`,
    },
  ];

  const out: string[] = [];
  let rest = text;

  while (rest.length > 0) {
    let earliest = { index: Infinity, length: 0, html: '' };

    for (const { re, render } of patterns) {
      const match = rest.match(re);
      if (match?.index !== undefined && match.index < earliest.index) {
        earliest = { index: match.index, length: match[0].length, html: render(match) };
      }
    }

    if (earliest.index === Infinity) {
      out.push(escHtml(rest));
      break;
    }

    if (earliest.index > 0) out.push(escHtml(rest.slice(0, earliest.index)));
    out.push(earliest.html);
    rest = rest.slice(earliest.index + earliest.length);
  }

  return out.join('');
}

// Renders a story string as HTML paragraphs with linkified text.
// Double newlines → paragraph breaks. Single newlines → <br>.
export function renderStory(story: string): string {
  return story
    .split(/\n\n+/)
    .filter(p => p.trim())
    .map(p => `<p>${p.split('\n').map(linkify).join('<br>')}</p>`)
    .join('');
}
