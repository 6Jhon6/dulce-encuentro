import { supabase } from '../utils/supabase'
import type { ProductoConCategoria } from '../types/supabase.types'
import type { PostgrestError } from '@supabase/supabase-js'

export type ProductoInsert = {
  nombre: string
  descripcion?: string | null
  precio: number
  stock?: number
  categoria_id?: number | null
  imagen_url?: string | null
}

export type ProductoUpdate = Partial<ProductoInsert>

/* ─── CRUD básico (equivalente a JPA Repository) ─── */
export const productoService = {
  /* ========== CREATE ========== */
  async create(data: ProductoInsert): Promise<ProductoConCategoria> {
    const { data: nuevo, error } = await supabase
      .from('productos')
      .insert([data])
      .select('*, categorias(nombre)')
      .single()
    if (error) throw new ServiceError(error)
    return nuevo as unknown as ProductoConCategoria
  },

  /* ========== READ all ========== */
  async findAll(): Promise<ProductoConCategoria[]> {
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .order('created_at', { ascending: false })
    if (error) throw new ServiceError(error)
    return (data ?? []) as unknown as ProductoConCategoria[]
  },

  /* ========== READ by ID ========== */
  async findById(id: string): Promise<ProductoConCategoria | null> {
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .eq('id', id)
      .single()
    if (error) {
      if ((error as PostgrestError).code === 'PGRST116') return null
      throw new ServiceError(error)
    }
    return data as unknown as ProductoConCategoria
  },

  /* ========== UPDATE ========== */
  async update(id: string, data: ProductoUpdate): Promise<ProductoConCategoria> {
    const { data: actualizado, error } = await supabase
      .from('productos')
      .update(data)
      .eq('id', id)
      .select('*, categorias(nombre)')
      .single()
    if (error) throw new ServiceError(error)
    return actualizado as unknown as ProductoConCategoria
  },

  /* ========== DELETE ========== */
  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('productos').delete().eq('id', id)
    if (error) throw new ServiceError(error)
  },

  /* ================================================
     Consultas JPQL → Supabase Query Builder
     ================================================ */

  /* JPQL: SELECT p FROM Producto p WHERE p.categoria_id = :catId */
  async findByCategoria(categoriaId: number): Promise<ProductoConCategoria[]> {
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .eq('categoria_id', categoriaId)
      .order('nombre')
    if (error) throw new ServiceError(error)
    return (data ?? []) as unknown as ProductoConCategoria[]
  },

  /* JPQL: SELECT p FROM Producto p WHERE p.precio BETWEEN :min AND :max */
  async findByPrecioEntre(min: number, max: number): Promise<ProductoConCategoria[]> {
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .gte('precio', min)
      .lte('precio', max)
      .order('precio')
    if (error) throw new ServiceError(error)
    return (data ?? []) as unknown as ProductoConCategoria[]
  },

  /* JPQL: SELECT p FROM Producto p WHERE p.nombre LIKE :term */
  async buscarPorNombre(term: string): Promise<ProductoConCategoria[]> {
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .ilike('nombre', `%${term}%`)
      .order('nombre')
    if (error) throw new ServiceError(error)
    return (data ?? []) as unknown as ProductoConCategoria[]
  },

  /* JPQL: SELECT p FROM Producto p WHERE p.stock < :minStock */
  async findConStockBajo(minStock: number): Promise<ProductoConCategoria[]> {
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .lt('stock', minStock)
      .order('stock')
    if (error) throw new ServiceError(error)
    return (data ?? []) as unknown as ProductoConCategoria[]
  },

  /* JPQL combinado: categoría + precio máximo */
  async findByCategoriaYPrecioMax(
    categoriaId: number,
    precioMax: number,
  ): Promise<ProductoConCategoria[]> {
    const { data, error } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .eq('categoria_id', categoriaId)
      .lte('precio', precioMax)
      .order('precio', { ascending: false })
    if (error) throw new ServiceError(error)
    return (data ?? []) as unknown as ProductoConCategoria[]
  },

  /* ========== Obtener todas las categorías (apoyo) ========== */
  async getCategorias(): Promise<{ id: number; nombre: string }[]> {
    const { data, error } = await supabase
      .from('categorias')
      .select('id, nombre')
      .order('nombre')
    if (error) throw new ServiceError(error)
    return data ?? []
  },
}

export class ServiceError extends Error {
  constructor(cause: unknown) {
    super('Error en la operación con la base de datos')
    this.name = 'ServiceError'
    this.cause = cause
  }
}
