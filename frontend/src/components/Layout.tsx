import { Outlet, Navigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useAuthStore } from '../stores/RootStore';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = observer(() => {
    const auth = useAuthStore();

    if (auth.isLoading) {
        return (
            <div className="min-h-screen bg-surface flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!auth.isAuthenticated) return <Navigate to="/login" replace />;

    return (
        <div className="min-h-screen bg-surface flex">
            <Sidebar />
            <div className="flex-1 ml-[240px] flex flex-col min-h-screen transition-all duration-300">
                <Header />
                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
});

export default Layout;
