CREATE TABLE IF NOT EXISTS atlas_progress (
  account_id TEXT PRIMARY KEY NOT NULL,
  version INTEGER NOT NULL CHECK(version >= 1),
  state TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
