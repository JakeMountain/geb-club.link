-- 2026-12-15: password reset links. An admin makes one for a member on their page and sends it to them;
-- it works once, for 24 hours. Only the token's SHA-256 is kept.
CREATE TABLE password_resets (
  token_hash TEXT PRIMARY KEY,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  created_by INTEGER REFERENCES members(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);
