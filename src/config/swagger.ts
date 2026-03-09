export const swaggerSpec = {
    openapi: '3.0.0',
    info: {
        title: 'Enterprise Ticketing SaaS API',
        version: '2.0.0',
        description: 'Multi-tenant Enterprise Ticketing System — Dashboard, Tickets, Contacts, Companies, Groups, Settings & Notifications',
    },
    servers: [{ url: '/api', description: 'API Router' }],
    components: {
        securitySchemes: {
            BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
    },
    security: [{ BearerAuth: [] }],
    tags: [
        { name: 'Auth', description: 'Authentication & user profile' },
        { name: 'Tenants', description: 'Tenant management' },
        { name: 'Dashboard', description: 'Ticket statistics, agent & group performance' },
        { name: 'Tickets', description: 'Ticket CRUD, filtering, merge, forward, timeline' },
        { name: 'Contacts', description: 'Contact CRUD with company linkage' },
        { name: 'Companies', description: 'Company CRUD & company tickets' },
        { name: 'Groups', description: 'Agent group management' },
        { name: 'Settings - SLA', description: 'SLA policy management' },
        { name: 'Settings - Business Hours', description: 'Business hours configuration' },
        { name: 'Settings - Automations', description: 'Dispatchers, scenarios, auto-assign rules' },
        { name: 'Settings - Canned Responses', description: 'Template/canned replies' },
        { name: 'Settings - Custom Fields', description: 'Custom form fields for tickets, contacts, companies' },
        { name: 'Settings - Notifications', description: 'Notification channel configuration per event' },
        { name: 'Notifications', description: 'In-app notifications' },
    ],
    paths: {
        // ═══ DASHBOARD ═══
        '/tenant/{tenantId}/dashboard/stats': {
            get: {
                tags: ['Dashboard'], summary: 'Get ticket statistics',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Ticket counts by status, priority, unassigned, totals' } },
            },
        },
        '/tenant/{tenantId}/dashboard/agent-performance': {
            get: {
                tags: ['Dashboard'], summary: 'Agent performance metrics',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Tickets grouped by assignee with status breakdown' } },
            },
        },
        '/tenant/{tenantId}/dashboard/group-performance': {
            get: {
                tags: ['Dashboard'], summary: 'Group performance metrics',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Tickets grouped by group with status breakdown' } },
            },
        },

        // ═══ COMPANIES ═══
        '/tenant/{tenantId}/companies': {
            get: {
                tags: ['Companies'], summary: 'List companies',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Companies list' } },
            },
            post: {
                tags: ['Companies'], summary: 'Create company',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { type: 'string' }, description: { type: 'string' }, domain: { type: 'string' } } } } } },
                responses: { '201': { description: 'Company created' } },
            },
        },
        '/tenant/{tenantId}/companies/{id}': {
            get: {
                tags: ['Companies'], summary: 'Get company with contacts',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Company details with contacts' } },
            },
            patch: {
                tags: ['Companies'], summary: 'Update company',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, description: { type: 'string' }, domain: { type: 'string' } } } } } },
                responses: { '200': { description: 'Company updated' } },
            },
            delete: {
                tags: ['Companies'], summary: 'Delete company',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Company deleted' } },
            },
        },
        '/tenant/{tenantId}/companies/{id}/tickets': {
            get: {
                tags: ['Companies'], summary: 'Get all tickets from contacts belonging to this company',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Company tickets list' } },
            },
        },

        // ═══ CONTACTS ═══
        '/tenant/{tenantId}/contacts': {
            get: {
                tags: ['Contacts'], summary: 'List contacts',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Contacts list' } },
            },
            post: {
                tags: ['Contacts'], summary: 'Create contact',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'email'], properties: { name: { type: 'string' }, email: { type: 'string', format: 'email' }, phone: { type: 'string' }, companyId: { type: 'string', format: 'uuid' } } } } } },
                responses: { '201': { description: 'Contact created' } },
            },
        },
        '/tenant/{tenantId}/contacts/{id}': {
            get: {
                tags: ['Contacts'], summary: 'Get contact details with tickets',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Contact with related tickets' } },
            },
            patch: {
                tags: ['Contacts'], summary: 'Update contact',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, email: { type: 'string' }, phone: { type: 'string' }, isActive: { type: 'boolean' }, companyId: { type: 'string', format: 'uuid', nullable: true } } } } } },
                responses: { '200': { description: 'Contact updated' } },
            },
            delete: {
                tags: ['Contacts'], summary: 'Delete contact',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Contact deleted' } },
            },
        },

        // ═══ GROUPS ═══
        '/tenant/{tenantId}/groups': {
            get: {
                tags: ['Groups'], summary: 'List groups',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Groups list' } },
            },
            post: {
                tags: ['Groups'], summary: 'Create group',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { type: 'string' }, description: { type: 'string' } } } } } },
                responses: { '201': { description: 'Group created' } },
            },
        },
        '/tenant/{tenantId}/groups/{id}': {
            get: {
                tags: ['Groups'], summary: 'Get group',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Group details' } },
            },
            patch: {
                tags: ['Groups'], summary: 'Update group',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, description: { type: 'string' } } } } } },
                responses: { '200': { description: 'Group updated' } },
            },
            delete: {
                tags: ['Groups'], summary: 'Delete group',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Group deleted' } },
            },
        },

        // ═══ TICKETS ═══
        '/tenant/{tenantId}/tickets': {
            get: {
                tags: ['Tickets'], summary: 'List tickets with filtering, sorting, pagination',
                parameters: [
                    { name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } },
                    { name: 'status', in: 'query', schema: { type: 'string', enum: ['open', 'pending', 'resolved', 'closed'] } },
                    { name: 'priority', in: 'query', schema: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] } },
                    { name: 'assigneeId', in: 'query', schema: { type: 'string', format: 'uuid' } },
                    { name: 'groupId', in: 'query', schema: { type: 'string', format: 'uuid' } },
                    { name: 'contactId', in: 'query', schema: { type: 'string', format: 'uuid' } },
                    { name: 'unassigned', in: 'query', schema: { type: 'string', enum: ['true'] } },
                    { name: 'search', in: 'query', schema: { type: 'string' } },
                    { name: 'sortBy', in: 'query', schema: { type: 'string', default: 'createdAt' } },
                    { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['ASC', 'DESC'], default: 'DESC' } },
                    { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
                    { name: 'limit', in: 'query', schema: { type: 'integer', default: 25 } },
                ],
                responses: { '200': { description: 'Paginated tickets list with total, page, limit, totalPages' } },
            },
            post: {
                tags: ['Tickets'], summary: 'Create a new ticket',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['subject', 'description', 'contactId'], properties: { subject: { type: 'string' }, description: { type: 'string' }, contactId: { type: 'string', format: 'uuid' }, groupId: { type: 'string', format: 'uuid' }, priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] }, customFields: { type: 'object' } } } } } },
                responses: { '201': { description: 'Ticket created' } },
            },
        },
        '/tenant/{tenantId}/tickets/{id}': {
            get: {
                tags: ['Tickets'], summary: 'Get ticket with comments, activities, contact & group',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Ticket details' } },
            },
            patch: {
                tags: ['Tickets'], summary: 'Update ticket (status, priority, assign, group)',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { subject: { type: 'string' }, description: { type: 'string' }, status: { type: 'string', enum: ['open', 'pending', 'resolved', 'closed'] }, priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] }, assigneeId: { type: 'string', format: 'uuid', nullable: true }, groupId: { type: 'string', format: 'uuid', nullable: true }, customFields: { type: 'object' } } } } } },
                responses: { '200': { description: 'Ticket updated' } },
            },
            delete: {
                tags: ['Tickets'], summary: 'Delete ticket',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Ticket deleted' } },
            },
        },
        '/tenant/{tenantId}/tickets/{id}/comments': {
            post: {
                tags: ['Tickets'], summary: 'Add reply or internal note to ticket',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['body'], properties: { body: { type: 'string' }, isInternalNote: { type: 'boolean', default: false } } } } } },
                responses: { '201': { description: 'Comment added' } },
            },
        },
        '/tenant/{tenantId}/tickets/{id}/activities': {
            get: {
                tags: ['Tickets'], summary: 'Get ticket activity timeline',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Activity timeline entries' } },
            },
        },
        '/tenant/{tenantId}/tickets/{id}/related': {
            get: {
                tags: ['Tickets'], summary: 'Get related tickets (same contact or similar subject)',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Related tickets list' } },
            },
        },
        '/tenant/{tenantId}/tickets/{id}/merge': {
            post: {
                tags: ['Tickets'], summary: 'Merge tickets into this primary ticket',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['mergeTicketIds'], properties: { mergeTicketIds: { type: 'array', items: { type: 'string', format: 'uuid' } } } } } } },
                responses: { '200': { description: 'Tickets merged' } },
            },
        },
        '/tenant/{tenantId}/tickets/{id}/forward': {
            post: {
                tags: ['Tickets'], summary: 'Forward ticket to another group or agent',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { groupId: { type: 'string', format: 'uuid' }, assigneeId: { type: 'string', format: 'uuid' }, note: { type: 'string' } } } } } },
                responses: { '200': { description: 'Ticket forwarded' } },
            },
        },

        // ═══ SETTINGS — SLA ═══
        '/tenant/{tenantId}/settings/sla': {
            get: {
                tags: ['Settings - SLA'], summary: 'List SLA policies',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'SLA policies list' } },
            },
            post: {
                tags: ['Settings - SLA'], summary: 'Create SLA policy',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'targets'], properties: { name: { type: 'string' }, description: { type: 'string' }, targets: { type: 'object', properties: { low: { type: 'object', properties: { respondWithin: { type: 'integer' }, resolveWithin: { type: 'integer' } } }, medium: { type: 'object' }, high: { type: 'object' }, urgent: { type: 'object' } } }, escalationEmail: { type: 'string', format: 'email' } } } } } },
                responses: { '201': { description: 'SLA policy created' } },
            },
        },
        '/tenant/{tenantId}/settings/sla/{id}': {
            patch: {
                tags: ['Settings - SLA'], summary: 'Update SLA policy',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, isActive: { type: 'boolean' }, targets: { type: 'object' }, escalationEmail: { type: 'string' } } } } } },
                responses: { '200': { description: 'SLA policy updated' } },
            },
            delete: {
                tags: ['Settings - SLA'], summary: 'Delete SLA policy',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'SLA policy deleted' } },
            },
        },

        // ═══ SETTINGS — BUSINESS HOURS ═══
        '/tenant/{tenantId}/settings/business-hours': {
            get: {
                tags: ['Settings - Business Hours'], summary: 'List business hours',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Business hours list' } },
            },
            post: {
                tags: ['Settings - Business Hours'], summary: 'Create business hours schedule',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'schedule'], properties: { name: { type: 'string' }, timezone: { type: 'string', default: 'Asia/Kolkata' }, schedule: { type: 'object' }, holidays: { type: 'array', items: { type: 'object', properties: { date: { type: 'string' }, name: { type: 'string' } } } }, isDefault: { type: 'boolean' } } } } } },
                responses: { '201': { description: 'Business hours created' } },
            },
        },
        '/tenant/{tenantId}/settings/business-hours/{id}': {
            patch: {
                tags: ['Settings - Business Hours'], summary: 'Update business hours',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, timezone: { type: 'string' }, schedule: { type: 'object' }, holidays: { type: 'array' }, isDefault: { type: 'boolean' } } } } } },
                responses: { '200': { description: 'Business hours updated' } },
            },
            delete: {
                tags: ['Settings - Business Hours'], summary: 'Delete business hours',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Business hours deleted' } },
            },
        },

        // ═══ SETTINGS — AUTOMATIONS ═══
        '/tenant/{tenantId}/settings/automations': {
            get: {
                tags: ['Settings - Automations'], summary: 'List automations (dispatchers, scenarios, auto-assign)',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Automations list' } },
            },
            post: {
                tags: ['Settings - Automations'], summary: 'Create automation rule',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'type', 'conditions', 'actions'], properties: { name: { type: 'string' }, description: { type: 'string' }, type: { type: 'string', enum: ['dispatcher', 'scenario', 'auto_assign'] }, conditions: { type: 'array', items: { type: 'object', properties: { field: { type: 'string' }, operator: { type: 'string' }, value: { type: 'string' } } } }, actions: { type: 'array', items: { type: 'object', properties: { type: { type: 'string' }, value: { type: 'string' } } } }, position: { type: 'integer' } } } } } },
                responses: { '201': { description: 'Automation created' } },
            },
        },
        '/tenant/{tenantId}/settings/automations/{id}': {
            patch: {
                tags: ['Settings - Automations'], summary: 'Update automation',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string' }, isActive: { type: 'boolean' }, conditions: { type: 'array' }, actions: { type: 'array' }, position: { type: 'integer' } } } } } },
                responses: { '200': { description: 'Automation updated' } },
            },
            delete: {
                tags: ['Settings - Automations'], summary: 'Delete automation',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Automation deleted' } },
            },
        },

        // ═══ SETTINGS — CANNED RESPONSES ═══
        '/tenant/{tenantId}/settings/canned-responses': {
            get: {
                tags: ['Settings - Canned Responses'], summary: 'List canned / template responses',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Canned responses list' } },
            },
            post: {
                tags: ['Settings - Canned Responses'], summary: 'Create canned response',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['title', 'body'], properties: { title: { type: 'string' }, body: { type: 'string' } } } } } },
                responses: { '201': { description: 'Canned response created' } },
            },
        },
        '/tenant/{tenantId}/settings/canned-responses/{id}': {
            patch: {
                tags: ['Settings - Canned Responses'], summary: 'Update canned response',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { title: { type: 'string' }, body: { type: 'string' } } } } } },
                responses: { '200': { description: 'Canned response updated' } },
            },
            delete: {
                tags: ['Settings - Canned Responses'], summary: 'Delete canned response',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Canned response deleted' } },
            },
        },

        // ═══ SETTINGS — CUSTOM FIELDS ═══
        '/tenant/{tenantId}/settings/custom-fields': {
            get: {
                tags: ['Settings - Custom Fields'], summary: 'List custom fields',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Custom fields list' } },
            },
            post: {
                tags: ['Settings - Custom Fields'], summary: 'Create custom field',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['label', 'fieldKey', 'fieldType', 'appliesTo'], properties: { label: { type: 'string' }, fieldKey: { type: 'string' }, fieldType: { type: 'string', enum: ['text', 'number', 'dropdown', 'checkbox', 'date', 'textarea'] }, appliesTo: { type: 'string', enum: ['ticket', 'contact', 'company'] }, isRequired: { type: 'boolean' }, options: { type: 'array', items: { type: 'string' } }, position: { type: 'integer' } } } } } },
                responses: { '201': { description: 'Custom field created' } },
            },
        },
        '/tenant/{tenantId}/settings/custom-fields/{id}': {
            patch: {
                tags: ['Settings - Custom Fields'], summary: 'Update custom field',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { label: { type: 'string' }, fieldType: { type: 'string' }, isRequired: { type: 'boolean' }, options: { type: 'array', items: { type: 'string' } } } } } } },
                responses: { '200': { description: 'Custom field updated' } },
            },
            delete: {
                tags: ['Settings - Custom Fields'], summary: 'Delete custom field',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Custom field deleted' } },
            },
        },

        // ═══ SETTINGS — NOTIFICATION SETTINGS ═══
        '/tenant/{tenantId}/settings/notifications': {
            get: {
                tags: ['Settings - Notifications'], summary: 'List notification channel settings per event',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Notification settings list' } },
            },
            post: {
                tags: ['Settings - Notifications'], summary: 'Create or update notification setting for an event',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['event'], properties: { event: { type: 'string', description: 'e.g. ticket_created, ticket_assigned, sla_breached' }, emailEnabled: { type: 'boolean' }, smsEnabled: { type: 'boolean' }, inAppEnabled: { type: 'boolean' }, desktopEnabled: { type: 'boolean' }, emailTemplateSubject: { type: 'string' }, emailTemplateBody: { type: 'string' } } } } } },
                responses: { '200': { description: 'Notification setting saved' } },
            },
        },

        // ═══ NOTIFICATIONS (In-App) ═══
        '/tenant/{tenantId}/notifications': {
            get: {
                tags: ['Notifications'], summary: 'List current user notifications',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'User notifications list' } },
            },
        },
        '/tenant/{tenantId}/notifications/unread-count': {
            get: {
                tags: ['Notifications'], summary: 'Get unread notification count',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Unread count' } },
            },
        },
        '/tenant/{tenantId}/notifications/{id}/read': {
            patch: {
                tags: ['Notifications'], summary: 'Mark notification as read',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }, { name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'Notification marked as read' } },
            },
        },
        '/tenant/{tenantId}/notifications/read-all': {
            patch: {
                tags: ['Notifications'], summary: 'Mark all notifications as read',
                parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { '200': { description: 'All notifications marked as read' } },
            },
        },
    },
};
