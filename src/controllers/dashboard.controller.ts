import { Request, Response } from 'express';
import { ApiResponse } from '../utils/response';
import { Ticket, TicketStatus, TicketPriority } from '../entities/tenant/Ticket';
import { Contact } from '../entities/tenant/Contact';
import { Company } from '../entities/tenant/Company';

export class DashboardController {
    /**
     * GET /api/tenant/:tenantId/dashboard/stats
     * Returns ticket counts by status and priority
     */
    async getStats(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);
            const contactRepo = req.tenantDataSource!.getRepository(Contact);
            const companyRepo = req.tenantDataSource!.getRepository(Company);

            const totalTickets = await repo.count();
            const totalContacts = await contactRepo.count();
            const totalCompanies = await companyRepo.count();

            // Count by status
            const byStatus: Record<string, number> = {};
            for (const s of Object.values(TicketStatus)) {
                byStatus[s] = await repo.count({ where: { status: s } });
            }

            // Count by priority
            const byPriority: Record<string, number> = {};
            for (const p of Object.values(TicketPriority)) {
                byPriority[p] = await repo.count({ where: { priority: p } });
            }

            // Unassigned count
            const unassigned = await repo
                .createQueryBuilder('ticket')
                .where('ticket.assigneeId IS NULL')
                .getCount();

            ApiResponse.success(res, {
                totalTickets,
                totalContacts,
                totalCompanies,
                unassigned,
                byStatus,
                byPriority,
            });
        } catch (error) {
            console.error('Dashboard stats error:', error);
            ApiResponse.error(res, 'Failed to get dashboard stats');
        }
    }

    /**
     * GET /api/tenant/:tenantId/dashboard/agent-performance
     * Returns tickets grouped by assignee
     */
    async getAgentPerformance(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);

            const result = await repo
                .createQueryBuilder('ticket')
                .select('ticket.assigneeId', 'assigneeId')
                .addSelect('COUNT(*)', 'total')
                .addSelect(`SUM(CASE WHEN ticket.status = 'open' THEN 1 ELSE 0 END)`, 'open')
                .addSelect(`SUM(CASE WHEN ticket.status = 'pending' THEN 1 ELSE 0 END)`, 'pending')
                .addSelect(`SUM(CASE WHEN ticket.status = 'resolved' THEN 1 ELSE 0 END)`, 'resolved')
                .addSelect(`SUM(CASE WHEN ticket.status = 'closed' THEN 1 ELSE 0 END)`, 'closed')
                .where('ticket.assigneeId IS NOT NULL')
                .groupBy('ticket.assigneeId')
                .getRawMany();

            ApiResponse.success(res, result);
        } catch (error) {
            console.error('Agent performance error:', error);
            ApiResponse.error(res, 'Failed to get agent performance');
        }
    }

    /**
     * GET /api/tenant/:tenantId/dashboard/group-performance
     * Returns tickets grouped by group
     */
    async getGroupPerformance(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Ticket);

            const result = await repo
                .createQueryBuilder('ticket')
                .select('ticket.groupId', 'groupId')
                .addSelect('COUNT(*)', 'total')
                .addSelect(`SUM(CASE WHEN ticket.status = 'open' THEN 1 ELSE 0 END)`, 'open')
                .addSelect(`SUM(CASE WHEN ticket.status = 'resolved' THEN 1 ELSE 0 END)`, 'resolved')
                .addSelect(`SUM(CASE WHEN ticket.status = 'closed' THEN 1 ELSE 0 END)`, 'closed')
                .where('ticket.groupId IS NOT NULL')
                .groupBy('ticket.groupId')
                .getRawMany();

            ApiResponse.success(res, result);
        } catch (error) {
            console.error('Group performance error:', error);
            ApiResponse.error(res, 'Failed to get group performance');
        }
    }
}
