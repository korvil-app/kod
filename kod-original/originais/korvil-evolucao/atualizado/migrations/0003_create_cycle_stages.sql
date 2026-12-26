-- Saída de cada IA do KORVIL em cada ciclo de evolução.
-- Ciclos antigos (antes desta migration) simplesmente não têm linhas aqui;
-- a leitura devolve stages: [] e a tela usa os campos antigos do ciclo.
CREATE TABLE cycle_stages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cycle_id INTEGER NOT NULL REFERENCES cycles(id),
  ia_id TEXT NOT NULL,
  ia_name TEXT NOT NULL,
  position INTEGER NOT NULL,
  output TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (cycle_id, ia_id)
);
CREATE INDEX cycle_stages_cycle ON cycle_stages (cycle_id, position);
-- Especialidades profissionais que o ALFA aprendeu em cada ciclo.
-- Ciclos antigos ficam com '[]' pelo padrão.
ALTER TABLE cycles ADD COLUMN specialties TEXT NOT NULL DEFAULT '[]';
