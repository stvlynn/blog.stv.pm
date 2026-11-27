/**
 * Renders ```mermaid blocks on the client, themed from the current Sunbeam
 * tokens, and re-renders them when the theme changes.
 */
let sequence = 0;

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function renderMermaid(root: ParentNode): () => void {
  const blocks = [...root.querySelectorAll<HTMLPreElement>('pre:has(> code.language-mermaid)')];
  if (blocks.length === 0) return () => {};
  for (const pre of blocks) pre.dataset.source ??= pre.querySelector('code')!.textContent ?? '';

  const render = async () => {
    const { default: mermaid } = await import('mermaid');
    const dark = document.documentElement.classList.contains('dark');
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: token('--font-stack-sans'),
      themeVariables: {
        darkMode: dark,
        background: 'transparent',
        primaryColor: token('--card'),
        primaryTextColor: token('--foreground'),
        primaryBorderColor: token('--border'),
        secondaryColor: token('--secondary'),
        tertiaryColor: token('--muted'),
        lineColor: token('--faint'),
        textColor: token('--foreground'),
        fontSize: '14px',
      },
    });
    for (const pre of blocks) {
      const { svg } = await mermaid.render(`mermaid-${sequence++}`, pre.dataset.source!);
      pre.dataset.mermaid = '';
      pre.querySelector('svg')?.remove();
      pre.insertAdjacentHTML('beforeend', svg);
    }
  };

  render();
  const observer = new MutationObserver(render);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}
