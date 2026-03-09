import { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useTicketStore } from '../../stores/RootStore';
import type { TicketComment } from '../../types';
import { X, Send, Clock, MessageSquare, Activity, ArrowRightLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
    open: 'bg-blue-50 text-blue-600', pending: 'bg-amber-50 text-amber-600',
    resolved: 'bg-emerald-50 text-emerald-600', closed: 'bg-slate-100 text-slate-600',
};

interface Props { ticketId: string; onClose: () => void; }

const TicketDetailModal = observer(({ ticketId, onClose }: Props) => {
    const auth = useAuthStore();
    const store = useTicketStore();
    const [tab, setTab] = useState<'conversation' | 'activity'>('conversation');
    const [comment, setComment] = useState('');
    const [isNote, setIsNote] = useState(false);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (auth.tenantId) store.loadTicketDetail(auth.tenantId, ticketId);
        return () => { store.clearSelection(); };
    }, [auth.tenantId, ticketId]);

    const ticket = store.selectedTicket;
    const activities = store.activities;

    const handleComment = async () => {
        if (!comment.trim() || !auth.tenantId) return;
        setSending(true);
        try {
            await store.addComment(auth.tenantId, ticketId, comment, isNote);
            toast.success(isNote ? 'Note added' : 'Reply sent');
            setComment('');
        } catch { toast.error('Failed to add comment'); }
        finally { setSending(false); }
    };

    const handleStatusChange = async (newStatus: string) => {
        if (!auth.tenantId) return;
        try {
            await store.updateTicket(auth.tenantId, ticketId, { status: newStatus });
            toast.success(`Status changed to ${newStatus}`);
        } catch { toast.error('Failed to update status'); }
    };

    if (!ticket) return null;

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-start justify-center pt-10 z-50 overflow-y-auto pb-10" onClick={onClose}>
            <div className="w-full max-w-3xl bg-white border border-border rounded-2xl shadow-2xl shadow-gray-300/40" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <div className="flex-1 min-w-0">
                        <h2 className="text-xl font-bold text-text-primary truncate">{ticket.subject}</h2>
                        <div className="flex items-center gap-3 mt-2">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[ticket.status]}`}>{ticket.status}</span>
                            <span className="text-xs text-text-muted">Created {new Date(ticket.createdAt).toLocaleString()}</span>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-surface-lighter text-text-muted hover:text-text-primary transition-colors"><X className="w-5 h-5" /></button>
                </div>

                <div className="px-6 py-3 border-b border-border flex items-center gap-3 flex-wrap">
                    <span className="text-sm text-text-muted">Status:</span>
                    {['open', 'pending', 'resolved', 'closed'].map((s) => (
                        <button key={s} onClick={() => handleStatusChange(s)}
                            className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${ticket.status === s ? 'bg-primary-600 text-white' : 'bg-surface-lighter text-text-secondary hover:text-text-primary hover:bg-gray-200'
                                }`}>{s}</button>
                    ))}
                </div>

                <div className="px-6 py-4 border-b border-border">
                    <div className="text-sm text-text-secondary whitespace-pre-wrap">{ticket.description}</div>
                    <div className="flex items-center gap-4 mt-3 text-xs text-text-muted">
                        <span>Contact: <strong className="text-text-primary">{ticket.contact?.name}</strong></span>
                        <span>Group: <strong className="text-text-primary">{ticket.group?.name || 'Unassigned'}</strong></span>
                    </div>
                </div>

                <div className="flex border-b border-border">
                    {([['conversation', 'Conversation', MessageSquare], ['activity', 'Activity', Activity]] as const).map(([key, label, Icon]) => (
                        <button key={key} onClick={() => setTab(key)}
                            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${tab === key ? 'text-primary-600 border-b-2 border-primary-600' : 'text-text-muted hover:text-text-primary'
                                }`}><Icon className="w-4 h-4" /> {label}</button>
                    ))}
                </div>

                <div className="p-6 max-h-80 overflow-y-auto space-y-3">
                    {tab === 'conversation' ? (
                        ticket.comments?.length ? ticket.comments.map((c: TicketComment) => (
                            <div key={c.id} className={`p-3 rounded-xl text-sm ${c.isInternalNote ? 'bg-amber-50 border border-amber-200' : 'bg-surface-lighter'}`}>
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-medium text-text-primary">{c.authorType === 'agent' ? 'Agent' : 'Contact'}</span>
                                    <span className="text-xs text-text-muted">{new Date(c.createdAt).toLocaleString()}</span>
                                </div>
                                <div className="text-text-secondary">{c.body}</div>
                                {c.isInternalNote && <span className="text-[10px] text-amber-600 font-medium uppercase mt-1 inline-block">Internal Note</span>}
                            </div>
                        )) : <p className="text-text-muted text-sm text-center py-4">No conversations yet</p>
                    ) : (
                        activities.length ? activities.map((a) => (
                            <div key={a.id} className="flex items-start gap-3 text-sm">
                                <div className="w-8 h-8 rounded-lg bg-surface-lighter flex items-center justify-center flex-shrink-0 mt-0.5"><ArrowRightLeft className="w-3.5 h-3.5 text-text-muted" /></div>
                                <div>
                                    <span className="text-text-primary capitalize">{a.type.replace(/_/g, ' ')}</span>
                                    {a.field && <span className="text-text-muted"> — {a.field}</span>}
                                    {a.oldValue && <span className="text-red-500"> {a.oldValue}</span>}
                                    {a.oldValue && a.newValue && <span className="text-text-muted"> → </span>}
                                    {a.newValue && <span className="text-emerald-600">{a.newValue}</span>}
                                    <div className="text-xs text-text-muted mt-0.5"><Clock className="w-3 h-3 inline mr-1" />{new Date(a.createdAt).toLocaleString()}</div>
                                </div>
                            </div>
                        )) : <p className="text-text-muted text-sm text-center py-4">No activity yet</p>
                    )}
                </div>

                <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-2 mb-2">
                        <label className="flex items-center gap-1.5 cursor-pointer text-xs text-text-muted">
                            <input type="checkbox" checked={isNote} onChange={(e) => setIsNote(e.target.checked)} className="rounded border-border accent-amber-500" />
                            Internal Note
                        </label>
                    </div>
                    <div className="flex gap-2">
                        <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2}
                            className="flex-1 px-4 py-2 bg-surface-lighter border border-border rounded-xl text-sm text-text-primary placeholder-text-muted resize-none focus:outline-none focus:ring-2 focus:ring-primary-500/40"
                            placeholder={isNote ? 'Write an internal note...' : 'Type your reply...'} />
                        <button onClick={handleComment} disabled={sending || !comment.trim()}
                            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-medium disabled:opacity-50 transition-colors self-end">
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
});

export default TicketDetailModal;
