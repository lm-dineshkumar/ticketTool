import {
    Entity,
    PrimaryGeneratedColumn,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Column,
    Unique,
} from 'typeorm';
import { User } from './User';
import { Tenant } from './Tenant';
import { Role } from './Role';

@Entity({ schema: 'common' })
@Unique(['user', 'tenant'])
export class TenantUser {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ManyToOne(() => User, (user) => user.tenantUsers, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userId' })
    user!: User;

    @ManyToOne(() => Tenant, (tenant) => tenant.tenantUsers, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'tenantId' })
    tenant!: Tenant;

    @ManyToOne(() => Role, (role) => role.tenantUsers, { eager: true })
    @JoinColumn({ name: 'roleId' })
    role!: Role;

    @Column({ type: 'boolean', default: true })
    isActive!: boolean;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
