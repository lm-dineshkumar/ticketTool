import { makeAutoObservable, runInAction } from 'mobx';
import type { Group } from '../types';
import { groupApi } from '../api/services';

export class GroupStore {
    groups: Group[] = [];
    isLoading = false;

    constructor() {
        makeAutoObservable(this);
    }

    async loadGroups(tenantId: string) {
        this.isLoading = true;
        try {
            const { data } = await groupApi.list(tenantId);
            runInAction(() => { this.groups = data.data; });
        } catch { /* ignore */ }
        finally { runInAction(() => { this.isLoading = false; }); }
    }

    async createGroup(tenantId: string, payload: Partial<Group>) {
        await groupApi.create(tenantId, payload);
        await this.loadGroups(tenantId);
    }

    async updateGroup(tenantId: string, id: string, payload: Partial<Group>) {
        await groupApi.update(tenantId, id, payload);
        await this.loadGroups(tenantId);
    }

    async deleteGroup(tenantId: string, id: string) {
        await groupApi.delete(tenantId, id);
        await this.loadGroups(tenantId);
    }

    reset() { this.groups = []; }
}
