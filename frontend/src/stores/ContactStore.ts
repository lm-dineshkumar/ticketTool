import { makeAutoObservable, runInAction } from 'mobx';
import type { Contact } from '../types';
import { contactApi } from '../api/services';

export class ContactStore {
    contacts: Contact[] = [];
    isLoading = false;

    constructor() {
        makeAutoObservable(this);
    }

    async loadContacts(tenantId: string) {
        this.isLoading = true;
        try {
            const { data } = await contactApi.list(tenantId);
            runInAction(() => { this.contacts = data.data; });
        } catch { /* ignore */ }
        finally { runInAction(() => { this.isLoading = false; }); }
    }

    async createContact(tenantId: string, payload: any) {
        await contactApi.create(tenantId, payload);
        await this.loadContacts(tenantId);
    }

    async updateContact(tenantId: string, id: string, payload: any) {
        await contactApi.update(tenantId, id, payload);
        await this.loadContacts(tenantId);
    }

    async deleteContact(tenantId: string, id: string) {
        await contactApi.delete(tenantId, id);
        await this.loadContacts(tenantId);
    }

    reset() { this.contacts = []; }
}
