-- FLUXO offline-first: ciclos e itens do cérebro criados localmente (sem
-- internet, automático 24h ou catch-up) nascem com um client_id único e
-- sincronizam depois sem duplicar — o índice único garante a idempotência.
-- Ciclos/itens antigos ficam com client_id NULL e origin 'manual'.
ALTER TABLE cycles ADD COLUMN client_id TEXT;
ALTER TABLE cycles ADD COLUMN origin TEXT NOT NULL DEFAULT 'manual';
CREATE UNIQUE INDEX cycles_client_id ON cycles (client_id) WHERE client_id IS NOT NULL;
ALTER TABLE brain_items ADD COLUMN client_id TEXT;
CREATE UNIQUE INDEX brain_items_client_id ON brain_items (client_id) WHERE client_id IS NOT NULL;
