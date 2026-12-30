CREATE TABLE demo_accounts (
  owner_scope TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE lab_requests (
  id TEXT PRIMARY KEY,
  owner_scope TEXT NOT NULL,
  branch TEXT NOT NULL CHECK(branch IN ('chandigarh-22','karnal-7')),
  kind TEXT NOT NULL DEFAULT 'lab-demo' CHECK(kind='lab-demo'),
  scenario TEXT NOT NULL CHECK(scenario IN ('blood-count','glucose')),
  slot TEXT NOT NULL CHECK(slot IN ('slot-a','slot-b')),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK(status='submitted'),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX lab_scope_created ON lab_requests(owner_scope,created_at DESC);
--> statement-breakpoint
CREATE TABLE request_workflow (
  owner_scope TEXT NOT NULL,
  branch TEXT NOT NULL,
  id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('submitted','under-review','closed')),
  assignee TEXT NOT NULL CHECK(assignee IN ('unassigned','demo-pharmacist','demo-support')),
  revision TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(owner_scope,branch,id)
);
--> statement-breakpoint
CREATE TABLE request_events (
  revision TEXT PRIMARY KEY,
  owner_scope TEXT NOT NULL,
  branch TEXT NOT NULL,
  id TEXT NOT NULL,
  field TEXT NOT NULL CHECK(field IN ('status','assignee')),
  old_value TEXT NOT NULL,
  new_value TEXT NOT NULL,
  created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX event_scope_reference ON request_events(owner_scope,branch,id,created_at DESC);
