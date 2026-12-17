import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { money, type Product } from '../data';
import banner from '../photos/hero-1.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

/* Banner único, sin rotación: foto real del taller, degradado y texto encima. */
export function HeroBanner() {
    return <section className="choco-banner">
        <img src={banner} alt="Cajas de corazones de chocolate hechas a mano en Sabaneta" width={1200} height={520} fetchPriority="high" decoding="async" />
        <div className="choco-banner-copy">
            <div className="choco-banner-top">
                <span className="choco-banner-badge">Cajas personalizadas</span>
                <span className="choco-banner-eyebrow">Hecho a mano en Sabaneta, Antioquia</span>
            </div>
            <h1 className="choco-banner-title">Transformamos tus sentimientos en chocolate.</h1>
            <p className="choco-banner-text">Corazones, rosas, fresas y cajas armadas a tu gusto. Escoges el detalle, pagas en línea con Nequi o tarjeta y lo recibes al día siguiente en tu puerta.</p>
            <div className="choco-banner-actions">
                <Link to="/tienda" className="choco-btn is-primary">Ver la tienda</Link>
                <a className="choco-btn" href={WHATSAPP} target="_blank" rel="noreferrer">Armar mi caja</a>
            </div>
        </div>
    </section>;
}

const trust = [
    { icon: 'verified', tone: 'ok', title: 'Entrega en 24 horas', text: 'Sabaneta, Envigado, Itagüí y Medellín' },
    { icon: 'local_shipping', tone: 'accent', title: `Envío gratis desde ${money(120000)}`, short: `Envío gratis +${money(120000)}`, text: 'Recogida sin costo en el taller', soloEscritorio: true },
    { icon: 'payments', tone: 'gold', title: 'Nequi y contraentrega', text: 'Confirmación inmediata en línea' },
    { icon: 'edit_note', tone: 'cacao', title: 'Tarjeta escrita a mano', text: 'Incluida en cajas personalizadas', soloEscritorio: true },
];

export function TrustBar() {
    return <section className="choco-trust" aria-label="Cómo comprar y recibir">
        {trust.map((item) => <div className={`choco-trust-item${item.soloEscritorio ? ' is-solo-escritorio' : ''}`} key={item.title}>
            <span className={`material-symbols-outlined choco-trust-icon is-${item.tone}`} aria-hidden="true">{item.icon}</span>
            <div>
                <p className={`choco-trust-title${item.short ? ' has-corto' : ''}`}>
                    <span className="is-largo">{item.title}</span>
                    {item.short ? <span className="is-corto" aria-hidden="true">{item.short}</span> : null}
                </p>
                <p className="choco-trust-text">{item.text}</p>
            </div>
        </div>)}
    </section>;
}

/* Ofertas relámpago: solo aparece si hay productos con precio anterior real y fecha de cierre futura. */
function restante(hasta: number, ahora: number) {
    const diff = Math.max(0, hasta - ahora);
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    return `${h}:${m}:${s}`;
}

export function DealsStrip({ products }: { products: Product[] }) {
    const { openQuickView } = useStore();
    const [ahora, setAhora] = React.useState(() => Date.now());
    React.useEffect(() => {
        const id = window.setInterval(() => setAhora(Date.now()), 1000);
        return () => window.clearInterval(id);
    }, []);

    const ofertas = products.filter((product) =>
        product.previousPrice
        && product.previousPrice > product.price
        && product.offerEndsAt
        && new Date(product.offerEndsAt).getTime() > ahora);
    if (!ofertas.length) return null;

    const cierre = Math.min(...ofertas.map((product) => new Date(product.offerEndsAt as string).getTime()));

    return <section className="choco-deals" aria-label="Ofertas relámpago">
        <div className="choco-deals-head">
            <div className="choco-deals-title">
                <span className="material-symbols-outlined" aria-hidden="true">bolt</span>
                <h2 className="choco-h2">Ofertas Relámpago</h2>
                <span className="choco-deals-timer">Termina en <b>{restante(cierre, ahora)}</b></span>
            </div>
            <Link to="/tienda" className="choco-link choco-deals-more">Ver todo <span className="material-symbols-outlined" aria-hidden="true">chevron_right</span></Link>
        </div>
        <div className="choco-deals-grid">
            {ofertas.slice(0, 5).map((product) => {
                const pct = Math.round((1 - product.price / (product.previousPrice as number)) * 100);
                return <button key={product.slug} type="button" className="choco-deal" onClick={() => openQuickView(product.slug)} aria-label={`Ver ${product.name}`}>
                    <span className="choco-deal-pct">-{pct}%</span>
                    <img src={product.photo} alt={product.name} loading="lazy" decoding="async" />
                    <p className="choco-deal-name">{product.name}</p>
                    <p className="choco-deal-price">{money(product.price)} <s>{money(product.previousPrice as number)}</s></p>
                </button>;
            })}
        </div>
    </section>;
}
