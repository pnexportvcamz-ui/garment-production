# Fresh Garment ERP - Complete Production Software (Starter)

This repository now includes a **fresh production-oriented Garment ERP starter** with split frontend and backend layers.

## What is included
- Master data modules: Buyers, Styles, Fabrics, Colors, Sizes, Units, Seasons.
- Production module:
  - Create production orders with full master linking.
  - Auto-generate operation flow: Cutting → Sewing → Finishing → Packing.
  - Update operation completion and auto-derive order status.
- Dashboard module:
  - Order status KPIs (Open/In Progress/Done).
  - Stage-wise completion rollup.
- Persistence:
  - File-based JSON DB (`backend/data/erp.json`) with stable IDs and master versioning.

## Critical fix: dropdowns not populating after save
- Frontend always refreshes from `GET /api/masters/options` immediately after master save.
- Backend returns a unified options payload + `version`, preventing stale fragmented dropdown calls.
- Select inputs preserve previous value if still valid during refresh.

## API summary
- `GET /api/masters/options`
- `GET /api/masters/:masterType`
- `POST /api/masters/:masterType`
- `GET /api/production/orders`
- `POST /api/production/orders`
- `PATCH /api/production/operations/:operationId`
- `GET /api/dashboard/summary`

## Run backend
```bash
cd backend
npm install
npm start
```

## Run frontend
Serve `frontend/` with any static server (for example, from repo root):
```bash
python3 -m http.server 8080
```
Open `http://localhost:8080/frontend/`.
