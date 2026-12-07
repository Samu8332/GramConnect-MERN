# GramConnect frontend
`npm install` -> `npm run dev` (http://localhost:5173). The dev server forwards /api and /uploads to http://localhost:5000.
`npm run build` creates the production files in `dist/`.

In production, the frontend uses the GramConnect Render API by default. Set `VITE_API_URL` to override it when building for another backend; the value should end in `/api`.
