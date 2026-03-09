import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard, Ticket, Users, Building2, UsersRound,
    Settings, Bell, ChevronLeft, ChevronRight, Zap
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/tickets', icon: Ticket, label: 'Tickets' },
    { to: '/contacts', icon: Users, label: 'Contacts' },
    { to: '/companies', icon: Building2, label: 'Companies' },
    { to: '/groups', icon: UsersRound, label: 'Groups' },
    { to: '/settings', icon: Settings, label: 'Settings' },
    { to: '/notifications', icon: Bell, label: 'Notifications' },
];

export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside
            className={`fixed top-0 left-0 h-screen bg-white border-r border-border flex flex-col transition-all duration-300 z-50 ${collapsed ? 'w-[68px]' : 'w-[240px]'
                }`}
        >
            {/* Logo */}
            <div className="h-16 flex items-center gap-3 px-4 border-b border-border flex-shrink-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0">
                    <Zap className="w-5 h-5 text-white" />
                </div>
                {!collapsed && (
                    <span className="font-bold text-lg text-text-primary tracking-tight whitespace-nowrap">
                        TicketDesk
                    </span>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                                ? 'bg-primary-50 text-primary-700 shadow-sm shadow-primary-500/10'
                                : 'text-text-secondary hover:bg-surface-lighter hover:text-text-primary'
                            }`
                        }
                    >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                ))}
            </nav>

            {/* Collapse button */}
            <div className="p-3 border-t border-border">
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="w-full flex items-center justify-center py-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-lighter transition-colors"
                >
                    {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
            </div>
        </aside>
    );
}
