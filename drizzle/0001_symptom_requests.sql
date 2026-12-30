CREATE TABLE IF NOT EXISTS symptom_requests (
  id TEXT PRIMARY KEY,
  owner_scope TEXT NOT NULL,
  branch TEXT NOT NULL CHECK (branch IN ('chandigarh-22','karnal-7')),
  kind TEXT NOT NULL CHECK (kind='symptom-demo'),
  scenario TEXT NOT NULL CHECK (scenario IN ('cough-example','stomach-example','skin-example')),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','under-review','closed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS symptom_scope_created ON symptom_requests(owner_scope, created_at DESC);
