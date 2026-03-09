import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum AutomationType {
    DISPATCHER = 'dispatcher',      // Auto-assign on ticket creation
    SCENARIO = 'scenario',          // Manual bulk action
    AUTO_ASSIGN = 'auto_assign',    // Round-robin or load-balanced
}

@Entity()
export class Automation {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    name!: string;

    @Column({ type: 'text', nullable: true })
    description!: string | null;

    @Column({ type: 'enum', enum: AutomationType })
    type!: AutomationType;

    @Column({ type: 'boolean', default: true })
    isActive!: boolean;

    @Column({ type: 'int', default: 0 })
    position!: number;

    /**
     * Conditions stored as JSON array:
     * [
     *   { "field": "priority", "operator": "equals", "value": "urgent" },
     *   { "field": "subject",  "operator": "contains", "value": "billing" }
     * ]
     */
    @Column({ type: 'jsonb', default: '[]' })
    conditions!: Array<{ field: string; operator: string; value: string }>;

    /**
     * Actions stored as JSON array:
     * [
     *   { "type": "assign_group", "value": "<group-uuid>" },
     *   { "type": "set_priority", "value": "high" },
     *   { "type": "assign_agent", "value": "<user-uuid>" },
     *   { "type": "send_email",   "value": "<template-id>" }
     * ]
     */
    @Column({ type: 'jsonb', default: '[]' })
    actions!: Array<{ type: string; value: string }>;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
