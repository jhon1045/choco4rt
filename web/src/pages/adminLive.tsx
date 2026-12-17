import React from 'react';
import { Outlet } from 'react-router-dom';
import { money } from '../data';
import { StatusPill } from '../ui';
import { AdminLayout } from './admin';
import {
    adminLogin,
    adminToken,
    cambiarEstado,
    getClientes,
    getFacturas,
    getIntegraciones,
    getPagos,
    getPedidos,
    getProductos,
    getResumen,
    guardarProducto,
    type AdminCliente,
    type AdminFactura,
    type AdminIntegracion,
    type AdminPago,
    type AdminPedido,
    type AdminProducto,
    type AdminResumen,
} from '../adminApi';

const ESTADOS = ['pendiente', 'pagado', 'alistando', 'enviado', 'entregado', 'cancelado'];

const capitalizar = (value: string) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : '');

const fecha = (iso: string) => {
    if (!iso) return '';
    const date = new Date(iso.length <= 10 ? `${iso}T12:00:00` : iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
};

function useApi<T>(load: () => Promise<T>) {
    const [state, setState] = React.useState<{ loading: boolean; error: string; data: T | null }>({
        loading: true,
        error: '',
        data: null,
    });
    const run = React.useCallback(() => {
        setState({ loading: true, error: '', data: null });
        load()
            .then((data) => setState({ loading: false, error: '', data }))
            .catch((error: unknown) =>
                setState({ loading: false, error: error instanceof Error ? error.message : 'No se pudo cargar', data: null }),
            );
    }, [load]);
    React.useEffect(run, [run]);
    return { ...state, reload: run };
}

function LoginPanel() {
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [error, setError] = React.useState('');
    const [busy, setBusy] = React.useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        setBusy(true);
        try {
            await adminLogin(email.trim(), password);
            window.location.reload();
        } catch (problem) {
            setError(problem instanceof Error ? problem.message : 'No se pudo entrar');
        } finally {
            setBusy(false);
        }
    };

    return <section className="choco-card" style={{ maxWidth: 420, margin: '40px auto' }}>
        <p className="choco-eyebrow">Panel de administración</p>
        <h1 className="choco-display is-page">Entra con tu cuenta</h1>
        <p className="choco-note">Solo el equipo de choco4RT. La sesión se guarda mientras la pestaña esté abierta.</p>
        <form onSubmit={submit} className="choco-form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="choco-field">
                <label className="choco-field-label" htmlFor="admin-email">Correo</label>
                <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>
            <div className="choco-field">
                <label className="choco-field-label" htmlFor="admin-password">Contraseña</label>
                <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </div>
            {error ? <p className="choco-error">{error}</p> : null}
            <button type="submit" className="choco-btn is-primary is-block" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        </form>
    </section>;
}

/** Toda la sección /admin pasa por aquí: sin sesión válida no se ve nada. */
export function AdminGate({ children }: { children?: React.ReactNode }) {
    const [token, setToken] = React.useState(() => adminToken.get());
    React.useEffect(() => {
        const onStorage = () => setToken(adminToken.get());
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);
    if (!token) return <LoginPanel />;
    return <>{children ?? <Outlet />}</>;
}

function Aviso({ loading, error, vacio }: { loading: boolean; error: string; vacio?: boolean }) {
    if (loading) return <p className="choco-note">Cargando desde la base de datos…</p>;
    if (error) return <p className="choco-error">{error}</p>;
    if (vacio) return <p className="choco-note">Todavía no hay registros.</p>;
    return null;
}

export function AdminHomeLive() {
    const resumen = useApi<AdminResumen>(getResumen);
    const pedidos = useApi<AdminPedido[]>(getPedidos);
    const ultimos = (pedidos.data ?? []).slice(0, 5);
    return <AdminLayout
        active="resumen"
        title="Resumen"
        subtitle="Lo que está pasando en la tienda, leído de la base de datos."
        note="Datos en vivo desde la base de datos de la tienda."
    >
        <Aviso loading={resumen.loading} error={resumen.error} />
        {resumen.data ? <div className="choco-admin-two">
            <div className="choco-kpi"><p className="choco-kpi-label">Ventas</p><p className="choco-kpi-value">{money(resumen.data.ventas)}</p><p className="choco-kpi-note">Sin contar pedidos cancelados</p></div>
            <div className="choco-kpi"><p className="choco-kpi-label">Pedidos</p><p className="choco-kpi-value">{resumen.data.pedidos}</p><p className="choco-kpi-note">{resumen.data.porDespachar} por despachar</p></div>
            <div className="choco-kpi"><p className="choco-kpi-label">Ticket promedio</p><p className="choco-kpi-value">{money(resumen.data.ticketPromedio)}</p></div>
            <div className="choco-kpi"><p className="choco-kpi-label">Productos activos</p><p className="choco-kpi-value">{resumen.data.productos}</p></div>
        </div> : null}

        <section className="choco-section">
            <h2 className="choco-h2">Últimos pedidos</h2>
            <Aviso loading={pedidos.loading} error={pedidos.error} vacio={ultimos.length === 0} />
            {ultimos.length ? <div className="choco-table">
                <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '0.9fr 0.9fr 1.4fr 0.9fr 0.9fr' }}>
                    <span>Pedido</span><span>Fecha</span><span>Cliente</span><span>Total</span><span>Estado</span>
                </div>
                {ultimos.map((pedido) => <div className="choco-row" key={pedido.numero} style={{ ['--cols' as string]: '0.9fr 0.9fr 1.4fr 0.9fr 0.9fr' }}>
                    <span data-label="Pedido">{pedido.numero}</span>
                    <span data-label="Fecha">{fecha(pedido.creadoEn)}</span>
                    <span data-label="Cliente">{pedido.clienteNombre}</span>
                    <span data-label="Total">{money(pedido.total)}</span>
                    <span data-label="Estado"><StatusPill status={capitalizar(pedido.estado)} /></span>
                </div>)}
            </div> : null}
        </section>
    </AdminLayout>;
}

export function AdminOrdersLive() {
    const pedidos = useApi<AdminPedido[]>(getPedidos);
    const [open, setOpen] = React.useState('');
    const [saving, setSaving] = React.useState('');
    const [error, setError] = React.useState('');
    const lista = pedidos.data ?? [];
    const selected = lista.find((pedido) => pedido.numero === open);

    const cambiar = async (numero: string, estado: string) => {
        setSaving(numero);
        setError('');
        try {
            await cambiarEstado(numero, estado);
            pedidos.reload();
        } catch (problem) {
            setError(problem instanceof Error ? problem.message : 'No se pudo cambiar el estado');
        } finally {
            setSaving('');
        }
    };

    return <AdminLayout active="pedidos" title="Pedidos" subtitle={`${lista.length} pedidos en la base de datos.`} note="Datos en vivo desde la base de datos de la tienda.">
        <Aviso loading={pedidos.loading} error={pedidos.error} vacio={lista.length === 0} />
        {error ? <p className="choco-error">{error}</p> : null}

        {selected ? <section className="choco-card">
            <div className="choco-card-head">
                <div>
                    <p className="choco-card-title">Pedido {selected.numero} · factura {selected.factura ?? 'pendiente'}</p>
                    <p className="choco-note">{fecha(selected.creadoEn)} · {selected.metodoPago} · {selected.referenciaPago}</p>
                </div>
                <button type="button" className="choco-link as-button" onClick={() => setOpen('')}>Cerrar</button>
            </div>
            <p className="choco-body">{selected.clienteNombre} · {selected.clienteTelefono}{selected.clienteEmail ? ` · ${selected.clienteEmail}` : ''}</p>
            <ul className="choco-summary-lines">
                {selected.items.map((item) => <li key={item.nombre}><span>{item.cantidad} × {item.nombre}</span><span>{money(item.precioUnitario * item.cantidad)}</span></li>)}
                <li><span>Envío a {selected.ciudad}</span><span>{selected.envio ? money(selected.envio) : 'Gratis'}</span></li>
                <li className="is-total"><span>Total</span><span>{money(selected.total)}</span></li>
            </ul>
            <p className="choco-note">{selected.direccion}{selected.notas ? ` · ${selected.notas}` : ''}</p>
            <div className="choco-status-buttons">
                {ESTADOS.map((estado) => <button
                    key={estado}
                    type="button"
                    className={`choco-chip${selected.estado === estado ? ' is-on' : ''}`}
                    disabled={saving === selected.numero}
                    onClick={() => void cambiar(selected.numero, estado)}
                >{capitalizar(estado)}</button>)}
            </div>
        </section> : null}

        {lista.length ? <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '0.9fr 0.8fr 1.3fr 1fr 0.9fr 0.9fr 0.5fr' }}>
                <span>Pedido</span><span>Fecha</span><span>Cliente</span><span>Ciudad</span><span>Total</span><span>Estado</span><span />
            </div>
            {lista.map((pedido) => <div className="choco-row" key={pedido.numero} style={{ ['--cols' as string]: '0.9fr 0.8fr 1.3fr 1fr 0.9fr 0.9fr 0.5fr' }}>
                <span data-label="Pedido">{pedido.numero}</span>
                <span data-label="Fecha">{fecha(pedido.creadoEn)}</span>
                <span data-label="Cliente">{pedido.clienteNombre}</span>
                <span data-label="Ciudad">{pedido.ciudad}</span>
                <span data-label="Total">{money(pedido.total)}</span>
                <span data-label="Estado"><StatusPill status={capitalizar(pedido.estado)} /></span>
                <span data-label=""><button type="button" className="choco-link as-button" onClick={() => setOpen(pedido.numero)}>Ver</button></span>
            </div>)}
        </div> : null}
    </AdminLayout>;
}

export function AdminInvoicesLive() {
    const facturas = useApi<AdminFactura[]>(getFacturas);
    const lista = facturas.data ?? [];
    return <AdminLayout active="facturas" title="Facturas" subtitle={`${lista.length} facturas emitidas por la tienda.`} note="Datos en vivo desde la base de datos de la tienda.">
        <Aviso loading={facturas.loading} error={facturas.error} vacio={lista.length === 0} />
        {lista.length ? <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '0.9fr 0.9fr 0.9fr 0.9fr 0.9fr' }}>
                <span>Factura</span><span>Fecha</span><span>Subtotal</span><span>IVA incluido</span><span>Total</span>
            </div>
            {lista.map((factura) => <div className="choco-row" key={factura.numero} style={{ ['--cols' as string]: '0.9fr 0.9fr 0.9fr 0.9fr 0.9fr' }}>
                <span data-label="Factura">{factura.numero}</span>
                <span data-label="Fecha">{fecha(factura.fecha)}</span>
                <span data-label="Subtotal">{money(factura.subtotal)}</span>
                <span data-label="IVA incluido">{money(factura.ivaIncluido)}</span>
                <span data-label="Total">{money(factura.total)}</span>
            </div>)}
        </div> : null}
    </AdminLayout>;
}

export function AdminPaymentsLive() {
    const pagos = useApi<AdminPago[]>(getPagos);
    const lista = pagos.data ?? [];
    return <AdminLayout active="pagos" title="Pagos" subtitle={`${lista.length} pagos registrados.`} note="Datos en vivo desde la base de datos de la tienda.">
        <Aviso loading={pagos.loading} error={pagos.error} vacio={lista.length === 0} />
        {lista.length ? <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '1.2fr 0.9fr 0.9fr 0.9fr 0.9fr 0.9fr' }}>
                <span>Referencia</span><span>Proveedor</span><span>Método</span><span>Monto</span><span>Estado</span><span>Fecha</span>
            </div>
            {lista.map((pago) => <div className="choco-row" key={`${pago.referencia}-${pago.creadoEn}`} style={{ ['--cols' as string]: '1.2fr 0.9fr 0.9fr 0.9fr 0.9fr 0.9fr' }}>
                <span data-label="Referencia">{pago.referencia}</span>
                <span data-label="Proveedor">{pago.proveedor}</span>
                <span data-label="Método">{pago.metodo}{pago.ultimos4 ? ` ····${pago.ultimos4}` : ''}</span>
                <span data-label="Monto">{money(pago.monto)}</span>
                <span data-label="Estado"><StatusPill status={capitalizar(pago.estado)} /></span>
                <span data-label="Fecha">{fecha(pago.creadoEn)}</span>
            </div>)}
        </div> : null}
    </AdminLayout>;
}

function aInputLocal(iso: string | null | undefined) {
    if (!iso) return '';
    const fecha = new Date(iso);
    if (Number.isNaN(fecha.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}T${pad(fecha.getHours())}:${pad(fecha.getMinutes())}`;
}

function ProductoFila({ producto, onSaved }: { producto: AdminProducto; onSaved: () => void }) {
    const [precio, setPrecio] = React.useState(String(producto.precio));
    const [stock, setStock] = React.useState(String(producto.stock));
    const [activo, setActivo] = React.useState(producto.activo);
    const [precioAnterior, setPrecioAnterior] = React.useState(producto.precioAnterior ? String(producto.precioAnterior) : '');
    const [ofertaHasta, setOfertaHasta] = React.useState(aInputLocal(producto.ofertaHasta));
    const [estado, setEstado] = React.useState<'listo' | 'guardando' | 'guardado' | 'error'>('listo');
    const [error, setError] = React.useState('');

    const numero = (valor: string) => Number(valor.replace(/[^0-9]/g, '')) || 0;

    /* La oferta solo viaja al backend si está completa y vigente. */
    const ofertaVigente = () => {
        if (!precioAnterior || !ofertaHasta) return { precioAnterior: null, ofertaHasta: null };
        const fecha = new Date(ofertaHasta);
        if (Number.isNaN(fecha.getTime()) || fecha.getTime() <= Date.now()) return { precioAnterior: null, ofertaHasta: null };
        return { precioAnterior: numero(precioAnterior), ofertaHasta: fecha.toISOString() };
    };

    const guardar = async (cambios: { precio: number; stock: number; activo: boolean; precioAnterior: number | null; ofertaHasta: string | null }) => {
        setEstado('guardando');
        setError('');
        try {
            await guardarProducto(producto.slug, cambios);
            setEstado('guardado');
            onSaved();
            setTimeout(() => setEstado('listo'), 1500);
        } catch (problem) {
            setEstado('error');
            setError(problem instanceof Error ? problem.message : 'No se pudo guardar');
        }
    };

    const base = () => ({ precio: numero(precio), stock: numero(stock), activo, ...ofertaVigente() });

    const guardarOferta = () => {
        const precioNuevo = numero(precio);
        if (!precioAnterior && !ofertaHasta) {
            void guardar({ precio: precioNuevo, stock: numero(stock), activo, precioAnterior: null, ofertaHasta: null });
            return;
        }
        if (!precioAnterior || !ofertaHasta) {
            setEstado('error');
            setError('Para la oferta hacen falta el precio anterior y la fecha de cierre');
            return;
        }
        if (numero(precioAnterior) <= precioNuevo) {
            setEstado('error');
            setError('El precio anterior tiene que ser mayor que el precio actual');
            return;
        }
        const fecha = new Date(ofertaHasta);
        if (Number.isNaN(fecha.getTime()) || fecha.getTime() <= Date.now()) {
            setEstado('error');
            setError('La fecha de cierre tiene que ser futura');
            return;
        }
        void guardar({ precio: precioNuevo, stock: numero(stock), activo, precioAnterior: numero(precioAnterior), ofertaHasta: fecha.toISOString() });
    };

    const ofertaActiva = Boolean(precioAnterior && ofertaHasta && new Date(ofertaHasta).getTime() > Date.now() && numero(precioAnterior) > numero(precio));

    return <>
        <div className="choco-row" style={{ ['--cols' as string]: '2fr 1fr 1fr 1.2fr 0.9fr' }}>
            <span data-label="Producto">{producto.nombre}</span>
            <span data-label="Categoría">{producto.categoria}</span>
            <span data-label="Precio">
                <input
                    className="choco-input is-inline"
                    type="number"
                    min={0}
                    step={500}
                    value={precio}
                    onChange={(event) => setPrecio(event.target.value)}
                    onBlur={() => {
                        const nuevo = numero(precio);
                        setPrecio(String(nuevo));
                        if (nuevo !== producto.precio) void guardar({ ...base(), precio: nuevo });
                    }}
                    aria-label={`Precio de ${producto.nombre}`}
                />
            </span>
            <span data-label="Stock" className="choco-stock">
                <button type="button" aria-label="Restar stock" onClick={() => {
                    const nuevo = Math.max(0, numero(stock) - 1);
                    setStock(String(nuevo));
                    void guardar({ ...base(), stock: nuevo });
                }}>−</button>
                <span>{numero(stock)}</span>
                <button type="button" aria-label="Sumar stock" onClick={() => {
                    const nuevo = numero(stock) + 1;
                    setStock(String(nuevo));
                    void guardar({ ...base(), stock: nuevo });
                }}>+</button>
            </span>
            <span data-label="Activo">
                <button
                    type="button"
                    className={`choco-toggle${activo ? ' is-on' : ''}`}
                    aria-pressed={activo}
                    onClick={() => {
                        const nuevo = !activo;
                        setActivo(nuevo);
                        void guardar({ ...base(), activo: nuevo });
                    }}
                >{activo ? 'Sí' : 'No'}</button>
                {estado === 'guardando' ? <span className="choco-code"> guardando…</span> : null}
                {estado === 'guardado' ? <span className="choco-code"> guardado</span> : null}
            </span>
        </div>
        <div className="choco-offer">
            <span className="choco-offer-title">Oferta relámpago {ofertaActiva ? <b className="choco-offer-on">activa</b> : <b className="choco-offer-off">apagada</b>}</span>
            <label className="choco-offer-field">
                <span>Precio anterior</span>
                <input className="choco-input is-inline" type="number" min={0} step={500} value={precioAnterior} placeholder="Sin oferta"
                    onChange={(event) => setPrecioAnterior(event.target.value)} aria-label={`Precio anterior de ${producto.nombre}`} />
            </label>
            <label className="choco-offer-field">
                <span>Cierra el</span>
                <input className="choco-input is-inline" type="datetime-local" value={ofertaHasta}
                    onChange={(event) => setOfertaHasta(event.target.value)} aria-label={`Fecha de cierre de la oferta de ${producto.nombre}`} />
            </label>
            <button type="button" className="choco-btn is-small" onClick={guardarOferta}>Guardar oferta</button>
            {precioAnterior || ofertaHasta ? <button type="button" className="choco-link" onClick={() => { setPrecioAnterior(''); setOfertaHasta(''); void guardar({ precio: numero(precio), stock: numero(stock), activo, precioAnterior: null, ofertaHasta: null }); }}>Quitar</button> : null}
            {estado === 'error' ? <span className="choco-error">{error}</span> : null}
        </div>
    </>;
}

export function AdminProductsLive() {
    const productos = useApi<AdminProducto[]>(getProductos);
    const lista = productos.data ?? [];
    return <AdminLayout active="productos" title="Productos" subtitle="Cambia precio, stock y disponibilidad. Cada cambio se guarda en la base de datos de la tienda." note="Datos en vivo desde la base de datos de la tienda.">
        <Aviso loading={productos.loading} error={productos.error} vacio={lista.length === 0} />
        {lista.length ? <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '2fr 1fr 1fr 1.2fr 0.9fr' }}>
                <span>Producto</span><span>Categoría</span><span>Precio</span><span>Stock</span><span>Activo</span>
            </div>
            {lista.map((producto) => <ProductoFila key={producto.slug} producto={producto} onSaved={productos.reload} />)}
        </div> : null}
        <p className="choco-note">Los precios del catálogo son de ejemplo: el perfil de Instagram no publica precios. Cambia aquí los reales cuando los definas.</p>
    </AdminLayout>;
}

export function AdminCustomersLive() {
    const clientes = useApi<AdminCliente[]>(getClientes);
    const lista = clientes.data ?? [];
    return <AdminLayout active="clientes" title="Clientes" subtitle={`${lista.length} clientes registrados con pedidos.`} note="Datos en vivo desde la base de datos de la tienda.">
        <Aviso loading={clientes.loading} error={clientes.error} vacio={lista.length === 0} />
        {lista.length ? <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '1.4fr 1fr 1fr 1.2fr 0.7fr 1fr' }}>
                <span>Cliente</span><span>Teléfono</span><span>Ciudad</span><span>Correo</span><span>Pedidos</span><span>Total comprado</span>
            </div>
            {lista.map((cliente) => <div className="choco-row" key={cliente.telefono} style={{ ['--cols' as string]: '1.4fr 1fr 1fr 1.2fr 0.7fr 1fr' }}>
                <span data-label="Cliente">{cliente.nombre}</span>
                <span data-label="Teléfono">{cliente.telefono}</span>
                <span data-label="Ciudad">{cliente.ciudad ?? ''}</span>
                <span data-label="Correo">{cliente.email ?? ''}</span>
                <span data-label="Pedidos">{cliente.pedidos}</span>
                <span data-label="Total comprado">{money(cliente.totalComprado)}</span>
            </div>)}
        </div> : null}
    </AdminLayout>;
}

export function AdminIntegrationsLive() {
    const integraciones = useApi<AdminIntegracion>(getIntegraciones);
    const data = integraciones.data;
    return <AdminLayout active="integraciones" title="Integraciones de pago" subtitle="Estado real del cobro, leído de la base de datos." note="Datos en vivo desde la base de datos de la tienda.">
        <Aviso loading={integraciones.loading} error={integraciones.error} />
        {data ? <section className="choco-card">
            <p className="choco-card-title">Estado actual</p>
            <ul className="choco-list">
                <li>Proveedor configurado: <strong>{data.proveedor}</strong>{data.llavesReales ? '' : ' (simulador, no cobra dinero real)'}</li>
                <li>Pagos registrados: {data.pagos} · aprobados {data.aprobados} · pendientes {data.pendientes} · rechazados {data.rechazados}</li>
                <li>Monto aprobado: {money(data.montoAprobado)}</li>
                <li>Último pago: {data.ultimoPagoEn ? fecha(data.ultimoPagoEn) : 'sin pagos todavía'}</li>
            </ul>
            <p className="choco-note">Para cobrar de verdad hay que cambiar PAYMENT_PROVIDER en el servidor y cargar las llaves del proveedor. Mientras diga "demo", ningún cobro es real.</p>
        </section> : null}
    </AdminLayout>;
}
