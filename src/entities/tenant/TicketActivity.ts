import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import type { Ticket } from './Ticket';

export enum ActivityType {
    CREATED = 'created',
    STATUS_CHANGED = 'status_changed',
    PRIORITY_CHANGED = 'priority_changed',
    ASSIGNED = 'assigned',
    GROUP_CHANGED = 'group_changed',
    MERGED = 'merged',
    FORWARDED = 'forwarded',
    COMMENT_ADDED = 'comment_added',
    NOTE_ADDED = 'note_added',
}

@Entity()
export class TicketActivity {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'uuid' })
    ticketId!: string;

    @ManyToOne('Ticket', 'activities', { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'ticketId' })
    ticket!: Ticket;

    @Column({ type: 'enum', enum: ActivityType })
    type!: ActivityType;

    @Column({ type: 'varchar', length: 255, nullable: true })
    field!: string | null;

    @Column({ type: 'text', nullable: true })
    oldValue!: string | null;

    @Column({ type: 'text', nullable: true })
    newValue!: string | null;

    @Column({ type: 'uuid', nullable: true })
    performedBy!: string | null;

    @CreateDateColumn()
    createdAt!: Date;
}
