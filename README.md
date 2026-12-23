# QuickOps — Operational Request Assignment System

QuickOps is a lightweight operational request management system that automatically assigns incoming requests to agents based on priority, required skills, and available capacity.

## Features

- **Request Management:** Create and view operational requests.
- **Priority-based Queue:** Processes high-priority requests first.
- **Skill-based Assignment:** Assigns requests only to agents with matching skills.
- **Capacity-aware Allocation:** Prevents agents from exceeding their available capacity.
- **Deterministic Assignment:** Uses remaining capacity and agent ID to resolve assignment choices consistently.
- **Unassigned Reasons:** Identifies whether a request cannot be assigned because of missing skills or insufficient capacity.
- **Idempotent Execution:** Re-running assignment does not change existing assignments.
- **Persistent Storage:** SQLite stores agents, requests, and assignments across restarts.
- **Dashboard:** View agent workloads, request status, filters, and assignment results.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Frontend tooling | Vite |
| Backend | Node.js, Express, TypeScript |
| Database | SQLite |
| Database driver | better-sqlite3 |
| Testing | Vitest, Supertest |

## Project Structure

```text
assignment-app/
├── src/
│   ├── config/
│   ├── db/
│   ├── middleware/
│   ├── modules/
│   │   ├── agents/
│   │   ├── requests/
│   │   └── assignments/
│   ├── types/
│   ├── app.ts
│   └── server.ts
├── client/
│   └── src/
├── data/
├── vitest.config.ts
├── tsconfig.json
└── package.json
```

## Assignment Algorithm

The assignment engine follows a deterministic greedy allocation strategy.

### 1. Request ordering

Only unassigned requests are processed. They are sorted by:

1. Priority in ascending order (1 is highest).
2. Creation timestamp in ascending order.
3. Request ID in ascending order.

### 2. Agent eligibility

An agent is eligible when:

- The agent has the required skill.
- The agent has enough remaining capacity for the request's effort points.

### 3. Agent selection

Among eligible agents, the engine selects the agent with the highest remaining capacity after assigning the request.

If multiple agents have equal remaining capacity, the agent with the lowest ID is selected.

### 4. Unassigned requests

Requests remain unassigned with one of these reasons:

- `no_matching_skill` — No agent has the required skill.
- `no_capacity` — Matching agents exist, but none has sufficient remaining capacity.

### 5. Idempotency

Existing assignments are never modified. Re-running the assignment engine processes only unassigned requests, preventing duplicate or changed assignments.

## Seed Data

The application initializes three agents and nine sample requests on its first run.

| Agent | Skills | Capacity |
|---|---|---:|
| A1 — Anika | API, UI | 4 |
| A2 — Dev | API, Data | 5 |
| A3 — Mira | UI, Data | 3 |

Seed requests cover different priorities, skills, and effort requirements, including requests that cannot be assigned.

## Getting Started

### Prerequisites

- Node.js
- npm

### 1. Clone the repository

```bash
git clone https://github.com/aryan-494/QuickOps-ass.git
cd assignment-app
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Install frontend dependencies

```bash
cd client
npm install
cd ..
```

### 4. Start the backend

From the project root:

```bash
npm run dev
```

The backend runs at:

`http://localhost:4000`

### 5. Start the frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the Vite URL displayed in the terminal, usually:

`http://localhost:5173`

The SQLite database is initialized automatically and seeded on first startup.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/agents` | Retrieve agents |
| GET | `/api/requests` | Retrieve requests |
| POST | `/api/requests` | Create a request |
| POST | `/api/assignments/run` | Run automatic assignment |

### Create Request Example

```json
{
  "title": "Fix payment API",
  "priority": 1,
  "skill": "api",
  "effortPoints": 2
}
```

Supported skills: `api`, `ui`, `data`, `security`.

Priority must be between 1 and 3. Effort points must be between 1 and 5.

## Running Tests

From the project root:

```bash
npm test
```

Run the backend TypeScript build:

```bash
npm run build
```

Run the frontend production build:

```bash
cd client
npm run build
```

The backend tests cover assignment logic, request validation, API behavior, and idempotent assignment execution.

## Assumptions

- Priority 1 represents the highest priority.
- Agent capacity and request effort are measured in effort points.
- An agent must have enough remaining capacity to accept the