# CRUD: MySQL + Express + Vue (Vite)

This project converts the previous JSON/localStorage CRUD into a full-stack app using:
- Backend: Node.js + Express + MySQL2
- Frontend: Vue 3 + Vite

## Database schema
Run this in your MySQL (phpMyAdmin or CLI):

```sql
CREATE DATABASE IF NOT EXISTS crud_app_db;
USE crud_app_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  age INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Backend configuration
The backend lives in `backend/`.
- Config: `backend/.env` (already created). Edit DB credentials if needed.
- Start script: `npm run dev --prefix backend`
- API base: `http://localhost:3000/api`

-- Frontend configuration
The frontend lives in `frontend/`.
- Dev server proxies `/api` to the backend (see `frontend/vite.config.js`).
- App uses Axios in `frontend/src/api.js`.

This repository contains the TechTrack demo application (frontend + backend).

## Install and run (Windows PowerShell)
From the project root (`CRUD VUE+NODE.JS+MYSQL/`):

```powershell
# Install backend and frontend deps
npm run install:all

# Start both servers together
npm start
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Endpoints
- GET    `/api/users`
- POST   `/api/users`      { name, email, age }
- PUT    `/api/users/:id`  { name, email, age }
- DELETE `/api/users/:id`

## Notes
- If port 3000 or 5173 is in use, stop the other process or change the ports.
- If you change DB credentials, restart the backend."# TT" 
"# TT" 
"# TT" 
"# TT" 
"# TT" 
