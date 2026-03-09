import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { StoreProvider, rootStoreInstance } from './stores/RootStore';
import Layout from './components/Layout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import TicketsPage from './pages/tickets/TicketsPage';
import ContactsPage from './pages/contacts/ContactsPage';
import CompaniesPage from './pages/companies/CompaniesPage';
import GroupsPage from './pages/groups/GroupsPage';
import SettingsPage from './pages/settings/SettingsPage';
import NotificationsPage from './pages/notifications/NotificationsPage';

export default function App() {
    return (
        <StoreProvider value={rootStoreInstance}>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route element={<Layout />}>
                        <Route path="/dashboard" element={<DashboardPage />} />
                        <Route path="/tickets" element={<TicketsPage />} />
                        <Route path="/contacts" element={<ContactsPage />} />
                        <Route path="/companies" element={<CompaniesPage />} />
                        <Route path="/groups" element={<GroupsPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/notifications" element={<NotificationsPage />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        style: {
                            background: '#1e293b',
                            color: '#f1f5f9',
                            border: '1px solid #334155',
                            borderRadius: '12px',
                            fontSize: '14px',
                        },
                    }}
                />
            </BrowserRouter>
        </StoreProvider>
    );
}
