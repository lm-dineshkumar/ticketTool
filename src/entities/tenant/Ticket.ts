import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import type { Contact } from './Contact';
import type { Group } from './Group';
import type { TicketComment } from './TicketComment';
import type { TicketActivity } from './TicketActivity';

export enum TicketStatus {
    OPEN = 'open',
    PENDING = 'pending',
    RESOLVED = 'resolved',
    CLOSED = 'closed'
}

export enum TicketPriority {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    URGENT = 'urgent'
}

@Entity()
export class Ticket {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    subject!: string;

    @Column({ type: 'text' })
    description!: string;

    @Column({ type: 'enum', enum: TicketStatus, default: TicketStatus.OPEN })
    status!: TicketStatus;

    @Column({ type: 'enum', enum: TicketPriority, default: TicketPriority.MEDIUM })
    priority!: TicketPriority;

    @ManyToOne('Contact', 'tickets', { eager: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'contactId' })
    contact!: Contact;

    @ManyToOne('Group', 'tickets', { nullable: true, eager: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'groupId' })
    group!: Group | null;

    @Column({ type: 'uuid', nullable: true })
    assigneeId!: string | null;

    @OneToMany('TicketComment', 'ticket')
    comments!: TicketComment[];

    @OneToMany('TicketActivity', 'ticket')
    activities!: TicketActivity[];

    @Column({ type: 'jsonb', default: '{}' })
    customFields!: Record<string, any>;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
