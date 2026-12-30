CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  owner_scope TEXT NOT NULL,
  branch TEXT NOT NULL CHECK (branch IN ('chandigarh-22','karnal-7')),
  kind TEXT NOT NULL CHECK (kind IN ('availability','prescription-demo')),
  scenario TEXT NOT NULL CHECK (scenario IN ('refill','general','sample')),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','under-review','closed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK ((kind='availability' AND scenario IN ('refill','general')) OR (kind='prescription-demo' AND scenario='sample'))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS requests_scope_created ON requests(owner_scope, created_at DESC);
