import { api } from './config';

const TOKEN_KEY = 'choco4rt-admin-token';

export const adminToken = {
    get: () => {
        try { return sessionStorage.getItem(TOKEN_KEY) ?? ''; } catch { return ''; }
    },
    set: (token: string) => {
        try { sessionStorage.setItem(TOKEN_KEY, token); } catch { /* modo privado */ }
    },
    clear: () => {
        try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* modo privado */ }
    },
};

async function call<T>(path: string, init?: RequestInit): Promise<T> {
    if (!api.enabled) throw new Error('La tienda no tiene configurada la dirección del API.');
    const token = adminToken.get();
    const response = await fetch(`${api.baseUrl}${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(init?.headers ?? {}),
        },
    });
    if (response.status === 401 || response.status === 403) {
        adminToken.clear();
        throw new Error('La sesión venció. Vuelve a entrar.');
    }
    if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error((detail as { error?: string }).error || `Error ${response.status}`);
    }
    return (await response.json()) as T;
}

export async function adminLogin(email: string, password: string) {
    const result = await call<{ token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    adminToken.set(result.token);
    return result;
}

export type AdminItem = { nombre: string; cantidad: number; precioUnitario: number };

export type AdminPedido = {
    numero: string;
    estado: string;
    subtotal: number;
    envio: number;
    total: number;
    metodoPago: string;
    direccion: string;
    ciudad: string;
    notas: string;
    referenciaPago: string;
    creadoEn: string;
    clienteNombre: string;
    clienteTelefono: string;
    clienteEmail: string;
    factura: string | null;
    items: AdminItem[];
};

export type AdminFactura = {
    numero: string;
    fecha: string;
    subtotal: number;
    ivaIncluido: number;
    total: number;
    estado: string;
};

export type AdminPago = {
    referencia: string;
    proveedor: string;
    metodo: string;
    monto: number;
    estado: string;
    ultimos4: string | null;
    creadoEn: string;
};

export type AdminResumen = {
    pedidos: number;
    ventas: number;
    ticketPromedio: number;
    porDespachar: number;
    productos: number;
};

export const getPedidos = () => call<AdminPedido[]>('/api/admin/pedidos');
export const getFacturas = () => call<AdminFactura[]>('/api/admin/facturas');
export const getPagos = () => call<AdminPago[]>('/api/admin/pagos');
export const getResumen = () => call<AdminResumen>('/api/admin/resumen');

export const cambiarEstado = (numero: string, estado: string) =>
    call<{ numero: string; estado: string }>(`/api/admin/pedidos/${encodeURIComponent(numero)}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado }),
    });

export type NuevoProducto = {
    slug: string;
    nombre: string;
    categoria: string;
    precio: number;
    stock: number;
    activo: boolean;
    foto?: string;
};

export const crearProducto = (producto: NuevoProducto) =>
    call<AdminProducto>('/api/admin/productos', { method: 'POST', body: JSON.stringify(producto) });

export type AdminProducto = {
    slug: string;
    nombre: string;
    categoria: string;
    precio: number;
    stock: number;
    activo: boolean;
    precioAnterior?: number | null;
    ofertaHasta?: string | null;
    foto?: string | null;
};

export type AdminCliente = {
    nombre: string;
    telefono: string;
    email: string | null;
    ciudad: string | null;
    creadoEn: string;
    pedidos: number;
    totalComprado: number;
};

export type AdminIntegracion = {
    proveedor: string;
    llavesReales: boolean;
    pagos: number;
    aprobados: number;
    pendientes: number;
    rechazados: number;
    montoAprobado: number;
    ultimoPagoEn: string | null;
};

export const getProductos = () => call<AdminProducto[]>('/api/admin/productos');
export const getClientes = () => call<AdminCliente[]>('/api/admin/clientes');
export const getIntegraciones = () => call<AdminIntegracion>('/api/admin/integraciones');

export const guardarProducto = (slug: string, cambios: { precio: number; stock: number; activo: boolean; precioAnterior: number | null; ofertaHasta: string | null }) =>
    call<AdminProducto>(`/api/admin/productos/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        body: JSON.stringify(cambios),
    });
