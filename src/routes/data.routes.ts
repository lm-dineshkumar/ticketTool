import { Router } from 'express';
import { DataController } from '../controllers/data.controller';
import { DashboardController } from '../controllers/dashboard.controller';
import { SettingsController } from '../controllers/settings.controller';
import { NotificationController } from '../controllers/notification.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { tenantMiddleware } from '../middleware/tenant.middleware';
import { requirePermission } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
    createCompanySchema, updateCompanySchema,
    createContactSchema, updateContactSchema,
    createGroupSchema, updateGroupSchema,
    createTicketSchema, updateTicketSchema,
    createTicketCommentSchema, mergeTicketsSchema, forwardTicketSchema,
    createSLASchema, updateSLASchema,
    createBusinessHoursSchema, updateBusinessHoursSchema,
    createAutomationSchema, updateAutomationSchema,
    createCannedResponseSchema, updateCannedResponseSchema,
    createCustomFieldSchema, updateCustomFieldSchema,
    upsertNotificationSettingSchema,
} from '../validators/data.validator';

const router = Router();
const data = new DataController();
const dashboard = new DashboardController();
const settings = new SettingsController();
const notifications = new NotificationController();

router.use(authMiddleware);

// ═══════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
router.get('/:tenantId/dashboard/stats', tenantMiddleware, (req, res) => dashboard.getStats(req, res));
router.get('/:tenantId/dashboard/agent-performance', tenantMiddleware, (req, res) => dashboard.getAgentPerformance(req, res));
router.get('/:tenantId/dashboard/group-performance', tenantMiddleware, (req, res) => dashboard.getGroupPerformance(req, res));

// ═══════════════════════════════════════════════════════════════════════════
// COMPANIES
// ═══════════════════════════════════════════════════════════════════════════
router.get('/:tenantId/companies', tenantMiddleware, requirePermission('read', 'companies'), (req, res) => data.listCompanies(req, res));
router.get('/:tenantId/companies/:id', tenantMiddleware, requirePermission('read', 'companies'), (req, res) => data.getCompany(req, res));
router.get('/:tenantId/companies/:id/tickets', tenantMiddleware, requirePermission('read', 'companies'), (req, res) => data.getCompanyTickets(req, res));
router.post('/:tenantId/companies', tenantMiddleware, requirePermission('create', 'companies'), validate(createCompanySchema), (req, res) => data.createCompany(req, res));
router.patch('/:tenantId/companies/:id', tenantMiddleware, requirePermission('update', 'companies'), validate(updateCompanySchema), (req, res) => data.updateCompany(req, res));
router.delete('/:tenantId/companies/:id', tenantMiddleware, requirePermission('delete', 'companies'), (req, res) => data.deleteCompany(req, res));

// ═══════════════════════════════════════════════════════════════════════════
// CONTACTS
// ═══════════════════════════════════════════════════════════════════════════
router.get('/:tenantId/contacts', tenantMiddleware, requirePermission('read', 'contacts'), (req, res) => data.listContacts(req, res));
router.get('/:tenantId/contacts/:id', tenantMiddleware, requirePermission('read', 'contacts'), (req, res) => data.getContact(req, res));
router.post('/:tenantId/contacts', tenantMiddleware, requirePermission('create', 'contacts'), validate(createContactSchema), (req, res) => data.createContact(req, res));
router.patch('/:tenantId/contacts/:id', tenantMiddleware, requirePermission('update', 'contacts'), validate(updateContactSchema), (req, res) => data.updateContact(req, res));
router.delete('/:tenantId/contacts/:id', tenantMiddleware, requirePermission('delete', 'contacts'), (req, res) => data.deleteContact(req, res));

// ═══════════════════════════════════════════════════════════════════════════
// GROUPS
// ═══════════════════════════════════════════════════════════════════════════
router.get('/:tenantId/groups', tenantMiddleware, requirePermission('read', 'groups'), (req, res) => data.listGroups(req, res));
router.get('/:tenantId/groups/:id', tenantMiddleware, requirePermission('read', 'groups'), (req, res) => data.getGroup(req, res));
router.post('/:tenantId/groups', tenantMiddleware, requirePermission('create', 'groups'), validate(createGroupSchema), (req, res) => data.createGroup(req, res));
router.patch('/:tenantId/groups/:id', tenantMiddleware, requirePermission('update', 'groups'), validate(updateGroupSchema), (req, res) => data.updateGroup(req, res));
router.delete('/:tenantId/groups/:id', tenantMiddleware, requirePermission('delete', 'groups'), (req, res) => data.deleteGroup(req, res));

// ═══════════════════════════════════════════════════════════════════════════
// TICKETS (with filtering, sorting, pagination)
// ═══════════════════════════════════════════════════════════════════════════
router.get('/:tenantId/tickets', tenantMiddleware, requirePermission('read', 'tickets'), (req, res) => data.listTickets(req, res));
router.get('/:tenantId/tickets/:id', tenantMiddleware, requirePermission('read', 'tickets'), (req, res) => data.getTicket(req, res));
router.post('/:tenantId/tickets', tenantMiddleware, requirePermission('create', 'tickets'), validate(createTicketSchema), (req, res) => data.createTicket(req, res));
router.patch('/:tenantId/tickets/:id', tenantMiddleware, requirePermission('update', 'tickets'), validate(updateTicketSchema), (req, res) => data.updateTicket(req, res));
router.delete('/:tenantId/tickets/:id', tenantMiddleware, requirePermission('delete', 'tickets'), (req, res) => data.deleteTicket(req, res));

// Ticket sub-resources
router.post('/:tenantId/tickets/:id/comments', tenantMiddleware, requirePermission('create', 'tickets'), validate(createTicketCommentSchema), (req, res) => data.addTicketComment(req, res));
router.get('/:tenantId/tickets/:id/activities', tenantMiddleware, requirePermission('read', 'tickets'), (req, res) => data.getTicketActivities(req, res));
router.get('/:tenantId/tickets/:id/related', tenantMiddleware, requirePermission('read', 'tickets'), (req, res) => data.getRelatedTickets(req, res));
router.post('/:tenantId/tickets/:id/merge', tenantMiddleware, requirePermission('update', 'tickets'), validate(mergeTicketsSchema), (req, res) => data.mergeTickets(req, res));
router.post('/:tenantId/tickets/:id/forward', tenantMiddleware, requirePermission('update', 'tickets'), validate(forwardTicketSchema), (req, res) => data.forwardTicket(req, res));

// ═══════════════════════════════════════════════════════════════════════════
// SETTINGS — SLA Policies
// ═══════════════════════════════════════════════════════════════════════════
router.get('/:tenantId/settings/sla', tenantMiddleware, (req, res) => settings.listSLAPolicies(req, res));
router.post('/:tenantId/settings/sla', tenantMiddleware, validate(createSLASchema), (req, res) => settings.createSLAPolicy(req, res));
router.patch('/:tenantId/settings/sla/:id', tenantMiddleware, validate(updateSLASchema), (req, res) => settings.updateSLAPolicy(req, res));
router.delete('/:tenantId/settings/sla/:id', tenantMiddleware, (req, res) => settings.deleteSLAPolicy(req, res));

// SETTINGS — Business Hours
router.get('/:tenantId/settings/business-hours', tenantMiddleware, (req, res) => settings.listBusinessHours(req, res));
router.post('/:tenantId/settings/business-hours', tenantMiddleware, validate(createBusinessHoursSchema), (req, res) => settings.createBusinessHours(req, res));
router.patch('/:tenantId/settings/business-hours/:id', tenantMiddleware, validate(updateBusinessHoursSchema), (req, res) => settings.updateBusinessHours(req, res));
router.delete('/:tenantId/settings/business-hours/:id', tenantMiddleware, (req, res) => settings.deleteBusinessHours(req, res));

// SETTINGS — Automations (Dispatchers, Scenarios, Auto-Assign)
router.get('/:tenantId/settings/automations', tenantMiddleware, (req, res) => settings.listAutomations(req, res));
router.post('/:tenantId/settings/automations', tenantMiddleware, validate(createAutomationSchema), (req, res) => settings.createAutomation(req, res));
router.patch('/:tenantId/settings/automations/:id', tenantMiddleware, validate(updateAutomationSchema), (req, res) => settings.updateAutomation(req, res));
router.delete('/:tenantId/settings/automations/:id', tenantMiddleware, (req, res) => settings.deleteAutomation(req, res));

// SETTINGS — Canned / Template Responses
router.get('/:tenantId/settings/canned-responses', tenantMiddleware, (req, res) => settings.listCannedResponses(req, res));
router.post('/:tenantId/settings/canned-responses', tenantMiddleware, validate(createCannedResponseSchema), (req, res) => settings.createCannedResponse(req, res));
router.patch('/:tenantId/settings/canned-responses/:id', tenantMiddleware, validate(updateCannedResponseSchema), (req, res) => settings.updateCannedResponse(req, res));
router.delete('/:tenantId/settings/canned-responses/:id', tenantMiddleware, (req, res) => settings.deleteCannedResponse(req, res));

// SETTINGS — Custom Fields
router.get('/:tenantId/settings/custom-fields', tenantMiddleware, (req, res) => settings.listCustomFields(req, res));
router.post('/:tenantId/settings/custom-fields', tenantMiddleware, validate(createCustomFieldSchema), (req, res) => settings.createCustomField(req, res));
router.patch('/:tenantId/settings/custom-fields/:id', tenantMiddleware, validate(updateCustomFieldSchema), (req, res) => settings.updateCustomField(req, res));
router.delete('/:tenantId/settings/custom-fields/:id', tenantMiddleware, (req, res) => settings.deleteCustomField(req, res));

// SETTINGS — Notification Settings
router.get('/:tenantId/settings/notifications', tenantMiddleware, (req, res) => settings.listNotificationSettings(req, res));
router.post('/:tenantId/settings/notifications', tenantMiddleware, validate(upsertNotificationSettingSchema), (req, res) => settings.upsertNotificationSetting(req, res));

// ═══════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS (in-app)
// ═══════════════════════════════════════════════════════════════════════════
router.get('/:tenantId/notifications', tenantMiddleware, (req, res) => notifications.listNotifications(req, res));
router.get('/:tenantId/notifications/unread-count', tenantMiddleware, (req, res) => notifications.getUnreadCount(req, res));
router.patch('/:tenantId/notifications/:id/read', tenantMiddleware, (req, res) => notifications.markAsRead(req, res));
router.patch('/:tenantId/notifications/read-all', tenantMiddleware, (req, res) => notifications.markAllAsRead(req, res));

export default router;
