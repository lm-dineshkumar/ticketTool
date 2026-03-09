import { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useCompanyStore } from '../../stores/RootStore';
import type { Company } from '../../types';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
    company?: Company | null;
    onClose: () => void;
}

const CompanyModal = observer(({ company, onClose }: Props) => {
    const auth = useAuthStore();
    const store = useCompanyStore();
    const [form, setForm] = useState({ name: '', domain: '', description: '' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (company) {
            setForm({
                name: company.name,
                domain: company.domain || '',
                description: company.description || ''
            });
        }
    }, [company]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth.tenantId) return;
        setSaving(true);
        try {
            if (company) {
                await store.updateCompany(auth.tenantId, company.id, form);
                toast.success('Company updated');
            } else {
                await store.createCompany(auth.tenantId, form);
                toast.success('Company created');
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
                    <h2 className="text-lg font-bold text-text-primary">{company ? 'Edit Company' : 'New Company'}</h2>
                    <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-surface-lighter text-text-muted"><X className="w-5 h-5" /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Name</label>
                        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Domain</label>
                        <input type="text" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} className={inputCls} />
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

export default CompanyModal;
