# Documentación de la API — Dulce Encuentro

> Adaptación del concepto Swagger/OpenAPI a Supabase + React

---

## 1. Autenticación (authService.ts)

### `POST /auth/signup`
- **Función:** `authService.signUp(email, password, nombre, rol?)`
- **Descripción:** Registra un nuevo usuario via Supabase Auth y crea su perfil en la tabla `perfiles`.
- **Body:**
  ```ts
  { email: string; password: string; nombre: string; rol?: 'admin' | 'empleado' | 'cliente' }
  ```
- **Respuesta:** `{ user: User; session: Session }`

### `POST /auth/signin`
- **Función:** `authService.signIn(email, password)`
- **Descripción:** Inicia sesión con email y contraseña.
- **Body:**
  ```ts
  { email: string; password: string }
  ```
- **Respuesta:** `{ user: User; session: Session }`

### `POST /auth/signout`
- **Función:** `authService.signOut()`
- **Descripción:** Cierra la sesión actual.
- **Respuesta:** `void`

### `GET /auth/session`
- **Función:** `authService.getSession()`
- **Descripción:** Obtiene la sesión activa (JWT).
- **Respuesta:** `Session | null`

---

## 2. Productos CRUD (productoService.ts)

### `GET /productos`
- **Función:** `productoService.findAll()`
- **Descripción:** Lista todos los productos ordenados por fecha de creación descendente. Incluye categoría expandida.
- **Respuesta:** `ProductoConCategoria[]`

### `GET /productos/:id`
- **Función:** `productoService.findById(id)`
- **Descripción:** Busca un producto por su UUID.
- **Respuesta:** `ProductoConCategoria | null`

### `POST /productos`
- **Función:** `productoService.create(data)`
- **Descripción:** Crea un nuevo producto.
- **Body:**
  ```ts
  { nombre: string; descripcion?: string; precio: number; stock?: number; categoria_id?: number; imagen_url?: string }
  ```
- **Respuesta:** `ProductoConCategoria`

### `PUT /productos/:id`
- **Función:** `productoService.update(id, data)`
- **Descripción:** Actualiza un producto existente.
- **Respuesta:** `ProductoConCategoria`

### `DELETE /productos/:id`
- **Función:** `productoService.remove(id)`
- **Descripción:** Elimina un producto.
- **Respuesta:** `void`

---

## 3. Consultas JPQL → Supabase Query Builder

### `GET /productos?categoria=:catId`
- **Función:** `productoService.findByCategoria(categoriaId)`
- **JPQL:** `SELECT p FROM Producto p WHERE p.categoria_id = :catId`

### `GET /productos?precioMin=:min&precioMax=:max`
- **Función:** `productoService.findByPrecioEntre(min, max)`
- **JPQL:** `SELECT p FROM Producto p WHERE p.precio BETWEEN :min AND :max`

### `GET /productos?search=:term`
- **Función:** `productoService.buscarPorNombre(term)`
- **JPQL:** `SELECT p FROM Producto p WHERE p.nombre LIKE :term`

### `GET /productos?stockBajo=:minStock`
- **Función:** `productoService.findConStockBajo(minStock)`
- **JPQL:** `SELECT p FROM Producto p WHERE p.stock < :minStock`

### `GET /productos?categoria=:catId&precioMax=:max`
- **Función:** `productoService.findByCategoriaYPrecioMax(categoriaId, precioMax)`
- **JPQL:** Combinación de filtros categoría + precio máximo

### `GET /categorias`
- **Función:** `productoService.getCategorias()`
- **Descripción:** Lista todas las categorías disponibles.

---

## 4. Manejo de transacciones → RPC (PostgreSQL)

No hay transacciones multi-tabla desde el cliente. Para operaciones atómicas se usa:

### `POST /rpc/transferir_stock`
- **SQL Function:** `transferir_stock(origen_id, destino_id, cantidad)`
- Se ejecuta dentro de una transacción a nivel de base de datos.
- Se invoca via `supabase.rpc('transferir_stock', { origen_id, destino_id, cantidad })`

```sql
CREATE OR REPLACE FUNCTION transferir_stock(
  origen_id UUID,
  destino_id UUID,
  cantidad INT
) RETURNS void AS $$
BEGIN
  UPDATE productos SET stock = stock - cantidad WHERE id = origen_id;
  UPDATE productos SET stock = stock + cantidad WHERE id = destino_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 5. Roles y permisos → RLS Policies

Configurar en SQL Editor de Supabase (ver `SUPABASE_SETUP.sql`).

| Tabla | Política | Efecto |
|-------|----------|--------|
| `productos` | `admin_full_access` | Admins pueden todo |
| `productos` | `empleado_read_only` | Empleados solo lectura |
| `perfiles` | `users_read_own` | Usuarios ven su propio perfil |
| `perfiles` | `admin_read_all` | Admins ven todos los perfiles |
