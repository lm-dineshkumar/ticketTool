import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class NotificationSetting {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    /** Event name like 'ticket_created', 'ticket_assigned', 'ticket_resolved', 'sla_breached' */
    @Column({ type: 'varchar', length: 100 })
    event!: string;

    @Column({ type: 'boolean', default: true })
    emailEnabled!: boolean;

    @Column({ type: 'boolean', default: false })
    smsEnabled!: boolean;

    @Column({ type: 'boolean', default: true })
    inAppEnabled!: boolean;

    @Column({ type: 'boolean', default: true })
    desktopEnabled!: boolean;

    @Column({ type: 'varchar', length: 255, nullable: true })
    emailTemplateSubject!: string | null;

    @Column({ type: 'text', nullable: true })
    emailTemplateBody!: string | null;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
