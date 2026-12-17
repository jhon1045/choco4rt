import React from 'react';
import { Link } from 'react-router-dom';
import { money } from '../data';
import { useStore } from '../store';
import banner from '../photos/hero-3.jpg';
import cajaX10 from '../photos/caja-x10.jpg';
import fresas from '../photos/fresas.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

/* Propuesta boutique: crema, aire, fotos grandes, rojo solo en acentos y precios. */
export function BoutiqueHome() {
    const { products, addToCart, selectProduct } = useStore();
    const [added, setAdded] = React.useState<string | null>(null);
    const coleccion = products.slice(0, 8);

    const add = (slug: string) => {
        addToCart(slug, 1);
        setAdded(slug);
        window.setTimeout(() => setAdded(null), 1600);
    };

    return <div className="btq">
        <header className="btq-top">
            <p className="btq-wordmark">choco4RT</p>
            <nav className="btq-nav" aria-label="Tienda boutique">
                <Link to="/tienda">Tienda</Link>
                <Link to="/#cajas">Cajas personalizadas</Link>
                <Link to="/#nosotros">El taller</Link>
                <Link to="/carrito">Carrito</Link>
            </nav>
        </header>

        <section className="btq-hero">
            <div className="btq-hero-copy">
                <p className="btq-kicker">Hecho a mano en Sabaneta, Antioquia</p>
                <h1 className="btq-title">Transformamos tus sentimientos en chocolate.</h1>
                <p className="btq-lede">Corazones, rosas, fresas y cajas armadas a tu gusto. Escoges el detalle, lo pagas en línea y lo recibes al día siguiente en tu puerta.</p>
                <div className="btq-hero-actions">
                    <Link to="/tienda" className="btq-link-cta">Ver la colección</Link>
                    <a className="btq-link-quiet" href={WHATSAPP} target="_blank" rel="noreferrer">Armar mi caja</a>
                </div>
            </div>
            <figure className="btq-hero-figure">
                <img src={banner} alt="Rosas de chocolate blanco hechas a mano" width={1200} height={520} fetchPriority="high" decoding="async" />
            </figure>
        </section>

        <section className="btq-notes" aria-label="Cómo comprar">
            <p>Entrega en 24 horas en el valle de Aburrá</p>
            <p>Envío gratis desde {money(120000)}</p>
            <p>Nequi, tarjeta o contraentrega</p>
            <p>Tarjeta escrita a mano</p>
        </section>

        <section className="btq-section">
            <div className="btq-section-head">
                <p className="btq-kicker">La colección</p>
                <h2 className="btq-h2">Chocolates para regalar despacio</h2>
            </div>
            <div className="btq-grid">
                {coleccion.map((product) => <article className="btq-card" key={product.slug}>
                    <Link to="/producto" className="btq-card-photo" onClick={() => selectProduct(product.slug)} aria-label={product.name}>
                        <img src={product.photo} alt={product.name} loading="lazy" decoding="async" />
                    </Link>
                    <div className="btq-card-body">
                        <p className="btq-card-cat">{product.category}</p>
                        <Link to="/producto" className="btq-card-name" onClick={() => selectProduct(product.slug)}>{product.name}</Link>
                        <p className="btq-card-price">{money(product.price)}</p>
                        <button type="button" className="btq-add" onClick={() => add(product.slug)}>
                            {added === product.slug ? 'Agregado' : 'Agregar'}
                        </button>
                    </div>
                </article>)}
            </div>
            <p className="btq-more"><Link to="/tienda">Ver todos los productos</Link></p>
        </section>

        <section className="btq-editorial">
            <figure className="btq-editorial-photo">
                <img src={cajaX10} alt="Caja de chocolates personalizada" loading="lazy" decoding="async" />
            </figure>
            <div className="btq-editorial-copy">
                <p className="btq-kicker">Cajas personalizadas</p>
                <h2 className="btq-h2">Una caja con tu mensaje</h2>
                <p className="btq-lede">Escoge entre 10 o 20 chocolates, el color del lazo y lo que quieres que escribamos a mano en la tarjeta. Te la armamos en 24 horas.</p>
                <a className="btq-link-cta" href={WHATSAPP} target="_blank" rel="noreferrer">Pedir por WhatsApp</a>
            </div>
        </section>

        <section className="btq-editorial is-reverse">
            <figure className="btq-editorial-photo">
                <img src={fresas} alt="Fresas bañadas en chocolate" loading="lazy" decoding="async" />
            </figure>
            <div className="btq-editorial-copy">
                <p className="btq-kicker">El taller</p>
                <h2 className="btq-h2">Uno por uno, el mismo día</h2>
                <p className="btq-lede">Trabajamos con pedido anticipado para que el chocolate llegue fresco y bien presentado. Cada caja sale del taller con el nombre de quien la recibe.</p>
            </div>
        </section>

        <footer className="btq-foot">
            <p className="btq-wordmark">choco4RT</p>
            <p className="btq-foot-line">WhatsApp 313 764 6630 · Nequi 304 427 6939</p>
            <p className="btq-foot-line">Sabaneta, Antioquia · Lunes a sábado, 9 am a 7 pm</p>
            <p className="btq-foot-note">Propuesta de diseño boutique. Precios de ejemplo, pagos en modo de prueba.</p>
        </footer>
    </div>;
}
