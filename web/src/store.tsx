import React, { createContext, useContext, useMemo, useState } from 'react';
import {
    fotoPorClave,
    seedCustomers,
    seedOrders,
    seedPayments,
    seedProducts,
    shippingFor,
    type Category,
    type Customer,
    type Order,
    type OrderStatus,
    type Payment,
    type PaymentMethod,
    type Product,
} from './data';
import { api } from './config';

export type CartLine = { slug: string; qty: number; selected: boolean };

export type PlaceOrderInput = {
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    notes: string;
    method: PaymentMethod;
    paymentRef: string;
    paymentStatus: Payment['status'];
    last4: string;
};

type StoreValue = {
    products: Product[];
    orders: Order[];
    customers: Customer[];
    payments: Payment[];
    cart: CartLine[];
    selectedLines: CartLine[];
    cartCount: number;
    selectedUnits: number;
    allSelected: boolean;
    setLineSelected: (slug: string, on: boolean) => void;
    setAllSelected: (on: boolean) => void;
    cartSubtotal: number;
    city: string;
    setCity: (city: string) => void;
    shipping: number;
    cartTotal: number;
    addToCart: (slug: string, qty?: number) => void;
    setQty: (slug: string, qty: number) => void;
    removeFromCart: (slug: string) => void;
    clearCart: () => void;
    selectedSlug: string;
    selectProduct: (slug: string) => void;
    quickView: string | null;
    openQuickView: (slug: string) => void;
    closeQuickView: () => void;
    lastOrderId: string;
    placeOrder: (input: PlaceOrderInput) => string;
    updateOrderStatus: (id: string, status: OrderStatus) => void;
    updateProduct: (slug: string, patch: Partial<Product>) => void;
};

const StoreContext = createContext<StoreValue | null>(null);

const todayIso = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
};

/* El carrito y el municipio viven también en el navegador: al recargar no se pierde nada. */
const CARRITO_KEY = 'choco4rt-carrito-v1';
const CIUDAD_KEY = 'choco4rt-ciudad-v1';

const leerCarrito = (): CartLine[] => {
    try {
        const crudo = window.localStorage.getItem(CARRITO_KEY);
        if (!crudo) return [];
        const filas = JSON.parse(crudo);
        if (!Array.isArray(filas)) return [];
        const vistos = new Set<string>();
        return filas
            .filter((fila) => fila && typeof fila.slug === 'string')
            .filter((fila) => (vistos.has(fila.slug) ? false : vistos.add(fila.slug)))
            .map((fila) => ({
                slug: fila.slug,
                qty: Math.min(99, Math.max(1, Math.floor(Number(fila.qty) || 1))),
                selected: fila.selected !== false,
            }));
    } catch {
        return [];
    }
};

const leerCiudad = (): string => {
    try {
        return window.localStorage.getItem(CIUDAD_KEY) || 'Sabaneta';
    } catch {
        return 'Sabaneta';
    }
};

const guardar = (clave: string, valor: unknown) => {
    try {
        window.localStorage.setItem(clave, typeof valor === 'string' ? valor : JSON.stringify(valor));
    } catch {
        /* navegador en modo privado o sin espacio: la tienda sigue funcionando */
    }
};

type FilaCatalogo = {
    slug: string;
    nombre?: string;
    categoria?: string;
    precio?: number;
    stock?: number;
    activo?: boolean;
    precioAnterior?: number | null;
    ofertaHasta?: string | null;
    foto?: string | null;
};

/** Producto que solo existe en la base (creado desde el panel): la foto sale de las reales del catálogo. */
const productoDesdeCatalogo = (fila: FilaCatalogo): Product => ({
    slug: fila.slug,
    name: fila.nombre ?? fila.slug,
    category: (fila.categoria as Category) ?? 'Cajas',
    price: typeof fila.precio === 'number' ? fila.precio : 0,
    photo: fotoPorClave(fila.foto)?.url ?? fotoPorClave('logo')!.url,
    photoKey: fila.foto ?? undefined,
    description: 'Hecho a mano en Sabaneta, Antioquia.',
    details: [],
    stock: typeof fila.stock === 'number' ? fila.stock : 0,
    active: fila.activo !== false,
    previousPrice: fila.precioAnterior ?? undefined,
    offerEndsAt: fila.ofertaHasta ?? undefined,
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
    const [products, setProducts] = useState<Product[]>(seedProducts);
    const [orders, setOrders] = useState<Order[]>(seedOrders);
    const [customers, setCustomers] = useState<Customer[]>(seedCustomers);
    const [payments, setPayments] = useState<Payment[]>(seedPayments);
    const [cart, setCart] = useState<CartLine[]>(leerCarrito);
    const [selectedSlug, setSelectedSlug] = useState<string>(seedProducts[0].slug);
    const [quickView, setQuickView] = useState<string | null>(null);
    const [city, setCity] = useState<string>(leerCiudad);
    const [lastOrderId, setLastOrderId] = useState('');

    /* El catálogo publicado manda: precio, stock, disponibilidad y ofertas salen de la base. */
    React.useEffect(() => {
        if (!api.enabled || !api.baseUrl) return;
        let cancelado = false;
        fetch(`${api.baseUrl}/api/productos`)
            .then((response) => (response.ok ? response.json() : []))
            .then((rows: FilaCatalogo[]) => {
                if (cancelado || !Array.isArray(rows) || !rows.length) return;
                setProducts(() => {
                    const base = seedProducts.map((producto) => {
                        const fila = rows.find((row) => row.slug === producto.slug);
                        if (!fila) return producto;
                        return {
                            ...producto,
                            price: typeof fila.precio === 'number' ? fila.precio : producto.price,
                            stock: typeof fila.stock === 'number' ? fila.stock : producto.stock,
                            active: typeof fila.activo === 'boolean' ? fila.activo : producto.active,
                            previousPrice: fila.precioAnterior ?? undefined,
                            offerEndsAt: fila.ofertaHasta ?? undefined,
                        };
                    });
                    /* Un producto creado desde el panel vive solo en la base: se suma al catálogo. */
                    const nuevos = rows
                        .filter((fila) => !seedProducts.some((producto) => producto.slug === fila.slug))
                        .map((fila) => productoDesdeCatalogo(fila));
                    return [...base, ...nuevos].filter((producto) => producto.active);
                });
            })
            .catch(() => undefined);
        return () => { cancelado = true; };
    }, []);

    React.useEffect(() => { guardar(CARRITO_KEY, cart); }, [cart]);
    React.useEffect(() => { guardar(CIUDAD_KEY, city); }, [city]);

    /* Si un producto guardado deja de estar publicado, sale del carrito en vez de quedar en $ 0. */
    React.useEffect(() => {
        setCart((actual) => {
            const limpio = actual.filter((linea) => products.some((producto) => producto.slug === linea.slug));
            return limpio.length === actual.length ? actual : limpio;
        });
    }, [products]);

    const addToCart = (slug: string, qty = 1) => {
        setCart((current) => {
            const found = current.find((line) => line.slug === slug);
            if (found) return current.map((line) => (line.slug === slug ? { ...line, qty: line.qty + qty, selected: true } : line));
            return [...current, { slug, qty, selected: true }];
        });
    };

    /* Cada producto se puede marcar o desmarcar: solo lo marcado entra al pedido. */
    const setLineSelected = (slug: string, on: boolean) =>
        setCart((current) => current.map((line) => (line.slug === slug ? { ...line, selected: on } : line)));
    const setAllSelected = (on: boolean) => setCart((current) => current.map((line) => ({ ...line, selected: on })));

    const setQty = (slug: string, qty: number) => {
        setCart((current) =>
            qty <= 0 ? current.filter((line) => line.slug !== slug) : current.map((line) => (line.slug === slug ? { ...line, qty } : line)),
        );
    };

    const removeFromCart = (slug: string) => setCart((current) => current.filter((line) => line.slug !== slug));
    const clearCart = () => setCart([]);

    const selectedLines = cart.filter((line) => line.selected);
    const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
    const selectedUnits = selectedLines.reduce((sum, line) => sum + line.qty, 0);
    const allSelected = cart.length > 0 && selectedLines.length === cart.length;
    const cartSubtotal = selectedLines.reduce((sum, line) => {
        const product = products.find((row) => row.slug === line.slug);
        return sum + (product ? product.price * line.qty : 0);
    }, 0);
    const shipping = selectedLines.length ? shippingFor(city, cartSubtotal) : 0;

    const placeOrder = (input: PlaceOrderInput) => {
        const number = 1001 + orders.length;
        const id = `CH-${number}`;
        const invoiceNumber = `FE-${String(41 + orders.length).padStart(4, '0')}`;
        const items = selectedLines.map((line) => {
            const product = products.find((row) => row.slug === line.slug)!;
            return { slug: line.slug, name: product.name, qty: line.qty, price: product.price };
        });
        const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
        const ship = shippingFor(input.city, subtotal);
        const total = subtotal + ship;
        const existing = customers.find((row) => row.phone.replace(/\D/g, '') === input.phone.replace(/\D/g, ''));
        const customerId = existing ? existing.id : `C-${String(customers.length + 1).padStart(2, '0')}`;

        if (!existing) {
            setCustomers((current) => [
                ...current,
                { id: customerId, name: input.name, phone: input.phone, email: input.email, city: input.city, since: todayIso() },
            ]);
        }

        const order: Order = {
            id,
            date: todayIso(),
            customerId,
            customerName: input.name,
            phone: input.phone,
            email: input.email,
            address: input.address,
            city: input.city,
            notes: input.notes,
            items,
            subtotal,
            shipping: ship,
            total,
            status: input.method === 'Contraentrega' ? 'Pendiente' : 'Pagado',
            method: input.method,
            invoice: invoiceNumber,
            paymentRef: input.paymentRef,
        };

        setOrders((current) => [order, ...current]);
        setPayments((current) => [
            {
                id: `P-${id}`,
                ref: input.paymentRef,
                date: order.date,
                orderId: id,
                method: input.method,
                amount: total,
                status: input.paymentStatus,
                last4: input.last4,
            },
            ...current,
        ]);
        setProducts((current) =>
            current.map((product) => {
                const line = items.find((item) => item.slug === product.slug);
                return line ? { ...product, stock: Math.max(0, product.stock - line.qty) } : product;
            }),
        );
        setLastOrderId(id);
        /* Lo que quedó sin marcar sigue en el carrito. */
        setCart((current) => current.filter((line) => !line.selected));
        return id;
    };

    const updateOrderStatus = (id: string, status: OrderStatus) =>
        setOrders((current) => current.map((order) => (order.id === id ? { ...order, status } : order)));

    const updateProduct = (slug: string, patch: Partial<Product>) =>
        setProducts((current) => current.map((product) => (product.slug === slug ? { ...product, ...patch } : product)));

    const selectProduct = (slug: string) => setSelectedSlug(slug);
    const openQuickView = (slug: string) => setQuickView(slug);
    const closeQuickView = () => setQuickView(null);

    const value = useMemo<StoreValue>(
        () => ({
            products,
            orders,
            customers,
            payments,
            cart,
            selectedLines,
            cartCount,
            selectedUnits,
            allSelected,
            setLineSelected,
            setAllSelected,
            cartSubtotal,
            city,
            setCity,
            shipping,
            cartTotal: cartSubtotal + shipping,
            addToCart,
            setQty,
            removeFromCart,
            clearCart,
            selectedSlug,
            selectProduct,
            quickView,
            openQuickView,
            closeQuickView,
            lastOrderId,
            placeOrder,
            updateOrderStatus,
            updateProduct,
        }),
        [products, orders, customers, payments, cart, selectedLines, cartCount, selectedUnits, allSelected, cartSubtotal, city, shipping, selectedSlug, quickView, lastOrderId],
    );

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
    const value = useContext(StoreContext);
    if (!value) throw new Error('useStore must be used inside StoreProvider');
    return value;
}
