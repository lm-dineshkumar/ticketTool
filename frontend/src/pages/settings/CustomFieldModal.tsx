import { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useSettingsStore } from '../../stores/RootStore';
import type { CustomField } from '../../types';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface Props {
    customField?: CustomField | null;
    onClose: () => void;
}

const CustomFieldModal = observer(({ customField, onClose }: Props) => {
    const auth = useAuthStore();
    const settings = useSettingsStore();
    const [form, setForm] = useState({ label: '', fieldKey: '', fieldType: 'text', appliesTo: 'ticket' });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (customField) {
            setForm({
                label: customField.label,
                fieldKey: customField.fieldKey,
                fieldType: customField.fieldType,
                appliesTo: customField.appliesTo
            });
        }
    }, [customField]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth.tenantId) return;
        setSaving(true);
        try {
            if (customField) {
                await settings.updateCustomField(auth.tenantId, customField.id, form);
                toast.success('Updated');
            } else {
                await settings.createCustomField(auth.tenantId, form);
                toast.success('Created');
            }
            onClose();
        } catch (err: any) {
            toast.error('Failed');
        } finally {
            setSaving(false);
        }
    };

    const inputCls = 'w-full px-4 py-2.5 bg-surface-lighter border border-border rounded-xl text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-all';

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
            <div className="w-full max-w-lg bg-white border border-border rounded-2xl shadow-2xl shadow-gray-300/40" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h2 className="text-lg font-bold text-text-primary">{customField ? 'Edit Custom Field' : 'New Custom Field'}</h2>
                    <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-surface-lighter text-text-muted"><X className="w-5 h-5" /></button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Label</label>
                        <input type="text" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className={inputCls} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Field Key</label>
                        <input type="text" value={form.fieldKey} onChange={(e) => setForm({ ...form, fieldKey: e.target.value })} className={inputCls} placeholder="example_key" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Field Type</label>
                        <select value={form.fieldType} onChange={(e) => setForm({ ...form, fieldType: e.target.value })} className={inputCls}>
                            <option value="text">text</option><option value="number">number</option><option value="dropdown">dropdown</option><option value="checkbox">checkbox</option><option value="date">date</option><option value="textarea">textarea</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Applies To</label>
                        <select value={form.appliesTo} onChange={(e) => setForm({ ...form, appliesTo: e.target.value })} className={inputCls}>
                            <option value="ticket">Ticket</option><option value="contact">Contact</option><option value="company">Company</option>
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

export default CustomFieldModal;
