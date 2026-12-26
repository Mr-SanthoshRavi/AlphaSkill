# UI/UX & Responsive Improvement Guide

**Purpose:** Improve layout, states, accessibility, and mobile responsiveness while preserving existing design tokens.

## Prerequisites

- HTML, CSS, JSX/TSX, Vue, or Svelte source files

## Steps

1. Inventory existing `:root` custom properties, palette, spacing, and typography before editing.
2. Run static checks: `node scripts/responsive-audit/check.mjs --target .`.
3. Fix missing viewport meta tags, zoom blocks, fixed wide widths, `100vh` traps, missing `alt`, invisible text, and WCAG AA contrast (`< 4.5:1`).
4. When Playwright or headless Chrome is available, render at `320px`, `375px`, `430px`, `768px`, `1024px`, and `1440px` and confirm `0px` horizontal overflow.

## Expected Output

`responsive-audit` reports `PASS`; live rendering is reported separately (`PASS` if actually rendered, `NOT_VERIFIED` if no browser tool is installed).

## Troubleshooting

Never suppress `A11Y-LOW-CONTRAST` findings by hiding text or removing labels — adjust real color tokens instead.

## Related Documentation

- [Compatibility Matrix](../troubleshooting/compatibility.md)
