import { useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { useAuthStore, useNotificationStore } from '../../stores/RootStore';
import { Bell, Check, CheckCheck, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';

const NotificationsPage = observer(() => {
    const auth = useAuthStore();
    const store = useNotificationStore();

    useEffect(() => {
        if (auth.tenantId) store.loadNotifications(auth.tenantId);
    }, [auth.tenantId]);

    const markRead = async (id: string) => {
        try { await store.markRead(auth.tenantId, id); }
        catch { toast.error('Failed'); }
    };

    const markAllRead = async () => {
        try { await store.markAllRead(auth.tenantId); toast.success('All marked as read'); }
        catch { toast.error('Failed'); }
    };

    if (!auth.currentTenant) {
        return (
            <div className="flex items-center justify-center h-64 text-center">
                <p className="text-text-muted">Please create or select a tenant to view notifications.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Notifications</h1>
                    <p className="text-text-muted text-sm mt-1">{store.unreadCount} unread</p>
                </div>
                {store.unreadCount > 0 && (
                    <button onClick={markAllRead} className="px-4 py-2 bg-surface-card border border-border rounded-xl text-sm text-text-secondary hover:text-text-primary flex items-center gap-2 transition-colors">
                        <CheckCheck className="w-4 h-4" /> Mark all read
                    </button>
                )}
            </div>

            {store.isLoading ? (
                <div className="flex justify-center py-16"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>
            ) : store.notifications.length === 0 ? (
                <div className="text-center py-16">
                    <Bell className="w-12 h-12 text-text-muted mx-auto mb-3 opacity-50" />
                    <p className="text-text-muted">No notifications yet</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {store.notifications.map((n) => (
                        <div key={n.id}
                            className={`flex items-start gap-4 p-4 rounded-2xl border transition-colors ${n.isRead ? 'bg-surface-card/50 border-border' : 'bg-primary-600/5 border-primary-500/20'
                                }`}>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${n.isRead ? 'bg-surface-lighter' : 'bg-primary-500/15'}`}>
                                <Ticket className={`w-5 h-5 ${n.isRead ? 'text-text-muted' : 'text-primary-400'}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className={`font-medium text-sm ${n.isRead ? 'text-text-secondary' : 'text-text-primary'}`}>{n.title}</span>
                                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-primary-500" />}
                                </div>
                                <p className="text-xs text-text-muted mt-1">{n.body}</p>
                                <p className="text-[11px] text-text-muted mt-2">{new Date(n.createdAt).toLocaleString()}</p>
                            </div>
                            {!n.isRead && (
                                <button onClick={() => markRead(n.id)} className="p-2 rounded-lg hover:bg-primary-500/15 text-text-muted hover:text-primary-400 transition-colors flex-shrink-0" title="Mark as read">
                                    <Check className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

export default NotificationsPage;
