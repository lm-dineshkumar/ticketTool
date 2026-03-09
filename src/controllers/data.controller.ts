import { Request, Response } from 'express';
import { ApiResponse } from '../utils/response';
import { Company } from '../entities/tenant/Company';
import { Contact } from '../entities/tenant/Contact';
import { Group } from '../entities/tenant/Group';
import { Ticket, TicketStatus } from '../entities/tenant/Ticket';
import { TicketComment, AuthorType } from '../entities/tenant/TicketComment';
import { TicketActivity, ActivityType } from '../entities/tenant/TicketActivity';

function getParam(req: Request, name: string): string {
    const val = req.params[name];
    return Array.isArray(val) ? val[0] : val;
}

export class DataController {
    // ═══════════════════════════════════════════════════════════════════════════
    // COMPANIES
    // ═══════════════════════════════════════════════════════════════════════════
    async listCompanies(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Company);
            const companies = await repo.find({ order: { createdAt: 'DESC' } });
            ApiResponse.success(res, companies);
        } catch (error) {
            ApiResponse.error(res, 'Failed to list companies');
        }
    }

    async getCompany(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Company);
            const company = await repo.findOne({ where: { id: getParam(req, 'id') }, relations: ['contacts'] });
            if (!company) { ApiResponse.notFound(res, 'Company not found'); return; }
            ApiResponse.success(res, company);
        } catch (error) {
            ApiResponse.error(res, 'Failed to get company');
        }
    }

    /** GET /:tenantId/companies/:id/tickets — Company view of all their tickets */
    async getCompanyTickets(req: Request, res: Response): Promise<void> {
        try {
            const contactRepo = req.tenantDataSource!.getRepository(Contact);
            const contacts = await contactRepo.find({
                where: { company: { id: getParam(req, 'id') } },
                select: ['id'],
            });
            if (contacts.length === 0) {
                ApiResponse.success(res, []);
                return;
            }
            const contactIds = contacts.map(c => c.id);
            const ticketRepo = req.tenantDataSource!.getRepository(Ticket);
            const tickets = await ticketRepo
                .createQueryBuilder('ticket')
                .leftJoinAndSelect('ticket.contact', 'contact')
                .leftJoinAndSelect('ticket.group', 'group')
                .where('ticket.contactId IN (:...contactIds)', { contactIds })
                .orderBy('ticket.createdAt', 'DESC')
                .getMany();
            ApiResponse.success(res, tickets);
        } catch (error) {
            ApiResponse.error(res, 'Failed to get company tickets');
        }
    }

    async createCompany(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Company);
            const company = repo.create(req.body);
            await repo.save(company);
            ApiResponse.created(res, company, 'Company created');
        } catch (error) {
            ApiResponse.error(res, 'Failed to create company');
        }
    }

    async updateCompany(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Company);
            const company = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!company) { ApiResponse.notFound(res, 'Company not found'); return; }
            Object.assign(company, req.body);
            await repo.save(company);
            ApiResponse.success(res, company, 'Company updated');
        } catch (error) {
            ApiResponse.error(res, 'Failed to update company');
        }
    }

    async deleteCompany(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Company);
            const company = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!company) { ApiResponse.notFound(res, 'Company not found'); return; }
            await repo.remove(company);
            ApiResponse.success(res, null, 'Company deleted');
        } catch (error) {
            ApiResponse.error(res, 'Failed to delete company');
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // CONTACTS
    // ═══════════════════════════════════════════════════════════════════════════
    async listContacts(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Contact);
            const contacts = await repo.find({ order: { createdAt: 'DESC' } });
            ApiResponse.success(res, contacts);
        } catch (error) {
            ApiResponse.error(res, 'Failed to list contacts');
        }
    }

    async getContact(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Contact);
            const contact = await repo.findOne({
                where: { id: getParam(req, 'id') },
                relations: ['tickets'],
            });
            if (!contact) { ApiResponse.notFound(res, 'Contact not found'); return; }
            ApiResponse.success(res, contact);
        } catch (error) {
            ApiResponse.error(res, 'Failed to get contact');
        }
    }

    async createContact(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Contact);
            const { companyId, ...data } = req.body;
            let company = null;
            if (companyId) {
                const companyRepo = req.tenantDataSource!.getRepository(Company);
                company = await companyRepo.findOne({ where: { id: companyId } });
                if (!company) { ApiResponse.notFound(res, 'Company not found'); return; }
            }
            const contact = repo.create({ ...data, company });
            await repo.save(contact);
            ApiResponse.created(res, contact, 'Contact created');
        } catch (error) {
            ApiResponse.error(res, 'Failed to create contact');
        }
    }

    async updateContact(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Contact);
            const contact = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!contact) { ApiResponse.notFound(res, 'Contact not found'); return; }

            const { companyId, ...data } = req.body;
            if (companyId !== undefined) {
                if (companyId === null) {
                    contact.company = null;
                } else {
                    const companyRepo = req.tenantDataSource!.getRepository(Company);
                    const company = await companyRepo.findOne({ where: { id: companyId } });
                    if (!company) { ApiResponse.notFound(res, 'Company not found'); return; }
                    contact.company = company;
                }
            }
            Object.assign(contact, data);
            await repo.save(contact);
            ApiResponse.success(res, contact, 'Contact updated');
        } catch (error) {
            ApiResponse.error(res, 'Failed to update contact');
        }
    }

    async deleteContact(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Contact);
            const contact = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!contact) { ApiResponse.notFound(res, 'Contact not found'); return; }
            await repo.remove(contact);
            ApiResponse.success(res, null, 'Contact deleted');
        } catch (error) {
            ApiResponse.error(res, 'Failed to delete contact');
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // GROUPS
    // ═══════════════════════════════════════════════════════════════════════════
    async listGroups(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Group);
            const items = await repo.find({ order: { name: 'ASC' } });
            ApiResponse.success(res, items);
        } catch (error) { ApiResponse.error(res, 'Failed to list groups'); }
    }

    async getGroup(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Group);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Group not found'); return; }
            ApiResponse.success(res, item);
        } catch (error) { ApiResponse.error(res, 'Failed to get group'); }
    }

    async createGroup(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Group);
            const item = repo.create(req.body);
            await repo.save(item);
            ApiResponse.created(res, item, 'Group created');
        } catch (error) { ApiResponse.error(res, 'Failed to create group'); }
    }

    async updateGroup(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Group);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Group not found'); return; }
            Object.assign(item, req.body);
            await repo.save(item);
            ApiResponse.success(res, item, 'Group updated');
        } catch (error) { ApiResponse.error(res, 'Failed to update group'); }
    }

    async deleteGroup(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Group);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Group not found'); return; }
            await repo.remove(item);
            ApiResponse.success(res, null, 'Group deleted');
        } catch (error) { ApiResponse.error(res, 'Failed to delete group'); }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // TICKETS — with filtering, sorting, related tickets, timeline
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * GET /:tenantId/tickets
     * Query params: status, priority, assigneeId, groupId, contactId,
     *               unassigned (true), search, sortBy, sortOrder, page, limit
     */
    async listTickets(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const qb = repo.createQueryBuilder('ticket')
                .leftJoinAndSelect('ticket.contact', 'contact')
                .leftJoinAndSelect('ticket.group', 'group');

            // Filters
            if (req.query.status) qb.andWhere('ticket.status = :status', { status: req.query.status });
            if (req.query.priority) qb.andWhere('ticket.priority = :priority', { priority: req.query.priority });
            if (req.query.assigneeId) qb.andWhere('ticket.assigneeId = :assigneeId', { assigneeId: req.query.assigneeId });
            if (req.query.groupId) qb.andWhere('ticket.groupId = :groupId', { groupId: req.query.groupId });
            if (req.query.contactId) qb.andWhere('ticket.contactId = :contactId', { contactId: req.query.contactId });
            if (req.query.unassigned === 'true') qb.andWhere('ticket.assigneeId IS NULL');
            if (req.query.search) {
                qb.andWhere('(ticket.subject ILIKE :search OR ticket.description ILIKE :search)', {
                    search: `%${req.query.search}%`,
                });
            }

            // Sorting
            const sortBy = (req.query.sortBy as string) || 'createdAt';
            const sortOrder = ((req.query.sortOrder as string) || 'DESC').toUpperCase() as 'ASC' | 'DESC';
            qb.orderBy(`ticket.${sortBy}`, sortOrder);

            // Pagination
            const page = Math.max(1, parseInt(req.query.page as string) || 1);
            const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 25));
            qb.skip((page - 1) * limit).take(limit);

            const [items, total] = await qb.getManyAndCount();
            ApiResponse.success(res, { items, total, page, limit, totalPages: Math.ceil(total / limit) });
        } catch (error) {
            console.error('List tickets error:', error);
            ApiResponse.error(res, 'Failed to list tickets');
        }
    }

    async getTicket(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const item = await repo.findOne({
                where: { id: getParam(req, 'id') },
                relations: ['contact', 'group', 'comments', 'activities'],
            });
            if (!item) { ApiResponse.notFound(res, 'Ticket not found'); return; }
            ApiResponse.success(res, item);
        } catch (error) {
            ApiResponse.error(res, 'Failed to get ticket');
        }
    }

    async createTicket(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const contactRepo = req.tenantDataSource!.getRepository(Contact);
            const groupRepo = req.tenantDataSource!.getRepository(Group);
            const activityRepo = req.tenantDataSource!.getRepository(TicketActivity);

            const { contactId, groupId, ...data } = req.body;
            const contact = await contactRepo.findOne({ where: { id: contactId } });
            if (!contact) { ApiResponse.notFound(res, 'Contact not found'); return; }

            let group = null;
            if (groupId) {
                group = await groupRepo.findOne({ where: { id: groupId } });
                if (!group) { ApiResponse.notFound(res, 'Group not found'); return; }
            }

            const ticket = repo.create({ ...data, contact, group } as any) as unknown as Ticket;
            const saved = await repo.save(ticket);

            // Log activity
            await activityRepo.save(activityRepo.create({
                ticketId: saved.id,
                type: ActivityType.CREATED,
                newValue: `Ticket created by contact ${contact.name}`,
                performedBy: req.user!.id,
            }));

            ApiResponse.created(res, saved, 'Ticket created');
        } catch (error) {
            ApiResponse.error(res, 'Failed to create ticket');
        }
    }

    async updateTicket(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const activityRepo = req.tenantDataSource!.getRepository(TicketActivity);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Ticket not found'); return; }

            const { groupId, assigneeId, ...data } = req.body;

            // Track status change
            if (data.status && data.status !== item.status) {
                await activityRepo.save(activityRepo.create({
                    ticketId: item.id, type: ActivityType.STATUS_CHANGED,
                    field: 'status', oldValue: item.status, newValue: data.status,
                    performedBy: req.user!.id,
                }));
            }

            // Track priority change
            if (data.priority && data.priority !== item.priority) {
                await activityRepo.save(activityRepo.create({
                    ticketId: item.id, type: ActivityType.PRIORITY_CHANGED,
                    field: 'priority', oldValue: item.priority, newValue: data.priority,
                    performedBy: req.user!.id,
                }));
            }

            Object.assign(item, data);

            // Track group change
            if (groupId !== undefined) {
                if (groupId === null) {
                    item.group = null;
                } else {
                    const groupRepo = req.tenantDataSource!.getRepository(Group);
                    const group = await groupRepo.findOne({ where: { id: groupId } });
                    if (!group) { ApiResponse.notFound(res, 'Group not found'); return; }
                    await activityRepo.save(activityRepo.create({
                        ticketId: item.id, type: ActivityType.GROUP_CHANGED,
                        field: 'group', newValue: group.name,
                        performedBy: req.user!.id,
                    }));
                    item.group = group;
                }
            }

            // Track assignee change
            if (assigneeId !== undefined) {
                await activityRepo.save(activityRepo.create({
                    ticketId: item.id, type: ActivityType.ASSIGNED,
                    field: 'assigneeId', oldValue: item.assigneeId, newValue: assigneeId,
                    performedBy: req.user!.id,
                }));
                item.assigneeId = assigneeId;
            }

            await repo.save(item);
            ApiResponse.success(res, item, 'Ticket updated');
        } catch (error) {
            ApiResponse.error(res, 'Failed to update ticket');
        }
    }

    async deleteTicket(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Ticket not found'); return; }
            await repo.remove(item);
            ApiResponse.success(res, null, 'Ticket deleted');
        } catch (error) {
            ApiResponse.error(res, 'Failed to delete ticket');
        }
    }

    // ─── Ticket Comments (Reply / Note / Forward) ──────────────────────────
    async addTicketComment(req: Request, res: Response): Promise<void> {
        try {
            const ticketRepo = req.tenantDataSource!.getRepository(Ticket);
            const activityRepo = req.tenantDataSource!.getRepository(TicketActivity);
            const ticket = await ticketRepo.findOne({ where: { id: getParam(req, 'id') } });
            if (!ticket) { ApiResponse.notFound(res, 'Ticket not found'); return; }

            const commentRepo = req.tenantDataSource!.getRepository(TicketComment);
            const comment = commentRepo.create({
                body: req.body.body,
                isInternalNote: req.body.isInternalNote || false,
                authorId: req.user!.id,
                authorType: AuthorType.AGENT,
                ticket,
            } as any);
            await commentRepo.save(comment);

            // Log activity
            await activityRepo.save(activityRepo.create({
                ticketId: ticket.id,
                type: req.body.isInternalNote ? ActivityType.NOTE_ADDED : ActivityType.COMMENT_ADDED,
                newValue: req.body.body.substring(0, 200),
                performedBy: req.user!.id,
            }));

            ApiResponse.created(res, comment, 'Comment added');
        } catch (error) {
            ApiResponse.error(res, 'Failed to add comment');
        }
    }

    // ─── Ticket Activity / Timeline ────────────────────────────────────────
    async getTicketActivities(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(TicketActivity);
            const items = await repo.find({
                where: { ticket: { id: getParam(req, 'id') } },
                order: { createdAt: 'DESC' },
            });
            ApiResponse.success(res, items);
        } catch (error) {
            ApiResponse.error(res, 'Failed to get ticket activities');
        }
    }

    // ─── Related Tickets (same contact OR similar subject) ─────────────────
    async getRelatedTickets(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const ticket = await repo.findOne({
                where: { id: getParam(req, 'id') },
                relations: ['contact'],
            });
            if (!ticket) { ApiResponse.notFound(res, 'Ticket not found'); return; }

            const related = await repo
                .createQueryBuilder('t')
                .leftJoinAndSelect('t.contact', 'contact')
                .where('t.id != :id', { id: ticket.id })
                .andWhere('(t.contactId = :contactId OR t.subject ILIKE :pattern)', {
                    contactId: ticket.contact.id,
                    pattern: `%${ticket.subject.split(' ').slice(0, 3).join('%')}%`,
                })
                .orderBy('t.createdAt', 'DESC')
                .take(10)
                .getMany();

            ApiResponse.success(res, related);
        } catch (error) {
            ApiResponse.error(res, 'Failed to get related tickets');
        }
    }

    // ─── Merge Tickets ─────────────────────────────────────────────────────
    async mergeTickets(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const commentRepo = req.tenantDataSource!.getRepository(TicketComment);
            const activityRepo = req.tenantDataSource!.getRepository(TicketActivity);

            const primaryId = getParam(req, 'id');
            const { mergeTicketIds } = req.body; // array of ticket IDs to merge into primary

            const primary = await repo.findOne({ where: { id: primaryId } });
            if (!primary) { ApiResponse.notFound(res, 'Primary ticket not found'); return; }

            for (const mergeId of mergeTicketIds) {
                const secondary = await repo.findOne({
                    where: { id: mergeId },
                    relations: ['comments'],
                });
                if (!secondary) continue;

                // Move comments from secondary to primary
                for (const comment of secondary.comments) {
                    comment.ticket = primary;
                    await commentRepo.save(comment);
                }

                // Log merge activity
                await activityRepo.save(activityRepo.create({
                    ticketId: primary.id, type: ActivityType.MERGED,
                    newValue: `Merged ticket #${secondary.subject}`,
                    performedBy: req.user!.id,
                }));

                // Close secondary
                secondary.status = TicketStatus.CLOSED;
                await repo.save(secondary);
            }

            ApiResponse.success(res, primary, 'Tickets merged');
        } catch (error) {
            ApiResponse.error(res, 'Failed to merge tickets');
        }
    }

    // ─── Forward Ticket ────────────────────────────────────────────────────
    async forwardTicket(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const activityRepo = req.tenantDataSource!.getRepository(TicketActivity);

            const ticket = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!ticket) { ApiResponse.notFound(res, 'Ticket not found'); return; }

            const { groupId, assigneeId, note } = req.body;
            if (groupId) {
                const groupRepo = req.tenantDataSource!.getRepository(Group);
                const group = await groupRepo.findOne({ where: { id: groupId } });
                if (!group) { ApiResponse.notFound(res, 'Group not found'); return; }
                ticket.group = group;
            }
            if (assigneeId) ticket.assigneeId = assigneeId;

            await repo.save(ticket);

            await activityRepo.save(activityRepo.create({
                ticketId: ticket.id,
                type: ActivityType.FORWARDED,
                newValue: note || `Forwarded to ${groupId ? 'group' : 'agent'}`,
                performedBy: req.user!.id,
            }));

            ApiResponse.success(res, ticket, 'Ticket forwarded');
        } catch (error) {
            ApiResponse.error(res, 'Failed to forward ticket');
        }
    }
}
