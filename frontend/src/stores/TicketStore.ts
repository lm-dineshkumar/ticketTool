import { makeAutoObservable, runInAction } from 'mobx';
import type { Ticket, TicketActivity } from '../types';
import { ticketApi } from '../api/services';

export class TicketStore {
    tickets: Ticket[] = [];
    total = 0;
    page = 1;
    limit = 25;
    totalPages = 0;
    isLoading = false;

    // filters
    statusFilter = '';
    priorityFilter = '';
    search = '';

    // selected ticket detail
    selectedTicket: Ticket | null = null;
    activities: TicketActivity[] = [];

    constructor() {
        makeAutoObservable(this);
    }

    setFilter(key: 'statusFilter' | 'priorityFilter' | 'search', value: string) {
        this[key] = value;
    }

    async loadTickets(tenantId: string) {
        this.isLoading = true;
        try {
            const params: Record<string, string> = { page: String(this.page), limit: String(this.limit) };
            if (this.search) params.search = this.search;
            if (this.statusFilter) params.status = this.statusFilter;
            if (this.priorityFilter) params.priority = this.priorityFilter;
            const { data } = await ticketApi.list(tenantId, params);
            runInAction(() => {
                this.tickets = data.data.items;
                this.total = data.data.total;
                this.totalPages = data.data.totalPages;
            });
        } catch { /* ignore */ }
        finally { runInAction(() => { this.isLoading = false; }); }
    }

    async loadTicketDetail(tenantId: string, ticketId: string) {
        try {
            const [ticketRes, activityRes] = await Promise.all([
                ticketApi.get(tenantId, ticketId),
                ticketApi.activities(tenantId, ticketId),
            ]);
            runInAction(() => {
                this.selectedTicket = ticketRes.data.data;
                this.activities = activityRes.data.data;
            });
        } catch { /* ignore */ }
    }

    async createTicket(tenantId: string, payload: any) {
        const { data } = await ticketApi.create(tenantId, payload);
        await this.loadTickets(tenantId);
        return data.data;
    }

    async updateTicket(tenantId: string, ticketId: string, payload: any) {
        await ticketApi.update(tenantId, ticketId, payload);
        if (this.selectedTicket?.id === ticketId) {
            await this.loadTicketDetail(tenantId, ticketId);
        }
    }

    async deleteTicket(tenantId: string, ticketId: string) {
        await ticketApi.delete(tenantId, ticketId);
        await this.loadTickets(tenantId);
    }

    async addComment(tenantId: string, ticketId: string, body: string, isInternalNote: boolean) {
        await ticketApi.addComment(tenantId, ticketId, { body, isInternalNote });
        await this.loadTicketDetail(tenantId, ticketId);
    }

    async mergeTickets(tenantId: string, primaryId: string, mergeTicketIds: string[]) {
        await ticketApi.merge(tenantId, primaryId, mergeTicketIds);
        await this.loadTickets(tenantId);
    }

    async forwardTicket(tenantId: string, ticketId: string, payload: any) {
        await ticketApi.forward(tenantId, ticketId, payload);
        await this.loadTicketDetail(tenantId, ticketId);
    }

    async getRelated(tenantId: string, ticketId: string) {
        const { data } = await ticketApi.related(tenantId, ticketId);
        return data.data;
    }

    clearSelection() {
        this.selectedTicket = null;
        this.activities = [];
    }

    reset() {
        this.tickets = [];
        this.total = 0;
        this.page = 1;
        this.selectedTicket = null;
        this.activities = [];
        this.statusFilter = '';
        this.priorityFilter = '';
        this.search = '';
    }
}
