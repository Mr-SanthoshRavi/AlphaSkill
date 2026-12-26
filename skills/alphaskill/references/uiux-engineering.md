# UI/UX Engineering

Preserve the project's established visual language unless a redesign is explicitly requested. Ship accessible, deliberate, state-complete interfaces.

## Pre-Edit Audit

Inspect existing:
- Design tokens / CSS custom properties (`:root`, Tailwind theme, theme config).
- Color palette (surfaces, borders, text hierarchy, primary/semantic accents).
- Typography scale, font families, weights, line heights, letter spacing.
- Spacing scale, radii, shadows, elevation, container widths.
- Reusable UI primitives (buttons, inputs, selects, cards, tables, modals, toasts).
- Icon library and asset licenses.

## Mandatory Quality Rules

1. **No random colors.** Pull from existing tokens; justify any new semantic token.
2. **Verify contrast (WCAG 2.1 AA minimum).**
   - Normal text: `>= 4.5:1` contrast ratio against its real background.
   - Large text (`>= 18pt` / `24px`, or bold `>= 14pt` / `18.66px`) & UI boundaries/icons: `>= 3.0:1`.
   - Never leave invisible, transparent, or low-opacity placeholder/label text.
3. **Complete interaction states.** Every interactive element and async view handles: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `empty`, and `error`.
4. **Clear hierarchy & restraint.** Avoid visual clutter, nested borders, oversized shadows, decorative noise, or inconsistent component radii/heights.
5. **Keyboard & screen-reader basics.** Semantic HTML (`button`, `a`, `nav`, `main`, `label`), visible focus rings, `aria-label` on icon-only controls, proper heading order (`h1` -> `h2` -> `h3`), `alt` text on informative images.
6. **Preserve functional interactions.** Never break existing click handlers, form submissions, keyboard shortcuts, or routing while restyling.

## Design Reference Caching

When given an external design/site reference:
- Inspect the reference **before** writing components.
- Store sanitized observation notes under `.alphaskill/references/<slug>/` with `source`, `captured_at`, `version`, and `license` metadata.
- Do **not** copy copyrighted images, brand logos, fonts, or proprietary copy without permission/license.
