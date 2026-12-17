import type { PaymentMethod } from './data';

export const gateway = {
    provider: 'Wompi',
    mode: 'sandbox' as const,
    publicKey: 'pub_test_xxxxxxxxxxxxxxxxxxxxxxxx',
    integritySecret: 'test_integrity_xxxxxxxxxxxxxxxx',
    checkoutUrl: 'https://checkout.wompi.co/p/',
    eventsUrl: '/api/pagos/wompi/eventos',
    currency: 'COP',
};

export type GatewayStatus = 'Aprobado' | 'Rechazado' | 'Pendiente';

export type PaymentResult = {
    ok: boolean;
    status: GatewayStatus;
    ref: string;
    message: string;
    last4: string;
};

export function onlyDigits(value: string) {
    return value.replace(/\D/g, '');
}

export function formatCard(value: string) {
    const digits = onlyDigits(value).slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(value: string) {
    const digits = onlyDigits(value).slice(0, 4);
    return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function detectBrand(value: string) {
    const digits = onlyDigits(value);
    if (/^4/.test(digits)) return 'Visa';
    if (/^5[1-5]/.test(digits)) return 'Mastercard';
    if (/^3[47]/.test(digits)) return 'Amex';
    return 'Tarjeta';
}

function luhn(value: string) {
    const digits = onlyDigits(value);
    if (digits.length < 13) return false;
    let sum = 0;
    let double = false;
    for (let index = digits.length - 1; index >= 0; index -= 1) {
        let digit = Number(digits[index]);
        if (double) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        double = !double;
    }
    return sum % 10 === 0;
}

export function cardError(number: string, expiry: string, cvv: string, holder: string) {
    if (holder.trim().length < 4) return 'Escribe el nombre como aparece en la tarjeta.';
    if (!luhn(number)) return 'El número de tarjeta no es válido. En pruebas usa 4242 4242 4242 4242.';
    const [month, year] = expiry.split('/');
    if (!month || !year || Number(month) < 1 || Number(month) > 12 || year.length !== 2) return 'La fecha de vencimiento va como MM/AA.';
    if (onlyDigits(cvv).length < 3) return 'El código de seguridad tiene 3 o 4 dígitos.';
    return null;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function reference() {
    const block = () => Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
    return `WMP-${block()}${block().slice(0, 2)}`;
}

export async function processPayment(input: {
    method: PaymentMethod;
    amount: number;
    card?: { number: string; expiry: string; cvv: string; holder: string };
}): Promise<PaymentResult> {
    await wait(1500);

    if (input.method === 'Contraentrega') {
        return {
            ok: true,
            status: 'Pendiente',
            ref: reference(),
            message: 'Pedido registrado. Pagas en efectivo cuando lo recibas.',
            last4: '',
        };
    }

    if (input.method === 'Nequi') {
        return {
            ok: true,
            status: 'Aprobado',
            ref: reference(),
            message: 'Pago aprobado en modo prueba. En producción el cliente confirma en su app Nequi.',
            last4: '',
        };
    }

    const digits = onlyDigits(input.card?.number ?? '');
    if (digits === '4111111111111111') {
        return {
            ok: false,
            status: 'Rechazado',
            ref: reference(),
            message: 'El banco rechazó el pago (fondos insuficientes). Es la tarjeta de prueba para ver un rechazo.',
            last4: digits.slice(-4),
        };
    }

    return {
        ok: true,
        status: 'Aprobado',
        ref: reference(),
        message: 'Pago aprobado en modo prueba. No se cobró dinero real.',
        last4: digits.slice(-4),
    };
}
