
# MedChain

Production-ready hospital management system.

## Stack
- Backend: Go + Gin + GORM (SQLite) + JWT + bcrypt
- Frontend: React + Vite + TypeScript + Tailwind CSS + lucide-react

## Run backend
```bash
cd medchain/backend
go mod tidy
go run .
```
Default admin: National ID `10000000000001` / password `admin123`

## Run frontend
```bash
cd medchain/frontend
npm install
npm run dev
```
Open http://localhost:5173
