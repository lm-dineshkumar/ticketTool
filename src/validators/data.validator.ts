import { z } from 'zod';

// ─── Company Validators ─────────────────────────────────────────────────────
export const createCompanySchema = z.object({
    name: z.string().min(1, 'Company name is required').max(255),
    description: z.string().optional(),
    domain: z.string().max(255).optional(),
});

export const updateCompanySchema = z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    domain: z.string().max(255).optional(),
});

// ─── Contact Validators ────────────────────────────────────────────────────
export const createContactSchema = z.object({
    name: z.string().min(1, 'Contact name is required').max(255),
    email: z.string().email(),
    phone: z.string().max(20).optional(),
    companyId: z.string().uuid().optional(),
});

export const updateContactSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    email: z.string().email().optional(),
    phone: z.string().max(20).optional(),
    isActive: z.boolean().optional(),
    companyId: z.string().uuid().optional().nullable(),
});

// ─── Group Validators ───────────────────────────────────────────────────────
export const createGroupSchema = z.object({
    name: z.string().min(1, 'Group name is required').max(255),
    description: z.string().optional(),
});

export const updateGroupSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
});

// ─── Ticket Validators ──────────────────────────────────────────────────────
export const createTicketSchema = z.object({
    subject: z.string().min(1, 'Subject is required').max(255),
    description: z.string().min(1, 'Description is required'),
    contactId: z.string().uuid('Invalid contact ID'),
    groupId: z.string().uuid('Invalid group ID').optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    customFields: z.record(z.string(), z.any()).optional(),
});

export const updateTicketSchema = z.object({
    subject: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    status: z.enum(['open', 'pending', 'resolved', 'closed']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    groupId: z.string().uuid('Invalid group ID').optional().nullable(),
    assigneeId: z.string().uuid('Invalid assignee ID').optional().nullable(),
    customFields: z.record(z.string(), z.any()).optional(),
});

// ─── Ticket Comment ─────────────────────────────────────────────────────────
export const createTicketCommentSchema = z.object({
    body: z.string().min(1, 'Comment body is required'),
    isInternalNote: z.boolean().default(false),
});

// ─── Merge Tickets ──────────────────────────────────────────────────────────
export const mergeTicketsSchema = z.object({
    mergeTicketIds: z.array(z.string().uuid()).min(1, 'At least one ticket ID is required'),
});

// ─── Forward Ticket ─────────────────────────────────────────────────────────
export const forwardTicketSchema = z.object({
    groupId: z.string().uuid().optional(),
    assigneeId: z.string().uuid().optional(),
    note: z.string().optional(),
});

// ─── SLA Policy Validators ──────────────────────────────────────────────────
const slaTargetSchema = z.object({
    respondWithin: z.number().int().positive(),
    resolveWithin: z.number().int().positive(),
});

export const createSLASchema = z.object({
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    targets: z.object({
        low: slaTargetSchema,
        medium: slaTargetSchema,
        high: slaTargetSchema,
        urgent: slaTargetSchema,
    }),
    escalationEmail: z.string().email().optional(),
});

export const updateSLASchema = z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
    targets: z.object({
        low: slaTargetSchema,
        medium: slaTargetSchema,
        high: slaTargetSchema,
        urgent: slaTargetSchema,
    }).optional(),
    escalationEmail: z.string().email().optional().nullable(),
});

// ─── Business Hours Validators ──────────────────────────────────────────────
const dayScheduleSchema = z.object({
    enabled: z.boolean(),
    start: z.string(),
    end: z.string(),
});

export const createBusinessHoursSchema = z.object({
    name: z.string().min(1).max(255),
    timezone: z.string().default('Asia/Kolkata'),
    schedule: z.object({
        monday: dayScheduleSchema,
        tuesday: dayScheduleSchema,
        wednesday: dayScheduleSchema,
        thursday: dayScheduleSchema,
        friday: dayScheduleSchema,
        saturday: dayScheduleSchema,
        sunday: dayScheduleSchema,
    }),
    holidays: z.array(z.object({ date: z.string(), name: z.string() })).optional(),
    isDefault: z.boolean().optional(),
});

export const updateBusinessHoursSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    timezone: z.string().optional(),
    schedule: z.object({
        monday: dayScheduleSchema,
        tuesday: dayScheduleSchema,
        wednesday: dayScheduleSchema,
        thursday: dayScheduleSchema,
        friday: dayScheduleSchema,
        saturday: dayScheduleSchema,
        sunday: dayScheduleSchema,
    }).optional(),
    holidays: z.array(z.object({ date: z.string(), name: z.string() })).optional(),
    isDefault: z.boolean().optional(),
});

// ─── Automation Validators ──────────────────────────────────────────────────
export const createAutomationSchema = z.object({
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    type: z.enum(['dispatcher', 'scenario', 'auto_assign']),
    conditions: z.array(z.object({
        field: z.string(),
        operator: z.string(),
        value: z.string(),
    })),
    actions: z.array(z.object({
        type: z.string(),
        value: z.string(),
    })),
    position: z.number().int().optional(),
});

export const updateAutomationSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
    conditions: z.array(z.object({
        field: z.string(),
        operator: z.string(),
        value: z.string(),
    })).optional(),
    actions: z.array(z.object({
        type: z.string(),
        value: z.string(),
    })).optional(),
    position: z.number().int().optional(),
});

// ─── Canned Response Validators ─────────────────────────────────────────────
export const createCannedResponseSchema = z.object({
    title: z.string().min(1).max(255),
    body: z.string().min(1),
});

export const updateCannedResponseSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    body: z.string().min(1).optional(),
});

// ─── Custom Field Validators ────────────────────────────────────────────────
export const createCustomFieldSchema = z.object({
    label: z.string().min(1).max(255),
    fieldKey: z.string().min(1).max(100),
    fieldType: z.enum(['text', 'number', 'dropdown', 'checkbox', 'date', 'textarea']),
    appliesTo: z.enum(['ticket', 'contact', 'company']),
    isRequired: z.boolean().default(false),
    options: z.array(z.string()).optional(),
    position: z.number().int().optional(),
});

export const updateCustomFieldSchema = z.object({
    label: z.string().min(1).max(255).optional(),
    fieldType: z.enum(['text', 'number', 'dropdown', 'checkbox', 'date', 'textarea']).optional(),
    isRequired: z.boolean().optional(),
    options: z.array(z.string()).optional(),
    position: z.number().int().optional(),
});

// ─── Notification Setting Validators ────────────────────────────────────────
export const upsertNotificationSettingSchema = z.object({
    event: z.string().min(1, 'Event name is required'),
    emailEnabled: z.boolean().optional(),
    smsEnabled: z.boolean().optional(),
    inAppEnabled: z.boolean().optional(),
    desktopEnabled: z.boolean().optional(),
    emailTemplateSubject: z.string().optional().nullable(),
    emailTemplateBody: z.string().optional().nullable(),
});
