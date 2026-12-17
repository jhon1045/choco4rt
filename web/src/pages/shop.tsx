import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { money, type Product } from '../data';
import { useStore } from '../store';
import { Qty } from '../ui';
import { CategoryStrip, HeroCarousel, TrustBar } from './hero';
import cajaX10 from '../photos/caja-x10.jpg';
import flor from '../photos/flor-combinada.jpg';
import logo from '../photos/logo.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

export function ProductTile({ product }: { product: Product }) {
    const { addToCart, selectProduct } = useStore();
    const [added, setAdded] = React.useState(false);
    return <article className="choco-tile">
        <Link to="/producto" className="choco-tile-photo" onClick={() => selectProduct(product.slug)} aria-label={product.name}>
            <img src={product.photo} alt={product.name} loading="lazy" decoding="async" />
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
    const featured = products.filter((product) => product.featured).slice(0, 10);
    const shown = featured.length ? featured : products.slice(0, 10);
    return <>
        <HeroCarousel />

        <TrustBar />

        <CategoryStrip categories={Array.from(new Set(products.map((product) => product.category)))} />

        <section className="choco-section" id="catalogo">
            <div className="choco-section-head is-left">
                <div>
                    <h2 className="choco-h2">Los favoritos de la temporada</h2>
                    <p className="choco-body">Precios directos del taller en Sabaneta · Envío gratis desde {money(120000)}</p>
                </div>
                <span className="choco-count">{products.length} productos</span>
            </div>
            <div className="choco-grid">
                {shown.map((product) => <ProductTile key={product.slug} product={product} />)}
            </div>
            <div className="choco-section-foot">
                <Link to="/tienda" className="choco-btn">Ver todo el catálogo</Link>
            </div>
        </section>

        <section className="choco-band" id="cajas">
            <div className="choco-band-photos">
                <img src={cajaX10} alt="Caja de chocolates personalizada" loading="lazy" decoding="async" />
                <img src={flor} alt="Flor de chocolate combinado" loading="lazy" decoding="async" />
            </div>
            <div className="choco-band-copy">
                <p className="choco-eyebrow">Cajas personalizadas en 24 horas</p>
                <h2 className="choco-h2">Arma una caja con tu mensaje y color de lazo</h2>
                <p className="choco-body">Escoge entre 10 o 20 chocolates artesanales, elige el color del lazo y dinos qué escribir a mano en la tarjeta. Ideal para cumpleaños, amor y amistad o fechas de empresa.</p>
                <a className="choco-btn is-primary" href={WHATSAPP} target="_blank" rel="noreferrer">
                    <span className="material-symbols-outlined" aria-hidden="true">chat</span>
                    Pedir mi caja por WhatsApp 313 764 6630
                </a>
            </div>
        </section>

        <section className="choco-about" id="nosotros">
            <img src={logo} alt="Logo de choco4RT" className="choco-about-mark" loading="lazy" decoding="async" />
            <div>
                <h2 className="choco-h2">Un taller de chocolate en Sabaneta</h2>
                <p className="choco-body">Hacemos corazones, flores, fresas y bombones a mano, uno por uno. Cada caja sale del taller con el nombre de quien la recibe y el mensaje que quieres dejar. Trabajamos con pedido anticipado para que el chocolate llegue fresco y bien presentado.</p>
            </div>
        </section>
    </>;
}

export function Shop() {
    const { products } = useStore();
    const [params] = useSearchParams();
    const fromUrl = params.get('cat') ?? 'Todos';
    const [filter, setFilter] = React.useState(fromUrl);
    React.useEffect(() => { setFilter(params.get('cat') ?? 'Todos'); }, [params]);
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
                <img src={product.photo} alt={product.name} loading="lazy" decoding="async" />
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
