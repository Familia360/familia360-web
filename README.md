# familia360-web

Frontend application for Familia360.

## Development

Run `make run` in familia360-api and `make run` in this directory. Open [localhost:5173](http://localhost:5173). Vite proxies /api to the Go API on port 8081. For the Docker build, run `make up` from familia360-api and open [localhost:8080](http://localhost:8080).

Use **Criar conta** for registration or **Entrar** to sign in. Both dialogs offer Google through Auth0. Configure the tenant in the API's .env as described in the API README. Keep all secrets out of the web project.

Create a production build with `npm run build`.
Run `npm run typecheck` to check TypeScript types without building.

## Source layout

- `src/app/` contains the React bootstrap and future routing or app-wide providers.
- `src/features/landing-page/` contains the landing page component and its styles.
- `src/features/account/` contains the shared account page and admin directory.
- `public/images/` contains static images served directly by Vite.

Add shared components under `src/shared/` when they are used by more than one feature.
