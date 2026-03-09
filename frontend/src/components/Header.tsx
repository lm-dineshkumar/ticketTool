import { observer } from 'mobx-react-lite';
import { useAuthStore } from '../stores/RootStore';
import { Bell, LogOut, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

const Header = observer(() => {
    const auth = useAuthStore();
    const [showTenantMenu, setShowTenantMenu] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const tenantRef = useRef<HTMLDivElement>(null);
    const userRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (tenantRef.current && !tenantRef.current.contains(e.target as Node)) setShowTenantMenu(false);
            if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserMenu(false);
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    return (
        <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-6 sticky top-0 z-40">
            {/* Tenant selector */}
            <div ref={tenantRef} className="relative">
                <button
                    onClick={() => setShowTenantMenu(!showTenantMenu)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-lighter hover:bg-gray-200/60 text-sm font-medium text-text-primary transition-colors"
                >
                    <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    {auth.currentTenant?.name || 'Select Tenant'}
                    <ChevronDown className="w-4 h-4 text-text-muted" />
                </button>

                {showTenantMenu && (
                    <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-border rounded-xl shadow-xl shadow-gray-200/60 py-1 overflow-hidden">
                        {auth.tenants.map((t) => (
                            <button
                                key={t.id}
                                onClick={() => { auth.setCurrentTenant(t); setShowTenantMenu(false); }}
                                className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${auth.currentTenant?.id === t.id
                                        ? 'bg-primary-50 text-primary-700'
                                        : 'text-text-secondary hover:bg-surface-lighter hover:text-text-primary'
                                    }`}
                            >
                                <div className="font-medium">{t.name}</div>
                                <div className="text-xs text-text-muted">{t.slug}</div>
                            </button>
                        ))}
                        {auth.tenants.length === 0 && (
                            <div className="px-4 py-3 text-sm text-text-muted">No tenants available</div>
                        )}
                    </div>
                )}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
                <button className="relative p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-lighter transition-colors">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full" />
                </button>

                <div ref={userRef} className="relative">
                    <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-lg hover:bg-surface-lighter transition-colors"
                    >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-xs font-bold text-white">
                            {auth.user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="text-left hidden sm:block">
                            <div className="text-sm font-medium text-text-primary">{auth.user?.name}</div>
                            <div className="text-xs text-text-muted">{auth.user?.isSuperAdmin ? 'Super Admin' : 'Agent'}</div>
                        </div>
                        <ChevronDown className="w-4 h-4 text-text-muted" />
                    </button>

                    {showUserMenu && (
                        <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-border rounded-xl shadow-xl shadow-gray-200/60 py-1">
                            <div className="px-4 py-2 border-b border-border">
                                <div className="text-sm font-medium text-text-primary">{auth.user?.name}</div>
                                <div className="text-xs text-text-muted">{auth.user?.email}</div>
                            </div>
                            <button
                                onClick={() => auth.logout()}
                                className="w-full text-left px-4 py-2.5 text-sm text-danger hover:bg-red-50 flex items-center gap-2 transition-colors"
                            >
                                <LogOut className="w-4 h-4" /> Sign Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
});

export default Header;
