import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum NotificationType {
    IN_APP = 'in_app',
    EMAIL = 'email',
    SMS = 'sms',
    DESKTOP = 'desktop',
}

@Entity()
export class Notification {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'uuid' })
    recipientId!: string;

    @Column({ type: 'varchar', length: 255 })
    title!: string;

    @Column({ type: 'text' })
    body!: string;

    @Column({ type: 'enum', enum: NotificationType, default: NotificationType.IN_APP })
    type!: NotificationType;

    @Column({ type: 'uuid', nullable: true })
    ticketId!: string | null;

    @Column({ type: 'boolean', default: false })
    isRead!: boolean;

    @CreateDateColumn()
    createdAt!: Date;
}
