# Workflow: UI/UX & Responsive Improvement

Use when building, fixing, or auditing interfaces, design systems, accessibility, or responsive layouts.

## Steps

1. **Understand**: Determine whether the user wants a targeted polish (preserve design system) or an explicit redesign, plus any supplied reference URL/image.
2. **Investigate**: Inventory existing design tokens, palette, typography, spacing, components, icons, breakpoints, and existing HTML/CSS files (`references/uiux-engineering.md`).
3. **Reference Inspection** (if external reference supplied): Inspect visible layout, hierarchy, contrast, and responsive cues first; cache metadata (`source`, `date`, `license`) under `.alphaskill/references/<slug>/`. Use Craft Anything only if installed and warranted.
4. **Plan**: List exact components/styles to adjust and verify contrast ratios (`>= 4.5:1` normal text, `>= 3:1` large text/UI) and all interactive states.
5. **Implement**:
   - Reuse existing tokens and primitives; eliminate random colors and invisible text.
   - Support all 6 viewports (`320px`, `375px`, `430px`, `768px`, `1024px`, `1440px`) using fluid layouts (`references/responsive-engineering.md`).
   - Add semantic HTML, focus-visible styles, labels, `alt` text, and `prefers-reduced-motion`.
   - Preserve all existing click/form/routing behaviors.
6. **Verify**:
   - Run `node scripts/responsive-audit/check.mjs --target .`.
   - Run browser rendering checks (Playwright / Chrome DevTools MCP) when available across all 6 viewports. If unavailable, explicitly report visual rendering as `NOT_VERIFIED`.
7. **Repair**: Fix layout overflows, contrast failures, clipped elements, or broken interactions (max 3 rounds).
8. **Complete**: Report tokens preserved, accessibility/contrast checks, viewports verified vs `NOT_VERIFIED`, and status.
