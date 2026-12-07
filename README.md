# GramConnect - Smart Village Complaint Management (MERN)

React (frontend) + Node.js/Express (backend) + MongoDB (database).

Citizen raises a complaint -> Ward Member -> Panchayat Office -> Officer / Department -> Field Staff -> Resolved.
Super Admin approves staff accounts and monitors everything. Telugu + English everywhere.

## Quick start
```bash
# 1. Install Node.js 18+ and MongoDB (or: docker compose up -d)
# 2. In this folder
npm run install:all

# 3. Backend settings
cp backend/.env.example backend/.env      # Windows: copy backend\.env.example backend\.env
#    open backend/.env and change JWT_SECRET and SETUP_KEY

# 4. Optional demo data (3 staff accounts + 12 complaints)
npm run seed:demo

# 5. Run both servers
npm run dev
```
Open http://localhost:5173  (API runs on http://localhost:5000).
First time: open http://localhost:5173/setup, enter the SETUP_KEY from backend/.env and create the Super Admin.

Full guide: `docs/README.pdf`, `docs/Documentation.pdf`, `docs/Workflow.pdf`.

## Folders
```
backend/   Express API  (models, controllers, routes, workflow rules, tests)
frontend/  React app    (Vite, pages, components, Telugu/English)
docs/      README, Documentation and Workflow PDFs
```
