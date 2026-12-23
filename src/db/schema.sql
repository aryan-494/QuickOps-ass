
CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    skills TEXT NOT NULL CHECK (json_valid(skills)),
    capacity INTEGER NOT NULL CHECK (capacity > 0)
);

CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 120),
    priority INTEGER NOT NULL CHECK (priority BETWEEN 1 AND 3),
    skill TEXT NOT NULL CHECK (
        skill IN ('api', 'ui', 'data', 'security')
    ),
    effort_points INTEGER NOT NULL CHECK (effort_points BETWEEN 1 AND 5),
    created_at TEXT NOT NULL,

    assigned_agent_id TEXT,
    unassigned_reason TEXT,

    FOREIGN KEY (assigned_agent_id) REFERENCES agents(id),

    CHECK (
        unassigned_reason IS NULL OR
        unassigned_reason IN ('no_matching_skill', 'no_capacity')
    ),

    CHECK (
        assigned_agent_id IS NULL OR unassigned_reason IS NULL
    )
);

CREATE INDEX IF NOT EXISTS idx_requests_assignment_queue
ON requests(priority, created_at, id)
WHERE assigned_agent_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_requests_assigned_agent
ON requests(assigned_agent_id);
CREATE TABLE IF NOT EXISTS app_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);