import React from 'react';
import { Link } from 'react-router-dom';
import { FREE_SHIPPING_FROM, cityRates, longDate, money } from '../data';
import { useStore } from '../store';
import { cardError, detectBrand, formatCard, formatExpiry, processPayment, onlyDigits, type GatewayStatus } from '../payments';
import { Field, Qty, Select, StatusPill } from '../ui';
import { saveOrder, type SavedOrder } from '../api';

const WHATSAPP = 'https://wa.me/573137646630';

export function CartPage() {
    const { cart, products, setQty, removeFromCart, cartSubtotal, shipping, cartTotal, city, setCity } = useStore();
    if (!cart.length) {
        return <section className="choco-empty">
            <h1 className="choco-display is-page">Tu carrito está vacío</h1>
            <p className="choco-body">Escoge un detalle de la tienda y vuelve aquí para pagar.</p>
            <Link to="/tienda" className="choco-btn is-primary">Ver la tienda</Link>
        </section>;
    }
    return <>
        <header className="choco-page-head">
            <p className="choco-eyebrow">Carrito</p>
            <h1 className="choco-display is-page">Revisa tu pedido</h1>
        </header>
        <div className="choco-cart-layout">
            <div className="choco-lines">
                {cart.map((line) => {
                    const product = products.find((row) => row.slug === line.slug);
                    if (!product) return null;
                    return <div className="choco-line" key={line.slug}>
                        <img src={product.photo} alt={product.name} />
                        <div className="choco-line-copy">
                            <p className="choco-line-name">{product.name}</p>
                            <p className="choco-line-meta">{money(product.price)} por unidad</p>
                            <button type="button" className="choco-link as-button" onClick={() => removeFromCart(line.slug)}>Quitar</button>
                        </div>
                        <div className="choco-line-side">
                            <Qty value={line.qty} onChange={(next) => setQty(line.slug, next)} max={Math.max(1, product.stock)} />
                            <p className="choco-line-total">{money(product.price * line.qty)}</p>
                        </div>
                    </div>;
                })}
            </div>
            <aside className="choco-summary">
                <p className="choco-summary-title">Resumen</p>
                <Select label="Ciudad de entrega" value={city} onChange={setCity} options={['Sabaneta', ...cityRates.filter((row) => row.city !== 'Sabaneta').map((row) => row.city), 'Recoger en Sabaneta']} />
                <dl className="choco-totals">
                    <div><dt>Subtotal</dt><dd>{money(cartSubtotal)}</dd></div>
                    <div><dt>Envío</dt><dd>{shipping === 0 ? 'Gratis' : money(shipping)}</dd></div>
                    <div className="is-grand"><dt>Total</dt><dd>{money(cartTotal)}</dd></div>
                </dl>
                {cartSubtotal < FREE_SHIPPING_FROM ? <p className="choco-note">Te faltan {money(FREE_SHIPPING_FROM - cartSubtotal)} para el envío gratis.</p> : null}
                <Link to="/checkout" className="choco-btn is-primary is-block">Continuar al pago</Link>
                <p className="choco-note">Pagos en modo de prueba. No se cobra dinero real.</p>
            </aside>
        </div>
    </>;
}

type Errors = Record<string, string | null>;

export function CheckoutPage() {
    const { cart, products, cartSubtotal, shipping, cartTotal, city, setCity, placeOrder, lastOrderId } = useStore();
    const [form, setForm] = React.useState({ name: '', phone: '', email: '', address: '', notes: '' });
    const [method, setMethod] = React.useState<'Tarjeta' | 'Nequi' | 'Contraentrega'>('Tarjeta');
    const [card, setCard] = React.useState({ number: '', expiry: '', cvv: '', holder: '' });
    const [errors, setErrors] = React.useState<Errors>({});
    const [busy, setBusy] = React.useState(false);
    const [result, setResult] = React.useState<{ ok: boolean; status: GatewayStatus; message: string } | null>(null);
    const [placedId, setPlacedId] = React.useState('');
    const [saved, setSaved] = React.useState<SavedOrder | null>(null);
    const [savedError, setSavedError] = React.useState('');

    if (placedId) return <OrderView id={placedId} saved={saved} savedError={savedError} />;

    if (!cart.length) {
        return <section className="choco-empty">
            <h1 className="choco-display is-page">No hay nada para pagar</h1>
            <p className="choco-body">Agrega un producto y vuelve al pago.</p>
            <Link to="/tienda" className="choco-btn is-primary">Ver la tienda</Link>
        </section>;
    }

    const set = (key: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

    const validate = () => {
        const next: Errors = {};
        if (form.name.trim().length < 3) next.name = 'Escribe tu nombre completo.';
        if (onlyDigits(form.phone).length < 10) next.phone = 'Escribe un celular de 10 dígitos.';
        if (form.email && !form.email.includes('@')) next.email = 'Revisa el correo.';
        if (form.address.trim().length < 6) next.address = 'Escribe la dirección con número y referencia.';
        if (method === 'Tarjeta') {
            const problem = cardError(card.number, card.expiry, card.cvv, card.holder);
            if (problem) next.card = problem;
        }
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const submit = async () => {
        setResult(null);
        if (!validate()) return;
        setBusy(true);
        const payment = await processPayment({ method, amount: cartTotal, card });
        setBusy(false);
        setResult({ ok: payment.ok, status: payment.status, message: payment.message });
        if (!payment.ok) return;
        const id = placeOrder({
            name: form.name,
            phone: form.phone,
            email: form.email || 'sin correo',
            address: form.address,
            city,
            notes: form.notes,
            method,
            paymentRef: payment.ref,
            paymentStatus: payment.status === 'Pendiente' ? 'Pendiente' : 'Aprobado',
            last4: payment.last4,
        });
        setPlacedId(id);
        try {
            const stored = await saveOrder({
                nombre: form.name,
                telefono: form.phone,
                email: form.email,
                direccion: form.address,
                ciudad: city,
                notas: form.notes,
                metodoPago: method === 'Tarjeta' ? 'tarjeta' : method === 'Nequi' ? 'nequi' : 'contraentrega',
                items: cart.map((line) => ({ slug: line.slug, cantidad: line.qty })),
                referenciaPago: payment.ref,
                pagoEstado: payment.status === 'Aprobado' ? 'aprobado' : payment.status === 'Rechazado' ? 'rechazado' : 'pendiente',
                ultimos4: payment.last4,
            });
            if (stored) setSaved(stored);
        } catch (error) {
            setSavedError(error instanceof Error ? error.message : 'No se pudo guardar en la base');
        }
    };

    return <>
        <header className="choco-page-head">
            <p className="choco-eyebrow">Pago</p>
            <h1 className="choco-display is-page">Datos de entrega y pago</h1>
        </header>
        <div className="choco-checkout">
            <div className="choco-checkout-form">
                <section className="choco-card">
                    <p className="choco-card-title">1. ¿Para quién es?</p>
                    <div className="choco-form-grid">
                        <Field label="Nombre y apellido" value={form.name} onChange={set('name')} placeholder="Camila Restrepo" error={errors.name} autoComplete="name" />
                        <Field label="Celular" value={form.phone} onChange={set('phone')} placeholder="300 123 4567" inputMode="tel" error={errors.phone} autoComplete="tel" />
                        <Field label="Correo (opcional)" value={form.email} onChange={set('email')} placeholder="tucorreo@gmail.com" inputMode="email" error={errors.email} autoComplete="email" />
                        <Select label="Ciudad de entrega" value={city} onChange={setCity} options={['Sabaneta', ...cityRates.filter((row) => row.city !== 'Sabaneta').map((row) => row.city), 'Recoger en Sabaneta']} />
                        <div className="choco-span-2">
                            <Field label="Dirección" value={form.address} onChange={set('address')} placeholder="Calle 75 sur # 43-12, apto 201" error={errors.address} autoComplete="street-address" />
                        </div>
                        <div className="choco-span-2">
                            <Field label="Notas para el domiciliario o el mensaje de la tarjeta" value={form.notes} onChange={set('notes')} placeholder="Timbre 2B. La tarjeta dice: Feliz cumple, mamá." />
                        </div>
                    </div>
                </section>

                <section className="choco-card">
                    <p className="choco-card-title">2. ¿Cómo pagas?</p>
                    <div className="choco-methods">
                        {([
                            { id: 'Tarjeta', title: 'Tarjeta', note: 'Crédito o débito, pago inmediato' },
                            { id: 'Nequi', title: 'Nequi', note: 'Confirmas en tu celular' },
                            { id: 'Contraentrega', title: 'Contraentrega', note: 'Pagas en efectivo al recibir' },
                        ] as const).map((option) => (
                            <button
                                key={option.id}
                                type="button"
                                className={`choco-method${method === option.id ? ' is-on' : ''}`}
                                onClick={() => setMethod(option.id)}
                                aria-pressed={method === option.id}
                            >
                                <span className="choco-method-title">{option.title}</span>
                                <span className="choco-method-note">{option.note}</span>
                            </button>
                        ))}
                    </div>

                    {method === 'Tarjeta' ? <div className="choco-form-grid">
                        <div className="choco-span-2">
                            <Field
                                label="Número de tarjeta"
                                value={card.number}
                                onChange={(value) => setCard((current) => ({ ...current, number: formatCard(value) }))}
                                placeholder="4242 4242 4242 4242"
                                inputMode="numeric"
                                maxLength={19}
                                hint={`${detectBrand(card.number)} · modo prueba`}
                                error={errors.card}
                            />
                        </div>
                        <Field label="Vence" value={card.expiry} onChange={(value) => setCard((current) => ({ ...current, expiry: formatExpiry(value) }))} placeholder="12/28" inputMode="numeric" maxLength={5} />
                        <Field label="Código de seguridad" value={card.cvv} onChange={(value) => setCard((current) => ({ ...current, cvv: onlyDigits(value).slice(0, 4) }))} placeholder="123" inputMode="numeric" maxLength={4} />
                        <div className="choco-span-2">
                            <Field label="Nombre en la tarjeta" value={card.holder} onChange={(value) => setCard((current) => ({ ...current, holder: value }))} placeholder="CAMILA RESTREPO" autoComplete="cc-name" />
                        </div>
                    </div> : null}

                    {method === 'Nequi' ? <p className="choco-note">En producción el cliente recibe la notificación de Nequi y aprueba el pago. En modo prueba se aprueba al instante.</p> : null}
                    {method === 'Contraentrega' ? <p className="choco-note">Disponible en Sabaneta, Envigado, Itagüí y La Estrella. Pagas en efectivo cuando recibes.</p> : null}

                    {method === 'Tarjeta' ? <p className="choco-note">Tarjetas de prueba: 4242 4242 4242 4242 aprueba y 4111 1111 1111 1111 rechaza. No se cobra dinero real.</p> : null}
                    {result && !result.ok ? <p className="choco-error">{result.message}</p> : null}
                </section>
            </div>

            <aside className="choco-summary is-sticky">
                <p className="choco-summary-title">Tu pedido</p>
                <ul className="choco-summary-lines">
                    {cart.map((line) => {
                        const product = products.find((row) => row.slug === line.slug);
                        if (!product) return null;
                        return <li key={line.slug}>
                            <span>{line.qty} × {product.name}</span>
                            <span>{money(product.price * line.qty)}</span>
                        </li>;
                    })}
                </ul>
                <dl className="choco-totals">
                    <div><dt>Subtotal</dt><dd>{money(cartSubtotal)}</dd></div>
                    <div><dt>Envío a {city}</dt><dd>{shipping === 0 ? 'Gratis' : money(shipping)}</dd></div>
                    <div className="is-grand"><dt>Total</dt><dd>{money(cartTotal)}</dd></div>
                </dl>
                <button type="button" className="choco-btn is-primary is-block" onClick={() => void submit()} disabled={busy}>
                    {busy ? 'Procesando pago…' : method === 'Contraentrega' ? 'Confirmar pedido' : `Pagar ${money(cartTotal)}`}
                </button>
                <p className="choco-note">Pasarela en modo de prueba. Al pagar se genera el pedido y la factura.</p>
            </aside>
        </div>
    </>;
}

export function OrderView({ id, saved, savedError }: { id: string; saved?: SavedOrder | null; savedError?: string }) {
    const { orders, payments, lastOrderId } = useStore();
    const order = orders.find((row) => row.id === id) ?? orders.find((row) => row.id === lastOrderId);
    if (!order) return <section className="choco-empty"><h1 className="choco-display is-page">Pedido no encontrado</h1><Link to="/tienda" className="choco-btn">Ver la tienda</Link></section>;
    const payment = payments.find((row) => row.orderId === order.id);
    return <>
        <section className="choco-confirm">
            <span className="choco-confirm-mark">✓</span>
            <h1 className="choco-display is-page">Pedido {saved?.numero ?? order.id} confirmado</h1>
            <p className="choco-lede">Gracias, {order.customerName.split(' ')[0]}. Te escribimos por WhatsApp al {order.phone} para coordinar la entrega.</p>
            <div className="choco-confirm-grid">
                <div>
                    <p className="choco-foot-label">Entrega</p>
                    <p className="choco-body">{order.address}<br />{order.city}<br />{longDate(order.date)}</p>
                </div>
                <div>
                    <p className="choco-foot-label">Estado</p>
                    <p><StatusPill status={order.status} /></p>
                    <p className="choco-note">Factura {saved?.factura ?? order.invoice} · Pago {payment ? payment.ref : order.paymentRef}</p>
                    {saved ? <p className="choco-note">Guardado en la base de datos</p> : null}
                    {!saved && !savedError ? <p className="choco-note">Guardando el pedido en la base…</p> : null}
                    {savedError ? <p className="choco-error">{savedError}</p> : null}
                </div>
                <div>
                    <p className="choco-foot-label">Total</p>
                    <p className="choco-price-big">{money(order.total)}</p>
                    <p className="choco-note">{order.method}</p>
                </div>
            </div>
            <ul className="choco-summary-lines">
                {order.items.map((item) => <li key={item.slug}><span>{item.qty} × {item.name}</span><span>{money(item.price * item.qty)}</span></li>)}
            </ul>
            <div className="choco-actions">
                <Link to="/tienda" className="choco-btn">Seguir comprando</Link>
                <a className="choco-btn is-primary" href={WHATSAPP} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
            </div>
        </section>
    </>;
}
