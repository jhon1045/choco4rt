import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { money, type Product } from '../data';
import { useStore } from '../store';
import { Qty } from '../ui';
import { DealsStrip, HeroBanner, TrustBar } from './hero';
import fotoCajaCorazones from '../photos/caja-corazones.jpg';
import fotoRosaBlanca from '../photos/rosa-blanca.jpg';

const WHATSAPP = 'https://wa.me/573137646630?text=Hola%20choco4RT%2C%20quiero%20una%20caja%20personalizada';

export function ProductTile({ product }: { product: Product }) {
    const { addToCart, openQuickView } = useStore();
    const [added, setAdded] = React.useState(false);
    const abrir = () => openQuickView(product.slug);
    return <article className="choco-tile">
        <button type="button" className="choco-tile-photo" onClick={abrir} aria-label={`Ver ${product.name}`}>
            <img src={product.photo} alt={product.name} loading="lazy" decoding="async" />
            {product.badge ? <span className="choco-tile-badge">{product.badge}</span> : null}
        </button>
        <div className="choco-tile-body">
            <button type="button" className="choco-tile-name" onClick={abrir}>{product.name}</button>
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
                <span className="material-symbols-outlined" aria-hidden="true">shopping_cart</span>
                {added ? 'Agregado' : 'Agregar'}
            </button>
        </div>
    </article>;
}

// La portada muestra 3 filas llenas: 5 columnas en escritorio (15 productos) y 2 en móvil (6 productos).
function useColumnasGrilla() {
    const leer = () => (typeof window !== 'undefined' && window.innerWidth < 768 ? 2 : 5);
    const [columnas, setColumnas] = React.useState(leer);
    React.useEffect(() => {
        const alRedimensionar = () => setColumnas(leer());
        window.addEventListener('resize', alRedimensionar);
        return () => window.removeEventListener('resize', alRedimensionar);
    }, []);
    return columnas;
}

export function Home() {
    const { products } = useStore();
    const columnas = useColumnasGrilla();
    const enPortada = columnas === 2 ? 6 : 15;
    const destacados = products.filter((product) => product.featured);
    const orden = [...destacados, ...products.filter((product) => !product.featured)];
    const catalogo = orden.slice(0, enPortada);
    return <>
        <HeroBanner />

        <TrustBar />

        <DealsStrip products={products} />

        <section className="choco-section" id="catalogo">
            <div className="choco-section-head is-left">
                <div>
                    <h2 className="choco-h2">Los favoritos de la temporada</h2>
                    <p className="choco-body">Precios directos del taller en Sabaneta · Envío gratis desde {money(120000)}</p>
                </div>
                <span className="choco-count">{products.length} productos</span>
            </div>
            <div className="choco-grid">
                {catalogo.map((product) => <ProductTile key={product.slug} product={product} />)}
            </div>
            <div className="choco-section-foot">
                <Link to="/tienda" className="choco-btn">Ver todo el catálogo</Link>
            </div>
        </section>

        <section className="choco-pink" id="cajas">
            <div className="choco-pink-copy">
                <p className="choco-eyebrow">Cajas personalizadas en 24 horas</p>
                <h2 className="choco-h2">Arma una caja con tu mensaje y color de lazo</h2>
                <p className="choco-pink-text">Escoge entre 10 o 20 chocolates artesanales, elige el color del lazo y dinos qué escribir a mano en la tarjeta. Ideal para cumpleaños, amor y amistad o fechas de empresa.</p>
                <div className="choco-pink-actions">
                    <a className="choco-btn is-primary choco-pink-btn" href={WHATSAPP} target="_blank" rel="noreferrer">
                        <span className="material-symbols-outlined" aria-hidden="true">chat</span>
                        Pedir mi caja por WhatsApp
                    </a>
                    <span className="choco-pink-phone">313 764 6630</span>
                </div>
            </div>
            <div className="choco-pink-cards">
                <img src={fotoCajaCorazones} alt="Caja Corazones x10 personalizada" loading="lazy" decoding="async" />
                <img src={fotoRosaBlanca} alt="Rosa de chocolate blanco para regalo" loading="lazy" decoding="async" />
            </div>
        </section>

    </>;
}

export function Shop() {
    const { products } = useStore();
    const [params] = useSearchParams();
    const fromUrl = params.get('cat') ?? 'Todos';
    const query = (params.get('q') ?? '').trim().toLowerCase();
    const [filter, setFilter] = React.useState(fromUrl);
    React.useEffect(() => { setFilter(params.get('cat') ?? 'Todos'); }, [params]);
    const categories = ['Todos', ...Array.from(new Set(products.map((product) => product.category)))];
    const porCategoria = filter === 'Todos' ? products : products.filter((product) => product.category === filter);
    const visible = query
        ? porCategoria.filter((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query))
        : porCategoria;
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
        <p className="choco-note">{query ? `Resultados para "${query}": ` : ''}{visible.length} de {products.length} productos. Los precios son de ejemplo y se confirman por WhatsApp.</p>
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
                        {product.stock === 0 ? 'Agotado' : added ? 'Agregado al carrito' : <><span className="material-symbols-outlined" aria-hidden="true">add_shopping_cart</span>Agregar {qty} al carrito</>}
                    </button>
                </div>
                {added ? <p className="choco-note"><Link to="/carrito" className="choco-link">Ir al carrito y pagar</Link></p> : null}
                <p className="choco-note">¿Lo quieres con tarjeta y mensaje? <a href={WHATSAPP} target="_blank" rel="noreferrer" className="choco-link">Pídelo por WhatsApp</a>.</p>
            </div>
        </div>
    </>;
}
