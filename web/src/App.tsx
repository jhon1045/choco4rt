import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { StoreProvider } from './store';
import { SiteFooter, SiteHeader } from './ui';
import { Home, ProductPage, Shop } from './pages/shop';
import { CartPage, CheckoutPage, OrderView } from './pages/checkout';
import { AdminCustomers, AdminData, AdminIntegrations, AdminProducts } from './pages/admin';
import { AdminGate, AdminHomeLive, AdminInvoicesLive, AdminOrdersLive, AdminPaymentsLive } from './pages/adminLive';

export function App() {
    return (
        <StoreProvider>
            <div className="choco-shell">
                <SiteHeader />
                <main className="choco-main">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/tienda" element={<Shop />} />
                        <Route path="/producto" element={<ProductPage />} />
                        <Route path="/carrito" element={<CartPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/pedido" element={<OrderView id="" />} />
                        <Route path="/admin" element={<AdminGate />}>
                            <Route index element={<AdminHomeLive />} />
                            <Route path="pedidos" element={<AdminOrdersLive />} />
                            <Route path="productos" element={<AdminProducts />} />
                            <Route path="clientes" element={<AdminCustomers />} />
                            <Route path="facturas" element={<AdminInvoicesLive />} />
                            <Route path="pagos" element={<AdminPaymentsLive />} />
                            <Route path="datos" element={<AdminData />} />
                            <Route path="integraciones" element={<AdminIntegrations />} />
                        </Route>
                        <Route path="*" element={<Home />} />
                    </Routes>
                </main>
                <SiteFooter />
            </div>
        </StoreProvider>
    );
}
