CREATE TABLE cycles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  parent_id INTEGER REFERENCES cycles(id),
  generation INTEGER NOT NULL DEFAULT 1,
  raw_input TEXT NOT NULL,
  genesis_prompt TEXT NOT NULL,
  kod_code TEXT NOT NULL,
  kbd_logic TEXT NOT NULL,
  ktp_training TEXT NOT NULL,
  binary_code TEXT NOT NULL,
  feedback_prompt TEXT NOT NULL,
  keywords TEXT NOT NULL DEFAULT '[]',
  coherence INTEGER NOT NULL DEFAULT 0,
  compression REAL NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX cycles_parent ON cycles (parent_id);
