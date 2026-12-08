// Wraps each h2 and the content under it in <section data-section="<heading>"> so pages can lay sections out.

function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(textOf).join('');
}

export default function rehypeRecipeSections() {
  return tree => {
    const children = [];
    let current = null;
    for (const node of tree.children) {
      if (node.type === 'element' && node.tagName === 'h2') {
        const name = textOf(node).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
        current = {
          type: 'element',
          tagName: 'section',
          properties: { className: ['recipe-section'], dataSection: name },
          children: [],
        };
        children.push(current);
      }
      (current ? current.children : children).push(node);
    }
    tree.children = children;
  };
}
