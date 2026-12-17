import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from './store';
import { money } from './data';
import logo from './photos/logo.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

/* Cada categoría lleva su icono en un círculo de color, todos del mismo tamaño. */
const ICONO_CATEGORIA: Record<string, { icono: string; tono: string }> = {
    Corazones: { icono: 'favorite', tono: 'rosa' },
    Cajas: { icono: 'redeem', tono: 'cacao' },
    Flores: { icono: 'local_florist', tono: 'uva' },
    Fresas: { icono: 'nutrition', tono: 'rojo' },
    Bombones: { icono: 'cookie', tono: 'oro' },
    Combos: { icono: 'celebration', tono: 'teal' },
};

export function SiteHeader() {
    const { cartCount, products } = useStore();
    const navigate = useNavigate();
    const [term, setTerm] = React.useState('');
    /* El texto guía se acorta en tablet para que no se corte dentro del buscador. */
    const [anchoVentana, setAnchoVentana] = React.useState(() => (typeof window === 'undefined' ? 1280 : window.innerWidth));
    React.useEffect(() => {
        const alCambiar = () => setAnchoVentana(window.innerWidth);
        window.addEventListener('resize', alCambiar);
        return () => window.removeEventListener('resize', alCambiar);
    }, []);
    const guiaBusqueda = anchoVentana < 1080 ? 'Buscar productos' : 'Buscar corazones, rosas, fresas, cajas personalizadas…';
    const categories = Array.from(new Set(products.map((product) => product.category)));

    const buscar = (event: React.FormEvent) => {
        event.preventDefault();
        const limpio = term.trim();
        navigate(limpio ? `/tienda?q=${encodeURIComponent(limpio)}` : '/tienda');
    };

    return <header className="choco-top">
        <div className="choco-top-bleed is-announce">
            <div className="choco-top-inner choco-announce">
                <span>
                    <span className="material-symbols-outlined" aria-hidden="true">local_shipping</span>
                    <span className="choco-announce-full">Envío gratis desde {money(120000)}</span>
                    <span className="choco-announce-short">Envío gratis +{money(120000)}</span>
                </span>
                <span><span className="material-symbols-outlined" aria-hidden="true">storefront</span>Recogida sin costo en Sabaneta</span>
                <span>
                    <span className="material-symbols-outlined" aria-hidden="true">payments</span>
                    <span className="choco-announce-full">Nequi · Tarjeta · Contraentrega</span>
                    <span className="choco-announce-short">Nequi · Tarjeta</span>
                </span>
            </div>
        </div>
        <div className="choco-top-bleed is-head">
            <div className="choco-top-inner choco-top-in">
            <Link to="/" className="choco-brand">
                <img src={logo} alt="Logo de choco4RT" className="choco-brand-mark" />
                <span className="choco-brand-text">choco4RT<em>arte y chocolate</em></span>
            </Link>
            <form className="choco-search" role="search" onSubmit={buscar}>
                <input
                    type="search"
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                    placeholder={guiaBusqueda}
                    aria-label="Buscar en el catálogo"
                />
                <button type="submit" aria-label="Buscar">
                    <span className="material-symbols-outlined" aria-hidden="true">search</span>
                </button>
            </form>
            <div className="choco-top-actions">
                <a className="choco-top-link" href={WHATSAPP} target="_blank" rel="noreferrer">
                    <span className="material-symbols-outlined" aria-hidden="true">redeem</span>
                    Armar mi caja
                </a>
                <Link to="/carrito" className="choco-cart" aria-label={`Carrito, ${cartCount} productos`}>
                    <span className="material-symbols-outlined" aria-hidden="true">shopping_cart</span>
                    Carrito
                    <span className="choco-cart-count">{cartCount}</span>
                </Link>
            </div>
            </div>
        </div>
        <div className="choco-top-inner">
            <nav className="choco-catrow" aria-label="Categorías">
                <Link to="/tienda" className="choco-catrow-pill is-all">
                    <span className="choco-catrow-ico"><span className="material-symbols-outlined" aria-hidden="true">apps</span></span>
                    Todo el catálogo
                </Link>
                {categories.map((category) => {
                    const dato = ICONO_CATEGORIA[category] ?? { icono: 'redeem', tono: 'cacao' };
                    return <Link key={category} to={`/tienda?cat=${encodeURIComponent(category)}`} className="choco-catrow-pill">
                        <span className={`choco-catrow-ico is-${dato.tono}`}><span className="material-symbols-outlined" aria-hidden="true">{dato.icono}</span></span>
                        {category}
                    </Link>;
                })}
            </nav>
        </div>
    </header>;
}

/* El pie se muestra solo en la versión web (desde 900px). La bandera lo enciende y el CSS lo apaga en tablet y celular. */
export const MOSTRAR_PIE = true;

export function SiteFooter() {
    return <footer className="choco-foot" id="contacto">
        <div className="choco-foot-grid">
            <div>
                <p className="choco-foot-title">choco4RT</p>
                <p className="choco-foot-line">Transformamos tus sentimientos en chocolate. Taller artesanal en Sabaneta, Antioquia.</p>
            </div>
            <div>
                <p className="choco-foot-label">Pedidos y pagos</p>
                <p className="choco-foot-line">WhatsApp: 313 764 6630</p>
                <p className="choco-foot-line">Nequi: 304 427 6939</p>
                <p className="choco-foot-line">Lunes a sábado, 9 am a 7 pm</p>
            </div>
            <div>
                <p className="choco-foot-label">Cobertura de envíos</p>
                <p className="choco-foot-line">Sabaneta, Envigado, Itagüí, La Estrella y Medellín</p>
                <p className="choco-foot-line is-ok">Gratis desde $ 120.000</p>
            </div>
            <div>
                <p className="choco-foot-label">Síguenos</p>
                <p className="choco-foot-line"><a href="https://www.instagram.com/choco4rt" target="_blank" rel="noreferrer">Instagram @choco4rt</a></p>
                <p className="choco-foot-line">Recogida sin costo en Sabaneta</p>
            </div>
        </div>
        <p className="choco-foot-legal">Pagos en modo de prueba: no se cobra dinero real. Precios de ejemplo, se confirman por WhatsApp.</p>
    </footer>;
}

export function Qty({ value, onChange, max = 99 }: { value: number; onChange: (next: number) => void; max?: number }) {
    return <div className="choco-qty">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} aria-label="Quitar uno"><span className="material-symbols-outlined" aria-hidden="true">remove</span></button>
        <span aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label="Agregar uno"><span className="material-symbols-outlined" aria-hidden="true">add</span></button>
    </div>;
}

export function Field({
    label,
    value,
    onChange,
    placeholder,
    type = 'text',
    hint,
    error,
    inputMode,
    maxLength,
    autoComplete,
}: {
    label: string;
    value: string;
    onChange: (next: string) => void;
    placeholder?: string;
    type?: string;
    hint?: string;
    error?: string | null;
    inputMode?: 'text' | 'numeric' | 'tel' | 'email';
    maxLength?: number;
    autoComplete?: string;
}) {
    return <label className={`choco-field${error ? ' has-error' : ''}`}>
        <span className="choco-field-label">{label}</span>
        <input
            type={type}
            value={value}
            placeholder={placeholder}
            inputMode={inputMode}
            maxLength={maxLength}
            autoComplete={autoComplete}
            onChange={(event) => onChange(event.target.value)}
        />
        {error ? <span className="choco-field-error">{error}</span> : hint ? <span className="choco-field-hint">{hint}</span> : null}
    </label>;
}

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (next: string) => void; options: string[] }) {
    return <label className="choco-field">
        <span className="choco-field-label">{label}</span>
        <select value={value} onChange={(event) => onChange(event.target.value)}>
            {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
    </label>;
}

const statusTone: Record<string, string> = {
    Pendiente: 'warn',
    Pagado: 'ok',
    Alistando: 'ok',
    Enviado: 'ok',
    Entregado: 'muted',
    Cancelado: 'bad',
    Aprobado: 'ok',
    Rechazado: 'bad',
};

export function StatusPill({ status }: { status: string }) {
    return <span className={`choco-pill is-${statusTone[status] ?? 'muted'}`}>{status}</span>;
}

export function Crumb({ children }: { children: React.ReactNode }) {
    return <p className="choco-crumb">{children}</p>;
}

export function MobileBottomNav() {
    const { cartCount } = useStore();
    return <nav className="choco-bottomnav" aria-label="Navegación rápida">
        <Link to="/">
            <span className="material-symbols-outlined" aria-hidden="true">home</span>
            <span>Inicio</span>
        </Link>
        <Link to="/tienda">
            <span className="material-symbols-outlined" aria-hidden="true">grid_view</span>
            <span>Catálogo</span>
        </Link>
        <a href="https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada" target="_blank" rel="noreferrer">
            <span className="material-symbols-outlined" aria-hidden="true">redeem</span>
            <span>Armar caja</span>
        </a>
        <Link to="/carrito">
            <span className="material-symbols-outlined" aria-hidden="true">shopping_cart</span>
            <span>Carrito{cartCount ? ` · ${cartCount}` : ''}</span>
        </Link>
    </nav>;
}
