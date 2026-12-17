import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from './store';
import { money } from './data';
import logo from './photos/logo.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

export function SiteHeader() {
    const { cartCount, products } = useStore();
    const navigate = useNavigate();
    const [term, setTerm] = React.useState('');
    const categories = Array.from(new Set(products.map((product) => product.category)));

    const buscar = (event: React.FormEvent) => {
        event.preventDefault();
        const limpio = term.trim();
        navigate(limpio ? `/tienda?q=${encodeURIComponent(limpio)}` : '/tienda');
    };

    return <header className="choco-top">
        <div className="choco-announce">
            <span>Envío gratis desde {money(120000)}</span>
            <span>Recogida sin costo en Sabaneta</span>
            <span>Nequi · Tarjeta · Contraentrega</span>
        </div>
        <div className="choco-top-in">
            <Link to="/" className="choco-brand">
                <img src={logo} alt="Logo de choco4RT" className="choco-brand-mark" />
                <span className="choco-brand-text">choco4RT<em>arte y chocolate</em></span>
            </Link>
            <form className="choco-search" role="search" onSubmit={buscar}>
                <input
                    type="search"
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                    placeholder="Buscar corazones, rosas, fresas, cajas personalizadas…"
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
                <a className="choco-top-link" href={WHATSAPP} target="_blank" rel="noreferrer">
                    <span className="material-symbols-outlined" aria-hidden="true">chat</span>
                    WhatsApp
                </a>
                <Link to="/carrito" className="choco-cart" aria-label={`Carrito, ${cartCount} productos`}>
                    <span className="material-symbols-outlined" aria-hidden="true">shopping_cart</span>
                    Carrito
                    <span className="choco-cart-count">{cartCount}</span>
                </Link>
            </div>
        </div>
        <nav className="choco-catrow" aria-label="Categorías">
            <Link to="/tienda" className="choco-catrow-pill is-all">Todo el catálogo</Link>
            {categories.map((category) => <Link key={category} to={`/tienda?cat=${encodeURIComponent(category)}`} className="choco-catrow-pill">{category}</Link>)}
        </nav>
    </header>;
}

export function SiteFooter() {
    return <footer className="choco-foot" id="contacto">
        <div className="choco-foot-grid">
            <div>
                <p className="choco-foot-title">choco4RT</p>
                <p className="choco-foot-line">Transformamos tus sentimientos en chocolate.</p>
                <p className="choco-foot-line">Sabaneta, Antioquia</p>
            </div>
            <div>
                <p className="choco-foot-label">Pedidos</p>
                <p className="choco-foot-line">WhatsApp 313 764 6630</p>
                <p className="choco-foot-line">Nequi 304 427 6939</p>
                <p className="choco-foot-line">Lunes a sábado, 9 am a 7 pm</p>
            </div>
            <div>
                <p className="choco-foot-label">Envíos</p>
                <p className="choco-foot-line">Sabaneta, Envigado, Itagüí, La Estrella y Medellín</p>
                <p className="choco-foot-line">Gratis desde $120.000</p>
            </div>
            <div>
                <p className="choco-foot-label">Síguenos</p>
                <p className="choco-foot-line"><a href="https://www.instagram.com/choco4rt" target="_blank" rel="noreferrer">Instagram @choco4rt</a></p>
                <p className="choco-foot-line"><Link to="/admin">Panel de administración</Link></p>
            </div>
        </div>
        <p className="choco-foot-legal">Sitio de demostración. Los pagos están en modo de prueba: no se cobra dinero real. Precios de ejemplo sujetos a confirmación por WhatsApp.</p>
    </footer>;
}

export function Qty({ value, onChange, max = 99 }: { value: number; onChange: (next: number) => void; max?: number }) {
    return <div className="choco-qty">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} aria-label="Quitar uno">−</button>
        <span aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label="Agregar uno">+</button>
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

const iconProps = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function MobileBottomNav() {
    const { cartCount } = useStore();
    return <nav className="choco-bottomnav" aria-label="Navegación rápida">
        <Link to="/">
            <svg {...iconProps} aria-hidden="true"><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></svg>
            <span>Inicio</span>
        </Link>
        <Link to="/tienda">
            <svg {...iconProps} aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
            <span>Catálogo</span>
        </Link>
        <a href="https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada" target="_blank" rel="noreferrer">
            <svg {...iconProps} aria-hidden="true"><path d="M20 12v9H4v-9" /><path d="M2 7h20v5H2z" /><path d="M12 7v14" /><path d="M12 7C9 7 7.5 5.5 7.5 4A2.5 2.5 0 0 1 12 4a2.5 2.5 0 0 1 4.5 0C16.5 5.5 15 7 12 7Z" /></svg>
            <span>Armar caja</span>
        </a>
        <Link to="/carrito">
            <svg {...iconProps} aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h2.5l2.4 11.2A2 2 0 0 0 8.9 16h9.3a2 2 0 0 0 2-1.6L21.5 7H6" /></svg>
            <span>Carrito{cartCount ? ` · ${cartCount}` : ''}</span>
        </Link>
    </nav>;
}
