# GramConnect backend
`npm install` -> copy `.env.example` to `.env` -> `npm run dev` (http://localhost:5000/api/health)
`npm test` runs the workflow unit tests. `npm run seed:demo` adds demo data (`seed:demo:clear` removes it).

When the frontend is hosted on a different domain, set `CLIENT_URL` in the backend environment to the frontend origin (comma-separated for multiple origins) so browser requests pass CORS checks.
