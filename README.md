# Familia360 Web

Responsive login and admin directory built with HTML, CSS and JavaScript. Keep the API repository beside this checkout. See the [API setup](../familia360-api/README.md) for generated credentials and Auth0 configuration.

Run `make run` in familia360-api and `make run` here in a second terminal. The Makefile installs dependencies with npm ci when needed and runs `npm run dev`. Open [localhost:5173](http://localhost:5173). Vite proxies /api/ to the Go server on 127.0.0.1:8081.

For the full Docker stack, run `make init` once in familia360-api, then `make up`. Visit [localhost:8080](http://localhost:8080). Compose mounts public/ directly into Nginx, so refresh after edits. Nginx proxies /api/ to Go on the same origin. The browser sends the HttpOnly cookie automatically.

Both roles land on **My account**. To test admin access, select **Switch to admin platform**, search by email, select **Back to my account**, then reopen the directory and verify the search is clear. Sign out and confirm the login page returns.

For a regular user, confirm the account page has no admin switch and a direct GET to /api/users returns 403. The directory is fetched only when an admin opens it.
