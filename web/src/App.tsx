import React from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './store';
import { MobileBottomNav, MOSTRAR_PIE, SiteFooter, SiteHeader } from './ui';
import { Home, ProductPage, Shop } from './pages/shop';
import { BoutiqueHome } from './pages/boutique';
import { CartPage, CheckoutPage, OrderView } from './pages/checkout';
import { AdminData } from './pages/admin';
import { ProductModal } from './productModal';
import { AdminCustomersLive, AdminGate, AdminHomeLive, AdminIntegrationsLive, AdminInvoicesLive, AdminOrdersLive, AdminPaymentsLive, AdminProductsLive } from './pages/adminLive';

export function App() {
    const { pathname } = useLocation();
    const enAdmin = pathname === '/admin' || pathname.startsWith('/admin/');

    // El panel tiene su propia estructura: nada del encabezado, la cinta ni el menú de la tienda.
    if (enAdmin) {
        return <StoreProvider>
            <Routes>
                <Route path="/admin" element={<AdminGate />}>
                    <Route index element={<AdminHomeLive />} />
                    <Route path="pedidos" element={<AdminOrdersLive />} />
                    <Route path="productos" element={<AdminProductsLive />} />
                    <Route path="clientes" element={<AdminCustomersLive />} />
                    <Route path="facturas" element={<AdminInvoicesLive />} />
                    <Route path="pagos" element={<AdminPaymentsLive />} />
                    <Route path="datos" element={<AdminData />} />
                    <Route path="integraciones" element={<AdminIntegrationsLive />} />
                    <Route path="*" element={<AdminHomeLive />} />
                </Route>
            </Routes>
        </StoreProvider>;
    }

    return (
        <StoreProvider>
            {/* El encabezado va fuera de la columna para que sus franjas lleguen de borde a borde. */}
            <SiteHeader />
            <div className="choco-shell">
                <main className="choco-main">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/boutique" element={<BoutiqueHome />} />
                        <Route path="/tienda" element={<Shop />} />
                        <Route path="/producto" element={<ProductPage />} />
                        <Route path="/carrito" element={<CartPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/pedido" element={<OrderView id="" />} />
                        <Route path="/admin" element={<AdminGate />}>
                            <Route index element={<AdminHomeLive />} />
                            <Route path="pedidos" element={<AdminOrdersLive />} />
                            <Route path="productos" element={<AdminProductsLive />} />
                            <Route path="clientes" element={<AdminCustomersLive />} />
                            <Route path="facturas" element={<AdminInvoicesLive />} />
                            <Route path="pagos" element={<AdminPaymentsLive />} />
                            <Route path="datos" element={<AdminData />} />
                            <Route path="integraciones" element={<AdminIntegrationsLive />} />
                        </Route>
                        <Route path="*" element={<Home />} />
                    </Routes>
                </main>
            </div>
            {/* El pie va fuera de la columna para que su línea divisoria llegue de borde a borde. */}
            {MOSTRAR_PIE ? <SiteFooter /> : null}
            {/* En el carrito manda su propia barra de total y pago. */}
            {['/carrito', '/checkout'].includes(pathname) ? null : <MobileBottomNav />}
            <ProductModal />
        </StoreProvider>
    );
}
