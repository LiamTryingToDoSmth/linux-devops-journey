-- D1 schema for the private Learning Website.
-- Apply with:
--   npx wrangler d1 execute learning-progress --remote --file=schema.sql
--
-- One generic key/value table holds every kind of progress:
--   check:week01:<item-id>      -> "1" / "0"        (checklist)
--   quiz:week01:<quiz-id>       -> chosen index     (quiz answers)
--   term:week01:<exercise-id>   -> "1" when solved  (terminal practice)
--   exam:week01:<case-id>       -> free-text answer (exam)
--   week:01:complete            -> "1" / "0"        (week marked done)
-- Values are JSON-encoded strings from the frontend.

CREATE TABLE IF NOT EXISTS progress (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_progress_updated_at
  ON progress (updated_at);
