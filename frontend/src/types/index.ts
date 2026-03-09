// ─── Common ──────────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

// ─── Auth ────────────────────────────────────────────────────────────────────
export interface User {
    id: string;
    name: string;
    email: string;
    isSuperAdmin: boolean;
    isActive: boolean;
    createdAt: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    user: User;
}

// ─── Tenant ──────────────────────────────────────────────────────────────────
export interface Tenant {
    id: string;
    name: string;
    slug: string;
    schemaName: string;
    status: 'active' | 'inactive' | 'suspended';
    createdAt: string;
}

// ─── Ticketing Entities ──────────────────────────────────────────────────────
export interface Company {
    id: string;
    name: string;
    description: string | null;
    domain: string | null;
    createdAt: string;
}

export interface Contact {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    company: Company | null;
    createdAt: string;
}

export interface Group {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
}

export type TicketStatus = 'open' | 'pending' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Ticket {
    id: string;
    subject: string;
    description: string;
    status: TicketStatus;
    priority: TicketPriority;
    contact: Contact;
    group: Group | null;
    assigneeId: string | null;
    customFields: Record<string, any>;
    comments?: TicketComment[];
    activities?: TicketActivity[];
    createdAt: string;
    updatedAt: string;
}

export interface TicketComment {
    id: string;
    body: string;
    isInternalNote: boolean;
    authorId: string | null;
    authorType: 'agent' | 'contact' | 'system';
    createdAt: string;
}

export interface TicketActivity {
    id: string;
    type: string;
    field: string | null;
    oldValue: string | null;
    newValue: string | null;
    performedBy: string | null;
    createdAt: string;
}

// ─── Settings ────────────────────────────────────────────────────────────────
export interface SLAPolicy {
    id: string;
    name: string;
    description: string | null;
    isActive: boolean;
    targets: Record<string, { respondWithin: number; resolveWithin: number }>;
    escalationEmail: string | null;
    createdAt: string;
}

export interface BusinessHours {
    id: string;
    name: string;
    timezone: string;
    schedule: Record<string, { enabled: boolean; start: string; end: string }>;
    holidays: Array<{ date: string; name: string }>;
    isDefault: boolean;
    createdAt: string;
}

export interface Automation {
    id: string;
    name: string;
    description: string | null;
    type: 'dispatcher' | 'scenario' | 'auto_assign';
    isActive: boolean;
    conditions: Array<{ field: string; operator: string; value: string }>;
    actions: Array<{ type: string; value: string }>;
    createdAt: string;
}

export interface CannedResponse {
    id: string;
    title: string;
    body: string;
    createdBy: string | null;
    createdAt: string;
}

export interface CustomField {
    id: string;
    label: string;
    fieldKey: string;
    fieldType: 'text' | 'number' | 'dropdown' | 'checkbox' | 'date' | 'textarea';
    appliesTo: 'ticket' | 'contact' | 'company';
    isRequired: boolean;
    options: string[];
    position: number;
    createdAt: string;
}

export interface Notification {
    id: string;
    recipientId: string;
    title: string;
    body: string;
    type: 'in_app' | 'email' | 'sms' | 'desktop';
    ticketId: string | null;
    isRead: boolean;
    createdAt: string;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export interface DashboardStats {
    totalTickets: number;
    totalContacts: number;
    totalCompanies: number;
    unassigned: number;
    byStatus: Record<TicketStatus, number>;
    byPriority: Record<TicketPriority, number>;
}
