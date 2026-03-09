import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useGroupStore } from '../../stores/RootStore';
import type { Group } from '../../types';
import { Plus, Trash2, Edit3, UsersRound, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import GroupModal from './GroupModal';

const GroupsPage = observer(() => {
    const auth = useAuthStore();
    const store = useGroupStore();
    const [showModal, setShowModal] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

    const load = () => { if (auth.tenantId) store.loadGroups(auth.tenantId); };
    useEffect(() => { load(); }, [auth.tenantId]);

    const handleEdit = (g: Group) => {
        setSelectedGroup(g);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!auth.tenantId || !confirm('Delete this group?')) return;
        try { await store.deleteGroup(auth.tenantId, id); toast.success('Deleted'); }
        catch { toast.error('Failed'); }
    };

    if (!auth.currentTenant) {
        return (
            <div className="flex items-center justify-center h-64 text-center">
                <p className="text-text-muted">Please create or select a tenant to manage groups.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Groups</h1>
                    <p className="text-text-muted text-sm mt-1">Agent teams & queues</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={load} className="p-2 rounded-lg bg-surface-card border border-border text-text-muted hover:text-text-primary transition-colors">
                        <RefreshCw className={`w-4 h-4 ${store.isLoading ? 'animate-spin' : ''}`} />
                    </button>
                    <button onClick={() => { setShowModal(true); setSelectedGroup(null); }}
                        className="px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-medium text-sm rounded-xl flex items-center gap-2 shadow-lg shadow-primary-500/25">
                        <Plus className="w-4 h-4" /> Add Group
                    </button>
                </div>
            </div>

            {showModal && <GroupModal group={selectedGroup} onClose={() => { setShowModal(false); load(); }} />}

            {store.isLoading ? (
                <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>
            ) : store.groups.length === 0 ? (
                <div className="text-center py-16 text-text-muted">
                    <UsersRound className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No groups yet. Create one to start organizing agents.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {store.groups.map((g) => (
                        <div key={g.id} className="bg-surface-card border border-border rounded-2xl p-5 hover:border-primary-500/30 transition-colors group">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center">
                                        <UsersRound className="w-5 h-5 text-primary-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-text-primary">{g.name}</h3>
                                        <p className="text-xs text-text-muted">Created {new Date(g.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleEdit(g)} className="p-1.5 rounded-lg hover:bg-primary-500/15 text-text-muted hover:text-primary-400 transition-colors"><Edit3 className="w-3.5 h-3.5" /></button>
                                    <button onClick={() => handleDelete(g.id)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-text-muted hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                                </div>
                            </div>
                            {g.description && <p className="text-sm text-text-secondary mt-1">{g.description}</p>}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

export default GroupsPage;
