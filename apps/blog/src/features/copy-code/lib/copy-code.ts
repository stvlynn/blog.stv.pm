const COPY_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
const DONE_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const RESET_AFTER_MS = 1600;

/** Adds a copy button to every highlighted code block under `root`. */
export function addCopyButtons(root: ParentNode, labels: { copy: string; copied: string }): void {
  for (const pre of root.querySelectorAll<HTMLPreElement>('pre.astro-code')) {
    if (pre.parentElement?.classList.contains('code-block')) continue;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    pre.replaceWith(wrapper);
    wrapper.append(pre);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy material-face';
    button.ariaLabel = labels.copy;
    button.title = labels.copy;
    button.innerHTML = COPY_ICON;
    let timer: number | undefined;
    button.addEventListener('click', async () => {
      await navigator.clipboard.writeText(pre.querySelector('code')?.innerText ?? pre.innerText);
      button.innerHTML = DONE_ICON;
      button.ariaLabel = labels.copied;
      button.dataset.copied = '';
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        button.innerHTML = COPY_ICON;
        button.ariaLabel = labels.copy;
        delete button.dataset.copied;
      }, RESET_AFTER_MS);
    });
    wrapper.append(button);
  }
}
