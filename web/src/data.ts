import corazones from './photos/corazones-bandeja.jpg';
import cajaCorazones from './photos/caja-corazones.jpg';
import rosaBlanca from './photos/rosa-blanca.jpg';
import florCombinada from './photos/flor-combinada.jpg';
import fresas from './photos/fresas.jpg';
import bombon from './photos/bombon-arequipe.jpg';
import cajaX10 from './photos/caja-x10.jpg';
import vCajaX6 from './photos/v-caja-x6.jpg';
import vCajaX20 from './photos/v-caja-x20.jpg';
import vComboFlor from './photos/v-combo-flor.jpg';
import vComboFresas from './photos/v-combo-fresas.jpg';
import vDocena from './photos/v-docena.jpg';
import vFresasX3 from './photos/v-fresas-x3.jpg';
import vRosaX3 from './photos/v-rosa-x3.jpg';
import vSurtida from './photos/v-surtida.jpg';
import vBombonUnidad from './photos/v-bombon-unidad.jpg';
import logoChoco from './photos/logo.jpg';

/** Fotos reales del catálogo: el panel elige una de aquí al crear un producto. */
export const catalogoFotos: { clave: string; etiqueta: string; url: string }[] = [
    { clave: 'corazones-bandeja', etiqueta: 'Corazones en bandeja', url: corazones },
    { clave: 'caja-corazones', etiqueta: 'Caja de corazones', url: cajaCorazones },
    { clave: 'caja-x10', etiqueta: 'Caja x10', url: cajaX10 },
    { clave: 'rosa-blanca', etiqueta: 'Rosa de chocolate blanco', url: rosaBlanca },
    { clave: 'flor-combinada', etiqueta: 'Flor de chocolate combinado', url: florCombinada },
    { clave: 'fresas', etiqueta: 'Fresas con chocolate', url: fresas },
    { clave: 'bombon-arequipe', etiqueta: 'Bombón de arequipe', url: bombon },
    { clave: 'v-caja-x6', etiqueta: 'Caja x6', url: vCajaX6 },
    { clave: 'v-caja-x20', etiqueta: 'Caja x20', url: vCajaX20 },
    { clave: 'v-combo-flor', etiqueta: 'Combo caja + flor', url: vComboFlor },
    { clave: 'v-combo-fresas', etiqueta: 'Combo caja + fresas', url: vComboFresas },
    { clave: 'v-docena', etiqueta: 'Docena de corazones', url: vDocena },
    { clave: 'v-fresas-x3', etiqueta: 'Fresas x3', url: vFresasX3 },
    { clave: 'v-rosa-x3', etiqueta: 'Rosas x3', url: vRosaX3 },
    { clave: 'v-surtida', etiqueta: 'Caja surtida', url: vSurtida },
    { clave: 'v-bombon-unidad', etiqueta: 'Bombón unidad', url: vBombonUnidad },
    { clave: 'logo', etiqueta: 'Logo choco4RT', url: logoChoco },
];

export const fotoPorClave = (clave?: string | null) => catalogoFotos.find((foto) => foto.clave === clave);

export type Category = 'Corazones' | 'Cajas' | 'Flores' | 'Fresas' | 'Bombones' | 'Combos';

export type Product = {
    slug: string;
    name: string;
    category: Category;
    price: number;
    photo: string;
    description: string;
    details: { label: string; value: string }[];
    stock: number;
    active: boolean;
    /** Clave de la foto real del catálogo (solo productos creados desde el panel). */
    photoKey?: string;
    /** Precio anterior real, solo si hay una oferta vigente. */
    previousPrice?: number;
    /** Fecha y hora reales de cierre de la oferta (ISO). */
    offerEndsAt?: string;
    badge?: string;
    featured?: boolean;
};

export const categories: Category[] = ['Corazones', 'Cajas', 'Flores', 'Fresas', 'Bombones', 'Combos'];

export const seedProducts: Product[] = [
    {
        slug: 'corazones-de-chocolate',
        name: 'Corazones de chocolate x12',
        category: 'Corazones',
        price: 32000,
        photo: corazones,
        description: 'Doce corazones de chocolate con leche, hechos a mano en Sabaneta. El detalle que se regala en cualquier fecha.',
        details: [
            { label: 'Contenido', value: '12 corazones de 15 g' },
            { label: 'Chocolate', value: 'Con leche, 38% cacao' },
            { label: 'Empaque', value: 'Bandeja cubierta' },
        ],
        stock: 8,
        active: true,
        badge: 'Hecho a mano',
        featured: true,
    },
    {
        slug: 'caja-corazones-x10',
        name: 'Caja Corazones x10',
        category: 'Cajas',
        price: 45000,
        photo: cajaCorazones,
        description: 'Diez corazones rellenos con baño de chocolate blanco, acomodados en caja con papel seda. Nuestra caja de amor y amistad.',
        details: [
            { label: 'Contenido', value: '10 corazones rellenos' },
            { label: 'Relleno', value: 'Ganache de chocolate' },
            { label: 'Empaque', value: 'Caja rígida con lazo' },
        ],
        stock: 6,
        active: true,
        featured: true,
    },
    {
        slug: 'rosa-de-chocolate-blanco',
        name: 'Rosa de chocolate blanco',
        category: 'Flores',
        price: 18000,
        photo: rosaBlanca,
        description: 'Una rosa tallada a mano en chocolate blanco, en bolsa de celofán con lazo dorado. Se conserva semanas y no se marchita.',
        details: [
            { label: 'Contenido', value: '1 rosa de 60 g' },
            { label: 'Chocolate', value: 'Blanco' },
            { label: 'Empaque', value: 'Bolsa con lazo dorado' },
        ],
        stock: 12,
        active: true,
        badge: 'Para regalar',
        featured: true,
    },
    {
        slug: 'flor-de-chocolate-combinado',
        name: 'Flor de chocolate combinado',
        category: 'Flores',
        price: 22000,
        photo: florCombinada,
        description: 'Rosa de chocolate blanco y leche combinados, armada pétalo por pétalo. La versión grande de nuestra flor clásica.',
        details: [
            { label: 'Contenido', value: '1 flor de 90 g' },
            { label: 'Chocolate', value: 'Blanco y con leche' },
            { label: 'Empaque', value: 'Bolsa con lazo' },
        ],
        stock: 9,
        active: true,
        featured: true,
    },
    {
        slug: 'fresas-con-chocolate',
        name: 'Fresas con chocolate x9',
        category: 'Fresas',
        price: 28000,
        photo: fresas,
        description: 'Nueve fresas bañadas en chocolate blanco y oscuro con hilos de chocolate. Se preparan el mismo día de la entrega.',
        details: [
            { label: 'Contenido', value: '9 fresas bañadas' },
            { label: 'Chocolate', value: 'Blanco y oscuro' },
            { label: 'Entrega', value: 'Mismo día, en frío' },
        ],
        stock: 5,
        active: true,
        badge: 'Personalizable',
        featured: true,
    },
    {
        slug: 'bombon-arequipe-almendra',
        name: 'Bombón de arequipe y almendra',
        category: 'Bombones',
        price: 4500,
        photo: vBombonUnidad,
        description: 'Bombón de chocolate con leche relleno de arequipe y almendra tostada. Se vende por unidad o en bolsa de seis.',
        details: [
            { label: 'Contenido', value: '1 bombón de 20 g' },
            { label: 'Relleno', value: 'Arequipe y almendra' },
            { label: 'Empaque', value: 'Bolsa individual' },
        ],
        stock: 40,
        active: true,
    },
    {
        slug: 'caja-personalizada-x10',
        name: 'Caja personalizada x10',
        category: 'Cajas',
        price: 48000,
        photo: cajaX10,
        description: 'Caja armada a tu gusto: eliges los chocolates, el color del empaque y la tarjeta con tu mensaje. Ideal para fechas especiales.',
        details: [
            { label: 'Contenido', value: '10 chocolates a elección' },
            { label: 'Personalización', value: 'Tarjeta y lazo a color' },
            { label: 'Pedido', value: 'Con 24 horas de anticipación' },
        ],
        stock: 4,
        active: true,
        featured: true,
    },
    // Catálogo ampliado. Precios y textos son de ejemplo: se cambian cuando el negocio los defina.
    // Las fotos son recortes de las 7 fotos del perfil de Instagram, no material de terceros.
    {
        slug: 'caja-corazones-x6',
        name: 'Caja Corazones x6',
        category: 'Cajas',
        price: 32000,
        photo: vCajaX6,
        description: 'Seis corazones rellenos en caja pequeña, para un detalle sin gastar de más.',
        details: [
            { label: 'Contenido', value: '6 corazones rellenos' },
            { label: 'Relleno', value: 'Ganache de chocolate' },
            { label: 'Empaque', value: 'Caja rígida con lazo' },
        ],
        stock: 10,
        active: true,
    },
    {
        slug: 'caja-corazones-x20',
        name: 'Caja Corazones x20',
        category: 'Cajas',
        price: 82000,
        photo: vCajaX20,
        description: 'Veinte corazones para compartir en la oficina, el colegio o una mesa de celebración.',
        details: [
            { label: 'Contenido', value: '20 corazones de 15 g' },
            { label: 'Chocolate', value: 'Con leche, 38% cacao' },
            { label: 'Empaque', value: 'Bandeja cubierta' },
        ],
        stock: 4,
        active: true,
        badge: 'Para regalar',
    },
    {
        slug: 'combo-caja-y-flor',
        name: 'Combo caja + flor',
        category: 'Combos',
        price: 62000,
        photo: vComboFlor,
        description: 'Una caja de corazones y una rosa de chocolate blanco, envueltas por separado y con tarjeta.',
        details: [
            { label: 'Incluye', value: 'Caja x10 + rosa blanca' },
            { label: 'Tarjeta', value: 'Escrita a mano' },
            { label: 'Entrega', value: 'Sabaneta y valle de Aburrá' },
        ],
        stock: 6,
        active: true,
        featured: true,
    },
    {
        slug: 'combo-corazon-y-fresas',
        name: 'Combo corazón + fresas',
        category: 'Combos',
        price: 58000,
        photo: vComboFresas,
        description: 'Corazones de chocolate con leche y fresas bañadas, el combo que más se pide para sorprender.',
        details: [
            { label: 'Incluye', value: 'Corazones x12 + fresas x6' },
            { label: 'Fresas', value: 'Baño de chocolate oscuro' },
            { label: 'Entrega', value: 'Pedido hoy, entrega mañana' },
        ],
        stock: 6,
        active: true,
    },
    {
        slug: 'bombones-surtidos-x12',
        name: 'Bombones surtidos x12',
        category: 'Bombones',
        price: 42000,
        photo: vDocena,
        description: 'Doce bombones surtidos: arequipe, almendra y ganache, en caja lista para regalar.',
        details: [
            { label: 'Contenido', value: '12 bombones surtidos' },
            { label: 'Rellenos', value: 'Arequipe, almendra, ganache' },
            { label: 'Empaque', value: 'Caja rígida' },
        ],
        stock: 12,
        active: true,
    },
    {
        slug: 'fresas-con-chocolate-x3',
        name: 'Fresas con chocolate x3',
        category: 'Fresas',
        price: 16000,
        photo: vFresasX3,
        description: 'Tres fresas bañadas en chocolate, para un detalle pequeño o para probar antes de la caja grande.',
        details: [
            { label: 'Contenido', value: '3 fresas bañadas' },
            { label: 'Chocolate', value: 'Oscuro y blanco' },
            { label: 'Empaque', value: 'Bolsa con lazo' },
        ],
        stock: 9,
        active: true,
    },
    {
        slug: 'rosas-blancas-x3',
        name: 'Rosas blancas x3',
        category: 'Flores',
        price: 48000,
        photo: vRosaX3,
        description: 'Tres rosas de chocolate blanco envueltas una por una, el detalle que no se marchita.',
        details: [
            { label: 'Contenido', value: '3 rosas de chocolate blanco' },
            { label: 'Chocolate', value: 'Blanco, 30% cacao' },
            { label: 'Empaque', value: 'Bolsa individual con lazo' },
        ],
        stock: 6,
        active: true,
        badge: 'Personalizable',
    },
    {
        slug: 'caja-surtida-x16',
        name: 'Caja surtida x16',
        category: 'Cajas',
        price: 68000,
        photo: vSurtida,
        description: 'Dieciséis chocolates surtidos entre corazones de leche y de blanco, en caja de regalo.',
        details: [
            { label: 'Contenido', value: '16 chocolates surtidos' },
            { label: 'Chocolate', value: 'Leche y blanco' },
            { label: 'Empaque', value: 'Caja rígida' },
        ],
        stock: 5,
        active: true,
    },
];


export type PaymentMethod = 'Tarjeta' | 'Nequi' | 'Contraentrega';
export type OrderStatus = 'Pendiente' | 'Pagado' | 'Alistando' | 'Enviado' | 'Entregado' | 'Cancelado';

export type OrderItem = { slug: string; name: string; qty: number; price: number };

export type Order = {
    id: string;
    date: string;
    customerId: string;
    customerName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    notes: string;
    items: OrderItem[];
    subtotal: number;
    shipping: number;
    total: number;
    status: OrderStatus;
    method: PaymentMethod;
    invoice: string;
    paymentRef: string;
};

export type Customer = {
    id: string;
    name: string;
    phone: string;
    email: string;
    city: string;
    since: string;
};

export type Payment = {
    id: string;
    ref: string;
    date: string;
    orderId: string;
    method: PaymentMethod;
    amount: number;
    status: 'Aprobado' | 'Rechazado' | 'Pendiente';
    last4: string;
};

export const money = (value: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);

export const shortDate = (iso: string) => {
    const d = new Date(`${iso}T12:00:00`);
    return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });
};

export const longDate = (iso: string) => {
    const d = new Date(`${iso}T12:00:00`);
    return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' });
};

export const cityRates: { city: string; rate: number }[] = [
    { city: 'Sabaneta', rate: 6000 },
    { city: 'Envigado', rate: 9000 },
    { city: 'Itagüí', rate: 9000 },
    { city: 'La Estrella', rate: 9000 },
    { city: 'Medellín', rate: 9000 },
    { city: 'Caldas', rate: 12000 },
    { city: 'Otro municipio de Antioquia', rate: 14000 },
];

export const FREE_SHIPPING_FROM = 120000;

export function shippingFor(city: string, subtotal: number) {
    if (city === 'Recoger en Sabaneta') return 0;
    if (subtotal >= FREE_SHIPPING_FROM) return 0;
    const match = cityRates.find((row) => row.city === city);
    return match ? match.rate : 14000;
}

export const seedCustomers: Customer[] = [
    { id: 'C-01', name: 'Camila Restrepo', phone: '300 512 4488', email: 'camila.restrepo@gmail.com', city: 'Envigado', since: '2026-10-04' },
    { id: 'C-02', name: 'Andrés Mejía', phone: '311 208 7731', email: 'amejia88@hotmail.com', city: 'Medellín', since: '2026-10-19' },
    { id: 'C-03', name: 'Valentina Gómez', phone: '320 447 1920', email: 'valen.gomez@gmail.com', city: 'Sabaneta', since: '2026-11-02' },
    { id: 'C-04', name: 'Sebastián Henao', phone: '304 663 5512', email: 'sebas.henao@outlook.com', city: 'Itagüí', since: '2026-11-21' },
    { id: 'C-05', name: 'Laura Zapata', phone: '312 890 4477', email: 'laura.zapata@gmail.com', city: 'La Estrella', since: '2026-11-29' },
    { id: 'C-06', name: 'Mateo Ospina', phone: '301 335 9014', email: 'mateo.ospina@gmail.com', city: 'Sabaneta', since: '2026-12-05' },
];

type Seed = [string, string, string, PaymentMethod, OrderStatus, string, [string, number][]];

const seeds: Seed[] = [
    ['2026-12-16', 'C-06', 'Sabaneta', 'Tarjeta', 'Pagado', '12:40', [['corazones-de-chocolate', 1], ['bombon-arequipe-almendra', 4]]],
    ['2026-12-16', 'C-03', 'Sabaneta', 'Nequi', 'Alistando', '10:15', [['caja-corazones-x10', 1]]],
    ['2026-12-15', 'C-01', 'Envigado', 'Tarjeta', 'Alistando', '18:05', [['caja-personalizada-x10', 1], ['rosa-de-chocolate-blanco', 1]]],
    ['2026-12-15', 'C-04', 'Itagüí', 'Contraentrega', 'Enviado', '09:30', [['fresas-con-chocolate', 1]]],
    ['2026-12-14', 'C-02', 'Medellín', 'Tarjeta', 'Enviado', '16:22', [['flor-de-chocolate-combinado', 2]]],
    ['2026-12-14', 'C-05', 'La Estrella', 'Nequi', 'Entregado', '11:10', [['corazones-de-chocolate', 2]]],
    ['2026-12-13', 'C-03', 'Sabaneta', 'Tarjeta', 'Entregado', '15:48', [['caja-corazones-x10', 2]]],
    ['2026-12-12', 'C-06', 'Sabaneta', 'Nequi', 'Entregado', '13:02', [['bombon-arequipe-almendra', 6]]],
    ['2026-12-11', 'C-01', 'Envigado', 'Tarjeta', 'Entregado', '19:20', [['caja-personalizada-x10', 1]]],
    ['2026-12-10', 'C-02', 'Medellín', 'Contraentrega', 'Entregado', '08:55', [['fresas-con-chocolate', 2]]],
    ['2026-12-09', 'C-04', 'Itagüí', 'Tarjeta', 'Entregado', '17:31', [['rosa-de-chocolate-blanco', 3]]],
    ['2026-12-08', 'C-05', 'La Estrella', 'Nequi', 'Cancelado', '14:12', [['flor-de-chocolate-combinado', 1]]],
    ['2026-12-06', 'C-03', 'Sabaneta', 'Tarjeta', 'Entregado', '12:00', [['corazones-de-chocolate', 1], ['rosa-de-chocolate-blanco', 1]]],
    ['2026-12-04', 'C-01', 'Envigado', 'Nequi', 'Entregado', '16:40', [['caja-corazones-x10', 1]]],
];

const productsBySlug = new Map(seedProducts.map((product) => [product.slug, product]));

export const seedOrders: Order[] = seeds.map(([date, customerId, city, method, status, time, items], index) => {
    const customer = seedCustomers.find((row) => row.id === customerId)!;
    const lines: OrderItem[] = items.map(([slug, qty]) => {
        const product = productsBySlug.get(slug)!;
        return { slug, name: product.name, qty, price: product.price };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.qty * line.price, 0);
    const shipping = status === 'Cancelado' ? 0 : shippingFor(city, subtotal);
    const number = 1001 + index;
    return {
        id: `CH-${number}`,
        date,
        customerId,
        customerName: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: city === 'Sabaneta' ? 'Calle 75 sur # 43-12, apto 201' : 'Dirección de entrega registrada',
        city,
        notes: '',
        items: lines,
        subtotal,
        shipping,
        total: subtotal + shipping,
        status,
        method,
        invoice: `FE-${String(41 + index).padStart(4, '0')}`,
        paymentRef: `WMP-${(0x9f3a + index * 137).toString(16).toUpperCase()}`,
    };
});

export const seedPayments: Payment[] = seedOrders
    .filter((order) => order.status !== 'Cancelado')
    .map((order) => ({
        id: `P-${order.id}`,
        ref: order.paymentRef,
        date: order.date,
        orderId: order.id,
        method: order.method,
        amount: order.total,
        status: order.method === 'Contraentrega' ? (order.status === 'Entregado' ? 'Aprobado' : 'Pendiente') : 'Aprobado',
        last4: order.method === 'Tarjeta' ? ['4242', '1111', '8813', '0342'][Number(order.id.slice(-1)) % 4] : '',
    }));

export const dataModel: { table: string; rows: number; fields: string[] }[] = [
    { table: 'productos', rows: seedProducts.length, fields: ['id', 'slug', 'nombre', 'categoria', 'precio', 'stock', 'activo', 'foto'] },
    { table: 'clientes', rows: seedCustomers.length, fields: ['id', 'nombre', 'telefono', 'email', 'ciudad', 'creado_en'] },
    { table: 'pedidos', rows: seedOrders.length, fields: ['id', 'cliente_id', 'fecha', 'estado', 'subtotal', 'envio', 'total', 'metodo_pago'] },
    { table: 'pedido_items', rows: seedOrders.reduce((sum, order) => sum + order.items.length, 0), fields: ['id', 'pedido_id', 'producto_id', 'cantidad', 'precio_unitario'] },
    { table: 'facturas', rows: seedOrders.length, fields: ['id', 'pedido_id', 'numero', 'fecha', 'subtotal', 'iva', 'total', 'estado'] },
    { table: 'pagos', rows: seedPayments.length, fields: ['id', 'pedido_id', 'referencia', 'metodo', 'monto', 'estado', 'creado_en'] },
];
