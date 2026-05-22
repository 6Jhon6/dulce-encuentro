import { supabase } from '../utils/supabase';
import type { Tables, VistaProductoAlerta } from './supabase.types';

export const productoRepository = {
    async findAll(): Promise<Tables<'productos'>[]> {
        const { data, error } = await supabase
            .from('productos')
            .select('*, categorias(nombre)');

        if (error) throw error;
        return data as unknown as Tables<'productos'>[];
    },

    async save(nuevoProducto: { nombre: string; precio: number; descripcion?: string | null; stock?: number; categoria_id?: number | null; imagen_url?: string | null }): Promise<Tables<'productos'>> {
        const { data, error } = await supabase
            .from('productos')
            .insert([nuevoProducto])
            .select();

        if (error) throw error;
        return data[0] as Tables<'productos'>;
    }
};

export const reporteRepository = {
    async getAlertasStock(): Promise<VistaProductoAlerta[]> {
        const { data, error } = await supabase
            .from('vista_productos_alertas')
            .select('*');

        if (error) throw error;
        return data as VistaProductoAlerta[];
    }
};
