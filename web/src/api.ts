import { api } from './config';

export type SavedOrder = { numero: string; factura: string; total: number; pedido_id: string };

/**
 * Guarda el pedido en la base real. Devuelve null cuando el backend no está
 * configurado, para que la tienda siga funcionando en modo demostración.
 */
export async function saveOrder(payload: {
    nombre: string;
    telefono: string;
    email: string;
    direccion: string;
    ciudad: string;
    notas: string;
    metodoPago: 'tarjeta' | 'nequi' | 'contraentrega';
    items: { slug: string; cantidad: number }[];
    referenciaPago: string;
    pagoEstado: 'aprobado' | 'pendiente' | 'rechazado';
    ultimos4: string;
}): Promise<SavedOrder | null> {
    if (!api.enabled || !api.baseUrl) return null;
    const response = await fetch(`${api.baseUrl}/api/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail.error || 'No se pudo guardar el pedido en la base');
    }
    return (await response.json()) as SavedOrder;
}

export async function orderStatus(numero: string) {
    if (!api.enabled || !api.baseUrl) return null;
    const response = await fetch(`${api.baseUrl}/api/pedidos/${encodeURIComponent(numero)}`);
    if (!response.ok) return null;
    return (await response.json()) as { numero: string; estado: string; total: number };
}
