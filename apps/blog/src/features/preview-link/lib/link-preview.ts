import type { HoverCardSource } from '@shared/lib';

/** The hover card for external links that carry a preview: the site, the page's title and its description. */
export function linkPreview(template: HTMLTemplateElement): HoverCardSource {
  return {
    selector: 'a[data-preview-title], a[data-preview-text]',
    render(link) {
      const { previewTitle, previewText } = link.dataset;
      const fragment = template.content.cloneNode(true) as DocumentFragment;
      const card = fragment.querySelector<HTMLAnchorElement>('[data-card-link]')!;
      card.href = (link as HTMLAnchorElement).href;
      const icon = fragment.querySelector<HTMLImageElement>('[data-card-icon]')!;
      const favicon = link.querySelector<HTMLImageElement>('img.link-favicon');
      if (favicon) icon.src = favicon.src;
      else icon.hidden = true;
      fragment.querySelector('[data-card-host]')!.textContent = new URL(card.href).hostname.replace(/^www\./, '');
      fill(fragment.querySelector<HTMLElement>('[data-card-title]')!, previewTitle);
      fill(fragment.querySelector<HTMLElement>('[data-card-text]')!, previewText);
      return fragment;
    },
  };
}

function fill(element: HTMLElement, text: string | undefined) {
  if (text) element.textContent = text;
  else element.hidden = true;
}
