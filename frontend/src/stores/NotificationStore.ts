import { makeAutoObservable, runInAction } from 'mobx';
import type { Notification } from '../types';
import { notificationApi } from '../api/services';

export class NotificationStore {
    notifications: Notification[] = [];
    unreadCount = 0;
    isLoading = false;

    constructor() {
        makeAutoObservable(this);
    }

    async loadNotifications(tenantId: string) {
        this.isLoading = true;
        try {
            const [listRes, countRes] = await Promise.all([
                notificationApi.list(tenantId),
                notificationApi.unreadCount(tenantId),
            ]);
            runInAction(() => {
                this.notifications = listRes.data.data;
                this.unreadCount = countRes.data.data.unreadCount;
            });
        } catch { /* ignore */ }
        finally { runInAction(() => { this.isLoading = false; }); }
    }

    async markRead(tenantId: string, id: string) {
        await notificationApi.markRead(tenantId, id);
        await this.loadNotifications(tenantId);
    }

    async markAllRead(tenantId: string) {
        await notificationApi.markAllRead(tenantId);
        await this.loadNotifications(tenantId);
    }

    reset() { this.notifications = []; this.unreadCount = 0; }
}
