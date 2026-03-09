import { Request, Response } from 'express';
import { ApiResponse } from '../utils/response';
import { SLAPolicy } from '../entities/tenant/SLAPolicy';
import { BusinessHours } from '../entities/tenant/BusinessHours';
import { Automation } from '../entities/tenant/Automation';
import { CannedResponse } from '../entities/tenant/CannedResponse';
import { CustomField } from '../entities/tenant/CustomField';
import { NotificationSetting } from '../entities/tenant/NotificationSetting';

function getParam(req: Request, name: string): string {
    const val = req.params[name];
    return Array.isArray(val) ? val[0] : val;
}

export class SettingsController {
    // ═══════════════════════════════════════════════════════════════════════════
    // SLA POLICIES
    // ═══════════════════════════════════════════════════════════════════════════
    async listSLAPolicies(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(SLAPolicy);
            const items = await repo.find({ order: { createdAt: 'DESC' } });
            ApiResponse.success(res, items);
        } catch (error) { ApiResponse.error(res, 'Failed to list SLA policies'); }
    }

    async createSLAPolicy(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(SLAPolicy);
            const item = repo.create(req.body);
            await repo.save(item);
            ApiResponse.created(res, item, 'SLA policy created');
        } catch (error) { ApiResponse.error(res, 'Failed to create SLA policy'); }
    }

    async updateSLAPolicy(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(SLAPolicy);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'SLA policy not found'); return; }
            Object.assign(item, req.body);
            await repo.save(item);
            ApiResponse.success(res, item, 'SLA policy updated');
        } catch (error) { ApiResponse.error(res, 'Failed to update SLA policy'); }
    }

    async deleteSLAPolicy(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(SLAPolicy);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'SLA policy not found'); return; }
            await repo.remove(item);
            ApiResponse.success(res, null, 'SLA policy deleted');
        } catch (error) { ApiResponse.error(res, 'Failed to delete SLA policy'); }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // BUSINESS HOURS
    // ═══════════════════════════════════════════════════════════════════════════
    async listBusinessHours(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(BusinessHours);
            const items = await repo.find({ order: { createdAt: 'DESC' } });
            ApiResponse.success(res, items);
        } catch (error) { ApiResponse.error(res, 'Failed to list business hours'); }
    }

    async createBusinessHours(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(BusinessHours);
            const item = repo.create(req.body);
            await repo.save(item);
            ApiResponse.created(res, item, 'Business hours created');
        } catch (error) { ApiResponse.error(res, 'Failed to create business hours'); }
    }

    async updateBusinessHours(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(BusinessHours);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Business hours not found'); return; }
            Object.assign(item, req.body);
            await repo.save(item);
            ApiResponse.success(res, item, 'Business hours updated');
        } catch (error) { ApiResponse.error(res, 'Failed to update business hours'); }
    }

    async deleteBusinessHours(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(BusinessHours);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Business hours not found'); return; }
            await repo.remove(item);
            ApiResponse.success(res, null, 'Business hours deleted');
        } catch (error) { ApiResponse.error(res, 'Failed to delete business hours'); }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // AUTOMATIONS (Dispatchers, Scenarios, Auto-Assign)
    // ═══════════════════════════════════════════════════════════════════════════
    async listAutomations(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Automation);
            const items = await repo.find({ order: { position: 'ASC' } });
            ApiResponse.success(res, items);
        } catch (error) { ApiResponse.error(res, 'Failed to list automations'); }
    }

    async createAutomation(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Automation);
            const item = repo.create(req.body);
            await repo.save(item);
            ApiResponse.created(res, item, 'Automation created');
        } catch (error) { ApiResponse.error(res, 'Failed to create automation'); }
    }

    async updateAutomation(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Automation);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Automation not found'); return; }
            Object.assign(item, req.body);
            await repo.save(item);
            ApiResponse.success(res, item, 'Automation updated');
        } catch (error) { ApiResponse.error(res, 'Failed to update automation'); }
    }

    async deleteAutomation(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(Automation);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Automation not found'); return; }
            await repo.remove(item);
            ApiResponse.success(res, null, 'Automation deleted');
        } catch (error) { ApiResponse.error(res, 'Failed to delete automation'); }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // CANNED RESPONSES (Template Responses)
    // ═══════════════════════════════════════════════════════════════════════════
    async listCannedResponses(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(CannedResponse);
            const items = await repo.find({ order: { title: 'ASC' } });
            ApiResponse.success(res, items);
        } catch (error) { ApiResponse.error(res, 'Failed to list canned responses'); }
    }

    async createCannedResponse(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(CannedResponse);
            const item = repo.create({ ...req.body, createdBy: req.user!.id });
            await repo.save(item);
            ApiResponse.created(res, item, 'Canned response created');
        } catch (error) { ApiResponse.error(res, 'Failed to create canned response'); }
    }

    async updateCannedResponse(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(CannedResponse);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Canned response not found'); return; }
            Object.assign(item, req.body);
            await repo.save(item);
            ApiResponse.success(res, item, 'Canned response updated');
        } catch (error) { ApiResponse.error(res, 'Failed to update canned response'); }
    }

    async deleteCannedResponse(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(CannedResponse);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Canned response not found'); return; }
            await repo.remove(item);
            ApiResponse.success(res, null, 'Canned response deleted');
        } catch (error) { ApiResponse.error(res, 'Failed to delete canned response'); }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // CUSTOM FIELDS
    // ═══════════════════════════════════════════════════════════════════════════
    async listCustomFields(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(CustomField);
            const items = await repo.find({ order: { position: 'ASC' } });
            ApiResponse.success(res, items);
        } catch (error) { ApiResponse.error(res, 'Failed to list custom fields'); }
    }

    async createCustomField(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(CustomField);
            const item = repo.create(req.body);
            await repo.save(item);
            ApiResponse.created(res, item, 'Custom field created');
        } catch (error) { ApiResponse.error(res, 'Failed to create custom field'); }
    }

    async updateCustomField(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(CustomField);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Custom field not found'); return; }
            Object.assign(item, req.body);
            await repo.save(item);
            ApiResponse.success(res, item, 'Custom field updated');
        } catch (error) { ApiResponse.error(res, 'Failed to update custom field'); }
    }

    async deleteCustomField(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(CustomField);
            const item = await repo.findOne({ where: { id: getParam(req, 'id') } });
            if (!item) { ApiResponse.notFound(res, 'Custom field not found'); return; }
            await repo.remove(item);
            ApiResponse.success(res, null, 'Custom field deleted');
        } catch (error) { ApiResponse.error(res, 'Failed to delete custom field'); }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // NOTIFICATION SETTINGS
    // ═══════════════════════════════════════════════════════════════════════════
    async listNotificationSettings(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(NotificationSetting);
            const items = await repo.find({ order: { event: 'ASC' } });
            ApiResponse.success(res, items);
        } catch (error) { ApiResponse.error(res, 'Failed to list notification settings'); }
    }

    async upsertNotificationSetting(req: Request, res: Response): Promise<void> {
        try {
            const repo = req.tenantDataSource!.getRepository(NotificationSetting);
            const existing = await repo.findOne({ where: { event: req.body.event } });
            if (existing) {
                Object.assign(existing, req.body);
                await repo.save(existing);
                ApiResponse.success(res, existing, 'Notification setting updated');
            } else {
                const item = repo.create(req.body);
                await repo.save(item);
                ApiResponse.created(res, item, 'Notification setting created');
            }
        } catch (error) { ApiResponse.error(res, 'Failed to save notification setting'); }
    }
}
