import React from 'react';
import { Link } from 'react-router-dom';
import { money, type Category } from '../data';
import banner from '../photos/hero-1.jpg';
import banner2 from '../photos/hero-2.jpg';
import banner3 from '../photos/hero-3.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

/* Carrusel de tres placas: rota sola cada 6 segundos, con puntos, arrastre y pausa. */
type Slide = { photo: string; eyebrow: string; title: string; text: string; cta: { label: string; to?: string; href?: string } };

const slides: Slide[] = [
    {
        photo: banner,
        eyebrow: 'Hecho a mano en Sabaneta',
        title: 'Cajas personalizadas para tus fechas especiales',
        text: 'Eliges los chocolates, el color del lazo y la tarjeta. Te la armamos en 24 horas.',
        cta: { label: 'Armar mi caja', href: WHATSAPP },
    },
    {
        photo: banner2,
        eyebrow: 'Entrega en Antioquia',
        title: 'Pedidos hoy para entrega mañana',
        text: 'Sabaneta, Envigado, Itagüí, La Estrella y Medellín. También puedes recoger sin costo.',
        cta: { label: 'Ver la tienda', to: '/tienda' },
    },
    {
        photo: banner3,
        eyebrow: 'Envíos',
        title: `Envío gratis desde ${money(120000)}`,
        text: 'Recogida sin costo en Sabaneta. Pagas en línea con tarjeta, Nequi o contraentrega.',
        cta: { label: 'Ver el catálogo', to: '/tienda' },
    },
];

export function HeroCarousel() {
    const [index, setIndex] = React.useState(0);
    const [paused, setPaused] = React.useState(false);
    const total = slides.length;

    const go = React.useCallback((next: number) => setIndex(((next % total) + total) % total), [total]);

    React.useEffect(() => {
        if (paused) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const id = window.setInterval(() => setIndex((current) => (current + 1) % total), 6000);
        return () => window.clearInterval(id);
    }, [paused, total]);

    const startX = React.useRef<number | null>(null);
    const swipeStart = (x: number) => { startX.current = x; };
    const swipeEnd = (x: number) => {
        if (startX.current === null) return;
        const delta = x - startX.current;
        startX.current = null;
        if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1));
    };

    return <section
        className="choco-hero-banner"
        aria-roledescription="carrusel"
        aria-label="Novedades de choco4RT"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(event) => swipeStart(event.touches[0].clientX)}
        onTouchEnd={(event) => swipeEnd(event.changedTouches[0].clientX)}
    >
        {slides.map((slide, position) => {
            const active = position === index;
            return <article
                key={slide.title}
                className={`choco-hero-slide${active ? ' is-on' : ''}`}
                aria-hidden={!active}
                aria-roledescription="placa"
                aria-label={`${position + 1} de ${total}`}
            >
                <img
                    src={slide.photo}
                    alt=""
                    width={1200}
                    height={520}
                    loading={position === 0 ? 'eager' : 'lazy'}
                    fetchPriority={position === 0 ? 'high' : 'low'}
                    decoding="async"
                />
                <div className="choco-hero-slide-copy">
                    <p className="choco-hero-slide-eyebrow">{slide.eyebrow}</p>
                    <p className="choco-hero-slide-title">{slide.title}</p>
                    <p className="choco-hero-slide-text">{slide.text}</p>
                    {slide.cta.to
                        ? <Link className="choco-btn is-primary" to={slide.cta.to} tabIndex={active ? 0 : -1}>{slide.cta.label}</Link>
                        : <a className="choco-btn is-primary" href={slide.cta.href} target="_blank" rel="noreferrer" tabIndex={active ? 0 : -1}>{slide.cta.label}</a>}
                </div>
            </article>;
        })}

        <div className="choco-hero-dots" role="group" aria-label="Elegir placa del banner">
            {slides.map((slide, position) => <button
                key={slide.title}
                type="button"
                className={`choco-hero-dot${position === index ? ' is-on' : ''}`}
                aria-label={`Ver la placa ${position + 1}: ${slide.title}`}
                aria-current={position === index}
                onClick={() => go(position)}
            ><span /></button>)}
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
