import { useEffect, useMemo, useCallback } from 'react';
import { observer } from 'mobx-react-lite';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry, type ColDef, type ICellRendererParams } from 'ag-grid-community';
import { useAuthStore, useTicketStore } from '../../stores/RootStore';
import type { Ticket, TicketStatus, TicketPriority } from '../../types';
import { Plus, RefreshCw, Search, Eye } from 'lucide-react';
import { useState } from 'react';
import TicketDetailModal from './TicketDetailModal';
import CreateTicketModal from './CreateTicketModal';

ModuleRegistry.registerModules([AllCommunityModule]);

const statusStyles: Record<TicketStatus, string> = {
    open: 'bg-blue-500/15 text-blue-400', pending: 'bg-amber-500/15 text-amber-400',
    resolved: 'bg-emerald-500/15 text-emerald-400', closed: 'bg-slate-500/15 text-slate-400',
};
const priorityStyles: Record<TicketPriority, string> = {
    low: 'bg-slate-500/15 text-slate-400', medium: 'bg-blue-500/15 text-blue-400',
    high: 'bg-amber-500/15 text-amber-400', urgent: 'bg-red-500/15 text-red-400',
};

const TicketsPage = observer(() => {
    const auth = useAuthStore();
    const store = useTicketStore();
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [showCreate, setShowCreate] = useState(false);

    const load = useCallback(() => {
        if (auth.tenantId) store.loadTickets(auth.tenantId);
    }, [auth.tenantId, store.search, store.statusFilter, store.priorityFilter]);

    useEffect(() => { load(); }, [load]);

    const columnDefs = useMemo<ColDef<Ticket>[]>(() => [
        {
            headerName: 'Subject', field: 'subject', flex: 2, minWidth: 200,
            cellRenderer: (p: ICellRendererParams<Ticket>) => <div className="flex items-center gap-2 h-full"><span className="truncate font-medium text-text-primary">{p.value}</span></div>,
        },
        {
            headerName: 'Status', field: 'status', width: 120,
            cellRenderer: (p: ICellRendererParams<Ticket>) => <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[p.value as TicketStatus]}`}>{p.value}</span>,
        },
        {
            headerName: 'Priority', field: 'priority', width: 110,
            cellRenderer: (p: ICellRendererParams<Ticket>) => <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${priorityStyles[p.value as TicketPriority]}`}>{p.value}</span>,
        },
        { headerName: 'Contact', width: 160, valueGetter: (p) => p.data?.contact?.name ?? '—' },
        { headerName: 'Group', width: 140, valueGetter: (p) => p.data?.group?.name ?? 'Unassigned' },
        { headerName: 'Created', field: 'createdAt', width: 170, valueFormatter: (p) => p.value ? new Date(p.value).toLocaleString() : '' },
        {
            headerName: '', width: 60, sortable: false, filter: false,
            cellRenderer: (p: ICellRendererParams<Ticket>) => (
                <button onClick={() => setSelectedId(p.data!.id)} className="p-1.5 rounded-lg hover:bg-primary-500/15 text-text-muted hover:text-primary-400 transition-colors">
                    <Eye className="w-4 h-4" />
                </button>
            ),
        },
    ], []);

    if (!auth.currentTenant) {
        return (
            <div className="flex items-center justify-center h-64 text-center">
                <p className="text-text-muted">Please create or select a tenant to manage tickets.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Tickets</h1>
                    <p className="text-text-muted text-sm mt-1">{store.total} total tickets</p>
                </div>
                <button onClick={() => setShowCreate(true)}
                    className="px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-medium text-sm rounded-xl flex items-center gap-2 shadow-lg shadow-primary-500/25 transition-all">
                    <Plus className="w-4 h-4" /> New Ticket
                </button>
            </div>

            <div className="bg-surface-card border border-border rounded-2xl p-4 flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input type="text" placeholder="Search tickets..." value={store.search}
                        onChange={(e) => { store.setFilter('search', e.target.value); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') load(); }}
                        className="w-full pl-9 pr-4 py-2 bg-surface-lighter/50 border border-border rounded-lg text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all" />
                </div>
                <select value={store.statusFilter} onChange={(e) => { store.setFilter('statusFilter', e.target.value); load(); }}
                    className="px-3 py-2 bg-surface-lighter/50 border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500/50">
                    <option value="">All Statuses</option>
                    <option value="open">Open</option><option value="pending">Pending</option>
                    <option value="resolved">Resolved</option><option value="closed">Closed</option>
                </select>
                <select value={store.priorityFilter} onChange={(e) => { store.setFilter('priorityFilter', e.target.value); load(); }}
                    className="px-3 py-2 bg-surface-lighter/50 border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500/50">
                    <option value="">All Priorities</option>
                    <option value="low">Low</option><option value="medium">Medium</option>
                    <option value="high">High</option><option value="urgent">Urgent</option>
                </select>
                <button onClick={load} className="p-2 rounded-lg bg-surface-lighter/50 border border-border text-text-muted hover:text-text-primary transition-colors">
                    <RefreshCw className={`w-4 h-4 ${store.isLoading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            <div className="ag-theme-alpine rounded-2xl overflow-hidden border border-border" style={{ height: 520 }}>
                <AgGridReact<Ticket>
                    rowData={store.tickets}
                    columnDefs={columnDefs}
                    defaultColDef={{ sortable: true, resizable: true }}
                    animateRows
                    rowSelection="multiple"
                    loading={store.isLoading}
                    overlayNoRowsTemplate='<span class="text-text-muted text-sm">No tickets found</span>'
                />
            </div>

            {selectedId && <TicketDetailModal ticketId={selectedId} onClose={() => { setSelectedId(null); load(); }} />}
            {showCreate && <CreateTicketModal onClose={() => { setShowCreate(false); load(); }} />}
        </div>
    );
});

export default TicketsPage;
