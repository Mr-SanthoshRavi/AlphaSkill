# Frontend Engineering

Build maintainable, resilient client-side code aligned with the repository's framework and conventions.

## Checklist

- **State & data flow**: keep server state, UI state, and derived values distinct; avoid duplicate sources of truth or stale closures.
- **Forms & validation**: mirror server-side constraints for fast UX, show field-level accessible errors (`aria-invalid`, `aria-describedby`), prevent double submission while pending, and never trust client-side validation alone.
- **API integration**: centralize API calls, handle network errors, timeouts, abort signals on unmount, 401/403 redirects, and empty payloads gracefully.
- **Security**: avoid dangerous HTML injection (`dangerouslySetInnerHTML`, `innerHTML`, `v-html`) unless strictly sanitized with a vetted sanitizer; never store sensitive tokens in `localStorage` if httpOnly cookies are used by the app; never hardcode server secrets in client bundles (`VITE_`, `NEXT_PUBLIC_`, etc. are public!).
- **Components**: decompose cleanly when responsibility grows; keep props typed and narrow; reuse existing project UI primitives.
- **Error boundaries & resilience**: surface actionable error UI instead of blank screens or swallowed console-only failures.
- **SSR/Hydration**: avoid browser-only globals during initial render (`window`, `document`, `Date.now()` mismatches) in SSR frameworks.
