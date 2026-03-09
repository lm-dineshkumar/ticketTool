import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import type { Company } from './Company';
import type { Ticket } from './Ticket';

@Entity()
export class Contact {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    name!: string;

    @Column({ type: 'varchar', length: 255, unique: true })
    email!: string;

    @Column({ type: 'varchar', length: 20, nullable: true })
    phone!: string | null;

    @Column({ type: 'boolean', default: true })
    isActive!: boolean;

    @ManyToOne('Company', 'contacts', { nullable: true, eager: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'companyId' })
    company!: Company | null;

    @OneToMany('Ticket', 'contact')
    tickets!: Ticket[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
