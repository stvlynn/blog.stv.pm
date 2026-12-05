import type { HoverCardSource } from '@shared/lib';

/** The hover card for glossary terms (`[data-glossary]`): a copy of the term's entry from `definitions`. Tapping a term opens it too. */
export function explainTerm(definitions: HTMLElement): HoverCardSource {
  return {
    selector: '[data-glossary]',
    opensOnTap: true,
    render(term) {
      const entry = definitions.querySelector(`[data-definition="${CSS.escape(term.dataset.glossary!)}"]`);
      if (!entry) return null;
      const copy = entry.cloneNode(true) as HTMLElement;
      // The original keeps the id the term's description points at.
      copy.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
      return copy;
    },
  };
}
