import { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useTicketStore, useContactStore, useGroupStore } from '../../stores/RootStore';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props { onClose: () => void; }

const CreateTicketModal = observer(({ onClose }: Props) => {
    const auth = useAuthStore();
    const tickets = useTicketStore();
    const contacts = useContactStore();
    const groups = useGroupStore();
    const [form, setForm] = useState({ subject: '', description: '', contactId: '', groupId: '', priority: 'medium' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!auth.tenantId) return;
        contacts.loadContacts(auth.tenantId);
        groups.loadGroups(auth.tenantId);
    }, [auth.tenantId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth.tenantId) return;
        setSaving(true);
        try {
            await tickets.createTicket(auth.tenantId, {
                subject: form.subject, description: form.description,
                contactId: form.contactId, groupId: form.groupId || undefined, priority: form.priority,
            });
            toast.success('Ticket created');
            onClose();
        } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setSaving(false); }
    };

    const inputCls = 'w-full px-4 py-2.5 bg-surface-lighter border border-border rounded-xl text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-all';

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
            <div className="w-full max-w-lg bg-white border border-border rounded-2xl shadow-2xl shadow-gray-300/40" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h2 className="text-lg font-bold text-text-primary">New Ticket</h2>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-surface-lighter text-text-muted"><X className="w-5 h-5" /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Subject</label>
                        <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={inputCls} placeholder="Brief summary of the issue" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
                        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls + ' resize-none'} rows={4} placeholder="Describe the issue in detail" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Contact</label>
                            <select value={form.contactId} onChange={(e) => setForm({ ...form, contactId: e.target.value })} className={inputCls} required>
                                <option value="">Select contact</option>
                                {contacts.contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Group</label>
                            <select value={form.groupId} onChange={(e) => setForm({ ...form, groupId: e.target.value })} className={inputCls}>
                                <option value="">None</option>
                                {groups.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Priority</label>
                        <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={inputCls}>
                            <option value="low">Low</option><option value="medium">Medium</option>
                            <option value="high">High</option><option value="urgent">Urgent</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">Cancel</button>
                        <button type="submit" disabled={saving}
                            className="px-6 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-medium text-sm rounded-xl disabled:opacity-50 shadow-lg shadow-primary-500/25 transition-all">
                            {saving ? 'Creating...' : 'Create Ticket'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
});

export default CreateTicketModal;
