import { api } from './config';

const TOKEN_KEY = 'choco4rt-admin-token';

/** Aviso para que el panel vuelva al login en cuanto la sesión deja de servir. */
export const SESION_VENCIDA = 'choco4rt-sesion-vencida';

/** Lee la fecha de vencimiento (exp) que trae el token. 0 si no se puede leer. */
function venceEn(token: string): number {
    try {
        const carga = token.split('.')[1];
        if (!carga) return 0;
        const normal = carga.replace(/-/g, '+').replace(/_/g, '/');
        const datos = JSON.parse(atob(normal + '='.repeat((4 - (normal.length % 4)) % 4))) as { exp?: number };
        return typeof datos.exp === 'number' ? datos.exp * 1000 : 0;
    } catch {
        return 0;
    }
}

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
    /** Minutos que le quedan a la sesión; 0 si ya venció o no hay token. */
    minutosRestantes: () => {
        const token = adminToken.get();
        if (!token) return 0;
        const expira = venceEn(token);
        if (!expira) return 0;
        return Math.max(0, Math.round((expira - Date.now()) / 60_000));
    },
    vencido: () => {
        const token = adminToken.get();
        if (!token) return true;
        const expira = venceEn(token);
        return expira > 0 ? Date.now() > expira - 5_000 : false;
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
        window.dispatchEvent(new Event(SESION_VENCIDA));
        throw new Error('La sesión venció. Vuelve a entrar.');
    }
    if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error((detail as { error?: string }).error || `Error ${response.status}`);
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
}

/** Cambia el token por uno nuevo mientras la sesión siga abierta. */
export async function adminRefresh() {
    const result = await call<{ token: string }>('/api/auth/refresh', { method: 'POST' });
    adminToken.set(result.token);
    return result;
}

/** Cierra la sesión en el servidor (el token queda bloqueado) y borra el del navegador. */
export async function adminLogout() {
    try {
        await call<void>('/api/auth/logout', { method: 'POST' });
    } catch {
        /* si el token ya venció da igual: igual se borra */
    }
    adminToken.clear();
    window.dispatchEvent(new Event(SESION_VENCIDA));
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
