# Repository Overview

This repository hosts a civic platform with these components:
- Backend: Node.js/Express API with MongoDB (Atlas/local)
- Bridge: FastAPI service mapping backend data to the Next.js dashboard format
- Dashboard: Next.js app in Dashboard/admin-pannel-civic
- Mobile App: Flutter app in frontend/civic_complaint_app

## Services & Ports
- Backend API: http://localhost:3000
- FastAPI Bridge: http://localhost:8000
- Dashboard (Next.js): http://localhost:3001
- Flutter (web/dev optional): http://localhost:8080

## Run Commands
- Backend: node backend/src/main.js
- Bridge: python fastapi-bridge/main.py (venv included)
- Dashboard: npm --prefix "Dashboard/admin-pannel-civic" run dev -- --port 3001
- Flutter app: cd frontend/civic_complaint_app && flutter pub get && flutter run

## Notable Customizations
- .nxignore excludes .next and build artifacts to fix Nx project graph
- Backend CORS allows 3000/3001/8080; added /api/upload for Flutter image uploads
- FastAPI CORS allows 3000/3001; provides mock data fallback

## API Contract Notes
- Backend routes under /api/complaints
- For Flutter compatibility:
  - GET /api/complaints returns { success, data, complaints }
  - GET /api/complaints/:id returns { success, data, complaint }
  - PUT /api/complaints/:id accepts { status }
  - POST /api/upload returns { success, imageUrl }

## Environment
- .env at repo root provides MONGODB_URI, PORT
- fastapi-bridge/.env for bridge settings

## Open Items
- Consider updating Next.js next.config.js to remove deprecated experimental.appDir
- Rotate any sensitive keys in .env