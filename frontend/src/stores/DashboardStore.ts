import { makeAutoObservable, runInAction } from 'mobx';
import type { DashboardStats } from '../types';
import { dashboardApi } from '../api/services';

export class DashboardStore {
    stats: DashboardStats | null = null;
    agentPerformance: any[] = [];
    groupPerformance: any[] = [];
    isLoading = false;

    constructor() {
        makeAutoObservable(this);
    }

    async loadStats(tenantId: string) {
        this.isLoading = true;
        try {
            const [statsRes, agentRes, groupRes] = await Promise.allSettled([
                dashboardApi.stats(tenantId),
                dashboardApi.agentPerformance(tenantId),
                dashboardApi.groupPerformance(tenantId),
            ]);
            runInAction(() => {
                if (statsRes.status === 'fulfilled') this.stats = statsRes.value.data.data;
                if (agentRes.status === 'fulfilled') this.agentPerformance = agentRes.value.data.data;
                if (groupRes.status === 'fulfilled') this.groupPerformance = groupRes.value.data.data;
            });
        } catch { /* ignore */ }
        finally { runInAction(() => { this.isLoading = false; }); }
    }

    reset() {
        this.stats = null;
        this.agentPerformance = [];
        this.groupPerformance = [];
    }
}
