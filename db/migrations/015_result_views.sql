-- 2026-12-14: "Show results" on the election page.
-- members who viewed the count while voting was open; their ballot can no longer change
CREATE TABLE result_views (
  election_id INTEGER NOT NULL REFERENCES elections(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (election_id, member_id)
);
