import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { catalogoFotos, categories, money } from '../data';
import { StatusPill } from '../ui';
import { AdminLayout } from './admin';
import {
    adminLogin,
    adminLogout,
    adminRefresh,
    adminToken,
    SESION_VENCIDA,
    cambiarEstado,
    crearProducto,
    getClientes,
    getFacturas,
    getIntegraciones,
    getPagos,
    getPedidos,
    getProductos,
    guardarProducto,
    type AdminCliente,
    type AdminFactura,
    type AdminIntegracion,
    type AdminPago,
    type AdminPedido,
    type AdminProducto,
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

    return <div className="adm-login">
        <section className="adm-login-card">
            <div className="adm-brand">
                <span className="adm-brand-dot"><span className="material-symbols-outlined" aria-hidden="true">bakery_dining</span></span>
                <span className="adm-brand-text"><strong>choco4RT Admin</strong><em>Taller Sabaneta</em></span>
            </div>
            <h1 className="adm-title">Entra con tu cuenta</h1>
            <p className="adm-sub">Solo el equipo de choco4RT. La sesión se guarda mientras la pestaña esté abierta.</p>
            <form onSubmit={submit} className="adm-login-form">
                <label htmlFor="admin-email">Correo
                    <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
                </label>
                <label htmlFor="admin-password">Contraseña
                    <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                </label>
                {error ? <p className="adm-login-error">{error}</p> : null}
                <button type="submit" className="adm-action" disabled={busy} style={{ justifyContent: 'center', height: 44 }}>{busy ? 'Entrando…' : 'Entrar'}</button>
            </form>
        </section>
    </div>;
}

/** Toda la sección /admin pasa por aquí: sin sesión válida no se ve nada. */
export function AdminGate({ children }: { children?: React.ReactNode }) {
    const [token, setToken] = React.useState(() => adminToken.get());

    React.useEffect(() => {
        const sincronizar = () => setToken(adminToken.get());
        // Renueva el token mientras la pestaña siga abierta y queden menos de 15 minutos.
        const renovar = async () => {
            if (!adminToken.get() || adminToken.vencido()) return;
            if (adminToken.minutosRestantes() > 15) return;
            try {
                await adminRefresh();
            } catch {
                /* si no se puede renovar, el reloj de abajo cierra la sesión */
            }
            sincronizar();
        };
        void renovar();
        const reloj = window.setInterval(() => {
            if (!adminToken.get()) return;
            if (adminToken.vencido()) {
                adminToken.clear();
                sincronizar();
                return;
            }
            void renovar();
        }, 60_000);
        window.addEventListener('storage', sincronizar);
        window.addEventListener(SESION_VENCIDA, sincronizar);
        return () => {
            window.clearInterval(reloj);
            window.removeEventListener('storage', sincronizar);
            window.removeEventListener(SESION_VENCIDA, sincronizar);
        };
    }, []);

    if (!token || adminToken.vencido()) return <LoginPanel />;
    return <>{children ?? <Outlet />}</>;
}

function Aviso({ loading, error, vacio }: { loading: boolean; error: string; vacio?: boolean }) {
    if (loading) return <p className="choco-note">Cargando desde la base de datos…</p>;
    if (error) return <p className="choco-error">{error}</p>;
    if (vacio) return <p className="choco-note">Todavía no hay registros.</p>;
    return null;
}

/** Formulario real para crear un producto: se guarda en la base y sale en la tienda. */
function NuevoProductoModal({ onClose, onCreado }: { onClose: () => void; onCreado: () => void }) {
    const [nombre, setNombre] = React.useState('');
    const [categoria, setCategoria] = React.useState<string>(categories[0]);
    const [precio, setPrecio] = React.useState('');
    const [stock, setStock] = React.useState('10');
    const [foto, setFoto] = React.useState(catalogoFotos[0].clave);
    const [activo, setActivo] = React.useState(true);
    const [error, setError] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [creado, setCreado] = React.useState('');

    const slugDe = (texto: string) => texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

    const guardar = async (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        const precioNum = Number(precio.replace(/[^0-9]/g, ''));
        const stockNum = Number(stock.replace(/[^0-9]/g, ''));
        if (nombre.trim().length < 3) {
            setError('Escribe el nombre del producto.');
            return;
        }
        if (!precioNum) {
            setError('El precio tiene que ser mayor que cero.');
            return;
        }
        const slug = slugDe(nombre);
        if (!slug) {
            setError('El nombre necesita al menos una letra o un número.');
            return;
        }
        setBusy(true);
        try {
            await crearProducto({ slug, nombre: nombre.trim(), categoria, precio: precioNum, stock: stockNum, activo, foto });
            setCreado(slug);
            onCreado();
        } catch (problem) {
            setError(problem instanceof Error ? problem.message : 'No se pudo crear el producto');
        } finally {
            setBusy(false);
        }
    };

    return <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Nuevo producto">
        <div className="adm-modal-card">
            <div className="adm-modal-head">
                <h2 className="adm-card-title">Nuevo producto</h2>
                <button type="button" className="adm-modal-close" aria-label="Cerrar" onClick={onClose}>
                    <span className="material-symbols-outlined" aria-hidden="true">close</span>
                </button>
            </div>

            {creado ? <div className="adm-modal-done">
                <p className="adm-done-title">Producto creado y guardado en la base de datos.</p>
                <p className="adm-note">Ya aparece en el catálogo de la tienda con el precio y el stock que pusiste.</p>
                <div className="adm-modal-actions">
                    <a className="adm-action" href="/tienda">Ver en la tienda</a>
                    <button type="button" className="adm-ghost" onClick={onClose}>Cerrar</button>
                </div>
            </div> : <form className="adm-form" onSubmit={guardar}>
                <label className="adm-field">
                    <span>Nombre del producto</span>
                    <input value={nombre} onChange={(event) => setNombre(event.target.value)} placeholder="Caja Corazones x12" required />
                </label>
                <div className="adm-form-row">
                    <label className="adm-field">
                        <span>Categoría</span>
                        <select value={categoria} onChange={(event) => setCategoria(event.target.value)}>
                            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </label>
                    <label className="adm-field">
                        <span>Precio</span>
                        <input value={precio} onChange={(event) => setPrecio(event.target.value)} inputMode="numeric" placeholder="45000" required />
                    </label>
                    <label className="adm-field">
                        <span>Stock</span>
                        <input value={stock} onChange={(event) => setStock(event.target.value)} inputMode="numeric" placeholder="10" required />
                    </label>
                </div>
                <label className="adm-field">
                    <span>Foto (una de las fotos reales del catálogo)</span>
                    <select value={foto} onChange={(event) => setFoto(event.target.value)}>
                        {catalogoFotos.map((item) => <option key={item.clave} value={item.clave}>{item.etiqueta}</option>)}
                    </select>
                </label>
                <div className="adm-foto-preview">
                    <img src={catalogoFotos.find((item) => item.clave === foto)?.url} alt="" />
                    <span className="adm-note">La foto se puede cambiar después desde el catálogo del código; aquí solo se elige una de las reales.</span>
                </div>
                <label className="adm-check">
                    <input type="checkbox" checked={activo} onChange={(event) => setActivo(event.target.checked)} />
                    <span>Mostrar en la tienda</span>
                </label>
                {error ? <p className="adm-login-error">{error}</p> : null}
                <div className="adm-modal-actions">
                    <button type="submit" className="adm-action" disabled={busy}>{busy ? 'Guardando…' : 'Crear producto'}</button>
                    <button type="button" className="adm-ghost" onClick={onClose}>Cancelar</button>
                </div>
            </form>}
        </div>
    </div>;
}

const mismoDia = (iso: string, ref: Date) => {
    const dia = new Date(iso);
    if (Number.isNaN(dia.getTime())) return false;
    return dia.getFullYear() === ref.getFullYear() && dia.getMonth() === ref.getMonth() && dia.getDate() === ref.getDate();
};

/** Resumen corto de lo que lleva el pedido, tal como está guardado en la base. */
const detallePedido = (pedido: AdminPedido) => {
    const piezas = pedido.items.map((item) => `${item.cantidad > 1 ? item.cantidad + ' × ' : ''}${item.nombre}`);
    return `${piezas.join(' + ')} · ${pedido.metodoPago}`;
};

/** Descuento vigente de un producto, o null si no tiene oferta activa. */
const ofertaActiva = (producto: AdminProducto) => {
    if (!producto.precioAnterior || producto.precioAnterior <= producto.precio) return null;
    if (producto.ofertaHasta) {
        const fin = new Date(producto.ofertaHasta);
        if (!Number.isNaN(fin.getTime()) && fin.getTime() < Date.now()) return null;
    }
    return Math.round((1 - producto.precio / producto.precioAnterior) * 100);
};

export function AdminHomeLive() {
    const pedidos = useApi<AdminPedido[]>(getPedidos);
    const productos = useApi<AdminProducto[]>(getProductos);
    const lista = React.useMemo(
        () => [...(pedidos.data ?? [])].sort((a, b) => (b.creadoEn ?? '').localeCompare(a.creadoEn ?? '')),
        [pedidos.data],
    );
    /* Solo los productos publicados: los apagados no se venden ni cuentan como stock bajo. */
    const catalogo = (productos.data ?? []).filter((producto) => producto.activo);
    const hoy = new Date();
    const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1);
    const deHoy = lista.filter((pedido) => mismoDia(pedido.creadoEn, hoy));
    const deAyer = lista.filter((pedido) => mismoDia(pedido.creadoEn, ayer));
    const ventasHoy = deHoy.filter((pedido) => pedido.estado !== 'cancelado').reduce((sum, pedido) => sum + pedido.total, 0);
    const nequiHoy = deHoy.filter((pedido) => /nequi/i.test(pedido.metodoPago)).length;
    const otrosHoy = deHoy.length - nequiHoy;
    const pendientes = lista.filter((pedido) => pedido.estado === 'pendiente' || pedido.estado === 'pagado').length;
    const enTaller = lista.filter((pedido) => pedido.estado === 'alistando').length;
    const porDespachar = pendientes + enTaller;
    const bajos = catalogo.filter((producto) => producto.stock <= 5);
    const recientes = lista.slice(0, 5);
    const inventario = [...catalogo].sort((a, b) => a.stock - b.stock).slice(0, 5);
    const [nuevo, setNuevo] = React.useState(false);
    const cargando = pedidos.loading || productos.loading;
    const error = pedidos.error || productos.error;
    const diferencia = deHoy.length - deAyer.length;
    const hoyTexto = hoy.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' });
    const notaPedidos = !deHoy.length && !deAyer.length
        ? 'sin pedidos registrados'
        : diferencia === 0 ? 'igual que ayer' : `${diferencia > 0 ? '+' : ''}${diferencia} frente a ayer`;
    const notaStock = bajos.length
        ? bajos.slice(0, 2).map((producto) => producto.nombre).join(' y ')
        : 'todo con stock suficiente';

    return <AdminLayout
        active="resumen"
        title="Gestión de pedidos e inventario"
        subtitle={`Resumen operativo del taller en Sabaneta · ${hoyTexto}`}
        action={<button type="button" className="adm-action is-nuevo" onClick={() => setNuevo(true)}>
            <span className="material-symbols-outlined" aria-hidden="true">add</span>
            <span>Nuevo producto</span>
        </button>}
    >
        {cargando ? <p className="adm-note">Cargando desde la base de datos…</p> : null}
        {error ? <p className="choco-error">{error}</p> : null}

        <section className="adm-kpis">
            <article className="adm-kpi">
                <span className="adm-kpi-label">Pedidos hoy</span>
                <span className="adm-kpi-value">{deHoy.length}</span>
                <span className={'adm-kpi-note' + (diferencia > 0 ? ' is-good' : '')}>{notaPedidos}</span>
            </article>
            <article className="adm-kpi">
                <span className="adm-kpi-label">Ventas del día</span>
                <span className="adm-kpi-value is-accent">{money(ventasHoy)}</span>
                <span className="adm-kpi-note">{deHoy.length ? `${nequiHoy} por Nequi · ${otrosHoy} otros` : 'todavía sin ventas hoy'}</span>
            </article>
            <article className="adm-kpi">
                <span className="adm-kpi-label">Por despachar</span>
                <span className="adm-kpi-value">{porDespachar}</span>
                <span className="adm-kpi-note is-gold">{`${pendientes} pendientes · ${enTaller} en taller`}</span>
            </article>
            <article className="adm-kpi">
                <span className="adm-kpi-label">Stock bajo</span>
                <span className={'adm-kpi-value' + (bajos.length ? ' is-danger' : '')}>{bajos.length}</span>
                <span className={'adm-kpi-note' + (bajos.length ? ' is-danger' : '')}>{notaStock}</span>
            </article>
        </section>

        <section className="adm-card">
            <div className="adm-card-head">
                <h2 className="adm-card-title">Pedidos recientes</h2>
                <Link to="/admin/pedidos" className="adm-card-link">Ver todos</Link>
            </div>
            {recientes.length ? <div className="adm-orders">
                <div className="adm-orders-head"><span>Pedido</span><span>Cliente y zona</span><span>Detalle</span><span>Total</span><span>Estado</span></div>
                {recientes.map((pedido) => <div className="adm-order" key={pedido.numero}>
                    <span className="o-num">{pedido.numero}</span>
                    <span className="o-pill"><StatusPill status={capitalizar(pedido.estado)} /></span>
                    <span className="o-cli">{pedido.clienteNombre}{pedido.ciudad ? ` · ${pedido.ciudad}` : ''}</span>
                    <span className="o-det">{detallePedido(pedido)}</span>
                    <span className="o-tot">{money(pedido.total)}</span>
                </div>)}
            </div> : <p className="adm-empty">Todavía no hay pedidos en la base de datos.</p>}
        </section>

        <section className="adm-card">
            <div className="adm-card-head">
                <h2 className="adm-card-title">Precios e inventario</h2>
                <Link to="/admin/productos" className="adm-card-link">Editar</Link>
            </div>
            {inventario.length ? <div>
                <div className="adm-inv-head"><span>Producto</span><span>Precio</span><span>Stock</span><span>Oferta</span></div>
                {inventario.map((producto) => {
                    const descuento = ofertaActiva(producto);
                    return <div className="adm-inv" key={producto.slug}>
                        <span className="i-nom">{producto.nombre}</span>
                        <span className="i-precio">{money(producto.precio)}</span>
                        <span className={'i-stock' + (producto.stock <= 5 ? ' is-low' : '')}>{producto.stock} en stock{producto.stock <= 5 ? ' (bajo)' : ''}</span>
                        <span className={'i-oferta' + (descuento ? '' : ' is-off')}>{descuento ? `Activa (-${descuento}%)` : 'Sin oferta'}</span>
                    </div>;
                })}
            </div> : <p className="adm-empty">Todavía no hay productos en la base de datos.</p>}
        </section>

        {nuevo ? <NuevoProductoModal onClose={() => setNuevo(false)} onCreado={() => productos.reload()} /> : null}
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
