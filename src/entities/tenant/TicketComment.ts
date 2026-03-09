import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import type { Ticket } from './Ticket';

export enum AuthorType {
    AGENT = 'agent',
    CONTACT = 'contact',
    SYSTEM = 'system'
}

@Entity()
export class TicketComment {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'text' })
    body!: string;

    @Column({ type: 'boolean', default: false })
    isInternalNote!: boolean;

    @Column({ type: 'uuid', nullable: true })
    authorId!: string | null;

    @Column({ type: 'enum', enum: AuthorType, default: AuthorType.AGENT })
    authorType!: AuthorType;

    @ManyToOne('Ticket', 'comments', { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'ticketId' })
    ticket!: Ticket;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
