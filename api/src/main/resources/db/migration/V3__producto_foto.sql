-- Foto del producto: clave de una de las fotos reales del catálogo.
-- El panel la usa al crear un producto nuevo; la tienda la resuelve a su imagen.
ALTER TABLE productos ADD COLUMN IF NOT EXISTS foto TEXT;
