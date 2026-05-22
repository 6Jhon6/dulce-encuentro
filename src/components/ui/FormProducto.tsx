import { useState, useEffect, type FC, type FormEvent } from 'react'
import type { ProductoInsert, ProductoUpdate } from '../../services/productoService'
import { productoService } from '../../services/productoService'

type Props = {
  initial?: ProductoInsert & { id?: string }
  onSave: () => void
  onCancel: () => void
}

export const FormProducto: FC<Props> = ({ initial, onSave, onCancel }) => {
  const isEdit = !!initial?.id
  const [form, setForm] = useState<ProductoInsert>({
    nombre: initial?.nombre ?? '',
    descripcion: initial?.descripcion ?? '',
    precio: initial?.precio ?? 0,
    stock: initial?.stock ?? 0,
    categoria_id: initial?.categoria_id ?? null,
    imagen_url: initial?.imagen_url ?? '',
  })
  const [categorias, setCategorias] = useState<{ id: number; nombre: string }[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    productoService.getCategorias().then(setCategorias).catch(() => {})
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      if (isEdit) {
        const update: ProductoUpdate & { id: string } = { ...form, id: initial!.id! }
        await productoService.update(initial!.id!, update)
      } else {
        await productoService.create(form)
      }
      onSave()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const set = (field: keyof ProductoInsert, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6 space-y-4"
      >
        <h2 className="text-xl font-bold text-gray-800">
          {isEdit ? 'Editar Producto' : 'Nuevo Producto'}
        </h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-600 mb-1">Nombre *</label>
            <input
              required
              value={form.nombre}
              onChange={(e) => set('nombre', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-600 mb-1">Descripción</label>
            <textarea
              value={form.descripcion ?? ''}
              onChange={(e) => set('descripcion', e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Precio (S/) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.precio}
              onChange={(e) => set('precio', Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Stock *</label>
            <input
              type="number"
              min="0"
              required
              value={form.stock}
              onChange={(e) => set('stock', Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Categoría</label>
            <select
              value={form.categoria_id ?? ''}
              onChange={(e) => set('categoria_id', e.target.value ? Number(e.target.value) : null)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none"
            >
              <option value="">Sin categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">URL Imagen</label>
            <input
              value={form.imagen_url ?? ''}
              onChange={(e) => set('imagen_url', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-rose-400 focus:border-transparent outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition disabled:opacity-50"
          >
            {saving ? 'Guardando…' : isEdit ? 'Actualizar' : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  )
}
