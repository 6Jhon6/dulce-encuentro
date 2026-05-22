-- ============================================================
-- SCRIPT DE CONFIGURACIÓN PARA SUPABASE
-- Dulce Encuentro — Adaptación JPA/Hibernate → Supabase
-- ============================================================
-- EJECUTAR EN: Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. TABLAS (equivalente a entidades JPA)
-- ============================================================

CREATE TABLE IF NOT EXISTS categorias (
  id        SERIAL PRIMARY KEY,
  nombre    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS productos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre        TEXT NOT NULL,
  descripcion   TEXT,
  precio        NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
  stock         INT DEFAULT 0 CHECK (stock >= 0),
  categoria_id  INT REFERENCES categorias(id) ON DELETE SET NULL,
  imagen_url    TEXT,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS perfiles (
  id        UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email     TEXT NOT NULL,
  nombre    TEXT NOT NULL,
  rol       TEXT NOT NULL DEFAULT 'cliente'
            CHECK (rol IN ('admin', 'empleado', 'cliente')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. VISTA (equivalente a @Query / reporte)
-- ============================================================

CREATE OR REPLACE VIEW vista_productos_alertas AS
SELECT
  p.id               AS producto_id,
  p.nombre           AS producto_nombre,
  COALESCE(c.nombre, 'Sin categoría') AS categoria_nombre,
  p.stock             AS stock_actual,
  p.precio            AS precio_unitario,
  (p.stock * p.precio) AS valor_inventario_restante
FROM productos p
LEFT JOIN categorias c ON c.id = p.categoria_id
WHERE p.stock < 10
ORDER BY p.stock ASC;

-- 3. RLS (equivalente a Spring Security / roles)
-- ============================================================

ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE perfiles   ENABLE ROW LEVEL SECURITY;

-- Admin: CRUD completo en productos
CREATE POLICY "admin_full_access_productos"
  ON productos FOR ALL
  USING (auth.jwt() ->> 'rol' = 'admin')
  WITH CHECK (auth.jwt() ->> 'rol' = 'admin');

-- Empleado: solo lectura en productos
CREATE POLICY "empleado_read_productos"
  ON productos FOR SELECT
  USING (auth.jwt() ->> 'rol' IN ('admin', 'empleado'));

-- Admin: CRUD completo en perfiles
CREATE POLICY "admin_full_access_perfiles"
  ON perfiles FOR ALL
  USING (auth.jwt() ->> 'rol' = 'admin')
  WITH CHECK (auth.jwt() ->> 'rol' = 'admin');

-- Usuario: solo su propio perfil
CREATE POLICY "user_read_own_perfil"
  ON perfiles FOR SELECT
  USING (auth.uid() = id);

-- 4. RPC — TRANSACCIÓN (equivalente a @Transactional)
-- ============================================================

CREATE OR REPLACE FUNCTION transferir_stock(
  origen_id  UUID,
  destino_id UUID,
  cantidad   INT
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Ambas operaciones dentro de la misma transacción
  UPDATE productos SET stock = stock - cantidad WHERE id = origen_id;
  UPDATE productos SET stock = stock + cantidad WHERE id = destino_id;
END;
$$;

-- ============================================================
-- NOTA: La columna "rol" en el JWT se agrega mediante
-- un Trigger en auth.users → raw_app_meta_data.
-- ============================================================

CREATE OR REPLACE FUNCTION sync_rol_to_jwt()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.rol IS DISTINCT FROM OLD.rol THEN
    UPDATE auth.users
    SET raw_app_meta_data =
      jsonb_set(
        COALESCE(raw_app_meta_data, '{}'::jsonb),
        '{rol}',
        to_jsonb(NEW.rol)
      )
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_sync_rol_to_jwt
  AFTER INSERT OR UPDATE OF rol
  ON perfiles
  FOR EACH ROW
  EXECUTE FUNCTION sync_rol_to_jwt();
