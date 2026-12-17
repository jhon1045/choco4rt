create table usuarios (
    id uuid primary key default gen_random_uuid(),
    email text not null unique,
    password_hash text not null,
    rol text not null default 'ADMIN',
    activo boolean not null default true,
    creado_en timestamptz not null default now()
);

create table clientes (
    id uuid primary key default gen_random_uuid(),
    nombre text not null,
    telefono text not null unique,
    email text,
    ciudad text,
    creado_en timestamptz not null default now()
);

create table productos (
    id uuid primary key default gen_random_uuid(),
    slug text not null unique,
    nombre text not null,
    categoria text not null,
    precio integer not null check (precio >= 0),
    stock integer not null default 0 check (stock >= 0),
    activo boolean not null default true,
    creado_en timestamptz not null default now()
);

create table pedidos (
    id uuid primary key default gen_random_uuid(),
    numero text not null unique,
    cliente_id uuid not null references clientes(id),
    estado text not null default 'pendiente'
        check (estado in ('pendiente', 'pagado', 'alistando', 'enviado', 'entregado', 'cancelado')),
    subtotal integer not null check (subtotal >= 0),
    envio integer not null default 0 check (envio >= 0),
    total integer not null check (total >= 0),
    metodo_pago text not null check (metodo_pago in ('tarjeta', 'nequi', 'contraentrega')),
    direccion text,
    ciudad text,
    notas text,
    referencia_pago text,
    creado_en timestamptz not null default now()
);

create table pedido_items (
    id uuid primary key default gen_random_uuid(),
    pedido_id uuid not null references pedidos(id) on delete cascade,
    producto_id uuid references productos(id),
    nombre text not null,
    cantidad integer not null check (cantidad > 0),
    precio_unitario integer not null check (precio_unitario >= 0)
);

create table facturas (
    id uuid primary key default gen_random_uuid(),
    pedido_id uuid not null unique references pedidos(id) on delete cascade,
    numero text not null unique,
    fecha date not null default current_date,
    subtotal integer not null,
    iva_incluido integer not null,
    total integer not null,
    estado text not null default 'emitida' check (estado in ('emitida', 'anulada'))
);

create table pagos (
    id uuid primary key default gen_random_uuid(),
    pedido_id uuid not null references pedidos(id) on delete cascade,
    referencia text,
    proveedor text not null check (proveedor in ('nequi', 'wompi', 'mercadopago', 'contraentrega')),
    metodo text not null,
    monto integer not null check (monto >= 0),
    estado text not null default 'pendiente' check (estado in ('aprobado', 'pendiente', 'rechazado')),
    ultimos4 text,
    creado_en timestamptz not null default now()
);

create index pedidos_cliente_idx on pedidos (cliente_id, creado_en desc);
create index pedidos_estado_idx on pedidos (estado);
create index pagos_referencia_idx on pagos (referencia);
create index pagos_pedido_idx on pagos (pedido_id);

create sequence pedido_numero_seq start with 1001;
create sequence factura_numero_seq start with 1;

insert into productos (slug, nombre, categoria, precio, stock) values
    ('corazones-de-chocolate', 'Corazones de chocolate x12', 'Corazones', 32000, 8),
    ('caja-corazones-x10', 'Caja Corazones x10', 'Cajas', 45000, 6),
    ('rosa-de-chocolate-blanco', 'Rosa de chocolate blanco', 'Flores', 18000, 12),
    ('flor-de-chocolate-combinado', 'Flor de chocolate combinado', 'Flores', 22000, 9),
    ('fresas-con-chocolate', 'Fresas con chocolate x9', 'Fresas', 28000, 5),
    ('bombon-arequipe-almendra', 'Bombón de arequipe y almendra', 'Bombones', 4500, 40),
    ('caja-personalizada-x10', 'Caja personalizada x10', 'Cajas', 48000, 4)
on conflict (slug) do nothing;
