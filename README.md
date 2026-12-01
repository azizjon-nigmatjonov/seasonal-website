# seasonal-website

Next.js 16, TypeScript, TanStack Query, use-intl. Phone layout is the base; `min-width` rules extend it at 640 and 1000 px.

- `src/app/[lang]` pages. Uzbek has no prefix, `/ru` and `/en` do.
- `src/components` views, `src/styles/sign.module.css` the Signpost design, `src/app/globals.css` colours.
- `src/lib/i18n/messages` all texts. The three files are type-checked against each other.
- `src/app/designs`, `src/designs` the three previews. Delete both when the design is final.

The browser calls `/api`, which `src/proxy.ts` passes to the gateway (`BACKEND_URL`, and `EDGE_TOKEN` in production). On Vercel set those two and `NEXT_PUBLIC_SITE_URL`. `pnpm dev`, `pnpm typecheck`, `pnpm lint`, `pnpm build && pnpm start`.
