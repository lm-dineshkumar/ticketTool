import { useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useDashboardStore } from '../../stores/RootStore';
import { Ticket, Users, Building2, UserX, AlertTriangle, Clock, CheckCircle, XCircle } from 'lucide-react';

const statusColors: Record<string, string> = {
    open: 'from-blue-500 to-blue-600', pending: 'from-amber-500 to-amber-600',
    resolved: 'from-emerald-500 to-emerald-600', closed: 'from-slate-400 to-slate-500',
};

const priorityColors: Record<string, string> = {
    low: 'bg-slate-50 text-slate-600 border-slate-200',
    medium: 'bg-blue-50 text-blue-600 border-blue-200',
    high: 'bg-amber-50 text-amber-600 border-amber-200',
    urgent: 'bg-red-50 text-red-600 border-red-200',
};

const DashboardPage = observer(() => {
    const auth = useAuthStore();
    const dashboard = useDashboardStore();

    useEffect(() => {
        if (auth.tenantId) dashboard.loadStats(auth.tenantId);
    }, [auth.tenantId]);

    if (!auth.currentTenant) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <Building2 className="w-12 h-12 text-text-muted mx-auto mb-3" />
                    <p className="text-text-secondary">Please create or select a tenant to get started</p>
                </div>
            </div>
        );
    }

    if (dashboard.isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const stats = dashboard.stats;
    const summaryCards = [
        { label: 'Total Tickets', value: stats?.totalTickets ?? 0, icon: Ticket, gradient: 'from-primary-500 to-primary-700', shadow: 'shadow-primary-500/20' },
        { label: 'Total Contacts', value: stats?.totalContacts ?? 0, icon: Users, gradient: 'from-cyan-500 to-cyan-700', shadow: 'shadow-cyan-500/20' },
        { label: 'Total Companies', value: stats?.totalCompanies ?? 0, icon: Building2, gradient: 'from-emerald-500 to-emerald-700', shadow: 'shadow-emerald-500/20' },
        { label: 'Unassigned', value: stats?.unassigned ?? 0, icon: UserX, gradient: 'from-rose-500 to-rose-600', shadow: 'shadow-rose-500/20' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
                <p className="text-text-muted text-sm mt-1">Overview of your ticketing system</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {summaryCards.map((card) => (
                    <div key={card.label} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 shadow-lg ${card.shadow}`}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-6 translate-x-6" />
                        <card.icon className="w-8 h-8 text-white/80 mb-3" />
                        <div className="text-3xl font-bold text-white">{card.value}</div>
                        <div className="text-sm text-white/70 mt-1">{card.label}</div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">By Status</h3>
                    <div className="space-y-3">
                        {Object.entries(stats?.byStatus ?? {}).map(([status, count]) => {
                            const total = stats?.totalTickets || 1;
                            const pct = Math.round((count / total) * 100);
                            const icons: Record<string, any> = { open: AlertTriangle, pending: Clock, resolved: CheckCircle, closed: XCircle };
                            const Icon = icons[status] || Ticket;
                            return (
                                <div key={status} className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${statusColors[status]} flex items-center justify-center`}>
                                        <Icon className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-sm font-medium text-text-primary capitalize">{status}</span>
                                            <span className="text-sm text-text-muted">{count} ({pct}%)</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-surface-lighter rounded-full overflow-hidden">
                                            <div className={`h-full bg-gradient-to-r ${statusColors[status]} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">By Priority</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {Object.entries(stats?.byPriority ?? {}).map(([priority, count]) => (
                            <div key={priority} className={`rounded-xl border p-4 ${priorityColors[priority]}`}>
                                <div className="text-2xl font-bold">{count}</div>
                                <div className="text-xs uppercase tracking-wider mt-1 opacity-80">{priority}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
});

export default DashboardPage;
