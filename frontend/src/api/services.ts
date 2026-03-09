import api from './client';
import type { ApiResponse, PaginatedResponse, AuthTokens, Tenant, DashboardStats, Company, Contact, Group, Ticket, TicketComment, TicketActivity, SLAPolicy, BusinessHours, Automation, CannedResponse, CustomField, Notification } from '../types';

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
    login: (email: string, password: string) =>
        api.post<ApiResponse<AuthTokens>>('/auth/login', { email, password }),
    register: (name: string, email: string, password: string) =>
        api.post<ApiResponse<AuthTokens>>('/auth/register', { name, email, password }),
    profile: () => api.get<ApiResponse<any>>('/auth/profile'),
};

// ─── Tenants ─────────────────────────────────────────────────────────────────
export const tenantApi = {
    list: () => api.get<ApiResponse<Tenant[]>>('/tenants'),
    create: (data: { name: string; slug: string }) =>
        api.post<ApiResponse<Tenant>>('/tenants', data),
};

// Helper to build tenant-scoped URL
const t = (tenantId: string) => `/tenant/${tenantId}`;

// ─── Dashboard ───────────────────────────────────────────────────────────────
export const dashboardApi = {
    stats: (tenantId: string) =>
        api.get<ApiResponse<DashboardStats>>(`${t(tenantId)}/dashboard/stats`),
    agentPerformance: (tenantId: string) =>
        api.get<ApiResponse<any[]>>(`${t(tenantId)}/dashboard/agent-performance`),
    groupPerformance: (tenantId: string) =>
        api.get<ApiResponse<any[]>>(`${t(tenantId)}/dashboard/group-performance`),
};

// ─── Companies ───────────────────────────────────────────────────────────────
export const companyApi = {
    list: (tenantId: string) =>
        api.get<ApiResponse<Company[]>>(`${t(tenantId)}/companies`),
    get: (tenantId: string, id: string) =>
        api.get<ApiResponse<Company>>(`${t(tenantId)}/companies/${id}`),
    create: (tenantId: string, data: Partial<Company>) =>
        api.post<ApiResponse<Company>>(`${t(tenantId)}/companies`, data),
    update: (tenantId: string, id: string, data: Partial<Company>) =>
        api.patch<ApiResponse<Company>>(`${t(tenantId)}/companies/${id}`, data),
    delete: (tenantId: string, id: string) =>
        api.delete(`${t(tenantId)}/companies/${id}`),
    tickets: (tenantId: string, id: string) =>
        api.get<ApiResponse<Ticket[]>>(`${t(tenantId)}/companies/${id}/tickets`),
};

// ─── Contacts ────────────────────────────────────────────────────────────────
export const contactApi = {
    list: (tenantId: string) =>
        api.get<ApiResponse<Contact[]>>(`${t(tenantId)}/contacts`),
    get: (tenantId: string, id: string) =>
        api.get<ApiResponse<Contact>>(`${t(tenantId)}/contacts/${id}`),
    create: (tenantId: string, data: any) =>
        api.post<ApiResponse<Contact>>(`${t(tenantId)}/contacts`, data),
    update: (tenantId: string, id: string, data: any) =>
        api.patch<ApiResponse<Contact>>(`${t(tenantId)}/contacts/${id}`, data),
    delete: (tenantId: string, id: string) =>
        api.delete(`${t(tenantId)}/contacts/${id}`),
};

// ─── Groups ──────────────────────────────────────────────────────────────────
export const groupApi = {
    list: (tenantId: string) =>
        api.get<ApiResponse<Group[]>>(`${t(tenantId)}/groups`),
    create: (tenantId: string, data: Partial<Group>) =>
        api.post<ApiResponse<Group>>(`${t(tenantId)}/groups`, data),
    update: (tenantId: string, id: string, data: Partial<Group>) =>
        api.patch<ApiResponse<Group>>(`${t(tenantId)}/groups/${id}`, data),
    delete: (tenantId: string, id: string) =>
        api.delete(`${t(tenantId)}/groups/${id}`),
};

// ─── Tickets ─────────────────────────────────────────────────────────────────
export const ticketApi = {
    list: (tenantId: string, params?: Record<string, string>) =>
        api.get<ApiResponse<PaginatedResponse<Ticket>>>(`${t(tenantId)}/tickets`, { params }),
    get: (tenantId: string, id: string) =>
        api.get<ApiResponse<Ticket>>(`${t(tenantId)}/tickets/${id}`),
    create: (tenantId: string, data: any) =>
        api.post<ApiResponse<Ticket>>(`${t(tenantId)}/tickets`, data),
    update: (tenantId: string, id: string, data: any) =>
        api.patch<ApiResponse<Ticket>>(`${t(tenantId)}/tickets/${id}`, data),
    delete: (tenantId: string, id: string) =>
        api.delete(`${t(tenantId)}/tickets/${id}`),
    addComment: (tenantId: string, id: string, data: { body: string; isInternalNote: boolean }) =>
        api.post<ApiResponse<TicketComment>>(`${t(tenantId)}/tickets/${id}/comments`, data),
    activities: (tenantId: string, id: string) =>
        api.get<ApiResponse<TicketActivity[]>>(`${t(tenantId)}/tickets/${id}/activities`),
    related: (tenantId: string, id: string) =>
        api.get<ApiResponse<Ticket[]>>(`${t(tenantId)}/tickets/${id}/related`),
    merge: (tenantId: string, id: string, mergeTicketIds: string[]) =>
        api.post(`${t(tenantId)}/tickets/${id}/merge`, { mergeTicketIds }),
    forward: (tenantId: string, id: string, data: any) =>
        api.post(`${t(tenantId)}/tickets/${id}/forward`, data),
};

// ─── Settings ────────────────────────────────────────────────────────────────
export const settingsApi = {
    sla: {
        list: (tid: string) => api.get<ApiResponse<SLAPolicy[]>>(`${t(tid)}/settings/sla`),
        create: (tid: string, data: any) => api.post(`${t(tid)}/settings/sla`, data),
        update: (tid: string, id: string, data: any) => api.patch(`${t(tid)}/settings/sla/${id}`, data),
        delete: (tid: string, id: string) => api.delete(`${t(tid)}/settings/sla/${id}`),
    },
    businessHours: {
        list: (tid: string) => api.get<ApiResponse<BusinessHours[]>>(`${t(tid)}/settings/business-hours`),
        create: (tid: string, data: any) => api.post(`${t(tid)}/settings/business-hours`, data),
        update: (tid: string, id: string, data: any) => api.patch(`${t(tid)}/settings/business-hours/${id}`, data),
        delete: (tid: string, id: string) => api.delete(`${t(tid)}/settings/business-hours/${id}`),
    },
    automations: {
        list: (tid: string) => api.get<ApiResponse<Automation[]>>(`${t(tid)}/settings/automations`),
        create: (tid: string, data: any) => api.post(`${t(tid)}/settings/automations`, data),
        update: (tid: string, id: string, data: any) => api.patch(`${t(tid)}/settings/automations/${id}`, data),
        delete: (tid: string, id: string) => api.delete(`${t(tid)}/settings/automations/${id}`),
    },
    cannedResponses: {
        list: (tid: string) => api.get<ApiResponse<CannedResponse[]>>(`${t(tid)}/settings/canned-responses`),
        create: (tid: string, data: any) => api.post(`${t(tid)}/settings/canned-responses`, data),
        update: (tid: string, id: string, data: any) => api.patch(`${t(tid)}/settings/canned-responses/${id}`, data),
        delete: (tid: string, id: string) => api.delete(`${t(tid)}/settings/canned-responses/${id}`),
    },
    customFields: {
        list: (tid: string) => api.get<ApiResponse<CustomField[]>>(`${t(tid)}/settings/custom-fields`),
        create: (tid: string, data: any) => api.post(`${t(tid)}/settings/custom-fields`, data),
        update: (tid: string, id: string, data: any) => api.patch(`${t(tid)}/settings/custom-fields/${id}`, data),
        delete: (tid: string, id: string) => api.delete(`${t(tid)}/settings/custom-fields/${id}`),
    },
};

// ─── Notifications ───────────────────────────────────────────────────────────
export const notificationApi = {
    list: (tenantId: string) =>
        api.get<ApiResponse<Notification[]>>(`${t(tenantId)}/notifications`),
    unreadCount: (tenantId: string) =>
        api.get<ApiResponse<{ unreadCount: number }>>(`${t(tenantId)}/notifications/unread-count`),
    markRead: (tenantId: string, id: string) =>
        api.patch(`${t(tenantId)}/notifications/${id}/read`),
    markAllRead: (tenantId: string) =>
        api.patch(`${t(tenantId)}/notifications/read-all`),
};
