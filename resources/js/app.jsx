import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import VendorsList from './pages/Vendors/VendorsList';
import RFQList from './pages/RFQs/RFQList';
import RFQDetail from './pages/RFQs/RFQDetail';
import QuotationList from './pages/Quotations/QuotationList';
import POList from './pages/PurchaseOrders/POList';
import PODetail from './pages/PurchaseOrders/PODetail';
import InvoiceList from './pages/Invoices/InvoiceList';
import InvoiceDetail from './pages/Invoices/InvoiceDetail';
import ActivityLogs from './pages/ActivityLogs';
import Reports from './pages/Reports';
import Approvals from './pages/Approvals';

const App = () => {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />

                    {/* Authenticated Dashboard Shell */}
                    <Route element={<Layout />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/vendors" element={<VendorsList />} />
                        <Route path="/rfqs" element={<RFQList />} />
                        <Route path="/rfqs/:id" element={<RFQDetail />} />
                        <Route path="/quotations" element={<QuotationList />} />
                        <Route path="/purchase-orders" element={<POList />} />
                        <Route path="/purchase-orders/:id" element={<PODetail />} />
                        <Route path="/invoices" element={<InvoiceList />} />
                        <Route path="/invoices/:id" element={<InvoiceDetail />} />
                        <Route path="/logs" element={<ActivityLogs />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/approvals" element={<Approvals />} />
                        
                        {/* Default Redirects */}
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />
                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
};

// Mount to Blade Container #app
const rootElement = document.getElementById('app');
if (rootElement) {
    ReactDOM.createRoot(rootElement).render(<App />);
}
