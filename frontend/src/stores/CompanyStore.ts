import { makeAutoObservable, runInAction } from 'mobx';
import type { Company, Ticket } from '../types';
import { companyApi } from '../api/services';

export class CompanyStore {
    companies: Company[] = [];
    companyTickets: Ticket[] = [];
    isLoading = false;

    constructor() {
        makeAutoObservable(this);
    }

    async loadCompanies(tenantId: string) {
        this.isLoading = true;
        try {
            const { data } = await companyApi.list(tenantId);
            runInAction(() => { this.companies = data.data; });
        } catch { /* ignore */ }
        finally { runInAction(() => { this.isLoading = false; }); }
    }

    async createCompany(tenantId: string, payload: Partial<Company>) {
        await companyApi.create(tenantId, payload);
        await this.loadCompanies(tenantId);
    }

    async updateCompany(tenantId: string, id: string, payload: Partial<Company>) {
        await companyApi.update(tenantId, id, payload);
        await this.loadCompanies(tenantId);
    }

    async deleteCompany(tenantId: string, id: string) {
        await companyApi.delete(tenantId, id);
        await this.loadCompanies(tenantId);
    }

    async loadCompanyTickets(tenantId: string, companyId: string) {
        try {
            const { data } = await companyApi.tickets(tenantId, companyId);
            runInAction(() => { this.companyTickets = data.data; });
        } catch { /* ignore */ }
    }

    reset() { this.companies = []; this.companyTickets = []; }
}
