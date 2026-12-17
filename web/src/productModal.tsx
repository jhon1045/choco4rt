import React from 'react';
import { FREE_SHIPPING_FROM, money, type Product } from './data';
import { useStore } from './store';
import { Qty } from './ui';

/* Variantes: bloque listo pero apagado. Se enciende cuando Jhon confirme los valores reales. */
export const MOSTRAR_VARIANTES = false;
const VARIANTES: { chocolate: string[]; lazo: string[] } = { chocolate: [], lazo: [] };

function ofertaVigente(product: Product) {
    if (!product.previousPrice || !product.offerEndsAt) return 0;
    if (product.previousPrice <= product.price) return 0;
    if (new Date(product.offerEndsAt).getTime() <= Date.now()) return 0;
    return Math.round((1 - product.price / product.previousPrice) * 100);
}

export function ProductModal() {
    const { products, quickView, closeQuickView, addToCart, cartSubtotal } = useStore();
    const product = quickView ? products.find((row) => row.slug === quickView) : undefined;

    const panelRef = React.useRef<HTMLDivElement>(null);
    const [qty, setQty] = React.useState(1);

    const cerrar = React.useCallback(() => closeQuickView(), [closeQuickView]);

    React.useEffect(() => { setQty(1); }, [product?.slug]);

    React.useEffect(() => {
        if (!product) return;
        const previo = document.activeElement as HTMLElement | null;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        panelRef.current?.focus();

        const enfocables = () => Array.from(
            panelRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [],
        );

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') { event.preventDefault(); cerrar(); return; }
            if (event.key !== 'Tab') return;
            const items = enfocables();
            if (!items.length) return;
            const primero = items[0];
            const ultimo = items[items.length - 1];
            if (event.shiftKey && document.activeElement === primero) { event.preventDefault(); ultimo.focus(); }
            else if (!event.shiftKey && document.activeElement === ultimo) { event.preventDefault(); primero.focus(); }
        };

        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = overflow;
            previo?.focus?.();
        };
    }, [product, cerrar]);

    if (!product) return null;

    const pct = ofertaVigente(product);
    const totalModal = product.price * qty;
    const conEste = cartSubtotal + totalModal;
    const falta = Math.max(0, FREE_SHIPPING_FROM - conEste);
    const avance = Math.min(100, Math.round((conEste / FREE_SHIPPING_FROM) * 100));
    const agotado = product.stock === 0;

    const relacionado = products.find((row) => row.slug !== product.slug && row.stock > 0 && row.category === product.category)
        ?? products.find((row) => row.slug !== product.slug && row.stock > 0);

    return <div className="choco-modal-bg" onClick={cerrar} role="presentation">
        <div
            className="choco-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="choco-modal-title"
            tabIndex={-1}
            ref={panelRef}
            onClick={(event) => event.stopPropagation()}
        >
            <span className="choco-modal-grip" aria-hidden="true" />

            <div className="choco-modal-head">
                <h2 className="choco-modal-title" id="choco-modal-title">{product.name}</h2>
                <button type="button" className="choco-modal-close" onClick={cerrar} aria-label="Cerrar">
                    <span className="material-symbols-outlined" aria-hidden="true">close</span>
                </button>
            </div>

            <div className="choco-modal-top">
                <div className="choco-modal-photo">
                    <img src={product.photo} alt={product.name} decoding="async" />
                    {product.badge ? <span className="choco-tile-badge">{product.badge}</span> : null}
                </div>
                <div className="choco-modal-info">
                    <p className="choco-modal-cat">{product.category}</p>
                    <p className="choco-modal-price">{money(product.price)}</p>
                    {pct > 0 ? <p className="choco-modal-was">
                        <s>{money(product.previousPrice as number)}</s>
                        <span className="choco-modal-off">-{pct}%</span>
                    </p> : null}
                    <p className="choco-modal-stock">{agotado ? 'Agotado por hoy' : `${product.stock} disponibles`}</p>
                </div>
            </div>

            <div className="choco-ship">
                <div className="choco-ship-row">
                    <span className="material-symbols-outlined choco-ship-icon" aria-hidden="true">local_shipping</span>
                    <p className="choco-ship-text" aria-live="polite">
                        {falta > 0
                            ? <>Faltan <b>{money(falta)}</b> para envío GRATIS</>
                            : <>Ya tienes <b>envío GRATIS</b></>}
                    </p>
                </div>
                <div
                    className="choco-ship-bar"
                    role="progressbar"
                    aria-label="Progreso hacia el envío gratis"
                    aria-valuemin={0}
                    aria-valuemax={FREE_SHIPPING_FROM}
                    aria-valuenow={Math.min(conEste, FREE_SHIPPING_FROM)}
                >
                    <span style={{ width: `${avance}%` }} />
                </div>
            </div>

            <div className="choco-modal-buy">
                <Qty value={qty} onChange={(next) => setQty(Math.max(1, next))} max={Math.max(1, product.stock)} />
                <button
                    type="button"
                    className="choco-btn is-primary choco-modal-add"
                    disabled={agotado}
                    onClick={() => {
                        addToCart(product.slug, qty);
                        cerrar();
                    }}
                >
                    <span className="material-symbols-outlined" aria-hidden="true">add_shopping_cart</span>
                    {agotado ? 'Agotado' : <>Agregar al carrito · {money(totalModal)}</>}
                </button>
            </div>

            {relacionado ? <div className="choco-rel">
                <p className="choco-rel-label">Combínalo con</p>
                <div className="choco-rel-card">
                    <img src={relacionado.photo} alt={relacionado.name} loading="lazy" decoding="async" />
                    <div className="choco-rel-copy">
                        <p className="choco-rel-name">{relacionado.name}</p>
                        <p className="choco-rel-price">{money(relacionado.price)}</p>
                    </div>
                    <button type="button" className="choco-btn is-small" onClick={() => addToCart(relacionado.slug, 1)}>+ Añadir</button>
                </div>
            </div> : null}

            {MOSTRAR_VARIANTES && (VARIANTES.chocolate.length || VARIANTES.lazo.length) ? <div className="choco-variants">
                {VARIANTES.chocolate.length ? <div>
                    <p className="choco-rel-label">Tipo de chocolate</p>
                    <div className="choco-chips">{VARIANTES.chocolate.map((valor) => <button key={valor} type="button" className="choco-chip">{valor}</button>)}</div>
                </div> : null}
                {VARIANTES.lazo.length ? <div>
                    <p className="choco-rel-label">Color del lazo</p>
                    <div className="choco-chips">{VARIANTES.lazo.map((valor) => <button key={valor} type="button" className="choco-chip">{valor}</button>)}</div>
                </div> : null}
            </div> : null}
        </div>
    </div>;
}
