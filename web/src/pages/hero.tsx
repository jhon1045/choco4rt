import React from 'react';
import { Link } from 'react-router-dom';
import { money } from '../data';
import hero1 from '../photos/hero-1.jpg';
import hero2 from '../photos/hero-2.jpg';
import hero3 from '../photos/hero-3.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

type Slide = {
    photo: string;
    eyebrow: string;
    title: string;
    text: string;
    cta: { label: string; to?: string; href?: string };
};

/* Solo datos reales del negocio: envío, tiempos de entrega, cajas personalizadas y el taller. */
const slides: Slide[] = [
    {
        photo: hero1,
        eyebrow: 'Hecho a mano en Sabaneta',
        title: 'Cajas personalizadas para tus fechas especiales',
        text: 'Eliges los chocolates, el color del lazo y la tarjeta. Te la armamos en 24 horas.',
        cta: { label: 'Armar mi caja', href: WHATSAPP },
    },
    {
        photo: hero2,
        eyebrow: 'Entrega en Antioquia',
        title: 'Pedidos hoy para entrega mañana',
        text: 'Sabaneta, Envigado, Itagüí, La Estrella y Medellín. También puedes recoger sin costo.',
        cta: { label: 'Ver la tienda', to: '/tienda' },
    },
    {
        photo: hero3,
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

const iconProps = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const benefits = [
    {
        title: 'Envío gratis desde $120.000',
        text: 'A Sabaneta, Envigado, Itagüí, La Estrella y Medellín.',
        icon: <svg {...iconProps} aria-hidden="true"><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7z" /><circle cx="7" cy="18.5" r="1.6" /><circle cx="17.5" cy="18.5" r="1.6" /></svg>,
    },
    {
        title: 'Pedidos hoy, entrega mañana',
        text: 'Preparamos el mismo día y entregamos al siguiente.',
        icon: <svg {...iconProps} aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>,
    },
    {
        title: 'Hecho a mano en Sabaneta',
        text: 'Corazones, rosas, fresas y bombones uno por uno.',
        icon: <svg {...iconProps} aria-hidden="true"><path d="M12 20s-6.5-4.2-6.5-8.6A3.9 3.9 0 0 1 12 8.6a3.9 3.9 0 0 1 6.5 2.8C18.5 15.8 12 20 12 20Z" /></svg>,
    },
    {
        title: 'Pago en línea o contraentrega',
        text: 'Tarjeta, Nequi o pagas cuando recibes.',
        icon: <svg {...iconProps} aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="2" /><path d="M2.5 10h19" /><path d="M6 14.5h4" /></svg>,
    },
];

export function BenefitsStrip() {
    return <section className="choco-benefits" aria-label="Beneficios de comprar en choco4RT">
        {benefits.map((benefit) => <div key={benefit.title} className="choco-benefit">
            <span className="choco-benefit-icon" aria-hidden="true">{benefit.icon}</span>
            <div>
                <p className="choco-benefit-title">{benefit.title}</p>
                <p className="choco-benefit-text">{benefit.text}</p>
            </div>
        </div>)}
    </section>;
}
