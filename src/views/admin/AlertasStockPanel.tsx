import React, { useEffect, useState } from 'react';
import { reporteRepository } from '../../types/productoRepository';
import type { VistaProductoAlerta } from '../../types/supabase.types';

export const AlertasStockPanel: React.FC = () => {
    // Definimos que el estado guardará un arreglo de nuestro tipo específico
    const [alertas, setAlertas] = useState<VistaProductoAlerta[]>([]);
    const [cargando, setCargando] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const cargarReporte = async () => {
            try {
                const data = await reporteRepository.getAlertasStock();
                setAlertas(data);
            } catch (err) {
                setError('Error en el servidor de datos al procesar el reporte.');
            } finally {
                setCargando(false);
            }
        };
        cargarReporte();
    }, []);

    if (cargando) return <p style={{ textAlign: 'center', padding: '20px' }}>Consultando base de datos...</p>;
    if (error) return <p style={{ color: 'red', fontWeight: 'bold' }}>{error}</p>;

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h2 style={{ color: '#1e293b' }}>⚠️ Alertas de Inventario (Módulo de Almacén)</h2>
            <p style={{ color: '#64748b' }}>Vista sincronizada en tiempo real con PostgreSQL.</p>
            
            {alertas.length === 0 ? (
                <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '15px', borderRadius: '6px' }}>
                    <strong>✅ Stock Asegurado:</strong> No se registran insumos con desabastecimiento en la cafetería.
                </div>
            ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
                            <th style={{ padding: '12px' }}>Producto</th>
                            <th style={{ padding: '12px' }}>Categoría</th>
                            <th style={{ padding: '12px' }}>Stock Mínimo</th>
                            <th style={{ padding: '12px' }}>Precio</th>
                            <th style={{ padding: '12px' }}>Valor en Tienda</th>
                        </tr>
                    </thead>
                    <tbody>
                        {alertas.map((item) => (
                            <tr key={item.producto_id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '12px' }}><strong>{item.producto_nombre}</strong></td>
                                <td style={{ padding: '12px' }}>{item.categoria_nombre}</td>
                                <td style={{ padding: '12px', color: item.stock_actual === 0 ? '#ef4444' : '#f59e0b', fontWeight: 'bold' }}>
                                    {item.stock_actual} und
                                </td>
                                <td style={{ padding: '12px' }}>S/. {Number(item.precio_unitario).toFixed(2)}</td>
                                <td style={{ padding: '12px' }}>S/. {Number(item.valor_inventario_restante).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};