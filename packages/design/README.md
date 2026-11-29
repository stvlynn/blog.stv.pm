# @stv/design

The design both sites share. Import it right after Tailwind:

```css
@import "tailwindcss";
@import "@stv/design/styles.css";
```

- `src/navy-ink.css` — every color, light and dark.
- `src/sunbeam/` — vendored from AstraFoundry/design (MIT): font stacks, Tailwind mapping, materials, document defaults.
- `src/foundation.css` — fonts, radii, motion, typographic defaults, shared utilities.
- `src/styles.css` — the entry.

What goes where, and the rules: [`docs/frontend/design-system.md`](../../docs/frontend/design-system.md).
