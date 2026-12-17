// Configuración de la tienda. Cambia aquí los datos del negocio y las llaves de pago.
// Las llaves de producción nunca deben quedar en el código del navegador:
// van en el backend (variables de entorno) y aquí solo la llave pública.

export const storeConfig = {
    brand: 'choco4RT',
    whatsapp: '573137646630',
    whatsappLabel: '313 764 6630',
    nequi: '304 427 6939',
    nequiRaw: '3044276939',
    city: 'Sabaneta',
    freeShippingFrom: 120000,
};

export type PaymentProvider = 'nequi' | 'wompi' | 'mercadopago';

// Proveedor activo. 'demo' usa el simulador de src/payments.ts.
export const activeProvider: PaymentProvider | 'demo' = 'demo';

export const paymentConfig = {
    nequi: {
        // Vinculación Negocios Nequi: https://www.nequi.com.co/negocios/vinculacion
        // Consola y llaves de prueba: https://docs.conecta.nequi.com.co/
        phoneNumber: storeConfig.nequiRaw,
        clientId: 'REEMPLAZA_CLIENT_ID_NEQUI',
        clientSecret: 'REEMPLAZA_CLIENT_SECRET_NEQUI',
        apiKey: 'REEMPLAZA_API_KEY_NEQUI',
        apiBase: 'https://api.nequi.com.co',
        pushPath: '/payments/v2/-services-paymentservice-unregisteredpayment',
        webhookPath: '/api/pagos/nequi/eventos',
    },
    wompi: {
        // Llaves y ambientes: https://docs.wompi.co/docs/colombia/ambientes-y-llaves/
        // Checkout web: https://docs.wompi.co/docs/colombia/widget-checkout-web/
        // Eventos: https://docs.wompi.co/docs/colombia/eventos/
        publicKey: 'pub_prod_REEMPLAZA',
        integritySecret: 'prod_integrity_REEMPLAZA',
        eventsSecret: 'prod_events_REEMPLAZA',
        checkoutUrl: 'https://checkout.wompi.co/p/',
        webhookPath: '/api/pagos/wompi/eventos',
    },
    mercadopago: {
        // Documentación: https://www.mercadopago.com.co/developers/es/docs/checkout-api-payments/overview
        publicKey: 'APP_USR_REEMPLAZA',
        accessToken: 'REEMPLAZA_ACCESS_TOKEN',
        webhookPath: '/api/pagos/mercadopago/eventos',
    },
    backend: {
        // Dónde vive el servidor que firma los pagos y recibe los webhooks.
        baseUrl: 'https://api.choco4rt.com',
    },
};

// Backend real (Spring Boot). En Vercel la URL llega por VITE_API_URL.
const apiBase = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export const api = {
    enabled: Boolean(apiBase),
    baseUrl: apiBase,
};
