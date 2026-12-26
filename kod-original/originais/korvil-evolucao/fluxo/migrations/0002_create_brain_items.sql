CREATE TABLE brain_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cycle_id INTEGER REFERENCES cycles(id),
  region TEXT NOT NULL CHECK (region IN ('conhecimento', 'mentalidade', 'inteligencia')),
  content TEXT NOT NULL,
  binary_code TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (cycle_id, region, content)
);
CREATE INDEX brain_items_region ON brain_items (region, id);
CREATE INDEX brain_items_cycle ON brain_items (cycle_id);
