import { Request, Response } from 'express';
import { ApiResponse } from '../utils/response';
import { Notification } from '../entities/tenant/Notification';

function getParam(req: Request, name: string): string {
    const val = req.params[name];
    return Array.isArray(val) ? val[0] : val;
}

export class NotificationController {
    /** GET /api/tenant/:tenantId/notifications — List current user's notifications */
    async listNotifications(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Notification);
            const items = await repo.find({
                where: { recipientId: req.user!.id },
                order: { createdAt: 'DESC' },
            });
            ApiResponse.success(res, items);
        } catch (error) {
            ApiResponse.error(res, 'Failed to list notifications');
        }
    }

    /** GET /api/tenant/:tenantId/notifications/unread-count */
    async getUnreadCount(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Notification);
            const count = await repo.count({
                where: { recipientId: req.user!.id, isRead: false },
            });
            ApiResponse.success(res, { unreadCount: count });
        } catch (error) {
            ApiResponse.error(res, 'Failed to get unread count');
        }
    }

    /** PATCH /api/tenant/:tenantId/notifications/:id/read — Mark as read */
    async markAsRead(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Notification);
            const item = await repo.findOne({
                where: { id: getParam(req, 'id'), recipientId: req.user!.id },
            });
            if (!item) { ApiResponse.notFound(res, 'Notification not found'); return; }
            item.isRead = true;
            await repo.save(item);
            ApiResponse.success(res, item, 'Notification marked as read');
        } catch (error) {
            ApiResponse.error(res, 'Failed to mark notification as read');
        }
    }

    /** PATCH /api/tenant/:tenantId/notifications/read-all — Mark all as read */
    async markAllAsRead(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Notification);
            await repo.update({ recipientId: req.user!.id, isRead: false }, { isRead: true });
            ApiResponse.success(res, null, 'All notifications marked as read');
        } catch (error) {
            ApiResponse.error(res, 'Failed to mark all as read');
        }
    }
}
