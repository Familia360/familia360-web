# familia360-web

Frontend application for Familia360.

## Development

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.
Run `npm run typecheck` to check TypeScript types without building.

## Source layout

- `src/app/` contains the React bootstrap and future routing or app-wide providers.
- `src/features/landing-page/` contains the landing page component and its styles.
- `public/images/` contains static images served directly by Vite.

Add shared components under `src/shared/` when they are used by more than one feature.
