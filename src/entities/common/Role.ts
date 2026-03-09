import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    OneToMany,
} from 'typeorm';
import { RolePermission } from './RolePermission';
import { TenantUser } from './TenantUser';

@Entity({ schema: 'common' })
export class Role {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    name!: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    description!: string | null;

    @Column({ type: 'boolean', default: false })
    isSystemRole!: boolean;

    @OneToMany(() => RolePermission, (rp) => rp.role)
    rolePermissions!: RolePermission[];

    @OneToMany(() => TenantUser, (tu) => tu.role)
    tenantUsers!: TenantUser[];

    @CreateDateColumn()
    createdAt!: Date;
}
