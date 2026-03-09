import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from 'typeorm';
import { TenantUser } from './TenantUser';

export enum TenantStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
    SUSPENDED = 'suspended',
}

@Entity({ schema: 'common' })
export class Tenant {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    name!: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    slug!: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    schemaName!: string;

    @Column({ type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE })
    status!: TenantStatus;

    @Column({ type: 'jsonb', nullable: true })
    settings!: Record<string, any> | null;

    @OneToMany(() => TenantUser, (tenantUser) => tenantUser.tenant)
    tenantUsers!: TenantUser[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
