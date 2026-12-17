import React from 'react';
import { Link } from 'react-router-dom';
import { money, type Product } from '../data';
import { useStore } from '../store';
import { Qty } from '../ui';
import hero from '../photos/caja-corazones.jpg';
import cajaX10 from '../photos/caja-x10.jpg';
import flor from '../photos/flor-combinada.jpg';
import logo from '../photos/logo.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

export function ProductTile({ product }: { product: Product }) {
    const { addToCart, selectProduct } = useStore();
    const [added, setAdded] = React.useState(false);
    return <article className="choco-tile">
        <Link to="/producto" className="choco-tile-photo" onClick={() => selectProduct(product.slug)} aria-label={product.name}>
            <img src={product.photo} alt={product.name} />
            {product.badge ? <span className="choco-tile-badge">{product.badge}</span> : null}
        </Link>
        <div className="choco-tile-body">
            <Link to="/producto" className="choco-tile-name" onClick={() => selectProduct(product.slug)}>{product.name}</Link>
            <p className="choco-tile-price">{money(product.price)}</p>
            <button
                type="button"
                className={`choco-btn is-small${added ? ' is-done' : ''}`}
                onClick={() => {
                    addToCart(product.slug, 1);
                    setAdded(true);
                    setTimeout(() => setAdded(false), 1600);
                }}
            >
                {added ? 'Agregado' : 'Agregar'}
            </button>
        </div>
    </article>;
}

export function Home() {
    const { products } = useStore();
    const featured = products.filter((product) => product.featured).slice(0, 4);
    return <>
        <section className="choco-hero">
            <div className="choco-hero-copy">
                <p className="choco-eyebrow">Hecho a mano en Sabaneta, Antioquia</p>
                <h1 className="choco-display">Transformamos tus sentimientos en chocolate.</h1>
                <p className="choco-lede">Corazones, rosas, fresas y cajas armadas a tu gusto. Escoges el detalle, lo pagas en línea y lo recibes en tu puerta.</p>
                <div className="choco-actions">
                    <Link to="/tienda" className="choco-btn is-primary">Ver la tienda</Link>
                    <a className="choco-btn" href={WHATSAPP} target="_blank" rel="noreferrer">Armar mi caja</a>
                </div>
                <ul className="choco-hero-facts">
                    <li>Pedidos hoy para entrega mañana</li>
                    <li>Envío gratis desde {money(120000)}</li>
                    <li>Recogida sin costo en Sabaneta</li>
                </ul>
            </div>
            <div className="choco-hero-photo">
                <img src={hero} alt="Caja de corazones de chocolate con baño blanco" />
                <p className="choco-hero-caption">Caja Corazones x10 · {money(45000)}</p>
            </div>
        </section>

        <section className="choco-section">
            <div className="choco-section-head">
                <div>
                    <p className="choco-eyebrow">Lo más pedido</p>
                    <h2 className="choco-h2">Los favoritos de la temporada</h2>
                </div>
                <Link to="/tienda" className="choco-link">Ver toda la tienda</Link>
            </div>
            <div className="choco-grid">
                {featured.map((product) => <ProductTile key={product.slug} product={product} />)}
            </div>
        </section>

        <section className="choco-band" id="cajas">
            <div className="choco-band-photos">
                <img src={cajaX10} alt="Caja de chocolates personalizada" />
                <img src={flor} alt="Flor de chocolate combinado" />
            </div>
            <div className="choco-band-copy">
                <p className="choco-eyebrow">Cajas personalizadas</p>
                <h2 className="choco-h2">Una caja con tu mensaje</h2>
                <p className="choco-body">Eliges los chocolates, el color del lazo y la tarjeta. Te la armamos en 24 horas y la entregamos lista para regalar.</p>
                <ul className="choco-list">
                    <li>Diez o veinte chocolates a elección</li>
                    <li>Tarjeta con tu mensaje escrito a mano</li>
                    <li>Para cumpleaños, amor y amistad y fechas de empresa</li>
                </ul>
                <a className="choco-btn is-primary" href={WHATSAPP} target="_blank" rel="noreferrer">Pedir mi caja por WhatsApp</a>
            </div>
        </section>

        <section className="choco-section">
            <p className="choco-eyebrow">Cómo comprar</p>
            <h2 className="choco-h2">Tres pasos y listo</h2>
            <div className="choco-steps">
                <div className="choco-step">
                    <span className="choco-step-num">1</span>
                    <p className="choco-step-title">Elige tus chocolates</p>
                    <p className="choco-body">Del catálogo o armando una caja a tu gusto por WhatsApp.</p>
                </div>
                <div className="choco-step">
                    <span className="choco-step-num">2</span>
                    <p className="choco-step-title">Paga en línea</p>
                    <p className="choco-body">Tarjeta, Nequi o contraentrega. El pago se confirma al instante.</p>
                </div>
                <div className="choco-step">
                    <span className="choco-step-num">3</span>
                    <p className="choco-step-title">Recibe en tu casa</p>
                    <p className="choco-body">Sabaneta, Envigado, Itagüí, La Estrella y Medellín. También puedes recoger.</p>
                </div>
            </div>
        </section>

        <section className="choco-about" id="nosotros">
            <img src={logo} alt="Logo de choco4RT" className="choco-about-mark" />
            <div>
                <h2 className="choco-h2">Un taller de chocolate en Sabaneta</h2>
                <p className="choco-body">Hacemos corazones, flores, fresas y bombones a mano, uno por uno. Cada caja sale del taller con el nombre de quien la recibe y el mensaje que quieres dejar.</p>
                <p className="choco-body">Trabajamos con pedido anticipado para que el chocolate llegue fresco y bien presentado.</p>
            </div>
        </section>

        <section className="choco-cta">
            <h2 className="choco-h2">¿Tienes una fecha especial?</h2>
            <p className="choco-body">Cuéntanos qué necesitas y te armamos la caja. Contestamos por WhatsApp el mismo día.</p>
            <a className="choco-btn is-primary" href={WHATSAPP} target="_blank" rel="noreferrer">Escribir a 313 764 6630</a>
        </section>
    </>;
}

export function Shop() {
    const { products } = useStore();
    const [filter, setFilter] = React.useState('Todos');
    const categories = ['Todos', ...Array.from(new Set(products.map((product) => product.category)))];
    const visible = filter === 'Todos' ? products : products.filter((product) => product.category === filter);
    return <>
        <header className="choco-page-head">
            <p className="choco-eyebrow">Tienda</p>
            <h1 className="choco-display is-page">Chocolates hechos a mano</h1>
            <p className="choco-lede">{products.length} productos. Todos se preparan en Sabaneta y se entregan en Antioquia.</p>
        </header>
        <div className="choco-chips" role="group" aria-label="Filtrar por categoría">
            {categories.map((category) => (
                <button key={category} type="button" className={`choco-chip${filter === category ? ' is-on' : ''}`} onClick={() => setFilter(category)}>
                    {category}
                </button>
            ))}
        </div>
        <div className="choco-grid">
            {visible.map((product) => <ProductTile key={product.slug} product={product} />)}
        </div>
        <p className="choco-note">{visible.length} de {products.length} productos. Los precios son de ejemplo y se confirman por WhatsApp.</p>
    </>;
}

export function ProductPage() {
    const { products, selectedSlug, addToCart } = useStore();
    const product = products.find((row) => row.slug === selectedSlug) ?? products[0];
    const [qty, setQty] = React.useState(1);
    const [added, setAdded] = React.useState(false);
    return <>
        <p className="choco-crumb"><Link to="/tienda">Tienda</Link> / {product.category}</p>
        <div className="choco-product">
            <div className="choco-product-photo">
                <img src={product.photo} alt={product.name} />
            </div>
            <div className="choco-product-copy">
                {product.badge ? <span className="choco-tile-badge is-inline">{product.badge}</span> : null}
                <h1 className="choco-display is-page">{product.name}</h1>
                <p className="choco-price-big">{money(product.price)}</p>
                <p className="choco-body">{product.description}</p>
                <dl className="choco-specs">
                    {product.details.map((detail) => (
                        <div key={detail.label}>
                            <dt>{detail.label}</dt>
                            <dd>{detail.value}</dd>
                        </div>
                    ))}
                    <div>
                        <dt>Disponibles</dt>
                        <dd>{product.stock > 0 ? `${product.stock} unidades` : 'Agotado por hoy'}</dd>
                    </div>
                </dl>
                <div className="choco-buy">
                    <Qty value={qty} onChange={(next) => setQty(Math.max(1, next))} max={Math.max(1, product.stock)} />
                    <button
                        type="button"
                        className="choco-btn is-primary"
                        disabled={product.stock === 0}
                        onClick={() => {
                            addToCart(product.slug, qty);
                            setAdded(true);
                        }}
                    >
                        {product.stock === 0 ? 'Agotado' : added ? 'Agregado al carrito' : `Agregar ${qty} al carrito`}
                    </button>
                </div>
                {added ? <p className="choco-note"><Link to="/carrito" className="choco-link">Ir al carrito y pagar</Link></p> : null}
                <p className="choco-note">¿Lo quieres con tarjeta y mensaje? <a href={WHATSAPP} target="_blank" rel="noreferrer" className="choco-link">Pídelo por WhatsApp</a>.</p>
            </div>
        </div>
    </>;
}
