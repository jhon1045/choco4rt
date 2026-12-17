import React from 'react';
import { Link } from 'react-router-dom';
import { FREE_SHIPPING_FROM, cityRates, longDate, money, shippingFor, type Product } from '../data';
import { useStore, type CartLine } from '../store';
import { cardError, detectBrand, formatCard, formatExpiry, processPayment, onlyDigits, type GatewayStatus } from '../payments';
import { Field, Qty, Select, StatusPill } from '../ui';
import { saveOrder, type SavedOrder } from '../api';

const WHATSAPP = 'https://wa.me/573137646630';

export function CartPage() {
    const { cart, products, setQty, removeFromCart, addToCart, cartSubtotal, shipping, cartTotal, city, setCity, cartCount, selectedUnits, allSelected, setLineSelected, setAllSelected } = useStore();
    if (!cart.length) {
        return <section className="choco-empty">
            <h1 className="choco-display is-page">Tu carrito está vacío</h1>
            <p className="choco-body">Escoge un detalle de la tienda y vuelve aquí para pagar.</p>
            <Link to="/tienda" className="choco-btn is-primary">Ver la tienda</Link>
        </section>;
    }

    const ahora = Date.now();
    const ofertaVigente = (product: Product) =>
        Boolean(product.previousPrice && product.offerEndsAt && new Date(product.offerEndsAt).getTime() > ahora);

    const lineas = cart
        .map((line) => ({ line, product: products.find((row) => row.slug === line.slug) }))
        .filter((row): row is { line: CartLine; product: Product } => Boolean(row.product));

    const unidades = cartCount;
    /* El resumen cuenta solo lo marcado, igual que el total. */
    const originalTotal = lineas.reduce((sum, row) => {
        if (!row.line.selected) return sum;
        const base = ofertaVigente(row.product) ? (row.product.previousPrice as number) : row.product.price;
        return sum + base * row.line.qty;
    }, 0);
    const descuento = Math.max(0, originalTotal - cartSubtotal);
    const falta = Math.max(0, FREE_SHIPPING_FROM - cartSubtotal);
    const progreso = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_FROM) * 100));

    const sugeridos = products
        .filter((product) => product.active && product.stock > 0 && !cart.some((line) => line.slug === product.slug))
        .sort((a, b) => (a.category === 'Flores' ? 0 : 1) - (b.category === 'Flores' ? 0 : 1) || a.price - b.price)
        .slice(0, 2);

    return <>
        <div className="choco-cart-page">
            <div className="choco-cart-col">
                <div className="choco-cart-head">
                    <Link to="/tienda" className="choco-cart-back">
                        <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
                        <span className="choco-cart-back-text">Seguir comprando</span>
                    </Link>
                    <span className="choco-cart-slash" aria-hidden="true">/</span>
                    <h1 className="choco-cart-title">
                        <span className="is-desk">Tu carrito de compras</span>
                        <span className="is-mob">Carrito</span> ({unidades})
                    </h1>
                    <span className="choco-cart-secure">
                        <span className="is-desk">Pago seguro con Nequi, Tarjeta o Contraentrega</span>
                        <span className="is-mob">Nequi · Contraentrega</span>
                    </span>
                </div>

                <section className="choco-ship-card">
                    <div className="choco-ship-row">
                        <span className="choco-ship-left">
                            <span className="material-symbols-outlined" aria-hidden="true">local_shipping</span>
                            <span className="choco-ship-msg">
                                {falta > 0
                                    ? '¡Te faltan ' + money(falta) + ' para envío GRATIS'
                                    : '¡Tienes envío GRATIS'}
                                <span className="choco-ship-tail"> en Sabaneta, Envigado, Itagüí y Medellín</span>!
                            </span>
                        </span>
                        <span className="choco-ship-goal">Meta: {money(FREE_SHIPPING_FROM)}</span>
                    </div>
                    <div className="choco-ship-track" role="presentation">
                        <span className="choco-ship-fill" style={{ width: progreso + '%' }} />
                    </div>
                </section>

                <section className="choco-cart-list">
                    <div className="choco-cart-listhead">
                        <label className="choco-cart-selall">
                            <input type="checkbox" checked={allSelected} onChange={(event) => setAllSelected(event.target.checked)} />
                            <span>Seleccionar todo ({cartCount} {cartCount === 1 ? 'producto' : 'productos'})</span>
                        </label>
                        <span className="choco-cart-listhead-count">{unidades} {unidades === 1 ? 'producto' : 'productos'}</span>
                        <span className="choco-cart-listhead-desk">Despacho desde Taller Sabaneta</span>
                    </div>
                    {lineas.map(({ line, product }) => {
                        const total = product.price * line.qty;
                        const anterior = ofertaVigente(product) ? (product.previousPrice as number) * line.qty : 0;
                        return <article className={'choco-cart-line' + (line.selected ? '' : ' is-unsel')} key={line.slug}>
                            <label className="choco-cart-line-check">
                                <input
                                    type="checkbox"
                                    checked={line.selected}
                                    onChange={(event) => setLineSelected(line.slug, event.target.checked)}
                                    aria-label={'Incluir ' + product.name + ' en el pedido'}
                                />
                            </label>
                            <img className="choco-cart-line-img" src={product.photo} alt={product.name} />
                            <div className="choco-cart-line-body">
                                <div className="choco-cart-line-top">
                                    <h2 className="choco-cart-line-name">{product.name}</h2>
                                    <button type="button" className="choco-cart-line-del" aria-label={'Quitar ' + product.name + ' del carrito'} onClick={() => removeFromCart(line.slug)}>
                                        <span className="material-symbols-outlined" aria-hidden="true">delete</span>
                                    </button>
                                </div>
                                <span className="choco-cart-line-meta">{product.category} · {product.details[0]?.value ?? 'Hecho a mano en Sabaneta'}</span>
                                <div className="choco-cart-line-bottom">
                                    <div className="choco-cart-line-prices">
                                        <span className="choco-cart-line-price">{money(total)}</span>
                                        {anterior > 0 ? <>
                                            <span className="choco-cart-line-was">{money(anterior)}</span>
                                            <span className="choco-cart-line-off">-{Math.round((1 - product.price / (product.previousPrice as number)) * 100)}%</span>
                                        </> : null}
                                    </div>
                                    <Qty value={line.qty} onChange={(next) => setQty(line.slug, next)} max={Math.max(1, product.stock)} />
                                </div>
                            </div>
                        </article>;
                    })}
                </section>

            </div>

            {/* La celda ocupa toda la fila para que el resumen pegajoso se detenga al final de su columna. */}
            <div className="choco-cart-slot">
            <aside className="choco-cart-summary">
                <h2 className="choco-cart-summary-title">Resumen del pedido</h2>
                <label className="choco-cart-city">
                    <span>Ciudad de entrega</span>
                    <select value={city} onChange={(event) => setCity(event.target.value)}>
                        {['Sabaneta', ...cityRates.filter((row) => row.city !== 'Sabaneta').map((row) => row.city), 'Recoger en Sabaneta'].map((option) => (
                            <option key={option} value={option}>{option}</option>
                        ))}
                    </select>
                </label>
                <div className="choco-cart-rows">
                    {descuento > 0 ? <>
                        <div className="choco-cart-row"><span>Precio original ({selectedUnits})</span><span className="is-was">{money(originalTotal)}</span></div>
                        <div className="choco-cart-row"><span>Descuento ofertas</span><span className="is-off">-{money(descuento)}</span></div>
                    </> : <div className="choco-cart-row"><span>Subtotal ({selectedUnits} {selectedUnits === 1 ? 'producto' : 'productos'})</span><span>{money(cartSubtotal)}</span></div>}
                    <div className="choco-cart-row"><span>Envío {city}</span><span>{shipping === 0 ? 'Gratis' : money(shipping)}</span></div>
                </div>
                <div className="choco-cart-grand">
                    <span>Total a pagar</span>
                    <span className="choco-cart-grand-value">{money(cartTotal)}</span>
                </div>
                {descuento > 0 ? <div className="choco-cart-save">
                    <span className="material-symbols-outlined" aria-hidden="true">savings</span>
                    <span>Estás ahorrando {money(descuento)} en este pedido</span>
                </div> : null}
                <div className="choco-cart-actions">
                    {selectedUnits > 0
                        ? <Link to="/checkout" className="choco-cart-pay">
                            <span className="material-symbols-outlined" aria-hidden="true">lock</span>
                            <span className="choco-cart-pay-label">Finalizar pedido · {money(cartTotal)}</span>
                        </Link>
                        : <span className="choco-cart-pay is-off" aria-disabled="true">
                            <span className="material-symbols-outlined" aria-hidden="true">lock</span>
                            <span className="choco-cart-pay-label">Marca un producto para pagar</span>
                        </span>}
                    <a className="choco-cart-wa" href={WHATSAPP} target="_blank" rel="noreferrer">
                        <span className="material-symbols-outlined" aria-hidden="true">chat</span>
                        <span>Enviar pedido por WhatsApp</span>
                    </a>
                </div>
                <div className="choco-cart-paymethods">
                    <span>Métodos de pago disponibles:</span>
                    <div>
                        <span>Nequi 304 427 6939</span>
                        <span>Tarjeta</span>
                        <span>Contraentrega</span>
                    </div>
                </div>
            </aside>
            </div>
            {sugeridos.length ? <section className={'choco-cart-upsell' + (falta > 0 ? '' : ' is-free')}>
                <span className="choco-cart-upsell-eyebrow">Completa y gana envío gratis</span>
                <div className="choco-cart-upsell-head">
                    <span className="choco-cart-upsell-title">
                        <span className="material-symbols-outlined" aria-hidden="true">bolt</span>
                        <h2>{falta > 0 ? 'Completa tu regalo y desbloquea envío gratis' : 'Completa tu regalo'}</h2>
                    </span>
                    <span className="choco-cart-upsell-goal">{falta > 0 ? 'Faltan ' + money(falta) : 'Envío gratis desbloqueado'}</span>
                </div>
                <div className="choco-cart-upsell-grid">
                    {sugeridos.map((product) => <div className="choco-cart-upsell-item" key={product.slug}>
                        <img src={product.photo} alt={product.name} />
                        <div className="choco-cart-upsell-copy">
                            <span className="choco-cart-upsell-name">{product.name}</span>
                            <span className="choco-cart-upsell-price">{money(product.price)}</span>
                        </div>
                        <button type="button" className="choco-cart-upsell-add" onClick={() => addToCart(product.slug)}>+ Agregar</button>
                    </div>)}
                </div>
            </section> : null}
        </div>

        <div className="choco-cart-bar">
            <div className="choco-cart-bar-total">
                <span>Total</span>
                <strong>{money(cartTotal)}</strong>
            </div>
            <a className="choco-cart-bar-wa" href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Enviar pedido por WhatsApp">
                <span className="material-symbols-outlined" aria-hidden="true">chat</span>
            </a>
            {selectedUnits > 0
                ? <Link to="/checkout" className="choco-cart-bar-pay">
                    <span className="material-symbols-outlined" aria-hidden="true">lock</span>
                    <span className="choco-cart-pay-label">Finalizar pedido</span>
                </Link>
                : <span className="choco-cart-bar-pay is-off" aria-disabled="true">
                    <span className="material-symbols-outlined" aria-hidden="true">lock</span>
                    <span className="choco-cart-pay-label">Finalizar pedido</span>
                </span>}
        </div>
    </>;
}

type Errors = Record<string, string | null>;

export function CheckoutPage() {
    const { cart, selectedLines, products, cartSubtotal, shipping, cartTotal, city, setCity, placeOrder, lastOrderId } = useStore();
    const unidades = selectedLines.reduce((sum, line) => sum + line.qty, 0);
    const [form, setForm] = React.useState({ name: '', phone: '', email: '', address: '', notes: '' });
    /* Domicilio o recogida en el taller: la recogida no cobra envío. */
    const [entrega, setEntrega] = React.useState<'domicilio' | 'taller'>('domicilio');
    const [ciudadDom, setCiudadDom] = React.useState(city);
    const [method, setMethod] = React.useState<'Tarjeta' | 'Nequi' | 'Contraentrega'>('Tarjeta');
    const [card, setCard] = React.useState({ number: '', expiry: '', cvv: '', holder: '' });
    const [errors, setErrors] = React.useState<Errors>({});
    const [busy, setBusy] = React.useState(false);
    const [result, setResult] = React.useState<{ ok: boolean; status: GatewayStatus; message: string } | null>(null);
    const [placedId, setPlacedId] = React.useState('');
    const [saved, setSaved] = React.useState<SavedOrder | null>(null);
    const [savedError, setSavedError] = React.useState('');

    if (placedId) return <OrderView id={placedId} saved={saved} savedError={savedError} />;

    if (!selectedLines.length) {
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
        if (entrega === 'domicilio' && form.address.trim().length < 6) next.address = 'Escribe la dirección con número y referencia.';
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
            address: entrega === 'taller' ? 'Recoge en el taller de Sabaneta' : form.address,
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
                direccion: entrega === 'taller' ? 'Recoge en el taller de Sabaneta' : form.address,
                ciudad: city,
                notas: form.notes,
                metodoPago: method === 'Tarjeta' ? 'tarjeta' : method === 'Nequi' ? 'nequi' : 'contraentrega',
                items: selectedLines.map((line) => ({ slug: line.slug, cantidad: line.qty })),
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
        <div className="choco-cart-head choco-co-head">
            <Link to="/carrito" className="choco-cart-back">
                <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
                <span className="choco-cart-back-text">Volver al carrito</span>
            </Link>
            <span className="choco-cart-slash" aria-hidden="true">/</span>
            <h1 className="choco-cart-title">Finalizar pedido</h1>
            <span className="choco-cart-secure">
                <span className="is-desk">Pago seguro con Nequi, Tarjeta o Contraentrega</span>
                <span className="is-mob">Pago seguro</span>
            </span>
        </div>
        <div className="choco-checkout">
            <div className="choco-checkout-form">
                <section className="choco-card">
                    <p className="choco-card-title">1. Método de entrega</p>
                    <div className="choco-deliv">
                        <button
                            type="button"
                            className={`choco-deliv-opt${entrega === 'domicilio' ? ' is-on' : ''}`}
                            onClick={() => { setEntrega('domicilio'); setCity(ciudadDom || 'Sabaneta'); }}
                            aria-pressed={entrega === 'domicilio'}
                        >
                            <span className="choco-deliv-name">
                                <span className="material-symbols-outlined" aria-hidden="true">local_shipping</span>
                                Domicilio 24 horas
                            </span>
                            <span className="choco-deliv-price">{shippingFor(ciudadDom, cartSubtotal) === 0 ? 'Gratis' : money(shippingFor(ciudadDom, cartSubtotal))}</span>
                        </button>
                        <button
                            type="button"
                            className={`choco-deliv-opt${entrega === 'taller' ? ' is-on' : ''}`}
                            onClick={() => { setCiudadDom(city === 'Recoger en Sabaneta' ? ciudadDom : city); setEntrega('taller'); setCity('Recoger en Sabaneta'); }}
                            aria-pressed={entrega === 'taller'}
                        >
                            <span className="choco-deliv-name">
                                <span className="material-symbols-outlined" aria-hidden="true">storefront</span>
                                Recoger en taller
                            </span>
                            <span className="choco-deliv-price is-ok">Gratis · $ 0</span>
                        </button>
                    </div>

                    <div className="choco-form-grid">
                        <Field label="Nombre completo" value={form.name} onChange={set('name')} placeholder="Camila Restrepo" error={errors.name} autoComplete="name" />
                        <Field label="WhatsApp de contacto" value={form.phone} onChange={set('phone')} placeholder="300 123 4567" inputMode="tel" error={errors.phone} autoComplete="tel" />
                        <Field label="Correo (opcional)" value={form.email} onChange={set('email')} placeholder="tucorreo@gmail.com" inputMode="email" error={errors.email} autoComplete="email" />
                        {entrega === 'domicilio' ? <Select label="Municipio" value={ciudadDom} onChange={(value) => { setCiudadDom(value); setCity(value); }} options={['Sabaneta', ...cityRates.filter((row) => row.city !== 'Sabaneta').map((row) => row.city)]} /> : null}
                        {entrega === 'domicilio' ? <div className="choco-span-2">
                            <Field label="Dirección y apto / referencia" value={form.address} onChange={set('address')} placeholder="Calle 75 sur # 43-12, apto 201" error={errors.address} autoComplete="street-address" />
                        </div> : <p className="choco-note choco-span-2">Recoges en el taller de Sabaneta. Te avisamos por WhatsApp cuando tu pedido esté listo.</p>}
                        <div className="choco-span-2">
                            <Field label="Mensaje para la tarjeta escrita a mano (opcional)" value={form.notes} onChange={set('notes')} placeholder="Feliz cumple, mamá." />
                        </div>
                    </div>
                </section>

                <section className="choco-card">
                    <p className="choco-card-title">2. Método de pago</p>
                    <div className="choco-methods">
                        {([
                            { id: 'Nequi', title: 'Nequi', note: 'Confirmación al instante' },
                            { id: 'Tarjeta', title: 'Tarjeta', note: 'Débito o crédito' },
                            { id: 'Contraentrega', title: 'Contraentrega', note: 'Paga al recibir' },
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

                    {method === 'Nequi' ? <div className="choco-nequi">
                        <span>Cuenta Nequi oficial:</span>
                        <strong>304 427 6939</strong>
                    </div> : null}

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
                        <Field label="Vencimiento" value={card.expiry} onChange={(value) => setCard((current) => ({ ...current, expiry: formatExpiry(value) }))} placeholder="12/28" inputMode="numeric" maxLength={5} />
                        <Field label="CVV" value={card.cvv} onChange={(value) => setCard((current) => ({ ...current, cvv: onlyDigits(value).slice(0, 4) }))} placeholder="123" inputMode="numeric" maxLength={4} />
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
                <p className="choco-summary-title">Tu pedido ({unidades})</p>
                <ul className="choco-summary-lines is-thumbs">
                    {selectedLines.map((line) => {
                        const product = products.find((row) => row.slug === line.slug);
                        if (!product) return null;
                        return <li key={line.slug}>
                            <img src={product.photo} alt={product.name} loading="lazy" decoding="async" />
                            <span className="choco-sum-line-copy">{line.qty} × {product.name}</span>
                            <span className="choco-sum-line-price">{money(product.price * line.qty)}</span>
                        </li>;
                    })}
                </ul>
                <dl className="choco-totals">
                    <div><dt>Subtotal</dt><dd>{money(cartSubtotal)}</dd></div>
                    <div><dt>{entrega === 'taller' ? 'Recogida en el taller' : `Envío a ${ciudadDom}`}</dt><dd>{shipping === 0 ? 'Gratis' : money(shipping)}</dd></div>
                    <div className="is-grand"><dt>Total a pagar</dt><dd>{money(cartTotal)}</dd></div>
                </dl>
                <button type="button" className="choco-btn is-primary is-block" onClick={() => void submit()} disabled={busy}>
                    {busy ? 'Procesando pago…' : `Confirmar pedido · ${money(cartTotal)}`}
                </button>
                <p className="choco-note">Pasarela en modo de prueba. Al pagar se genera el pedido y la factura.</p>
            </aside>
        </div>

        {/* Barra fija en celular con el total y el botón de pagar, como el mockup. */}
        <div className="choco-cart-bar">
            <div className="choco-cart-bar-total"><span>Total</span><strong>{money(cartTotal)}</strong></div>
            <a className="choco-cart-bar-wa" href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Escribir por WhatsApp">
                <span className="material-symbols-outlined" aria-hidden="true">chat</span>
            </a>
            <button type="button" className="choco-cart-bar-pay" onClick={() => void submit()} disabled={busy}>
                <span className="material-symbols-outlined" aria-hidden="true">lock</span>
                {busy ? 'Procesando…' : 'Confirmar pedido'}
            </button>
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
