import { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useContactStore, useCompanyStore } from '../../stores/RootStore';
import type { Contact } from '../../types';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
    contact?: Contact | null;
    onClose: () => void;
}

const ContactModal = observer(({ contact, onClose }: Props) => {
    const auth = useAuthStore();
    const store = useContactStore();
    const companyStore = useCompanyStore();
    const [form, setForm] = useState({ name: '', email: '', phone: '', companyId: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (contact) {
            setForm({
                name: contact.name,
                email: contact.email,
                phone: contact.phone || '',
                companyId: contact.company?.id || ''
            });
        }
    }, [contact]);

    useEffect(() => {
        if (auth.tenantId && companyStore.companies.length === 0) {
            companyStore.loadCompanies(auth.tenantId);
        }
    }, [auth.tenantId, companyStore]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth.tenantId) return;
        setSaving(true);
        try {
            const payload = { ...form, companyId: form.companyId || undefined };
            if (contact) {
                await store.updateContact(auth.tenantId, contact.id, payload);
                toast.success('Contact updated');
            } else {
                await store.createContact(auth.tenantId, payload);
                toast.success('Contact created');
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
                    <h2 className="text-lg font-bold text-text-primary">{contact ? 'Edit Contact' : 'New Contact'}</h2>
                    <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-surface-lighter text-text-muted"><X className="w-5 h-5" /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Name</label>
                        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Email</label>
                        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Phone</label>
                        <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Company</label>
                        <select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} className={inputCls}>
                            <option value="">None</option>
                            {companyStore.companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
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

export default ContactModal;
