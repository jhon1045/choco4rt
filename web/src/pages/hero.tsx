import React from 'react';
import { Link } from 'react-router-dom';
import { money, type Category } from '../data';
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
    { icon: 'local_shipping', tone: 'accent', title: `Envío gratis +${money(120000)}`, text: 'O recogida gratis en el taller' },
    { icon: 'payments', tone: 'gold', title: 'Nequi y contraentrega', text: 'Confirmación inmediata en línea' },
    { icon: 'edit_note', tone: 'cacao', title: 'Tarjeta escrita a mano', text: 'Incluida en cajas personalizadas' },
];

export function TrustBar() {
    return <section className="choco-trust" aria-label="Cómo comprar y recibir">
        {trust.map((item) => <div className="choco-trust-item" key={item.title}>
            <span className={`material-symbols-outlined choco-trust-icon is-${item.tone}`} aria-hidden="true">{item.icon}</span>
            <div>
                <p className="choco-trust-title">{item.title}</p>
                <p className="choco-trust-text">{item.text}</p>
            </div>
        </div>)}
    </section>;
}

const categoryIcons: Record<string, string> = {
    Corazones: 'favorite',
    Cajas: 'redeem',
    Flores: 'local_florist',
    Fresas: 'eco',
    Bombones: 'bakery_dining',
    Combos: 'inventory_2',
};

export function CategoryStrip({ categories }: { categories: Category[] }) {
    return <nav className="choco-catstrip" aria-label="Categorías">
        {categories.map((category) => <Link key={category} to={`/tienda?cat=${encodeURIComponent(category)}`} className="choco-catstrip-item">
            <span className="material-symbols-outlined" aria-hidden="true">{categoryIcons[category] ?? 'redeem'}</span>
            <span>{category}</span>
        </Link>)}
    </nav>;
}
