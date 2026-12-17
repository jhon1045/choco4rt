-- Oferta relámpago por producto: precio anterior real y fecha de cierre.
ALTER TABLE productos ADD COLUMN IF NOT EXISTS precio_anterior INTEGER;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS oferta_hasta TIMESTAMPTZ;
