# Performance Engineering

Optimize real bottlenecks with evidence; avoid premature micro-optimization that adds complexity.

## Priority Areas

1. **Database & API**: eliminate N+1 queries, add pagination/limits, select only needed columns, index hot predicates, avoid synchronous blocking inside request loops.
2. **Network & Frontend**: avoid serial request waterfalls, debounce high-frequency input calls, lazy-load heavy routes/charts, set explicit image dimensions to prevent layout shift (CLS), compress/resize assets, avoid unnecessary client bundle dependencies.
3. **Rendering & State**: avoid expensive recomputation/re-renders on large lists, virtualize truly large tables, respect `prefers-reduced-motion`, clean up timers/listeners/subscriptions.
4. **Build & CI**: keep scripts fast, incremental, and bounded; cache dependencies safely.

## Rules

- Measure before and after any performance change (timings, bundle size, query count, Lighthouse/Core Web Vitals when available).
- Do not fabricate latency or speedup numbers.
- Never sacrifice security, validation, or correctness for speed.
