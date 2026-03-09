import { useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { AgGridReact } from 'ag-grid-react';
import { AllCommunityModule, ModuleRegistry, type ColDef } from 'ag-grid-community';
import { useAuthStore, useContactStore } from '../../stores/RootStore';
import type { Contact } from '../../types';
import { Plus, Trash2, RefreshCw, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import ContactModal from './ContactModal';

ModuleRegistry.registerModules([AllCommunityModule]);

const ContactsPage = observer(() => {
    const auth = useAuthStore();
    const store = useContactStore();
    const [showModal, setShowModal] = useState(false);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

    const load = () => { if (auth.tenantId) store.loadContacts(auth.tenantId); };
    useEffect(() => { load(); }, [auth.tenantId]);

    const handleDelete = async (id: string) => {
        if (!auth.tenantId || !confirm('Delete this contact?')) return;
        try { await store.deleteContact(auth.tenantId, id); toast.success('Deleted'); }
        catch { toast.error('Failed to delete'); }
    };

    const columnDefs = useMemo<ColDef<Contact>[]>(() => [
        { headerName: 'Name', field: 'name', flex: 1, minWidth: 160 },
        { headerName: 'Email', field: 'email', flex: 1, minWidth: 200 },
        { headerName: 'Phone', field: 'phone', width: 140, valueFormatter: (p) => p.value || '—' },
        { headerName: 'Company', width: 160, valueGetter: (p) => p.data?.company?.name ?? '—' },
        {
            headerName: 'Active', field: 'isActive', width: 90,
            cellRenderer: (p: any) => <span className={`text-xs font-medium ${p.value ? 'text-emerald-400' : 'text-red-400'}`}>{p.value ? 'Yes' : 'No'}</span>
        },
        { headerName: 'Created', field: 'createdAt', width: 170, valueFormatter: (p) => p.value ? new Date(p.value).toLocaleDateString() : '' },
        {
            headerName: '', width: 80, sortable: false,
            cellRenderer: (p: any) => (
                <div className="flex gap-1">
                    <button onClick={() => { setSelectedContact(p.data); setShowModal(true); }} className="p-1.5 rounded-lg hover:bg-primary-500/15 text-text-muted hover:text-primary-400 transition-colors">
                        <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(p.data.id)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-text-muted hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            ),
        },
    ], [auth.tenantId]);

    if (!auth.currentTenant) {
        return (
            <div className="flex items-center justify-center h-64 text-center">
                <p className="text-text-muted">Please create or select a tenant to manage contacts.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Contacts</h1>
                    <p className="text-text-muted text-sm mt-1">{store.contacts.length} contacts</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={load} className="p-2 rounded-lg bg-surface-card border border-border text-text-muted hover:text-text-primary transition-colors">
                        <RefreshCw className={`w-4 h-4 ${store.isLoading ? 'animate-spin' : ''}`} />
                    </button>
                    <button onClick={() => { setSelectedContact(null); setShowModal(true); }}
                        className="px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-medium text-sm rounded-xl flex items-center gap-2 shadow-lg shadow-primary-500/25">
                        <Plus className="w-4 h-4" /> Add Contact
                    </button>
                </div>
            </div>

            {showModal && <ContactModal contact={selectedContact} onClose={() => { setShowModal(false); load(); }} />}

            <div className="ag-theme-alpine rounded-2xl overflow-hidden border border-border" style={{ height: 520 }}>
                <AgGridReact<Contact> rowData={store.contacts} columnDefs={columnDefs} defaultColDef={{ sortable: true, resizable: true }} animateRows loading={store.isLoading} />
            </div>
        </div>
    );
});

export default ContactsPage;
