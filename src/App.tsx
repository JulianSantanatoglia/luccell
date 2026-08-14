import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { CatalogPage } from "./pages/CatalogPage";
import { ProductPage } from "./pages/ProductPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { AccountPage } from "./pages/AccountPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminProductFormPage } from "./pages/admin/AdminProductFormPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminOrderDetailPage } from "./pages/admin/AdminOrderDetailPage";
import { AdminCouponsPage } from "./pages/admin/AdminCouponsPage";
import { AdminCustomersPage } from "./pages/admin/AdminCustomersPage";
import { AdminCatalogSettingsPage } from "./pages/admin/AdminCatalogSettingsPage";
import { AdminTpvPage } from "./pages/admin/AdminTpvPage";
import { AdminInvoicesPage } from "./pages/admin/AdminInvoicesPage";
import { AdminInvoiceDetailPage } from "./pages/admin/AdminInvoiceDetailPage";
import { AdminInvoiceSettingsPage } from "./pages/admin/AdminInvoiceSettingsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="catalogo" element={<CatalogPage />} />
        <Route path="producto/:slug" element={<ProductPage />} />
        <Route path="carrito" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="pedido-confirmado" element={<OrderConfirmationPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegisterPage />} />
        <Route path="cuenta" element={<AccountPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="productos" element={<AdminProductsPage />} />
        <Route path="productos/nuevo" element={<AdminProductFormPage />} />
        <Route path="productos/:id" element={<AdminProductFormPage />} />
        <Route path="pedidos" element={<AdminOrdersPage />} />
        <Route path="pedidos/:id" element={<AdminOrderDetailPage />} />
        <Route path="clientes" element={<AdminCustomersPage />} />
        <Route path="cupones" element={<AdminCouponsPage />} />
        <Route path="catalogo" element={<AdminCatalogSettingsPage />} />
        <Route path="tpv" element={<AdminTpvPage />} />
        <Route path="facturas" element={<AdminInvoicesPage />} />
        <Route path="facturas/:id" element={<AdminInvoiceDetailPage />} />
        <Route path="facturacion" element={<AdminInvoiceSettingsPage />} />
      </Route>
    </Routes>
  );
}
