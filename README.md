# SecureGuard Insurance — Full Stack Application

React + Express + MySQL (Docker) insurance management system.

## Tech Stack

| Layer     | Technology          |
|-----------|---------------------|
| Frontend  | React 18 + Vite + Tailwind CSS |
| Backend   | Node.js + Express   |
| Database  | MySQL 8 (Docker)    |
| Container | Docker + Docker Compose |

## Project Structure

```
secureguard-fullstack/
├── docker-compose.yml        ← Runs MySQL + backend + frontend together
├── database/
│   ├── 01_schema.sql         ← Creates tables (auto-loaded by Docker)
│   └── 02_seed.sql           ← Inserts sample data (auto-loaded by Docker)
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js          ← Express server entry point
│       ├── db.js             ← MySQL connection pool
│       └── routes/           ← REST API routes
│           ├── dashboard.js
│           ├── customers.js
│           ├── policies.js
│           ├── claims.js
│           └── agents.js
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── api.js            ← All API call functions
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── Layout.jsx
        │   └── Sidebar.jsx
        └── pages/
            ├── Dashboard.jsx
            ├── Customers.jsx
            ├── CustomerDetail.jsx
            ├── Policies.jsx
            ├── PolicyDetail.jsx
            ├── Claims.jsx
            ├── ClaimDetail.jsx
            └── Agents.jsx
```

---

## Prerequisites

Install these before starting:

1. **Docker Desktop** — https://www.docker.com/products/docker-desktop/
2. **Node.js 20+** — https://nodejs.org/ (only needed for local dev mode)
3. **VS Code** — https://code.visualstudio.com/

---

## Option A — Run with Docker (Recommended, one command)

This starts MySQL + backend + frontend all together.

```bash
# 1. Open terminal in the project folder
cd secureguard-fullstack

# 2. Start everything
docker compose up --build

# 3. Open in browser
#    Frontend:  http://localhost:3000
#    Backend:   http://localhost:5000/api/health
#    MySQL:     localhost:3306
```

To stop:
```bash
docker compose down
```

To stop AND delete all data:
```bash
docker compose down -v
```

---

## Option B — Local Development (Hot Reload)

Run MySQL in Docker but the backend/frontend locally for live editing.

### Step 1 — Start only MySQL in Docker
```bash
cd secureguard-fullstack
docker compose up mysql -d
```

### Step 2 — Start the backend
```bash
cd backend
cp .env.example .env     # copy environment config
npm install
npm run dev              # starts on http://localhost:5000
```

### Step 3 — Start the frontend
```bash
cd frontend
npm install
npm run dev              # starts on http://localhost:3000
```

Now you can edit files in VS Code and changes reflect instantly.

---

## Connect VS Code to Docker MySQL

### Method 1 — MySQL Extension (Recommended)

1. Open VS Code Extensions (`Ctrl+Shift+X`)
2. Search and install: **"MySQL" by cweijan** (most popular)
3. Click the database icon in the left sidebar
4. Click **+** to add a new connection:
   - **Host**: `127.0.0.1` (or `localhost`)
   - **Port**: `3306`
   - **User**: `secureguard_user`
   - **Password**: `secureguard_pass`
   - **Database**: `secureguard_db`
5. Click Connect ✓

### Method 2 — TablePlus (Separate App, free tier)

1. Download TablePlus: https://tableplus.com/
2. New Connection → MySQL
3. Same credentials as above

### Method 3 — MySQL Workbench (Official GUI)

1. Download: https://dev.mysql.com/downloads/workbench/
2. New Connection:
   - Hostname: `127.0.0.1`
   - Port: `3306`
   - Username: `secureguard_user`
   - Password: `secureguard_pass`

### Method 4 — Command Line (inside Docker)

```bash
# Connect directly inside the container
docker exec -it secureguard_mysql mysql -u secureguard_user -psecureguard_pass secureguard_db

# Run queries
SHOW TABLES;
SELECT * FROM customers;
SELECT * FROM policies WHERE status = 'active';
SELECT * FROM claims WHERE priority = 'high';
```

---

## API Endpoints Reference

### Dashboard
| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | /api/dashboard/stats              | Summary counts + revenue |
| GET    | /api/dashboard/recent-claims      | Last 6 claims            |
| GET    | /api/dashboard/expiring-policies  | Policies expiring < 90d  |
| GET    | /api/dashboard/policy-breakdown   | Count per insurance type |

### Customers
| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | /api/customers        | List (supports ?q=search)|
| GET    | /api/customers/:id    | Detail + policies/claims |
| POST   | /api/customers        | Create new customer      |
| PUT    | /api/customers/:id    | Update customer          |
| DELETE | /api/customers/:id    | Delete customer          |

### Policies
| Method | Endpoint           | Description               |
|--------|--------------------|---------------------------|
| GET    | /api/policies      | List (supports ?q ?type ?status) |
| GET    | /api/policies/:id  | Detail + claims list      |
| POST   | /api/policies      | Create new policy         |
| PUT    | /api/policies/:id  | Update policy             |

### Claims
| Method | Endpoint         | Description                        |
|--------|------------------|------------------------------------|
| GET    | /api/claims      | List (supports ?q ?status ?priority) |
| GET    | /api/claims/:id  | Detail                             |
| POST   | /api/claims      | File new claim                     |
| PUT    | /api/claims/:id  | Update status/notes/approved amount |

### Agents
| Method | Endpoint        | Description    |
|--------|-----------------|----------------|
| GET    | /api/agents     | List all agents |
| GET    | /api/agents/:id | Agent detail   |

---

## Database Credentials

| Setting  | Value              |
|----------|--------------------|
| Host     | localhost          |
| Port     | 3306               |
| Database | secureguard_db     |
| User     | secureguard_user   |
| Password | secureguard_pass   |
| Root PW  | secureguard_root   |

---

## Sample Data Included

The SQL seed file loads:
- **10 Customers** across different states and occupations
- **17 Policies** — home, auto, life, business, renters, travel
- **10 Claims** — various statuses (pending, approved, paid, denied)
- **3 Agents** — each with specializations and regions

---

## Troubleshooting

**MySQL not ready yet?**
The backend waits for MySQL via a health check. If it still fails, run:
```bash
docker compose restart backend
```

**Port already in use?**
Change ports in `docker-compose.yml`:
- MySQL: `"3307:3306"` 
- Backend: `"5001:5000"`
- Frontend: `"3001:80"`

Then update `frontend/vite.config.js` proxy target to match.

**Tables not created?**
```bash
docker compose down -v   # wipe volumes
docker compose up --build
```

**Frontend can't reach backend?**
In local dev mode, the Vite proxy in `frontend/vite.config.js` forwards `/api` to `http://localhost:5000`. Make sure the backend is running.
