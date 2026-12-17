import React from 'react';
import { Link } from 'react-router-dom';
import { dataModel, longDate, money, shortDate, type OrderStatus } from '../data';
import { useStore } from '../store';
import { StatusPill } from '../ui';
import { paymentConfig, storeConfig } from '../config';
import { adminLogout } from '../adminApi';

const STATUSES: OrderStatus[] = ['Pendiente', 'Pagado', 'Alistando', 'Enviado', 'Entregado', 'Cancelado'];

const secciones = [
    { to: '/admin', label: 'Resumen', short: 'Resumen', icon: 'dashboard', key: 'resumen' },
    { to: '/admin/pedidos', label: 'Pedidos', short: 'Pedidos', icon: 'receipt_long', key: 'pedidos' },
    { to: '/admin/productos', label: 'Precios e inventario', short: 'Inventario', icon: 'inventory_2', key: 'productos' },
    { to: '/admin/clientes', label: 'Clientes', short: 'Clientes', icon: 'group', key: 'clientes' },
    { to: '/admin/facturas', label: 'Facturas', short: 'Facturas', icon: 'description', key: 'facturas' },
    { to: '/admin/pagos', label: 'Pagos', short: 'Pagos', icon: 'payments', key: 'pagos' },
    { to: '/admin/datos', label: 'Base de datos', short: 'Datos', icon: 'database', key: 'datos' },
    { to: '/admin/integraciones', label: 'Integraciones', short: 'Integraciones', icon: 'extension', key: 'integraciones' },
];

const tabbar = [secciones[0], secciones[1], secciones[2]];

/** Estructura del panel: barra lateral en escritorio y cabecera + barra inferior en el celular. */
export function AdminLayout({ active, title, subtitle, note, action, children }: { active: string; title: string; subtitle: string; note?: string; action?: React.ReactNode; children: React.ReactNode }) {
    return <div className="adm">
        <aside className="adm-side">
            <div className="adm-side-top">
                <div className="adm-brand">
                    <span className="adm-brand-dot"><span className="material-symbols-outlined" aria-hidden="true">bakery_dining</span></span>
                    <span className="adm-brand-text"><strong>choco4RT Admin</strong><em>Taller Sabaneta</em></span>
                </div>
                <nav className="adm-nav" aria-label="Secciones del panel">
                    {secciones.map((seccion) => <Link key={seccion.key} to={seccion.to} className={'adm-navlink' + (active === seccion.key ? ' is-on' : '')}>
                        <span className="material-symbols-outlined" aria-hidden="true">{seccion.icon}</span>
                        <span>{seccion.label}</span>
                    </Link>)}
                </nav>
            </div>
            <div className="adm-side-foot">
                <Link to="/" className="adm-store">
                    <span className="material-symbols-outlined" aria-hidden="true">storefront</span>
                    <span>Ver tienda pública</span>
                </Link>
                <button type="button" className="adm-store adm-salir" onClick={() => { void adminLogout(); }}>
                    <span className="material-symbols-outlined" aria-hidden="true">logout</span>
                    <span>Cerrar sesión</span>
                </button>
            </div>
        </aside>

        <header className="adm-mobhead">
            <div className="adm-brand">
                <span className="adm-brand-dot"><span className="material-symbols-outlined" aria-hidden="true">bakery_dining</span></span>
                <span className="adm-brand-text"><strong>choco4RT Admin</strong><em>Taller Sabaneta</em></span>
            </div>
            <div className="adm-mobhead-actions">
                <Link to="/" className="adm-mobstore">Ver tienda</Link>
                <button type="button" className="adm-mobstore" onClick={() => { void adminLogout(); }}>Salir</button>
            </div>
        </header>

        <main className="adm-workspace">
            <header className="adm-head">
                <div>
                    <h1 className="adm-title">{title}</h1>
                    <p className="adm-sub">{subtitle}</p>
                </div>
                {action}
            </header>
            {note ? <p className="adm-note">{note}</p> : null}
            {children}
        </main>

        <nav className="adm-tabbar" aria-label="Navegación del panel">
            {tabbar.map((seccion) => <Link key={seccion.key} to={seccion.to} className={active === seccion.key ? 'is-on' : undefined}>
                <span className="material-symbols-outlined" aria-hidden="true">{seccion.icon}</span>
                <span>{seccion.short}</span>
            </Link>)}
            <Link to="/">
                <span className="material-symbols-outlined" aria-hidden="true">storefront</span>
                <span>Tienda</span>
            </Link>
        </nav>
    </div>;
}

const ivaIncluded = (total: number) => Math.round(total - total / 1.19);

export function AdminHome() {
    const { orders, products, customers } = useStore();
    const live = orders.filter((order) => order.status !== 'Cancelado');
    const month = live.filter((order) => order.date.startsWith('2026-12'));
    const revenue = month.reduce((sum, order) => sum + order.total, 0);
    const average = month.length ? Math.round(revenue / month.length) : 0;
    const pending = orders.filter((order) => order.status === 'Pagado' || order.status === 'Alistando').length;

    const days = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(2026, 11, 10 + index);
        const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        const total = live.filter((order) => order.date === iso).reduce((sum, order) => sum + order.total, 0);
        return { iso, total, label: shortDate(iso) };
    });
    const maxDay = Math.max(...days.map((day) => day.total), 1);

    const sold = new Map<string, { name: string; qty: number; total: number }>();
    live.forEach((order) => order.items.forEach((item) => {
        const row = sold.get(item.slug) ?? { name: item.name, qty: 0, total: 0 };
        row.qty += item.qty;
        row.total += item.qty * item.price;
        sold.set(item.slug, row);
    }));
    const top = Array.from(sold.values()).sort((a, b) => b.qty - a.qty).slice(0, 4);
    const low = products.filter((product) => product.stock <= 5);

    return <AdminLayout active="resumen" title="Resumen del negocio" subtitle="Ventas, pedidos y stock de los últimos días.">
        <div className="choco-kpis">
            <div className="choco-kpi"><p className="choco-kpi-label">Ventas de diciembre</p><p className="choco-kpi-value">{money(revenue)}</p><p className="choco-kpi-note">{month.length} pedidos</p></div>
            <div className="choco-kpi"><p className="choco-kpi-label">Ticket promedio</p><p className="choco-kpi-value">{money(average)}</p><p className="choco-kpi-note">IVA incluido</p></div>
            <div className="choco-kpi"><p className="choco-kpi-label">Por despachar</p><p className="choco-kpi-value">{pending}</p><p className="choco-kpi-note">Pagados o en alistamiento</p></div>
            <div className="choco-kpi"><p className="choco-kpi-label">Clientes</p><p className="choco-kpi-value">{customers.length}</p><p className="choco-kpi-note">{orders.length} pedidos en total</p></div>
        </div>

        <section className="choco-card">
            <p className="choco-card-title">Ventas de los últimos 7 días</p>
            <div className="choco-bars">
                {days.map((day) => <div className="choco-bar-col" key={day.iso}>
                    <span className="choco-bar-value">{day.total ? money(day.total).replace('$', '$ ') : '0'}</span>
                    <div className="choco-bar" style={{ height: `${Math.max(4, Math.round((day.total / maxDay) * 100))}%` }} />
                    <span className="choco-bar-label">{day.label}</span>
                </div>)}
            </div>
        </section>

        <div className="choco-admin-two">
            <section className="choco-card">
                <p className="choco-card-title">Productos más vendidos</p>
                <ul className="choco-rank">
                    {top.map((row, index) => <li key={row.name}>
                        <span className="choco-rank-num">{index + 1}</span>
                        <span className="choco-rank-name">{row.name}</span>
                        <span className="choco-rank-value">{row.qty} und</span>
                    </li>)}
                </ul>
            </section>
            <section className="choco-card">
                <p className="choco-card-title">Stock bajo</p>
                <ul className="choco-rank">
                    {low.map((product) => <li key={product.slug}>
                        <span className="choco-rank-name">{product.name}</span>
                        <span className="choco-rank-value is-warn">{product.stock} und</span>
                    </li>)}
                </ul>
                <Link to="/admin/productos" className="choco-link">Actualizar stock</Link>
            </section>
        </div>

        <section className="choco-card">
            <p className="choco-card-title">Últimos pedidos</p>
            <div className="choco-table">
                <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '0.9fr 0.8fr 1.4fr 1.2fr 0.9fr' }}>
                    <span>Pedido</span><span>Fecha</span><span>Cliente</span><span>Total</span><span>Estado</span>
                </div>
                {orders.slice(0, 5).map((order) => <div className="choco-row" key={order.id} style={{ ['--cols' as string]: '0.9fr 0.8fr 1.4fr 1.2fr 0.9fr' }}>
                    <span data-label="Pedido">{order.id}</span>
                    <span data-label="Fecha">{shortDate(order.date)}</span>
                    <span data-label="Cliente">{order.customerName}</span>
                    <span data-label="Total">{money(order.total)}</span>
                    <span data-label="Estado"><StatusPill status={order.status} /></span>
                </div>)}
            </div>
            <Link to="/admin/pedidos" className="choco-link">Ver todos los pedidos</Link>
        </section>
    </AdminLayout>;
}

export function AdminOrders() {
    const { orders, updateOrderStatus } = useStore();
    const [filter, setFilter] = React.useState('Todos');
    const [open, setOpen] = React.useState('');
    const visible = filter === 'Todos' ? orders : orders.filter((order) => order.status === filter);
    const selected = orders.find((order) => order.id === open);
    return <AdminLayout active="pedidos" title="Pedidos" subtitle={`${orders.length} pedidos registrados. Cambia el estado a medida que avanza la entrega.`}>
        <div className="choco-chips">
            {['Todos', ...STATUSES].map((status) => <button key={status} type="button" className={`choco-chip${filter === status ? ' is-on' : ''}`} onClick={() => setFilter(status)}>{status}</button>)}
        </div>

        {selected ? <section className="choco-card is-detail">
            <div className="choco-card-head">
                <div>
                    <p className="choco-card-title">Pedido {selected.id}</p>
                    <p className="choco-note">{longDate(selected.date)} · {selected.method} · {selected.paymentRef}</p>
                </div>
                <button type="button" className="choco-link as-button" onClick={() => setOpen('')}>Cerrar</button>
            </div>
            <ul className="choco-summary-lines">
                {selected.items.map((item) => <li key={item.slug}><span>{item.qty} × {item.name}</span><span>{money(item.price * item.qty)}</span></li>)}
                <li><span>Envío a {selected.city}</span><span>{selected.shipping ? money(selected.shipping) : 'Gratis'}</span></li>
                <li className="is-total"><span>Total</span><span>{money(selected.total)}</span></li>
            </ul>
            <p className="choco-note">{selected.address}{selected.notes ? ` · ${selected.notes}` : ''}</p>
            <div className="choco-status-buttons">
                {STATUSES.map((status) => <button key={status} type="button" className={`choco-chip${selected.status === status ? ' is-on' : ''}`} onClick={() => updateOrderStatus(selected.id, status)}>{status}</button>)}
            </div>
        </section> : null}

        <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '0.9fr 0.7fr 1.3fr 1fr 0.9fr 0.9fr 0.6fr' }}>
                <span>Pedido</span><span>Fecha</span><span>Cliente</span><span>Ciudad</span><span>Total</span><span>Estado</span><span />
            </div>
            {visible.map((order) => <div className="choco-row" key={order.id} style={{ ['--cols' as string]: '0.9fr 0.7fr 1.3fr 1fr 0.9fr 0.9fr 0.6fr' }}>
                <span data-label="Pedido">{order.id}</span>
                <span data-label="Fecha">{shortDate(order.date)}</span>
                <span data-label="Cliente">{order.customerName}</span>
                <span data-label="Ciudad">{order.city}</span>
                <span data-label="Total">{money(order.total)}</span>
                <span data-label="Estado"><StatusPill status={order.status} /></span>
                <span data-label=""><button type="button" className="choco-link as-button" onClick={() => setOpen(order.id)}>Ver</button></span>
            </div>)}
        </div>
    </AdminLayout>;
}

export function AdminProducts() {
    const { products, updateProduct } = useStore();
    return <AdminLayout active="productos" title="Productos" subtitle="Cambia precios y stock. Los cambios se reflejan en la tienda al instante.">
        <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '2.2fr 1fr 1fr 1.1fr 0.8fr' }}>
                <span>Producto</span><span>Categoría</span><span>Precio</span><span>Stock</span><span>Activo</span>
            </div>
            {products.map((product) => <div className="choco-row" key={product.slug} style={{ ['--cols' as string]: '2.2fr 1fr 1fr 1.1fr 0.8fr' }}>
                <span data-label="Producto" className="choco-cell-product">
                    <img src={product.photo} alt="" />
                    {product.name}
                </span>
                <span data-label="Categoría">{product.category}</span>
                <span data-label="Precio">
                    <input
                        className="choco-input is-inline"
                        type="number"
                        value={product.price}
                        min={0}
                        step={500}
                        onChange={(event) => updateProduct(product.slug, { price: Number(event.target.value) || 0 })}
                        aria-label={`Precio de ${product.name}`}
                    />
                </span>
                <span data-label="Stock" className="choco-stock">
                    <button type="button" onClick={() => updateProduct(product.slug, { stock: Math.max(0, product.stock - 1) })} aria-label="Restar stock">−</button>
                    <span className={product.stock <= 5 ? 'is-warn' : ''}>{product.stock}</span>
                    <button type="button" onClick={() => updateProduct(product.slug, { stock: product.stock + 1 })} aria-label="Sumar stock">+</button>
                </span>
                <span data-label="Activo">
                    <button type="button" className={`choco-toggle${product.active ? ' is-on' : ''}`} onClick={() => updateProduct(product.slug, { active: !product.active })} aria-pressed={product.active}>
                        {product.active ? 'Sí' : 'No'}
                    </button>
                </span>
            </div>)}
        </div>
        <p className="choco-note">Los precios del catálogo son de ejemplo: el perfil de Instagram no publica precios.</p>
    </AdminLayout>;
}

export function AdminCustomers() {
    const { customers, orders } = useStore();
    return <AdminLayout active="clientes" title="Clientes" subtitle={`${customers.length} clientes con pedidos en Antioquia.`}>
        <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '1.4fr 1.1fr 1fr 1fr 0.7fr 1fr' }}>
                <span>Cliente</span><span>Teléfono</span><span>Ciudad</span><span>Correo</span><span>Pedidos</span><span>Total comprado</span>
            </div>
            {customers.map((customer) => {
                const mine = orders.filter((order) => order.customerId === customer.id && order.status !== 'Cancelado');
                const total = mine.reduce((sum, order) => sum + order.total, 0);
                return <div className="choco-row" key={customer.id} style={{ ['--cols' as string]: '1.4fr 1.1fr 1fr 1fr 0.7fr 1fr' }}>
                    <span data-label="Cliente">{customer.name}</span>
                    <span data-label="Teléfono">{customer.phone}</span>
                    <span data-label="Ciudad">{customer.city}</span>
                    <span data-label="Correo">{customer.email}</span>
                    <span data-label="Pedidos">{mine.length}</span>
                    <span data-label="Total comprado">{money(total)}</span>
                </div>;
            })}
        </div>
    </AdminLayout>;
}

export function AdminInvoices() {
    const { orders } = useStore();
    const [open, setOpen] = React.useState('');
    const selected = orders.find((order) => order.id === open);
    return <AdminLayout active="facturas" title="Facturas" subtitle="Cada pedido genera su factura con numeración consecutiva e IVA incluido.">
        {selected ? <section className="choco-invoice">
            <div className="choco-invoice-head">
                <div>
                    <p className="choco-invoice-brand">choco4RT</p>
                    <p className="choco-note">Sabaneta, Antioquia · NIT 1.000.000.000-0 (de ejemplo)<br />WhatsApp 313 764 6630</p>
                </div>
                <div className="choco-invoice-number">
                    <p className="choco-foot-label">Factura de venta</p>
                    <p className="choco-price-big">{selected.invoice}</p>
                    <p className="choco-note">{longDate(selected.date)}</p>
                </div>
            </div>
            <div className="choco-invoice-parties">
                <div>
                    <p className="choco-foot-label">Cliente</p>
                    <p className="choco-body">{selected.customerName}<br />{selected.phone}<br />{selected.address}, {selected.city}</p>
                </div>
                <div>
                    <p className="choco-foot-label">Pago</p>
                    <p className="choco-body">{selected.method}<br />Ref. {selected.paymentRef}<br />Estado {selected.status}</p>
                </div>
            </div>
            <ul className="choco-summary-lines">
                {selected.items.map((item) => <li key={item.slug}><span>{item.qty} × {item.name}</span><span>{money(item.price * item.qty)}</span></li>)}
                <li><span>Envío</span><span>{selected.shipping ? money(selected.shipping) : 'Gratis'}</span></li>
                <li><span>IVA 19% incluido</span><span>{money(ivaIncluded(selected.total))}</span></li>
                <li className="is-total"><span>Total</span><span>{money(selected.total)}</span></li>
            </ul>
            <p className="choco-note">Factura de demostración. En producción la emite la DIAN con CUFE y resolución de numeración propia.</p>
            <button type="button" className="choco-link as-button" onClick={() => setOpen('')}>Cerrar factura</button>
        </section> : null}

        <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '0.9fr 0.8fr 0.9fr 1.4fr 1fr 1fr 0.6fr' }}>
                <span>Factura</span><span>Pedido</span><span>Fecha</span><span>Cliente</span><span>IVA incluido</span><span>Total</span><span />
            </div>
            {orders.map((order) => <div className="choco-row" key={order.id} style={{ ['--cols' as string]: '0.9fr 0.8fr 0.9fr 1.4fr 1fr 1fr 0.6fr' }}>
                <span data-label="Factura">{order.invoice}</span>
                <span data-label="Pedido">{order.id}</span>
                <span data-label="Fecha">{shortDate(order.date)}</span>
                <span data-label="Cliente">{order.customerName}</span>
                <span data-label="IVA incluido">{money(ivaIncluded(order.total))}</span>
                <span data-label="Total">{money(order.total)}</span>
                <span data-label=""><button type="button" className="choco-link as-button" onClick={() => setOpen(order.id)}>Ver</button></span>
            </div>)}
        </div>
    </AdminLayout>;
}

export function AdminPayments() {
    const { payments } = useStore();
    const approved = payments.filter((payment) => payment.status === 'Aprobado').reduce((sum, payment) => sum + payment.amount, 0);
    return <AdminLayout active="pagos" title="Pagos" subtitle={`${payments.length} transacciones en modo de prueba. Aprobado: ${money(approved)}.`}>
        <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '1.1fr 0.8fr 0.9fr 1fr 1fr 0.9fr' }}>
                <span>Referencia</span><span>Fecha</span><span>Pedido</span><span>Método</span><span>Monto</span><span>Estado</span>
            </div>
            {payments.map((payment) => <div className="choco-row" key={payment.id} style={{ ['--cols' as string]: '1.1fr 0.8fr 0.9fr 1fr 1fr 0.9fr' }}>
                <span data-label="Referencia">{payment.ref}</span>
                <span data-label="Fecha">{shortDate(payment.date)}</span>
                <span data-label="Pedido">{payment.orderId}</span>
                <span data-label="Método">{payment.method}{payment.last4 ? ` · ${payment.last4}` : ''}</span>
                <span data-label="Monto">{money(payment.amount)}</span>
                <span data-label="Estado"><StatusPill status={payment.status} /></span>
            </div>)}
        </div>
        <p className="choco-note">Pasarela Wompi en modo sandbox. Las referencias son de prueba y no hubo movimiento de dinero.</p>
    </AdminLayout>;
}

export function AdminData() {
    const { orders } = useStore();
    return <AdminLayout active="datos" title="Base de datos" subtitle="Seis tablas sostienen la tienda. Estas son las filas que tiene hoy la demostración.">
        <div className="choco-table">
            <div className="choco-row choco-row-head" style={{ ['--cols' as string]: '0.9fr 0.4fr 2.4fr' }}>
                <span>Tabla</span><span>Filas</span><span>Columnas</span>
            </div>
            {dataModel.map((table) => <div className="choco-row" key={table.table} style={{ ['--cols' as string]: '0.9fr 0.4fr 2.4fr' }}>
                <span data-label="Tabla">{table.table}</span>
                <span data-label="Filas">{table.table === 'pedidos' ? orders.length : table.rows}</span>
                <span data-label="Columnas" className="choco-code">{table.fields.join(', ')}</span>
            </div>)}
        </div>
        <section className="choco-card">
            <p className="choco-card-title">Cómo queda en producción</p>
            <p className="choco-body">Esta demostración guarda todo en memoria del navegador para que puedas probarla sin servidor. Para vender de verdad, las mismas tablas viven en Postgres (Supabase o Neon) y el panel y la tienda leen de ahí.</p>
            <pre className="choco-sql">{`create table pedidos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references clientes(id),
  estado text not null default 'pendiente',
  subtotal int not null,
  envio int not null default 0,
  total int not null,
  metodo_pago text not null,
  creado_en timestamptz default now()
);

create table facturas (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid references pedidos(id),
  numero text unique not null,
  iva_incluido int not null,
  total int not null,
  estado text not null default 'emitida'
);`}</pre>
        </section>
        <section className="choco-card">
            <p className="choco-card-title">Pasarela de pagos</p>
            <p className="choco-body">El checkout ya llama a una función de pago con la misma forma que la API de Wompi: monto, método, referencia y estado. Para cobrar de verdad solo faltan tus llaves y el webhook.</p>
            <ul className="choco-list">
                <li>Llave pública de Wompi en el checkout</li>
                <li>Secreto de integridad para firmar el monto</li>
                <li>Webhook en /api/pagos/wompi/eventos para confirmar el pago</li>
            </ul>
        </section>
    </AdminLayout>;
}

export function AdminIntegrations() {
    return <AdminLayout active="integraciones" title="Integraciones de pago" subtitle="Cómo queda la tienda cobrando a la cuenta Nequi del negocio y qué falta para activarlo.">
        <section className="choco-card">
            <p className="choco-card-title">Estado actual</p>
            <p className="choco-body">El checkout ya recibe tarjeta, Nequi y contraentrega, y devuelve tres estados: aprobado, pendiente y rechazado. Hoy corre con el simulador. Para cobrar de verdad faltan las llaves y un servidor pequeño que firme los pagos y reciba los avisos de la pasarela.</p>
            <ul className="choco-list">
                <li>Cuenta de recibir: Nequi {storeConfig.nequi}</li>
                <li>WhatsApp del negocio: {storeConfig.whatsappLabel}</li>
                <li>Proveedor activo: simulador (modo prueba)</li>
            </ul>
        </section>

        <section className="choco-card">
            <p className="choco-card-title">1. Nequi directo (la plata llega a tu Nequi)</p>
            <p className="choco-body">Nequi sí vincula personas naturales. El registro se hace en Negocios Nequi y la respuesta llega en unos 3 días hábiles. Para persona natural piden RUT si lo tienes, cédula, la cuenta Nequi y la autorización de datos. Después habilitan las llaves del API y se hace una certificación por correo antes de pasar a producción.</p>
            <ul className="choco-list">
                <li>Vinculación y documentos: nequi.com.co/negocios/vinculacion</li>
                <li>Documentación del API: docs.conecta.nequi.com.co</li>
                <li>Pago con notificación push en la app del cliente</li>
                <li>El QR Negocios es gratis y sin comisión, pero no cobra automático: el cliente escanea y tú confirmas</li>
            </ul>
            <p className="choco-note">Llaves por llenar en src/config.ts: clientId, clientSecret y apiKey. El webhook queda en {paymentConfig.nequi.webhookPath}.</p>
        </section>

        <section className="choco-card">
            <p className="choco-card-title">2. Wompi (tarjetas y más medios)</p>
            <p className="choco-body">Se abre en línea como persona natural con cédula y RUT, sin Cámara de Comercio. El checkout web se integra con llave pública, referencia única, firma de integridad y webhook. Sirve si quieres recibir tarjetas y no solo Nequi.</p>
            <ul className="choco-list">
                <li>Crear cuenta: wompi.co/es/co/ayuda/como-crear-cuenta</li>
                <li>Llaves y ambientes: docs.wompi.co/docs/colombia/ambientes-y-llaves</li>
                <li>Checkout web: docs.wompi.co/docs/colombia/widget-checkout-web</li>
                <li>Eventos: docs.wompi.co/docs/colombia/eventos</li>
            </ul>
            <p className="choco-note">La cuenta se paga a una cuenta bancaria a tu nombre, no a Nequi. El webhook queda en {paymentConfig.wompi.webhookPath}.</p>
        </section>

        <section className="choco-card">
            <p className="choco-card-title">3. Mercado Pago (la más rápida de abrir)</p>
            <p className="choco-body">La cuenta personal se crea solo con cédula y validación de identidad. Al pasar a cuenta vendedor cobran 3,49% + $900 + IVA por pago acreditado. El Checkout API se integra sin sacar al cliente del sitio.</p>
            <ul className="choco-list">
                <li>Crear cuenta: mercadopago.com.co/ayuda/34746</li>
                <li>Cuenta vendedor y tarifa: mercadopago.com.co/ayuda/todo-sobre-mi-cuenta1_2345</li>
                <li>Checkout API: mercadopago.com.co/developers/es/docs/checkout-api-payments/overview</li>
            </ul>
        </section>

        <section className="choco-card">
            <p className="choco-card-title">Lo que falta para cobrar de verdad</p>
            <ul className="choco-list">
                <li>Un backend pequeño (Node o Supabase) con dos rutas: crear el pago y recibir el webhook</li>
                <li>Guardar los pedidos y las facturas en base de datos, no en el navegador</li>
                <li>Llaves de producción en variables de entorno del servidor</li>
                <li>Facturación electrónica ante la DIAN si quieres factura válida como documento fiscal</li>
            </ul>
            <p className="choco-note">Ninguna de estas cuentas está abierta. Todo quedó con marcadores para que solo pegues las llaves.</p>
        </section>
    </AdminLayout>;
}
