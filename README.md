# QuickOps

simple app to assign operational requests to agents based on priority, skills, and how much capacity they have left. built it to keep things deterministic and easy to track without overcomplicating it.

## what it does

- create and view requests
- handles high priority requests first
- matches requests only to agents who actually have the required skill
- makes sure no agent gets overloaded past their capacity
- picks the best agent consistently (using remaining capacity + agent id)
- tells you why something wasn't assigned (either missing skill or no capacity left)
- safe to re-run assignment (idempotent — won't mess up existing assignments)
- stores everything in SQLite so data stays across restarts
- basic dashboard to see agent workloads, filters, and statuses

## tech stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js, Express, TypeScript
- DB: SQLite (`better-sqlite3`)
- Testing: Vitest, Supertest

## Project structure
assignment-app/
- src/
  - config/
  - db/ (sqlite + seed)
  - middleware/
  - modules/ (agents, requests, assignments)
  - types/
  - app.ts & server.ts
- client/src/ (react frontend)
- data/ (db lives here)
- package.json, tsconfig.json, vitest.config.ts

## how the assignment logic works

uses a straightforward greedy approach:

**1. ordering requests**
only unassigned requests get processed. they are sorted by:
1. priority ascending (`1` is highest)
2. created timestamp ascending
3. request id ascending

**2. who's eligible**
an agent can take a request if they have the required skill AND enough remaining capacity for its effort points.

**3. picking the agent**
from the eligible agents, it picks whoever has the highest remaining capacity *after* taking the request. if there's a tie, lowest agent id wins.

**4. when a request stays unassigned**
it gets tagged with one of two reasons:
- `no_matching_skill` -> nobody has that skill
- `no_capacity` -> people have the skill, just not enough free capacity

**5. idempotency**
existing assignments aren't touched. running assignment again only looks at unassigned requests so nothing gets duplicated or moved around.

## seed data

on the first run it auto-seeds 3 agents and 9 sample requests (including some that intentionally can't be assigned so you can test the edge cases).

| Agent | Skills | Capacity |
|---|---|---:|
| A1 — Anika | API, UI | 4 |
| A2 — Dev | API, Data | 5 |
| A3 — Mira | UI, Data | 3 |

## how to run it locally

Make sure you have Node.js and npm installed.

git clone https://github.com/aryan-494/QuickOps-ass.git
cd assignment-app


Install backend dependencies:

npm install


Install frontend dependencies:

cd client
npm install
cd ..


Start the backend (runs on http://localhost:4000):

npm run dev

Open another terminal and start the frontend (usually http://localhost:5173):

cd client
npm run dev


The SQLite database gets created and seeded automatically on first startup.

API Endpoints

GET /api/health — Health check

GET /api/agents — Get agents

GET /api/requests — Get requests

POST /api/requests — Create a request

POST /api/assignments/run — Run the auto assignment

Example payload for POST /api/requests:


  "title": "Fix payment API",
  "priority": 1,
  "skill": "api",
  "effortPoints": 2
}


Supported skills: api, ui, data, security

Priority: 1 to 3 | Effort Points: 1 to 5

Tests and Build

From root:

npm test
npm run build


For frontend build:

cd client
npm run build