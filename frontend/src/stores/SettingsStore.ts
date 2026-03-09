import { makeAutoObservable, runInAction } from 'mobx';
import type { SLAPolicy, BusinessHours, Automation, CannedResponse, CustomField } from '../types';
import { settingsApi } from '../api/services';

export class SettingsStore {
    slaPolicies: SLAPolicy[] = [];
    businessHours: BusinessHours[] = [];
    automations: Automation[] = [];
    cannedResponses: CannedResponse[] = [];
    customFields: CustomField[] = [];
    isLoading = false;

    constructor() {
        makeAutoObservable(this);
    }

    // ── SLA ────────────────────────────────────────────────────────────────
    async loadSLA(tid: string) {
        try { const { data } = await settingsApi.sla.list(tid); runInAction(() => { this.slaPolicies = data.data; }); }
        catch { /* ignore */ }
    }
    async createSLA(tid: string, payload: any) { await settingsApi.sla.create(tid, payload); await this.loadSLA(tid); }
    async updateSLA(tid: string, id: string, payload: any) { await settingsApi.sla.update(tid, id, payload); await this.loadSLA(tid); }
    async deleteSLA(tid: string, id: string) { await settingsApi.sla.delete(tid, id); await this.loadSLA(tid); }

    // ── Business Hours ─────────────────────────────────────────────────────
    async loadBusinessHours(tid: string) {
        try { const { data } = await settingsApi.businessHours.list(tid); runInAction(() => { this.businessHours = data.data; }); }
        catch { /* ignore */ }
    }
    async createBusinessHours(tid: string, payload: any) { await settingsApi.businessHours.create(tid, payload); await this.loadBusinessHours(tid); }
    async updateBusinessHours(tid: string, id: string, payload: any) { await settingsApi.businessHours.update(tid, id, payload); await this.loadBusinessHours(tid); }
    async deleteBusinessHours(tid: string, id: string) { await settingsApi.businessHours.delete(tid, id); await this.loadBusinessHours(tid); }

    // ── Automations ────────────────────────────────────────────────────────
    async loadAutomations(tid: string) {
        try { const { data } = await settingsApi.automations.list(tid); runInAction(() => { this.automations = data.data; }); }
        catch { /* ignore */ }
    }
    async createAutomation(tid: string, payload: any) { await settingsApi.automations.create(tid, payload); await this.loadAutomations(tid); }
    async updateAutomation(tid: string, id: string, payload: any) { await settingsApi.automations.update(tid, id, payload); await this.loadAutomations(tid); }
    async deleteAutomation(tid: string, id: string) { await settingsApi.automations.delete(tid, id); await this.loadAutomations(tid); }

    // ── Canned Responses ───────────────────────────────────────────────────
    async loadCannedResponses(tid: string) {
        try { const { data } = await settingsApi.cannedResponses.list(tid); runInAction(() => { this.cannedResponses = data.data; }); }
        catch { /* ignore */ }
    }
    async createCannedResponse(tid: string, payload: any) { await settingsApi.cannedResponses.create(tid, payload); await this.loadCannedResponses(tid); }
    async updateCannedResponse(tid: string, id: string, payload: any) { await settingsApi.cannedResponses.update(tid, id, payload); await this.loadCannedResponses(tid); }
    async deleteCannedResponse(tid: string, id: string) { await settingsApi.cannedResponses.delete(tid, id); await this.loadCannedResponses(tid); }

    // ── Custom Fields ──────────────────────────────────────────────────────
    async loadCustomFields(tid: string) {
        try { const { data } = await settingsApi.customFields.list(tid); runInAction(() => { this.customFields = data.data; }); }
        catch { /* ignore */ }
    }
    async createCustomField(tid: string, payload: any) { await settingsApi.customFields.create(tid, payload); await this.loadCustomFields(tid); }
    async updateCustomField(tid: string, id: string, payload: any) { await settingsApi.customFields.update(tid, id, payload); await this.loadCustomFields(tid); }
    async deleteCustomField(tid: string, id: string) { await settingsApi.customFields.delete(tid, id); await this.loadCustomFields(tid); }

    // ── Bulk ───────────────────────────────────────────────────────────────
    async loadAll(tid: string) {
        this.isLoading = true;
        await Promise.allSettled([
            this.loadSLA(tid), this.loadBusinessHours(tid), this.loadAutomations(tid),
            this.loadCannedResponses(tid), this.loadCustomFields(tid),
        ]);
        runInAction(() => { this.isLoading = false; });
    }

    reset() {
        this.slaPolicies = [];
        this.businessHours = [];
        this.automations = [];
        this.cannedResponses = [];
        this.customFields = [];
    }
}
