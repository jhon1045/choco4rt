import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { StoreProvider } from './store';
import { SiteFooter, SiteHeader } from './ui';
import { Home, ProductPage, Shop } from './pages/shop';
import { CartPage, CheckoutPage, OrderView } from './pages/checkout';
import { AdminCustomers, AdminData, AdminHome, AdminIntegrations, AdminInvoices, AdminOrders, AdminPayments, AdminProducts } from './pages/admin';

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
                        <Route path="/admin" element={<AdminHome />} />
                        <Route path="/admin/pedidos" element={<AdminOrders />} />
                        <Route path="/admin/productos" element={<AdminProducts />} />
                        <Route path="/admin/clientes" element={<AdminCustomers />} />
                        <Route path="/admin/facturas" element={<AdminInvoices />} />
                        <Route path="/admin/pagos" element={<AdminPayments />} />
                        <Route path="/admin/datos" element={<AdminData />} />
                        <Route path="/admin/integraciones" element={<AdminIntegrations />} />
                        <Route path="*" element={<Home />} />
                    </Routes>
                </main>
                <SiteFooter />
            </div>
        </StoreProvider>
    );
}
