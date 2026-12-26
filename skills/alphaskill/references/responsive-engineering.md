# Responsive Engineering

Mobile experience must be intentionally designed for thumb reach, legibility, and reflow—never merely shrunk desktop UI.

## Required Verification Viewports

| Viewport | Class | Primary Checks |
| :--- | :--- | :--- |
| `320px` | Compact mobile | Zero horizontal scroll, wrapped nav/headings, legible text, full-width CTAs |
| `375px` | Standard mobile | Touch targets `>= 44x44px`, stacked forms/cards, no clipped modals |
| `430px` | Large mobile | Comfortable gutters, image aspect ratios, sticky bar clearance |
| `768px` | Tablet portrait | 2-column grids where natural, adaptive sidebar/drawer, readable line length |
| `1024px` | Small desktop / tablet landscape | Nav fits on one line, balanced table density, charts fit container |
| `1440px` | Standard desktop | Max-width container discipline, balanced whitespace, no stretched text lines |

## Implementation Rules

- Prefer fluid layouts (`grid`, `flex`, `minmax()`, `clamp()`, `%`, `rem`) over fixed pixel widths (`width: 1200px`).
- Set `<meta name="viewport" content="width=device-width, initial-scale=1.0">` on every HTML document (never disable pinch-zoom with `user-scalable=no`).
- Use responsive images (`max-width: 100%; height: auto`, explicit `width`/`height` or `aspect-ratio` to prevent CLS).
- Wrap wide data tables in `overflow-x: auto` containers or switch to card layout on small viewports.
- Avoid `100vh` traps on mobile browsers; prefer `min-height: 100dvh` with graceful fallback.
- Respect `prefers-reduced-motion: reduce`.

## Verification

1. Run static checks:
   ```bash
   node scripts/responsive-audit/check.mjs --target .
   ```
2. When a browser tool (Playwright, Chrome DevTools MCP, or Craft Anything) is available, render all 6 viewports above, verify `document.documentElement.scrollWidth <= window.innerWidth`, check overlapping/clipped text, and inspect screenshots.
3. If no browser runtime is installed, report visual rendering as `NOT_VERIFIED` and cite what static checks passed.
