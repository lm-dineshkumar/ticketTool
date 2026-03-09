import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useSettingsStore } from '../../stores/RootStore';
import { Settings as SettingsIcon, MessageSquareText, FormInput, Plus, Trash2, Shield, Clock, Zap, Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import CannedResponseModal from './CannedResponseModal';
import CustomFieldModal from './CustomFieldModal';
import type { CannedResponse, CustomField } from '../../types';

type Tab = 'canned' | 'custom-fields' | 'sla' | 'business-hours' | 'automations';

const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'canned', label: 'Canned Responses', icon: MessageSquareText },
    { key: 'custom-fields', label: 'Custom Fields', icon: FormInput },
    { key: 'sla', label: 'SLA Policies', icon: Shield },
    { key: 'business-hours', label: 'Business Hours', icon: Clock },
    { key: 'automations', label: 'Automations', icon: Zap },
];

const SettingsPage = observer(() => {
    const auth = useAuthStore();
    const settings = useSettingsStore();
    const [activeTab, setActiveTab] = useState<Tab>('canned');

    useEffect(() => {
        if (auth.tenantId) settings.loadAll(auth.tenantId);
    }, [auth.tenantId]);

    if (!auth.currentTenant) {
        return <div className="text-center py-16 text-text-muted"><SettingsIcon className="w-12 h-12 mx-auto mb-3 opacity-50" /><p>Select a tenant first</p></div>;
    }

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
            <div className="flex gap-2 flex-wrap">
                {tabs.map((t) => (
                    <button key={t.key} onClick={() => setActiveTab(t.key)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === t.key ? 'bg-primary-600/15 text-primary-400 shadow-sm' : 'text-text-secondary hover:bg-surface-lighter/50 hover:text-text-primary'
                            }`}><t.icon className="w-4 h-4" /> {t.label}</button>
                ))}
            </div>
            <div className="bg-surface-card border border-border rounded-2xl p-6">
                {activeTab === 'canned' && <CannedResponsesTab />}
                {activeTab === 'custom-fields' && <CustomFieldsTab />}
                {activeTab === 'sla' && <SLATab />}
                {activeTab === 'business-hours' && <PlaceholderTab title="Business Hours" description="Configure your working hours schedule. Full calendar editor coming soon." />}
                {activeTab === 'automations' && <PlaceholderTab title="Automations" description="Set up dispatch rules, scenarios, and auto-assignment. Rule builder UI coming soon." />}
            </div>
        </div>
    );
});

function PlaceholderTab({ title, description }: { title: string; description: string }) {
    return (
        <div className="text-center py-10">
            <SettingsIcon className="w-10 h-10 text-text-muted mx-auto mb-3 opacity-50" />
            <h3 className="font-semibold text-text-primary mb-1">{title}</h3>
            <p className="text-sm text-text-muted max-w-md mx-auto">{description}</p>
        </div>
    );
}

// ─── Canned Responses ─────────────────────────────────────────────────────
const CannedResponsesTab = observer(() => {
    const auth = useAuthStore();
    const settings = useSettingsStore();
    const [showModal, setShowModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState<CannedResponse | null>(null);

    const handleDelete = async (id: string) => {
        if (!confirm('Delete?')) return;
        try { await settings.deleteCannedResponse(auth.tenantId, id); toast.success('Deleted'); }
        catch { toast.error('Failed'); }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="font-semibold text-text-primary">Canned Responses</h3>
                <button onClick={() => { setSelectedItem(null); setShowModal(true); }} className="px-3 py-1.5 bg-primary-600 hover:bg-primary-500 text-white text-xs rounded-lg flex items-center gap-1"><Plus className="w-3 h-3" /> Add</button>
            </div>
            {showModal && <CannedResponseModal cannedResponse={selectedItem} onClose={() => setShowModal(false)} />}
            {settings.cannedResponses.length === 0 ? <p className="text-sm text-text-muted text-center py-6">No canned responses yet</p> : (
                <div className="space-y-2">
                    {settings.cannedResponses.map((item) => (
                        <div key={item.id} className="flex items-start justify-between p-3 rounded-xl bg-surface-lighter/30 border border-border group">
                            <div>
                                <div className="font-medium text-sm text-text-primary">{item.title}</div>
                                <div className="text-xs text-text-muted mt-1 line-clamp-2">{item.body}</div>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button onClick={() => { setSelectedItem(item); setShowModal(true); }} className="p-1.5 rounded-lg hover:bg-primary-500/15 text-text-muted hover:text-primary-400"><Edit3 className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-text-muted hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

// ─── Custom Fields ────────────────────────────────────────────────────────
const CustomFieldsTab = observer(() => {
    const auth = useAuthStore();
    const settings = useSettingsStore();
    const [showModal, setShowModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState<CustomField | null>(null);

    const handleDelete = async (id: string) => {
        if (!confirm('Delete?')) return;
        try { await settings.deleteCustomField(auth.tenantId, id); toast.success('Deleted'); }
        catch { toast.error('Failed'); }
    };

    const typeColors: Record<string, string> = { ticket: 'text-blue-400 bg-blue-500/15', contact: 'text-emerald-400 bg-emerald-500/15', company: 'text-amber-400 bg-amber-500/15' };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="font-semibold text-text-primary">Custom Fields</h3>
                <button onClick={() => { setSelectedItem(null); setShowModal(true); }} className="px-3 py-1.5 bg-primary-600 hover:bg-primary-500 text-white text-xs rounded-lg flex items-center gap-1"><Plus className="w-3 h-3" /> Add</button>
            </div>
            {showModal && <CustomFieldModal customField={selectedItem} onClose={() => setShowModal(false)} />}
            {settings.customFields.length === 0 ? <p className="text-sm text-text-muted text-center py-6">No custom fields defined</p> : (
                <div className="space-y-2">
                    {settings.customFields.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-lighter/30 border border-border group">
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${typeColors[item.appliesTo] || ''}`}>{item.appliesTo}</span>
                                <div>
                                    <span className="text-sm font-medium text-text-primary">{item.label}</span>
                                    <span className="text-xs text-text-muted ml-2">({item.fieldKey} • {item.fieldType})</span>
                                </div>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button onClick={() => { setSelectedItem(item); setShowModal(true); }} className="p-1.5 rounded-lg hover:bg-primary-500/15 text-text-muted hover:text-primary-400"><Edit3 className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-text-muted hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

// ─── SLA Tab ──────────────────────────────────────────────────────────────
const SLATab = observer(() => {
    const auth = useAuthStore();
    const settings = useSettingsStore();

    const handleDelete = async (id: string) => {
        if (!confirm('Delete?')) return;
        try { await settings.deleteSLA(auth.tenantId, id); toast.success('Deleted'); }
        catch { toast.error('Failed'); }
    };

    return (
        <div className="space-y-4">
            <h3 className="font-semibold text-text-primary">SLA Policies</h3>
            {settings.slaPolicies.length === 0 ? <p className="text-sm text-text-muted text-center py-6">No SLA policies configured</p> : (
                <div className="space-y-2">
                    {settings.slaPolicies.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-4 rounded-xl bg-surface-lighter/30 border border-border group">
                            <div>
                                <div className="font-medium text-text-primary">{item.name}</div>
                                <div className="text-xs text-text-muted mt-1">{item.description || 'No description'}</div>
                                <div className="flex gap-3 mt-2">
                                    {['low', 'medium', 'high', 'urgent'].map((p) => item.targets?.[p] && (
                                        <span key={p} className="text-[10px] text-text-muted">
                                            <strong className="capitalize">{p}:</strong> {item.targets[p].respondWithin}m / {item.targets[p].resolveWithin}m
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

export default SettingsPage;
