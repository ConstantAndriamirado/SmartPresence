# SmartPresence Server

This service provides the backend API for SmartPresence. API documentation is available via Swagger UI at:

- http://localhost:4000/api-docs

What I changed in this branch:

- Added a comprehensive OpenAPI specification at `src/docs/openapi.json` describing available endpoints, schemas and security.
- Registered Swagger UI at the `/api-docs` route so you can browse and try endpoints interactively.
- Added `swagger-ui-express` to `package.json` dependencies.

Quick start (development):

```fish
# from SmartPresenceServer/

npm install
npm run dev
```

Open `http://localhost:4000/api-docs` in your browser to view the API documentation.

Notes:
- The OpenAPI file documents the routes found in `src/routes/*`. If you add new routes, please update `src/docs/openapi.json` accordingly.
- The server reads the OpenAPI file at startup; if it cannot parse the file the UI will not be available but the rest of the app will continue running.
