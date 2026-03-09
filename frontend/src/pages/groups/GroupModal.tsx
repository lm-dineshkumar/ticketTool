import { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useGroupStore } from '../../stores/RootStore';
import type { Group } from '../../types';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
    group?: Group | null;
    onClose: () => void;
}

const GroupModal = observer(({ group, onClose }: Props) => {
    const auth = useAuthStore();
    const store = useGroupStore();
    const [form, setForm] = useState({ name: '', description: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (group) {
            setForm({
                name: group.name,
                description: group.description || ''
            });
        }
    }, [group]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth.tenantId) return;
        setSaving(true);
        try {
            if (group) {
                await store.updateGroup(auth.tenantId, group.id, form);
                toast.success('Group updated');
            } else {
                await store.createGroup(auth.tenantId, form);
                toast.success('Group created');
            }
            onClose();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed');
        } finally {
            setSaving(false);
        }
    };

    const inputCls = 'w-full px-4 py-2.5 bg-surface-lighter border border-border rounded-xl text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-all';

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
            <div className="w-full max-w-lg bg-white border border-border rounded-2xl shadow-2xl shadow-gray-300/40" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h2 className="text-lg font-bold text-text-primary">{group ? 'Edit Group' : 'New Group'}</h2>
                    <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-surface-lighter text-text-muted"><X className="w-5 h-5" /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Name</label>
                        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls + ' resize-none'} rows={3} />
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Cancel</button>
                        <button type="submit" disabled={saving} className="px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-medium text-sm rounded-xl disabled:opacity-50 shadow-lg shadow-primary-500/25 transition-all">
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
});

export default GroupModal;
